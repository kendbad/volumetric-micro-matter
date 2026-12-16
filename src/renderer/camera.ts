import { clamp, lerp, mat4Invert, mat4LookAt, mat4Multiply, mat4Perspective, v3Add, v3Cross, v3Norm, v3Scale, type Vec3 } from '../core/math';
import type { CameraPreset } from '../core/types';

/**
 * Smooth damped 360-degree orbital inspection camera tailored for both desktop mouse
 * and mobile touch (1-finger orbit, 2-finger pinch zoom + pan, double-tap reset).
 */
export class OrbitCamera {
  target: Vec3 = [0, 1.5, 0];
  yaw = 0.65;
  pitch = 0.32;
  distance = 9.5;

  private goalTarget: Vec3 = [0, 1.5, 0];
  private goalYaw = 0.65;
  private goalPitch = 0.32;
  private goalDistance = 9.5;

  fovRad = (42 * Math.PI) / 180; // Restrained natural lens so monumental forms retain scale
  near = 0.15;
  far = 140;

  eye: Vec3 = [0, 3, 9];
  viewMatrix: Float32Array = new Float32Array(16);
  projMatrix: Float32Array = new Float32Array(16);
  viewProjMatrix: Float32Array = new Float32Array(16);
  invViewProjMatrix: Float32Array = new Float32Array(16);

  private activePointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;
  private lastPinchMid = { x: 0, y: 0 };
  private isPanningMouse = false;
  private autoRotate = false;
  private lastInteractTime = 0;

  setPreset(preset: CameraPreset, immediate = false): void {
    this.goalTarget = [...preset.target];
    this.goalYaw = preset.yaw;
    this.goalPitch = clamp(preset.pitch, -1.25, 1.42);
    this.goalDistance = clamp(preset.distance, 1.4, 34);
    if (immediate) {
      this.target = [...this.goalTarget];
      this.yaw = this.goalYaw;
      this.pitch = this.goalPitch;
      this.distance = this.goalDistance;
    }
  }

  setAutoRotate(enabled: boolean): void {
    this.autoRotate = enabled;
  }

  getAutoRotate(): boolean {
    return this.autoRotate;
  }

  attach(canvas: HTMLCanvasElement): () => void {
    const onPointerDown = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.lastInteractTime = performance.now();
      if (e.pointerType === 'mouse' && (e.button === 2 || e.button === 1 || e.shiftKey)) {
        this.isPanningMouse = true;
      } else if (e.pointerType === 'mouse' && e.button === 0) {
        this.isPanningMouse = false;
      }
      if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        this.lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        this.lastPinchMid = { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 };
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const prev = this.activePointers.get(e.pointerId);
      if (!prev) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      prev.x = e.clientX;
      prev.y = e.clientY;
      this.lastInteractTime = performance.now();

      if (this.activePointers.size === 1) {
        if (this.isPanningMouse) {
          this.panPixels(dx, dy);
        } else {
          this.goalYaw -= dx * 0.0068;
          this.goalPitch = clamp(this.goalPitch + dy * 0.0058, -1.25, 1.42);
        }
      } else if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const mid = { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 };
        if (this.lastPinchDist > 4) {
          const ratio = this.lastPinchDist / Math.max(4, dist);
          this.goalDistance = clamp(this.goalDistance * ratio, 1.4, 34);
        }
        this.panPixels(mid.x - this.lastPinchMid.x, mid.y - this.lastPinchMid.y);
        this.lastPinchDist = dist;
        this.lastPinchMid = mid;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size < 2) {
        this.lastPinchDist = 0;
      }
      if (this.activePointers.size === 0) {
        this.isPanningMouse = false;
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomFactor = Math.exp(e.deltaY * 0.0011);
      this.goalDistance = clamp(this.goalDistance * zoomFactor, 1.4, 34);
      this.lastInteractTime = performance.now();
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('contextmenu', onContextMenu);

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('contextmenu', onContextMenu);
    };
  }

  private panPixels(dx: number, dy: number): void {
    const panSpeed = this.distance * 0.0014;
    const forward = v3Norm([
      -Math.cos(this.pitch) * Math.sin(this.yaw),
      -Math.sin(this.pitch),
      -Math.cos(this.pitch) * Math.cos(this.yaw),
    ]);
    const right = v3Norm(v3Cross(forward, [0, 1, 0]));
    const up = v3Cross(right, forward);
    this.goalTarget = v3Add(
      this.goalTarget,
      v3Add(v3Scale(right, -dx * panSpeed), v3Scale(up, dy * panSpeed)),
    );
    this.goalTarget[0] = clamp(this.goalTarget[0], -10, 10);
    this.goalTarget[1] = clamp(this.goalTarget[1], -4, 10);
    this.goalTarget[2] = clamp(this.goalTarget[2], -10, 10);
  }

  update(dt: number, aspect: number): void {
    if (this.autoRotate && this.activePointers.size === 0 && performance.now() - this.lastInteractTime > 1200) {
      this.goalYaw += dt * 0.16;
    }

    const alpha = 1 - Math.exp(-Math.min(0.1, dt) * 11.5);
    this.yaw = lerp(this.yaw, this.goalYaw, alpha);
    this.pitch = lerp(this.pitch, this.goalPitch, alpha);
    this.distance = lerp(this.distance, this.goalDistance, alpha);
    this.target[0] = lerp(this.target[0], this.goalTarget[0], alpha);
    this.target[1] = lerp(this.target[1], this.goalTarget[1], alpha);
    this.target[2] = lerp(this.target[2], this.goalTarget[2], alpha);

    const cp = Math.cos(this.pitch);
    this.eye = [
      this.target[0] + this.distance * cp * Math.sin(this.yaw),
      this.target[1] + this.distance * Math.sin(this.pitch),
      this.target[2] + this.distance * cp * Math.cos(this.yaw),
    ];

    this.viewMatrix = mat4LookAt(this.eye, this.target, [0, 1, 0]);
    this.projMatrix = mat4Perspective(this.fovRad, aspect, this.near, this.far);
    this.viewProjMatrix = mat4Multiply(this.projMatrix, this.viewMatrix);
    this.invViewProjMatrix = mat4Invert(this.viewProjMatrix);
  }
}
