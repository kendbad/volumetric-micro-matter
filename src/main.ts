import './ui/studio.css';
import type { SeedBundle } from './core/rng';
import type {
  BuiltSpecimenScene,
  LabViewMode,
  PixelScalePreset,
  ResearchOverlayMode,
  SpecimenId,
} from './core/types';
import { SPECIMEN_MAP } from './specimens';
import { OrbitCamera } from './renderer/camera';
import { FormLabRenderer } from './renderer/renderer';
import { FrameProfiler } from './telemetry/profiler';
import { StudioUI } from './ui/studioUI';

class VolumetricFormLabApp {
  private renderer: FormLabRenderer;
  private camera: OrbitCamera;
  private profiler: FrameProfiler;
  private ui: StudioUI;

  private activeScene!: BuiltSpecimenScene;
  private viewMode: LabViewMode = 'habitat';
  private researchOverlay: ResearchOverlayMode = 'raw_form';
  private pixelPreset: PixelScalePreset = 'native';
  private showMicroClusters = true;
  private sliceAxis: 'x' | 'y' = 'x';
  private sliceNorm = 0.52;

  private lastFrameMs = performance.now();
  private elapsed = 0;
  private lastUiTelemetryMs = 0;
  private generationCounter = 0;

  constructor() {
    const canvas = document.getElementById('gl-canvas') as HTMLCanvasElement;
    const uiRoot = document.getElementById('studio-ui') as HTMLElement;

    this.renderer = new FormLabRenderer(canvas);
    this.camera = new OrbitCamera();
    this.camera.attach(canvas);
    this.profiler = new FrameProfiler();

    this.ui = new StudioUI(uiRoot, {
      onSelectSpecimen: (id) => this.loadSpecimen(id),
      onChangeViewMode: (mode) => this.setViewMode(mode),
      onChangeResearchOverlay: (ov) => this.setResearchOverlay(ov),
      onChangeSeeds: (seeds) => this.rebuildWithSeeds(seeds),
      onChangePixelPreset: (preset) => {
        this.pixelPreset = preset;
        this.profiler.resetWindow();
        this.ui.setState(this.viewMode, this.researchOverlay, this.pixelPreset, this.showMicroClusters);
      },
      onToggleMicroClusters: (enabled) => {
        this.showMicroClusters = enabled;
        this.ui.setState(this.viewMode, this.researchOverlay, this.pixelPreset, this.showMicroClusters);
      },
      onSelectCameraPreset: (preset) => this.camera.setPreset(preset, false),
      onToggleAutoRotate: (enabled) => this.camera.setAutoRotate(enabled),
      onChangeSlice: (axis, norm) => {
        this.sliceAxis = axis;
        this.sliceNorm = norm;
      },
      onExportTelemetry: () => this.exportTelemetryJson(),
    });

    // Optional URL query params for direct regression verification (?specimen=flora&mode=isolated)
    const params = new URLSearchParams(window.location.search);
    const initialId = (params.get('specimen') as SpecimenId) || 'flora';
    const validId: SpecimenId = initialId in SPECIMEN_MAP ? initialId : 'flora';
    this.loadSpecimen(validId);

    const urlMode = params.get('mode') as LabViewMode | null;
    if (urlMode === 'habitat' || urlMode === 'isolated' || urlMode === 'research') {
      this.setViewMode(urlMode);
    }
    const urlOverlay = params.get('overlay') as ResearchOverlayMode | null;
    if (
      urlOverlay === 'raw_form' ||
      urlOverlay === 'scale_zones' ||
      urlOverlay === 'cross_section' ||
      urlOverlay === 'material_map' ||
      urlOverlay === 'skeleton_field'
    ) {
      this.setResearchOverlay(urlOverlay);
    }

    this.exposeAutomationHandle();
    requestAnimationFrame((t) => this.tick(t));
  }

  loadSpecimen(id: SpecimenId, customSeeds?: SeedBundle, keepCamera = false): void {
    const def = SPECIMEN_MAP[id];
    const seeds = customSeeds ? { ...customSeeds } : { ...def.meta.defaultSeeds };
    this.activeScene = def.build(seeds);
    this.generationCounter++;
    this.renderer.uploadSpecimen(this.activeScene);
    this.profiler.resetWindow();
    this.ui.setScene(this.activeScene);
    if (!keepCamera && def.meta.cameraPresets.length > 0) {
      this.camera.setPreset(def.meta.cameraPresets[0], true);
    }
  }

  rebuildWithSeeds(seeds: SeedBundle): void {
    this.loadSpecimen(this.activeScene.meta.id, seeds, true);
  }

  /**
   * Switching between Habitat / Isolated / Research NEVER regenerates the specimen!
   */
  setViewMode(mode: LabViewMode): void {
    this.viewMode = mode;
    this.ui.setState(this.viewMode, this.researchOverlay, this.pixelPreset, this.showMicroClusters);
  }

  setResearchOverlay(overlay: ResearchOverlayMode): void {
    this.researchOverlay = overlay;
    if (this.viewMode !== 'research') {
      this.viewMode = 'research';
    }
    this.ui.setState(this.viewMode, this.researchOverlay, this.pixelPreset, this.showMicroClusters);
  }

  private exportTelemetryJson(): void {
    const payload = this.profiler.buildExportPayload(
      this.activeScene,
      this.renderer.caps,
      this.viewMode,
      this.researchOverlay,
      this.pixelPreset,
    );
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vmm-formlab-${this.activeScene.meta.id}-${__APP_SHORT_COMMIT__}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  private tick(nowMs: number): void {
    const dtMs = Math.max(0.5, Math.min(100, nowMs - this.lastFrameMs));
    const dt = dtMs / 1000;
    this.lastFrameMs = nowMs;
    this.elapsed += dt;

    // Step verified real-time shallow-water fluid simulation when active
    if (this.activeScene.fluidRuntime) {
      this.activeScene.fluidRuntime.update(dt, this.elapsed);
      this.renderer.syncDynamicFluid();
    }

    const canvas = this.renderer.gl.canvas as HTMLCanvasElement;
    const aspect = Math.max(0.2, canvas.clientWidth / Math.max(1, canvas.clientHeight));
    this.camera.update(dt, aspect);

    const stats = this.renderer.render(this.camera, {
      viewMode: this.viewMode,
      researchOverlay: this.researchOverlay,
      pixelPreset: this.pixelPreset,
      sliceAxis: this.sliceAxis,
      sliceNormalized: this.sliceNorm,
      showMicroClusters: this.showMicroClusters,
      elapsed: this.elapsed,
    });

    this.profiler.record(dtMs, stats);

    if (nowMs - this.lastUiTelemetryMs > 280) {
      this.lastUiTelemetryMs = nowMs;
      this.ui.updateTelemetry(this.activeScene, this.profiler.getSnapshot());
    }

    requestAnimationFrame((t) => this.tick(t));
  }

  /** Clean deterministic automation handle for regression capture & mode-switch checks. */
  private exposeAutomationHandle(): void {
    (window as unknown as Record<string, unknown>).__FORM_LAB__ = {
      selectSpecimen: (id: SpecimenId, seeds?: SeedBundle) => this.loadSpecimen(id, seeds, false),
      setViewMode: (m: LabViewMode) => this.setViewMode(m),
      setResearchOverlay: (o: ResearchOverlayMode) => this.setResearchOverlay(o),
      setPixelPreset: (p: PixelScalePreset) => {
        this.pixelPreset = p;
        this.ui.setState(this.viewMode, this.researchOverlay, this.pixelPreset, this.showMicroClusters);
      },
      setSlice: (axis: 'x' | 'y', norm: number) => {
        this.sliceAxis = axis;
        this.sliceNorm = norm;
      },
      setCameraPresetIndex: (idx: number) => {
        const p = this.activeScene.meta.cameraPresets[idx];
        if (p) this.camera.setPreset(p, true);
      },
      getGenerationCount: () => this.generationCounter,
      getSnapshot: () =>
        this.profiler.buildExportPayload(
          this.activeScene,
          this.renderer.caps,
          this.viewMode,
          this.researchOverlay,
          this.pixelPreset,
        ),
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  try {
    new VolumetricFormLabApp();
  } catch (err) {
    const ui = document.getElementById('studio-ui');
    if (ui) {
      ui.innerHTML = `<div style="margin:24px;padding:16px;background:#221316;border:1px solid #d46a6a;border-radius:10px;color:#ffdada;font-family:monospace;pointer-events:auto;">
        <strong>Khởi tạo WebGL2 thất bại:</strong><br/>${String(err)}
      </div>`;
    }
    console.error(err);
  }
});
