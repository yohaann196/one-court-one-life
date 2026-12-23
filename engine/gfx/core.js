// The look: a small framebuffer, one hand-written material, one final pass.
import * as THREE from '../vendor/three.module.min.js';
export { THREE };

export const MAX_LIGHTS = 16;
export const YELLOW = 0xd8f03a;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const c3 = h => new THREE.Color().setHex(h, THREE.LinearSRGBColorSpace); // we work in display space, like old hardware
export const color = c3;

// ---- environment: lights, ambience and fog shared by everything in one place ----------------------------------
export const blood = { k: 1 }; // Options > Blood: 1, less, 0
export class Env {
  constructor(o = {}) {
    this.u = {
      uLN: { value: 0 }, uLP: { value: Array.from({ length: MAX_LIGHTS }, () => new THREE.Vector4()) },
      uLC: { value: Array.from({ length: MAX_LIGHTS }, () => new THREE.Vector3()) },
      uUp: { value: c3(o.up ?? 0x808080) }, uDn: { value: c3(o.down ?? 0x404040) },
      uSunD: { value: new THREE.Vector3(...(o.sunDir || [0.3, 1, 0.2])).normalize() }, uSunC: { value: c3(o.sun ?? 0) },
      uFog: { value: c3(o.fog ?? 0x8a8a99) }, uFogR: { value: new THREE.Vector2(o.near ?? 10, o.far ?? 80) },
      uDim: { value: 1 },
    };
    this.lights = [];
  }
  light(x, y, z, col = 0xffffff, power = 1, range = 8) {
    const l = { pos: new THREE.Vector3(x, y, z), col: c3(col), power, range, on: 1 };
    this.lights.push(l); this.sync(); return l;
  }
  sync() {
    const n = Math.min(MAX_LIGHTS, this.lights.length); this.u.uLN.value = n;
    for (let i = 0; i < n; i++) {
      const l = this.lights[i], k = l.power * l.on;
      this.u.uLP.value[i].set(l.pos.x, l.pos.y, l.pos.z, l.range);
      this.u.uLC.value[i].set(l.col.r * k, l.col.g * k, l.col.b * k);
    }
  }
}

const shared = { uRes: { value: new THREE.Vector2(480, 270) }, uTime: { value: 0 }, uJit: { value: 1 } };

// Draw a scene into a picture of its own, w by h, in the middle of drawing something else
export function drawInto(r, rt, scene, cam) {
  const was = r.getRenderTarget(), res = shared.uRes.value, x = res.x, y = res.y; res.set(rt.width, rt.height); r.setRenderTarget(rt); r.render(scene, cam); r.setRenderTarget(was); res.set(x, y);
}

const VERT = `
uniform vec2 uRes; uniform float uJit;
uniform int uLN; uniform vec4 uLP[${MAX_LIGHTS}]; uniform vec3 uLC[${MAX_LIGHTS}];
uniform vec3 uUp,uDn,uSunD,uSunC; uniform vec2 uFogR; uniform vec4 uUvT; uniform float uDim;
varying vec2 vUv; varying vec3 vL; varying float vF; varying float vAff;
void main(){
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
    m = m * instanceMatrix;
  #endif
  vec4 wp = m * vec4(position,1.);
  vec3 n = normalize(mat3(m)*normal);
  #ifdef UNLIT
    vec3 l = vec3(1.);
  #else
    vec3 l = mix(uDn,uUp,n.y*.5+.5) + uSunC*max(dot(n,uSunD),0.);
    for(int i=0;i<${MAX_LIGHTS};i++){ if(i>=uLN) break;
      vec3 d = uLP[i].xyz-wp.xyz; float r=length(d); float a=max(0.,1.-r/uLP[i].w);
      l += uLC[i]*a*a*(.3+.7*max(dot(n,d/max(r,.01)),0.)); }
    l *= uDim;
  #endif
  #ifdef USE_COLOR
    #ifdef USE_INSTANCING_COLOR
      l *= mix(color, instanceColor, step(.99, min(color.r,min(color.g,color.b)))); // instances recolour only what was left white
    #else
      l *= color;
    #endif
  #endif
  vL = l;
  vec4 vp = viewMatrix*wp; vec4 cp = projectionMatrix*vp;
  if(cp.w>.3){ vec2 g=uRes*.5; vec2 q=floor(cp.xy/cp.w*g+.5)/g*cp.w; cp.xy=mix(cp.xy,q,uJit); }
  vF = clamp((-vp.z-uFogR.x)/(uFogR.y-uFogR.x),0.,1.);
  vUv = uv*uUvT.xy+uUvT.zw;
  #ifdef AFFINE
    vAff = cp.w; vUv *= cp.w;
  #else
    vAff = 1.;
  #endif
  gl_Position = cp;
}`;
const FRAG = `
uniform sampler2D map; uniform vec3 uTint,uFog,uGlow; uniform float uGhost,uAlpha,uFogK;
varying vec2 vUv; varying vec3 vL; varying float vF; varying float vAff;
float bayer(vec2 p){ vec2 a=mod(floor(p),4.); vec2 b=mod(a,2.); vec2 c=floor(a*.5);
  return (4.*(b.x*2.+b.y*3.-4.*b.x*b.y) + (c.x*2.+c.y*3.-4.*c.x*c.y))/16.+.031; }
void main(){
  vec4 t = texture2D(map, vUv/vAff);
  #ifdef MESH
    if(t.a<=bayer(gl_FragCoord.xy)) discard; t.rgb/=max(t.a,.05); t.a=1.; // far wire thins to a screen-door instead of closing up
  #elif defined(CUT)
    if(t.a<.5) discard;
  #endif
  if(uGhost<1. && bayer(gl_FragCoord.xy)>uGhost) discard;
  vec3 c = t.rgb*uTint*vL + uGlow*t.rgb;
  c = mix(c,uFog,vF*uFogK);
  gl_FragColor = vec4(c, t.a*uAlpha);
}`;

const white = (() => { const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.needsUpdate = t.keep = true; return t; })();

export function mat(env, o = {}) {
  const defines = {};
  if (o.unlit) defines.UNLIT = 1;
  if (o.cut) defines.CUT = 1;
  if (o.mesh) defines.MESH = 1;
  if (o.affine) defines.AFFINE = 1;
  const m = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, defines, vertexColors: o.vc !== false,
    side: o.double ? THREE.DoubleSide : THREE.FrontSide, transparent: !!o.alpha,
    depthWrite: o.depthWrite ?? !o.alpha, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { ...shared, ...env.u, map: { value: o.map || white }, uTint: { value: c3(o.tint ?? 0xffffff) }, uGlow: { value: c3(o.glow ?? 0) },
      uGhost: { value: 1 }, uAlpha: { value: o.opacity ?? 1 }, uFogK: { value: o.fog ?? 1 }, uUvT: { value: new THREE.Vector4(1, 1, 0, 0) } },
  });
  if (o.offset) { m.polygonOffset = true; m.polygonOffsetFactor = -o.offset; m.polygonOffsetUnits = -o.offset * 2; }
  return m;
}

// ---- final pass -------------------------------------------------------------------------------------------------
const POST = `
uniform sampler2D tex; uniform vec2 uRes; uniform float uTime,uFade,uVhs,uGrain,uSat,uSplit,uWarp,uVig,uLevels,uFlash; uniform vec3 uShadow,uHigh,uFadeC;
varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float bayer(vec2 p){ vec2 a=mod(floor(p),4.); vec2 b=mod(a,2.); vec2 c=floor(a*.5);
  return (4.*(b.x*2.+b.y*3.-4.*b.x*b.y) + (c.x*2.+c.y*3.-4.*c.x*c.y))/16.-.47; }
void main(){
  vec2 px = floor(vUv*uRes); vec2 uv=(px+.5)/uRes; float t=uTime;
  if(uWarp>0.) uv.x += sin(uv.y*9.+t*.7)*.004*uWarp + sin(uv.y*31.-t*1.3)*.0015*uWarp;
  if(uVhs>0.){
    float line=h(vec2(px.y,floor(t*24.)));
    uv.x += (line-.5)*.004*uVhs + sin(uv.y*3.+t)*.0015*uVhs;
    float band=fract(uv.y*1.1+t*.11); float tr=smoothstep(.93,1.,band);
    uv.x += tr*(h(vec2(px.y,floor(t*30.)))-.5)*.09*uVhs;
    float foot=smoothstep(.035,.0,uv.y); uv.x += foot*(.06+.05*sin(t*7.))*uVhs;
  }
  vec3 c = texture2D(tex,uv).rgb;
  float sp=(uVhs*1.6+uSplit)/uRes.x;
  if(sp>0.){ c.r=texture2D(tex,uv+vec2(sp,0.)).r; c.b=texture2D(tex,uv-vec2(sp*1.4,0.)).b; }
  // Desaturate everything except optic yellow and blood.
  float l=dot(c,vec3(.3,.59,.11));
  float yel=smoothstep(.12,.42,min(c.r,c.g)-c.b)*smoothstep(.5,.75,c.g);
  float red=smoothstep(.09,.26,c.r-max(c.g,c.b)*1.35);
  c=mix(vec3(l),c,mix(mix(uSat,1.15,yel),1.3,red));
  c = c + uShadow*(1.-l)*(1.-l) + (uHigh-1.)*c*l*(1.-yel);
  vec2 q=vUv-.5; c*=1.-dot(q,q)*uVig;
  float g=h(px+fract(t*13.)*91.)-.5; c+=g*uGrain*(1.2-l);
  if(uVhs>0.){ float band=fract(uv.y*1.1+t*.11); float tr=smoothstep(.94,1.,band);
    c+=step(.82,h(vec2(floor(px.x/5.),px.y+floor(t*30.))))*tr*.5*uVhs; c*=1.-.08*uVhs*mod(px.y,2.); c=mix(c,c*vec3(1.03,.98,1.06)+.02,uVhs); }
  c += uFlash;
  c = mix(uFadeC,c,uFade);
  c = floor(c*uLevels+.5+bayer(px))/uLevels;
  gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;

export class Screen {
  // size: how big to draw it, as [width, height]. The whole window, unless it is only part of a page
  constructor(canvas, { size = null, lines = 360 } = {}) {
    this.size = size; this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.autoClear = true;
    this.lines = lines;
    this.rt = new THREE.WebGLRenderTarget(16, 16, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.u = {
      tex: { value: this.rt.texture }, uRes: { value: new THREE.Vector2() }, uTime: shared.uTime, uFade: { value: 0 }, uVhs: { value: 0 },
      uGrain: { value: 0.05 }, uSat: { value: 0.85 }, uSplit: { value: 0 }, uWarp: { value: 0 }, uVig: { value: 0.7 }, uLevels: { value: 28 }, uFlash: { value: 0 },
      uShadow: { value: new THREE.Vector3(0.0, 0.0, 0.0) }, uHigh: { value: new THREE.Vector3(1, 1, 1) }, uFadeC: { value: new THREE.Vector3(0, 0, 0) },
    };
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: POST, uniforms: this.u, depthTest: false, depthWrite: false }));
    this.quad.frustumCulled = false;
    this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.Camera();
    this.resize(); addEventListener('resize', () => this.resize());
  }
  resize() {
    const [w, h] = this.size ? this.size() : [innerWidth, innerHeight], dpr = Math.min(devicePixelRatio || 1, 2);
    this.r.setPixelRatio(1); this.r.setSize(Math.round(w * dpr), Math.round(h * dpr), false);
    this.aspect = w / h;
    const lh = this.lines, lw = Math.max(16, Math.round(lh * this.aspect));
    this.rt.setSize(lw, lh); this.u.uRes.value.set(lw, lh); shared.uRes.value.set(lw, lh);
    if (!this.size) document.documentElement.style.setProperty('--u', Math.max(1.4, Math.min(w / 480, h / 300)) + 'px');
  }
  // grade: { sat, shadow:[r,g,b], high:[r,g,b], grain, vig, vhs, warp, split, levels }
  grade(g = {}) {
    const u = this.u;
    u.uSat.value = g.sat ?? 0.85; u.uGrain.value = g.grain ?? 0.05; u.uVig.value = g.vig ?? 0.7; u.uVhs.value = g.vhs ?? 0;
    u.uWarp.value = g.warp ?? 0; u.uSplit.value = g.split ?? 0; u.uLevels.value = g.levels ?? 28;
    u.uShadow.value.set(...(g.shadow || [0, 0, 0])); u.uHigh.value.set(...(g.high || [1, 1, 1]));
    shared.uJit.value = g.jitter ?? 1;
  }
  render(scene, cam, time) {
    shared.uTime.value = time;
    const zoom = !this.size && this.aspect < 1.3 ? Math.max(cam.fov > 60 ? 0.75 : 0.45, this.aspect / 1.3) : 1; // tall screens still get the whole width of the court
    if (cam.aspect !== this.aspect || cam.zoom !== zoom) { cam.aspect = this.aspect; cam.zoom = zoom; cam.updateProjectionMatrix(); }
    this.r.setRenderTarget(this.rt); this.r.render(scene, cam);
    this.r.setRenderTarget(null); this.r.render(this.qs, this.qc);
  }
}

export function dispose(root) {
  root.traverse(o => {
    o.geometry?.dispose();
    for (const m of [].concat(o.material || [])) { const t = m.uniforms?.map?.value; if (t && !t.keep) t.dispose(); m.dispose(); }
    if (o.dispose && o.isInstancedMesh) o.dispose();
  });
}
