import { deriveSceneSeeds, sanitizeSeed, type SeedBundle } from '../core/rng';
import type {
  BuiltSpecimenScene,
  CameraPreset,
  LabViewMode,
  PixelScalePreset,
  ResearchOverlayMode,
  SpecimenId,
} from '../core/types';
import { SPECIMEN_LIST } from '../specimens';
import type { TelemetrySnapshot } from '../telemetry/profiler';

export interface StudioCallbacks {
  onSelectSpecimen: (id: SpecimenId) => void;
  onChangeViewMode: (mode: LabViewMode) => void;
  onChangeResearchOverlay: (overlay: ResearchOverlayMode) => void;
  onChangeSeeds: (seeds: SeedBundle) => void;
  onChangePixelPreset: (preset: PixelScalePreset) => void;
  onToggleMicroClusters: (enabled: boolean) => void;
  onSelectCameraPreset: (preset: CameraPreset) => void;
  onToggleAutoRotate: (enabled: boolean) => void;
  onChangeSlice: (axis: 'x' | 'y', norm: number) => void;
  onExportTelemetry: () => void;
}

export class StudioUI {
  private root: HTMLElement;
  private cb: StudioCallbacks;

  private drawerOpen = false;
  private currentSpecimenId: SpecimenId = 'geology';
  private viewMode: LabViewMode = 'habitat';
  private researchOverlay: ResearchOverlayMode = 'raw_form';
  private pixelPreset: PixelScalePreset = 'native';
  private showMicroClusters = true;
  private autoRotate = false;
  private sliceAxis: 'x' | 'y' = 'x';
  private sliceNorm = 0.52;
  private seeds: SeedBundle = { sceneSeed: 1, formSeed: 1, substrateSeed: 1, detailSeed: 1 };

  // Cached DOM refs for flicker-free telemetry updates
  private titleEl!: HTMLElement;
  private subEl!: HTMLElement;
  private fpsEl!: HTMLElement;
  private drawerEl!: HTMLElement;
  private drawerBtnEl!: HTMLButtonElement;
  private researchBarEl!: HTMLElement;
  private sliceBoxEl!: HTMLElement;
  private sliceValEl!: HTMLElement;
  private camGridEl!: HTMLElement;
  private methodTitleEl!: HTMLElement;
  private methodSumEl!: HTMLElement;
  private truthListEl!: HTMLElement;
  private metricsGridEl!: HTMLElement;
  private seedInputs!: Record<keyof SeedBundle, HTMLInputElement>;
  private specTabMap = new Map<SpecimenId, HTMLButtonElement>();
  private modeBtnMap = new Map<LabViewMode, HTMLButtonElement>();
  private overlayBtnMap = new Map<ResearchOverlayMode, HTMLButtonElement>();
  private pixelBtnMap = new Map<PixelScalePreset, HTMLButtonElement>();
  private microBtnEl!: HTMLButtonElement;
  private autoRotBtnEl!: HTMLButtonElement;
  private sliceAxisXBtn!: HTMLButtonElement;
  private sliceAxisYBtn!: HTMLButtonElement;

  constructor(root: HTMLElement, cb: StudioCallbacks) {
    this.root = root;
    this.cb = cb;
    this.drawerOpen = window.innerWidth >= 1040;
    this.mount();
  }

  private mount(): void {
    const commitTag = `${__APP_SHORT_COMMIT__}${__APP_DIRTY__ ? '*' : ''}`;

    this.root.innerHTML = `
      <div class="top-bar">
        <div class="brand-card hud-interactive">
          <div class="brand-eyebrow">
            <span>Giai đoạn A · Volumetric Form Lab</span>
            <span class="commit-pill" title="Git commit đang chạy">${commitTag}</span>
          </div>
          <h1 class="specimen-title" id="ui-spec-title"></h1>
          <p class="specimen-sub" id="ui-spec-sub"></p>
        </div>

        <div class="center-controls hud-interactive">
          <div class="mode-pills" role="tablist" aria-label="Chế độ quan sát">
            <button class="mode-btn" data-mode="habitat">Sinh cảnh</button>
            <button class="mode-btn" data-mode="isolated">Độc lập</button>
            <button class="mode-btn" data-mode="research">Nghiên cứu</button>
          </div>
          <div class="research-subbar hidden" id="ui-research-bar">
            <button class="sub-pill" data-overlay="raw_form">Hình thái gốc (Raw)</button>
            <button class="sub-pill" data-overlay="scale_zones">Đại / Trung / Vi</button>
            <button class="sub-pill" data-overlay="cross_section">Mặt cắt thể tích</button>
            <button class="sub-pill" data-overlay="material_map">Vật chất & Cụm</button>
            <button class="sub-pill" data-overlay="skeleton_field">Mạng & Trường</button>
          </div>
        </div>

        <div class="top-right hud-interactive">
          <div class="fps-badge" id="ui-fps">-- FPS</div>
          <button class="icon-toggle" id="ui-drawer-toggle">Bảng nghiên cứu</button>
        </div>
      </div>

      <aside class="studio-drawer hud-interactive" id="ui-drawer">
        <div class="drawer-section">
          <h2 class="section-label">Góc Quan Sát & Camera 360°</h2>
          <div class="btn-grid" id="ui-cam-grid"></div>
          <div class="btn-row" style="margin-top:6px;">
            <button class="ctrl-btn" id="ui-autorot" style="flex:1;">Xoay chậm tự động: Tắt</button>
          </div>
          <div class="slice-box hidden" id="ui-slice-box">
            <div class="slice-row">
              <span>Mặt cắt thể tích thực (3D Field)</span>
              <span id="ui-slice-val">52%</span>
            </div>
            <div class="btn-row" style="margin-bottom:6px;">
              <button class="ctrl-btn active" id="ui-slice-x" style="flex:1;">Cắt dọc (Trục X)</button>
              <button class="ctrl-btn" id="ui-slice-y" style="flex:1;">Cắt ngang (Trục Y)</button>
            </div>
            <input type="range" id="ui-slice-range" min="0.08" max="0.92" step="0.01" value="0.52" />
          </div>
        </div>

        <div class="drawer-section">
          <h2 class="section-label">Ngôn Ngữ Organic 3D Pixel</h2>
          <div class="btn-row" style="margin-bottom:6px;">
            <button class="ctrl-btn" data-pixel="native" style="flex:1;">Sắc nét 1×</button>
            <button class="ctrl-btn" data-pixel="fine_1_5" style="flex:1;">Vi Pixel 1.5×</button>
            <button class="ctrl-btn" data-pixel="classic_2" style="flex:1;">Pixel 2×</button>
          </div>
          <button class="ctrl-btn active" id="ui-micro-toggle" style="width:100%;">
            Cụm vi vật chất 3D (Micro-Clusters): Bật
          </button>
        </div>

        <div class="drawer-section">
          <h2 class="section-label">Nguồn Ngẫu Nhiên Độc Lập (Seed)</h2>
          <div class="seed-grid">
            <div class="seed-field">
              <label for="seed-form">Seed hình thái</label>
              <input id="seed-form" type="text" inputmode="numeric" />
            </div>
            <div class="seed-field">
              <label for="seed-sub">Seed địa thế</label>
              <input id="seed-sub" type="text" inputmode="numeric" />
            </div>
            <div class="seed-field">
              <label for="seed-det">Seed chi tiết</label>
              <input id="seed-det" type="text" inputmode="numeric" />
            </div>
            <div class="seed-field">
              <label for="seed-scene">Seed toàn cảnh</label>
              <input id="seed-scene" type="text" inputmode="numeric" />
            </div>
          </div>
          <div class="btn-row">
            <button class="ctrl-btn accent" id="ui-seed-apply" style="flex:1;">Áp dụng Seed</button>
            <button class="ctrl-btn" id="ui-seed-rand" style="flex:1;">Ngẫu nhiên</button>
            <button class="ctrl-btn" id="ui-seed-reset">Chuẩn</button>
          </div>
        </div>

        <div class="drawer-section">
          <h2 class="section-label" id="ui-method-title">Phương pháp tạo hình</h2>
          <p class="method-note" id="ui-method-sum"></p>
          <div class="truth-list" id="ui-truth-list"></div>
        </div>

        <div class="drawer-section">
          <h2 class="section-label">Đo Đạc & Telemetry Thực Tế</h2>
          <div class="metrics-grid" id="ui-metrics-grid"></div>
          <button class="ctrl-btn accent" id="ui-export-log" style="width:100%; margin-top:7px;">
            Xuất Log Telemetry (.json) cho iPhone / Desktop
          </button>
        </div>
      </aside>

      <nav class="bottom-dock">
        <div class="specimen-strip hud-interactive" id="ui-spec-strip" role="tablist" aria-label="7 Họ Vật Chất Form Lab"></div>
      </nav>
    `;

    this.titleEl = this.root.querySelector('#ui-spec-title')!;
    this.subEl = this.root.querySelector('#ui-spec-sub')!;
    this.fpsEl = this.root.querySelector('#ui-fps')!;
    this.drawerEl = this.root.querySelector('#ui-drawer')!;
    this.drawerBtnEl = this.root.querySelector('#ui-drawer-toggle')!;
    this.researchBarEl = this.root.querySelector('#ui-research-bar')!;
    this.sliceBoxEl = this.root.querySelector('#ui-slice-box')!;
    this.sliceValEl = this.root.querySelector('#ui-slice-val')!;
    this.camGridEl = this.root.querySelector('#ui-cam-grid')!;
    this.methodTitleEl = this.root.querySelector('#ui-method-title')!;
    this.methodSumEl = this.root.querySelector('#ui-method-sum')!;
    this.truthListEl = this.root.querySelector('#ui-truth-list')!;
    this.metricsGridEl = this.root.querySelector('#ui-metrics-grid')!;
    this.microBtnEl = this.root.querySelector('#ui-micro-toggle')!;
    this.autoRotBtnEl = this.root.querySelector('#ui-autorot')!;
    this.sliceAxisXBtn = this.root.querySelector('#ui-slice-x')!;
    this.sliceAxisYBtn = this.root.querySelector('#ui-slice-y')!;

    this.seedInputs = {
      formSeed: this.root.querySelector('#seed-form')!,
      substrateSeed: this.root.querySelector('#seed-sub')!,
      detailSeed: this.root.querySelector('#seed-det')!,
      sceneSeed: this.root.querySelector('#seed-scene')!,
    };

    // Mount bottom 7 specimen selector strip
    const strip = this.root.querySelector('#ui-spec-strip')!;
    for (const def of SPECIMEN_LIST) {
      const btn = document.createElement('button');
      btn.className = 'spec-tab';
      btn.innerHTML = `<span class="code">${def.meta.code}</span><span class="name">${def.meta.titleVi}</span><span class="fam">${def.meta.familyVi}</span>`;
      btn.addEventListener('click', () => this.cb.onSelectSpecimen(def.meta.id));
      strip.appendChild(btn);
      this.specTabMap.set(def.meta.id, btn);
    }

    // Wire mode pills
    this.root.querySelectorAll<HTMLButtonElement>('.mode-btn').forEach((btn) => {
      const mode = btn.dataset.mode as LabViewMode;
      this.modeBtnMap.set(mode, btn);
      btn.addEventListener('click', () => this.cb.onChangeViewMode(mode));
    });

    // Wire research overlay sub-pills
    this.root.querySelectorAll<HTMLButtonElement>('.sub-pill').forEach((btn) => {
      const ov = btn.dataset.overlay as ResearchOverlayMode;
      this.overlayBtnMap.set(ov, btn);
      btn.addEventListener('click', () => this.cb.onChangeResearchOverlay(ov));
    });

    // Wire pixel scale buttons
    this.root.querySelectorAll<HTMLButtonElement>('[data-pixel]').forEach((btn) => {
      const px = btn.dataset.pixel as PixelScalePreset;
      this.pixelBtnMap.set(px, btn);
      btn.addEventListener('click', () => this.cb.onChangePixelPreset(px));
    });

    // Drawer toggle
    this.drawerBtnEl.addEventListener('click', () => {
      this.drawerOpen = !this.drawerOpen;
      this.syncChromeState();
    });

    // Micro cluster toggle
    this.microBtnEl.addEventListener('click', () => {
      this.showMicroClusters = !this.showMicroClusters;
      this.cb.onToggleMicroClusters(this.showMicroClusters);
      this.syncChromeState();
    });

    // Auto rotate toggle
    this.autoRotBtnEl.addEventListener('click', () => {
      this.autoRotate = !this.autoRotate;
      this.cb.onToggleAutoRotate(this.autoRotate);
      this.syncChromeState();
    });

    // Slice axis & slider
    const sliceRange = this.root.querySelector<HTMLInputElement>('#ui-slice-range')!;
    this.sliceAxisXBtn.addEventListener('click', () => {
      this.sliceAxis = 'x';
      this.cb.onChangeSlice(this.sliceAxis, this.sliceNorm);
      this.syncChromeState();
    });
    this.sliceAxisYBtn.addEventListener('click', () => {
      this.sliceAxis = 'y';
      this.cb.onChangeSlice(this.sliceAxis, this.sliceNorm);
      this.syncChromeState();
    });
    sliceRange.addEventListener('input', () => {
      this.sliceNorm = Number.parseFloat(sliceRange.value);
      this.sliceValEl.textContent = `${Math.round(this.sliceNorm * 100)}%`;
      this.cb.onChangeSlice(this.sliceAxis, this.sliceNorm);
    });

    // Seed buttons
    const applySeedsFromInputs = () => {
      const nextScene = sanitizeSeed(this.seedInputs.sceneSeed.value);
      // If user edited sceneSeed specifically while leaving others identical, derive fresh sub-seeds;
      // otherwise preserve independent edits of formSeed/substrateSeed/detailSeed!
      const editedSceneOnly =
        nextScene !== this.seeds.sceneSeed &&
        sanitizeSeed(this.seedInputs.formSeed.value) === this.seeds.formSeed &&
        sanitizeSeed(this.seedInputs.substrateSeed.value) === this.seeds.substrateSeed &&
        sanitizeSeed(this.seedInputs.detailSeed.value) === this.seeds.detailSeed;

      const bundle: SeedBundle = editedSceneOnly
        ? deriveSceneSeeds(nextScene)
        : {
            sceneSeed: nextScene,
            formSeed: sanitizeSeed(this.seedInputs.formSeed.value),
            substrateSeed: sanitizeSeed(this.seedInputs.substrateSeed.value),
            detailSeed: sanitizeSeed(this.seedInputs.detailSeed.value),
          };
      this.cb.onChangeSeeds(bundle);
    };

    this.root.querySelector('#ui-seed-apply')!.addEventListener('click', applySeedsFromInputs);
    Object.values(this.seedInputs).forEach((inp) => {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') applySeedsFromInputs();
      });
    });

    this.root.querySelector('#ui-seed-rand')!.addEventListener('click', () => {
      const randScene = Math.floor(Math.random() * 900_000_000) + 1000;
      this.cb.onChangeSeeds(deriveSceneSeeds(randScene));
    });

    this.root.querySelector('#ui-seed-reset')!.addEventListener('click', () => {
      const spec = SPECIMEN_LIST.find((s) => s.meta.id === this.currentSpecimenId);
      if (spec) this.cb.onChangeSeeds({ ...spec.meta.defaultSeeds });
    });

    this.root.querySelector('#ui-export-log')!.addEventListener('click', () => {
      this.cb.onExportTelemetry();
    });

    this.syncChromeState();
  }

  setScene(scene: BuiltSpecimenScene): void {
    this.currentSpecimenId = scene.meta.id;
    this.seeds = { ...scene.seeds };

    this.titleEl.textContent = `${scene.meta.code} · ${scene.meta.titleVi}`;
    this.subEl.textContent = scene.meta.subtitleVi;
    this.methodTitleEl.textContent = scene.meta.methodTitle;
    this.methodSumEl.textContent = scene.meta.methodSummary;

    this.truthListEl.innerHTML = `
      <div class="truth-item"><strong>Dựng hình thể tích</strong>${scene.meta.formSynthesisNote}</div>
      <div class="truth-item approx"><strong>Biểu diễn thị giác</strong>${scene.meta.visualApproxNote}</div>
      <div class="truth-item sim"><strong>Mô phỏng kiểm chứng</strong>${scene.meta.verifiedSimNote}</div>
    `;

    this.seedInputs.formSeed.value = String(scene.seeds.formSeed);
    this.seedInputs.substrateSeed.value = String(scene.seeds.substrateSeed);
    this.seedInputs.detailSeed.value = String(scene.seeds.detailSeed);
    this.seedInputs.sceneSeed.value = String(scene.seeds.sceneSeed);

    // Camera presets
    this.camGridEl.innerHTML = '';
    for (const preset of scene.meta.cameraPresets) {
      const btn = document.createElement('button');
      btn.className = 'ctrl-btn';
      btn.textContent = preset.label;
      btn.addEventListener('click', () => this.cb.onSelectCameraPreset(preset));
      this.camGridEl.appendChild(btn);
    }

    this.syncChromeState();
  }

  setState(
    viewMode: LabViewMode,
    researchOverlay: ResearchOverlayMode,
    pixelPreset: PixelScalePreset,
    showMicroClusters: boolean,
  ): void {
    this.viewMode = viewMode;
    this.researchOverlay = researchOverlay;
    this.pixelPreset = pixelPreset;
    this.showMicroClusters = showMicroClusters;
    this.syncChromeState();
  }

  updateTelemetry(scene: BuiltSpecimenScene, snap: TelemetrySnapshot): void {
    const fpsText = snap.fps > 0 ? `${snap.fps.toFixed(0)} FPS · ${snap.medianMs.toFixed(1)}ms` : '-- FPS';
    this.fpsEl.textContent = fpsText;

    const rs = snap.renderStats;
    const mm = scene.matterMetrics;
    const fluidInfo = scene.fluidRuntime
      ? `<div class="metric-cell"><span>Năng lượng sóng</span>${scene.fluidRuntime.getStats().waveEnergy.toFixed(3)}</div>
         <div class="metric-cell"><span>Vận tốc đỉnh</span>${scene.fluidRuntime.getStats().maxVelocity.toFixed(2)} u/s</div>`
      : '';

    this.metricsGridEl.innerHTML = `
      <div class="metric-cell"><span>Khung hình P50 / P95</span>${snap.medianMs.toFixed(1)} / ${snap.p95Ms.toFixed(1)} ms</div>
      <div class="metric-cell"><span>Độ phân giải dựng</span>${rs.internalWidth}×${rs.internalHeight}</div>
      <div class="metric-cell"><span>Draw calls / Tam giác</span>${rs.drawCalls} / ${(rs.triangles / 1000).toFixed(1)}k</div>
      <div class="metric-cell"><span>Cụm vi mô 3D</span>${mm.microClusterCount.toLocaleString('en-US')} cụm</div>
      <div class="metric-cell"><span>Sinh trường / Trích xuất</span>${scene.timings.fieldSynthesisMs} / ${scene.timings.surfaceExtractionMs} ms</div>
      <div class="metric-cell"><span>Ô thể tích rắn / Tổng</span>${(mm.solidVoxelCount / 1000).toFixed(1)}k / ${(mm.volumeCellCount / 1000).toFixed(0)}k</div>
      ${fluidInfo}
    `;
  }

  private syncChromeState(): void {
    this.drawerEl.classList.toggle('collapsed', !this.drawerOpen);
    this.drawerBtnEl.classList.toggle('active', this.drawerOpen);
    this.drawerBtnEl.textContent = this.drawerOpen ? 'Ẩn bảng' : 'Bảng nghiên cứu';

    for (const [id, btn] of this.specTabMap) {
      btn.classList.toggle('active', id === this.currentSpecimenId);
    }
    for (const [m, btn] of this.modeBtnMap) {
      btn.classList.toggle('active', m === this.viewMode);
    }
    for (const [ov, btn] of this.overlayBtnMap) {
      btn.classList.toggle('active', ov === this.researchOverlay);
    }
    for (const [px, btn] of this.pixelBtnMap) {
      btn.classList.toggle('active', px === this.pixelPreset);
    }

    const showResearch = this.viewMode === 'research';
    this.researchBarEl.classList.toggle('hidden', !showResearch);
    this.sliceBoxEl.classList.toggle('hidden', !(showResearch && this.researchOverlay === 'cross_section'));

    this.sliceAxisXBtn.classList.toggle('active', this.sliceAxis === 'x');
    this.sliceAxisYBtn.classList.toggle('active', this.sliceAxis === 'y');
    this.microBtnEl.classList.toggle('active', this.showMicroClusters);
    this.microBtnEl.textContent = `Cụm vi vật chất 3D (Micro-Clusters): ${this.showMicroClusters ? 'Bật' : 'Tắt'}`;
    this.autoRotBtnEl.classList.toggle('active', this.autoRotate);
    this.autoRotBtnEl.textContent = `Xoay chậm tự động: ${this.autoRotate ? 'Bật' : 'Tắt'}`;
  }
}
