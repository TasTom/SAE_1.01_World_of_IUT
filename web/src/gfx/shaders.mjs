// Two passes: the world is drawn in 3D into a small G-buffer (SAMPLES x SAMPLES per
// character cell), then each cell is translated into one coloured glyph. The samples of
// a cell choose the glyph by its shape: 'd', 'b', 'q', 'P' round a silhouette off, and
// quotes, brackets or slashes follow whatever is brighter inside.
import { AIR_GLSL } from './air-shader.mjs';
import { WAYSIDE_GLSL } from './wayside-shader.mjs';
import { HORIZON_GLSL } from './horizon-shader.mjs';
export const SAMPLES = 4;

export const MODEL_VS = `#version 300 es
layout(location=0) in vec3 aPosA;
layout(location=1) in vec3 aPosB;
layout(location=2) in vec4 aColor;
layout(location=3) in vec3 aStrideA;
layout(location=4) in vec3 aStrideB;
layout(location=5) in vec4 aExpression;
layout(location=6) in vec4 aDetail;
layout(location=7) in float aFieldRegion;
uniform float uFieldRig;
uniform vec4 uGaze;
uniform float uLocks;
uniform float uLayered;
uniform float uOralGeometry;
uniform float uGait, uStrideMix;
uniform mat4 uViewProj;
uniform mat4 uLightViewProj;
uniform vec3 uPos, uScale;
uniform vec3 uBuild;
uniform mat3 uTurn;
uniform float uYaw, uMix, uQuantum, uTime, uSway, uHeight, uClass;
uniform float uPlant;
uniform vec3 uBend;
uniform vec4 uTint;
uniform vec4 uFace;
uniform vec2 uMouthCenter;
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
  if(any(notEqual(uFace,vec4(0.))) || any(notEqual(uGaze,vec4(0.))) || uLocks!=0.){
    float partId=floor(aColor.a*255.+.5);
    vec4 expression=uFace;
    if(partId==32.)expression.y=max(0.,expression.y)*(1.-expression.w);
    local.y+=.001*(dot(aExpression,expression)+uGaze.w*aDetail.x);
    if(partId==30. || partId==31.){
      vec2 shift=uGaze.xy*(1.-uFace.w);
      local.xy+=shift;
      local.z+=dot(shift,aDetail.zw)/48.;
    }else{
      local.x+=.001*(uGaze.z*aDetail.y+uFace.y*aDetail.z);
      local.z+=.001*(partId==32.?uFace.w:uGaze.z)*aDetail.w;
      if(partId==32.)local.z+=.006*uFace.w*(1.-uFace.w);
    }
    float lock=smoothstep(.37,.55,abs(local.x))*(1.-smoothstep(-.52,.2,local.y))*smoothstep(-1.14,-.78,local.y);
    if(uLayered>.5)lock=partId==12.?lock*.43:0.;
    local.x+=uLocks*lock;
  }
  if (uGait > 0.0) local = mix(local, mix(aStrideA, aStrideB, uStrideMix) * uQuantum, uGait);
  if (uBuild.x>0.) {
    float h=local.y;
    float w=mix(1.,uBuild.z,smoothstep(1.18,2.24,h));
    w=mix(w,uBuild.y,smoothstep(2.29,2.98,h));
    w=mix(w,uBuild.x,smoothstep(3.03,3.74,h));
    w=mix(w,1.,smoothstep(3.86,4.37,h));
    local.x*=w;
    local.z*=sqrt(w);
  }
  if(uFieldRig>0.){
    // Match A's 8% height gain without separating equipment or moving soles.
    float head=smoothstep(4.04,4.53,local.y);
    local.xz*=mix(1.10,1.18,head);
    local.y=local.y*1.055+max(local.y-4.18,0.)*.125;
  }
  float lift = clamp(local.y / max(uHeight, 0.001), 0.0, 1.0);
  // Laid the way a limb points before the whole creature turns.
  local = uTurn * (local * uScale);
  float c = cos(uYaw), s = sin(uYaw);
  vec3 world = vec3(c * local.x + s * local.z, local.y, -s * local.x + c * local.z) + uPos;
  float leaf = uPiece<0. ? 8. : floor((uClass >= 0.0 ? uClass : aColor.a * 255.0) + 0.5);
  if (uPaletted == 0 && leaf == 7.0) {
    // Hashed from the resting position: the same ragged crown on every frame.
    vec3 ragged = fract(sin(world * 12.9898 + world.yzx * 78.233) * 43758.5453) - 0.5;
    world += ragged * vec3(0.34, 0.26, 0.34) * smoothstep(0.1, 0.5, lift);
  }
  // From the heart of the thing outwards: what gives a crown its roundness.
  vCore = world - uPos - vec3(0.0, uHeight * uScale.y * 0.6, 0.0);
  // Surface patterns follow the resting shape, so they ride the wind with it.
  vRest = world;
  if (uPlant > 2.5) {
    // A fixed crossbar with a free lower hem, also in the shadow and mirror passes.
    if (leaf == 8.0) {
      float freeEdge = smoothstep(.0,1.76,3.43-local.y);
      float wave = uTime*2.74-uPos.x*.62+local.y*2.2-local.x*3.6;
      world.z += freeEdge*uSway*(.78*sin(wave)+.48*cos(wave*.67));
      world.x += freeEdge*uSway*(1.12+.56*sin(wave*.74));
      world.y += freeEdge*uSway*(.29+.19*cos(wave));
    }
  } else if (uPlant > 0.0) {
    // A broad travelling front. Tips trail the boughs; a short secondary
    // wave crosses the outer leaves. All phases live in world coordinates.
    float tree = step(1.5,uPlant);
    float t = uTime - tree*lift*.42;
    float pulse = .66 + .34*sin(.81*t-dot(uPos.xz,vec2(.31,.18)));
    float gust = sin(1.74*t-dot(uPos.xz,vec2(.61,.38))) + .46;
    float ripple = sin(3.1*t-dot(world.xz,vec2(1.8,-1.24)));
    float flex = lift*lift*uSway*pulse;
    world.xz += flex*vec2(gust + .37*ripple, .32*gust + .23*ripple);
    world.y -= flex*.16*abs(gust);
    if (uPlant < 1.5 && uBend.z > 0.0) {
      // Split a clump either side of the footprint, never translate its root.
      vec2 away = uBend.xy + .78*(vRest.xz-uPos.xz);
      float press = uBend.z*lift;
      world.xz += press*.5*away/max(.22,length(away));
      world.y -= press*.59*local.y;
    }
  } else {
    float gust = sin(uTime * 1.1 + world.x * 0.55 + world.z * 0.8) + 0.35 * sin(uTime * 1.9 + world.x * 1.1);
    float front = 1.0 + 0.24 * sin(uTime * 0.57 - world.z * 0.36 - world.x * 0.19);
    world.x += front * gust * uSway * lift * lift;
    world.z += 0.21 * sin(uTime * 1.42 + world.x * 0.63) * uSway * lift * lift;
  }
  vec3 albedo = aColor.rgb;
  if(uOralGeometry<.5 && uFace.x>0. && local.z>.08){
    vec2 lip=(mix(aPosA,aPosB,uMix)*uQuantum).xy;
    float inside=length((lip-uMouthCenter)/vec2(.086,.014));
    albedo=mix(albedo,vec3(.23,.07,.095),uFace.x*(1.-smoothstep(.56,1.,inside)));
  }
  float tag = floor(aColor.a * 255.0 + 0.5);
  float kind = tag;
  if (uPaletted > 0) {
    vec4 swap = uPalette[int(min(tag, 7.0))];
    // Blender stores the light and dark sides of locks and folds relative
    // to 192. Dyes change their hue, not the variation within a strand.
    if (uPaletted == 2) swap.rgb *= aColor.r * (255.0 / 192.0);
    // Dark hair goes darker still, or it melts into the face.
    if (tag == 1.0) swap.rgb *= mix(0.55, 1.0, smoothstep(0.2, 0.6, dot(swap.rgb, vec3(0.3, 0.55, 0.15))));
    if(uPaletted==3){
      float luma=dot(albedo,vec3(.299,.587,.114));
      if(tag==5.) albedo=mix(albedo,swap.rgb*(.12+3.25*luma),.78*swap.a);
      else if(tag==1.) albedo=mix(albedo,swap.rgb*(.15+2.8*luma),.55*swap.a);
      else if(tag==2.) albedo=mix(albedo,swap.rgb*(.11+3.0*luma),.32*swap.a);
      else if(tag==3.) albedo=mix(albedo,swap.rgb*(.06+1.25*luma),.19*swap.a);
      albedo=clamp(albedo*1.12,0.,1.);
    }else if (tag != 10.0) albedo = mix(albedo, swap.rgb, swap.a);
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
  vPiece = uPaletted > 0 ? tag + 1.0 : 16.0 + mod(kind * 7.0 + uPiece * 13.0, 230.0);
  // Keep cloth lighting for all regions. 246..249 sit between ordinary
  // piece IDs (16..245) and special quest materials (250..252).
  if(uFieldRig>0.){
    vPiece=clamp(aFieldRegion,246.,249.);
    if(uPaletted>0)kind=8.;
  }else if(uPiece<0.){kind=8.;vPiece=clamp(tag,246.,249.);}
  // Packed geode facets: keep the crystal glyph ramp. 250 is outside
  // the normal piece range, so quest shards and glass are unaffected.
  if (tag == 30.0 && uClass == -2.0) {
    kind = 14.0;
    vPiece = 250.0;
  }
  if (tag == 28.0 && uClass == -2.0) {
    kind = 3.0;
    vPiece = 251.0;
  }
  if (tag == 27.0 && uClass == -2.0) {
    kind = 13.0;
    vPiece = 252.0;
  }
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
uniform vec3 uGroundBounce[24];
uniform float uLocalGain;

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
  if (uLocalGain > 0.0) light *= mix(vec3(1.0), vec3(.64, .74, .92), uLocalGain);
  for (int i = 0; i < uLightCount; i++) {
    vec3 delta = uLightPos[i].xyz - world;
    float reach = uLightPos[i].w;
    float distance = length(delta);
    if (distance >= reach) continue;
    float fall = 1.0 - distance / reach;
    float facing = 0.45 + 0.55 * max(dot(n, delta / max(distance, 0.001)), 0.0);
    if (uLocalGain > 0.0) {
      // Warm, diffuse spill from nearby lamps, sharper on faces turned to them.
      float bounce = fall * (1.0 - fall) * .22;
      light += uLocalGain * uLightColor[i] * (bounce + fall * fall * facing * facing * .66);
      // A broad secondary lobe rises from the pool of light on the ground.
      // Strongest on low, vertical faces, even on the side away from the flame.
      float pool = max(0.0, 1.0-length(delta.xz)/reach);
      float low = 1.0-smoothstep(.1,2.8,world.y);
      light += uGroundBounce[i]*pool*pool*low*(1.36-.63*n.y)*uLocalGain;
    }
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

// Scenery pigment, sampled before the 4x4 cell reduction. No screen-space
// coordinates or clock here: a knot stays on its board as the view scrolls.
const MATERIALS = `
uniform bool uMaterials;
uniform vec2 uDeposit; // film left by rain, settled snow

// Fibres bend around sparse elliptical knots instead of crossing them.
vec3 timber(vec3 base, vec2 p, vec2 grid) {
  vec2 id = floor(grid);
  float age = hash(id+2.4);
  vec2 d = fract(grid) - vec2(.26+.48*age,.5);
  float ring = length(d*vec2(1.8,.67));
  float knot = smoothstep(.31,.59,hash(id+21.2)) * (1.0-smoothstep(.08,.39,ring));
  float wave = noise(p*vec2(.78,2.6));
  float across = p.y + .075*(wave-.5) + knot*d.y*.47;
  float fibre = noise(vec2(p.x*1.3,across*15.0));
  float rib = sin(across*36.0 + wave*4.1 + .64*fibre);
  float eye = knot*(1.0-smoothstep(.05,.136,ring));
  vec3 shade = mix(vec3(.70,.57,.51),vec3(1.24,1.13,.98),fibre);
  shade *= .91 + .25*age + rib*.21 - .66*eye + knot*.17*sin(ring*54.0);
  return base*shade;
}

// Warped mineral seams. One side is chipped, the other catches light.
vec3 fracture(vec3 base, vec2 p, float extent) {
  float rough = noise(p*4.6);
  float fault = noise(p*vec2(1.29,.92)+rough*.28) - .48;
  fault += .069*(noise(p*9.6)-.5);
  float activeRock = smoothstep(.3,.62,noise(p*.74+4.7))*extent;
  float fissure = 1.0-smoothstep(.011,.047,abs(fault));
  float lip = 1.0-smoothstep(.011,.049,abs(fault-.065));
  return base*(.86+.27*rough + activeRock*(.28*lip-.57*fissure));
}
`;

// Soft reflected silhouettes use the original palette, pose and wind. No
// cutaway, outline, or second set of shadow lookups below the surface.
export const MIRROR_FS = `#version 300 es
precision highp float;
in vec3 vWorld;
in vec3 vAlbedo;
flat in float vClass;
uniform float uNight, uGlow, uRim;
out vec4 oReflection;
void main() {
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (vWorld.y < -.38) discard;
  float face = .68 + .32 * abs(dot(n,normalize(vec3(.4,.8,.6))));
  vec3 tint = mix(vec3(.96,1.04,1.08),vec3(.40,.48,.71),uNight);
  vec3 pigment = vAlbedo * tint * face;
  pigment *= 1.0 + uRim*(.28 + .38*uNight);
  if (vClass == 7.0) pigment *= vec3(.52,.75,.65);
  if (vClass == 9.0) pigment = vAlbedo * uGlow * 1.5;
  oReflection = vec4(pigment,1);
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
uniform float uHeroInk;
uniform float uFieldRig;
uniform float uMoss, uBark, uYaw, uGlass;
uniform vec3 uScale, uPos;
uniform vec3 uRimColor, uViewDir, uFocus;
uniform bool uRelief;
layout(location=0) out vec4 oColor;
layout(location=1) out vec4 oId;
${LIGHTING}
${NOISE}
${MATERIALS}
vec3 stoneFace(vec3 base, vec3 p, vec3 n) {
  vec2 cut = vec2(p.x+.37*p.z,p.z*.69-p.y);
  float bed = noise(cut*1.64+7.0);
  vec3 rock = fracture(base,cut, uPlain > .0 ? 1.0 : .58);
  if (uPlain > .0) {
    float band = p.y*3.7 + p.x*.61 - p.z*.48 + bed*.67;
    float seam = 1.0-smoothstep(.018,.12,abs(fract(band)-.5));
    rock *= mix(vec3(.74,.83,.98),vec3(1.23,1.12,.97),bed) * (1.12-.32*seam);
  }
  if (uMoss > .0) {
    float damp = .64*noise(cut*1.47+18.2)+.36*noise(cut*5.9);
    float ledge = .19*max(n.y,.0) + .16*(1.0-smoothstep(.0,.86,p.y));
    float cover = smoothstep(.63,.80,damp + ledge)*uMoss*(uPlain > .0 ? 1.0 : .47);
    vec3 moss = vec3(.48,.73,.28)*(.52+bed*.68);
    rock = mix(rock,moss*(.12+dot(base,vec3(.31,.56,.13))),cover);
  }
  return rock;
}

vec3 woodFace(vec3 base, vec3 p, vec3 n) {
  if (uBark > .0) {
    // Vertical furrows and a broken lighter edge, but horizontal scars on birches.
    float side = p.x + p.z*.76;
    float bend = noise(vec2(side*3.0,p.y*1.82));
    float furrow = noise(vec2(side*12.0 + bend*1.8,p.y*1.56));
    if (uBark > 1.5) {
      float scar = noise(vec2(side*3.1,p.y*14.0+furrow*.6));
      return base*(1.15-.72*smoothstep(.59,.77,scar));
    }
    vec3 pigment = mix(vec3(.48,.34,.30),vec3(1.47,1.31,1.08),smoothstep(.19,.76,furrow));
    return base*pigment*(.84+.33*bend);
  }
  // Restore the plank's own axes before choosing the long edge.
  vec2 local = mat2(cos(uYaw),sin(uYaw),-sin(uYaw),cos(uYaw))*(p.xz-uPos.xz);
  vec2 face = abs(n.y) > .62 ? local : vec2(local.x+local.y,p.y);
  if (abs(n.y) > .62 ? uScale.z > uScale.x : uScale.y > max(uScale.x,uScale.z)*1.15) face = face.yx;
  vec2 pBoard = face+uPos.xz;
  return timber(base,pBoard,pBoard*vec2(.53,2.2));
}

void main() {
  // Whatever stands between the camera and the traveller opens a calm, ordered window around them.
  if (uCut > 0.0) {
    vec3 gap = vWorld - uFocus;
    float toward = dot(gap, uViewDir);
    vec3 projected=gap-uViewDir*toward;
    if (toward > 0.45 && length(projected) < 1.85) {
      vec3 up=normalize(vec3(.0,uViewDir.z,-uViewDir.y));
      float rise=dot(projected,up);
      float d=length(vec2(projected.x,rise-clamp(rise,-.65,.42)));
      float cut = 1.0 - smoothstep(.62, 1.52, d);
      if (uCut > 1.5) {
        int tag=int(vClass+.5);
        if(tag==1 || tag==5 || tag==7 || tag==14 || tag==15 || tag==9) {
          cut = 1.0 - smoothstep(.74, 1.62, d);
        }
      }
      ivec2 bp = ivec2(floor(gl_FragCoord.xy / 3.0)) & 3;
      const float bayer[16] = float[16](
        0.0/16.0,  8.0/16.0,  2.0/16.0, 10.0/16.0,
       12.0/16.0,  4.0/16.0, 14.0/16.0,  6.0/16.0,
        3.0/16.0, 11.0/16.0,  1.0/16.0,  9.0/16.0,
       15.0/16.0,  7.0/16.0, 13.0/16.0,  5.0/16.0
      );
      if (cut >= 0.99 || bayer[bp.y * 4 + bp.x] < cut) discard;
    }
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
  vec3 pigment = vAlbedo * grain;
  if (uMaterials) {
    if (kind == 4) pigment = stoneFace(pigment,vRest,n);
    if (kind == 5) pigment = woodFace(pigment,vRest,n);
    if (kind == 6) {
      float fire = noise(vRest.xz*2.7+vRest.y*.56);
      pigment *= mix(vec3(.68,.76,.88),vec3(1.26,1.16,1.06),fire);
    }
    if (kind >= 4 && kind <= 7) {
      float exposed = smoothstep(.05,.82,n.y);
      pigment *= 1.0 - vec3(.21,.16,.09)*uDeposit.x*(.44+.56*exposed);
      if (uDeposit.y > .0) {
        float cap = smoothstep(.47,.85,exposed*.64+noise(vRest.xz*2.1)*.5);
        pigment = mix(pigment,vec3(.79,.89,.99),cap*uDeposit.y*.8);
      }
    }
  }
  vec3 color = illuminate(pigment, vWorld, n, vLight);
  if (kind == 3 && uLocalGain > 0.0) {
    // Vertical water on the weir: bright filaments travel down the rock face.
    float fall = noise(vec2(vWorld.x * 13.0, vWorld.y * 2.8 + uTime * 3.7));
    float froth = smoothstep(.5,.92,fall) + .36 * (1.0 - smoothstep(-.3,.14,vWorld.y));
    color = color * vec3(.58,1.12,1.27) + vec3(.48,.79,.91)*froth;
    if (vPiece == 251.0) {
      float foam = 1.0-smoothstep(.02,.49,vWorld.y);
      float jet = noise(vec2(vWorld.x*21.,vWorld.y*1.43+uTime*3.6));
      float thread = .5+.5*cos(vWorld.x*37. + .51*jet);
      color *= .45+.52*thread;
      color += vec3(.53,.78,.91)*(.12+.85*foam+1.15*smoothstep(.45,.83,jet)*thread);
    }
  }
  if (vPiece == 252.0) {
    vec2 q = vCore.xz/vec2(2.44,1.96);
    float radius = length(q);
    float stone = noise(q*11.7);
    float depth = clamp(radius + .1*(stone-.5),.0,1.);
    float glow = smoothstep(.84,.96,depth);
    float seam = smoothstep(.55,.83,noise(vec2(q.x*14.,depth*3.-uTime*.66)));
    color = vec3(.038,.019,.056) + vec3(.78,.115,.019)*depth*depth*(stone+.8*seam)
          + vec3(1.18,.46,.067)*glow*(.74+.38*seam);
  }
  if (kind == 9) {
    // Fenestration stays steady at night, unlike an exposed torch.
    if (uGlass > 0.0) {
      float lit = smoothstep(.41,.94,uLocalGain);
      color = vAlbedo*mix(vec3(.69,.78,.89),vec3(1.85,1.52,1.12),lit);
    }
    else if (uObject == 2001.0) color = vAlbedo * uGlow;
    else color = vAlbedo * (1.05 + 0.2 * sin(uTime * 7.0 + vWorld.x * 3.0)) * uGlow;
  }
  if (kind == 14) color += vAlbedo * 0.35;
  if (vPiece == 250.0 && uLocalGain > 0.0) {
    // Growth bands stay locked to the rock. Only the reflected light moves.
    float plane = vRest.y + .37*vRest.x - .23*vRest.z;
    float band = abs(fract(plane*1.76 + .08*n.x)-.5);
    float glint = max(0.,sin(plane*2.1 - uTime*1.45 + 3.2*n.x));
    float edge = 1.0 - abs(dot(n,uViewDir));
    color += vAlbedo * (.26 + .52*edge + .54*pow(glint,5.))
           + vec3(.36,.46,.52)*(1.-smoothstep(.0,.075,band))*(.21+.69*glint);
  }
  if (uLocalGain > 0.0 && (kind == 10 || vPiece == 11.0 || kind == 14)) {
    // A broad silver rim plus a small warm reflection on polished surfaces.
    float edge = 1.0 - clamp(abs(dot(n, uViewDir)), 0.0, 1.0);
    vec3 sheen = uRimColor * (.18 * edge * edge);
    for (int i = 0; i < uLightCount; i++) {
      vec3 d = uLightPos[i].xyz - vWorld;
      float reach = uLightPos[i].w, dist = length(d);
      if (dist >= reach) continue;
      vec3 halfDir = d / max(.001, dist) + uViewDir;
      float h = clamp(dot(n, halfDir) / max(length(halfDir), .001), 0.0, 1.0);
      float fall = 1.0 - dist / reach;
      sheen += uLightColor[i] * fall * fall * pow(h, 18.0);
    }
    color += uLocalGain * sheen;
    if (uMaterials && kind == 10) {
      // Brushed iron picks up the cold sky above and a narrow warm forge light.
      vec3 reflected = reflect(-uViewDir,n);
      float brush = noise(vec2(vRest.x*2.6,(vRest.y+vRest.z)*16.0));
      float polish = smoothstep(.27,.77,brush);
      float sky = smoothstep(-.28,.68,reflected.y);
      float bevel = smoothstep(.60,.96,abs(reflected.x+.52*reflected.z));
      color *= .70+.45*polish;
      float streak = 1.0-smoothstep(.0,.18,abs(fract(vRest.x*.83+vRest.z*.45)-.48));
      color += mix(vec3(.052,.039,.026),vec3(.19,.32,.48),sky)*(.38+.62*polish);
      color += vec3(.23,.31,.42)*streak*(.24+.76*sky);
      color += vec3(.38,.48,.56)*bevel*(.21+.48*brush) + sheen*.31;
    }
  }
  // A cool back light traces the edge of the figures against the night.
  if (uRim > 0.0) {
    // Light in four plain steps, warm where it falls and cool where it does not: a small
    // figure reads by its volumes, not by its grain.
    float h = dot(n, normalize(vec3(-0.5, 0.72, 0.62))) * 0.5 + 0.5;
    float step4 = h < 0.34 ? 0.8 : h < 0.58 ? 0.98 : h < 0.82 ? 1.12 : 1.3;
    color *= step4 * mix(vec3(0.92, 0.94, 1.08), vec3(1.06, 1.01, 0.94), h);
    color = max(mix(vec3(dot(color, vec3(0.3, 0.55, 0.15))), color, 1.18), 0.0);
    color += uRimColor * uRim * 0.3 * pow(1.0 - abs(dot(n, uViewDir)), 3.0);
    if (uRelief && kind != 9) {
      // Keep the shadow side cool even near a torch. Grazing light on the
      // silhouette and the highlight on polished metal use the actual normal.
      float edge = 1.0 - clamp(abs(dot(n, uViewDir)), 0.0, 1.0);
      float key = smoothstep(0.47, 0.94, h);
      color *= mix(vec3(.48, .66, .94), vec3(1.06, 1.07, 1.12), key);
      color += vec3(.14, .27, .49) * (1.0 - key) * (.28 + .72 * edge);
      color += uRimColor * (.28 * edge * edge) * uRim;
      if (kind == 10 || vPiece == 11.0) {
        float gloss = max(0.0, dot(n, normalize(uSunDir + uViewDir)));
        color += vec3(.74, .88, 1.0) * (pow(gloss, 22.0) + .38 * edge * edge);
      }
    }
  }
  // Too bright keeps its hue: skin in full sun stays skin, it does not turn yellow.
  if(vPiece>=246. && vPiece<=249.) {
    float side=clamp(abs(dot(n,uViewDir)),0.,1.);
    if(uFieldRig>0.){
      float key=clamp(dot(n,normalize(vec3(-.45,.68,.61)))*.5+.5,0.,1.);
      float pigment=vPiece==248.?.70:vPiece==249.?.84:.77;
      color=mix(color,vAlbedo*(.64+.27*key+.13*side),pigment);
    }else color=mix(color,vAlbedo*(.97+.20*side),.92);
  }
  color /= max(1.0, max(color.r, max(color.g, color.b)) * 0.84);
  color = mix(color, vec3(1.4, 0.85, 0.7), uFlash);
  oColor = vec4(color / (1.0 + color * 0.18), vClass / 32.0);
  oId = vec4(mod(uObject, 256.0) / 255.0, floor(uObject / 256.0) / 255.0, vPiece / 255.0, uHeroInk>0.?uHeroInk/255.:1.);
}`;

export const GROUND_FS = `#version 300 es
precision highp float;
in vec3 vWorld;
in vec4 vLight;
uniform sampler2D uGroundColor, uGroundKind;
uniform sampler2D uMirror;
uniform bool uReflect;
uniform vec4 uPond;
uniform bool uEarth;
uniform highp uint uBoardSalt;
uniform float uRain;
uniform mat4 uViewProj;
uniform vec4 uGroundRect;
uniform float uTime, uMoonX, uNight;
uniform vec2 uFeet;
uniform int uTrackCount;
uniform vec4 uTrack[12];
uniform highp sampler2D uCastDepth;
uniform int uCastCount;
uniform mat4 uCastMatrix[3];
uniform vec4 uCastData[3];

float floorShadow(vec3 pos) {
  float shade = 0.0;
  float texel = 1.0 / float(textureSize(uCastDepth, 0).y);
  for (int i = 0; i < uCastCount; i++) {
    vec4 lamp = uCastData[i];
    float fall = length(pos.xz - lamp.xy) / lamp.z;
    if (fall >= 1.0) continue;
    vec4 clip = uCastMatrix[i] * vec4(pos, 1.0);
    if (clip.w < .1) continue;
    vec3 p = clip.xyz / clip.w * .5 + .5;
    if (max(abs(p.x - .5), abs(p.y - .5)) > .48) continue;
    float blocked = 0.0;
    for (int j = -1; j <= 1; j++) for (int k = -1; k <= 1; k++) {
      vec2 uv = (p.xy + vec2(float(i), 0) + vec2(j,k) * texel * 1.35) / vec2(3,1);
      blocked += step(textureLod(uCastDepth, uv, 0.0).r + .0015, p.z);
    }
    shade = max(shade, blocked / 9.0 * lamp.w * (1.0 - smoothstep(.08, .94, fall)));
  }
  return min(1.0, shade);
}
layout(location=0) out vec4 oColor;
layout(location=1) out vec4 oId;
${LIGHTING}
${NOISE}
${MATERIALS}
// Bit-exact integer mix from world-scene.hash(row,5,salt). The pair of
// recessed nail heads sits just inside the plank ends, not in the joint.
float stagger(int row) {
  highp uint h = uint(row)*374761393u + 5u*668265263u + uBoardSalt*1442695041u;
  h = (h ^ (h >> 13u))*1274126177u;
  return float(h ^ (h >> 16u)) / 4294967296.0;
}

vec3 boards(vec3 base, vec2 p) {
  vec2 grid = p*vec2(.45,2.2);
  grid.x += stagger(int(floor(grid.y)));
  vec3 wood = timber(base,p,grid);
  vec2 f = fract(grid);
  float gap = min(f.y,f.x*4.5);
  wood *= 1.12-.57*(1.0-smoothstep(.035,.125,gap));
  vec2 nail = vec2((min(f.x,1.0-f.x)-.078)/.45,(f.y-.51)/2.2);
  float radius = length(nail);
  wood *= .46+.54*smoothstep(.052,.084,radius);
  float cap = 1.0-smoothstep(.027,.054,radius);
  return mix(wood,mix(vec3(.14,.12,.12),vec3(.64,.64,.59),smoothstep(-.027,.03,-nail.y)),cap);
}

vec3 laidStone(vec3 base, vec2 p) {
  // Match the existing joint grid exactly, including the staggered rows.
  float row = floor(p.y*1.6);
  vec2 slab = vec2(p.x*1.05+mod(row,2.0)*.5,p.y*1.6);
  vec2 f = fract(slab);
  float worn = noise(p*5.2);
  float joint = min(f.x*1.4,f.y) + .058*(worn-.5);
  float gap = 1.0-smoothstep(.026,.09,joint);
  float rim = 1.0-smoothstep(.01,.078,abs(joint-.13));
  float age = hash(floor(slab)+7.3);
  vec3 slabColor = base * mix(vec3(.86,.88,.94),vec3(1.18,1.10,1.02),age);
  slabColor *= 1.04-.51*gap+.29*rim;
  return fracture(slabColor,p,smoothstep(.58,.85,age));
}

vec3 trail(vec3 base, vec2 p, bool soil) {
  float loam = noise(p*vec2(1.1,1.77)+4.2);
  float clods = noise(p*vec2(4.6,6.9)+loam*.84);
  vec3 earth = mix(vec3(.77,.74,.71),vec3(1.24,1.12,1.01),smoothstep(.16,.80,loam));
  vec3 pigment = base*earth*(.79+.45*clods);
  // Sparse rounded pebbles, each with a light ridge and a dark foot.
  vec2 grid = p*vec2(2.4,2.85);
  vec2 id = floor(grid);
  float seed = hash(id);
  vec2 d = fract(grid)-.5 + .28*(vec2(hash(id+7.2),hash(id+5.3))-.5);
  float size = .11+.21*hash(id+23.7);
  float pebble = smoothstep(.66,.84,seed+.21*(clods-.5));
  float cap = 1.0-smoothstep(size*.5,size,length(d));
  float foot = 1.0-smoothstep(size*.52,size+.09,length(d-vec2(.03,.085)));
  pigment *= 1.0-.62*foot*pebble;
  pigment += base*vec3(1.01,1.14,1.21)*cap*pebble;
  return soil ? fracture(pigment,p*.94,.58) : pigment;
}

// The mirrored models are stored about y=0. On a stream at y=-.38 the
// corresponding lookup is .38 above zero. Dry stone and wood use y=0.
vec4 reflection(vec2 offset, float height) {
  vec2 p = vWorld.xz + offset;
  vec2 pos = (uViewProj * vec4(p.x,height,p.y,1)).xy * .5 + .5;
  vec2 border = min(pos,1.0-pos);
  return textureLod(uMirror,pos,0.0) * smoothstep(0.0,.018,min(border.x,border.y));
}

float drops(vec2 p) {
  vec2 cell = floor(p);
  vec2 centre = vec2(hash(cell),hash(cell+3.5)) * .36 + .32;
  float t = fract(uTime * 1.18 + hash(cell + 19.0));
  float radius = length(fract(p)-centre);
  return (1.0-smoothstep(.008,.05,abs(radius-t*.32))) * (1.0-t) * smoothstep(.0,.1,t);
}

// The fourth channel is the Valombre-only exploration clock, negative
// elsewhere (also in classic lighting and cinematics).
${WAYSIDE_GLSL}
${HORIZON_GLSL}
// World-space shoal. A negative clock disables this pass outside Valombre.
vec3 pondLife(vec3 water, vec2 p) {
  if (uPond.w < 0.0 || distance(p,vec2(22.,90.))>8.0) return water;
  for(int i=0;i<5;i++) {
    float k=float(i), a=uPond.w*(.48+.039*k)+k*2.37;
    vec2 center=vec2(21.,90.)+vec2(4.1*cos(a),3.5*sin(a))+vec2(.52*k,-.35);
    vec2 d=normalize(vec2(-4.1*sin(a),3.5*cos(a)));
    vec2 r=p-center;
    vec2 q=vec2(dot(r,d),dot(r,vec2(-d.y,d.x)));
    q.y+=.065*sin(a*17.+q.x*6.)*smoothstep(0.,.52,-q.x);
    float body=1.-smoothstep(.77,1.12,length(q/vec2(.43,.142)));
    float tail=(1.-smoothstep(.11,.18,abs(q.x+.49)))*(1.-smoothstep(.02,.086,abs(q.y)+.45*(q.x+.36)));
    vec3 tint=i%2==0 ? vec3(.89,.44,.13) : vec3(.18,.56,.52);
    water=mix(water,tint*(1.-uNight*.68),max(body,tail)*.76);
    water+=vec3(.3,.22,.1)*body*(1.-smoothstep(.035,.085,abs(q.x-.11)))*(1.-uNight);
  }
  if(uPond.z>=0.) {
    float r=distance(p,uPond.xy)-uPond.z*1.32;
    float line=min(abs(r),abs(r+.32));
    water+=vec3(.39,.62,.66)*(1.-smoothstep(.025,.084,line))*(1.-smoothstep(.35,1.36,uPond.z))*(1.-.59*uNight);
  }
  return water;
}
vec3 stream(vec3 bed, vec2 uv, float moon) {
  vec2 p = vWorld.xz;
  float t = uTime;
  // Two currents with different wavelengths share the same surface slope.
  float swell = noise(p*vec2(.68,1.85) + vec2(-t*.22,-t*.45));
  float run = noise(p*vec2(1.24,5.6) + vec2(t*.32,-t*.86) + swell*1.6);
  float chop = noise(p*vec2(2.6,9.4) + vec2(-t*.52,-t*1.08) + run*.66);
  float slope = .42*(swell-.5) + .41*(run-.5) + .17*(chop-.5);
  float crest = smoothstep(.56,.84,run*.62 + chop*.38);
  vec2 shift = vec2(slope*.73,(chop-.5)*.11 + (run-.5)*.16) * (1.0+uRain*.52);
  vec4 reflected = reflection(shift,.38);
  vec2 bank = (.15 + .19*run) / uGroundRect.zw;
  vec4 neighbours = vec4(
    textureLod(uGroundKind,uv+vec2(bank.x,0),0.0).r,textureLod(uGroundKind,uv-vec2(bank.x,0),0.0).r,
    textureLod(uGroundKind,uv+vec2(0,bank.y),0.0).r,textureLod(uGroundKind,uv-vec2(0,bank.y),0.0).r);
  float shore = min(1.0,dot(step(vec4(.5),abs(neighbours*255.0-3.0)),vec4(1)));
  float depth = noise(p*.38 + 13.0);
  vec3 tint = mix(vec3(.33,.76,.89),vec3(.18,.52,.76),depth);
  vec3 sky = mix(vec3(.085,.27,.34),vec3(.036,.088,.19),uNight);
  vec3 base = (bed*tint*vec3(1.0,1.02,.84) + sky*(.48+.64*swell)) * (.89+.84*slope);
  float strength = .76 - .25*crest;
  vec3 surface = base*(1.0-reflected.a*strength) + reflected.rgb*strength*vec3(.86,1.04,1.11);
  vec3 foam = mix(vec3(.62,.94,.95),vec3(.29,.55,.82),uNight);
  surface += foam * (shore*(.08+.38*crest) + crest*crest*.33);
  surface += mix(vec3(1,.91,.68),vec3(.62,.78,1),uNight) * moon * (.035+.65*crest);
  // The highlight begins under the flame, then breaks towards the viewer.
  // Ignore the traveller's diffuse fill; it is not a lantern.
  for (int i=0;i<uLightCount;i++) {
    vec3 lamp = uLightColor[i];
    float light = smoothstep(1.06,1.4,max(max(lamp.r,lamp.g),lamp.b));
    if (light <= .0) continue;
    vec2 delta = p-uLightPos[i].xz;
    float radius = uLightPos[i].w;
    float reach = smoothstep(-.7,.45,delta.y)*(1.0-smoothstep(.1,radius,delta.y));
    float spread = .39 + .13*max(0.0,delta.y);
    float streak = 1.0-smoothstep(0.0,spread*1.8,abs(delta.x + shift.x*1.8));
    float shine = reach*streak*light*uLocalGain;
    surface *= 1.0 - .7*shine;
    surface += lamp*shine*(.13+.68*crest+.18*run);
  }
  if (uRain > .0) surface += foam * .46*uRain*drops(p*1.22);
  return surface;
}

vec3 wetStone(vec3 color, bool timber) {
  vec2 p = vWorld.xz;
  float film = noise(p*vec2(1.6,3.5))*.26 + noise(p*.86)*.74;
  float wet = uDeposit.x*smoothstep(.23,.67,film)*(timber ? .68 : 1.0);
  vec4 echo = reflection(vec2(.1,.04)*(noise(p*vec2(3,12))-.5),0.0);
  vec3 sky = mix(vec3(.16,.26,.32),vec3(.055,.10,.17),uNight);
  vec3 sheen = sky*(1.0-echo.a) + echo.rgb*.75;
  for (int i=0;i<uLightCount;i++) {
    vec2 d = p-uLightPos[i].xz;
    float lobe = max(0.0,1.0-length(vec2(d.x*3.6,d.y-uLightPos[i].y*.82))/uLightPos[i].w);
    vec3 lamp = uLightColor[i];
    sheen += lamp*lobe*lobe*.40*smoothstep(1.06,1.4,max(max(lamp.r,lamp.g),lamp.b));
  }
  return color*(1.0-.5*wet) + wet*(sheen + .18*uRain*drops(p*1.4));
}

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
    color = illuminate(albedo, vWorld, vec3(0.0, 1.0, 0.0), vLight);
    float lateral = (vWorld.x - uMoonX) * 1.6;
    float column = exp(-lateral * lateral);
    if (uReflect) {
      color = pondLife(stream(color,uv,column),vWorld.xz);
      if(uHorizon==2) color=surf(color,vWorld.xz);
      if(uPond.w>=0.) color=whitewater(color,vWorld.xz);
    } else {
      float wave = noise(vec2(vWorld.x * 1.1 - uTime * 0.55, vWorld.z * 5.5 + sin(uTime * 0.7 + vWorld.x)));
      color *= 0.75 + 0.9 * wave * wave;
      float glint = smoothstep(0.49, 0.78, noise(vec2(vWorld.x * 3.0, vWorld.z * 7.0 - uTime * 1.4)));
      color += mix(vec3(1.0, 0.9, 0.62), vec3(0.62, 0.74, 1.0), uNight) * column * (0.2 + 0.8 * glint);
      vec2 pool = vWorld.xz * 0.52;
      float ring = length(fract(pool) - 0.5);
      float phase = fract(uTime * 0.61 + noise(floor(pool) * 8.3));
      float ripple = (1.0 - smoothstep(0.008, 0.037, abs(ring - phase * 0.46))) * phase * (1.0 - phase);
      color += vec3(0.3, 0.4, 0.55) * (smoothstep(0.77, 0.95, wave) * 0.5 + ripple * 1.3);
    }
  } else if (kind == 13.0) {
    float flow = noise(vWorld.xz * 1.8 + vec2(uTime * 0.25, -uTime * 0.18));
    color = albedo * (0.55 + 1.3 * flow * flow);
  } else {
    if (uMaterials) {
      if (kind == 5.0) albedo = boards(albedo,vWorld.xz);
      else if (kind == 17.0) albedo = laidStone(albedo,vWorld.xz);
      else if (kind == 4.0) albedo = fracture(albedo,vWorld.xz,1.0);
      else if (kind == 2.0 || (uEarth && kind == 16.0)) albedo = trail(albedo,vWorld.xz,kind == 16.0);
    }
    if(uHorizon==3 && kind==12.) albedo=windComb(albedo,vWorld.xz);
    color = illuminate(albedo, vWorld, n, vLight);
    if(uHorizon==4 && kind==11.) color=frozenLake(color,vWorld.xz);
    if (uLocalGain > 0.0) {
      // A soft contact shadow follows the traveller and points away from lamps.
      vec2 foot = vWorld.xz - uFeet;
      if (dot(foot, foot) < 4.0) {
        float shade = .48 * (1.0 - smoothstep(.1, .62, length(foot * vec2(1.0, 1.42))));
        for (int i = 0; i < uLightCount; i++) {
          vec2 axis = uFeet - uLightPos[i].xz;
          float dist = length(axis);
          float power = 1.0 - smoothstep(.0, uLightPos[i].w, dist);
          axis /= max(dist, .001);
          float t = clamp(dot(foot, axis), .0, 1.46);
          float penumbra = 1.0 - smoothstep(.04, .34 + t * .3, length(foot - t * axis));
          shade = max(shade, penumbra * power * min(.66, .32 * length(uLightColor[i])) * (1.0 - t / 1.46));
        }
        color *= 1.0 - .56 * shade * uLocalGain;
      }
      // A cool fill remains in the shadow; do not darken emissive lava or water.
      color *= 1.0 - vec3(.77, .66, .49) * floorShadow(vWorld) * uLocalGain;
      if (uDeposit.x > .0 && uReflect && (kind == 17.0 || kind == 5.0))
        color = wetStone(color,kind == 5.0);
      else if (uDeposit.x > .0)
        color *= 1.0-vec3(.32,.24,.12)*uDeposit.x*(.48+.52*noise(vWorld.xz*1.7));
      if (uDeposit.y > .0) {
        float bank = smoothstep(.26,.78,noise(vWorld.xz*vec2(.72,2.2)+3.4));
        color = mix(color,vec3(.75,.86,.99)*(.38+uSunColor*.63),bank*uDeposit.y*.48);
      }
    }
  }
  if(kind==2.0 && uPond.w>=0.) color=cartRoad(color,vWorld.xz);
  // World-space soles and spreading rings. Reject distant samples before
  // computing the footprint basis. A trail never paints over a bridge.
  if (uTrackCount>0 && kind!=5.0 && kind!=13.0) {
    for(int i=0;i<12;i++) {
      if(i>=uTrackCount) break;
      vec4 stepData=uTrack[i];
      vec2 d=vWorld.xz-stepData.xy;
      float r2=dot(d,d),age=stepData.w;
      if(r2>1.44) continue;
      if(age<0.0) {
        age=-age-1.;
        float ring=abs(sqrt(r2)-(.09+.93*age));
        float wake=(1.-smoothstep(.018,.102,ring))*(1.-age);
        color+=vec3(.26,.48,.61)*wake;
      } else if(r2<.16 && kind!=3. && kind!=17.) {
        bool lawn=age>=2.;
        age=fract(age);
        vec2 dir=vec2(sin(stepData.z),cos(stepData.z));
        vec2 p=vec2(dot(d,vec2(dir.y,-dir.x)),dot(d,dir));
        float toe=length((p-vec2(.0,.085))*vec2(7.3,6.2));
        float heel=length((p+vec2(.0,.167))*vec2(9.4,12.));
        float cut=min(toe,heel);
        float f=1.-smoothstep(.3,1.,age);
        color*=1.-(lawn?.25:.63)*(1.-smoothstep(.66,1.23,cut))*f;
        color+=vec3(.083,.076,.068)*f*(1.-smoothstep(.03,.32,abs(cut-1.24)));
      }
    }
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
  oId = vec4(0.0, 0.0, 251.0 / 255.0, 1.0);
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
uniform int uLampCount;
uniform vec4 uLampPos[24];
uniform vec3 uLampColor[24];
uniform vec2 uWorldCell;
uniform highp sampler2D uSolarDepth;
uniform sampler2D uCanopy;
uniform vec4 uForestRect;
uniform vec3 uSunAxis, uWeather;
uniform bool uContact;
uniform mat4 uSolarMatrix;
uniform vec3 uRay;
uniform float uAir, uShafts;
uniform int uFootCount;
uniform vec4 uFoot[24];
uniform float uSquall;
uniform bool uReflect;
uniform float uTime, uWind, uMist;
uniform bool uRelief;
uniform float uNight;
uniform vec3 uVoid, uMistColor;
uniform bool uConversation;
layout(location=0) out vec4 oFront;
layout(location=1) out vec4 oBack;
${NOISE}

const int S = ${SAMPLES};
struct Cell { vec3 color; int kind; int object; int piece; float depth; vec3 bright; vec3 dark; int lit; int cover; vec3 behind; };
${AIR_GLSL}

int objectAt(ivec2 t) {
  vec2 v = texelFetch(uId, t, 0).rg;
  return int(v.r * 255.0 + 0.5) + int(v.g * 255.0 + 0.5) * 256;
}
float weigh(vec3 c) { return dot(c, vec3(0.3, 0.55, 0.15)); }

// Short-range occlusion on ground receivers. Project each neighbour onto
// the same floor before comparing depth: the slope of the view is not a step.
float contactAt(ivec2 cell) {
  ivec2 limit = textureSize(uDepth,0)-1;
  ivec2 centre = cell*S+S/2;
  float base = texelFetch(uDepth,centre,0).r;
  float blocked = 0.0;
  for (int i=0;i<12;i++) {
    float angle = float(i)*2.399963;
    vec2 offset = vec2(cos(angle),sin(angle)*(-uRay.y))*(.085+.022*float(i));
    ivec2 stepPx = ivec2(round(offset/uWorldCell*float(S)));
    ivec2 sampleAt = clamp(centre+stepPx,ivec2(0),limit);
    float above = (base-texelFetch(uDepth,sampleAt,0).r)*120.0*(-uRay.y)
      + float(stepPx.y)*uWorldCell.y*uRay.x/float(S);
    blocked += smoothstep(.025,.15,above)*(1.0-smoothstep(.52,1.48,above));
  }
  return min(.54, blocked*.075);
}

vec2 forestAt(vec2 xz) {
  return textureLod(uCanopy,(xz-uForestRect.xy)/uForestRect.zw,0.0).rg;
}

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
struct Side { int object; int piece; float depth; float fill; };
Side sideOf(ivec2 cell) {
  ivec2 limit = textureSize(uColor, 0) - 1;
  Side result = Side(0, 0, 1.0, 0.0); float ground = 1.0;
  for (int i = 0; i < 4; i++) {
    ivec2 t = clamp(cell * S + ivec2(1 + (i & 1) * (S / 2 - 1) , 1 + (i >> 1) * (S / 2 - 1)), ivec2(0), limit);
    int id = objectAt(t); float depth = texelFetch(uDepth, t, 0).r;
    if (id != 0) result.fill += .25;
    if (id != 0) { if (depth < result.depth) { result.depth = depth; result.object = id; result.piece = int(texelFetch(uId, t, 0).b * 255.0 + 0.5); } }
    else ground = min(ground, depth);
  }
  if (result.object == 0) result.depth = ground;
  return result;
}

float outline(Side s, float depth) {
  if (s.object == 0 || s.depth >= depth) return 0.0;
  if (!uContact || uRelief || s.object >= 1998) return 1.0;
  return (.35+.65*s.fill)*(.46+.54*smoothstep(.0001,.004,depth-s.depth));
}

void main() {
  ivec2 cell = ivec2(gl_FragCoord.xy);
  ivec2 absolute = uOrigin + cell;
  vec2 anchor = vec2(absolute);
  Cell here = readCell(cell);
  // A sculpted dune uses the same sparse, wind-combed alphabet as its foot.
  if(uHorizon==3 && here.kind==12 && here.object>0 && here.object<1998) here.object=0;
  // Travel with the snapped hero rather than sliding the weave over the coat.
  vec2 weave = uRelief && here.object == 1999 && abs(uHero.x) < 1e5
    ? vec2(cell) - floor(uHero + .5) : anchor;
  float seed = hash(weave);
  float other = hash(weave + 71.7);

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
      if (uRelief) {
        float slope = noise(anchor * vec2(.19, .29)) - .5 + (other - .5) * .72;
        float stand = smoothstep(.22, .73, tall);
        level = seed < .36 + .59 * stand ? (slope < -.085 ? 11 : slope > .085 ? 10 : 9)
                                        : (other < .65 ? 1 : 3);
        boost = (1.15 + 1.13 * stand + .55 * seed) * (1.0 + .085 * wind);
      } else if (tall > 0.47 && seed < 0.72) {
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
      if (uReflect) {
        // Reuse C's water ramp. Follow the same low-frequency swell as the
        // ground shader, never a random glyph chosen from the frame number.
        float t = uTime*uWind;
        vec2 p = (anchor+.5)*uWorldCell;
        p.y = (p.y + .38*uRay.x)/uRay.y;
        float swell = noise(p*vec2(.68,1.85)+vec2(-t*.22,-t*.45));
        float run = noise(p*vec2(1.24,5.6)+vec2(t*.32,-t*.86)+swell*1.6);
        float ink = run*.56 + swell*.17 + lum*.61;
        level = clamp(int(ink*14.0-3.1),0,11);
        boost = 1.28+.34*smoothstep(.34,.72,ink);
        backing = .68;
      }
      if (uRelief) {
        float crest = smoothstep(.47, .83, drift * .69 + calm * .31);
        float gleam = smoothstep(.25, .66, lum);
        level = seed < .12 ? 1 : other < .33 ? 2 : other < .6 ? 5 : other < .85 ? 7 : 9;
        color *= vec3(.62, .74, .86) + crest * .58;
        color += vec3(.55, .78, .95) * (crest * crest * .54 + gleam * .8);
        boost = 1.8;
      }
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
    if (here.piece == 251 && here.cover == 15) {
      // Vertical cuts already in C's atlas, in place of horizontal pool ripples.
      kind = 5;
      level = lum > .74 ? 7 : lum > .48 ? 5 : 6;
      backing = .4;
    }
    if (here.piece == 250) backing = .41;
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
    // Estimate the tangent of a continuous face, never across a silhouette
    // or a joint. Only retune mid-tones; leave the little figures alone.
    if (uContact && !uRelief && !figure && here.cover == 15 && level >= 3 && level <= 8 &&
        (kind == 4 || kind == 5 || kind == 6) && left.object == here.object &&
        right.object == here.object && up.object == here.object && down.object == here.object) {
      vec2 gradient = vec2(right.depth-left.depth,up.depth-down.depth)*60.0/uWorldCell;
      float slope = length(gradient);
      if (slope > .34 && slope < 2.7 && contrast > .032 && seed < .46) {
        vec2 axis = abs(gradient)/slope;
        kind = 19;
        level = axis.x < .32 ? 12 : axis.y < .32 ? (gradient.x > .0 ? 5 : 10)
               : gradient.x*gradient.y < .0 ? 6 : 9;
      }
    }
    boost *= seam; backing *= seam;
    // The edge that faces the sky catches it; the one that faces the ground does not.
    if (here.cover == 15) {
      if (up.object != here.object && up.depth > here.depth) boost *= 1.22;
      else if (down.object != here.object && down.depth > here.depth) { boost *= 0.72; backing *= 0.8; }
    }
  } else {
    // Dark halo behind objects: the hard outline that lifts them off the ground.
    float halo = max(max(outline(left,here.depth),outline(right,here.depth)),
                     max(outline(up,here.depth),outline(down,here.depth)));
    if (halo > 0.0) { boost *= mix(1.0,.38,halo); backing *= mix(1.0,.45,halo); }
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

  if (uRelief) {
    bool actor = here.object >= 1998;
    int surface = here.kind;
    // Pick among equally weighted cuts, never at the expense of a contour.
    if (kind != 19 && surface != 9 && here.object != 0 && (actor || surface == 4 || surface == 10 || surface == 8)) {
      int row = surface == 10 || (actor && here.piece == 11) ? 29 :
                actor ? (here.piece <= 11 ? 20 : 23) : surface == 4 ? 26 : 20;
      kind = row + min(2, int(seed * 3.0));
      float tone = max(lum, peak * .64);
      level = clamp(int(1.6 + tone * 9.8 + (other - .5) * 3.4), 1, 11);
    }
    if (actor) {
      float light = smoothstep(.14, .88, peak);
      front = front * (1.06 + .29 * light) + vec3(.036, .052, .094) * (1.0 - light);
      front = mix(front, vec3(dot(front, vec3(.3,.55,.15))), .14);
      if (surface != 9) front *= .85 + .2 * seed + .13 * other;
      if (up.object != here.object && up.depth > here.depth)
        front += vec3(.13, .16, .19);
    } else if (surface == 9 || kind == 15) {
      front = front * 1.23 + vec3(.08, .07, .06);
    } else if (surface == 1 || surface == 7) {
      front *= mix(vec3(.59, .63, .68), vec3(.63, .76, .77), uNight);
      front = mix(front, vec3(weigh(front)), .31);
      front += vec3(.013, .028, .034);
    } else if (surface != 3) {
      float warm = smoothstep(.09, .44, color.r - color.b);
      front *= mix(vec3(.91, .94, .96), vec3(.74, .84, 1.01), uNight * (1.0 - warm));
      front = mix(front, vec3(weigh(front)), .25);
      front *= 1.0 + .22 * warm;
      if (here.object == 0 && surface != 0) {
        if (surface == 2 || surface == 4 || surface == 17 || surface == 5 || surface == 16) {
          // Leave breathing room between clusters of gravel. Mix tall and
          // short marks so the path never reads as lines of printed text.
          float bed = noise(anchor * vec2(.11, .22));
          if (seed < .27 + bed * .43) {
            kind = 26 + min(2, int(seed * 3.0));
            level = clamp(int(1.5 + other * 5.8 + lum * 1.6), 1, 9);
          } else {
            kind = 2;
            level = other < .32 ? 1 : other < .51 ? 3 : other < .69 ? 4 : other < .89 ? 5 : 6;
          }
          front *= .47 + bed * .26 + other * .14;
          if (surface == 2 || surface == 17) front = mix(front, vec3(weigh(front)), .15);
        } else if (level == 0) level = seed < .5 ? 1 : 3;
      } else if (surface == 4) {
        front *= .54 + .27 * other;
      }
    } else {
      front = mix(front, vec3(weigh(front)), .25);
    }
    // Amber close to the traveller; no fake light source on a bestiary plate.
    if (uNight > .5 && abs(uHero.x) < 1e5 && surface != 3 && surface != 9) {
      float reach = length((vec2(cell) - uHero) * vec2(1.0, 1.67));
      float lamp = 1.0 - smoothstep(8.0, 55.0, reach);
      front += lamp * vec3(.21, .105, .025) * (actor ? .61 : .93);
    }
    // One continuous paper colour. No solid square behind individual letters.
    back = uVoid;
  } else if (here.object >= 1998) {
    // Profile C: lift the ink on figures, preserving the hue of strong lights.
    float v = max(0.0, 1.0 - max(front.r, max(front.g, front.b)));
    front = min(vec3(1.), front * (1.23 + .54 * v) + vec3(.035, .034, .036) * v);
    back = min(vec3(1.), back * 1.17);
  } else {
    float gray = dot(front, vec3(.30, .56, .14));
    front = mix(front, vec3(gray), .33) * (kind == 1 || kind == 7 ? .53 : .8);
    back = mix(back, vec3(dot(back, vec3(.30, .56, .14))), .25) * .82;
  }

  if (uContact && here.object == 0 && here.kind != 0 && here.kind != 3 && here.kind != 13) {
    float shade = contactAt(cell);
    front *= 1.0-vec3(1.0,.94,.81)*shade;
    back *= 1.0-shade;
  }

  // Light scatters through ink, never through an overlaid image. A surface
  // in front of a lantern occludes it. Leave the original C glyph untouched.
  float warmth = 0.0;
  vec3 scattering = vec3(0);
  for (int i = 0; i < uLampCount; i++) {
    vec4 lamp = uLampPos[i];
    vec2 delta = (gl_FragCoord.xy - lamp.xy) * uWorldCell / lamp.w;
    float r2 = dot(delta, delta);
    warmth = max(warmth, (1.0 - smoothstep(.0, 4.5, r2)) * min(1.0, uLampColor[i].r * .7));
    if (uAir > 0.0 && r2 < 3.6) {
      float path = smoothstep(-.002,.011,here.depth-lamp.z);
      scattering += uLampColor[i]*path*(1.0-smoothstep(.08,3.6,r2))/(1.0+1.65*r2);
    }
    if (r2 >= 1.0) continue;
    float visibility = smoothstep(-.008, -.001, here.depth - lamp.z);
    float halo = (1.0 - r2) * (1.0 - r2) / (1.0 + 12.0 * r2);
    vec3 glow = uLampColor[i] * halo * visibility * mix(.24, 1.0, uNight);
    front += (1.0 - front) * min(glow * .46, vec3(.9));
    back += (1.0 - back) * min(glow * .115, vec3(.42));
  }

  // Drifting mist, anchored to the world.
  float fog = noise(anchor * vec2(0.018, 0.035) + vec2(uTime * 0.045, uTime * 0.012));
  fog *= noise(anchor * vec2(0.05, 0.09) - vec2(uTime * 0.08, 0.0));
  fog = smoothstep(0.34, 0.75, fog) * uMist;
  fog *= here.object == 0 ? 1.0 : 0.35;
  front = mix(front, uMistColor, fog);
  if (!uRelief) back = mix(back, uMistColor, fog * 0.55);

  // Reconstruct the first visible surface from orthographic depth. Integrate
  // only the column in front of it, at glyph resolution rather than per pixel.
  if (uAir > 0.0 && here.depth < .999 && here.kind != 0) {
    vec2 screen = (anchor + .5) * uWorldCell;
    vec3 eye = vec3(0, -uRay.y, uRay.x);
    vec3 surface = vec3(screen.x, screen.y * uRay.xy) - eye * (uRay.z + 120.0 * (here.depth - .5));
    float subject = here.object >= 1998 ? .08 : here.kind == 9 ? .04 : 1.0;
    float clock = uTime*uWind;
    vec3 field = textureLod(uCanopy,(surface.xz-uForestRect.xy)/uForestRect.zw,0.0).rgb;
    vec2 wood = field.rg;
    if (here.object == 0 && here.kind != 3 && here.kind != 13) {
      float occlusion = field.b*.57;
      for (int i=0;i<uFootCount;i++) {
        vec4 f = uFoot[i];
        vec2 d = (surface.xz-f.xy)*vec2(1.,1.42)/f.z;
        float r2 = dot(d,d);
        occlusion = max(occlusion,f.w*(.38*(1.-smoothstep(.02,.46,r2))+.26*(1.-smoothstep(.1,1.65,r2))));
      }
      front *= 1.0-vec3(.97,.93,.79)*occlusion;
      back *= 1.0-occlusion*.92;
    }
    float cloud = max(uWeather.x,.76*uSquall);
    float storm = uWeather.y;
    float flash = uWeather.z;
    if (cloud > 0.0) {
      vec2 drift = surface.xz*vec2(.112,.168)-clock*vec2(.093,.039);
      float bank = noise(drift)*.69 + noise(drift*2.36+3.2)*.31;
      float shade = cloud*(.24+.76*smoothstep(.18,.78,bank));
      vec3 cloudShadow = vec3(.38,.26,.105)*shade + vec3(.17,.15,.09)*storm;
      cloudShadow *= subject*(1.0-warmth*.81);
      front *= 1.0-cloudShadow;
      back *= 1.0-cloudShadow;
      // A distant discharge lights one side of the cloud deck. A glint
      // on wet stone and water fades with it, without replacing ink.
      float openSky = 1.0-wood.g*.65;
      float wet = here.kind==3 || here.kind==17 || here.kind==5 ? 1.0 : .54;
      float edge = smoothstep(.23,.69,noise(drift*1.58+vec2(4.0,-3.0)));
      float pulse = flash*(.22+.78*edge)*openSky*subject*wet;
      vec3 sheet = vec3(.33,.55,.86)*pulse;
      front += (1.0-front)*sheet*.68;
      back += (1.0-back)*sheet*.32;
    }
    float ceiling = 1.52 + .78*wood.r + .22*cloud;
    float lift = clamp((ceiling - surface.y) / eye.y, 0.0, 3.8);
    float haze = 0.0;
    for (int j = 0; j < 4; j++) {
      vec3 p = surface + eye * (lift * (float(j) + .5) * .25);
      vec2 eddy = p.xz * vec2(.29,.63) - clock*vec2(.062,.024) + p.y*.23;
      float density = .68*noise(eddy)+.32*noise(eddy*2.7+clock*.043);
      vec2 stand = forestAt(p.xz);
      float pocket = stand.r*(1.0-.48*stand.g);
      haze += smoothstep(.31,.76,density)*(1.0-smoothstep(.16,ceiling,p.y))*(.48+2.18*pocket+.47*cloud);
    }
    float amount = uAir*subject*haze*lift*mix(.036,.076,uNight)*(1.0-warmth*.87);
    float veil = .56*(1.0-exp(-amount*1.84));
    vec3 tint = mix(vec3(.64,.8,.75),vec3(.29,.51,.69),uNight);
    tint = mix(tint,vec3(.39,.55,.75),cloud*.77)+flash*vec3(.11,.16,.18);
    front = mix(front, tint, veil);
    back = mix(back, tint, veil * .74);
    // Compress all channels together so an intense amber lamp stays amber.
    vec3 lampMist = scattering*subject*mix(.067,.25,uNight)*(.14+haze*lift*.32+cloud*.31);
    lampMist /= 1.0+2.25*max(lampMist.r,max(lampMist.g,lampMist.b));
    front += (1.0-front)*lampMist;
    back += (1.0-back)*lampMist*.62;
    if (uShafts > 0.0 && surface.y < 5.0 && wood.r > .002) {
      // Walk towards the camera through the sun shadow map. Adjacent beams
      // share the same canopy and drift slowly with the low cloud.
      vec3 q = (uSolarMatrix * vec4(surface,1)).xyz * .5 + .5;
      vec3 dq = (uSolarMatrix * vec4(eye,0)).xyz * .5;
      float lengthInAir = (5.0 - max(surface.y, 0.0)) / eye.y;
      float lit = 0.0;
      float canopy = 0.0;
      for (int j = 0; j < 10; j++) {
        float along = lengthInAir * (float(j) + .5) * .1;
        vec3 sampleAt = q + dq * along;
        float depth = textureLod(uSolarDepth, sampleAt.xy, 0.0).r;
        float light = smoothstep(-.0015,.0015,depth-sampleAt.z+.0008);
        vec3 p = surface+eye*along;
        vec2 gap = p.xz+uSunAxis.xz*max(0.0,3.6-p.y)/uSunAxis.y;
        vec2 crown = forestAt(gap);
        canopy += crown.r;
        lit += light*(1.0-.89*crown.g)*(.62+.38*crown.r);
      }
      // The opening pattern belongs to the world, not the moving shadow texture.
      // Project the position onto a fixed plane along the camera ray first.
      vec2 ground = surface.xz - eye.xz * surface.y / eye.y;
      vec2 lane = vec2(dot(ground, vec2(.55,-.83)), dot(ground, vec2(.83,.55)));
      float apertures = noise(lane*vec2(.58,.09)+vec2(.026,.022)*clock);
      float leaves = noise(lane*vec2(2.6,.16)+.046*clock+.045*sin(clock*1.74-lane.y*.38));
      float stripe = smoothstep(.39,.74,apertures*.7+leaves*.3);
      float opening = smoothstep(.0,.46,wood.r*.69+.031*canopy)*smoothstep(.002,.12,wood.r);
      float beam = (.025+.975*stripe)*lit*.1*lengthInAir*.151*opening*(1.0-cloud*.86);
      // Fine gaps and drifting motes are projected in world coordinates.
      // Neither the random seed nor the glyph index depends on the clock.
      float sliver = smoothstep(.42,.74,noise(lane*vec2(4.3,.21)+.032*clock));
      vec2 dust = ground*vec2(1.36,1.04)-clock*vec2(.089,.046);
      vec2 id = floor(dust);
      vec2 point = .21+.58*vec2(hash(id),hash(id+31.7));
      vec2 distanceToMote = fract(dust)-point-.09*sin(clock*.65+id.yx);
      float mote = (1.-smoothstep(.012,.081,length(distanceToMote)))*smoothstep(.5,.88,hash(id+8.4));
      vec3 sunbeam = vec3(1.0,.81,.46)*beam*uShafts*subject*(1.19+.68*sliver+.24*haze+4.8*mote);
      if(uBank.w>0. && here.object<1998) {
        float gilded=uPhenomena.w*smoothstep(.9,2.5,length((gl_FragCoord.xy-uHero)*uWorldCell));
        sunbeam *= 1.+gilded*(.09+.53*sliver+.67*mote);
        sunbeam = min(sunbeam,vec3(.8,.69,.48));
      }
      front += (1.0 - front) * sunbeam;
      back += (1.0 - back) * sunbeam * .46;
    }
  }

  if (uBank.w > .0 && here.object < 1998 && here.depth < .999 && here.kind != 0 && here.kind != 9)
    regionalLight(here,anchor,front,back);
  vec2 centered = ((vec2(cell) + 0.5) * uCell - uOffset) / uView - 0.5;
  // A woven, petrol-blue portrait field. One value per character cell;
  // keep the exact same glyph atlas, pitch and ink pass as the rest of play.
  if (uConversation && here.object != 2001) {
    vec2 q = centered - vec2(.035,.075);
    q.x *= uView.x/uView.y;
    float glow = exp(-5.6*dot(q,q));
    float grain = fract(sin(dot(vec2(cell),vec2(83.13,17.51)))*1564.37);
    back = mix(vec3(.035,.048,.079),vec3(.103,.229,.252),glow);
    front = back + vec3(.016,.028,.031)*grain;
    kind = 8;
    level = grain>.81 ? 3 : 1;
  }
  float vignette = 1.0 - 0.9 * smoothstep(0.12, 0.62, dot(centered, centered) * 1.5);
  oFront = vec4(front * vignette, float(level) / 255.0);
  oBack = vec4(back * vignette, float(kind) / 255.0);
}`;

export const GLYPH_FS = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uFront, uBack, uAtlas;
uniform sampler2D uFineId, uFineColor, uFineDepth;
uniform bool uFine;
uniform bool uPlayer;
uniform bool uOrganic;
uniform sampler2D uHeroAtlas, uOrganicAtlas;
uniform vec2 uOrgFine, uOrgMid, uOrgGround;
uniform vec3 uOrgY;
uniform float uOrgTime, uOrgWind, uOrgWet;
uniform vec2 uInkCell,uInkAnchor;
uniform vec2 uCell, uOffset;
uniform float uFade;
out vec4 outColor;
float orgHash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float orgNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(orgHash(i), orgHash(i + vec2(1.0, 0.0)), f.x),
             mix(orgHash(i + vec2(0.0, 1.0)), orgHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
int orgObj(vec4 id) {
  return int(id.r * 255.0 + 0.5) + int(id.g * 255.0 + 0.5) * 256;
}
// Multi-scale staggered organic ASCII pass (Lumiere +). Breaks the single uniform 3x5 grid:
//   Tier 2 (6x10): broad organic staggered ground (meadow, path, flowing water, flagstones)
//   Tier 1 (5x8):  engraved staggered architecture (slates, masonry, timber) & lush canopies
//   Tier 0 (4x6):  crisp micro-detail flowers, lanterns, crystals, metal, wildlife & monsters
// Preserves all Pass-2 lighting, mist, sunbeams, lamp bloom, shadows and vignette.
bool organicGlyph(vec2 p, out vec3 result) {
  ivec2 fineLimit = textureSize(uFineColor, 0) - 1;
  ivec2 probe = clamp(ivec2(p * 4.0 / uCell), ivec2(0), fineLimit);
  vec4 idP = texelFetch(uFineId, probe, 0);
  int objP = orgObj(idP);
  vec4 colP = texelFetch(uFineColor, probe, 0);
  int kindP = int(colP.a * 32.0 + 0.5);
  if (objP == 0 && kindP == 0) return false;
  // Let adaptive fine-ink human faces/hair/jewels keep their dedicated pass untouched.
  if (uFine && idP.a > 0.5) {
    int reg = int(idP.b * 255.0 + 0.5);
    if (reg >= 246 && reg <= 249) return false;
  }

  // Dedicated multi-scale pure-ASCII particle pass (rain / \, embers ^ *, runes +, splashes ~)
  if (objP == 0 && int(idP.b * 255.0 + 0.5) == 251) {
    vec2 szP = uOrgFine;
    vec2 worldPxP = p + uInkAnchor;
    vec2 cellP = floor(worldPxP / szP);
    vec2 uvP = fract(worldPxP / szP);
    float s1 = orgHash(cellP);
    float s2 = orgHash(cellP + vec2(17.3, 41.9));
    float pulse = 0.5 + 0.5 * sin(uOrgTime * 6.5 * uOrgWind + s1 * 6.2831);
    int pLvl = 3; // '*'
    if (kindP == 11) {
      if (uOrgWet > 0.12 && colP.b > colP.r * 1.12) {
        pLvl = (sin(uOrgTime * 0.45 * uOrgWind + cellP.y * 0.05) >= -0.35) ? 6 : 7; // '/' or '\' rain streak
      } else if (colP.r > colP.b * 1.35) {
        pLvl = pulse > 0.62 ? 8 : pulse > 0.3 ? 2 : 1; // '~', '\'', '.' drifting autumn leaves
      } else {
        pLvl = s1 < 0.42 ? 3 : s1 < 0.74 ? 4 : 1; // '*', '+', '.' snow/dust
      }
    } else if (kindP == 9) {
      pLvl = pulse > 0.68 ? 5 : pulse > 0.34 ? 3 : s2 > 0.5 ? 4 : 2; // '^', '*', '+', '\'' embers/fireflies/sparks
    } else if (kindP == 14) {
      pLvl = pulse > 0.6 ? 8 : s1 > 0.5 ? 4 : 3; // '~', '+', '*' water/crystal/heal sparkles
    } else {
      pLvl = s1 > 0.55 ? 8 : s1 > 0.25 ? 2 : 1; // '~', '\'', '.' smoke/earth grit
    }
    ivec2 frontLimP = textureSize(uFront, 0) - 1;
    ivec2 cellAtmP = clamp(ivec2(floor(p / uCell)), ivec2(0), frontLimP);
    vec3 bgP = texelFetch(uBack, cellAtmP, 0).rgb;
    vec3 fgP = colP.rgb * (kindP == 9 ? 1.24 : 1.12);
    float pkP = max(fgP.r, max(fgP.g, fgP.b));
    if (pkP > 1.0) fgP /= pkP;
    ivec2 pxP = min(ivec2(vec2(uvP.x, 1.0 - uvP.y) * szP), ivec2(szP) - 1);
    ivec2 atlasP = ivec2(pLvl * int(szP.x) + pxP.x, int(uOrgY.x) + 9 * int(szP.y) + pxP.y);
    float inkP = texelFetch(uOrganicAtlas, atlasP, 0).r;
    result = mix(bgP, clamp(fgP, 0.0, 1.0), inkP);
    return true;
  }

  // Choose optical character tier by depth/role
  int tier = 1;
  if (objP == 0 && kindP != 9 && kindP != 15 && kindP != 14) tier = 2;
  else if (objP >= 1998 || kindP == 9 || kindP == 15 || kindP == 14 || kindP == 10) tier = 0;

  vec2 sz = tier == 0 ? uOrgFine : tier == 1 ? uOrgMid : uOrgGround;
  float bandY = tier == 0 ? uOrgY.x : tier == 1 ? uOrgY.y : uOrgY.z;

  // Material ramp row (0..7)
  int row = 7;
  if (kindP == 1 || kindP == 16) row = 0;
  else if (kindP == 2 || kindP == 11 || kindP == 12) row = 1;
  else if (kindP == 3) row = 2;
  else if (kindP == 4 || kindP == 17) row = 3;
  else if (kindP == 5) row = 4;
  else if (kindP == 6) row = 5;
  else if (kindP == 7) row = 6;

  // World-locked non-grid stagger per material so characters never read as flat spreadsheet columns
  vec2 worldPx = p + uInkAnchor;
  float rowIdx = floor(worldPx.y / sz.y);
  float staggerFrac = 0.0;
  if (tier == 2) {
    if (kindP == 17 || kindP == 5) staggerFrac = 0.5 * mod(rowIdx, 2.0);
    else if (kindP == 3) staggerFrac = sin(rowIdx * 1.37 + uOrgTime * 0.9 * uOrgWind) * 0.48;
    else staggerFrac = fract(sin(rowIdx * 12.9898 + 4.1414) * 43758.5453) * 0.88;
  } else if (tier == 1) {
    if (kindP == 6) staggerFrac = 0.5 * mod(rowIdx, 2.0);
    else if (kindP == 4) staggerFrac = 0.45 * mod(rowIdx, 2.0);
    else if (kindP == 7) staggerFrac = fract(sin(rowIdx * 27.13 + 9.21) * 43758.5453) * 0.82;
    else if (kindP == 5) staggerFrac = 0.25 * mod(rowIdx, 2.0);
  } else if (kindP == 15) {
    staggerFrac = fract(sin(rowIdx * 19.73 + 2.31) * 43758.5453) * 0.65;
  }

  vec2 shifted = vec2(worldPx.x + staggerFrac * sz.x, worldPx.y);
  vec2 cellId = floor(shifted / sz);
  vec2 uv = fract(shifted / sz);
  vec2 centreScreen = (cellId + 0.5) * sz - vec2(staggerFrac * sz.x, 0.0) - uInkAnchor;

  // 5-tap G-buffer analysis on this staggered cell: strict object isolation + directional contour gradient
  const vec3 lumW = vec3(0.30, 0.56, 0.14);
  ivec2 cProbe = clamp(ivec2(centreScreen * 4.0 / uCell), ivec2(0), fineLimit);
  vec4 cId = texelFetch(uFineId, cProbe, 0);
  int cObj = orgObj(cId);
  float depth0 = texelFetch(uFineDepth, cObj == objP ? cProbe : probe, 0).r;
  vec3 cellRgb = cObj == objP ? texelFetch(uFineColor, cProbe, 0).rgb : colP.rgb;
  float weightSum = 1.0;

  float qLum[4];
  int outsideCount = 0;
  int shoreCount = 0;
  float maxDepthDrop = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 corner = vec2((i & 1) == 0 ? -0.34 : 0.34, (i >> 1) == 0 ? -0.34 : 0.34);
    ivec2 sp = clamp(ivec2((centreScreen + corner * sz) * 4.0 / uCell), ivec2(0), fineLimit);
    vec4 sId = texelFetch(uFineId, sp, 0);
    int sObj = orgObj(sId);
    float sDepth = texelFetch(uFineDepth, sp, 0).r;
    float dDiff = sDepth - depth0;
    if (dDiff > maxDepthDrop) maxDepthDrop = dDiff;
    vec4 sCol = texelFetch(uFineColor, sp, 0);
    if (kindP == 3 && (sObj != 0 || int(sCol.a * 32.0 + 0.5) != 3)) shoreCount++;
    bool same = (sObj == objP) && (objP == 0 || abs(dDiff) < 0.0045);
    if (same) {
      vec3 sc = sCol.rgb;
      cellRgb += sc;
      weightSum += 1.0;
      qLum[i] = dot(sc, lumW);
    } else {
      outsideCount++;
      qLum[i] = 0.0;
    }
  }
  cellRgb /= weightSum;

  // Pass-2 atmosphere & lighting transfer (preserves lamp halos, sunbeams, mist, regional air, shadows, vignette)
  ivec2 frontLimit = textureSize(uFront, 0) - 1;
  ivec2 baseCell = clamp(ivec2(floor(p / uCell)), ivec2(0), frontLimit);
  ivec2 centreCell = clamp(ivec2(floor(centreScreen / uCell)), ivec2(0), frontLimit);
  ivec2 atmCell = (cObj == objP) ? centreCell : baseCell;
  vec3 p2Front = texelFetch(uFront, atmCell, 0).rgb;
  vec3 p2Back = texelFetch(uBack, atmCell, 0).rgb;

  // Gentle local tonal nuance without blowing out Pass-2's carefully balanced exposure!
  float cellL = dot(cellRgb, lumW);
  vec3 microRatio = clamp((cellRgb + 0.04) / (colP.rgb + 0.04), 0.84, 1.16);
  vec3 inkCol = p2Front * mix(vec3(1.0), microRatio, 0.35);
  vec3 paperCol = p2Back * mix(vec3(1.0), microRatio, 0.30);

  // Silhouette & depth-step gradient (q0=BL, q1=BR, q2=TL, q3=TR)
  float gx = (qLum[1] + qLum[3]) - (qLum[0] + qLum[2]);
  float gy = (qLum[2] + qLum[3]) - (qLum[0] + qLum[1]);

  float seed = orgHash(cellId);
  float other = orgHash(cellId + vec2(37.3, 19.7));
  float inkLum = dot(inkCol, lumW);
  int level = clamp(int(pow(max(inkLum, 0.001), 0.90) * 8.6 + (seed - 0.5) * 2.2 + 1.0), 1, 10);

  // Sculptural directional contours ONLY on true clean outer silhouettes & sharp depth steps
  bool silhouette = (objP > 0 && outsideCount == 2);
  bool depthEdge = (tier == 1 && kindP != 7 && outsideCount >= 1 && maxDepthDrop > 0.0045);
  if (silhouette || depthEdge) {
    row = 8; // directional contour ramp: ' |/\\-_^\'.,+*'
    float ax = abs(gx), ay = abs(gy);
    if (ax > ay * 2.0) level = 1;
    else if (ay > ax * 2.0) level = gy > 0.0 ? 4 : 5;
    else level = (gx * gy < 0.0) ? 2 : 3;
    inkCol *= 1.04;
    paperCol *= 0.68;
  } else if (tier == 2) {
    if (kindP == 1 || kindP == 16) {
      // Natural clumped meadow tufts gently swaying (no diagonal barcode streaks!)
      float clump = orgNoise(cellId * vec2(0.18, 0.24) + 3.7);
      float wind = sin(uOrgTime * 1.0 * uOrgWind - cellId.x * 0.09 + clump * 2.6);
      if (clump < 0.42) {
        level = seed < 0.52 ? 1 + int(other * 2.0) : 0;
      } else if (seed < 0.55) {
        level = 2 + int(other * 4.0);
      } else {
        level = wind > 0.45 ? 8 : wind < -0.45 ? 10 : 9;
      }
      paperCol *= 0.96;
      inkCol *= 0.98;
    } else if (kindP == 3) {
      float wave = sin(cellId.x * 0.32 - uOrgTime * 1.2 * uOrgWind + cellId.y * 1.15);
      float shimmer = sin(cellId.x * 0.74 + cellId.y * 1.85 - uOrgTime * 2.5 * uOrgWind + seed * 6.28);
      if (shoreCount > 0) {
        // Animated shoreline foam lapping gently against stone & grass banks
        float lap = sin(uOrgTime * 2.0 * uOrgWind + cellId.x * 0.62 + cellId.y * 0.94);
        row = 9;
        level = lap > 0.35 ? 8 : lap > -0.2 ? 9 : 2;
        inkCol = mix(inkCol, vec3(0.80, 0.90, 0.95), 0.38);
        paperCol *= 0.94;
      } else if (inkLum > 0.36 && shimmer > 0.42) {
        // Flickering firelight, lantern & moonlight specular reflections on water
        row = 9;
        level = shimmer > 0.78 ? 3 : shimmer > 0.58 ? 9 : 8;
        inkCol *= 1.12;
        paperCol *= 0.92;
      } else {
        level = clamp(int(inkLum * 8.5 + wave * 2.0 + 1.5), 1, 10);
        paperCol *= 0.94;
        inkCol *= 1.06;
      }
    } else if (kindP == 17) {
      // Flagstones: calm open stone centers with subtle etched joints & wet-rain shimmer
      float wetGlint = uOrgWet > 0.14 ? sin(cellId.x * 0.8 + cellId.y * 1.4 - uOrgTime * 2.2 * uOrgWind + seed * 6.28) : -1.0;
      if (uOrgWet > 0.14 && inkLum > 0.34 && wetGlint > 0.55) {
        row = 9;
        level = wetGlint > 0.8 ? 9 : 2;
        inkCol = mix(inkCol, p2Front * 1.10, 0.45);
        paperCol *= 0.92;
      } else {
        level = seed < 0.22 ? 3 + int(other * 3.0) : seed < 0.48 ? 1 : 0;
        paperCol *= 0.96;
        inkCol *= 1.02;
      }
    } else {
      // Paths, dirt, sand, snow: airy stipple with natural breathing room
      level = seed < 0.42 ? 1 + int(other * 4.0) : seed < 0.66 ? 1 : 0;
      paperCol *= 0.96;
      inkCol *= 1.00;
    }
  } else if (tier == 1) {
    if (kindP == 7) {
      // Lush organic leaf clusters: dappled dark shadows & rich sunlit leaves (never whiteout!)
      level = clamp(int(pow(max(cellL, 0.001), 0.88) * 7.8 + (seed - 0.5) * 3.8 + 1.4), 1, 9);
      paperCol *= 0.78;
      inkCol *= 1.00;
    } else if (kindP == 6) {
      // Interlocking slate roof tiles: calm layered courses
      level = clamp(int(inkLum * 7.8 + (seed - 0.5) * 2.2 + 1.8), 2, 9);
      paperCol *= 0.86;
      inkCol *= 1.02;
    } else {
      paperCol *= 0.88;
      inkCol *= 1.02;
    }
  } else {
    // Tier 0 fine accents, lanterns, flowers, metal, wildlife & monsters
    if (kindP == 9) { level = clamp(level + 2, 4, 11); inkCol *= 1.08; }
    paperCol *= 0.84;
    inkCol *= 1.04;
  }

  // Hue-preserving peak cap: sunlit trees, tents & sails never wash out to solid white blocks!
  float pk = max(inkCol.r, max(inkCol.g, inkCol.b));
  if (pk > 0.96 && kindP != 9) inkCol *= 0.96 / pk;
  inkCol = clamp(inkCol, 0.0, 1.0);
  paperCol = clamp(paperCol, 0.0, 1.0);

  ivec2 pxIn = min(ivec2(vec2(uv.x, 1.0 - uv.y) * sz), ivec2(sz) - 1);
  ivec2 atlasPos = ivec2(level * int(sz.x) + pxIn.x, int(bandY) + row * int(sz.y) + pxIn.y);
  float ink = texelFetch(uOrganicAtlas, atlasPos, 0).r;
  result = mix(paperCol, inkCol, ink);
  return true;
}
// A single foreground, background and printable character per player cell.
// The geometry buffer is sampled to choose ink, never copied to the screen.
bool playerLetter(vec2 p,out vec3 result){
  vec2 pitch=uInkCell;
  vec2 anchored=p+uInkAnchor;
  vec2 grid=floor(anchored/pitch);
  vec2 centre=((grid+.5)*pitch-uInkAnchor)*4./uCell;
  ivec2 limit=textureSize(uFineId,0)-1;
  ivec2 probe=clamp(ivec2(centre),ivec2(0),limit);
  vec4 id=texelFetch(uFineId,probe,0);
  int row=int(id.a*255.+.5)-1;
  if(row<0||row>5)return false;
  if((row==1||row==2)&&pitch.x>3.){
    pitch=uCell.x>4.?vec2(4.,6.):vec2(3.,5.);
    grid=floor(anchored/pitch);
    centre=((grid+.5)*pitch-uInkAnchor)*4./uCell;
    ivec2 fineProbe=clamp(ivec2(centre),ivec2(0),limit);
    vec4 fineId=texelFetch(uFineId,fineProbe,0);
    if(all(equal(fineId.rg,id.rg))&&fineId.a<.5){
      probe=fineProbe;
      id=fineId;
      row=int(id.a*255.+.5)-1;
    }
  }
  vec3 core=texelFetch(uFineColor,probe,0).rgb;
  vec3 rgb=core;
  vec3 shade=rgb,shine=rgb;
  const vec3 lum=vec3(.30,.57,.13);
  float n=1.;
  vec2 slope=vec2(0.);
  for(int i=0;i<4;i++){
    vec2 corner=vec2((i&1)*2-1,(i>>1)*2-1);
    ivec2 t=clamp(ivec2(centre+corner*.97*pitch/uCell),ivec2(0),limit);
    vec4 other=texelFetch(uFineId,t,0);
    if(any(notEqual(id.rga,other.rga)))continue;
    vec3 tone=texelFetch(uFineColor,t,0).rgb;
    float v=dot(tone,lum);
    if(v<dot(shade,lum))shade=tone;
    if(v>dot(shine,lum))shine=tone;
    slope+=corner*v;
    rgb+=tone;n+=1.;
  }
  rgb/=n;
  float detail=smoothstep(.075,.27,dot(shine-shade,lum));
  if(row==1){
    rgb=mix(rgb,core,.34);
    float brightEdge=step(.53,dot(shine,lum))*smoothstep(.14,.27,dot(shine-shade,lum));
    rgb=mix(rgb,shade,(.46-.32*brightEdge)*detail);
    // Keep a green iris and the small bright sclera from being averaged
    // into the adjacent cheek. This is still a single ink per letter.
    if(core.g>core.r*1.16&&core.g>.17)rgb=core*1.16;
    if(core.b>.55&&core.g>.60)rgb=mix(rgb,core,.83);
    else if(core.r>core.g*1.8&&core.g<.22)rgb=mix(rgb,core,.68);
    rgb=clamp((rgb-.35)*1.22+.374,.024,.945);
  }
  float value=dot(rgb,lum);
  rgb=max(vec3(0.),mix(vec3(value),rgb,1.025));
  float variant=clamp((slope.x*.9+slope.y*.6)*5.,-1.35,1.35);
  // The weave uses a repeating, world-locked offset, not random flicker.
  float weave=(mod(grid.x+2.*grid.y,5.)-2.)*.31;
  int level=clamp(int(2.55+10.*value+variant+weave),1,11);
  if(row==2){
    // Run the stroke along the lock, perpendicular to its light gradient.
    level=clamp(int(3.9+9.*value+variant*1.35+weave),4,10);
    if(abs(slope.x)>.038&&abs(slope.y)>.024)level=slope.x*slope.y<0.?2:3;
    else if(abs(slope.x)>.075)level=4;
  }
  if(row==0&&abs(slope.y)>.17)level=4;
  bool large=pitch.x>=5.&&pitch.y>=7.;
  vec2 uv=fract(anchored/pitch);
  vec2 size=large?vec2(6.,8.):min(pitch,vec2(4.,6.));
  ivec2 pixel=ivec2(vec2(uv.x,1.-uv.y)*size);
  ivec2 origin=ivec2(6*level,8*(row+(large?6:0)));
  float ink=texelFetch(uHeroAtlas,origin+pixel,0).r;
  float backing=row==1?.805:row==2?.71:row==4?.58:.645;
  vec3 paper=rgb*backing;
  float boost=row==1?1.22:row==2?1.34:row==4?1.43:1.315;
  vec3 stroke=rgb*boost+vec3(.028,.023,.019);
  stroke/=max(1.,max(stroke.r,max(stroke.g,stroke.b))*.997);
  vec3 pigment=mix(paper,min(stroke,vec3(1.)),ink);
  // Preserve the lamp and seam lighting of the underlying ASCII pass.
  ivec2 cell=clamp(ivec2(centre/4.),ivec2(0),textureSize(uFront,0)-1);
  vec3 ambient=mix(texelFetch(uBack,cell,0).rgb,texelFetch(uFront,cell,0).rgb,.48);
  float gain=clamp((dot(ambient,lum)+.045)/(value+.045),.65,1.12);
  result=pigment*mix(1.,gain,row==1?.08:.58);
  return true;
}
void main() {
  vec2 p = gl_FragCoord.xy + uOffset;
  vec3 printColor;
  if(uPlayer&&playerLetter(p,printColor)){
    outColor=vec4(printColor*uFade,1.);
    return;
  }
  if(uOrganic&&organicGlyph(p,printColor)){
    outColor=vec4(printColor*uFade,1.);
    return;
  }
  ivec2 cell = ivec2(floor(p / uCell));
  vec2 local = fract(p / uCell);
  vec4 front = texelFetch(uFront, cell, 0);
  vec4 back = texelFetch(uBack, cell, 0);
  vec2 glyphSize = uCell;
  // Each terrain glyph has a 4x4 visibility grid. Reuse it for four smaller
  // glyphs on the visible character only, never drawing over a nearer object.
  if(uFine){
    ivec2 base=cell*4+ivec2(floor(local*2.))*2;
    ivec2 probe=base+ivec2(1);
    vec4 fineID=texelFetch(uFineId,probe,0);
    int region=fineID.a>.5?int(fineID.b*255.+.5):0;
    // Cloth (246) keeps the full-size ASCII pass. For small details, never
    // blend a sapphire with the surrounding collar or a lock with the cheek.
    if(region==246){
      // Preserve the full-size glyph and its contour while filling dark
      // gaps in broad fabric with pigment from the visible surface.
      vec3 dye=texelFetch(uFineColor,probe,0).rgb;
      back.rgb=mix(back.rgb,dye*.78,.60);
      front.rgb=mix(front.rgb,dye*1.26,.36);
    }else if(region>=247 && region<=249){
      vec3 rgb=vec3(0.),darkest=vec3(1.);float count=0.;
      for(int y=0;y<2;y++)for(int x=0;x<2;x++){
        ivec2 t=base+ivec2(x,y);
        if(int(texelFetch(uFineId,t,0).b*255.+.5)==region){
          vec3 sampleColor=texelFetch(uFineColor,t,0).rgb;
          rgb+=sampleColor;
          if(region==249 && sampleColor.g<darkest.g)darkest=sampleColor;
          count+=1.;
        }
      }
      rgb/=max(1.,count);
      if(region==249){
        float accent=smoothstep(.07,.22,rgb.g-darkest.g);
        rgb=mix(rgb,darkest,.52*accent);
      }
      float value=dot(rgb,vec3(.30,.55,.15));
      rgb=max(vec3(0.),mix(vec3(value),rgb,region==248?1.32:1.08));
      local=fract(local*2.);
      float ramp=region==247?5.:region==248?10.:8.;
      front=vec4(rgb*(region==248?1.39:1.24),(4.+floor(7.*value))/255.);
      back=vec4(rgb*(region==249?.84:region==247?.64:.70),ramp/255.);
    }
  }
  vec2 inside = min(floor(vec2(local.x, 1.0 - local.y) * glyphSize), glyphSize - 1.0);
  vec2 glyph = vec2(floor(front.a * 255.0 + 0.5), floor(back.a * 255.0 + 0.5));
  float ink = texelFetch(uAtlas, ivec2(glyph * glyphSize + inside), 0).a;
  outColor = vec4(mix(back.rgb, front.rgb, ink) * uFade, 1.0);
}`;
