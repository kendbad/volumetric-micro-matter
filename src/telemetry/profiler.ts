import type { BuiltSpecimenScene, LabViewMode, PixelScalePreset, ResearchOverlayMode } from '../core/types';
import type { FrameRenderStats } from '../renderer/renderer';
import type { GlCapabilities } from '../renderer/glContext';

export interface TelemetrySnapshot {
  fps: number;
  medianMs: number;
  p95Ms: number;
  p99Ms: number;
  sampleCount: number;
  sessionSeconds: number;
  renderStats: FrameRenderStats;
}

export class FrameProfiler {
  private readonly capacity = 240;
  private samples = new Float32Array(240);
  private writeIdx = 0;
  private count = 0;
  private startedAt = performance.now();
  private lastStats: FrameRenderStats = {
    drawCalls: 0,
    triangles: 0,
    instances: 0,
    internalWidth: 0,
    internalHeight: 0,
    canvasWidth: 0,
    canvasHeight: 0,
    renderScale: 1,
    uploadMs: 0,
  };

  record(frameDtMs: number, stats: FrameRenderStats): void {
    const clamped = Math.max(0.1, Math.min(250, frameDtMs));
    this.samples[this.writeIdx] = clamped;
    this.writeIdx = (this.writeIdx + 1) % this.capacity;
    if (this.count < this.capacity) this.count++;
    this.lastStats = stats;
  }

  resetWindow(): void {
    this.writeIdx = 0;
    this.count = 0;
  }

  getSnapshot(): TelemetrySnapshot {
    if (this.count === 0) {
      return {
        fps: 0,
        medianMs: 0,
        p95Ms: 0,
        p99Ms: 0,
        sampleCount: 0,
        sessionSeconds: (performance.now() - this.startedAt) / 1000,
        renderStats: this.lastStats,
      };
    }

    const arr = Array.from(this.samples.subarray(0, this.count)).sort((a, b) => a - b);
    const pct = (p: number) => arr[Math.min(arr.length - 1, Math.floor(p * (arr.length - 1)))];
    const medianMs = pct(0.5);
    const p95Ms = pct(0.95);
    const p99Ms = pct(0.99);
    const avgMs = arr.reduce((s, v) => s + v, 0) / arr.length;

    return {
      fps: avgMs > 0 ? 1000 / avgMs : 0,
      medianMs,
      p95Ms,
      p99Ms,
      sampleCount: this.count,
      sessionSeconds: (performance.now() - this.startedAt) / 1000,
      renderStats: this.lastStats,
    };
  }

  buildExportPayload(
    scene: BuiltSpecimenScene,
    caps: GlCapabilities,
    viewMode: LabViewMode,
    researchOverlay: ResearchOverlayMode,
    pixelPreset: PixelScalePreset,
  ): Record<string, unknown> {
    const snap = this.getSnapshot();
    const perfMem = (performance as unknown as { memory?: { usedJSHeapSize: number; totalJSHeapSize: number } }).memory;
    return {
      project: 'volumetric-micro-matter',
      stage: 'Stage A — Volumetric Form Lab',
      commit: __APP_COMMIT__,
      shortCommit: __APP_SHORT_COMMIT__,
      dirtyBuild: __APP_DIRTY__,
      buildTime: __APP_BUILD_TIME__,
      capturedAt: new Date().toISOString(),
      environment: {
        userAgent: navigator.userAgent,
        devicePixelRatio: window.devicePixelRatio,
        screenCss: { width: window.innerWidth, height: window.innerHeight },
        gpuRenderer: caps.renderer,
        gpuVendor: caps.vendor,
        iphoneAcceptanceNote:
          'Số liệu được đo từ thiết bị hiện tại; nghiệm thu chính thức iPhone 15 Pro Max Safari yêu cầu log đo trực tiếp trên máy thật.',
      },
      specimen: {
        id: scene.meta.id,
        code: scene.meta.code,
        title: scene.meta.titleVi,
        methodSignature: scene.matterMetrics.methodSignature,
        seeds: scene.seeds,
        viewMode,
        researchOverlay,
        pixelPreset,
      },
      generationTimingsMs: scene.timings,
      matterMetrics: scene.matterMetrics,
      fluidStats: scene.fluidRuntime ? scene.fluidRuntime.getStats() : null,
      runtimePerformance: {
        fps: Number(snap.fps.toFixed(1)),
        frameTimeMedianMs: Number(snap.medianMs.toFixed(2)),
        frameTimeP95Ms: Number(snap.p95Ms.toFixed(2)),
        frameTimeP99Ms: Number(snap.p99Ms.toFixed(2)),
        sampleFrames: snap.sampleCount,
        sessionSeconds: Number(snap.sessionSeconds.toFixed(1)),
        renderStats: snap.renderStats,
        jsHeapMB: perfMem ? Number((perfMem.usedJSHeapSize / (1024 * 1024)).toFixed(1)) : null,
      },
    };
  }
}
