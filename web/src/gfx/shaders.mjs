// Two passes: the world is drawn in 3D into a small G-buffer (SAMPLES x SAMPLES per
// character cell), then each cell is translated into one coloured glyph. The samples of
// a cell choose the glyph by its shape: 'd', 'b', 'q', 'P' round a silhouette off, and
// quotes, brackets or slashes follow whatever is brighter inside.
export const SAMPLES = 4;

export const MODEL_VS = `#version 300 es
layout(location=0) in vec3 aPosA;
layout(location=1) in vec3 aPosB;
layout(location=2) in vec4 aColor;
uniform mat4 uViewProj;
uniform mat4 uLightViewProj;
uniform vec3 uPos, uScale;
uniform mat3 uTurn;
uniform float uYaw, uMix, uQuantum, uTime, uSway, uHeight, uClass;
uniform vec4 uTint;
uniform vec4 uPalette[8];
uniform int uPaletted;
out vec3 vWorld;
out vec3 vRest;
out vec3 vAlbedo;
out vec4 vLight;
flat out float vClass;
flat out float vPiece;
out vec3 vCore;
uniform float uPiece;
void main() {
  vec3 local = mix(aPosA, aPosB, uMix) * uQuantum;
  float lift = clamp(local.y / max(uHeight, 0.001), 0.0, 1.0);
  // Laid the way a limb points before the whole creature turns.
  local = uTurn * (local * uScale);
  float c = cos(uYaw), s = sin(uYaw);
  vec3 world = vec3(c * local.x + s * local.z, local.y, -s * local.x + c * local.z) + uPos;
  float leaf = floor((uClass >= 0.0 ? uClass : aColor.a * 255.0) + 0.5);
  if (uPaletted == 0 && leaf == 7.0) {
    // Hashed from the resting position: the same ragged crown on every frame.
    vec3 ragged = fract(sin(world * 12.9898 + world.yzx * 78.233) * 43758.5453) - 0.5;
    world += ragged * vec3(0.34, 0.26, 0.34) * smoothstep(0.1, 0.5, lift);
  }
  // From the heart of the thing outwards: what gives a crown its roundness.
  vCore = world - uPos - vec3(0.0, uHeight * uScale.y * 0.6, 0.0);
  // Surface patterns follow the resting shape, so they ride the wind with it.
  vRest = world;
  float gust = sin(uTime * 1.1 + world.x * 0.55 + world.z * 0.8) + 0.35 * sin(uTime * 1.9 + world.x * 1.1);
  world.x += gust * uSway * lift * lift;
  vec3 albedo = aColor.rgb;
  float tag = floor(aColor.a * 255.0 + 0.5);
  float kind = tag;
  if (uPaletted == 1) {
    vec4 swap = uPalette[int(min(tag, 7.0))];
    // Dark hair goes darker still, or it melts into the face.
    if (tag == 1.0) swap.rgb *= mix(0.55, 1.0, smoothstep(0.2, 0.6, dot(swap.rgb, vec3(0.3, 0.55, 0.15))));
    if (tag != 10.0) albedo = mix(albedo, swap.rgb, swap.a);
    kind = 8.0;
  }
  // Creature eyes (tag 29) glow in their own colour whatever tints the body.
  if (tag == 29.0) kind = 9.0;
  // Above 1 the leaves take the hue whole and only keep their own light and shade.
  else if (uTint.a > 1.0) { if (leaf == 7.0) albedo = uTint.rgb * (0.45 + 1.5 * dot(albedo, vec3(0.3, 0.6, 0.1))); }
  else albedo = mix(albedo, albedo * uTint.rgb * 2.0, uTint.a);
  if (uClass >= 0.0) kind = uClass;
  if (kind > 30.0) kind = 4.0;
  // What a figure is made of, piece by piece: a seam is drawn where two of them meet.
  vPiece = uPaletted == 1 ? tag + 1.0 : 16.0 + mod(kind * 7.0 + uPiece * 13.0, 230.0);
  vWorld = world;
  vAlbedo = albedo;
  vClass = kind;
  vLight = uLightViewProj * vec4(world, 1.0);
  gl_Position = uViewProj * vec4(world, 1.0);
}`;

export const GROUND_VS = `#version 300 es
layout(location=0) in vec3 aPos;
uniform mat4 uViewProj;
uniform mat4 uLightViewProj;
out vec3 vWorld;
out vec4 vLight;
void main() {
  vWorld = aPos;
  vLight = uLightViewProj * vec4(aPos, 1.0);
  gl_Position = uViewProj * vec4(aPos, 1.0);
}`;

const LIGHTING = `
uniform sampler2D uShadow;
uniform vec3 uSunDir, uSunColor, uSkyColor, uBounceColor;
uniform int uLightCount;
uniform vec4 uLightPos[24];
uniform vec3 uLightColor[24];

float shadowAt(vec4 lightSpace) {
  vec3 p = lightSpace.xyz / lightSpace.w * 0.5 + 0.5;
  if (p.x <= 0.0 || p.x >= 1.0 || p.y <= 0.0 || p.y >= 1.0 || p.z >= 1.0) return 1.0;
  float texel = 1.0 / float(textureSize(uShadow, 0).x);
  float lit = 0.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
    float depth = texture(uShadow, p.xy + vec2(x, y) * texel * 1.3).r;
    lit += p.z - 0.0025 > depth ? 0.0 : 1.0;
  }
  return lit / 9.0;
}

vec3 illuminate(vec3 albedo, vec3 world, vec3 n, vec4 lightSpace) {
  float sun = max(dot(n, uSunDir), 0.0) * shadowAt(lightSpace);
  vec3 light = mix(uBounceColor, uSkyColor, n.y * 0.5 + 0.5) + uSunColor * sun;
  for (int i = 0; i < uLightCount; i++) {
    vec3 delta = uLightPos[i].xyz - world;
    float reach = uLightPos[i].w;
    float distance = length(delta);
    if (distance >= reach) continue;
    float fall = 1.0 - distance / reach;
    float facing = 0.45 + 0.55 * max(dot(n, delta / max(distance, 0.001)), 0.0);
    light += uLightColor[i] * fall * fall * facing;
  }
  return albedo * light;
}`;

const NOISE = `
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}`;

export const MODEL_FS = `#version 300 es
precision highp float;
in vec3 vWorld;
in vec3 vRest;
in vec3 vAlbedo;
in vec4 vLight;
flat in float vClass;
flat in float vPiece;
in vec3 vCore;
uniform float uObject, uFlash, uTime, uGlow, uRim, uCut, uPlain;
uniform vec3 uRimColor, uViewDir, uFocus;
layout(location=0) out vec4 oColor;
layout(location=1) out vec4 oId;
${LIGHTING}
${NOISE}
void main() {
  // Whatever stands between the camera and the traveller thins out around them.
  if (uCut > 0.0) {
    vec3 gap = vWorld - uFocus;
    float toward = dot(gap, uViewDir);
    if (toward > 0.45 && length(gap - uViewDir * toward) < 1.7 && hash(floor(gl_FragCoord.xy / ${SAMPLES}.0)) < 0.72) discard;
  }
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  float grain = 0.86 + 0.28 * noise(vRest.xz * 5.0 + vRest.y * 7.0);
  int kind = int(vClass + 0.5);
  // Foliage breaks into clumps so a crown is never a flat disc.
  if (kind == 7) {
    // Leaf clumps with deep shade between them.
    float clump = noise(vRest.xz * 2.4 + vRest.y * 3.0);
    float leaflet = noise(vRest.xz * 7.5 - vRest.y * 6.0);
    // Lit like a ball, in broad strokes the leaves break up: bright on the side of the
    // light, deep underneath.
    float round = dot(normalize(vCore), normalize(vec3(-0.5, 0.75, 0.45))) + (clump - 0.5) * 1.5 + (leaflet - 0.5) * 0.9;
    grain = round < -0.2 ? 0.24 : round < 0.25 ? 0.44 : round < 0.68 ? 0.72 : round < 1.05 ? 1.0 : 1.36;
    if (clump * leaflet < 0.045) discard;
  }
  // Dressed stone shows its joints, so a wall or a ruin is never a blank box.
  // Boulders and separate stones get uneven facets instead of joints.
  if (kind == 4 && uPlain > 0.0) grain *= 0.68 + 0.64 * noise(vRest.xz * 2.3 + vRest.y * 3.4);
  if (kind == 4 && uRim == 0.0 && uPlain == 0.0) {
    float course = floor(vWorld.z * 2.1 + vWorld.y * 2.6);
    float along = vWorld.x * 1.35 + course * 0.5;
    if (fract(vWorld.z * 2.1 + vWorld.y * 2.6) < 0.16 || fract(along) < 0.09) grain *= 0.6;
    else grain *= 0.86 + 0.3 * hash(vec2(floor(along), course));
  }
  // Roofs are laid in courses: a shadowed lip every few tiles up the slope.
  if (kind == 6) {
    // Each slate has its own shade, and the courses are laid half a slate apart.
    float up = vWorld.y * 4.2, row = floor(up), slate = (vWorld.x + vWorld.z * 0.35) * 2.6 + row * 0.5;
    grain *= (0.78 + 0.5 * hash(vec2(floor(slate), row))) * (fract(up) < 0.24 || fract(slate) < 0.13 ? 0.6 : 1.08);
  }
  if (uRim > 0.0 && kind != 7) grain = 1.0;
  vec3 color = illuminate(vAlbedo * grain, vWorld, n, vLight);
  if (kind == 9) color = vAlbedo * (1.05 + 0.2 * sin(uTime * 7.0 + vWorld.x * 3.0)) * uGlow;
  if (kind == 14) color += vAlbedo * 0.35;
  // A cool back light traces the edge of the figures against the night.
  if (uRim > 0.0) {
    // Light in four plain steps, warm where it falls and cool where it does not: a small
    // figure reads by its volumes, not by its grain.
    float h = dot(n, normalize(vec3(-0.5, 0.72, 0.62))) * 0.5 + 0.5;
    float step4 = h < 0.34 ? 0.8 : h < 0.58 ? 0.98 : h < 0.82 ? 1.12 : 1.3;
    color *= step4 * mix(vec3(0.92, 0.94, 1.08), vec3(1.06, 1.01, 0.94), h);
    color = max(mix(vec3(dot(color, vec3(0.3, 0.55, 0.15))), color, 1.18), 0.0);
    color += uRimColor * uRim * 0.3 * pow(1.0 - abs(dot(n, uViewDir)), 3.0);
  }
  // Too bright keeps its hue: skin in full sun stays skin, it does not turn yellow.
  color /= max(1.0, max(color.r, max(color.g, color.b)) * 0.84);
  color = mix(color, vec3(1.4, 0.85, 0.7), uFlash);
  oColor = vec4(color / (1.0 + color * 0.18), vClass / 32.0);
  oId = vec4(mod(uObject, 256.0) / 255.0, floor(uObject / 256.0) / 255.0, vPiece / 255.0, 1.0);
}`;

export const GROUND_FS = `#version 300 es
precision highp float;
in vec3 vWorld;
in vec4 vLight;
uniform sampler2D uGroundColor, uGroundKind;
uniform vec4 uGroundRect;
uniform float uTime, uMoonX, uNight;
layout(location=0) out vec4 oColor;
layout(location=1) out vec4 oId;
${LIGHTING}
${NOISE}
void main() {
  vec2 uv = (vWorld.xz - uGroundRect.xy) / uGroundRect.zw;
  vec3 albedo = texture(uGroundColor, uv).rgb;
  float kind = floor(texture(uGroundKind, uv).r * 255.0 + 0.5);
  // Where two grounds meet, the line frays: grass over a path, sand over stone.
  vec2 frayed = uv + (vec2(noise(vWorld.xz * 4.3), noise(vWorld.zx * 4.3 + 9.0)) - 0.5) * 0.62 / uGroundRect.zw
    + (vec2(noise(vWorld.xz * 11.0 + 3.0), noise(vWorld.zx * 11.0)) - 0.5) * 0.3 / uGroundRect.zw;
  float other = floor(texture(uGroundKind, frayed).r * 255.0 + 0.5);
  if (other != kind && other != 0.0 && kind != 0.0 && kind != 5.0 && other != 5.0 && kind != 3.0 && other != 3.0) { kind = other; albedo = texture(uGroundColor, frayed).rgb; }
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  float broad = noise(vWorld.xz * 0.33);
  float fine = noise(vWorld.xz * 3.7);
  albedo *= 0.77 + 0.36 * broad + 0.1 * fine;
  if (kind == 16.0) {
    float wet = noise(vWorld.xz * 0.55 + 17.0), lump = noise(vWorld.xz * 2.1 + 5.0);
    albedo *= (0.72 + 0.62 * smoothstep(0.35, 0.8, lump)) * mix(0.74, 1.16, smoothstep(0.28, 0.6, wet));
  }
  if (kind == 12.0 || kind == 11.0) {
    // Dunes and drifts: long backs lit on one side, a soft hollow behind each.
    float snow = kind == 11.0 ? 1.0 : 0.0;
    vec2 at = vWorld.xz * mix(vec2(0.2, 0.62), vec2(0.17, 0.4), snow);
    float back = noise(at + noise(vWorld.xz * 0.35) * 1.3), front = noise(at + noise(vWorld.xz * 0.35) * 1.3 + vec2(0.12, 0.3));
    float slope = clamp((back - front) * 3.4, -1.0, 1.0);
    albedo *= mix(vec3(1.0 + slope * 0.32), vec3(1.0 + slope * 0.3, 1.0 + slope * 0.24, 1.0 + slope * 0.14), snow);
  }
  if (kind == 1.0) {
    // A meadow is never one green: dry patches, deep ones, and a grain of clumps.
    float dry = noise(vWorld.xz * 0.21 + 40.0), clump = noise(vWorld.xz * 1.5 + 7.0);
    albedo *= mix(vec3(0.8, 0.95, 0.96), vec3(1.24, 1.1, 0.78), smoothstep(0.3, 0.75, dry));
    albedo *= 0.74 + 0.5 * smoothstep(0.25, 0.8, clump);
  }
  vec3 color;
  if (kind == 3.0) {
    // Never one blue: deep water in places, shallows in others.
    albedo *= mix(vec3(0.5, 0.62, 0.78), vec3(1.12, 1.16, 1.06), smoothstep(0.22, 0.72, noise(vWorld.xz * 0.24 + 11.0) * 0.7 + noise(vWorld.xz * 0.7) * 0.3));
    float wave = noise(vec2(vWorld.x * 1.1 - uTime * 0.55, vWorld.z * 5.5 + sin(uTime * 0.7 + vWorld.x)));
    color = illuminate(albedo, vWorld, vec3(0.0, 1.0, 0.0), vLight) * (0.75 + 0.9 * wave * wave);
    float column = exp(-pow((vWorld.x - uMoonX) * 1.6, 2.0));
    float glint = step(0.62, noise(vec2(vWorld.x * 3.0, vWorld.z * 7.0 - uTime * 1.4)));
    color += mix(vec3(1.0, 0.9, 0.62), vec3(0.62, 0.74, 1.0), uNight) * column * (0.2 + 0.8 * glint);
    color += vec3(0.3, 0.4, 0.55) * step(0.86, wave) * 0.5;
  } else if (kind == 13.0) {
    float flow = noise(vWorld.xz * 1.8 + vec2(uTime * 0.25, -uTime * 0.18));
    color = albedo * (0.55 + 1.3 * flow * flow);
  } else {
    color = illuminate(albedo, vWorld, n, vLight);
  }
  // As for the things that stand on it: boards beside a fire glow orange, never green.
  color /= max(1.0, max(color.r, max(color.g, color.b)) * 0.84);
  oColor = vec4(color / (1.0 + color * 0.18), kind / 32.0);
  oId = vec4(0.0, 0.0, 0.0, 1.0);
}`;

export const SHADOW_FS = `#version 300 es
precision highp float;
void main() {}`;

export const POINT_VS = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec4 aColor;
uniform mat4 uViewProj;
out vec4 vColor;
void main() {
  vColor = aColor;
  gl_Position = uViewProj * vec4(aPos, 1.0);
  gl_PointSize = ${SAMPLES}.0;
}`;

export const POINT_FS = `#version 300 es
precision highp float;
in vec4 vColor;
layout(location=0) out vec4 oColor;
layout(location=1) out vec4 oId;
void main() {
  oColor = vec4(vColor.rgb, floor(vColor.a * 255.0 + 0.5) / 32.0);
  oId = vec4(0.0, 0.0, 0.0, 1.0);
}`;

export const SCREEN_VS = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const ASCII_FS = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uColor, uId, uDepth;
uniform vec2 uCell, uOffset, uView;
uniform ivec2 uOrigin;
uniform vec2 uHero;
uniform float uTime, uWind, uMist;
uniform vec3 uVoid, uMistColor;
layout(location=0) out vec4 oFront;
layout(location=1) out vec4 oBack;
${NOISE}

const int S = ${SAMPLES};
struct Cell { vec3 color; int kind; int object; int piece; float depth; vec3 bright; vec3 dark; int lit; int cover; vec3 behind; };

int objectAt(ivec2 t) {
  vec2 v = texelFetch(uId, t, 0).rg;
  return int(v.r * 255.0 + 0.5) + int(v.g * 255.0 + 0.5) * 256;
}
float weigh(vec3 c) { return dot(c, vec3(0.3, 0.55, 0.15)); }

// The samples of a cell: an object wins over the ground behind it, so thin limbs and
// posts are never averaged away. The quarters it covers, and those it lights, are kept.
Cell readCell(ivec2 cell) {
  ivec2 limit = textureSize(uColor, 0) - 1;
  Cell result;
  result.color = vec3(0.0); result.kind = 0; result.object = 0; result.piece = 0; result.depth = 1.0; result.lit = 15; result.cover = 15; result.behind = vec3(0.0);
  vec4 found[S * S]; int ids[S * S];
  float ground = 1.0;
  for (int i = 0; i < S * S; i++) {
    ivec2 t = clamp(cell * S + ivec2(i % S, i / S), ivec2(0), limit);
    found[i] = texelFetch(uColor, t, 0); ids[i] = objectAt(t);
    float depth = texelFetch(uDepth, t, 0).r;
    if (ids[i] != 0) { if (depth < result.depth) { result.depth = depth; result.object = ids[i]; result.kind = int(found[i].a * 32.0 + 0.5); result.piece = int(texelFetch(uId, t, 0).b * 255.0 + 0.5); } }
    else ground = min(ground, depth);
  }
  // A speck of an object is not worth a character.
  int count = 0;
  for (int i = 0; i < S * S; i++) if (ids[i] == result.object) count++;
  if (result.object != 0 && count < 3) {
    int other = 0; for (int i = 0; i < S * S; i++) if (ids[i] != result.object) other = ids[i];
    result.object = other; count = 0; result.depth = ground;
    for (int i = 0; i < S * S; i++) if (ids[i] == other) { count++; result.kind = int(found[i].a * 32.0 + 0.5); }
    if (other != 0) result.depth = texelFetch(uDepth, clamp(cell * S + S / 2, ivec2(0), limit), 0).r;
  } else if (result.object == 0) {
    result.kind = int(found[S + 1].a * 32.0 + 0.5); result.depth = ground;
  }
  int quarters[4] = int[4](0, 0, 0, 0); float weights[4] = float[4](0.0, 0.0, 0.0, 0.0);
  for (int i = 0; i < S * S; i++) {
    if (ids[i] != result.object) { result.behind += found[i].rgb; continue; }
    // 0 1 above, 2 3 below: the rows of the buffer go upwards.
    int q = (i % S >= S / 2 ? 1 : 0) + (i / S >= S / 2 ? 0 : 2);
    result.color += found[i].rgb; quarters[q]++; weights[q] += weigh(found[i].rgb);
  }
  result.color /= float(max(count, 1)); result.behind /= float(max(S * S - count, 1));
  float mean = weigh(result.color);
  result.lit = 0; result.cover = 0; result.bright = vec3(0.0); result.dark = vec3(0.0);
  float bright = 0.0, dark = 0.0;
  for (int q = 0; q < 4; q++) {
    if (quarters[q] * 2 >= S) result.cover |= 1 << q;
    if (quarters[q] > 0 && weights[q] / float(quarters[q]) >= mean) result.lit |= 1 << q;
  }
  for (int i = 0; i < S * S; i++) if (ids[i] == result.object) {
    if (weigh(found[i].rgb) >= mean) { result.bright += found[i].rgb; bright += 1.0; } else { result.dark += found[i].rgb; dark += 1.0; }
  }
  result.bright = bright > 0.0 ? result.bright / bright : result.color;
  result.dark = dark > 0.0 ? result.dark / dark : result.color;
  return result;
}

// Next door, only what is there and how far matters.
struct Side { int object; int piece; float depth; };
Side sideOf(ivec2 cell) {
  ivec2 limit = textureSize(uColor, 0) - 1;
  Side result = Side(0, 0, 1.0); float ground = 1.0;
  for (int i = 0; i < 4; i++) {
    ivec2 t = clamp(cell * S + ivec2(1 + (i & 1) * (S / 2 - 1) , 1 + (i >> 1) * (S / 2 - 1)), ivec2(0), limit);
    int id = objectAt(t); float depth = texelFetch(uDepth, t, 0).r;
    if (id != 0) { if (depth < result.depth) { result.depth = depth; result.object = id; result.piece = int(texelFetch(uId, t, 0).b * 255.0 + 0.5); } }
    else ground = min(ground, depth);
  }
  if (result.object == 0) result.depth = ground;
  return result;
}

void main() {
  ivec2 cell = ivec2(gl_FragCoord.xy);
  ivec2 absolute = uOrigin + cell;
  vec2 anchor = vec2(absolute);
  Cell here = readCell(cell);
  float seed = hash(anchor);
  float other = hash(anchor + 71.7);

  vec3 color = here.color;
  int kind = here.kind;
  float lum = dot(color, vec3(0.3, 0.55, 0.15));
  int level = clamp(int(pow(lum, 0.72) * 11.0 + (seed - 0.5) * 2.2 + 0.6), 0, 11);
  float boost = 1.55;
  float backing = 0.2;

  if (here.object == 0) {
    if (kind == 1) {
      // Grass: blades that lean with the wind and part around the traveller.
      float wind = sin(uTime * 0.9 * uWind - anchor.x * 0.11 - anchor.y * 0.07 + seed * 0.3) + noise(anchor * 0.05 + uTime * 0.05 * uWind) - 0.5;
      // Tall in clumps, short between them: the eye gets somewhere to rest.
      float tall = noise(anchor * vec2(0.085, 0.14) + 5.0) * 0.65 + noise(anchor * vec2(0.23, 0.36)) * 0.35;
      if (tall > 0.47 && seed < 0.72) {
        level = wind > 0.55 ? 10 : wind < -0.75 ? 11 : 9;
        boost = 0.95 + other * 0.9;
      } else {
        level = seed < 0.8 ? 1 + int(other * 7.0) : 0;
        boost = 0.95 + other * 0.75;
      }
      vec2 away = (vec2(cell) - uHero) * vec2(1.0, 1.7);
      float near = length(away);
      if (near < 6.5 && seed < 0.8) level = away.x < 0.0 ? 11 : 10;
      if (near < 4.0) boost *= 0.55;
      if (other > 0.988) { level = 11; color = mix(vec3(0.95, 0.96, 0.88), vec3(0.95, 0.82, 0.45), step(0.6, hash(anchor * 3.1))); kind = 15; level = 1; boost = 1.0; }
      backing = 0.27;
    } else if (kind == 3) {
      float drift = noise(vec2(anchor.x * 0.16 - uTime * 0.9 * uWind, anchor.y * 1.7));
      // Calm stretches between the runs of ripples, so the surface is not one hatching.
      float calm = noise(vec2(anchor.x * 0.035 - uTime * 0.12 * uWind, anchor.y * 0.13));
      level = calm > 0.5 && lum < 0.5 ? (drift > 0.66 ? 3 : drift > 0.5 ? 1 : 0) : clamp(int(lum * 9.0 + drift * 6.0 - 1.5), 1, 11);
      boost = 1.42;
      backing = 0.62;
    } else if (kind == 12) {
      // Sand: long wind ripples over an almost bare surface.
      float ripple = sin(anchor.y * 1.05 + noise(anchor * vec2(0.055, 0.1)) * 11.0);
      bool crest = ripple > 0.55 && noise(anchor * vec2(0.13, 0.4)) > 0.44;
      level = crest ? (seed < 0.75 ? 4 : 3) : seed < 0.16 ? 1 : 0;
      boost = crest ? 0.94 + other * 0.24 : 1.16;
      backing = 0.62;
    } else if (kind == 11) {
      // Snow: smooth, a few drift lines and rare sparkles.
      float drift = sin(anchor.y * 0.75 + noise(anchor * vec2(0.04, 0.09)) * 10.0);
      level = seed > 0.987 ? 9 : drift > 0.9 ? 3 : seed < 0.07 ? 1 : 0;
      boost = seed > 0.987 ? 1.5 : drift > 0.9 ? 0.86 : 1.06;
      backing = 0.76;
    } else if (kind == 16) {
      // Mud and moss: matted in places, cracked or bare in others.
      float mat = noise(anchor * vec2(0.07, 0.12) + 3.0) * 0.6 + noise(anchor * vec2(0.21, 0.33)) * 0.4;
      level = mat > 0.52 ? (seed < 0.8 ? 1 + int(other * 7.0) : 0) : seed < 0.3 ? 1 + int(other * 3.0) : 0;
      boost = mat > 0.52 ? 1.05 + other * 0.85 : 1.1;
      backing = 0.4;
    } else if (kind == 2) {
      // Paths and earth: loose pebbles gathered in patches.
      float patchy = noise(anchor * vec2(0.14, 0.24));
      level = seed < 0.02 + patchy * patchy * 0.3 ? 4 + int(other * 6.0) : seed < 0.36 ? 1 : 0;
      boost = level > 1 ? 1.34 : 1.12;
      backing = 0.52;
    } else if (kind == 17) {
      // Paving: a few small chips on a plain slab; the joints are in the colour.
      level = seed < 0.05 ? 4 : seed < 0.26 ? 1 : 0;
      boost = 1.12;
      backing = 0.6;
    } else if (kind == 4 || kind == 14) {
      // Bare rock: cracks that follow the lie of the stone.
      float seam = abs(noise(anchor * vec2(0.09, 0.2)) - 0.5);
      level = seam < 0.035 ? 3 + int(other * 3.0) : seed < 0.1 ? 1 : 0;
      boost = seam < 0.035 ? 0.55 : 1.35;
      backing = 0.56;
    } else if (kind == 5) {
      // Boards: the joints are in the colour, the grain only comes in patches.
      float grain = noise(anchor * vec2(0.1, 0.55));
      level = grain > 0.68 ? (seed < 0.5 ? 2 : 3) : seed < 0.16 ? 1 : 0;
      boost = 1.16;
      backing = 0.58;
    } else if (kind == 13) {
      boost = 1.35;
      backing = 0.55;
    }
  } else {
    boost = 1.5;
    backing = 0.34;
    if (kind == 8) { boost = 1.38; backing = 0.46; level = clamp(int(lum * 11.0 + 2.0 + (seed - 0.5)), 3, 11); }
    if (kind == 9) { boost = 1.2; backing = 0.6; }
    // Stone is speckled, so a broad face never prints as rows of one character.
    if (kind == 4) level = clamp(level + int(floor(hash(anchor * 1.7) * 5.0)) - 3, 1, 11);
    if (kind == 7) {
      level = clamp(int(lum * 12.0 + (seed - 0.5) * 6.0), 1, 11);
      boost = 1.25 + other * 0.6;
      backing = 0.3;
    }
  }

  Side left = sideOf(cell + ivec2(-1, 0)), right = sideOf(cell + ivec2(1, 0));
  Side up = sideOf(cell + ivec2(0, 1)), down = sideOf(cell + ivec2(0, -1));
  vec3 lower = color;
  if (here.object != 0) {
    bool figure = here.object >= 1998;
    // Where two parts meet, the one behind falls into shade: an arm leaves the chest,
    // a chin the neck, a cloak the back.
    float seam = 1.0; const float FAR = 0.0011;
    if (left.object == here.object && here.depth - left.depth > FAR) seam = min(seam, 0.62);
    if (right.object == here.object && here.depth - right.depth > FAR) seam = min(seam, 0.62);
    if (up.object == here.object && here.depth - up.depth > FAR) seam = min(seam, 0.58);
    if (down.object == here.object && here.depth - down.depth > FAR) seam = min(seam, 0.7);
    if (figure && up.object == here.object && up.piece != here.piece) seam = min(seam, 0.74);
    float contrast = weigh(here.bright) - weigh(here.dark);
    lower = here.dark;
    if (here.cover != 15 && here.cover != 0) {
      // The rim of a shape: a letter that fills the same corners, over what lies behind.
      kind = 19; level = here.cover; boost *= kind == 7 ? 1.0 : 1.12;
      float share = float((here.cover & 1) + (here.cover >> 1 & 1) + (here.cover >> 2 & 1) + (here.cover >> 3 & 1)) * 0.25;
      // A small figure keeps its full width: half a cell of cloth still reads as cloth.
      lower = mix(here.behind * 0.35, here.color, figure ? smoothstep(0.1, 0.6, share) : share * share); backing = figure ? 0.66 : 0.5;
    } else if (kind != 7 && contrast > (figure ? 0.17 + 0.2 * lum : 0.1 + 0.16 * lum) && here.lit != 0 && here.lit != 15) {
      kind = 19; level = here.lit; color = here.bright;
      backing = figure ? 0.8 : 0.5;
    }
    boost *= seam; backing *= seam;
    // The edge that faces the sky catches it; the one that faces the ground does not.
    if (here.cover == 15) {
      if (up.object != here.object && up.depth > here.depth) boost *= 1.22;
      else if (down.object != here.object && down.depth > here.depth) { boost *= 0.72; backing *= 0.8; }
    }
  } else {
    // Dark halo behind objects: the hard outline that lifts them off the ground.
    float halo = 0.0;
    if (left.object != 0 && left.depth < here.depth) halo += 1.0;
    if (right.object != 0 && right.depth < here.depth) halo += 1.0;
    if (up.object != 0 && up.depth < here.depth) halo += 1.0;
    if (down.object != 0 && down.depth < here.depth) halo += 1.0;
    if (halo > 0.0) { boost *= 0.38; backing *= 0.45; }
    else {
      // Further out the ground only darkens a little: things weigh on it.
      float near = 0.0; ivec2 limit = textureSize(uColor, 0) - 1;
      for (int i = 0; i < 8; i++) {
        float a = float(i) * 0.7854; ivec2 t = clamp(cell * S + S / 2 + ivec2(vec2(cos(a) * 3.6, sin(a) * 2.4) * float(S)), ivec2(0), limit);
        if (objectAt(t) != 0 && texelFetch(uDepth, t, 0).r < here.depth + 0.002) near += 1.0;
      }
      float shade = 1.0 - 0.07 * near; boost *= shade; backing *= shade;
    }
  }

  // Brightening never washes a hue out to white: the strongest channel caps it.
  float peak = max(color.r, max(color.g, color.b));
  if (here.object != 0 && peak > 0.001) boost = min(boost, 1.02 / peak);
  vec3 front = clamp(color * boost + 0.012, 0.0, 1.0);
  vec3 back = lower * backing + uVoid;

  // Drifting mist, anchored to the world.
  float fog = noise(anchor * vec2(0.018, 0.035) + vec2(uTime * 0.045, uTime * 0.012));
  fog *= noise(anchor * vec2(0.05, 0.09) - vec2(uTime * 0.08, 0.0));
  fog = smoothstep(0.34, 0.75, fog) * uMist;
  fog *= here.object == 0 ? 1.0 : 0.35;
  front = mix(front, uMistColor, fog);
  back = mix(back, uMistColor, fog * 0.55);

  vec2 centered = ((vec2(cell) + 0.5) * uCell - uOffset) / uView - 0.5;
  float vignette = 1.0 - 0.9 * smoothstep(0.12, 0.62, dot(centered, centered) * 1.5);
  oFront = vec4(front * vignette, float(level) / 255.0);
  oBack = vec4(back * vignette, float(kind) / 255.0);
}`;

export const GLYPH_FS = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uFront, uBack, uAtlas;
uniform vec2 uCell, uOffset;
uniform float uFade;
out vec4 outColor;
void main() {
  vec2 p = gl_FragCoord.xy + uOffset;
  ivec2 cell = ivec2(floor(p / uCell));
  vec2 local = fract(p / uCell);
  vec4 front = texelFetch(uFront, cell, 0);
  vec4 back = texelFetch(uBack, cell, 0);
  vec2 glyphSize = vec2(textureSize(uAtlas, 0)) / vec2(16.0, 20.0);
  vec2 inside = min(floor(vec2(local.x, 1.0 - local.y) * glyphSize), glyphSize - 1.0);
  vec2 glyph = vec2(floor(front.a * 255.0 + 0.5), floor(back.a * 255.0 + 0.5));
  float ink = texelFetch(uAtlas, ivec2(glyph * glyphSize + inside), 0).a;
  outColor = vec4(mix(back.rgb, front.rgb, ink) * uFade, 1.0);
}`;
