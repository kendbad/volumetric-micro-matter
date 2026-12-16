import { MATERIAL_COUNT } from '../matter/materials';

const MAT_COUNT_F = MATERIAL_COUNT.toFixed(1);

const SHARED_ORGANIC_PIXEL_GLSL = /* glsl */ `
uniform sampler2D uMatLut;
uniform sampler2D uShadowMap;
uniform mat4 uLightViewProj;
uniform vec3 uCameraPos;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform float uAmbientStrength;
uniform float uTime;
uniform int uRenderMode; // 0=OrganicPixel, 1=RawForm, 2=ScaleZones, 3=MaterialMap
uniform float uSliceEnabled;
uniform vec3 uSliceNormal;
uniform float uSliceDist;

float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

vec4 fetchLut(float matId, float row) {
  float u = (clamp(matId, 0.0, ${MAT_COUNT_F} - 1.0) + 0.5) / ${MAT_COUNT_F};
  float v = (row + 0.5) / 8.0;
  return texture(uMatLut, vec2(u, v));
}

// 5-stop hue-shifted Hoa Ha material ramp lookup with smooth/crisp step interpolation
vec3 sampleMaterialRamp(float matId, float t, float sharpness) {
  float x = clamp(t, 0.0, 1.0) * 4.0;
  float idx = floor(x);
  float frac = fract(x);
  // Material-specific tonal step curve: keeps Organic 3D Pixel tonal clustering without ugly hard aliasing
  float halfEdge = mix(0.46, 0.11, sharpness);
  float blend = smoothstep(0.5 - halfEdge, 0.5 + halfEdge, frac);
  vec3 c0 = fetchLut(matId, min(idx, 4.0)).rgb;
  vec3 c1 = fetchLut(matId, min(idx + 1.0, 4.0)).rgb;
  return mix(c0, c1, blend);
}

// Structure-aligned 3D object-space micro-matter cluster hash (zero camera swim!)
float evalMicroCluster(vec3 worldPos, vec3 nrm, vec3 flowDir, float matId, float stratum, out float clusterEdge) {
  vec4 scalePat = fetchLut(matId, 6.0);
  vec3 sc = max(scalePat.xyz * 32.0, vec3(2.0));
  float pat = floor(scalePat.w * 7.0 + 0.5);

  vec3 T = normalize(flowDir - nrm * dot(flowDir, nrm) + vec3(1e-4, 0.0, 1e-4));
  vec3 B = normalize(cross(nrm, T));
  // Local structure-aligned coordinates
  vec3 lp = vec3(dot(worldPos, T), dot(worldPos, B), dot(worldPos, nrm));

  vec3 gridCoord;
  if (pat < 0.5) {
    // Strata rock: horizontal bedding layers with staggered tectonic masonry offsets
    float layer = floor((worldPos.y + stratum * 0.75) * sc.y * 0.45);
    float stagger = hash31(vec3(layer, 17.0, 3.0)) * 2.7;
    gridCoord = vec3(lp.x * sc.x * 0.35 + stagger, (worldPos.y + stratum * 0.75) * sc.y * 0.45, lp.z * sc.z * 0.35);
  } else if (pat < 1.5) {
    // Crystalline cleavage lamellae: sharp stepped terraces perpendicular to crystal axis
    gridCoord = vec3(lp.x * sc.x * 0.3, lp.y * sc.y * 0.55 + stratum * 4.0, lp.z * sc.z * 0.3);
  } else if (pat < 2.5) {
    // Fibrous bark / tendrils: twisted longitudinal wood fibers along growth flowDir
    float twist = sin(lp.x * 2.2 + stratum * 6.2831) * 0.35;
    gridCoord = vec3(lp.x * sc.y * 0.45, (lp.y + twist) * sc.x * 0.45, lp.z * sc.z * 0.45);
  } else if (pat < 3.5) {
    // Botanical foliage / moss: tight organic cellular clusters
    gridCoord = worldPos * sc * 0.42;
  } else {
    // Concentric organic / fluid micro-lamellae
    float radial = length(worldPos.xz) * sc.x * 0.38 + stratum * 5.0;
    gridCoord = vec3(radial, worldPos.y * sc.y * 0.38, atan(worldPos.z, worldPos.x) * 6.0);
  }

  vec3 cell = floor(gridCoord);
  vec3 f = fract(gridCoord);
  float h = hash31(cell);
  // Subtle micro-bevel edge within cluster cell
  vec3 distEdge = min(f, 1.0 - f);
  float edge = smoothstep(0.0, 0.14, min(distEdge.x, min(distEdge.y, distEdge.z)));

  // Derivative-aware LOD damping: smoothly dissolves high-frequency clusters at far distances to avoid pixel crawl!
  float fw = length(fwidth(gridCoord));
  float stability = 1.0 - smoothstep(0.55, 1.85, fw);
  clusterEdge = mix(1.0, edge, stability * 0.65);
  return mix(0.5, h, stability);
}

float sampleShadowPCF(vec3 worldPos, vec3 nrm) {
  float bias = max(0.0022, 0.0055 * (1.0 - max(0.0, dot(nrm, uSunDir))));
  vec4 lp = uLightViewProj * vec4(worldPos + nrm * 0.035, 1.0);
  vec3 proj = lp.xyz / max(1e-5, lp.w) * 0.5 + 0.5;
  if (proj.x < 0.01 || proj.x > 0.99 || proj.y < 0.01 || proj.y > 0.99 || proj.z > 0.995) {
    return 1.0;
  }
  vec2 texel = 1.0 / vec2(textureSize(uShadowMap, 0));
  float sum = 0.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      float d = texture(uShadowMap, proj.xy + vec2(float(x), float(y)) * texel * 1.35).r;
      sum += (proj.z - bias <= d) ? 1.0 : 0.0;
    }
  }
  return sum / 9.0;
}

vec3 shadeOrganicPixelSurface(
  vec3 worldPos,
  vec3 nrm,
  vec3 flowDir,
  float matId,
  float stratum,
  float aux,
  float volAO,
  float scaleZone
) {
  vec3 N = normalize(nrm);
  vec3 V = normalize(uCameraPos - worldPos);
  vec3 L = normalize(uSunDir);
  float shadow = sampleShadowPCF(worldPos, N);
  float ndl = max(0.0, dot(N, L));
  float backLight = max(0.0, dot(-N, L));
  float skyHemi = N.y * 0.5 + 0.5;

  // Mode 1: Raw Form verification (NO micro-cluster texture, NO post-FX, pure sculptural form + AO + key light)
  if (uRenderMode == 1) {
    float rawLit = (ndl * shadow * 0.72 + skyHemi * 0.28) * volAO;
    vec3 warmClay = mix(vec3(0.24, 0.27, 0.31), vec3(0.86, 0.84, 0.79), clamp(rawLit, 0.0, 1.0));
    float rim = pow(1.0 - max(0.0, dot(N, V)), 3.0) * 0.14 * skyHemi;
    return warmClay + vec3(rim);
  }

  // Mode 2: Macro / Meso / Micro structural zone inspection
  if (uRenderMode == 2) {
    vec3 macroC = vec3(0.18, 0.30, 0.52);
    vec3 mesoC  = vec3(0.84, 0.58, 0.24);
    vec3 microC = vec3(0.24, 0.78, 0.62);
    vec3 zc = scaleZone < 0.5
      ? mix(macroC, mesoC, clamp(scaleZone * 2.0, 0.0, 1.0))
      : mix(mesoC, microC, clamp((scaleZone - 0.5) * 2.0, 0.0, 1.0));
    float lit = (ndl * shadow * 0.65 + 0.35) * mix(0.5, 1.0, volAO);
    return zc * lit;
  }

  // Mode 3: Material ID & anisotropic micro-cluster axis visualization
  if (uRenderMode == 3) {
    vec3 dbg = fetchLut(matId, 7.0).rgb;
    float edge = 1.0;
    float cl = evalMicroCluster(worldPos, N, flowDir, matId, stratum, edge);
    float lit = (ndl * shadow * 0.55 + 0.45) * mix(0.55, 1.0, volAO);
    return dbg * lit * mix(0.82, 1.12, cl) * mix(0.88, 1.0, edge);
  }

  // Mode 0: Full High-Fidelity Organic 3D Pixel shading
  vec4 phys = fetchLut(matId, 5.0);
  float sharpness = phys.x;
  float specStrength = phys.y;
  float sssStrength = phys.z;
  float emissive = phys.w;
  float clusterContrast = fetchLut(matId, 7.0).a;

  float clusterEdge = 1.0;
  float clusterHash = evalMicroCluster(worldPos, N, flowDir, matId, stratum, clusterEdge);

  // Continuous irradiance driven by key light + shadow + hemisphere sky + volumetric AO
  float wrapNdl = clamp((dot(N, L) + 0.12) / 1.12, 0.0, 1.0);
  float direct = wrapNdl * mix(0.08, 1.0, shadow);
  float hemi = mix(0.10, 0.44, skyHemi) * uAmbientStrength;
  float baseLum = (direct * 0.84 + hemi * 0.36) * mix(0.24, 1.0, volAO);

  // Subsurface scattering (backlit leaves, lotus petals, jade crystals, damp ridges)
  float sss = pow(clamp(dot(V, -L) * 0.5 + 0.5, 0.0, 1.0), 2.4) * (0.35 + 0.65 * backLight) * sssStrength * (0.4 + 0.6 * volAO);

  // Cluster-perturbed tonal luminance: breaks light/shadow terminators into crisp 3D object-space pixel clusters!
  float clusterPerturb = (clusterHash - 0.5) * clusterContrast * 1.18;
  float stratumPerturb = (fract(stratum * 6.0) - 0.5) * 0.045;
  float finalLum = clamp(baseLum + sss * 0.38 + clusterPerturb + stratumPerturb, 0.0, 1.0);

  vec3 col = sampleMaterialRamp(matId, finalLum, sharpness);

  // Subtle dark micro-seam along cluster edge for sculptural tactile density
  col *= mix(0.89, 1.05, clusterEdge);

  // Crisp stepped specular highlight (jade facets, wet gorge rock, mineral veins)
  vec3 H = normalize(L + V);
  float specPow = mix(18.0, 68.0, specStrength);
  float rawSpec = pow(max(0.0, dot(N, H)), specPow) * specStrength * shadow;
  float steppedSpec = smoothstep(0.18, 0.42, rawSpec + (clusterHash - 0.5) * 0.08) * specStrength * 0.58;
  col += uSunColor * steppedSpec;

  // Atmospheric rim accent tinted by sky horizon for mountain silhouette separation
  float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.2);
  col += mix(uSkyHorizon, uSunColor, 0.35) * fresnel * (0.10 + 0.18 * specStrength) * volAO * skyHemi;

  // Subsurface warm glow tint on translucent flora / lotus / crystals
  if (sssStrength > 0.05) {
    vec3 sssTint = fetchLut(matId, 3.0).rgb;
    col += sssTint * sss * 0.34;
  }

  // Restrained self-luminance (spores, qi rime)
  if (emissive > 0.01) {
    vec3 emCol = fetchLut(matId, 4.0).rgb;
    col += emCol * emissive * (0.45 + 0.55 * aux);
  }

  // Hoa Ha aerial perspective depth haze (subtle, never obscures form)
  float dist = length(uCameraPos - worldPos);
  float fogAmt = 1.0 - exp(-dist * dist * uFogDensity * uFogDensity);
  float heightFade = exp(-max(0.0, worldPos.y + 1.5) * 0.16);
  col = mix(col, uFogColor, clamp(fogAmt * (0.48 + 0.42 * heightFade), 0.0, 0.55));

  return col;
}
`;

export const SOLID_VS = /* glsl */ `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec4 aMatData;
layout(location = 3) in vec3 aFlowDir;
layout(location = 4) in float aScaleZone;

uniform mat4 uViewProj;

out vec3 vWorldPos;
out vec3 vNormal;
flat out float vMatId;
out vec3 vMatAux; // (stratum, aux, volAO)
out vec3 vFlowDir;
out float vScaleZone;

void main() {
  vWorldPos = aPosition;
  vNormal = aNormal;
  vMatId = floor(aMatData.x + 0.5);
  vMatAux = aMatData.yzw;
  vFlowDir = aFlowDir;
  vScaleZone = aScaleZone;
  gl_Position = uViewProj * vec4(aPosition, 1.0);
}
`;

export const SOLID_FS = /* glsl */ `#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
flat in float vMatId;
in vec3 vMatAux;
in vec3 vFlowDir;
in float vScaleZone;

out vec4 outColor;

${SHARED_ORGANIC_PIXEL_GLSL}

void main() {
  if (uSliceEnabled > 0.5 && dot(vWorldPos, uSliceNormal) > uSliceDist) {
    discard;
  }
  vec3 N = gl_FrontFacing ? vNormal : -vNormal;
  vec3 col = shadeOrganicPixelSurface(
    vWorldPos,
    N,
    vFlowDir,
    vMatId,
    vMatAux.x,
    vMatAux.y,
    vMatAux.z,
    vScaleZone
  );
  outColor = vec4(col, 1.0);
}
`;

export const SHADOW_SOLID_VS = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPosition;
uniform mat4 uLightViewProj;
void main() {
  gl_Position = uLightViewProj * vec4(aPosition, 1.0);
}
`;

export const SHADOW_FS = /* glsl */ `#version 300 es
precision highp float;
void main() {
  // Depth written automatically
}
`;

export const INSTANCED_VS = /* glsl */ `#version 300 es
precision highp float;

// Prototype vertex attributes
layout(location = 0) in vec3 aLocalPos;
layout(location = 1) in vec3 aLocalNormal;
layout(location = 2) in vec2 aLocalMeta; // (localShade, tipFactor)

// Per-instance attributes (divisor = 1)
layout(location = 3) in vec4 aInstPosScale; // xyz, scale
layout(location = 4) in vec4 aInstUpRoll;   // up.xyz, roll
layout(location = 5) in vec4 aInstMatAux;   // matId, ao, aux, phase

uniform mat4 uViewProj;
uniform float uTime;
uniform float uSwayAmp;
uniform float uSwaySpeed;
uniform float uOrbitSpeed;

out vec3 vWorldPos;
out vec3 vNormal;
flat out float vMatId;
out vec3 vMatAux;
out vec3 vFlowDir;
out float vScaleZone;

mat3 buildBasis(vec3 upAxis, float roll) {
  vec3 U = normalize(upAxis);
  vec3 ref = abs(U.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 R = normalize(cross(ref, U));
  vec3 F = cross(U, R);
  float c = cos(roll);
  float s = sin(roll);
  vec3 Rr = R * c + F * s;
  vec3 Fr = -R * s + F * c;
  return mat3(Rr, U, Fr);
}

void main() {
  vec3 instPos = aInstPosScale.xyz;
  float sc = aInstPosScale.w;
  float phase = aInstMatAux.w;

  if (abs(uOrbitSpeed) > 0.0001) {
    float ang = uTime * uOrbitSpeed * (0.65 + 0.55 * fract(phase * 3.17));
    float ca = cos(ang);
    float sa = sin(ang);
    instPos.xz = mat2(ca, -sa, sa, ca) * instPos.xz;
    instPos.y += sin(uTime * 1.4 + phase * 6.2831) * 0.14;
  }

  mat3 basis = buildBasis(aInstUpRoll.xyz, aInstUpRoll.w + uTime * uOrbitSpeed * 0.5);
  vec3 worldOffset = basis * (aLocalPos * sc);

  if (uSwayAmp > 0.0001) {
    float wind = sin(uTime * uSwaySpeed + phase * 6.2831 + instPos.x * 0.9 + instPos.z * 0.7);
    float gust = cos(uTime * uSwaySpeed * 0.63 + phase * 11.3);
    worldOffset.x += (wind * 0.7 + gust * 0.3) * uSwayAmp * aLocalMeta.y * sc;
    worldOffset.z += (gust * 0.7 - wind * 0.3) * uSwayAmp * aLocalMeta.y * sc;
  }

  vWorldPos = instPos + worldOffset;
  vNormal = normalize(basis * aLocalNormal);
  float ao = clamp(aInstMatAux.y * mix(0.62, 1.12, aLocalMeta.x), 0.16, 1.0);
  vMatId = floor(aInstMatAux.x + 0.5);
  vMatAux = vec3(aLocalMeta.y, aInstMatAux.z, ao);
  vFlowDir = basis[1];
  vScaleZone = 1.0;
  gl_Position = uViewProj * vec4(vWorldPos, 1.0);
}
`;

export const SHADOW_INSTANCED_VS = /* glsl */ `#version 300 es
precision highp float;

layout(location = 0) in vec3 aLocalPos;
layout(location = 2) in vec2 aLocalMeta;
layout(location = 3) in vec4 aInstPosScale;
layout(location = 4) in vec4 aInstUpRoll;
layout(location = 5) in vec4 aInstMatAux;

uniform mat4 uLightViewProj;
uniform float uTime;
uniform float uSwayAmp;
uniform float uSwaySpeed;
uniform float uOrbitSpeed;

mat3 buildBasis(vec3 upAxis, float roll) {
  vec3 U = normalize(upAxis);
  vec3 ref = abs(U.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 R = normalize(cross(ref, U));
  vec3 F = cross(U, R);
  float c = cos(roll);
  float s = sin(roll);
  return mat3(R * c + F * s, U, -R * s + F * c);
}

void main() {
  vec3 instPos = aInstPosScale.xyz;
  float sc = aInstPosScale.w;
  float phase = aInstMatAux.w;
  if (abs(uOrbitSpeed) > 0.0001) {
    float ang = uTime * uOrbitSpeed * (0.65 + 0.55 * fract(phase * 3.17));
    float ca = cos(ang);
    float sa = sin(ang);
    instPos.xz = mat2(ca, -sa, sa, ca) * instPos.xz;
    instPos.y += sin(uTime * 1.4 + phase * 6.2831) * 0.14;
  }
  mat3 basis = buildBasis(aInstUpRoll.xyz, aInstUpRoll.w + uTime * uOrbitSpeed * 0.5);
  vec3 worldOffset = basis * (aLocalPos * sc);
  gl_Position = uLightViewProj * vec4(instPos + worldOffset, 1.0);
}
`;

/**
 * Depth-Aware Living Fluid Shader (Specimen 05):
 */
export const FLUID_FS = /* glsl */ `#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
flat in float vMatId;
in vec3 vMatAux; // x=flowSpeed, y=waterfallMask, z=ao
in vec3 vFlowDir;
in float vScaleZone;

uniform sampler2D uOpaqueColor;
uniform sampler2D uOpaqueDepth;
uniform vec2 uViewportSize;
uniform mat4 uInvViewProj;

out vec4 outColor;

${SHARED_ORGANIC_PIXEL_GLSL}

vec3 reconstructWorldPos(vec2 uv, float depth01) {
  vec4 ndc = vec4(uv * 2.0 - 1.0, depth01 * 2.0 - 1.0, 1.0);
  vec4 wp = uInvViewProj * ndc;
  return wp.xyz / max(1e-5, wp.w);
}

void main() {
  if (uSliceEnabled > 0.5 && dot(vWorldPos, uSliceNormal) > uSliceDist) {
    discard;
  }

  vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal);
  vec3 V = normalize(uCameraPos - vWorldPos);
  vec3 L = normalize(uSunDir);

  if (uRenderMode == 1) {
    float lit = max(0.0, dot(N, L)) * 0.65 + (N.y * 0.5 + 0.5) * 0.35;
    outColor = vec4(mix(vec3(0.22, 0.30, 0.36), vec3(0.76, 0.85, 0.89), lit), 0.92);
    return;
  }
  if (uRenderMode == 2) {
    outColor = vec4(vec3(0.18, 0.68, 0.86) * (0.45 + 0.55 * max(0.0, dot(N, L))), 0.88);
    return;
  }
  if (uRenderMode == 3) {
    vec3 dbg = fetchLut(vMatId, 7.0).rgb;
    float wave = fract(dot(vWorldPos.xz, normalize(vFlowDir.xz + vec2(1e-4))) * 2.0 - uTime * 1.4);
    outColor = vec4(dbg * mix(0.7, 1.15, smoothstep(0.4, 0.6, wave)), 0.88);
    return;
  }

  vec2 screenUv = gl_FragCoord.xy / uViewportSize;
  float bgDepth = texture(uOpaqueDepth, screenUv).r;
  vec3 bgWorld = reconstructWorldPos(screenUv, bgDepth);
  float waterThickness = max(0.0, length(bgWorld - vWorldPos));

  vec2 flow2 = normalize(vFlowDir.xz + vec2(1e-4, 0.0));
  float flowSpeed = vMatAux.x;
  float fallMask = vMatAux.y;

  float t1 = dot(vWorldPos.xz, flow2) * 5.2 - uTime * (1.8 + flowSpeed * 2.6);
  float t2 = dot(vWorldPos.xz, vec2(-flow2.y, flow2.x)) * 6.4 + sin(t1 * 0.6) * 1.4;
  float ripple = sin(t1) * 0.5 + sin(t2 - uTime * 1.3) * 0.5;

  vec3 rippleN = normalize(N + vec3(cos(t1) * 0.08, 0.0, sin(t2) * 0.08) * (0.6 + fallMask * 1.2));

  vec2 refrOffset = (rippleN.xz - N.xz) * 0.028 * clamp(waterThickness * 0.85, 0.0, 1.0);
  vec2 refrUv = clamp(screenUv + refrOffset, vec2(0.002), vec2(0.998));
  float refrDepth = texture(uOpaqueDepth, refrUv).r;
  vec3 bgColor = texture(uOpaqueColor, refrDepth >= gl_FragCoord.z ? refrUv : screenUv).rgb;

  // Deep Hoa Ha emerald-jade optical absorption
  float opticalDepth = clamp(waterThickness * 1.05 + fallMask * 0.3, 0.0, 4.0);
  vec3 shallowCol = fetchLut(16.0, 3.0).rgb;
  vec3 deepCol    = fetchLut(16.0, 0.0).rgb;
  vec3 transmit = exp(-opticalDepth * vec3(1.32, 0.52, 0.44));
  vec3 waterBody = mix(deepCol, shallowCol, clamp(exp(-opticalDepth * 0.78), 0.0, 1.0));
  vec3 refracted = bgColor * transmit + waterBody * (1.0 - transmit);

  float cCell = floor(vWorldPos.x * 7.5 + sin(vWorldPos.z * 3.0 - uTime * 2.0) * 0.6)
              + floor(vWorldPos.z * 7.5 + cos(vWorldPos.x * 3.0 - uTime * 1.7) * 0.6);
  float caustic = smoothstep(0.55, 0.88, sin(t1 * 1.1 + t2 * 0.9) * 0.5 + 0.5) * exp(-opticalDepth * 0.95);
  float pixelCaustic = smoothstep(0.35, 0.75, caustic + (hash31(vec3(cCell, floor(uTime * 3.0), 1.0)) - 0.5) * 0.12);
  refracted += fetchLut(16.0, 4.0).rgb * pixelCaustic * 0.30 * (1.0 - fallMask);

  float fresnel = pow(1.0 - max(0.0, dot(rippleN, V)), 3.5);
  vec3 skyRefl = mix(uSkyHorizon, uSkyTop, clamp(reflect(-V, rippleN).y * 0.7 + 0.3, 0.0, 1.0));
  vec3 col = mix(refracted, skyRefl, clamp(0.10 + fresnel * 0.68, 0.0, 0.84));

  vec3 H = normalize(L + V);
  float spec = pow(max(0.0, dot(rippleN, H)), 72.0);
  col += uSunColor * smoothstep(0.22, 0.42, spec) * 0.85;

  float shoreFoam = smoothstep(0.38, 0.03, waterThickness) * (1.0 - fallMask);
  float streamRibbons = smoothstep(0.28, 0.76, sin(vWorldPos.x * 16.0 + ripple * 2.2) * 0.5 + 0.5);
  float fallFoam = fallMask * clamp(0.32 + 0.56 * streamRibbons + 0.28 * flowSpeed, 0.0, 1.0);
  float crestFoam = smoothstep(0.45, 0.92, flowSpeed * 0.85 + ripple * 0.25);

  float foamMask = clamp(max(max(shoreFoam * 0.82, fallFoam), crestFoam * 0.78), 0.0, 1.0);
  vec3 fCell = floor(vWorldPos * 12.0 - vec3(0.0, uTime * 4.5 * fallMask, 0.0));
  float fNoise = hash31(fCell);
  float organicFoam = smoothstep(0.34, 0.62, foamMask + (fNoise - 0.5) * 0.24);
  float foamLit = clamp(max(0.0, dot(rippleN, L)) * 0.65 + 0.35, 0.0, 1.0);
  vec3 foamCol = sampleMaterialRamp(17.0, foamLit, 0.55);

  col = mix(col, foamCol, organicFoam * 0.92);

  float dist = length(uCameraPos - vWorldPos);
  float fogAmt = 1.0 - exp(-dist * dist * uFogDensity * uFogDensity);
  col = mix(col, uFogColor, clamp(fogAmt * 0.44, 0.0, 0.48));

  float alpha = clamp(mix(0.78, 0.98, max(organicFoam, clamp(opticalDepth * 0.48, 0.0, 1.0))), 0.74, 0.99);
  outColor = vec4(col, alpha);
}
`;

export const FULLSCREEN_VS = /* glsl */ `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

export const VOLUME_RAY_FS = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler3D;

in vec2 vUv;
out vec4 outColor;

uniform sampler3D uGasVolume;
uniform sampler2D uOpaqueDepth;
uniform mat4 uInvViewProj;
uniform vec3 uCameraPos;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uVolMin;
uniform vec3 uVolMax;
uniform float uTime;
uniform int uVolumeKind;
uniform int uRenderMode;
uniform float uSliceEnabled;
uniform vec3 uSliceNormal;
uniform float uSliceDist;

float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

vec2 intersectBox(vec3 ro, vec3 rd, vec3 bmin, vec3 bmax) {
  vec3 invD = 1.0 / rd;
  vec3 t0s = (bmin - ro) * invD;
  vec3 t1s = (bmax - ro) * invD;
  vec3 tsm = min(t0s, t1s);
  vec3 tbg = max(t0s, t1s);
  float tNear = max(max(tsm.x, tsm.y), tsm.z);
  float tFar  = min(min(tbg.x, tbg.y), tbg.z);
  return vec2(max(0.0, tNear), tFar);
}

vec3 worldFromDepth(vec2 uv, float depth01) {
  vec4 ndc = vec4(uv * 2.0 - 1.0, depth01 * 2.0 - 1.0, 1.0);
  vec4 wp = uInvViewProj * ndc;
  return wp.xyz / max(1e-5, wp.w);
}

// Single-fetch 3D volumetric sampler (fast mobile Safari & software WebGL friendly!)
vec4 sampleVolumeFast(vec3 worldPos, vec3 invSize) {
  vec3 uvw = (worldPos - uVolMin) * invSize;
  if (any(lessThan(uvw, vec3(0.0))) || any(greaterThan(uvw, vec3(1.0)))) {
    return vec4(0.0);
  }
  if (uVolumeKind == 0) {
    float drift = uTime * 0.014;
    vec3 e = min(uvw, 1.0 - uvw);
    float edgeFade = smoothstep(0.0, 0.13, min(e.x, min(e.y, e.z)));
    vec3 advUvw = vec3(fract(uvw.x - drift * (0.4 + 0.6 * uvw.y)), uvw.y, uvw.z);
    vec4 s = texture(uGasVolume, advUvw);
    float dens = max(0.0, s.r - (1.0 - s.b) * 0.22) * edgeFade;
    return vec4(dens, s.g, s.b, s.a);
  } else {
    vec2 centered = uvw.xz - 0.5;
    float ang = -uTime * (0.28 + 0.35 * uvw.y);
    float ca = cos(ang);
    float sa = sin(ang);
    vec2 rot = mat2(ca, -sa, sa, ca) * centered + 0.5;
    vec3 qiUvw = vec3(rot.x, fract(uvw.y - uTime * 0.06), rot.y);
    float radialFade = 1.0 - smoothstep(0.36, 0.5, length(centered));
    float yFade = smoothstep(0.0, 0.12, uvw.y) * smoothstep(1.0, 0.85, uvw.y);
    vec4 s = texture(uGasVolume, clamp(qiUvw, 0.005, 0.995));
    return vec4(s.r * radialFade * yFade, s.g, s.b, s.a);
  }
}

void main() {
  vec4 farH = uInvViewProj * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
  vec3 farW = farH.xyz / max(1e-5, farH.w);
  vec3 rd = normalize(farW - uCameraPos);
  vec3 ro = uCameraPos;

  vec2 hit = intersectBox(ro, rd, uVolMin, uVolMax);
  if (hit.x >= hit.y) {
    discard;
  }

  float bgDepth = texture(uOpaqueDepth, vUv).r;
  float maxDist = hit.y;
  if (bgDepth < 0.9999) {
    vec3 bgW = worldFromDepth(vUv, bgDepth);
    maxDist = min(maxDist, length(bgW - ro));
  }
  if (hit.x >= maxDist) {
    discard;
  }

  vec3 invSize = 1.0 / max(vec3(1e-4), uVolMax - uVolMin);
  const int STEPS = 28;
  float span = maxDist - hit.x;
  float stepLen = span / float(STEPS);
  float jitter = ign(gl_FragCoord.xy);
  float t = hit.x + stepLen * jitter;

  vec3 L = normalize(uSunDir);
  float cosTheta = dot(rd, L);
  float g = 0.52;
  float hg = (1.0 - g * g) / (4.0 * 3.14159 * pow(1.0 + g * g - 2.0 * g * cosTheta, 1.5));
  float sStep = (uVolMax.y - uVolMin.y) * 0.15;

  vec3 accum = vec3(0.0);
  float transmittance = 1.0;

  for (int i = 0; i < STEPS; i++) {
    vec3 p = ro + rd * t;
    if (uSliceEnabled > 0.5 && dot(p, uSliceNormal) > uSliceDist) {
      t += stepLen;
      continue;
    }

    vec4 samp = sampleVolumeFast(p, invSize);
    float d = samp.r;
    if (d > 0.02) {
      // 2-tap directional sun transmittance inside the 3D volume (6x faster, crisp billow self-shadowing!)
      float s1 = sampleVolumeFast(p + L * sStep, invSize).r;
      float s2 = sampleVolumeFast(p + L * (sStep * 2.2), invSize).r;
      float sunOcc = s1 * 1.45 + s2 * 1.15;
      float sunTrans = exp(-sunOcc * (uVolumeKind == 0 ? 2.45 : 0.85));
      float heightRatio = clamp((p.y - uVolMin.y) * invSize.y, 0.0, 1.0);

      vec3 scatterColor;
      if (uVolumeKind == 0) {
        float litVal = clamp(sunTrans * 0.78 + heightRatio * 0.24 + hg * 0.20 * sunTrans - 0.08, 0.0, 1.0);
        float band = floor(litVal * 5.0) / 5.0;
        float smoothBand = mix(litVal, band + smoothstep(0.22, 0.78, fract(litVal * 5.0)) * 0.2, uRenderMode == 1 ? 0.0 : 0.70);

        vec3 shadowUnder = vec3(0.11, 0.18, 0.30);
        vec3 midCloud    = vec3(0.46, 0.58, 0.69);
        vec3 sunCrest    = vec3(1.00, 0.95, 0.84);
        vec3 apricotRim  = vec3(1.00, 0.86, 0.64);

        scatterColor = smoothBand < 0.5
          ? mix(shadowUnder, midCloud, smoothBand * 2.0)
          : mix(midCloud, sunCrest, (smoothBand - 0.5) * 2.0);
        scatterColor += apricotRim * hg * sunTrans * 0.48;

        if (uRenderMode == 2) {
          scatterColor = mix(vec3(0.22, 0.38, 0.68), vec3(0.85, 0.92, 0.98), heightRatio);
        } else if (uRenderMode == 3) {
          scatterColor = mix(vec3(0.18, 0.58, 0.72), vec3(0.96, 0.76, 0.36), samp.b);
        }
      } else {
        float qiPhase = samp.g;
        float strata = samp.b;
        vec3 deepJade  = vec3(0.06, 0.34, 0.44);
        vec3 brightQi  = vec3(0.32, 0.88, 0.90);
        vec3 goldCond  = vec3(0.98, 0.84, 0.44);
        vec3 baseQi = mix(deepJade, brightQi, clamp(qiPhase * 1.15, 0.0, 1.0));
        scatterColor = mix(baseQi, goldCond, smoothstep(0.55, 0.90, strata));
        float qStep = floor(d * 6.0) / 6.0;
        scatterColor *= mix(0.75, 1.38, qStep + sunTrans * 0.25);

        if (uRenderMode == 1) {
          scatterColor = mix(vec3(0.3, 0.36, 0.4), vec3(0.84, 0.86, 0.88), d);
        }
      }

      float sigma = d * (uVolumeKind == 0 ? 1.72 : 1.25);
      float alpha = 1.0 - exp(-sigma * stepLen);
      accum += transmittance * scatterColor * alpha;
      transmittance *= (1.0 - alpha);
      if (transmittance < 0.03) break;
    }
    t += stepLen;
  }

  float finalAlpha = 1.0 - transmittance;
  if (finalAlpha < 0.005) discard;
  outColor = vec4(accum, finalAlpha);
}
`;

/**
 * Volumetric Cross-Section Interior Cap Shader (Research Mode):
 * Renders the TRUE 3D interior of any solid volumetric specimen along the interactive clipping plane,
 * proving continuous interior density, geological strata, crystal veins, and tree heartwood rings.
 */
export const SLICE_CAP_VS = /* glsl */ `#version 300 es
precision highp float;

layout(location = 0) in vec2 aCorner; // [-1, 1] quad
uniform mat4 uViewProj;
uniform vec3 uPlaneOrigin;
uniform vec3 uPlaneU;
uniform vec3 uPlaneV;

out vec3 vWorldPos;

void main() {
  vWorldPos = uPlaneOrigin + uPlaneU * aCorner.x + uPlaneV * aCorner.y;
  gl_Position = uViewProj * vec4(vWorldPos, 1.0);
}
`;

export const SLICE_CAP_FS = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler3D;

in vec3 vWorldPos;
out vec4 outColor;

uniform sampler3D uSliceVolume;
uniform sampler2D uMatLut;
uniform vec3 uVolMin;
uniform vec3 uVolMax;
uniform vec3 uSliceNormal;

vec4 fetchLutSlice(float matId, float row) {
  float u = (clamp(matId, 0.0, ${MAT_COUNT_F} - 1.0) + 0.5) / ${MAT_COUNT_F};
  float v = (row + 0.5) / 8.0;
  return texture(uMatLut, vec2(u, v));
}

void main() {
  vec3 uvw = (vWorldPos - uVolMin) / max(vec3(1e-4), uVolMax - uVolMin);
  if (any(lessThan(uvw, vec3(0.001))) || any(greaterThan(uvw, vec3(0.999)))) {
    discard;
  }
  vec4 vox = texture(uSliceVolume, uvw);
  float encodedSdf = vox.r; // > 0.5 means strictly INSIDE solid volumetric matter!
  if (encodedSdf < 0.502) {
    discard;
  }

  float depthInside = clamp((encodedSdf - 0.5) * 2.0, 0.0, 1.0);
  float matId = floor(vox.g * (${MAT_COUNT_F} - 1.0) + 0.5);
  float stratum = vox.b;
  float aux = vox.a;

  // Heartwood/Strata interior concentric iso-contours proving true volumetric depth
  float isoRing = smoothstep(0.42, 0.58, abs(fract(depthInside * 9.0) - 0.5) * 2.0);
  float strataBand = smoothstep(0.35, 0.65, fract(stratum * 12.0));

  vec3 coreCol = fetchLutSlice(matId, 1.0).rgb;
  vec3 midCol  = fetchLutSlice(matId, 3.0).rgb;
  vec3 rimCol  = fetchLutSlice(matId, 4.0).rgb;

  vec3 col = mix(midCol, coreCol, depthInside * 0.72);
  col *= mix(0.86, 1.08, isoRing * 0.65 + strataBand * 0.35);

  // Subtle internal glowing vein/moisture trace
  col = mix(col, rimCol, aux * 0.22);

  // Crisp luminous rim right on the volumetric surface boundary (depthInside ~ 0)
  float cutBorder = 1.0 - smoothstep(0.0, 0.055, depthInside);
  col = mix(col, vec3(0.98, 0.93, 0.76), cutBorder * 0.78);

  outColor = vec4(col, 1.0);
}
`;

export const SKY_FS = /* glsl */ `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform mat4 uInvViewProj;
uniform vec3 uCameraPos;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uFogColor;
uniform int uIsolatedMode;
uniform int uRenderMode;

void main() {
  vec4 farH = uInvViewProj * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
  vec3 rd = normalize(farH.xyz / max(1e-5, farH.w) - uCameraPos);

  if (uIsolatedMode == 1 || uRenderMode == 1) {
    // Clean neutral museum inspection backdrop for Isolated & Raw Form verification
    float grad = clamp(rd.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 bot = vec3(0.10, 0.13, 0.17);
    vec3 top = vec3(0.20, 0.25, 0.31);
    outColor = vec4(mix(bot, top, smoothstep(0.15, 0.9, grad)), 1.0);
    return;
  }

  float h = clamp(rd.y, -0.4, 1.0);
  vec3 col;
  if (h >= 0.0) {
    float t = pow(clamp(h, 0.0, 1.0), 0.58);
    // Subtle Hoa Ha sơn thủy stepped atmospheric bands
    float stepped = mix(t, floor(t * 14.0) / 14.0, 0.24);
    col = mix(uSkyHorizon, uSkyTop, stepped);
  } else {
    col = mix(uSkyHorizon, uFogColor * 0.58, clamp(-h * 2.8, 0.0, 1.0));
  }

  // Distant painterly ink-mountain silhouette bands on horizon for Hoa Ha spatial depth
  float az = atan(rd.z, rd.x);
  float ridge1 = 0.038 + 0.032 * sin(az * 3.0 + 0.6) + 0.018 * sin(az * 7.0 - 1.1) + 0.008 * cos(az * 13.0);
  float ridge2 = 0.015 + 0.022 * sin(az * 4.0 + 2.4) + 0.011 * cos(az * 11.0 + 0.4);
  if (rd.y < ridge1 && rd.y > -0.18) {
    float fade = smoothstep(ridge1, ridge1 - 0.012, rd.y);
    col = mix(col, mix(uSkyHorizon, uFogColor * 0.72, 0.55), fade * 0.55);
  }
  if (rd.y < ridge2 && rd.y > -0.22) {
    float fade = smoothstep(ridge2, ridge2 - 0.01, rd.y);
    col = mix(col, uFogColor * 0.64, fade * 0.68);
  }

  // Soft solar disc + warm mist aureole
  float sunDot = max(0.0, dot(rd, normalize(uSunDir)));
  float halo = pow(sunDot, 12.0) * 0.28 + pow(sunDot, 120.0) * 0.55;
  float disc = smoothstep(0.9982, 0.9994, sunDot) * 0.75;
  col += uSunColor * (halo + disc);

  outColor = vec4(col, 1.0);
}
`;

export const LINE_VS = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec4 aColor;
uniform mat4 uViewProj;
out vec4 vColor;
void main() {
  vColor = aColor;
  gl_Position = uViewProj * vec4(aPosition, 1.0);
}
`;

export const LINE_FS = /* glsl */ `#version 300 es
precision highp float;
in vec4 vColor;
out vec4 outColor;
void main() {
  outColor = vColor;
}
`;

export const BLIT_FS = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform sampler2D uMainColor;
uniform vec2 uTexSize;
uniform int uPixelMode; // 0=Native crisp, 1=Fine Organic Pixel, 2=Classic 3D Pixel
uniform int uRawMode;

void main() {
  vec2 uv = vUv;
  if (uPixelMode > 0 && uRawMode == 0) {
    // Crisp nearest-center texel sampling on intentional reduced internal target
    uv = (floor(vUv * uTexSize) + 0.5) / uTexSize;
  }
  vec3 col = texture(uMainColor, uv).rgb;

  if (uRawMode == 0) {
    // Restrained ACES-inspired filmic curve preserving saturated Hoa Ha jade, ochre, and ink depths
    col = (col * (2.35 * col + 0.04)) / (col * (2.25 * col + 0.52) + 0.12);
    // Gentle vignette focusing attention on the sculpted form without crushing corners
    vec2 q = vUv - 0.5;
    float vig = 1.0 - dot(q, q) * 0.24;
    col *= vig;
  }

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;
