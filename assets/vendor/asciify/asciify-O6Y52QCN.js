import{C as Me,D as Fe,e as oe,f as Te,g as Se,q as Re,s as Ee,t as Ae,y as ze,z as X}from"./asciify-3ZZSHXJT.js";var De=X;var $=" .\xB7:-=+*#%@",Ve={style:"topographic",finish:"ascii",palette:"wrapped-acid",charset:$,cellSize:10,speed:1,bpm:116,audio:null,reactivity:.65,interactive:!0,clear:!1,lazy:!0},F=a=>Math.min(1,Math.max(0,a));function We(a,l){let t=a.trim(),u=/^#([0-9a-f]{6})$/i.exec(t);if(u){let i=parseInt(u[1],16);return[(i>>16&255)/255,(i>>8&255)/255,(255&i)/255]}let d=/^#([0-9a-f]{3})$/i.exec(t);if(d){let i=d[1];return[parseInt(i[0]+i[0],16)/255,parseInt(i[1]+i[1],16)/255,parseInt(i[2]+i[2],16)/255]}let r=/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(t);return r?[Number(r[1])/255,Number(r[2])/255,Number(r[3])/255]:l}var Oe={topographic:0,ribbon:1,zine:2,arcs:3,thermal:4,prism:5},He={ascii:0,bayer:1,halftone:2,hybrid:3,gradient:4,grain:5,plain:6,mercury:7,prism:8,foil:9,silk:10};function ke(a,l={}){let t={current:{...Ve,...l}},u=!1,d=!1,r=!0,i=0,I=0,N=0,x=.5,D=.5,A=0,Y=0,ee=.5,te=.5,L=-1,se=0,pe=0,me=0,ue=!1,y=null,b=null,q=!1,z=null,de=null,v=null,o=null,V=null,W=null,B=null,fe=11,he=!1,ve="",f={},ne=null,ae=null,K=()=>!!(t.current.reducedMotion??Re()),ge=n=>{if(!o||!B)return;let e=oe(n)??$;if(ve===e)return;let h=(function(s){let C=oe(s)??$,p=Array.from(C.length>=2?C:$),M=p.some(Te),S=64,w=document.createElement("canvas");w.width=S*p.length,w.height=S;let m=w.getContext("2d");if(m){m.clearRect(0,0,w.width,w.height),m.fillStyle="#ffffff",m.textAlign="center",m.textBaseline="middle",m.font=M?`600 ${Math.round(46.08)}px ${Se}`:`600 ${Math.round(47.36)}px "Geist Mono", "JetBrains Mono", "Apple Symbols", ui-monospace, SFMono-Regular, Menlo, monospace`;for(let R=0;R<p.length;R++)m.fillText(p[R],R*S+32,33.28)}return{canvas:w,count:p.length,wide:M}})(e);ve=e,fe=h.count,he=h.wide,o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,B),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,h.canvas)},xe=n=>{if(n===de||(de=n,q&&b&&(b.close().catch(()=>{}),b=null,q=!1),y=null,z=null,!n||typeof window>"u"))return;if("getByteFrequencyData"in n&&typeof n.getByteFrequencyData=="function")return y=n,void(z=new Uint8Array(new ArrayBuffer(y.frequencyBinCount)));if(typeof HTMLMediaElement<"u"&&n instanceof HTMLMediaElement){let h=Fe(n,256);return void(h&&(b=h.ctx,q=!1,y=h.analyser,z=new Uint8Array(new ArrayBuffer(y.frequencyBinCount))))}let e=window.AudioContext??window.webkitAudioContext;if(e)try{b=new e,q=!0,y=b.createAnalyser(),y.fftSize=256,y.smoothingTimeConstant=.78,typeof MediaStream<"u"&&n instanceof MediaStream&&b.createMediaStreamSource(n).connect(y),z=new Uint8Array(new ArrayBuffer(y.frequencyBinCount))}catch{y=null}},ye=()=>{if(!v)return;let n=a.getBoundingClientRect(),e=Math.min(2,typeof window<"u"&&window.devicePixelRatio||1),h=Math.max(2,Math.round(n.width*e)),s=Math.max(2,Math.round(n.height*e));v.width===h&&v.height===s||(v.width=h,v.height=s)},O=n=>{if(!o||!V||!W||!v||!B||o.isContextLost())return;let e=t.current;ge(e.charset);let h=Math.min(2,typeof window<"u"&&window.devicePixelRatio||1),s=F(e.reactivity),C=0,p=0,M=0;if(y&&z){y.getByteFrequencyData(z);let c=z.length,P=0,g=0,H=0,T=Math.max(1,Math.floor(.12*c)),G=Math.max(T+1,Math.floor(.45*c));for(let E=0;E<T;E++)P+=z[E];for(let E=T;E<G;E++)g+=z[E];for(let E=G;E<c;E++)H+=z[E];C=P/(255*T)*s,p=g/(255*(G-T))*s,M=H/(255*Math.max(1,c-G))*s}else if(ue)C=F(se)*s,p=F(pe)*s,M=F(me)*s;else if(e.bpm>0&&!K()){let c=I*(e.bpm/60)%1;C=.85*Math.exp(6.8*-c)*s,p=.55*(.5+.5*Math.sin(I*(e.bpm/60)*Math.PI))*s,M=.5*Math.exp(-2*c%1*9)*s}Y+=(A-Y)*Math.min(1,8*n),L>=0&&(L+=n,L>2.3&&(L=-1));let S=(function(c,P){let g=Array.isArray(c)&&c.length>=2?c.map(T=>Ee(T,P)??T):[...De[c]??De["wrapped-acid"]],H=[];for(let T=0;T<5;T++){let G=Math.round(T/4*(g.length-1));H.push(We(g[G]??"#1ed760",[.12,.84,.38]))}return H})(e.palette,a),w=(()=>{let c=t.current.clear;if(!c)return[.5,.5,0,0];if(c===!0)return[.5,.5,.34,.24];let P=a.getBoundingClientRect(),g=c.getBoundingClientRect();return P.width<1||P.height<1||g.width<1||g.height<1?[.5,.5,0,0]:[(g.left+.5*g.width-P.left)/P.width,(g.top+.5*g.height-P.top)/P.height,.5*g.width/P.width,.5*g.height/P.height]})();var m,R,k;o.viewport(0,0,v.width,v.height),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT),o.useProgram(V),o.bindVertexArray(W),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,B),o.uniform1i(f.uAtlas,0),o.uniform2f(f.uRes,v.width,v.height),o.uniform1f(f.uDpr,h),o.uniform1f(f.uTime,I),o.uniform1i(f.uStyle,Oe[e.style]??0),o.uniform1i(f.uFinish,He[e.finish]??0),o.uniform1f(f.uCellPx,(m=e.cellSize,R=6,k=28,Math.min(k,Math.max(R,m))*h)),o.uniform1f(f.uGlyphCount,fe),o.uniform1f(f.uWide,he?1:0),o.uniform1f(f.uBass,C),o.uniform1f(f.uMid,p),o.uniform1f(f.uTreble,M),o.uniform2f(f.uPointer,x,D),o.uniform1f(f.uPointerOn,e.interactive?Y:0),o.uniform3f(f.uPulse,ee,te,L),o.uniform4f(f.uClear,w[0],w[1],w[2],w[3]);let Z=new Float32Array(15);for(let c=0;c<5;c++)Z[3*c]=S[c][0],Z[3*c+1]=S[c][1],Z[3*c+2]=S[c][2];o.uniform3fv(f.uPal,Z),o.drawArrays(o.TRIANGLES,0,3)},be=n=>{if(u||d||!r)return void(i=0);let e=N?Math.min(.05,Math.max(.001,(n-N)/1e3)):.016;N=n,K()||(I+=e*Math.max(0,t.current.speed)),O(e),i=!K()&&(t.current.speed>0||L>=0||Y>.01)?requestAnimationFrame(be):0},U=()=>{!u&&!d&&r&&o&&(K()?O(0):i||typeof requestAnimationFrame!="function"||(N=0,i=requestAnimationFrame(be)))},Ce=n=>{if(!t.current.interactive)return;let e=a.getBoundingClientRect();e.width<1||e.height<1||(n.clientX<e.left||n.clientX>e.right||n.clientY<e.top||n.clientY>e.bottom?A=0:(x=F((n.clientX-e.left)/e.width),D=F((n.clientY-e.top)/e.height),A=1,U()))},we=()=>{A=0},Pe=n=>{if(!t.current.interactive)return;let e=a.getBoundingClientRect();e.width<1||e.height<1||n.clientX<e.left||n.clientX>e.right||n.clientY<e.top||n.clientY>e.bottom||(ee=F((n.clientX-e.left)/e.width),te=F((n.clientY-e.top)/e.height),L=0,b&&b.state==="suspended"&&b.resume().catch(()=>{}),U())};typeof document<"u"&&(()=>{if(typeof document>"u")return!1;let n=document.createElement("canvas");n.dataset.asciiWrapped="",n.setAttribute("aria-hidden","true"),n.style.position="absolute",n.style.inset="0",n.style.width="100%",n.style.height="100%",n.style.pointerEvents="none",n.style.zIndex="0",n.style.borderRadius="inherit";let e=n.getContext("webgl2",{alpha:!0,premultipliedAlpha:!1,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!1});if(!e)return!1;let h=(m,R)=>{let k=e.createShader(m);return k?(e.shaderSource(k,R),e.compileShader(k),e.getShaderParameter(k,e.COMPILE_STATUS)?k:(e.deleteShader(k),null)):null},s=h(e.VERTEX_SHADER,`#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`),C=h(e.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;
out vec4 outColor;

uniform sampler2D uAtlas;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform int uStyle;         // 0 = topographic, 1 = ribbon, 2 = zine, 3 = arcs, 4 = thermal, 5 = prism
uniform int uFinish;        // 0 = ascii, 1 = bayer, 2 = halftone, 3 = hybrid, 4 = gradient, 5 = grain, 6 = plain
uniform float uCellPx;
uniform float uGlyphCount;
uniform float uWide;        // 1.0 for CJK / full-width square characters, 0.0 for monospace ASCII
uniform float uBass;        // 0..1
uniform float uMid;         // 0..1
uniform float uTreble;      // 0..1
uniform vec2 uPointer;      // normalized 0..1 top-left
uniform float uPointerOn;   // 0..1 smooth presence
uniform vec3 uPulse;        // xy = normalized origin, z = age in seconds (< 0 inactive)
uniform vec4 uClear;        // xy = center, zw = half-size (w <= 0 inactive)
uniform vec3 uPal[5];

// Cryptographic-grade PCG3D integer hash: zero periodicity, zero scanlines, zero diagonal weave at any resolution.
uint pcg(uint v) {
  uint state = v * 747796405u + 2891336453u;
  uint word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
  return (word >> 22u) ^ word;
}

float randU(uvec2 p, uint seed) {
  uint h = pcg(p.x ^ pcg(p.y ^ pcg(seed)));
  return float(h) * (1.0 / 4294967295.0);
}

// Tactile 35mm / risograph film grain: 2-tap triangular Gaussian distribution at native Retina pixels,
// blended with a soft micro-clump paper tooth and subtle chromatic dye split, strongest in midtones with lush velvet blacks.
vec3 wrappedFilmGrain(vec3 col, vec2 fragCoord, float timeSec, float strength) {
  uvec2 px = uvec2(fragCoord);
  uvec2 cl = px >> 1u;
  uint frame = uint(floor(timeSec * 12.0)) + 13u;
  float g1 = (randU(px, frame) + randU(px, frame + 1013u)) - 1.0;
  float g2 = (randU(cl, frame + 2027u) + randU(cl, frame + 3041u)) - 1.0;
  float chromaR = (randU(px, frame + 4057u) - 0.5) * 0.42;
  float chromaB = (randU(px, frame + 5077u) - 0.5) * 0.42;
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  // Emulsion response: quiet in deep shadow ink so blacks stay rich, tactile across color gradients & midtones.
  float response = 0.24 + 0.96 * pow(clamp(4.0 * lum * (1.0 - lum), 0.0, 1.0), 0.65);
  float mono = g1 * 0.78 + g2 * 0.26;
  vec3 grain = vec3(mono + chromaR * 0.34, mono, mono + chromaB * 0.34) * (strength * response);
  // Soft-light / additive hybrid keeps saturated neon stops electric instead of chalky grey.
  vec3 soft = mix(col + grain, col * (1.0 + grain * 1.45), 0.38);
  return clamp(soft, 0.0, 1.0);
}

// 24fps monochrome silver-halide film grain for false-color thermal camera scenes \u2014
// reads crisply across both matte darkroom charcoal and glowing false-color bands at 1x and Retina DPR.
vec3 thermalFilmGrain(vec3 col, vec2 fragCoord, float dpr, float timeSec, float strength) {
  uvec2 px = uvec2(fragCoord);
  uvec2 cssPx = uvec2(fragCoord / max(1.0, dpr));
  uint frame = uint(floor(timeSec * 24.0)) + 29u;
  float fine = (randU(px, frame) + randU(px, frame + 1013u)) - 1.0;
  float tooth = (randU(cssPx, frame + 2027u) + randU(cssPx, frame + 3041u)) - 1.0;
  float mono = fine * 0.58 + tooth * 0.42;
  return clamp(col + vec3(mono * strength), 0.0, 1.0);
}

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.54;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = rot * p * 2.02 + vec2(13.7, 27.3);
    a *= 0.5;
  }
  return v;
}

float bayer8(ivec2 p) {
  int x = p.x & 7;
  int y = p.y & 7;
  int v = 0;
  for (int i = 0; i < 3; i++) {
    int xb = (x >> i) & 1;
    int yb = (y >> i) & 1;
    v = (v << 2) | (((xb ^ yb) << 1) | yb);
  }
  return (float(v) + 0.5) / 64.0;
}

float ign(vec2 px) {
  return fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715))));
}

vec3 samplePalette(float t) {
  float x = clamp(t, 0.0, 1.0) * 4.0;
  int i = int(floor(x));
  float f = fract(x);
  if (i <= 0) return mix(uPal[0], uPal[1], f);
  if (i == 1) return mix(uPal[1], uPal[2], f);
  if (i == 2) return mix(uPal[2], uPal[3], f);
  if (i == 3) return mix(uPal[3], uPal[4], f);
  return uPal[4];
}

vec3 samplePaletteQuantized(float t, float threshold) {
  float x = clamp(t, 0.0, 1.0) * 4.0;
  int i = int(floor(x));
  float f = fract(x);
  int pick = f > threshold ? min(4, i + 1) : clamp(i, 0, 4);
  if (pick == 0) return uPal[0];
  if (pick == 1) return uPal[1];
  if (pick == 2) return uPal[2];
  if (pick == 3) return uPal[3];
  return uPal[4];
}

float sampleGlyph(float idx, vec2 cellUv) {
  float g = clamp(floor(idx + 0.5), 0.0, max(1.0, uGlyphCount - 1.0));
  vec2 atlasUv = vec2((g + clamp(cellUv.x, 0.03, 0.97)) / max(1.0, uGlyphCount), clamp(cellUv.y, 0.03, 0.97));
  return texture(uAtlas, atlasUv).a;
}

// One half of the mirrored diagonal thermal ribbon field (sweeping upward left-to-right across top-left & bottom-right corners).
float thermalRibbonHalf(vec2 q, float t, float bass) {
  float mask = smoothstep(0.09, 0.24, q.y);
  if (mask <= 0.001) return 0.0;
  float w1 = 0.072 * sin(q.x * 3.5 - t * 1.05) + 0.042 * cos(q.x * 6.0 + t * 0.78);
  float w2 = (vnoise(vec2(q.x * 2.2 - t * 0.36, q.y * 2.1 + 1.7)) - 0.5) * 0.088;
  float flow = w1 + w2;
  float y1 = 0.27 + flow;
  float y2 = 0.44 + flow * 0.84 + 0.038 * sin(q.x * 4.8 + t * 1.25);
  float hot1 = 0.72 + 0.38 * (0.5 + 0.5 * sin(q.x * 3.4 - t * 1.35 + 0.4));
  float hot2 = 0.66 + 0.42 * (0.5 + 0.5 * cos(q.x * 4.1 + t * 0.95));
  float r1 = exp(-pow((q.y - y1) / (0.056 + bass * 0.012), 2.0)) * hot1;
  float r2 = exp(-pow((q.y - y2) / (0.068 + bass * 0.014), 2.0)) * hot2;
  return clamp((r1 + r2 * 0.94) * mask, 0.0, 1.0);
}

// Evaluates (elevation/colorIndex 0..1, contourLineMask 0..1, shockHighlight 0..1)
vec3 evalWrappedField(vec2 uv) {
  float aspect = uRes.x / max(1.0, uRes.y);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float t = uTime * 0.28;

  // Interactive pointer lens swell + C-infinity smooth decelerating liquid-silk press bloom (zero pinch, zero harsh ring)
  vec2 ptr = (uPointer - 0.5) * vec2(aspect, 1.0);
  vec2 ptrDelta = p - ptr;
  float ptrDist = length(ptrDelta);
  float ptrWave = uPointerOn * exp(-ptrDist * ptrDist * 4.2) * (0.16 + 0.05 * sin(ptrDist * 8.0 - uTime * 2.8));
  p -= ptrDelta * (uPointerOn * exp(-ptrDist * ptrDist * 5.0) * 0.14);

  float shock = 0.0;
  if (uPulse.z >= 0.0 && uPulse.z < 2.6) {
    vec2 po = (uPulse.xy - 0.5) * vec2(aspect, 1.0);
    vec2 delta = p - po;
    float d = length(delta);
    float radius = 0.78 * (1.0 - exp(-uPulse.z * 2.0));
    float warp = (vnoise(p * 3.2 + vec2(t * 0.9, -t * 0.7)) - 0.5) * 0.16;
    float wave = exp(-pow((d + warp - radius) * 3.8, 2.0)) * exp(-uPulse.z * 1.45) * smoothstep(0.0, 0.07, uPulse.z);
    float bloom = exp(-d * d * 5.5) * exp(-uPulse.z * 1.9) * smoothstep(0.0, 0.05, uPulse.z);
    // Smooth vector field (vanishes cleanly at d=0 \u2014 zero center pinch or dot artifact)
    p -= delta * (wave * 0.22) + vec2(-delta.y, delta.x) * (bloom * 0.52 + wave * 0.18);
    shock = clamp(wave * 0.22 + bloom * 0.18, 0.0, 0.30);
  }

  float bassWarp = 1.0 + uBass * 0.42;
  float midShift = uMid * 0.26;

  if (uStyle == 0) {
    // Style 0: Flowing seismic topographic contour landscape
    vec2 q = vec2(
      fbm(p * 1.55 + vec2(t * 0.7, -t * 0.45)),
      fbm(p * 1.55 + vec2(-t * 0.55 + 4.1, t * 0.65 + 1.9))
    );
    vec2 r = vec2(
      fbm(p * 1.9 + 1.45 * q * bassWarp + vec2(1.7, 9.2) + t * 0.35),
      fbm(p * 1.9 + 1.45 * q * bassWarp + vec2(8.3, 2.8) - t * 0.3)
    );
    float elev = fbm(p * 1.75 + 1.25 * r) + ptrWave * 0.35 + shock * 0.32;
    elev = clamp(elev * 1.24 - 0.12 + midShift * 0.25, 0.0, 1.0);

    // Concentric topographic isolines + heavier every-5th index contour
    float freq = 13.5 + uBass * 2.2;
    float bands = elev * freq;
    float f = abs(fract(bands - 0.5) - 0.5) * 2.0;
    float majorF = abs(fract(bands * 0.2 - 0.5) - 0.5) * 2.0;
    float minorLine = 1.0 - smoothstep(0.08, 0.24, f);
    float majorLine = 1.0 - smoothstep(0.025, 0.09, majorF);
    float contour = clamp(minorLine * 0.72 + majorLine * 0.95 + shock * 0.22, 0.0, 1.0);
    return vec3(elev, contour, clamp(majorLine * 0.58 + shock * 0.45 + uTreble * 0.22 * minorLine, 0.0, 1.0));
  }

  if (uStyle == 1) {
    // Style 1: Nested domain-warped liquid hyperloop ribbons
    vec2 q = vec2(
      fbm(p * 1.35 + vec2(t * 0.85, t * 0.35)),
      fbm(p * 1.35 + vec2(-t * 0.4 + 5.2, t * 0.75 + 1.3))
    );
    vec2 r = vec2(
      fbm(p * 1.65 + 2.35 * q * bassWarp + vec2(t * 0.5, -t * 0.4)),
      fbm(p * 1.65 + 2.35 * q * bassWarp + vec2(-t * 0.45 + 3.1, t * 0.55 + 7.4))
    );
    float fold = sin((p.x * 2.4 + p.y * 1.7) + dot(r, vec2(4.2, -3.6)) * bassWarp + t * 1.5);
    float ribbonVal = clamp(0.5 + 0.46 * fold + (q.x - 0.5) * 0.35 + ptrWave * 0.36 + shock * 0.28, 0.0, 1.0);
    float ridge = pow(max(0.0, 1.0 - abs(fold)), 4.5);
    return vec3(ribbonVal, clamp(ridge + shock * 0.25, 0.0, 1.0), clamp(ridge * 0.78 + shock * 0.42 + uTreble * 0.2, 0.0, 1.0));
  }

  if (uStyle == 2) {
    // Style 2: Sculptural domain-warped optical interference silk curtains (zero harsh blobs)
    vec2 zw = vec2(
      fbm(p * 1.25 + vec2(t * 0.55, -t * 0.42)),
      fbm(p * 1.25 + vec2(-t * 0.38 + 3.7, t * 0.52 + 2.1))
    );
    vec2 zp = p + (zw - 0.5) * 0.44 * bassWarp;
    vec2 c1 = vec2(sin(t * 1.15) * 0.44, cos(t * 0.92) * 0.30);
    vec2 c2 = vec2(cos(t * 0.82 + 2.1) * 0.46, sin(t * 1.08 + 1.4) * 0.34);
    float d1 = length(zp - c1);
    float d2 = length(zp - c2);
    float h1 = 0.5 + 0.5 * cos(d1 * (8.5 + uBass * 2.6) - uTime * 1.45);
    float h2 = 0.5 + 0.5 * cos(d2 * (7.2 + uMid * 2.2) + uTime * 1.15);
    float curtain = mix(h1 * h2 * 1.35, 0.5 + 0.5 * sin((d1 - d2) * 9.0 + zw.x * 3.8 - uTime * 0.9), 0.48);
    float aura = smoothstep(0.95, 0.12, d1) * 0.42 + smoothstep(0.92, 0.14, d2) * 0.38;
    float val = clamp(mix(aura, curtain, 0.64) + ptrWave * 0.32 + shock * 0.26, 0.0, 1.0);
    float edge = pow(clamp(abs(h1 - h2), 0.0, 1.0), 2.4) * 0.75 + shock * 0.25;
    return vec3(val, clamp(edge, 0.0, 1.0), clamp(edge * 0.65 + shock * 0.38 + uTreble * 0.24, 0.0, 1.0));
  }

  // Interactive thermal camera heat brush + click thermal bloom
  float ptrHeat = uPointerOn * exp(-ptrDist * ptrDist * 8.2) * (0.58 + 0.18 * sin(ptrDist * 13.0 - uTime * 2.8));

  if (uStyle == 3) {
    // Style 3: Thermal Arcs \u2014 mirrored false-color heat ripples framing the center from top & bottom edges
    float sy = abs(p.y);
    float de = max(0.0, 0.5 - sy);
    float sway = (vnoise(vec2(p.x * 3.4, sy * 3.8 - uTime * 0.36)) - 0.5) * 0.028;
    // Center-facing lens curvature (frames the calm charcoal headline band cleanly from top & bottom)
    float r = length(vec2(p.x * 0.72, sy + 0.06));
    float halfW = 0.085 + max(0.0, 0.36 - de) * 0.54;
    float horiz = exp(-pow(p.x / halfW, 2.0));
    float vert = exp(-pow(de / 0.25, 1.42)) * smoothstep(0.37, 0.015, de);
    float wave = pow(0.5 + 0.5 * cos(r * 86.0 + uTime * 1.85 + sway * 18.0 - uBass * 1.7), 1.32);
    float rawHeat = horiz * vert * (0.04 + 1.24 * wave) * (1.0 + uBass * 0.24);
    float heat = clamp(pow(max(0.0, rawHeat), 0.86) * 0.96 + ptrHeat + shock * 0.92, 0.0, 1.0);
    float ridge = smoothstep(0.20, 0.80, heat);
    return vec3(heat, ridge, clamp(smoothstep(0.68, 0.96, heat) * 0.6 + shock * 0.4 + uTreble * 0.18 * ridge, 0.0, 1.0));
  }

  if (uStyle == 4) {
    // Style 4: Thermal Ribbons \u2014 mirrored diagonal false-color heat streams sweeping opposite corners with calm center
    vec2 rp = mat2(0.898, 0.438, -0.438, 0.898) * p;
    float hA = thermalRibbonHalf(rp, uTime * 0.55, uBass);
    float hB = thermalRibbonHalf(-rp + vec2(0.10, 0.0), uTime * 0.55 + 1.35, uBass);
    float heat = clamp(max(hA, hB) * (1.0 + uBass * 0.20) + ptrHeat + shock * 0.92, 0.0, 1.0);
    float ridge = smoothstep(0.20, 0.80, heat);
    return vec3(heat, ridge, clamp(smoothstep(0.68, 0.96, heat) * 0.62 + shock * 0.4 + uTreble * 0.18 * ridge, 0.0, 1.0));
  }

  // Style 5: Thermal Prism \u2014 broad curved spectrum crescents floating over quiet matte charcoal
  vec2 tp = mat2(0.966, 0.259, -0.259, 0.966) * p;
  vec2 c1 = vec2(-0.08 + sin(t * 0.62) * 0.055, -0.28 + cos(t * 0.46) * 0.024);
  vec2 c2 = vec2(0.36 + cos(t * 0.54) * 0.055, 0.37 + sin(t * 0.52) * 0.024);
  float dy1 = (tp.y - c1.y) + 0.42 * pow(tp.x - c1.x, 2.0);
  float d1sq = pow((tp.x - c1.x) / 0.44, 2.0) + pow(dy1 / 0.21, 2.0);
  float env1 = exp(-d1sq * 1.75) * smoothstep(1.85, 0.42, d1sq);
  float h1 = env1 * (0.08 + 1.10 * pow(0.5 + 0.5 * cos(dy1 * 48.0 - uTime * 1.25 + uBass * 1.4), 1.32));
  float dy2 = (tp.y - c2.y) + 0.42 * pow(tp.x - c2.x, 2.0);
  float d2sq = pow((tp.x - c2.x) / 0.44, 2.0) + pow(dy2 / 0.21, 2.0);
  float env2 = exp(-d2sq * 1.75) * smoothstep(1.85, 0.42, d2sq);
  float h2 = env2 * (0.08 + 1.10 * pow(0.5 + 0.5 * cos(dy2 * 48.0 + uTime * 1.1 + uMid * 1.2), 1.32));
  float heat = clamp(max(h1, h2) * (1.0 + uBass * 0.22) + ptrHeat + shock * 0.92, 0.0, 1.0);
  float ridge = smoothstep(0.20, 0.80, heat);
  return vec3(heat, ridge, clamp(smoothstep(0.68, 0.96, heat) * 0.62 + shock * 0.4 + uTreble * 0.18 * ridge, 0.0, 1.0));
}

void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);

  // Optional subtle elliptical calm (NEVER a muddy rectangular hole over the shader!)
  float calm = 1.0;
  if (uClear.w > 0.001) {
    vec2 ed = (uv - uClear.xy) / max(vec2(0.08), uClear.zw * 2.1);
    calm = mix(0.74, 1.0, smoothstep(0.0, 1.35, length(ed)));
  }

  vec3 ground = uPal[0];
  float groundLuma = dot(ground, vec3(0.2126, 0.7152, 0.0722));
  float isLight = step(0.5, groundLuma);

  if (uFinish == 0) {
    // 0: FULL-COLOR / EDITORIAL HiDPI CHARACTER FIELD (ASCII, Kanji, Katakana, Braille, Blocks, Geometric...)
    vec2 cellDim = uWide > 0.5
      ? vec2(max(9.0, uCellPx * 1.08), max(9.0, uCellPx * 1.08))
      : vec2(max(6.0, uCellPx * 0.66), max(9.0, uCellPx * 1.12));
    vec2 fragTop = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
    vec2 cellId = floor(fragTop / cellDim);
    vec2 cellUv = fract(fragTop / cellDim);
    vec2 cellUvNorm = clamp(((cellId + 0.5) * cellDim) / uRes, 0.001, 0.999);

    vec3 f = evalWrappedField(cellUvNorm);
    float val = f.x;
    float contour = f.y * calm;
    float accent = f.z * calm;
    bool thermalAscii = uStyle >= 3;

    float colorT = thermalAscii
      ? clamp(val * 1.10 + 0.08, 0.14, 1.0)
      : clamp(val * 0.82 + contour * 0.32 + accent * 0.2, 0.06, 1.0);
    vec3 glyphCol = mix(samplePalette(colorT), uPal[4], accent * 0.32);
    vec3 subCol = thermalAscii
      ? thermalFilmGrain(ground, gl_FragCoord.xy, uDpr, uTime, 0.044)
      : mix(ground, samplePalette(clamp(val * 0.55, 0.0, 1.0)), isLight > 0.5 ? 0.08 : 0.16);

    float density = thermalAscii
      ? clamp(val * 1.15, 0.0, 0.99)
      : clamp((uStyle == 0 ? (val * 0.54 + contour * 0.72) : (val * 0.78 + contour * 0.44)) * calm, 0.06, 0.99);
    float gIdx = density * (uGlyphCount - 1.0);
    float gAlpha = sampleGlyph(gIdx, cellUv);

    float chroma = (0.04 + uTreble * 0.08 + accent * 0.08) * (1.0 - isLight * 0.7);
    float gR = sampleGlyph(gIdx, cellUv + vec2(chroma, 0.0));
    float gB = sampleGlyph(gIdx, cellUv - vec2(chroma, 0.0));
    vec3 gMask = vec3(gR, gAlpha, gB);

    float vis = thermalAscii ? smoothstep(0.03, 0.14, val) : (0.72 + 0.28 * calm);
    vec3 col = mix(subCol, glyphCol, gMask * vis);
    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    return;
  }

  vec3 f = evalWrappedField(uv);
  float val = f.x;
  float contour = f.y * calm;
  float accent = f.z * calm;
  bool isThermal = uStyle >= 3;
  float tCol = isThermal ? clamp(val, 0.0, 1.0) : clamp(val * 0.88 + contour * 0.22 + accent * 0.12, 0.0, 1.0);

  if (uFinish == 1) {
    // 1: 64-LEVEL ORDERED BAYER 8x8 WRAPPED PRINT DITHER
    float pitch = max(1.5, uCellPx * 0.22);
    vec2 px = gl_FragCoord.xy / max(1.0, uDpr);
    float b = bayer8(ivec2(floor(px / pitch)));
    vec3 col = samplePaletteQuantized(isThermal ? tCol : tCol * mix(0.86, 1.0, calm), b);
    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    return;
  }

  if (uFinish == 2) {
    // 2: 45-DEGREE LITHOGRAPHIC HALFTONE DOT SCREEN
    float pitch = max(4.0, uCellPx * 0.62);
    vec2 px = gl_FragCoord.xy / max(1.0, uDpr);
    float c45 = 0.70710678;
    vec2 rot = mat2(c45, -c45, c45, c45) * px;
    vec2 local = fract(rot / pitch) - 0.5;
    float r = length(local);
    float rad = sqrt(clamp(isThermal ? tCol : tCol * mix(0.75, 1.0, calm), isThermal ? 0.0 : 0.02, 0.98)) * 0.54;
    float dotMask = smoothstep(rad + 0.06, rad - 0.06, r) * (isThermal ? smoothstep(0.03, 0.12, tCol) : 1.0);
    vec3 inkCol = samplePalette(clamp(tCol * 0.92 + 0.16, 0.18, 1.0));
    vec3 bgCol = isThermal ? ground : mix(ground, samplePalette(tCol * 0.45), 0.14);
    vec3 col = mix(bgCol, inkCol, dotMask);
    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    return;
  }

  if (uFinish >= 7) {
    // 7=Liquid Mercury Chrome, 8=Prismatic Crystal Glass, 9=24K Gold Foil, 10=Kinetic Silk
    vec2 cellDim = uWide > 0.5
      ? vec2(max(9.0, uCellPx * 1.08), max(9.0, uCellPx * 1.08))
      : vec2(max(6.0, uCellPx * 0.68), max(9.0, uCellPx * 1.12));
    vec2 fragTop = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
    vec2 cellId = floor(fragTop / cellDim);
    vec2 cellUv = fract(fragTop / cellDim);
    vec2 pCell = cellUv * 2.0 - 1.0;
    vec2 cellUvNorm = clamp(((cellId + 0.5) * cellDim) / uRes, 0.001, 0.999);
    vec3 cf = evalWrappedField(cellUvNorm);
    float cVal = clamp(cf.x * 0.9 + cf.y * 0.25, 0.0, 1.0);
    float gIdx = clamp(cVal, 0.04, 0.99) * (uGlyphCount - 1.0);
    float gMask = sampleGlyph(gIdx, cellUv);

    vec2 gVal = vec2(dFdx(val), dFdy(val)) * max(4.5, uCellPx * 1.1);
    vec3 Nmacro = normalize(vec3(-gVal.x, -gVal.y, 1.0));
    vec2 capBox = abs(pCell) - vec2(0.76, 0.80);
    float pillMask = 1.0 - smoothstep(-0.08, 0.06, length(max(capBox, 0.0)) + min(max(capBox.x, capBox.y), 0.0) - 0.14);
    float domeZ = sqrt(max(0.08, 1.0 - dot(pCell * 0.72, pCell * 0.72)));
    vec3 Ndome = normalize(vec3(pCell.x * 0.85, pCell.y * 0.85, domeZ));

    vec2 lightPos = uPointer.x >= 0.0 ? uPointer : vec2(0.5 + cos(uTime * 0.55) * 0.28, 0.36 + sin(uTime * 0.42) * 0.18);
    vec3 V = normalize(vec3((0.5 - uv.x) * 0.35, (0.5 - uv.y) * 0.35, 1.0));
    vec3 L1 = normalize(vec3((lightPos.x - uv.x) * 2.2, (lightPos.y - uv.y) * 2.2, 0.68));
    vec3 L2 = normalize(vec3(-0.72, -0.48, 0.50));
    float shaped = pow(clamp(tCol, 0.0, 1.0), 0.85);
    vec3 basePal = samplePalette(clamp(tCol, 0.0, 1.0));

    if (uFinish == 7) {
      float beadRad = mix(0.36, 0.96, smoothstep(0.04, 0.56, shaped));
      vec2 bp = pCell / max(0.25, beadRad);
      float beadM = 1.0 - smoothstep(0.86, 1.02, length(bp * vec2(1.0, 0.88)));
      float molten = clamp(max(beadM, smoothstep(0.20, 0.62, shaped) * 0.98), 0.0, 1.0);
      vec3 N = normalize(Nmacro * 0.85 + normalize(vec3(bp * 0.78 * beadM, 1.0)) * mix(0.65, 0.26, smoothstep(0.35, 0.85, shaped)));
      vec3 R = reflect(-V, N);
      float fres = pow(1.0 - max(0.02, dot(N, V)), 3.4);
      float strip1 = smoothstep(0.58, 0.94, R.y) * smoothstep(0.58, 0.08, abs(R.x - 0.16));
      float strip2 = smoothstep(0.50, 0.92, dot(normalize(R), normalize(vec3(-0.68, 0.44, 0.58))));
      float horz = exp(-abs(R.y + 0.06) * 12.0) * (0.45 + 0.55 * abs(R.x));
      vec3 chromeTint = mix(vec3(0.90, 0.93, 0.99), basePal, 0.22);
      vec3 env = (mix(vec3(0.04, 0.045, 0.058), vec3(0.20, 0.22, 0.26), clamp(R.y * 0.5 + 0.5, 0.0, 1.0)) + vec3(1.25) * strip1 * 0.95 + vec3(1.08, 1.05, 1.0) * strip2 * 0.85 + vec3(0.94, 0.97, 1.0) * horz * 0.42) * chromeTint;
      float spec1 = pow(max(0.0, dot(N, normalize(V + L1))), 42.0) * 1.55;
      float spec2 = pow(max(0.0, dot(N, normalize(V + L2))), 22.0) * 0.58;
      vec3 metal = env * (0.35 + 1.25 * shaped) + vec3(1.0) * spec1 * (0.38 + 0.85 * shaped) + vec3(0.74, 0.86, 1.0) * spec2 + vec3(0.96, 0.98, 1.0) * fres * 0.62 * shaped;
      vec3 etched = mix(metal * 0.26, vec3(1.0, 0.99, 0.98) * (0.75 + 0.50 * shaped), smoothstep(0.52, 0.92, shaped));
      vec3 body = mix(metal, etched, gMask * 0.65) + vec3(1.0) * gMask * fres * 0.35;
      vec3 bg = vec3(0.018, 0.020, 0.026) + env * 0.55 * gMask * smoothstep(0.02, 0.18, shaped);
      outColor = vec4(clamp(mix(bg, body, molten), 0.0, 1.0), 1.0);
      return;
    }
    if (uFinish == 8) {
      vec2 facet = sign(pCell) * smoothstep(0.54, 0.96, abs(pCell));
      vec3 N = normalize(Nmacro * 0.65 + vec3(facet * 0.92 + pCell * 0.28, 1.0));
      float fres = pow(1.0 - max(0.02, dot(N, V)), 3.1);
      float bevel = smoothstep(0.62, 0.94, max(abs(pCell.x), abs(pCell.y)));
      float phase = dot(facet, normalize(lightPos - uv + vec2(0.001))) * 3.14159 + (uv.x - uv.y) * 4.0 + uTime * 0.5;
      vec3 spectral = 0.5 + 0.5 * cos(phase + vec3(0.0, 2.094, 4.188));
      vec3 core = mix(basePal, basePal * vec3(1.18, 1.02, 1.24), 0.32) * (0.28 + 1.12 * shaped);
      float dSpec = pow(max(0.0, dot(N, normalize(V + L1))), 58.0) * 1.65;
      float rSpec = pow(max(0.0, dot(N, normalize(V + L2))), 28.0) * 0.65;
      vec3 frosted = mix(core * 1.45 + vec3(0.18, 0.22, 0.28), vec3(1.0, 0.99, 1.0), 0.35 + 0.35 * fres);
      vec3 tile = mix(core, frosted, gMask * (0.45 + 0.45 * shaped)) + spectral * (bevel * 0.45 + gMask * 0.28) * (0.28 + 0.78 * shaped) + vec3(1.0) * (dSpec * (0.30 + 0.70 * bevel + 0.45 * gMask) + rSpec * 0.45);
      float pres = pillMask * smoothstep(0.02, 0.20, shaped + contour * 0.35);
      outColor = vec4(clamp(mix(vec3(0.015, 0.018, 0.028) + core * 0.14, tile, pres), 0.0, 1.0), 1.0);
      return;
    }
    if (uFinish == 9) {
      float gr = fract(sin(dot(floor(fragTop * 0.8), vec2(127.1, 311.7))) * 43758.5453) * 0.024 - 0.012;
      vec3 paper = (vec3(0.052, 0.046, 0.042) + gr) * (0.78 + 0.42 * clamp(dot(Nmacro, L1) * 0.5 + 0.5, 0.0, 1.0));
      float brush = (fract(sin(dot(vec2(floor(fragTop.y * 0.8), floor(fragTop.x * 0.16)), vec2(127.1, 311.7))) * 43758.5453) - 0.5) * 0.22;
      vec3 N = normalize(Nmacro * 0.75 + Ndome * 0.35 + vec3(brush * 0.3, brush, 0.0));
      float fres = pow(1.0 - max(0.02, dot(N, V)), 3.2);
      float specG = pow(max(0.0, dot(N, normalize(V + L1))), 36.0) * 1.25 + pow(max(0.0, dot(N, normalize(V + L2))), 18.0) * 0.45;
      vec3 gDeep = vec3(0.36, 0.24, 0.08), gRich = vec3(0.90, 0.72, 0.34), gHot = vec3(1.0, 0.95, 0.76);
      vec3 gold = mix(gDeep, gRich, clamp(0.30 + shaped * 0.68 + max(0.0, dot(N, L1)) * 0.35, 0.0, 1.0));
      gold = mix(gold, gHot, clamp(specG * 0.58 + fres * 0.35, 0.0, 1.0));
      float plateCov = pillMask * smoothstep(0.34, 0.74, shaped);
      float glyphCov = gMask * smoothstep(0.04, 0.22, shaped + contour * 0.28);
      vec3 plateInt = mix(gold, gold * 0.42 + gHot * 0.20, gMask * 0.56);
      vec3 stamped = mix(paper, plateInt, plateCov * 0.92);
      stamped = mix(stamped, gold, glyphCov * (1.0 - plateCov * 0.65));
      outColor = vec4(clamp(stamped, 0.0, 1.0), 1.0);
      return;
    }
    // 10: Kinetic Silk
    float ang = atan(gVal.y, gVal.x) + 1.5707963;
    float ca = cos(ang), sa = sin(ang);
    float wave = sin((uv.x * ca + uv.y * sa) * 92.0 + sin((uv.x * -sa + uv.y * ca) * 18.0 - uTime * 1.2) * 1.4) * 0.5 + 0.5;
    float threads = pow(wave, 1.55);
    vec3 tangV = normalize(vec3(ca, sa, 0.08));
    float tdh = dot(tangV, normalize(V + L1));
    float sinTH = sqrt(max(0.0, 1.0 - tdh * tdh));
    float sheen = pow(sinTH, 14.0) * 1.25;
    float broad = pow(sinTH, 3.2) * 0.55;
    vec3 pearl = 0.86 + 0.14 * cos(dot(Nmacro, V) * 4.0 + ang * 0.7 + uTime * 0.3 + vec3(0.2, 1.1, 2.3));
    vec3 tBase = mix(vec3(shaped), basePal, 0.72) * pearl;
    vec3 bed = tBase * (0.22 + 0.62 * threads * (0.4 + 0.6 * broad)) * smoothstep(0.03, 0.52, shaped) + pearl * sheen * threads * 0.42 * shaped;
    vec3 glCol = tBase * (0.58 + 0.78 * broad + 0.42 * max(0.0, dot(Nmacro, L1))) + mix(vec3(1.0, 0.98, 0.95), pearl, 0.4) * sheen * (0.42 + 0.62 * shaped);
    outColor = vec4(clamp(mix(vec3(0.018, 0.020, 0.028) + bed, glCol, gMask * smoothstep(0.02, 0.14, shaped + contour * 0.25)), 0.0, 1.0), 1.0);
    return;
  }

  if (uFinish == 6) {
    // 6: PLAIN ASCIIFY \u2014 transparent ground with airy Asciify characters in ink or multi-stop tint (works over light & dark pages)
    vec2 cellDim = uWide > 0.5
      ? vec2(max(9.0, uCellPx * 1.08), max(9.0, uCellPx * 1.08))
      : vec2(max(6.0, uCellPx * 0.66), max(9.0, uCellPx * 1.12));
    vec2 fragTop = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
    vec2 cellId = floor(fragTop / cellDim);
    vec2 cellUv = fract(fragTop / cellDim);
    vec2 cellUvNorm = clamp(((cellId + 0.5) * cellDim) / uRes, 0.001, 0.999);

    vec3 pf = evalWrappedField(cellUvNorm);
    // Keep hero copy crisp & readable in Plain mode with a gentler clear fade than opaque shaders
    float pCalm = 1.0;
    if (uClear.w > 0.001 && !isThermal) {
      vec2 ed = (cellUvNorm - uClear.xy) / max(vec2(0.08), uClear.zw * 1.65);
      pCalm = smoothstep(0.32, 1.35, length(ed));
    }
    float pVal = pf.x;
    float pContour = pf.y;
    float pAccent = pf.z;
    float density = isThermal
      ? clamp(pVal * 1.05, 0.0, 0.99)
      : clamp((uStyle == 0 ? (pContour * 0.84 + pVal * 0.34) : (pVal * 0.68 + pContour * 0.52) - 0.14) * (0.28 + 0.72 * pCalm), 0.0, 0.99);
    if (density < 0.06) {
      outColor = vec4(0.0);
      return;
    }
    float gIdx = density * (uGlyphCount - 1.0);
    float gAlpha = sampleGlyph(gIdx, cellUv);
    vec3 inkCol = samplePalette(clamp(pVal * 0.75 + pContour * 0.25 + pAccent * 0.15, 0.15, 0.96));
    float alpha = clamp(gAlpha * (0.34 + 0.66 * density) * mix(0.28, 1.0, pCalm), 0.0, 1.0);
    outColor = vec4(inkCol, alpha);
    return;
  }

  if (uFinish == 4) {
    // 4: PURE SILK SHADER GRADIENT \u2014 smooth liquid audio-reactive shader gradient with whisper micro-dither
    if (isThermal) {
      vec3 thermalCol = samplePalette(clamp(val, 0.0, 1.0));
      thermalCol = thermalFilmGrain(thermalCol, gl_FragCoord.xy, uDpr, uTime, 0.010);
      outColor = vec4(thermalCol, 1.0);
      return;
    }
    vec3 gradCol = samplePalette(clamp(val * 0.88 + contour * 0.15 + accent * 0.1, 0.0, 1.0));
    gradCol = mix(gradCol, uPal[4], clamp(contour * 0.32 + accent * 0.4, 0.0, 0.76) * calm);
    gradCol = wrappedFilmGrain(gradCol, gl_FragCoord.xy, uTime, 0.022);
    gradCol = clamp((gradCol * (2.51 * gradCol + 0.03)) / (gradCol * (2.43 * gradCol + 0.59) + 0.14), 0.0, 1.0);
    outColor = vec4(gradCol, 1.0);
    return;
  }

  if (uFinish == 5) {
    // 5: 35MM FILM GRAIN \u2014 calibrated monochrome emulsion over false-color thermal camera OR sculpted risograph folds
    if (isThermal) {
      vec3 thermalBase = samplePalette(clamp(val, 0.0, 1.0));
      vec3 thermalCol = thermalFilmGrain(thermalBase, gl_FragCoord.xy, uDpr, uTime, 0.082);
      outColor = vec4(thermalCol, 1.0);
      return;
    }
    float tBase = clamp(val * 0.90 + contour * 0.16 + accent * 0.08, 0.0, 1.0);
    vec3 base = samplePalette(tBase);
    base = mix(base, uPal[4], clamp(contour * 0.30 + accent * 0.38, 0.0, 0.72) * calm);
    // Subtle organic studio halation & soft editorial corner falloff
    float vig = 1.0 - smoothstep(0.46, 1.12, length(uv - 0.5) * 1.32) * 0.20;
    base *= vig;
    // Filmic tone curve first, then physical print grain so highlights hold warm tactile tooth
    base = clamp((base * (2.51 * base + 0.03)) / (base * (2.43 * base + 0.59) + 0.14), 0.0, 1.0);
    vec3 col = wrappedFilmGrain(base, gl_FragCoord.xy, uTime, 0.135);
    outColor = vec4(col, 1.0);
    return;
  }

  // 3: HYBRID \u2014 Sculpted liquid/thermal surface + tactile 35mm film tooth + razor-sharp character etching along glowing crests!
  vec3 smoothCol = isThermal
    ? thermalFilmGrain(samplePalette(clamp(val, 0.0, 1.0)), gl_FragCoord.xy, uDpr, uTime, 0.045)
    : wrappedFilmGrain(samplePalette(clamp(val * 0.86 + 0.04, 0.0, 1.0)), gl_FragCoord.xy, uTime, 0.048);

  vec2 cellDim = uWide > 0.5
    ? vec2(max(9.0, uCellPx * 1.08), max(9.0, uCellPx * 1.08))
    : vec2(max(6.0, uCellPx * 0.66), max(9.0, uCellPx * 1.12));
  vec2 fragTop = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 cellId = floor(fragTop / cellDim);
  vec2 cellUv = fract(fragTop / cellDim);
  vec2 cellUvNorm = clamp(((cellId + 0.5) * cellDim) / uRes, 0.001, 0.999);
  vec3 cf = evalWrappedField(cellUvNorm);

  float gIdx = isThermal
    ? clamp(cf.x * 1.02, 0.08, 0.99) * (uGlyphCount - 1.0)
    : clamp((cf.y * 0.78 + cf.z * 0.35 + cf.x * 0.25), 0.1, 0.98) * (uGlyphCount - 1.0);
  float gAlpha = sampleGlyph(gIdx, cellUv);
  float ridgeMask = isThermal
    ? smoothstep(0.11, 0.46, cf.x)
    : smoothstep(0.18, 0.72, cf.y + cf.z * 0.45) * calm;
  vec3 ridgeInk = isThermal
    ? mix(samplePalette(clamp(cf.x + 0.22, 0.25, 1.0)), uPal[4], smoothstep(0.45, 0.95, cf.x) * 0.65)
    : mix(uPal[3], uPal[4], clamp(cf.z + 0.35, 0.0, 1.0));
  vec3 col = mix(smoothCol, ridgeInk, gAlpha * ridgeMask * 0.88);
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`);if(!s||!C)return s&&e.deleteShader(s),C&&e.deleteShader(C),!1;let p=e.createProgram();if(!p)return!1;if(e.attachShader(p,s),e.attachShader(p,C),e.linkProgram(p),e.deleteShader(s),e.deleteShader(C),!e.getProgramParameter(p,e.LINK_STATUS))return e.deleteProgram(p),!1;let M=e.createVertexArray(),S=e.createTexture();if(!M||!S)return e.deleteProgram(p),!1;e.bindTexture(e.TEXTURE_2D,S),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let w=["uAtlas","uRes","uDpr","uTime","uStyle","uFinish","uCellPx","uGlyphCount","uWide","uBass","uMid","uTreble","uPointer","uPointerOn","uPulse","uClear","uPal"];for(let m of w)f[m]=e.getUniformLocation(p,m);if(v=n,o=e,V=p,W=M,B=S,typeof getComputedStyle=="function"){let m=getComputedStyle(a).position;m&&m!=="static"||(a.style.position="relative")}a.insertBefore(n,a.firstChild),ye(),ge(t.current.charset),xe(t.current.audio),typeof ResizeObserver=="function"&&(ne=new ResizeObserver(()=>{ye(),O(0)}),ne.observe(a)),t.current.lazy&&typeof IntersectionObserver=="function"&&(ae=new IntersectionObserver(m=>{r=m.some(R=>R.isIntersecting),r?U():i&&(cancelAnimationFrame(i),i=0)},{rootMargin:"120px"}),ae.observe(a)),typeof window<"u"&&(window.addEventListener("pointermove",Ce,{passive:!0}),window.addEventListener("pointerdown",Pe,{passive:!0}),document.addEventListener("pointerleave",we,{passive:!0})),O(0),U()})();let qe={field:null,play(){d=!1,U()},pause(){d=!0,i&&typeof cancelAnimationFrame=="function"&&(cancelAnimationFrame(i),i=0)},destroy(){}};return ze(()=>o&&!u?qe:null,t,()=>{xe(t.current.audio),O(0),U()},{get canvas(){return u?null:v},pulse(n=.5,e=.5){ee=F(n),te=F(e),L=0,U()},setAudioLevels(n,e=.7*n,h=.5*n){ue=!0,se=n,pe=e,me=h,U()}},()=>{u=!0,i&&typeof cancelAnimationFrame=="function"&&(cancelAnimationFrame(i),i=0),ne?.disconnect(),ae?.disconnect(),typeof window<"u"&&(window.removeEventListener("pointermove",Ce),window.removeEventListener("pointerdown",Pe),document.removeEventListener("pointerleave",we)),q&&b&&(b.close().catch(()=>{}),b=null),o&&(B&&o.deleteTexture(B),W&&o.deleteVertexArray(W),V&&o.deleteProgram(V)),v?.remove(),v=null,o=null})}var ie=new Set,_e=new Set,Ne=new Set,ce=new Set,Ge=new Set,le=!1,Ie=null,J=null,Q=null,j=null,Le=a=>{let l=null;for(let t of ie){if(t.target===window){(!t.near||t.near()||t.inside)&&t.move(a);continue}l??(l=a.composedPath()),l.includes(t.target)?(t.inside=!0,t.move(a)):t.inside&&(t.inside=!1,t.leave())}},Xe=()=>{for(let a of ie)a.inside=!1,a.leave()},je=()=>{for(let a of[..._e])a()},Ye=()=>{for(let a of[...Ne])a()},Ue=()=>{for(let a of[...ce])a()},Ke=a=>{for(let l of[...Ge])l(a)};function Be(){let a=ie.size+_e.size+Ne.size+ce.size+Ge.size>0;if(typeof document>"u"||(Ie!==document&&(le=!1,Ie=document,J=Q=null,j=null),a===le))return;le=a;let l=a?"addEventListener":"removeEventListener";if(typeof window<"u"&&(window[l]?.("pointermove",Le,{capture:!0,passive:!0}),window[l]?.("pointerdown",Le,{capture:!0,passive:!0})),document[l]?.("pointerleave",Xe),document[l]?.("visibilitychange",je),(typeof document>"u"?void 0:document.fonts)?.[l]?.("loadingdone",Ke),J??(J=typeof matchMedia=="function"?matchMedia("(prefers-reduced-motion: reduce)"):null),Q??(Q=typeof matchMedia=="function"?matchMedia("(prefers-color-scheme: dark)"):null),J?.[l]?.("change",Ye),Q?.[l]?.("change",Ue),a){j??(j=typeof MutationObserver=="function"?new MutationObserver(Ue):null);for(let t of[document.documentElement,document.body])t&&j?.observe(t,{attributes:!0,attributeFilter:["class","data-theme","data-mode","style"]})}else j?.disconnect()}var Ze=a=>{return t=a,(l=ce).add(t),Be(),()=>{l.delete(t)&&Be()};var l,t},$e="#86847e",Je="#7c7a74";function re(a,l){let t=l.settings(),u=t.finish??a.finish;t.finish||(t.mark==="dot"?u="halftone":t.dither>.05?u="bayer":!t.charset||a.finish!=="grain"&&a.finish!=="gradient"&&a.finish!=="halftone"||(u="hybrid"));let d=a.palette;if(u==="plain")if(t.ramp&&t.ramp.length>=2)d=[...t.ramp];else{let x=Ae(l.host),D=l.ink(x),A=D&&!Object.prototype.hasOwnProperty.call(X,D)?D:x?Je:$e;d=[A,A,A,A,A]}else if(t.ramp&&t.ramp.length>=2)d=[...t.ramp];else{let x=l.ink(!0);if(x&&x!=="#8f8d86"&&x!=="#7d7b75"&&x!=="#9a9891")if(Object.prototype.hasOwnProperty.call(X,x))d=x;else{let D=Me(x);D&&(d=D)}}let r=t.audio,i=r&&typeof r=="object"&&"bpm"in r?r.bpm:0,I=r&&typeof r=="object"&&"bpm"in r?r.reactivity??.65:.72,N=r&&typeof r=="object"&&!("bpm"in r)?r:null;return{style:a.style,finish:u,palette:d,charset:t.charset??" .\xB7:-=+*#%@",cellSize:t.cellSize,speed:t.speed,bpm:i,audio:N,reactivity:I,interactive:t.cursor!==!1,clear:typeof HTMLElement<"u"&&t.clear instanceof HTMLElement&&t.clear,reducedMotion:l.reducedMotion(),lazy:l.kit.current.lazy!==!1}}function _(a){return{id:a.id,name:a.name,description:a.description,cellSize:a.cellSize,speed:a.speed,cursor:!0,opacity:1,mount(l){let t=l.host,u=t.style.getPropertyValue("position"),d=t.style.getPropertyValue("isolation");typeof getComputedStyle=="function"&&getComputedStyle(t).position==="static"&&t.style.setProperty("position","relative"),t.style.setProperty("isolation","isolate");let r=ke(t,re(a,l)),i=r.canvas;if(!r.supported||!i)return r.destroy(),u?t.style.setProperty("position",u):t.style.removeProperty("position"),d?t.style.setProperty("isolation",d):t.style.removeProperty("isolation"),null;i.style.zIndex="-1";let I=Ze(()=>r.update(re(a,l)));return{field:null,canvas:i,refresh(){r.update(re(a,l))},play(){r.play()},pause(){r.pause()},destroy(){I(),r.destroy(),u?t.style.setProperty("position",u):t.style.removeProperty("position"),d?t.style.setProperty("isolation",d):t.style.removeProperty("isolation")}}}}}var rt=_({id:"shaderRibbon",name:"Shader Ribbon",description:"Sweeping multi-stop liquid shader folds etched with any character set, dither, or grain.",style:"ribbon",finish:"hybrid",palette:"wrapped-acid",cellSize:10,speed:1}),it=_({id:"shaderTopo",name:"Shader Topo",description:"Full-color seismic topographic shader contours rendered in characters, halftone, or grain.",style:"topographic",finish:"ascii",palette:"wrapped-solar",cellSize:10,speed:1}),ct=_({id:"shaderZine",name:"Shader Zine",description:"Kinetic orbital shader plates in 45\xB0 halftone, ordered dither, or optical characters.",style:"zine",finish:"halftone",palette:"aurora",cellSize:10,speed:1}),st=_({id:"shaderGrain",name:"Film Grain",description:"Sweeping editorial liquid gradients finished in tactile 35mm analog film grain.",style:"ribbon",finish:"grain",palette:"riso-vermilion",cellSize:10,speed:.9}),pt=_({id:"shaderArcs",name:"Thermal Arcs",description:"Mirrored false-color thermal ripples rising from top and bottom edges in moving 35mm film grain.",style:"arcs",finish:"grain",palette:"thermal-violet",cellSize:10,speed:1}),mt=_({id:"shaderThermal",name:"Thermal Ribbons",description:"Sweeping diagonal false-color heat ribbons across matte film grain, calm through the middle.",style:"thermal",finish:"grain",palette:"thermal-lime",cellSize:10,speed:1}),ut=_({id:"shaderPrism",name:"Thermal Prism",description:"Broad curved spectrum heat bands floating over moving monochrome film grain.",style:"prism",finish:"grain",palette:"thermal-prism",cellSize:10,speed:1});export{rt as a,it as b,ct as c,st as d,pt as e,mt as f,ut as g};
