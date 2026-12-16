import {
  INSTANCE_FLOATS,
  SOLID_VERTEX_FLOATS,
  type BuiltSpecimenScene,
  type ClusterShapeKind,
  type InstancedClusterLayer,
  type LabViewMode,
  type PixelScalePreset,
  type ResearchLineSet,
  type ResearchOverlayMode,
  type SolidMeshData,
  type VolumeTexture3DData,
} from '../core/types';
import { mat4LookAt, mat4Multiply, mat4Ortho, v3Norm, v3Scale, type Vec3 } from '../core/math';
import { buildMaterialLutTextureData } from '../matter/materials';
import { buildClusterPrototypeMesh } from '../form/meshData';
import {
  compileProgram,
  createColorDepthTarget,
  createShadowTarget,
  destroyColorDepthTarget,
  initWebGL2,
  type ColorDepthTarget,
  type GlCapabilities,
  type ShadowTarget,
} from './glContext';
import {
  BLIT_FS,
  FLUID_FS,
  FULLSCREEN_VS,
  INSTANCED_VS,
  LINE_FS,
  LINE_VS,
  SHADOW_FS,
  SHADOW_INSTANCED_VS,
  SHADOW_SOLID_VS,
  SKY_FS,
  SLICE_CAP_FS,
  SLICE_CAP_VS,
  SOLID_FS,
  SOLID_VS,
  VOLUME_RAY_FS,
} from './shaders';
import type { OrbitCamera } from './camera';

interface GpuSolidMesh {
  name: string;
  layer: 'primary' | 'substrate' | 'companion';
  vao: WebGLVertexArrayObject;
  vbo: WebGLBuffer;
  ibo: WebGLBuffer;
  indexCount: number;
  doubleSided: boolean;
  translucent: boolean;
}

interface GpuClusterPrototype {
  vbo: WebGLBuffer;
  ibo: WebGLBuffer;
  indexCount: number;
}

interface GpuClusterLayer {
  name: string;
  layer: 'primary' | 'substrate' | 'companion';
  shape: ClusterShapeKind;
  vao: WebGLVertexArrayObject;
  instVbo: WebGLBuffer;
  count: number;
  indexCount: number;
  swayAmplitude: number;
  swaySpeed: number;
  orbitSpeed: number;
}

interface GpuLineLayer {
  vao: WebGLVertexArrayObject;
  vbo: WebGLBuffer;
  vertexCount: number;
}

interface GpuVolume3D {
  tex: WebGLTexture;
  boundsMin: Vec3;
  boundsMax: Vec3;
  kind: 'solid_slice' | 'cloud_volume' | 'qi_volume';
}

export interface RenderState {
  viewMode: LabViewMode;
  researchOverlay: ResearchOverlayMode;
  pixelPreset: PixelScalePreset;
  sliceAxis: 'x' | 'y';
  sliceNormalized: number; // 0..1
  showMicroClusters: boolean;
  elapsed: number;
}

export interface FrameRenderStats {
  drawCalls: number;
  triangles: number;
  instances: number;
  internalWidth: number;
  internalHeight: number;
  canvasWidth: number;
  canvasHeight: number;
  renderScale: number;
  uploadMs: number;
}

export class FormLabRenderer {
  readonly gl: WebGL2RenderingContext;
  readonly caps: GlCapabilities;
  private canvas: HTMLCanvasElement;

  private progSolid: WebGLProgram;
  private progInstanced: WebGLProgram;
  private progFluid: WebGLProgram;
  private progShadowSolid: WebGLProgram;
  private progShadowInst: WebGLProgram;
  private progSky: WebGLProgram;
  private progVolumeRay: WebGLProgram;
  private progSliceCap: WebGLProgram;
  private progLine: WebGLProgram;
  private progBlit: WebGLProgram;

  private matLutTex: WebGLTexture;
  private shadowTarget: ShadowTarget;
  private opaqueTarget: ColorDepthTarget | null = null;
  private mainTarget: ColorDepthTarget | null = null;

  private emptyVao: WebGLVertexArrayObject;
  private sliceQuadVao: WebGLVertexArrayObject;
  private sliceQuadVbo: WebGLBuffer;
  private prototypes = new Map<ClusterShapeKind, GpuClusterPrototype>();

  // Active specimen GPU resources
  private scene: BuiltSpecimenScene | null = null;
  private gpuMeshes: GpuSolidMesh[] = [];
  private gpuClusters: GpuClusterLayer[] = [];
  private gpuLines: GpuLineLayer[] = [];
  private gpuSliceVol: GpuVolume3D | null = null;
  private gpuGasVol: GpuVolume3D | null = null;

  // Dynamic fluid mesh/droplet buffers updated smoothly per simulation tick
  private dynamicFluidMesh: GpuSolidMesh | null = null;
  private dynamicDropletLayer: GpuClusterLayer | null = null;
  private dynamicFluidLines: GpuLineLayer | null = null;

  private lastUploadMs = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const { gl, caps } = initWebGL2(canvas);
    this.gl = gl;
    this.caps = caps;

    this.progSolid = compileProgram(gl, SOLID_VS, SOLID_FS, 'solid');
    this.progInstanced = compileProgram(gl, INSTANCED_VS, SOLID_FS, 'instanced');
    this.progFluid = compileProgram(gl, SOLID_VS, FLUID_FS, 'fluid');
    this.progShadowSolid = compileProgram(gl, SHADOW_SOLID_VS, SHADOW_FS, 'shadowSolid');
    this.progShadowInst = compileProgram(gl, SHADOW_INSTANCED_VS, SHADOW_FS, 'shadowInst');
    this.progSky = compileProgram(gl, FULLSCREEN_VS, SKY_FS, 'sky');
    this.progVolumeRay = compileProgram(gl, FULLSCREEN_VS, VOLUME_RAY_FS, 'volumeRay');
    this.progSliceCap = compileProgram(gl, SLICE_CAP_VS, SLICE_CAP_FS, 'sliceCap');
    this.progLine = compileProgram(gl, LINE_VS, LINE_FS, 'line');
    this.progBlit = compileProgram(gl, FULLSCREEN_VS, BLIT_FS, 'blit');

    this.matLutTex = this.createMaterialLutTexture();
    this.shadowTarget = createShadowTarget(gl, 1024);

    this.emptyVao = gl.createVertexArray()!;
    this.sliceQuadVao = gl.createVertexArray()!;
    this.sliceQuadVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.sliceQuadVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.sliceQuadVbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    this.initPrototypes();
  }

  private createMaterialLutTexture(): WebGLTexture {
    const gl = this.gl;
    const lut = buildMaterialLutTextureData();
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, lut.width, lut.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, lut.data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  private initPrototypes(): void {
    const gl = this.gl;
    const kinds: ClusterShapeKind[] = [
      'rock_chip',
      'moss_tuft',
      'pine_frond_cluster',
      'crystal_needle',
      'lotus_spore_bud',
      'foam_droplet',
      'qi_shard',
    ];
    for (const kind of kinds) {
      const proto = buildClusterPrototypeMesh(kind);
      const vbo = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, proto.vertices, gl.STATIC_DRAW);
      const ibo = gl.createBuffer()!;
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, proto.indices, gl.STATIC_DRAW);
      this.prototypes.set(kind, { vbo, ibo, indexCount: proto.indices.length });
    }
  }

  uploadSpecimen(scene: BuiltSpecimenScene): void {
    const t0 = performance.now();
    this.clearSpecimenGpu();
    this.scene = scene;

    for (const m of scene.meshes) {
      if (m.indices.length > 0) {
        this.gpuMeshes.push(this.createGpuSolidMesh(m));
      }
    }
    for (const c of scene.clusters) {
      if (c.count > 0) {
        this.gpuClusters.push(this.createGpuClusterLayer(c));
      }
    }
    for (const l of scene.researchLines) {
      if (l.vertexCount > 0) {
        this.gpuLines.push(this.createGpuLineLayer(l));
      }
    }
    if (scene.sliceVolume) {
      this.gpuSliceVol = this.createGpuVolume3D(scene.sliceVolume);
    }
    if (scene.gasVolume) {
      this.gpuGasVol = this.createGpuVolume3D(scene.gasVolume);
    }
    if (scene.fluidRuntime) {
      this.syncDynamicFluid();
    }

    this.lastUploadMs = performance.now() - t0;
  }

  syncDynamicFluid(): void {
    if (!this.scene?.fluidRuntime) return;
    const gl = this.gl;
    const rt = this.scene.fluidRuntime;

    const dynMesh = rt.getDynamicMesh();
    if (this.dynamicFluidMesh) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dynamicFluidMesh.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, dynMesh.vertices, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.dynamicFluidMesh.ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, dynMesh.indices, gl.DYNAMIC_DRAW);
      this.dynamicFluidMesh.indexCount = dynMesh.indices.length;
    } else if (dynMesh.indices.length > 0) {
      this.dynamicFluidMesh = this.createGpuSolidMesh(dynMesh, true);
    }

    const dynDrop = rt.getDynamicDroplets();
    if (this.dynamicDropletLayer) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dynamicDropletLayer.instVbo);
      gl.bufferData(gl.ARRAY_BUFFER, dynDrop.instances, gl.DYNAMIC_DRAW);
      this.dynamicDropletLayer.count = dynDrop.count;
    } else if (dynDrop.count > 0) {
      this.dynamicDropletLayer = this.createGpuClusterLayer(dynDrop, true);
    }

    const velLines = rt.getVelocityLines();
    if (this.dynamicFluidLines) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dynamicFluidLines.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, velLines.vertices, gl.DYNAMIC_DRAW);
      this.dynamicFluidLines.vertexCount = velLines.vertexCount;
    } else if (velLines.vertexCount > 0) {
      this.dynamicFluidLines = this.createGpuLineLayer(velLines, true);
    }
  }

  private createGpuSolidMesh(m: SolidMeshData, dynamic = false): GpuSolidMesh {
    const gl = this.gl;
    const vao = gl.createVertexArray()!;
    const vbo = gl.createBuffer()!;
    const ibo = gl.createBuffer()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, m.vertices, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.indices, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);

    const stride = SOLID_VERTEX_FLOATS * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, stride, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 3, gl.FLOAT, false, stride, 40);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 1, gl.FLOAT, false, stride, 52);

    gl.bindVertexArray(null);
    return {
      name: m.name,
      layer: m.layer,
      vao,
      vbo,
      ibo,
      indexCount: m.indices.length,
      doubleSided: !!m.doubleSided,
      translucent: !!m.translucent,
    };
  }

  private createGpuClusterLayer(c: InstancedClusterLayer, dynamic = false): GpuClusterLayer {
    const gl = this.gl;
    const proto = this.prototypes.get(c.shape)!;
    const vao = gl.createVertexArray()!;
    const instVbo = gl.createBuffer()!;
    gl.bindVertexArray(vao);

    gl.bindBuffer(gl.ARRAY_BUFFER, proto.vbo);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, proto.ibo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);

    gl.bindBuffer(gl.ARRAY_BUFFER, instVbo);
    gl.bufferData(gl.ARRAY_BUFFER, c.instances, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    const iStride = INSTANCE_FLOATS * 4;
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, iStride, 0);
    gl.vertexAttribDivisor(3, 1);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 4, gl.FLOAT, false, iStride, 16);
    gl.vertexAttribDivisor(4, 1);
    gl.enableVertexAttribArray(5);
    gl.vertexAttribPointer(5, 4, gl.FLOAT, false, iStride, 32);
    gl.vertexAttribDivisor(5, 1);

    gl.bindVertexArray(null);
    return {
      name: c.name,
      layer: c.layer,
      shape: c.shape,
      vao,
      instVbo,
      count: c.count,
      indexCount: proto.indexCount,
      swayAmplitude: c.swayAmplitude,
      swaySpeed: c.swaySpeed,
      orbitSpeed: c.orbitSpeed ?? 0,
    };
  }

  private createGpuLineLayer(l: ResearchLineSet, dynamic = false): GpuLineLayer {
    const gl = this.gl;
    const vao = gl.createVertexArray()!;
    const vbo = gl.createBuffer()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, l.vertices, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12);
    gl.bindVertexArray(null);
    return { vao, vbo, vertexCount: l.vertexCount };
  }

  private createGpuVolume3D(v: VolumeTexture3DData): GpuVolume3D {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_3D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage3D(
      gl.TEXTURE_3D,
      0,
      gl.RGBA8,
      v.width,
      v.height,
      v.depth,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      v.data,
    );
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE);
    return { tex, boundsMin: v.boundsMin, boundsMax: v.boundsMax, kind: v.kind };
  }

  private clearSpecimenGpu(): void {
    const gl = this.gl;
    for (const m of this.gpuMeshes) {
      gl.deleteVertexArray(m.vao);
      gl.deleteBuffer(m.vbo);
      gl.deleteBuffer(m.ibo);
    }
    this.gpuMeshes = [];
    for (const c of this.gpuClusters) {
      gl.deleteVertexArray(c.vao);
      gl.deleteBuffer(c.instVbo);
    }
    this.gpuClusters = [];
    for (const l of this.gpuLines) {
      gl.deleteVertexArray(l.vao);
      gl.deleteBuffer(l.vbo);
    }
    this.gpuLines = [];
    if (this.gpuSliceVol) {
      gl.deleteTexture(this.gpuSliceVol.tex);
      this.gpuSliceVol = null;
    }
    if (this.gpuGasVol) {
      gl.deleteTexture(this.gpuGasVol.tex);
      this.gpuGasVol = null;
    }
    if (this.dynamicFluidMesh) {
      gl.deleteVertexArray(this.dynamicFluidMesh.vao);
      gl.deleteBuffer(this.dynamicFluidMesh.vbo);
      gl.deleteBuffer(this.dynamicFluidMesh.ibo);
      this.dynamicFluidMesh = null;
    }
    if (this.dynamicDropletLayer) {
      gl.deleteVertexArray(this.dynamicDropletLayer.vao);
      gl.deleteBuffer(this.dynamicDropletLayer.instVbo);
      this.dynamicDropletLayer = null;
    }
    if (this.dynamicFluidLines) {
      gl.deleteVertexArray(this.dynamicFluidLines.vao);
      gl.deleteBuffer(this.dynamicFluidLines.vbo);
      this.dynamicFluidLines = null;
    }
  }

  private ensureTargets(pixelPreset: PixelScalePreset, rawMode: boolean): {
    canvasW: number;
    canvasH: number;
    internalW: number;
    internalH: number;
    scale: number;
  } {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(320, Math.round(rect.width || window.innerWidth));
    const cssH = Math.max(240, Math.round(rect.height || window.innerHeight));
    const canvasW = Math.round(cssW * dpr);
    const canvasH = Math.round(cssH * dpr);

    if (this.canvas.width !== canvasW || this.canvas.height !== canvasH) {
      this.canvas.width = canvasW;
      this.canvas.height = canvasH;
    }

    let scale = 1.0;
    if (!rawMode) {
      if (pixelPreset === 'fine_1_5') scale = 1 / 1.55;
      else if (pixelPreset === 'classic_2') scale = 1 / 2.25;
    }
    const internalW = Math.max(200, Math.round(canvasW * scale));
    const internalH = Math.max(150, Math.round(canvasH * scale));

    if (!this.opaqueTarget || this.opaqueTarget.width !== internalW || this.opaqueTarget.height !== internalH) {
      destroyColorDepthTarget(this.gl, this.opaqueTarget);
      destroyColorDepthTarget(this.gl, this.mainTarget);
      this.opaqueTarget = createColorDepthTarget(this.gl, internalW, internalH);
      this.mainTarget = createColorDepthTarget(this.gl, internalW, internalH);
    }
    return { canvasW, canvasH, internalW, internalH, scale };
  }

  private layerVisible(layer: 'primary' | 'substrate' | 'companion', mode: LabViewMode): boolean {
    if (mode === 'isolated') return layer === 'primary';
    return true;
  }

  private computeLightMatrix(sunDir: Vec3): Float32Array {
    const d = v3Norm(sunDir);
    const eye = v3Scale(d, 18);
    const target: Vec3 = [0, 1.4, 0];
    const view = mat4LookAt(eye, target, [0, 1, 0]);
    const ortho = mat4Ortho(-9.5, 9.5, -9.5, 9.5, 2.0, 40.0);
    return mat4Multiply(ortho, view);
  }

  render(camera: OrbitCamera, state: RenderState): FrameRenderStats {
    const gl = this.gl;
    const isResearch = state.viewMode === 'research';
    const rawMode = isResearch && state.researchOverlay === 'raw_form';
    const sizes = this.ensureTargets(state.pixelPreset, rawMode);

    let drawCalls = 0;
    let triangles = 0;
    let instances = 0;

    if (!this.scene || !this.opaqueTarget || !this.mainTarget) {
      return {
        drawCalls,
        triangles,
        instances,
        internalWidth: sizes.internalW,
        internalHeight: sizes.internalH,
        canvasWidth: sizes.canvasW,
        canvasHeight: sizes.canvasH,
        renderScale: sizes.scale,
        uploadMs: this.lastUploadMs,
      };
    }

    const lighting = this.scene.meta.lighting;
    const lightVP = this.computeLightMatrix(lighting.sunDir);
    const renderModeCode = !isResearch
      ? 0
      : state.researchOverlay === 'raw_form'
        ? 1
        : state.researchOverlay === 'scale_zones'
          ? 2
          : state.researchOverlay === 'material_map'
            ? 3
            : 0;

    const sliceEnabled = isResearch && state.researchOverlay === 'cross_section' && this.gpuSliceVol !== null;
    const sliceNormal: Vec3 = state.sliceAxis === 'x' ? [1, 0, 0] : [0, 1, 0];
    let sliceDist = 999;
    if (sliceEnabled && this.gpuSliceVol) {
      const idx = state.sliceAxis === 'x' ? 0 : 1;
      const lo = this.gpuSliceVol.boundsMin[idx];
      const hi = this.gpuSliceVol.boundsMax[idx];
      sliceDist = lo + (hi - lo) * state.sliceNormalized;
    }

    const showClusters = state.showMicroClusters && !(isResearch && state.researchOverlay === 'raw_form');

    // ---------------- PASS 1: Shadow Map ----------------
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowTarget.fbo);
    gl.viewport(0, 0, this.shadowTarget.size, this.shadowTarget.size);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);

    gl.useProgram(this.progShadowSolid);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.progShadowSolid, 'uLightViewProj'), false, lightVP);
    for (const m of this.gpuMeshes) {
      if (m.translucent || !this.layerVisible(m.layer, state.viewMode)) continue;
      if (m.doubleSided) gl.disable(gl.CULL_FACE);
      else gl.enable(gl.CULL_FACE);
      gl.bindVertexArray(m.vao);
      gl.drawElements(gl.TRIANGLES, m.indexCount, gl.UNSIGNED_INT, 0);
      drawCalls++;
    }

    if (showClusters) {
      gl.useProgram(this.progShadowInst);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.progShadowInst, 'uLightViewProj'), false, lightVP);
      gl.uniform1f(gl.getUniformLocation(this.progShadowInst, 'uTime'), state.elapsed);
      gl.enable(gl.CULL_FACE);
      for (const c of this.gpuClusters) {
        if (!this.layerVisible(c.layer, state.viewMode)) continue;
        gl.uniform1f(gl.getUniformLocation(this.progShadowInst, 'uSwayAmp'), c.swayAmplitude);
        gl.uniform1f(gl.getUniformLocation(this.progShadowInst, 'uSwaySpeed'), c.swaySpeed);
        gl.uniform1f(gl.getUniformLocation(this.progShadowInst, 'uOrbitSpeed'), c.orbitSpeed);
        gl.bindVertexArray(c.vao);
        gl.drawElementsInstanced(gl.TRIANGLES, c.indexCount, gl.UNSIGNED_SHORT, 0, c.count);
        drawCalls++;
      }
    }

    // ---------------- PASS 2: Opaque Scene into opaqueTarget ----------------
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.opaqueTarget.fbo);
    gl.viewport(0, 0, sizes.internalW, sizes.internalH);
    gl.clearColor(0.08, 0.11, 0.16, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // 2A. Sơn Thủy Sky Dome
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.disable(gl.CULL_FACE);
    gl.useProgram(this.progSky);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.progSky, 'uInvViewProj'), false, camera.invViewProjMatrix);
    gl.uniform3fv(gl.getUniformLocation(this.progSky, 'uCameraPos'), camera.eye);
    gl.uniform3fv(gl.getUniformLocation(this.progSky, 'uSunDir'), lighting.sunDir);
    gl.uniform3fv(gl.getUniformLocation(this.progSky, 'uSunColor'), lighting.sunColor);
    gl.uniform3fv(gl.getUniformLocation(this.progSky, 'uSkyTop'), lighting.skyTop);
    gl.uniform3fv(gl.getUniformLocation(this.progSky, 'uSkyHorizon'), lighting.skyHorizon);
    gl.uniform3fv(gl.getUniformLocation(this.progSky, 'uFogColor'), lighting.fogColor);
    gl.uniform1i(gl.getUniformLocation(this.progSky, 'uIsolatedMode'), state.viewMode === 'isolated' ? 1 : 0);
    gl.uniform1i(gl.getUniformLocation(this.progSky, 'uRenderMode'), renderModeCode);
    gl.bindVertexArray(this.emptyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    drawCalls++;

    // Common texture bindings: unit 0 = MatLUT, unit 1 = ShadowMap
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.matLutTex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.shadowTarget.depthTex);

    const bindCommonSurfaceUniforms = (prog: WebGLProgram) => {
      gl.uniform1i(gl.getUniformLocation(prog, 'uMatLut'), 0);
      gl.uniform1i(gl.getUniformLocation(prog, 'uShadowMap'), 1);
      gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'uViewProj'), false, camera.viewProjMatrix);
      gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'uLightViewProj'), false, lightVP);
      gl.uniform3fv(gl.getUniformLocation(prog, 'uCameraPos'), camera.eye);
      gl.uniform3fv(gl.getUniformLocation(prog, 'uSunDir'), lighting.sunDir);
      gl.uniform3fv(gl.getUniformLocation(prog, 'uSunColor'), lighting.sunColor);
      gl.uniform3fv(gl.getUniformLocation(prog, 'uSkyTop'), lighting.skyTop);
      gl.uniform3fv(gl.getUniformLocation(prog, 'uSkyHorizon'), lighting.skyHorizon);
      gl.uniform3fv(gl.getUniformLocation(prog, 'uFogColor'), lighting.fogColor);
      gl.uniform1f(
        gl.getUniformLocation(prog, 'uFogDensity'),
        state.viewMode === 'isolated' ? 0.0 : lighting.fogDensity,
      );
      gl.uniform1f(gl.getUniformLocation(prog, 'uAmbientStrength'), lighting.ambientStrength);
      gl.uniform1f(gl.getUniformLocation(prog, 'uTime'), state.elapsed);
      gl.uniform1i(gl.getUniformLocation(prog, 'uRenderMode'), renderModeCode);
      gl.uniform1f(gl.getUniformLocation(prog, 'uSliceEnabled'), sliceEnabled ? 1.0 : 0.0);
      gl.uniform3fv(gl.getUniformLocation(prog, 'uSliceNormal'), sliceNormal);
      gl.uniform1f(gl.getUniformLocation(prog, 'uSliceDist'), sliceDist);
    };

    // 2B. Opaque Solid Volumetric Meshes
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.useProgram(this.progSolid);
    bindCommonSurfaceUniforms(this.progSolid);

    for (const m of this.gpuMeshes) {
      if (m.translucent || !this.layerVisible(m.layer, state.viewMode)) continue;
      if (m.doubleSided || sliceEnabled) gl.disable(gl.CULL_FACE);
      else {
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
      }
      gl.bindVertexArray(m.vao);
      gl.drawElements(gl.TRIANGLES, m.indexCount, gl.UNSIGNED_INT, 0);
      drawCalls++;
      triangles += m.indexCount / 3;
    }

    // 2C. Opaque Instanced 3D Micro-Clusters
    if (showClusters) {
      gl.useProgram(this.progInstanced);
      bindCommonSurfaceUniforms(this.progInstanced);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);

      const drawCluster = (c: GpuClusterLayer) => {
        if (!this.layerVisible(c.layer, state.viewMode) || c.count === 0) return;
        gl.uniform1f(gl.getUniformLocation(this.progInstanced, 'uSwayAmp'), c.swayAmplitude);
        gl.uniform1f(gl.getUniformLocation(this.progInstanced, 'uSwaySpeed'), c.swaySpeed);
        gl.uniform1f(gl.getUniformLocation(this.progInstanced, 'uOrbitSpeed'), c.orbitSpeed);
        gl.bindVertexArray(c.vao);
        gl.drawElementsInstanced(gl.TRIANGLES, c.indexCount, gl.UNSIGNED_SHORT, 0, c.count);
        drawCalls++;
        instances += c.count;
        triangles += (c.indexCount / 3) * c.count;
      };

      for (const c of this.gpuClusters) {
        drawCluster(c);
      }
      if (this.dynamicDropletLayer) {
        drawCluster(this.dynamicDropletLayer);
      }
    }

    // ---------------- PASS 3: Hardware Blit opaqueTarget -> mainTarget ----------------
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.opaqueTarget.fbo);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.mainTarget.fbo);
    gl.blitFramebuffer(
      0,
      0,
      sizes.internalW,
      sizes.internalH,
      0,
      0,
      sizes.internalW,
      sizes.internalH,
      gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT,
      gl.NEAREST,
    );

    // Now render translucent Fluid, 3D Volumetrics, Cross-Section Cap & Research Lines into mainTarget
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.mainTarget.fbo);
    gl.viewport(0, 0, sizes.internalW, sizes.internalH);

    // 3A. Volumetric Cross-Section Cap (Research Cross-Section Mode)
    if (sliceEnabled && this.gpuSliceVol) {
      const vol = this.gpuSliceVol;
      const cx = (vol.boundsMin[0] + vol.boundsMax[0]) * 0.5;
      const cy = (vol.boundsMin[1] + vol.boundsMax[1]) * 0.5;
      const cz = (vol.boundsMin[2] + vol.boundsMax[2]) * 0.5;
      const hx = (vol.boundsMax[0] - vol.boundsMin[0]) * 0.55;
      const hy = (vol.boundsMax[1] - vol.boundsMin[1]) * 0.55;
      const hz = (vol.boundsMax[2] - vol.boundsMin[2]) * 0.55;

      const planeOrigin: Vec3 = state.sliceAxis === 'x' ? [sliceDist, cy, cz] : [cx, sliceDist, cz];
      const planeU: Vec3 = state.sliceAxis === 'x' ? [0, hy, 0] : [hx, 0, 0];
      const planeV: Vec3 = state.sliceAxis === 'x' ? [0, 0, hz] : [0, 0, hz];

      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.useProgram(this.progSliceCap);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.matLutTex);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_3D, vol.tex);
      gl.uniform1i(gl.getUniformLocation(this.progSliceCap, 'uMatLut'), 0);
      gl.uniform1i(gl.getUniformLocation(this.progSliceCap, 'uSliceVolume'), 2);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.progSliceCap, 'uViewProj'), false, camera.viewProjMatrix);
      gl.uniform3fv(gl.getUniformLocation(this.progSliceCap, 'uPlaneOrigin'), planeOrigin);
      gl.uniform3fv(gl.getUniformLocation(this.progSliceCap, 'uPlaneU'), planeU);
      gl.uniform3fv(gl.getUniformLocation(this.progSliceCap, 'uPlaneV'), planeV);
      gl.uniform3fv(gl.getUniformLocation(this.progSliceCap, 'uVolMin'), vol.boundsMin);
      gl.uniform3fv(gl.getUniformLocation(this.progSliceCap, 'uVolMax'), vol.boundsMax);
      gl.uniform3fv(gl.getUniformLocation(this.progSliceCap, 'uSliceNormal'), sliceNormal);
      gl.bindVertexArray(this.sliceQuadVao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      drawCalls++;
      triangles += 2;
    }

    // 3B. Depth-Aware Living Fluid Meshes (refraction + Beer-Lambert absorption + foam)
    const fluidMeshes: GpuSolidMesh[] = [];
    for (const m of this.gpuMeshes) {
      if (m.translucent && this.layerVisible(m.layer, state.viewMode)) fluidMeshes.push(m);
    }
    if (this.dynamicFluidMesh && this.layerVisible(this.dynamicFluidMesh.layer, state.viewMode)) {
      fluidMeshes.push(this.dynamicFluidMesh);
    }

    if (fluidMeshes.length > 0) {
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.CULL_FACE);

      gl.useProgram(this.progFluid);
      bindCommonSurfaceUniforms(this.progFluid);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, this.opaqueTarget.colorTex);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, this.opaqueTarget.depthTex);
      gl.uniform1i(gl.getUniformLocation(this.progFluid, 'uOpaqueColor'), 2);
      gl.uniform1i(gl.getUniformLocation(this.progFluid, 'uOpaqueDepth'), 3);
      gl.uniform2f(gl.getUniformLocation(this.progFluid, 'uViewportSize'), sizes.internalW, sizes.internalH);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.progFluid, 'uInvViewProj'), false, camera.invViewProjMatrix);

      for (const fm of fluidMeshes) {
        gl.bindVertexArray(fm.vao);
        gl.drawElements(gl.TRIANGLES, fm.indexCount, gl.UNSIGNED_INT, 0);
        drawCalls++;
        triangles += fm.indexCount / 3;
      }
      gl.depthMask(true);
    }

    // 3C. Depth-Aware 3D Volumetric Raymarcher (Clouds & Spirit Qi)
    if (this.gpuGasVol) {
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // Premultiplied volumetric accumulation

      gl.useProgram(this.progVolumeRay);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_3D, this.gpuGasVol.tex);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, this.opaqueTarget.depthTex);
      gl.uniform1i(gl.getUniformLocation(this.progVolumeRay, 'uGasVolume'), 2);
      gl.uniform1i(gl.getUniformLocation(this.progVolumeRay, 'uOpaqueDepth'), 3);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.progVolumeRay, 'uInvViewProj'), false, camera.invViewProjMatrix);
      gl.uniform3fv(gl.getUniformLocation(this.progVolumeRay, 'uCameraPos'), camera.eye);
      gl.uniform3fv(gl.getUniformLocation(this.progVolumeRay, 'uSunDir'), lighting.sunDir);
      gl.uniform3fv(gl.getUniformLocation(this.progVolumeRay, 'uSunColor'), lighting.sunColor);
      gl.uniform3fv(gl.getUniformLocation(this.progVolumeRay, 'uSkyTop'), lighting.skyTop);
      gl.uniform3fv(gl.getUniformLocation(this.progVolumeRay, 'uSkyHorizon'), lighting.skyHorizon);
      gl.uniform3fv(gl.getUniformLocation(this.progVolumeRay, 'uVolMin'), this.gpuGasVol.boundsMin);
      gl.uniform3fv(gl.getUniformLocation(this.progVolumeRay, 'uVolMax'), this.gpuGasVol.boundsMax);
      gl.uniform1f(gl.getUniformLocation(this.progVolumeRay, 'uTime'), state.elapsed);
      gl.uniform1i(
        gl.getUniformLocation(this.progVolumeRay, 'uVolumeKind'),
        this.gpuGasVol.kind === 'cloud_volume' ? 0 : 1,
      );
      gl.uniform1i(gl.getUniformLocation(this.progVolumeRay, 'uRenderMode'), renderModeCode);
      gl.uniform1f(gl.getUniformLocation(this.progVolumeRay, 'uSliceEnabled'), sliceEnabled ? 1.0 : 0.0);
      gl.uniform3fv(gl.getUniformLocation(this.progVolumeRay, 'uSliceNormal'), sliceNormal);
      gl.uniform1f(gl.getUniformLocation(this.progVolumeRay, 'uSliceDist'), sliceDist);

      gl.bindVertexArray(this.emptyVao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      drawCalls++;
    }

    // 3D. Research Skeleton / Vector Field Lines (X-Ray pass so internal vascular skeletons & crystal axes show clearly!)
    if (isResearch && state.researchOverlay === 'skeleton_field') {
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(this.progLine);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.progLine, 'uViewProj'), false, camera.viewProjMatrix);
      for (const l of this.gpuLines) {
        gl.bindVertexArray(l.vao);
        gl.drawArrays(gl.LINES, 0, l.vertexCount);
        drawCalls++;
      }
      if (this.dynamicFluidLines) {
        gl.bindVertexArray(this.dynamicFluidLines.vao);
        gl.drawArrays(gl.LINES, 0, this.dynamicFluidLines.vertexCount);
        drawCalls++;
      }
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
    }

    // ---------------- PASS 4: Composite to Default Canvas Framebuffer ----------------
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, sizes.canvasW, sizes.canvasH);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);

    gl.useProgram(this.progBlit);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.mainTarget.colorTex);
    gl.uniform1i(gl.getUniformLocation(this.progBlit, 'uMainColor'), 0);
    gl.uniform2f(gl.getUniformLocation(this.progBlit, 'uTexSize'), sizes.internalW, sizes.internalH);
    const pixCode = state.pixelPreset === 'native' ? 0 : state.pixelPreset === 'fine_1_5' ? 1 : 2;
    gl.uniform1i(gl.getUniformLocation(this.progBlit, 'uPixelMode'), pixCode);
    gl.uniform1i(gl.getUniformLocation(this.progBlit, 'uRawMode'), rawMode ? 1 : 0);
    gl.bindVertexArray(this.emptyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    drawCalls++;

    return {
      drawCalls,
      triangles: Math.round(triangles),
      instances,
      internalWidth: sizes.internalW,
      internalHeight: sizes.internalH,
      canvasWidth: sizes.canvasW,
      canvasHeight: sizes.canvasH,
      renderScale: sizes.scale,
      uploadMs: this.lastUploadMs,
    };
  }
}
