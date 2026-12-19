var e=`"use strict";(()=>{var $e=self,Ce={width:0,height:0,left:0,top:0,hidden:!1,reducedMotion:!1,darkScheme:!1};for(let e of["HTMLElement","HTMLImageElement","HTMLVideoElement","HTMLCanvasElement","Element"])typeof $e[e]!="function"&&($e[e]=class{});var xn=e=>({addEventListener(t,r){e.has(t)||e.set(t,new Set),e.get(t).add(r)},removeEventListener(t,r){e.get(t)?.delete(r)}}),ha=(e,t,r)=>{for(let n of[...e.get(t)??[]])n(r)},$o=new Map,bn={...xn($o),load:()=>Promise.resolve([]),check:()=>!0,ready:Promise.resolve(),announce(e){ha($o,"loadingdone",Object.assign(new Event("loadingdone"),{fontfaces:[{family:e}]}))}},yn=new Map;$e.document={...xn(yn),get hidden(){return Ce.hidden},fonts:bn,documentElement:null,body:null,createElement(e){if(e==="canvas")return new OffscreenCanvas(1,1);throw new Error(\`A glyph field in a worker cannot create a <\${e}>.\`)}};var An=e=>{Ce.hidden=e,ha(yn,"visibilitychange",new Event("visibilitychange"))};$e.window=self;typeof $e.devicePixelRatio!="number"&&($e.devicePixelRatio=1);var vn=new Map,es=e=>/reduced-motion/.test(e)?Ce.reducedMotion:/color-scheme:\\s*dark/.test(e)?Ce.darkScheme:!1;$e.matchMedia=e=>{let t=vn.get(e);t||vn.set(e,t={matches:es(e),events:new Map});let r=t;return{media:e,get matches(){return r.matches},...xn(r.events)}};var En=(e,t)=>{Ce.reducedMotion=e,Ce.darkScheme=t;for(let[r,n]of vn){let s=es(r);s!==n.matches&&(n.matches=s,ha(n.events,"change",Object.assign(new Event("change"),{matches:s,media:r})))}},fa=new Set;$e.ResizeObserver=class{constructor(e){this.callback=e}observe(){fa.add(this.callback)}unobserve(){fa.delete(this.callback)}disconnect(){fa.delete(this.callback)}};var da=new Set,wn=null,ts=!0;$e.IntersectionObserver=class{constructor(e){this.callback=e}observe(e){wn=e,da.add(this.callback),queueMicrotask(()=>this.callback([{target:e,isIntersecting:ts}]))}unobserve(){da.delete(this.callback)}disconnect(){da.delete(this.callback)}};var Mn=(e,t,r,n)=>{let s=e!==Ce.width||t!==Ce.height;if(Object.assign(Ce,{width:e,height:t,left:r,top:n}),s)for(let i of[...fa])i([{target:wn}])},Tn=e=>{ts=e;for(let t of[...da])t([{target:wn,isIntersecting:e}])},rs=(e,t)=>{if(e==="pointerleave"){ha(yn,"pointerleave",new Event("pointerleave"));return}let r=Object.assign(new Event(e),t,{composedPath:()=>[]});$e.dispatchEvent(r)};typeof $e.requestAnimationFrame!="function"&&($e.requestAnimationFrame=e=>setTimeout(()=>e(performance.now()),16),$e.cancelAnimationFrame=e=>clearTimeout(e));function as(e){let t=e;return Object.defineProperties(t,{clientWidth:{get:()=>Ce.width,configurable:!0},clientHeight:{get:()=>Ce.height,configurable:!0},ownerDocument:{value:void 0,configurable:!0}}),t.getBoundingClientRect=()=>({left:Ce.left,top:Ce.top,x:Ce.left,y:Ce.top,width:Ce.width,height:Ce.height,right:Ce.left+Ce.width,bottom:Ce.top+Ce.height}),t.setAttribute=()=>{},t.removeAttribute=()=>{},t.dataset={},t.style={},e}var Ki=/^[A-Za-z_][A-Za-z0-9_]*$/,Vi=new Set(["in","out","inout","uniform","float","int","bool","vec2","vec3","vec4","if","else","for","while","return","struct","const","discard","break","continue","true","false","void","main","mat2","mat3","mat4","highp","mediump","lowp","precision","sampler2D","layout","switch","case","default","do"]);function ir(e){let t=String(e.name??"").trim();if(!/^[\\w-]+$/.test(t))throw new Error(\`A field effect needs a name of letters, digits and dashes (got "\${e.name}").\`);let r={...e.params??{}},n=Object.keys(r);if(n.length>8)throw new Error(\`Field effect "\${t}" has \${n.length} params; the limit is 8.\`);for(let f of n){if(!Ki.test(f)||Vi.has(f))throw new Error(\`Field effect "\${t}": "\${f}" cannot be a param name; use a plain identifier.\`);if(typeof r[f]!="number"||!Number.isFinite(r[f]))throw new Error(\`Field effect "\${t}": param "\${f}" must be a finite number.\`)}let s=e.displace?.trim()??"",i=e.shade?.trim()??"";if(!s&&!i)throw new Error(\`Field effect "\${t}" needs a displace or a shade snippet.\`);for(let f of[s,i]){let d=0;for(let h of f)if(h==="{")d++;else if(h==="}"&&--d<0)break;if(d!==0)throw new Error(\`Field effect "\${t}" has unbalanced braces.\`);if(/#\\s*version|\\bvoid\\s+main\\b/.test(f))throw new Error(\`Field effect "\${t}": a snippet is statements, not a whole shader.\`)}let c=new Set,o=()=>c.forEach(f=>f()),u=new Proxy(r,{set(f,d,h){if(typeof d!="string"||!n.includes(d))return Reflect.set(f,d,h);let w=Number(h);return Number.isFinite(w)&&f[d]!==w&&(f[d]=w,o()),!0},deleteProperty(){return!1}});return{name:t,params:u,displace:s,shade:i,animate:!!e.animate,depth:!!e.depth,subscribe(f){return c.add(f),()=>{c.delete(f)}}}}var Fn=e=>Object.keys(e.params),kr=4,Ji=\`uniform vec4 uFxTaps[\${kr}];
uniform vec4 uFxMotion;
vec4 tapAt(int i){return uFxTaps[clamp(i,0,\${kr-1})];}
float tapWave(int i,vec2 p,float speed,float width){
  vec4 t=tapAt(i);if(t.w<=0.)return 0.;
  float d=length((p-t.xy)*vec2(uResolution.x/uResolution.y,1.));
  return exp(-pow((d-t.z*speed)/max(width,1e-3),2.))*t.w*exp(-t.z*1.1);
}
vec3 sourceBlur(vec2 p,float blur){
  if(uScene!=0)return generated(p,uResolution.x/uResolution.y);
  vec2 s=p*uSourceMap.xy+uSourceMap.zw;
  return (s.x<0.||s.y<0.||s.x>1.||s.y>1.)?vec3(0.):textureLod(uSource,s,uLod+max(0.,blur)).rgb;
}
vec3 source(vec2 p){return sourceBlur(p,0.);}\`;function ns(e){if(!e.length)return null;let t=e.map((i,c)=>{let o=Fn(i);return\`struct Fx\${c}Params{\${o.length?o.map(u=>\`float \${u};\`).join(""):"float unused;"}};\`}).join(\`
\`),r=(i,c)=>{let o=Fn(i),u=o.length?o.map((f,d)=>\`uFx[\${c*2+(d>>2)}].\${"xyzw"[d&3]}\`).join(","):"0.";return\`Fx\${c}Params params=Fx\${c}Params(\${u});\`},n={displace:["vec2 at=sampleAt;","sampleAt=at;"],shade:["vec3 color=rgb;vec3 ink=fxInk;float inkAmount=fxInkAmount;float glyph=fxGlyph;","fxInk=ink;fxInkAmount=inkAmount;fxGlyph=glyph;"]},s=i=>e.map((c,o)=>c[i]?\`{// effect "\${c.name}"
\${r(c,o)}\${n[i][0]}
\${c[i]}
\${n[i][1]}}\`:"").filter(Boolean).join(\`
\`);return{declarations:\`uniform vec4 uFx[8];
uniform vec4 uFxPointer;
uniform float uFxTime;
\${Ji}
\${t}\`,displace:s("displace"),shade:s("shade")}}function os(e,t=new Float32Array(32)){return t.fill(0),e.slice(0,4).forEach((r,n)=>{Fn(r).forEach((s,i)=>{t[n*8+i]=r.params[s]})}),t}var Zi={none:3,flow:1,orb:2,drift:4,swell:5,caustics:6,contour:7,aurora:8,ripple:9,halo:10,interference:11,mesh:12,cascade:13,constellation:14,topographic:15,ribbon:16,zine:17},Bn=e=>Zi[e]??3,is=\`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}\`,ls=e=>e?\`
const float VSCALE=6.;
vec4 decodeFluid(vec4 t){return vec4((t.xy*2.-1.)*VSCALE,t.z,t.w);}
vec4 encodeFluid(vec4 v){return vec4(clamp(v.xy/VSCALE*.5+.5,0.,1.),clamp(v.z,0.,1.),1.);}\`:\`
vec4 decodeFluid(vec4 t){return t;}
vec4 encodeFluid(vec4 v){return vec4(v.xyz,1.);}\`,cs=e=>\`#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uPrevious;
uniform vec2 uSize;
uniform float uAspect, uDt, uDecay, uEnergyDecay, uRadius, uSplat;
uniform vec2 uFrom, uTo, uForce;
out vec4 outColor;
\${ls(e)}
float segment(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-8),0.,1.);return length(pa-ba*h);}
void main(){
  vec2 uv=gl_FragCoord.xy/uSize;
  vec4 here=decodeFluid(texture(uPrevious,uv));
  vec4 state=decodeFluid(texture(uPrevious,uv-uDt*here.xy*vec2(1./uAspect,1.)));
  state.xy*=exp(-uDt*uDecay);
  state.z*=exp(-uDt*uEnergyDecay);
  if(uSplat>.5){
    vec2 scale=vec2(uAspect,1.);
    float d=segment(uv*scale,uFrom*scale,uTo*scale);
    float g=exp(-d*d/(uRadius*uRadius));
    state.xy+=uForce*g;
    state.z=min(1.,state.z+g*min(1.,length(uForce)*.5+.08));
  }
  float speed=length(state.xy);
  if(speed>5.)state.xy*=5./speed;
  outColor=encodeFluid(state);
}\`,$i=e=>\`#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uSource, uFluid;
uniform vec2 uResolution, uCell;
uniform float uCount, uBlend;
const float BAYER[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
uniform vec3 uRamp[6];
uniform float uRampCount;
// The gradient map: the tone run through the ramp's stops, evenly spaced, faintest first.
vec3 rampAt(float t){
  float x=clamp(t,0.,1.)*(uRampCount-1.);
  int i=int(min(floor(x),uRampCount-2.));
  vec3 a=uRamp[0],b=uRamp[1];
  for(int k=1;k<5;k++)if(k==i){a=uRamp[k];b=uRamp[k+1];}
  return mix(a,b,clamp(x-float(i),0.,1.));
}
uniform vec4 uSourceMap;
uniform int uScene;
uniform vec3 uInk, uHighlight;
uniform vec4 uBackground;
uniform float uBrightness, uContrast, uGamma, uInvert, uVignette, uSourceColor;
uniform float uRefraction, uGlow, uTime, uDrift, uFluidOn, uLod, uSaturation, uBackdrop, uShade, uHighlightAuto, uFluidMode;
uniform vec2 uFluidTexel;
uniform int uHoverMode;
uniform vec3 uLight;
uniform vec3 uTrail[12];
uniform float uLightRadius, uLightGain, uClock, uFlicker, uTrailAmount;
uniform sampler2D uTrailMap, uScope;
uniform float uScopeMode;
uniform vec2 uLevels;
// A moving source's levels, measured on the GPU (field-measure.ts), when uLevelsFromMap is set.
uniform sampler2D uLevelMap;
uniform float uLevelsFromMap;
// Shape sampling: each cell read in 3 by 5 parts and matched to the glyphs' own ink in those parts (see GlyphFieldOptions.sample).
uniform float uShapeOn, uShapeLod, uShapeTone, uShapeWindow, uShapeGate;
uniform sampler2D uShapes;
uniform int uMark;
uniform float uScale, uClearFeather, uClearShape, uOrder, uClearPointer;
// Text order by rows: each word's first glyph index and length, and how many words there are (0 reads the charset as one stream).
uniform vec2 uWords[8];
uniform float uWordCount;
uniform vec4 uClear;
uniform vec4 uPulse[4];
uniform sampler2D uTapMap;
uniform float uTapOn;
uniform sampler2D uDepthMap;
uniform float uDepthOn;
uniform sampler2D uClearMap;
uniform float uClearMapOn, uClearBend;
uniform vec2 uClearTexel;
uniform float uStoreTone;
layout(location=0) out vec4 outInk;
layout(location=1) out vec4 outUnder;
// The cell's light for bloom: its ink weighted by its tone, empty where the cell is blank. Only kept when bloom is on.
layout(location=2) out vec4 outGlow;
\${ls(e)}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
vec3 generated(vec2 uv,float aspect){
  vec2 p=(uv-.5)*vec2(aspect,1.)*uScale;
  if(uScene==1){
    float t=uTime*.08;
    vec2 q=vec2(fbm(p*1.6+t),fbm(p*1.6-t+3.1));
    return vec3(smoothstep(.28,.86,fbm(p*1.8+q*1.6+vec2(t*.6,-t*.4))));
  }
  if(uScene==2){
    float r=.36,d=length(p),a=uTime*.25;
    vec3 l=normalize(vec3(cos(a)*.8,.55,sin(a)*.6+.6));
    if(d<r){
      vec3 n=normalize(vec3(p.x,-p.y,sqrt(r*r-d*d)));
      float diffuse=max(dot(n,l),0.),rim=pow(1.-n.z,2.5);
      float lon=atan(n.x,n.z)+uTime*.35,lat=asin(clamp(n.y,-1.,1.));
      float bands=.5+.25*sin(lat*14.)+.25*sin(lon*6.);
      return vec3(clamp(diffuse*.85+rim*.5+bands*.12,0.,1.));
    }
    return vec3(exp(-pow((d-r)*9.,2.))*.35);
  }
  if(uScene==4){
    // Drift: a few broad lobes that wander slowly. Built for halftone, where large soft shapes read best.
    float t=uTime*.045;
    vec2 q=p*1.15;
    vec2 w=vec2(fbm(q*.7+vec2(t,-t*.7)),fbm(q*.7+vec2(4.3-t*.8,t+1.7)));
    float n=fbm(q+w*1.3+vec2(t*.4,t*.25));
    return vec3(smoothstep(.36,.74,n));
  }
  if(uScene==5){
    // Swell: three crossing swells, the second bent by the first, so crests roll diagonally instead of pooling.
    float t=uTime;
    float s=sin((dot(p,vec2(.94,.33))/.95-t/9.)*6.2831853);
    float c=sin((dot(p,vec2(.6,-.8))/.58-t/13.)*6.2831853+s*.9);
    float k=sin((dot(p,vec2(-.29,.96))/.36+t/17.)*6.2831853);
    return vec3(smoothstep(.3,.9,.5+.5*(s*.5+c*.35+k*.15)));
  }
  // The kit's background scenes. Each starts a little way in, so a reduced-motion still is already composed.
  float t=uTime+40.,px=uCell.y/uResolution.y*uScale;
  if(uScene==6){
    // Caustics: light focused by a moving water surface. Two layers of warped sine waves drift against each other; each draws
    // smooth filaments along its zero line, about a character wide. Where they cross the light lifts a little, never to a blot.
    float tt=t*.12,a=0.,b=0.;
    for(int l=0;l<2;l++){
      float f=float(l),sc=5.4+f*2.4;
      vec2 q=(l==0?p:mat2(.8,-.6,.6,.8)*p)*sc;
      q+=vec2(sin(q.y*.45+tt*(1.+f*.3)),cos(q.x*.4-tt*(.8+f*.4)))*1.3;
      float v=sin(q.x+1.4*sin(q.y*.7+tt))+sin(q.y*1.1+1.2*sin(q.x*.8-tt*1.3))*.9;
      float wv=max(fwidth(v),1e-4);
      float line=(1.-smoothstep(.2,1.5,abs(v)/wv))*(l==0?.78:.62)+exp(-abs(v)/(wv*5.))*.16;
      if(l==0)a=line;else b=line;
    }
    float pulse=.85+.15*sin(tt*3.+p.x*1.7-p.y*1.1);
    float light=max(a,b)+.3*min(a,b);
    return vec3(clamp(light*light*pulse,0.,.78));
  }
  if(uScene==7){
    // Contour: a slow terrain read as survey lines about a character wide at any size; every fifth is an index line.
    float tt=t*.02;
    vec2 q=p*1.15+vec2(tt,-tt*.6);
    float h=noise(q)*.62+noise(q*2.07+3.1)*.27+noise(q*4.3-tt+7.)*.11;
    h+=.08*sin(tt*2.+p.x*.8);
    float k=h*13.,w=max(fwidth(k),1e-4),d=abs(fract(k+.5)-.5)/w;
    float major=mod(floor(k+.5),5.)<.5?1.:0.;
    return vec3((1.-smoothstep(.35,1.25-major*.25,d))*mix(.55,1.,major));
  }
  if(uScene==8){
    // Aurora: three curtains at different distances hang from the top. Far ones sit higher and dimmer; the nearest is tallest
    // and brightest. Each folds slowly and is brightest along its lower hem, fading upward. The rays are set per character
    // column, so the curtains read as vertical strokes at any stage size, from a small card to a phone.
    float tt=t*.05,a=0.,cw=uCell.x/uResolution.x;
    float col=floor(uv.x/cw+.5);
    for(int n=0;n<3;n++){
      float f=float(n),near=f/2.;
      float x=p.x*(1.3-near*.4)+f*3.7;
      float hem=-.28+near*.3+.16*sin(x*1.3+tt*(.9+f*.25)+f*2.)+.045*sin(x*3.4-tt*1.5+f);
      float d=hem-p.y;
      float body=d>0.?exp(-d/(.14+near*.26))*(.45+.55*exp(-d/.03)):exp(-d*d/.0002);
      float fold=.5+.5*sin(x*2.1+tt*.9+f*1.7+.7*sin(x*.8-tt*.6));
      float ray=mix(hash(vec2(col,f*7.1)),noise(vec2(col*.18+f*9.,tt*.7+f)),.55);
      float layer=clamp(body*(.1+.9*fold*fold)*(.2+.8*ray)*(.4+near*.6)*4.2,0.,1.);
      a=1.-(1.-a)*(1.-layer);
    }
    return vec3(smoothstep(.12,.9,a));
  }
  if(uScene==9){
    // Ripple: still water. Drops land here and there, each a few rings that widen and fade; the pointer drops its own.
    float tone=0.,g=.72;
    vec2 q=p/g,id=floor(q);
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 c=id+vec2(i,j),h=vec2(hash(c),hash(c+7.3));
      float period=5.+h.x*5.,age=fract(t*.3/period*4.+h.y);
      vec2 at=(c+.2+.6*h)*g;
      float d=length(p-at),r=age*.62;
      float rings=max(0.,cos((d-r)*34.))*exp(-pow((d-r)/.11,2.));
      tone+=rings*pow(1.-age,1.8)*smoothstep(0.,.06,age)*(.7+.3*h.x);
    }
    return vec3(clamp(tone*1.25,0.,1.));
  }
  if(uScene==10){
    // Halo: a slow breathing corona that frames the content, its rays turning seamlessly 360 degrees (no atan seam).
    vec2 r=vec2(min(.46,aspect*.4),min(.34,.36/max(aspect,.01)*.5+.2));
    vec2 e=p/r;
    float d=length(e),tt=t*.07,k=min(r.x,r.y);
    float breathe=1.+.04*sin(tt*3.1);
    vec2 dir=normalize(e+vec2(1e-5,0.));
    float c1=cos(tt),s1=sin(tt),c2=cos(-tt*1.35),s2=sin(-tt*1.35);
    vec2 d1=mat2(c1,-s1,s1,c1)*dir,d2=mat2(c2,-s2,s2,c2)*dir;
    float rays=.5+.5*noise(d1*2.4+vec2(3.1,1.7))*(.6+.4*noise(d2*5.2+vec2(7.3,4.9)));
    float s=(d-breathe)*k;
    float rim=exp(-pow(s/.03,2.));
    float corona=exp(-max(0.,s)/(.1+.08*rays))*smoothstep(-.04,.015,s)*rays*smoothstep(.36,.12,s);
    return vec3(clamp(rim*(.55+.45*rays)+corona*.85,0.,1.));
  }
  if(uScene==11){
    // Interference: two ring grids from slowly orbiting centres. Where they cross, broad moire bands open and close.
    float tt=t*.05;
    vec2 a=vec2(-.3+.12*sin(tt),.07*cos(tt*1.3)),b=vec2(.3+.1*cos(tt*.8),-.06*sin(tt*1.1));
    float f=6.2831853/max(px*4.6,.004);
    float m=cos(length(p-a)*f)+cos(length(p-b)*f);
    return vec3(smoothstep(.7,2.,m));
  }
  if(uScene==12){
    // Mesh: four soft lights on slow Lissajous paths, a gradient mesh written in characters.
    float tt=t*.07,m=0.;
    for(int n=0;n<4;n++){
      float f=float(n)*1.7;
      vec2 c=vec2(.66*sin(tt*(.7+f*.13)+f),.34*cos(tt*(.9-f*.07)+f*1.3));
      float s=.3+.07*sin(tt+f);
      m+=exp(-dot(p-c,p-c)/(s*s))*(.8-float(n)*.1);
    }
    return vec3(smoothstep(.06,1.1,m));
  }
  if(uScene==13){
    // Cascade: streaks fall in three depths. Far ones are frequent, faint, short and slow; near ones rare, long, bright and
    // quick. Each has a bright head and a tail that fades behind it, and a column can carry two streaks at once.
    float tone=0.,cw=uCell.x/uResolution.x,ch=uCell.y/uResolution.y;
    float col=floor(uv.x/cw+.5);
    for(int n=0;n<3;n++){
      float f=float(n);
      for(int k=0;k<2;k++){
        float seed=f*13.1+float(k)*41.7,h=hash(vec2(col,seed));
        if(h<1.-(.5-f*.15))continue;
        float speed=(.045+f*.07)*(.75+.5*hash(vec2(col,seed+2.)));
        float tail=.12+f*.16,y=fract(t*speed+hash(vec2(col,seed+5.)))*(1.+tail*2.)-tail;
        float d=y-uv.y;
        if(d<0.||d>tail)continue;
        float head=d<ch*1.2?1.:0.;
        tone=max(tone,max(head*(.55+f*.22),pow(1.-d/tail,1.7)*(.28+f*.3)));
      }
    }
    return vec3(clamp(tone,0.,1.));
  }
  if(uScene==14){
    // Constellation: points wander in their own cells; neighbours close enough are linked by fine lines. Each point is a
    // bright core in a soft halo, so it reads at card size as well as full width.
    float g=.23,tt=t*.18;
    vec2 q=p/g,id=floor(q);
    vec2 pts[9];
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 c=id+vec2(i,j);
      float h=hash(c),k=hash(c+3.7);
      pts[(j+1)*3+i+1]=c+.5+.36*vec2(sin(tt*(.6+h)+h*6.28),cos(tt*(.5+k)+k*6.28));
    }
    float line=0.,star=0.,lw=max(px/g,.02);
    for(int n=0;n<9;n++){
      vec2 e=q-pts[n];
      float d2=dot(e,e),tw=.8+.2*sin(tt*3.+float(n)*1.7);
      star=max(star,max(exp(-d2/(lw*lw*1.6)),.38*exp(-d2/(lw*lw*7.)))*tw);
      for(int m=n+1;m<9;m++){
        vec2 a=pts[n],ba=pts[m]-a;
        float len=length(ba);
        if(len>1.35)continue;
        float hh=clamp(dot(q-a,ba)/dot(ba,ba),0.,1.);
        float d=length(q-a-ba*hh);
        line=max(line,(1.-smoothstep(lw*.3,lw*.75,d))*smoothstep(1.35,.6,len)*.72);
      }
    }
    return vec3(clamp(max(line,star),0.,1.));
  }
  if(uScene==15){
    // Topographic: domain-warped seismic elevation contours + heavier every-4th index isoline.
    float tt=t*.16;
    vec2 q=p*1.22;
    vec2 w=vec2(noise(q*.78+vec2(tt*.45,-tt*.32)+11.7),noise(q*.78+vec2(-tt*.35+7.1,tt*.42+11.7)))*.88;
    float elev=clamp(fbm(q+w)*1.24-.08,0.,1.);
    float band=elev*8.5,wb=max(fwidth(band),1e-4),dLine=abs(fract(band+.5)-.5)/wb;
    float contour=1.-smoothstep(.3,1.35,dLine);
    float idxBand=elev*2.125,wi=max(fwidth(idxBand),1e-4),dIdx=abs(fract(idxBand+.5)-.5)/wi;
    float indexLine=1.-smoothstep(.35,1.45,dIdx);
    float terrace=smoothstep(.26,.92,elev)*.22;
    return vec3(clamp(terrace+contour*.54+indexLine*.42,0.,1.));
  }
  if(uScene==16){
    // Ribbon: sweeping domain-warped silk ribbon folds with luminous crests and clean troughs.
    float tt=t*.22;
    vec2 q=p*1.12;
    vec2 w=vec2(fbm(q*.92+vec2(tt*.35,-tt*.22)+17.3),fbm(q*.92+vec2(-tt*.25+4.8,tt*.31+17.3)));
    float flow=q.x*1.48+q.y*.86+w.x*2.35+w.y*1.65-tt*.62;
    float fold=sin(flow*2.6)*.65+cos((q.x*.92-q.y*1.28+w.y*2.25)*2.2+tt*.48)*.35;
    float body=smoothstep(-.22,.76,fold)*.56;
    float crest=exp(-pow((fold-.62)/.18,2.))*.58;
    return vec3(clamp(body+crest,0.,1.));
  }
  if(uScene==17){
    // Zine: kinetic orbiting concentric ring grids with editorial 45-degree halftone moire.
    float tt=t*.30;
    vec2 ca=vec2(-.24+.16*cos(tt*.42+1.9),-.06+.16*sin(tt*.34+1.9));
    vec2 cb=vec2(.24+.18*sin(tt*.31+3.2),.06+.16*cos(tt*.39+2.5));
    float dA=length(p-ca),dB=length(p-cb);
    float rA=.5+.5*cos(dA*19.-tt*1.5),rB=.5+.5*cos(dB*16.+tt*1.2);
    float moire=abs(rA-rB);
    float carrier=(rA*.55+rB*.45)*.45+moire*.64;
    float c45=.70710678;
    vec2 rp=mat2(c45,-c45,c45,c45)*p;
    float screen=.88+.12*cos(rp.x*36.)*cos(rp.y*36.);
    float env=smoothstep(1.35,.22,min(dA,dB));
    return vec3(clamp(smoothstep(.16,.92,carrier*screen)*(.38+.62*env),0.,1.));
  }
  return vec3(0.);
}
// The source's brightness to the field's tone: levels, contrast and brightness, gamma, invert.
float transfer(float tone){
  vec2 levels=uLevelsFromMap>.5?texelFetch(uLevelMap,ivec2(0),0).rg:uLevels;
  tone=clamp((tone-levels.x)/max(levels.y-levels.x,.01),0.,1.);
  tone=clamp((tone-.5)*uContrast+.5+uBrightness,0.,1.);
  tone=pow(tone,1./uGamma);
  return uInvert>.5?1.-tone:tone;
}
// Hover scope: 1 where the pointer response may act. The map holds the source's soft subject coverage in alpha.
float hoverScope(vec2 uv){
  if(uScopeMode<.5||uScene!=0)return 1.;
  vec2 s=uv*uSourceMap.xy+uSourceMap.zw;
  vec4 scope=texture(uScope,clamp(s,0.,1.));
  // Red set: a source with no subject to key (measured on the GPU), where every scope acts everywhere.
  if(scope.r>.5)return 1.;
  float c=(s.x<0.||s.y<0.||s.x>1.||s.y>1.)?0.:scope.a;
  return uScopeMode<1.5?c:1.-c;
}
vec4 depthAt(vec2 p){
  if(uDepthOn<.5)return vec4(.5,.5,.5,1.);
  vec2 s=p*uSourceMap.xy+uSourceMap.zw;
  if(s.x<0.||s.y<0.||s.x>1.||s.y>1.)return vec4(0.,.5,.5,0.);
  return texture(uDepthMap,clamp(s,0.,1.));
}
void main(){
  vec2 cell=floor(gl_FragCoord.xy);
  vec2 uv=(cell+.5)*uCell/uResolution;
  float aspect=uResolution.x/uResolution.y;
  vec4 dCell=depthAt(uv);
  float depth=dCell.r,subject=dCell.a;
  vec2 dNormXY=dCell.gb*2.-1.;
  vec3 normal=normalize(vec3(dNormXY,sqrt(max(.06,1.-dot(dNormXY,dNormXY)))));
  float hs=hoverScope(uv);
  vec4 fluid=vec4(0.);
  // lift: signed tone change. The solver's flow brightens one side of each eddy and opens the other into gaps.
  float lift=0.,wake=0.,bend=1.,swirl=0.,speed=0.;
  if(uFluidOn>.5){
    vec4 raw=texture(uFluid,vec2(uv.x,1.-uv.y));
    if(uFluidMode>.5){
      vec2 v=raw.xy*uFluidTexel*vec2(aspect,1.)*hs;
      fluid=vec4(v,0.,1.);
      swirl=clamp(dot(v,vec2(.4,.65))*uGlow*.32,-.65,.65);
      speed=clamp(length(v)*uGlow*.055,0.,.38);
      bend=.4;
    } else {
      fluid=decodeFluid(raw);
      fluid.xyz*=hs;
      wake=clamp(fluid.z*uGlow,0.,1.);
      lift=wake*.55;
    }
  }
  vec2 drift=uDrift*.006*vec2(sin(uv.y*5.3+uTime*.6),cos(uv.x*4.1-uTime*.5));
  vec2 sampleAt=uv-vec2(fluid.x/aspect,-fluid.y)*uRefraction*bend+drift;
  float keep=0.;
  if(uClearMapOn>0.){
    // Text-shaped clear map: quiet right behind the content, and the field leans away from its edges so it flows round them.
    keep=texture(uClearMap,uv).r;
    vec2 t=uClearTexel*1.5;
    vec2 g=vec2(texture(uClearMap,uv+vec2(t.x,0.)).r-texture(uClearMap,uv-vec2(t.x,0.)).r,texture(uClearMap,uv+vec2(0.,t.y)).r-texture(uClearMap,uv-vec2(0.,t.y)).r);
    sampleAt+=g*vec2(1./aspect,1.)*uClearBend;
  }
  float spot=0.;
  float ptrPlane=1.;
  if(uDepthOn>.5&&uLight.z>.005){
    vec4 ptrD=depthAt(uLight.xy);
    float dGap=abs(depth-ptrD.r);
    float sGap=abs(subject-ptrD.a);
    ptrPlane=mix(.28,1.,exp(-dGap*3.4)*(.45+.55*(1.-sGap)));
  }
  if(uHoverMode==4||uHoverMode==5){
    vec2 d=(uv-uLight.xy)*vec2(aspect,1.);
    float q2=dot(d,d)/(uLightRadius*uLightRadius*2.2);
    // Loupe: flat-topped zoom with a soft rim. Reveal: a soft spot in the source's colours.
    if(uHoverMode==4) sampleAt-=(uv-uLight.xy)*exp(-q2*q2)*.45*uLight.z*min(1.,uLightGain*1.6)*hs*ptrPlane;
    else spot=exp(-q2*1.6)*uLight.z*min(1.,uLightGain*1.6)*hs*ptrPlane;
  }
  vec3 rgb,glow=vec3(0.);
  float sub[15];float subMean=-1.,subLo=0.,subHi=0.;
  if(uScene==0){
    vec2 s=sampleAt*uSourceMap.xy+uSourceMap.zw;
    bool inside=!(s.x<0.||s.y<0.||s.x>1.||s.y>1.);
    rgb=inside?textureLod(uSource,s,uLod).rgb:vec3(0.);
    if(uShapeOn>.5){
      vec2 cu=uCell/uResolution;
      subMean=0.;subLo=1.;subHi=0.;
      for(int j=0;j<5;j++)for(int i=0;i<3;i++){
        vec2 o=(vec2((float(i)+.5)/3.,(float(j)+.5)/5.)-.5)*cu,ss=(sampleAt+o)*uSourceMap.xy+uSourceMap.zw;
        float v=(ss.x<0.||ss.y<0.||ss.x>1.||ss.y>1.)?transfer(0.):transfer(dot(textureLod(uSource,ss,uShapeLod).rgb,vec3(.2126,.7152,.0722)));
        sub[j*3+i]=v;subMean+=v;subLo=min(subLo,v);subHi=max(subHi,v);
      }
      subMean/=15.;
    }
    if(uBackdrop>0.){
      vec2 b=(uv-vec2(fluid.x/aspect,-fluid.y)*uRefraction*bend*.5)*uSourceMap.xy+uSourceMap.zw;
      glow=(b.x<0.||b.y<0.||b.x>1.||b.y>1.)?vec3(0.):textureLod(uSource,b,uLod+3.).rgb*uBackdrop;
    }
  } else rgb=generated(sampleAt,aspect);
  float tone=transfer(dot(rgb,vec3(.2126,.7152,.0722)));
  // Shape sampling takes its tone from its parts, so the character's ink matches the cell's.
  if(subMean>=0.)tone=subMean;
  float flick=0.,trailFold=0.;
  // Reveal: under the spot the characters take the source's own colour and a little more ink.
  if(spot>0.)lift=spot*.22;
  if(uHoverMode==2){
    // Lantern: a soft light and its fading tail lift the characters they pass. With depth enabled, relights 3D surface normals & depth plane!
    vec2 ap=vec2(aspect,1.),d=(uv-uLight.xy)*ap;
    float r2=uLightRadius*uLightRadius,glowL=uLight.z*exp(-dot(d,d)/r2);
    for(int i=0;i<12;i++){vec2 e=(uv-uTrail[i].xy)*ap;glowL+=uTrail[i].z*exp(-dot(e,e)/(r2*.55));}
    glowL=min(glowL,1.)*hs*ptrPlane;
    float normRelight=1.;
    if(uDepthOn>.5){
      vec3 lDir=normalize(vec3(-d*1.8,.55+(depth-.5)*.45));
      float ndl=max(dot(normal,lDir),0.);
      float fres=pow(1.-clamp(normal.z,0.,1.),1.8)*subject;
      normRelight=.52+.72*ndl+.38*fres;
    }
    float grain=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
    lift=glowL*uLightGain*normRelight*(.7+.6*grain);
    wake=glowL*.4*normRelight;
    // A few letters at the light's rim step up the ramp and back, as if being retyped.
    flick=uFlicker*step(.9,fract(grain*13.7+floor(uClock*7.+grain*5.)*.37))*glowL*(1.-glowL)*4.;
  }
  if(uHoverMode==3){
    // Trail: the studio's ink field, as a 16-bit density. Sparse marks fill in, dense marks open up.
    vec4 ink=texture(uTrailMap,uv);
    float density=(ink.r*65280.+ink.g*255.)/65535.*uTrailAmount;
    float t=clamp(density/.38,0.,1.);
    trailFold=t*t*(3.-2.*t)*hs;
  }
  if(uFluidMode>.5&&uHoverMode==1){
    // Dark ground: any motion lights the characters. Lit ground: the flow lights one side of each eddy and opens the other.
    // A little cell-to-cell grain keeps the lit area a shimmer of letters rather than a solid block.
    float grain=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
    lift=mix(abs(swirl)*.5+speed,swirl+speed*.35,smoothstep(.12,.55,tone))*(.65+.7*grain);
    wake=clamp(lift*1.6,0.,1.);
  }
  // The resting tone, before the pointer's response: a clear zone may quiet the one and keep part of the other.
  float calm=tone;
  tone=clamp(tone+lift,0.,1.);
  tone+=(1.-2.*tone)*trailFold;
  float hoverWake=clamp(max(wake,max(0.,tone-calm)),0.,1.);
  // Pulses: rings sent by the interface (field.pulse()), or 3D geodesic depth-plane shockwaves when depth is active!
  for(int i=0;i<4;i++){
    if(uPulse[i].w<=0.)continue;
    vec2 pVec=(uv-uPulse[i].xy)*vec2(aspect,1.);
    float dist2d=length(pVec);
    float dist=dist2d;
    float crestBoost=1.;
    if(uDepthOn>.5){
      vec4 pD=depthAt(uPulse[i].xy);
      // True 3D geodesic relief distance: hugs clicked subject & depth plane FIRST before spilling across depth cliffs!
      dist=dist2d*.46+abs(depth-pD.r)*1.42+abs(subject-pD.a)*.68;
      vec3 pDir=normalize(vec3(-pVec*1.6,.52+(depth-pD.r)*.5));
      float ndl=max(dot(normal,pDir),0.);
      float fres=pow(1.-clamp(normal.z,0.,1.),1.8)*subject;
      crestBoost=.65+.55*ndl+.45*fres;
    }
    float front=uPulse[i].z*.95;
    float ring=exp(-pow((dist-front)/(uDepthOn>.5?.085:.1),2.))*uPulse[i].w*exp(-uPulse[i].z*.85)*crestBoost;
    tone=clamp(tone+ring*.85,0.,1.);
  }
  if(uTapOn>0.){
    // A surface tap: a signed lift (16 bits) and a glint, worked out on the CPU over the photo's own medium.
    vec4 tap=texture(uTapMap,uv);
    float lift=(tap.r*65280.+tap.g*255.)/65535.*2.-1.;
    tone=clamp(tone+(lift*1.25+tap.b)*uTapOn,0.,1.);
  }
  float rawTone=tone;
  tone*=1.-uVignette*smoothstep(.35,1.05,length((uv-.5)*vec2(min(aspect,1.8),1.)*2.));
  if(uClearMapOn>0.)tone*=1.-uClearMapOn*smoothstep(0.,1.,keep);
  if(uClear.z>0.){
    // Clear zone: the field fades out around content so text above it stays readable.
    vec2 half_=uClear.zw*.5*vec2(aspect,1.),q=(uv-uClear.xy-uClear.zw*.5)*vec2(aspect,1.);
    float dz;
    if(uClearShape>.5){vec2 e=abs(q)-half_;dz=length(max(e,0.))+min(max(e.x,e.y),0.);}
    else dz=(length(q/max(half_,vec2(1e-4)))-1.)*min(half_.x,half_.y);
    float keepZone=smoothstep(0.,uClearFeather,dz);
    tone=calm*keepZone+(tone-calm)*mix(keepZone,1.,uClearPointer);
  }
  // Blend: a shade between two characters takes the upper one in the share of cells a 4x4 Bayer pattern gives it.
  float level=tone*(uCount-1.),upper=fract(level)>=.5?1.:0.;
  if(uBlend>.5&&tone>.02&&tone<.98){
    ivec2 q=ivec2(mod(gl_FragCoord.xy,4.));
    upper=fract(level)>(BAYER[q.y*4+q.x]+.5)/16.?1.:0.;
  }
  if(subMean>=0.&&uOrder<.5&&tone>.008){
    // Shape: among the characters near the cell's tone, the one whose ink in each part best matches the cell's parts after the
    // hovers' lift. Each glyph's ink is scaled to its place on the ramp, so shape decides among glyphs and the ramp keeps the tone.
    float n=uCount-1.,d=tone-subMean,best=1e9,c0=floor(tone*n+.5);
    upper=0.;
    level=c0;
    // A cell without an edge in it keeps the character its tone gives: shape only decides where there is shape to follow.
    if(subHi-subLo>=uShapeGate){
      float subP[15], peakC=1e-4;
      for(int i=0;i<15;i++){float v=clamp(sub[i]+d,0.,1.);subP[i]=v;peakC=max(peakC,v);}
      for(int i=0;i<15;i++)subP[i]=pow(subP[i]/peakC,1.4);
      for(int k=-6;k<=6;k++){
        float g=c0+float(k);
        if(abs(float(k))>uShapeWindow||g<1.||g>n)continue;
        float r=g/n,invPeak=1./max(texelFetch(uShapes,ivec2(15,int(g)),0).r,.004),e=0.;
        for(int i=0;i<15;i++){float q=subP[i]-texelFetch(uShapes,ivec2(i,int(g)),0).r*invPeak;e+=q*q;}
        e=e/15.+uShapeTone*(tone-r)*(tone-r);
        if(e<best){best=e;level=g;}
      }
    }
  }
  float index=min(uCount-1.,floor(level)+upper+(flick>.5&&tone>.02?1.:0.));
  if(uOrder>1.5){
    // Scatter order: each cell keeps one character picked from the charset by a hash of its place, and the tone sets how
    // strongly it shows rather than which character it is, so a field of letters brightens and fades like a lit screen.
    index=tone>.008?1.+min(uCount-2.,floor(hash(cell*.731+vec2(19.17,3.71))*(uCount-1.))):0.;
  } else if(uOrder>.5){
    // Text order: the charset after its blank is read in sequence along each row, each row a few letters on, so words stay
    // legible. Every letter is there; the tone sets how strongly it shows, so the words fade out toward the field's quiet edges.
    float n=max(1.,uCount-1.);
    index=tone>.015?1.+mod(cell.x+cell.y*(floor(n*.38)+1.),n):0.;
    if(uWordCount>.5&&tone>.015){
      // One word a row, repeated with a space between, rows taking the words in turn and each a few letters along.
      int k=int(mod(cell.y,uWordCount));
      vec2 word=uWords[0];
      for(int i=1;i<8;i++)if(i==k)word=uWords[i];
      float at=mod(cell.x+cell.y*3.,word.y+1.);
      index=at<word.y?word.x+at:0.;
    }
  }
  vec3 hue=rgb/max(max(rgb.r,rgb.g),max(rgb.b,.03));
  hue=mix(vec3(dot(hue,vec3(.2126,.7152,.0722))),hue,uSaturation);
  vec3 base=uRampCount>1.5?rampAt(tone):uInk;
  vec3 ink=mix(base*mix(1.,.3+.7*tone,uRampCount>1.5?0.:uShade),clamp(hue*(.38+.62*tone),0.,1.),uSourceColor);
  // Scatter, text and inlay carry the tone in the ink's strength, which the pixel pass reads back as opacity or tile shade.
  if(uOrder>1.5||(uOrder>.5&&uMark==0)||uMark==17)ink=mix(base,hue,uSourceColor)*tone;
  vec3 lifted=uHighlightAuto>.5?ink/max(max(ink.r,ink.g),max(ink.b,.06)):uHighlight;
  ink=mix(ink,lifted,wake*.7);
  if(spot>0.)ink=mix(ink,clamp(rgb/max(max(rgb.r,rgb.g),max(rgb.b,.08))*(.45+.55*tone),0.,1.),spot);
  float underAlpha=max(uBackground.a,min(1.,max(glow.r,max(glow.g,glow.b))));
  vec3 under=min(uBackground.rgb*uBackground.a+glow,vec3(underAlpha));
  // Glyphs keep their atlas index, exact in 8 bits; the other marks keep the tone, and empty where the charset is blank.
  outInk=vec4(ink,uMark==0||uMark==17?index/255.:uMark==1?(tone>.003?tone:0.):index>0.?max(tone,1./255.):0.);
  outUnder=uStoreTone>.5?vec4(tone,rawTone,hoverWake,1.):vec4(under,underAlpha);
  // Highlights carry most of the light, as a lens blooms: the tone squared, so mid tones glow a little and shadows not at all.
  float lit=outInk.a>0.?tone*tone:0.;
  outGlow=vec4(ink*lit,lit);
}\`,ma=(e,t=[])=>{let r=$i(e),n=ns(t);if(!n)return r;let s=(c,o,u,f=!1)=>{let d=c.indexOf(o);if(d<0||c.indexOf(o,d+1)>=0)throw new Error(\`The cell pass lost its effect anchor: \${o}\`);return f?c.slice(0,d)+u+c.slice(d):c.slice(0,d+o.length)+u+c.slice(d+o.length)},i=s(r,"void main(){",\`\${n.declarations}
\`,!0);return i=s(i,"float aspect=uResolution.x/uResolution.y;",\`
  vec2 pointer=uFxPointer.xy;float pointerOn=uFxPointer.z,motion=uFxPointer.w,time=uFxTime;
  vec2 cellUv=uCell/uResolution,velocity=uFxMotion.xy;float pointerSpeed=length(velocity),pressed=uFxMotion.z;int tapCount=int(uFxMotion.w+.5);
  vec3 fxInk=vec3(0.);float fxInkAmount=0.,fxGlyph=0.;\`),i=s(i,\`+drift;
\`,\`\${n.displace}
\`),i=s(i,"  tone*=1.-uVignette*",\`\${n.shade}
  tone=clamp(tone,0.,1.);
\`,!0),i=s(i,"+(flick>.5&&tone>.02?1.:0.));",\`
  if(tone>.008)index=clamp(index+floor(fxGlyph+.5),tone>.008?1.:0.,uCount-1.);\`),i=s(i,"ink=mix(ink,lifted,wake*.7);",\`
  ink=mix(ink,clamp(fxInk,0.,1.),clamp(fxInkAmount,0.,1.));\`),i},e0=\`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
uniform sampler2D uAtlas, uCells, uUnder;
uniform vec2 uResolution, uCell, uPitch;
uniform float uColumns, uDotScale, uSourceColor;
uniform vec2 uDir;
uniform int uMark;
uniform int uSurface;
uniform vec2 uSurfaceInfo;
// Inlay accents: share of tiles, letter shuffle span, a seed that steps a few times a second, charset length.
uniform vec4 uInlay;
// Line marks: pitch in cell heights, weight, the share of cells that sparkle.
uniform vec4 uLine;
uniform vec4 uFade;
// Finishing passes: bloom amount and radius in cells, scanlines, grain; chromatic split, curvature, time, rows per scanline pair.
uniform vec4 uPost, uPost2;
// Vignette, glitch, dust, tint amount; the tint's colour and blend (0 colour, 1 multiply, 2 screen, 3 overlay).
uniform vec4 uPost3, uTint;
uniform sampler2D uGlow, uBlueNoise;
out vec4 outColor;
// Exact 64-level 8x8 ordered Bayer threshold (bit-interleave recurrence, zero texture overhead) and Jimenez Interleaved Gradient Noise (pattern-free blue-noise spectrum).
float bayer8(ivec2 p){
  int x=p.x&7,y=p.y&7;
  int q0=(((x&1)^(y&1))<<1)|(y&1);
  int q1=((((x>>1)&1)^((y>>1)&1))<<1)|((y>>1)&1);
  int q2=((((x>>2)&1)^((y>>2)&1))<<1)|((y>>2)&1);
  return (float((q0<<4)|(q1<<2)|q2)+.5)/64.;
}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
uint pcg(uint v){
  uint s=v*747796405u+2891336453u;
  uint w=((s>>((s>>28u)+4u))^s)*277803737u;
  return (w>>22u)^w;
}
float randU(uvec2 p,uint seed){return float(pcg(p.x^pcg(p.y^pcg(seed))))*(1./4294967295.);}
// 24fps monochrome silver-halide film grain at native Retina + CSS pixels (matches thermal camera darkroom craft).
vec3 surfThermalGrain(vec3 col,vec2 fc,float dpr,float timeSec,float strength){
  uvec2 px=uvec2(fc),cssPx=uvec2(fc/max(1.,dpr));
  uint fr=uint(floor(timeSec*24.))+29u;
  float fine=(randU(px,fr)+randU(px,fr+1013u))-1.;
  float tooth=(randU(cssPx,fr+2027u)+randU(cssPx,fr+3041u))-1.;
  float mono=fine*.58+tooth*.42;
  return clamp(col+vec3(mono*strength),0.,1.);
}
uniform vec3 uRamp[6];
uniform float uRampCount;
// The gradient map: the tone run through the ramp's stops, evenly spaced, faintest first.
vec3 rampAt(float t){
  float x=clamp(t,0.,1.)*(uRampCount-1.);
  int i=int(min(floor(x),uRampCount-2.));
  vec3 a=uRamp[0],b=uRamp[1];
  for(int k=1;k<5;k++)if(k==i){a=uRamp[k];b=uRamp[k+1];}
  return mix(a,b,clamp(x-float(i),0.,1.));
}
vec3 rampQuant(float t,float th){
  float x=clamp(t,0.,1.)*(uRampCount-1.);
  int i=int(min(floor(x),uRampCount-2.));
  int pick=fract(x)>th?min(int(uRampCount)-1,i+1):i;
  vec3 col=uRamp[0];
  for(int k=1;k<6;k++)if(k==pick)col=uRamp[k];
  return col;
}
// The Studio's print defaults: roughness .35, seed 7, registration .2 and its coral second ink. The screen angle is uDir (-35deg).
const float ROUGH=.35,SEED=7.;
const vec3 SECOND=vec3(.925,.404,.322);
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
/*__SURFACE_DECLS__*/
// Coverage of a signed distance given in device pixels.
float cover(float d){return clamp(.5-d,0.,1.);}
float box(vec2 p,vec2 lo,vec2 hi){vec2 a=clamp(p-lo,0.,1.)*clamp(hi-p,0.,1.);return a.x*a.y;}
float disc(vec2 p,vec2 c,float r){return r>.05?cover(length(p-c)-r):0.;}
float ellipse(vec2 p,vec2 c,vec2 r,float a){vec2 d=p-c;d=vec2(cos(a)*d.x+sin(a)*d.y,-sin(a)*d.x+cos(a)*d.y);float k=length(d/r);return cover((k-1.)*min(r.x,r.y));}
// World-anchored parallel cuts across direction d: period and width in cell heights, so lines run on from cell to cell.
float cuts(vec2 w,vec2 d,float period,float width,float px){
  if(width<=0.)return 0.;
  float proj=dot(vec2(-d.y,d.x),w);
  return cover((abs(fract(proj/period+.5)-.5)*period-width*.5)*px);
}
// Lays an ink over what is already down, multiplying where they overlap, as transparent inks do on paper.
void lay(inout vec3 rgb,inout float a,vec3 c,float k){
  float next=a+k*(1.-a);
  rgb=next>0.?(rgb*a*(1.-k)+mix(c,rgb*c,a)*k)/next:c;
  a=next;
}
vec4 drawAt(vec2 frag){
  vec2 DIR=uDir;
  // The pitch is the atlas cell, or a fractional one under cellFit 'fill', where each glyph sits centred in its stretched cell.
  vec2 cell=floor(frag/uPitch);
  vec4 ink=texelFetch(uCells,ivec2(cell),0),under=texelFetch(uUnder,ivec2(cell),0);
  vec2 local=frag-cell*uPitch;
  float coverage;
  vec3 rgb=ink.rgb;
  // Scatter and inlay: the cell's strength, read back from its ink, and the ink itself at full strength.
  float strength=1.;
  if(uFade.w>.5){
    float top=max(rgb.r,max(rgb.g,rgb.b));
    strength=uSourceColor>.5?top:clamp(top/max(max(uFade.r,max(uFade.g,uFade.b)),.004),0.,1.);
    rgb=uSourceColor>.5?rgb/max(top,.004):uFade.rgb;
  }
  if(uMark==0||uMark==17){
    float index=floor(ink.a*255.+.5);
    // Inlay shuffle: every tiled cell takes a letter from the upper charset, traded for a neighbour a few times a second, so a
    // tiled body flickers through its letters rather than banding by tone; the tile's shade still carries the tone.
    float hs=hash(cell*.917+uInlay.z*1.37);
    if(uMark==17&&uInlay.y>0.&&index>0.&&(index>=uInlay.w*.62||strength>=.2))index=clamp(max(index,ceil(uInlay.w*.62)+1.)+floor((hs-.5)*(2.*uInlay.y+1.)),ceil(uInlay.w*.62),uInlay.w-1.);
    ivec2 tile=ivec2(int(mod(index,uColumns)),int(floor(index/uColumns)));
    vec2 texel=floor(local-floor((uPitch-uCell)*.5));
    coverage=all(greaterThanEqual(texel,vec2(0.)))&&all(lessThan(texel,uCell))?texelFetch(uAtlas,tile*ivec2(uCell)+ivec2(texel),0).a:0.;
    if(uMark==17){
      // Inlay: a gapped tile in the ink, lighter the denser the cell, with its character set into it in a darker shade. Faint
      // cells keep only the character, so a shape's edge frays into specks; empty cells show a hairline grid.
      vec2 p=local+.5;
      float gap=max(1.,floor(min(uPitch.x,uPitch.y)*.08+.5));
      float plate=index>0.?smoothstep(.2,.32,strength)*box(p,vec2(0.),uPitch-gap):0.;
      // Tile and letter are the ink at two strengths over whatever ground lies below, so the inlay reads on light and dark pages:
      // the tile strengthens with the tone and the letter is cut back toward the ground.
      float face=(.18+.8*smoothstep(.05,.8,strength))*plate;
      // With shuffle on, tiles also vary a little in shade, as worn inlay does.
      if(uInlay.y>0.)face*=.8+.34*hs;
      float speck=coverage*min(1.,strength*6.)*(1.-plate);
      float grid=index>0.?0.:(1.-box(p,vec2(0.),uPitch-1.))*.035;
      float a=mix(face,face*.22,coverage*plate)+speck;
      // Accents: a few lit tiles carry a coloured letter, a tinted tile or a white glint, picked afresh with the seed.
      float ha=hash(cell*1.31+uInlay.z*.71+vec2(7.3,1.9));
      if(plate>0.&&ha<uInlay.x){
        float pick=hash(cell+uInlay.z*2.11+vec2(3.1,8.7));
        vec3 hue=pick<.16?vec3(.86,.27,.27):pick<.3?vec3(.92,.55,.2):pick<.42?vec3(.9,.78,.25):pick<.58?vec3(.35,.72,.38):pick<.72?vec3(.3,.72,.8):pick<.84?vec3(.32,.42,.92):vec3(.66,.42,.86);
        float kind=ha/uInlay.x;
        if(kind<.55){float k=coverage*plate;rgb=mix(rgb,hue,k);a=mix(a,1.,k);}
        else if(kind<.88){rgb=mix(rgb,hue,.55);}
        else{float k=coverage*plate;rgb=mix(rgb,vec3(1.),1.-k);a=mix(max(a,.96),face*.3,k);}
      }
      coverage=a>0.?a:grid;
    } else coverage*=strength;
  } else if(uMark==1){
    // Halftone: dot area follows tone, so midtones read true; edges are antialiased to one device pixel.
    float r=sqrt(ink.a)*min(uPitch.x,uPitch.y)*.5*uDotScale;
    coverage=ink.a>.003?clamp(r-length(local-uPitch*.5)+.5,0.,1.):0.;
  } else if(ink.a<=0.){
    coverage=0.;
  } else {
    float tone=ink.a,side=min(uPitch.x,uPitch.y);
    vec2 q=local/uPitch,c=uPitch*.5,p=local+.5;
    // Tiles fade with the tone in one ink, as the Studio's do; in source colour the colour already carries it.
    float fade=uSourceColor>.5?1.:tone,gap=max(.5,uPitch.x*.06),grain=hash(cell+SEED);
    vec2 w=(cell+q)*uPitch/uPitch.y;
    if(uMark==2)coverage=fade;
    else if(uMark==3)coverage=box(p,vec2(0.),uPitch-gap)*fade;
    else if(uMark==4){
      // Lego: a gapped brick, lit from above, with a raised stud ringed by its shadow.
      coverage=box(p,vec2(0.),uPitch-gap)*fade;
      rgb*=1.06-.14*q.y;
      float r=side*.28,d=length(local-c)-r,lit=clamp(dot(c-local,vec2(.6,.8))/r,-1.,1.);
      rgb=mix(rgb,mix(rgb,vec3(1.),.2+.12*lit),cover(d));
      rgb=mix(rgb,rgb*.72,cover(abs(d)-max(.5,side*.04)));
    } else if(uMark==5){
      // Voxel: an isometric cube; top, left and right faces at full, .72 and .42 strength.
      float h=.5*abs(q.x-.5);
      coverage=cover(-min(q.y-h,1.-h-q.y)*uPitch.y)*cover(-min(q.x,1.-q.x)*uPitch.x);
      coverage*=mix(q.x<.5?.72:.42,1.,cover((q.y-(.5-h))*uPitch.y))*fade;
    } else if(uMark==6){
      // Disco: a gapped mirror tile, its upper facet catching light and its lower in shade.
      coverage=box(p,vec2(0.),uPitch-gap)*fade;
      rgb=q.y<.35?mix(rgb,vec3(1.),.1+grain*.25):q.y>.65?rgb*.75:rgb;
    } else if(uMark==18){
      // Tick: a printed glow. A smooth wash carries the light; over it every cell holds one short upright tick whose strength
      // steps through four levels by a 64-level 8x8 ordered Bayer threshold, so mid tones read as a silky printed screen that melts into the core.
      float th=bayer8(ivec2(cell));
      float tw=max(1.,floor(uPitch.x*.28+.5)),tl=max(2.,floor(uPitch.y*.46+.5));
      vec2 lo=floor(c-vec2(tw,tl)*.5);
      float bar=box(p,lo,lo+vec2(tw,tl));
      float lvl=clamp(floor(tone*4.+th)/4.,0.,1.);
      float melt=1.-smoothstep(.7,.96,tone);
      float at=bar*melt*(.42+.58*lvl);
      bool ramped=uRampCount>1.5&&uSourceColor<.5;
      float aw=ramped?pow(smoothstep(.08,.88,tone),1.4):tone*tone*.92;
      vec3 W=ramped?rampAt(tone):rgb,T=ramped?rampAt(min(1.,lvl+.38)):rgb;
      float a=at+aw*(1.-at);
      rgb=a>0.?(T*at+W*aw*(1.-at))/a:W;
      coverage=a;
    } else if(uMark==19){
      // Bayer: one gapped square a cell, on or off by a 64-level 8x8 ordered threshold at two strengths, so a picture steps smoothly
      // through empty, half and full squares in the brand's tones without coarse 4x4 grid blocks.
      float th=bayer8(ivec2(cell)),g=max(1.,floor(min(uPitch.x,uPitch.y)*(1.-uDotScale)+.5));
      float lvl=tone>.5+th*.5?1.:tone>th*.5?.5:0.;
      // An empty cell keeps a small faint square, so the ground reads as a dot grid that the picture fills.
      vec2 d=floor(c-max(1.,floor(min(uPitch.x,uPitch.y)*.3))*.5);
      coverage=lvl>0.?box(p,vec2(0.),uPitch-g)*lvl:box(p,d,d+max(1.,floor(min(uPitch.x,uPitch.y)*.3)))*.35;
    } else if(uMark==20){
      // Blue noise: GPU-baked 128x128 isotropic toroidal Void-and-Cluster + radial FFT blue-noise threshold (zero 4K tiling or crosshatch).
      float th=texelFetch(uBlueNoise,ivec2(cell)&127,0).r;
      float g=uDotScale>=.98?0.:max(1.,floor(min(uPitch.x,uPitch.y)*(1.-uDotScale)+.5));
      coverage=tone>th?(g>0.?box(p,vec2(0.),uPitch-g):1.):0.;
    } else if(uMark==7){
      // Dither: a fine 64-level 8x8 Bayer screen at about five dots a cell, lit where the cell's tone passes the threshold.
      ivec2 b=ivec2(floor(frag/max(1.,floor(side/5.))));
      coverage=tone>bayer8(b)?1.:0.;
    } else if(uMark==8){
      // Hex: a flat-topped hexagon filling the cell.
      vec2 h=abs((local-c)/(uPitch*.49));
      coverage=cover(max(h.y-.866,h.x*.866+h.y*.5-.866)*side*.49)*fade;
    } else if(uMark==9){
      // LED: a round lamp with a soft halo and a specular glint, separated by an unlit matrix.
      float r=side*.39,d=length(local-c);
      coverage=max(cover(d-r),.3*exp(-pow(max(0.,d-r)/(side*.12),2.)))*fade;
      rgb=mix(rgb,vec3(1.),.35*disc(local,uPitch*vec2(.43,.4),side*.11));
    } else if(uMark==10){
      // CMYK: the cell's hue separated into offset cyan, magenta and yellow dots, each sized by its share of the tone. The
      // key screen carries the neutral share in the ink's own lightness, since a light ink on a dark page has no black.
      float top=max(rgb.r,max(rgb.g,rgb.b)),low=min(rgb.r,min(rgb.g,rgb.b));
      vec3 cmy=(top-rgb)/max(top,.001);
      float a=0.;vec3 col=vec3(1.);
      lay(col,a,vec3(top),disc(local,c,side*.48*sqrt(tone*low/max(top,.001))));
      lay(col,a,vec3(0.,1.,1.),disc(local,uPitch*vec2(.36,.36),side*.48*sqrt(tone*cmy.x)));
      lay(col,a,vec3(1.,0.,1.),disc(local,uPitch*vec2(.64,.36),side*.48*sqrt(tone*cmy.y)));
      lay(col,a,vec3(1.,1.,0.),disc(local,uPitch*vec2(.5,.66),side*.48*sqrt(tone*cmy.z)));
      rgb=col;coverage=a;
    } else if(uMark==11||uMark==16){
      // Stipple and pointillism: four jittered marks a cell, their size following the tone.
      coverage=0.;vec3 col=rgb;
      for(int m=0;m<4;m++){
        vec2 o=vec2(float(m%2),float(m/2));
        float j=hash(cell*2.+o+SEED),jy=hash(cell+o*11.+SEED+1.);
        vec2 at=((o+.5)/2.+(vec2(j,jy)-.5)*ROUGH*.28)*uPitch;
        float r=min(min(min(at.x,uPitch.x-at.x),min(at.y,uPitch.y-at.y)),side*min(.245,.21*sqrt(tone)*(1.-ROUGH*j*.35)));
        float k=uMark==11?disc(local,at,r):ellipse(local,at,vec2(r,r*.64),j*3.14159);
        if(uMark==16&&k>coverage)col=uSourceColor>.5?clamp(rgb+(j-.5)*ROUGH*.25*vec3(1.,-.4,-1.),0.,1.):rgb*(1.+(j-.5)*ROUGH*.5);
        coverage=max(coverage,k);
      }
      rgb=col;
    } else if(uMark==12||uMark==13){
      // Engraving and crosshatch: parallel cuts whose weight follows the tone; crossings join only in the darker tones.
      float cv=tone*(1.-ROUGH*grain*.3),px=uPitch.y,P=uLine.x,W=uLine.y*.72*P;
      coverage=cuts(w,DIR,P,min(.94*P,W*cv),px);
      if(uMark==13){
        coverage=max(coverage,cuts(w,vec2(-DIR.y,DIR.x),P,min(.94*P,W*max(0.,cv*1.5-.3)),px)*step(.2,cv));
        coverage=max(coverage,cuts(w,normalize(DIR+vec2(-DIR.y,DIR.x)),P,min(.94*P,W*max(0.,cv*2.-1.2)),px)*step(.6,cv));
      }
      // Sparkle: now and then a lit cell catches a small bright square, picked afresh a few times a second.
      if(uLine.z>0.&&tone>.2&&hash(cell*1.7+uInlay.z*.53)<uLine.z){float sq=max(1.,floor(side*.3+.5));vec2 lo=floor(c-sq*.5);float k=box(p,lo,lo+sq);coverage=max(coverage,k);rgb=mix(rgb,vec3(1.),k*.6);}
    } else if(uMark==14){
      // Woodblock: broad carved bands in five stepped weights, their edges wavering along the grain.
      float cv=ceil(tone*(1.-ROUGH*grain*.3)*5.)/5.,width=min(.94,.72*cv);
      float proj=dot(vec2(-DIR.y,DIR.x),w),line=floor(proj+.5),along=dot(DIR,w);
      float cut=sin(along*5.3+line*1.9+SEED)*.5+sin(along*13.1+line)*.25;
      coverage=cover((abs(proj-line)-width*.5*(1.+ROUGH*cut*.5))*uPitch.y);
    } else if(uMark==15){
      // Risograph: two offset screens, the main ink and the coral second ink, misregistered along the screen angle.
      float split=uSourceColor>.5?clamp(.5+(rgb.r-rgb.b)*.5,0.,1.):.5,r=side*min(.48,.44*sqrt(tone));
      float a=0.;vec3 col=rgb;
      lay(col,a,rgb,disc(local,c,r*sqrt(.35+(1.-split)*.65)));
      lay(col,a,SECOND,disc(local,c+DIR*.2*.38*side,r*sqrt(.3+split*.7)*(1.-ROUGH*hash(cell+SEED+13.)*.3)));
      rgb=col;coverage=a;
    } else coverage=0.;
  }
  if(uSurface>0)return vec4(rgb,coverage);
  return vec4(rgb*coverage+under.rgb*(1.-coverage),coverage+under.a*(1.-coverage));
}
void main(){
  vec2 frag=vec2(gl_FragCoord.x,uResolution.y-gl_FragCoord.y);
  if(uPost2.y>0.){
    // Curvature: the picture bows outward as on a tube, normalised so its corners stay near the frame; outside it is empty.
    vec2 q=frag/uResolution-.5;
    float k=uPost2.y*.5;
    q=q*(1.+k*dot(q,q)*vec2(1.,1.))/(1.+k*.5);
    frag=(q+.5)*uResolution;
    if(frag.x<0.||frag.y<0.||frag.x>=uResolution.x||frag.y>=uResolution.y){outColor=vec4(0.);return;}
  }
  // Glitch: a few bands of rows slip sideways, new ones a few times a second, each with its colour split apart.
  float slip=0.;
  if(uPost3.y>0.){
    float band=floor(frag.y/(uPitch.y*1.5)),step=floor(uPost2.z*6.);
    if(hash(vec2(band,step))>1.-uPost3.y*.3)slip=(hash(vec2(band,step+3.))-.5)*uResolution.x*.1*uPost3.y;
    frag.x=clamp(frag.x+slip,0.,uResolution.x-1.);
  }
  vec4 c=(uSurface<=2||uSurface>=7)?drawAt(frag):vec4(0.);
  /*__SURFACE_BODY__*/
  if(slip!=0.){
    vec2 o=vec2(max(2.,abs(slip)*.15),0.);
    vec4 r=drawAt(clamp(frag+o,vec2(0.),uResolution-1.)),b=drawAt(clamp(frag-o,vec2(0.),uResolution-1.));
    c=vec4(r.r,c.g,b.b,max(c.a,max(r.a,b.a)));
  }
  if(uPost2.x>0.){
    // Chromatic split: red and blue drawn a little apart, more toward the edges.
    vec2 q=frag/uResolution-.5,d=q*dot(q,q)*uPost2.x*uResolution.y*.08+normalize(q+1e-5)*uPost2.x*1.5;
    vec4 r=drawAt(clamp(frag+d,vec2(0.),uResolution-1.)),b=drawAt(clamp(frag-d,vec2(0.),uResolution-1.));
    c=vec4(r.r,c.g,b.b,max(c.a,max(r.a,b.a)));
  }
  if(uPost.x>0.){
    // Bloom: the cells' light, blurred through its mip chain at two radii, laid over in screen-like fashion.
    vec2 uv=frag/uPitch/vec2(textureSize(uGlow,0));
    float l=log2(max(uPost.y,.5));
    vec3 g=textureLod(uGlow,uv,l).rgb*.55+textureLod(uGlow,uv,l+1.5).rgb*.45;
    vec3 add=g*uPost.x;
    c.rgb=c.rgb+add*(1.-c.rgb*.5);
    c.a=max(c.a,min(1.,max(add.r,max(add.g,add.b))));
  }
  if(uPost.z>0.){
    // Scanlines: two thin dark bands a text row, as on a tube.
    float s=.5-.5*cos(frag.y*6.2831853*uPost2.w/uPitch.y);
    c.rgb*=1.-uPost.z*.45*s;
  }
  if(uPost.w>0.){
    // Film grain, new each frame, in the drawn light only so a transparent ground stays clear.
    float n=hash(floor(frag)+fract(uPost2.z*7.13)*vec2(91.7,37.3))-.5;
    c.rgb=clamp(c.rgb+n*uPost.w*.22*c.a,0.,1.);
  }
  if(uPost3.w>0.&&c.a>0.){
    // Tint, on the colour before its alpha: 'color' keeps each character's lightness and takes the tint's hue.
    vec3 rgb=c.rgb/c.a,t=uTint.rgb,m;
    float lum=dot(rgb,vec3(.299,.587,.114));
    if(uTint.w<.5)m=clamp(t+(lum-dot(t,vec3(.299,.587,.114))),0.,1.);
    else if(uTint.w<1.5)m=rgb*t;
    else if(uTint.w<2.5)m=1.-(1.-rgb)*(1.-t);
    else m=mix(2.*rgb*t,1.-2.*(1.-rgb)*(1.-t),step(.5,rgb));
    c.rgb=mix(rgb,m,uPost3.w)*c.a;
  }
  if(uPost3.z>0.){
    // Film dust: sparse specks and short hairs of the ink, drifting to new places twice a second.
    vec2 g=floor(frag/max(2.,uPitch.y*.2));float tt=floor(uPost2.z*2.);
    float speck=step(1.-uPost3.z*.004,hash(g+tt*vec2(17.,29.)));
    vec2 h=floor(frag/vec2(max(2.,uPitch.y*.15),uPitch.y*3.));
    float hair=step(1.-uPost3.z*.0015,hash(h+tt*vec2(5.,11.)+3.))*step(abs(fract(frag.x/max(2.,uPitch.y*.15))-.5),.18);
    float k=max(speck,hair)*.7;
    c=vec4(c.rgb+uFade.rgb*k*(1.-c.a),c.a+k*(1.-c.a));
  }
  if(uPost3.x>0.){
    // Vignette: the drawn layer fades toward the edges, so it works over a light page and a dark one alike.
    vec2 q=frag/uResolution-.5;
    c*=1.-uPost3.x*smoothstep(.18,.72,length(q*vec2(uResolution.x/uResolution.y,1.)*.75));
  }
  outColor=c;
}\`,t0=\`
uniform sampler2D uSurfSource;
uniform vec4 uSurfSourceMap;
uniform int uSurfScene;
uniform float uSurfScale;
uniform vec4 uSurfClear, uSurfClearInfo;
uniform vec4 uSurfPulse[4];
float sNoise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float sFbm(vec2 p){float v=0.,a=.5;mat2 rot=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*sNoise(p);p=rot*p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
// Exact 4-tap hardware-bilinear cubic B-spline filter (C2 smooth, strictly non-negative weights -> zero ringing or stair-stepping).
vec4 sampleSurfCubic(sampler2D tex,vec2 uv){
  vec2 sz=vec2(textureSize(tex,0));
  vec2 p=uv*sz-.5,f=fract(p),i=p-f,f2=f*f,f3=f2*f;
  vec2 w0=(1./6.)*(-f3+3.*f2-3.*f+1.);
  vec2 w1=(1./6.)*(3.*f3-6.*f2+4.);
  vec2 w2=(1./6.)*(-3.*f3+3.*f2+3.*f+1.);
  vec2 w3=(1./6.)*f3;
  vec2 s0=w0+w1,s1=w2+w3;
  vec2 t0=clamp((i-.5+w1/s0)/sz,vec2(.5)/sz,vec2(1.)-.5/sz);
  vec2 t1=clamp((i+1.5+w3/s1)/sz,vec2(.5)/sz,vec2(1.)-.5/sz);
  return (textureLod(tex,vec2(t0.x,t0.y),0.)*s0.x+textureLod(tex,vec2(t1.x,t0.y),0.)*s1.x)*s0.y
       +(textureLod(tex,vec2(t0.x,t1.y),0.)*s0.x+textureLod(tex,vec2(t1.x,t1.y),0.)*s1.x)*s1.y;
}
// Smooth 3x3 B-spline hover wake read from uUnder.b (captures Lantern, Fluid, Trail, and custom hover effects cleanly).
float sampleSurfWake(vec2 frag){
  ivec2 sz=textureSize(uUnder,0);
  vec2 p=frag/uPitch-.5,i=floor(p),f=fract(p);
  vec2 w0=(1.-f)*(1.-f)*.5,w1=.5+f-f*f,w2=f*f*.5;
  float sum=0.;
  for(int dy=-1;dy<=1;dy++){
    float wy=dy==-1?w0.y:dy==0?w1.y:w2.y;
    for(int dx=-1;dx<=1;dx++){
      float wx=dx==-1?w0.x:dx==0?w1.x:w2.x;
      ivec2 cc=clamp(ivec2(i)+ivec2(dx,dy),ivec2(0),sz-1);
      sum+=texelFetch(uUnder,cc,0).b*(wx*wy);
    }
  }
  return clamp(sum,0.,1.);
}
float generatedSurf(vec2 uv,float aspect){
  vec2 p=(uv-.5)*vec2(aspect,1.)*uSurfScale;
  float uTime=uSurfaceInfo.x;
  float t=uTime+40.,px=uPitch.y/max(1.,uResolution.y)*uSurfScale;
  float fwScale=max(1.,uPitch.y*.32);
  if(uSurfScene==1){
    float tt=uTime*.08;
    vec2 q=vec2(sFbm(p*1.6+tt),sFbm(p*1.6-tt+3.1));
    return smoothstep(.24,.84,sFbm(p*1.8+q*1.6+vec2(tt*.6,-tt*.4)));
  }
  if(uSurfScene==2){
    float r=.36,d=length(p),a=uTime*.25;
    vec3 l=normalize(vec3(cos(a)*.8,.55,sin(a)*.6+.6));
    if(d<r){
      vec3 n=normalize(vec3(p.x,-p.y,sqrt(r*r-d*d)));
      float diffuse=max(dot(n,l),0.),rim=pow(1.-n.z,2.5);
      float lon=atan(n.x,n.z)+uTime*.35,lat=asin(clamp(n.y,-1.,1.));
      float bands=.5+.25*sin(lat*14.)+.25*sin(lon*6.);
      return clamp(diffuse*.85+rim*.5+bands*.12,0.,1.);
    }
    return exp(-pow((d-r)*9.,2.))*.42;
  }
  if(uSurfScene==4){
    float tt=uTime*.045;
    vec2 q=p*1.15;
    vec2 w=vec2(sFbm(q*.7+vec2(tt,-tt*.7)),sFbm(q*.7+vec2(4.3-tt*.8,tt+1.7)));
    float n=sFbm(q+w*1.3+vec2(tt*.4,tt*.25));
    return smoothstep(.34,.74,n);
  }
  if(uSurfScene==5){
    float s=sin((dot(p,vec2(.94,.33))/.95-uTime/9.)*6.2831853);
    float c=sin((dot(p,vec2(.6,-.8))/.58-uTime/13.)*6.2831853+s*.9);
    float k=sin((dot(p,vec2(-.29,.96))/.36+uTime/17.)*6.2831853);
    return smoothstep(.26,.90,.5+.5*(s*.5+c*.35+k*.15));
  }
  if(uSurfScene==6){
    float tt=t*.12,a=0.,b=0.;
    for(int l=0;l<2;l++){
      float f=float(l),sc=5.4+f*2.4;
      vec2 q=(l==0?p:mat2(.8,-.6,.6,.8)*p)*sc;
      q+=vec2(sin(q.y*.45+tt*(1.+f*.3)),cos(q.x*.4-tt*(.8+f*.4)))*1.3;
      float v=sin(q.x+1.4*sin(q.y*.7+tt))+sin(q.y*1.1+1.2*sin(q.x*.8-tt*1.3))*.9;
      float wv=max(fwidth(v),1e-4)*fwScale;
      float line=(1.-smoothstep(.25,1.6,abs(v)/wv))*(l==0?.84:.68)+exp(-abs(v)/(wv*3.8))*.34;
      if(l==0)a=line;else b=line;
    }
    float pulse=.88+.12*sin(tt*3.+p.x*1.7-p.y*1.1);
    float light=max(a,b)+.34*min(a,b);
    return clamp(pow(max(0.,light),1.25)*pulse*.94,0.,1.);
  }
  if(uSurfScene==7){
    float tt=t*.02;
    vec2 q=p*1.15+vec2(tt,-tt*.6);
    float h=sNoise(q)*.62+sNoise(q*2.07+3.1)*.27+sNoise(q*4.3-tt+7.)*.11;
    h+=.08*sin(tt*2.+p.x*.8);
    float k=h*13.,w=max(fwidth(k),1e-4)*fwScale,d=abs(fract(k+.5)-.5)/w;
    float major=mod(floor(k+.5),5.)<.5?1.:0.;
    float line=(1.-smoothstep(.35,1.45-major*.2,d))*mix(.60,1.,major);
    float glow=exp(-d*.52)*mix(.18,.36,major);
    float relief=smoothstep(.28,.88,h)*.18;
    return clamp(relief+line*.78+glow,0.,1.);
  }
  if(uSurfScene==8){
    float tt=t*.05,a=0.;
    for(int n=0;n<3;n++){
      float f=float(n),near=f/2.;
      float x=p.x*(1.3-near*.4)+f*3.7;
      float hem=-.28+near*.3+.16*sin(x*1.3+tt*(.9+f*.25)+f*2.)+.045*sin(x*3.4-tt*1.5+f);
      float d=hem-p.y;
      float body=d>0.?exp(-d/(.14+near*.26))*(.45+.55*exp(-d/.03)):exp(-d*d/.0004);
      float fold=.5+.5*sin(x*2.1+tt*.9+f*1.7+.7*sin(x*.8-tt*.6));
      float ray=.35+.65*sNoise(vec2(p.x*22.+f*9.,tt*.7+f))*(.65+.35*sNoise(vec2(p.x*64.-f*4.,tt*1.1)));
      float layer=clamp(body*(.12+.88*fold*fold)*(.25+.75*ray)*(.4+near*.6)*4.0,0.,1.);
      a=1.-(1.-a)*(1.-layer);
    }
    return smoothstep(.10,.90,a);
  }
  if(uSurfScene==9){
    float tone=0.,g=.72;
    vec2 q=p/g,id=floor(q);
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 c=id+vec2(i,j),h=vec2(hash(c),hash(c+7.3));
      float period=5.+h.x*5.,age=fract(t*.3/period*4.+h.y);
      vec2 at=(c+.2+.6*h)*g;
      float d=length(p-at),r=age*.62;
      float rings=max(0.,cos((d-r)*34.))*exp(-pow((d-r)/.11,2.));
      tone+=rings*pow(1.-age,1.8)*smoothstep(0.,.06,age)*(.7+.3*h.x);
    }
    return clamp(tone*1.32,0.,1.);
  }
  if(uSurfScene==10){
    vec2 r=vec2(min(.46,aspect*.4),min(.34,.36/max(aspect,.01)*.5+.2));
    vec2 e=p/r;
    float d=length(e),tt=t*.07,k=min(r.x,r.y);
    float breathe=1.+.04*sin(tt*3.1);
    vec2 dir=normalize(e+vec2(1e-5,0.));
    float c1=cos(tt),s1=sin(tt),c2=cos(-tt*1.35),s2=sin(-tt*1.35);
    vec2 d1=mat2(c1,-s1,s1,c1)*dir,d2=mat2(c2,-s2,s2,c2)*dir;
    float rays=.5+.5*sNoise(d1*2.4+vec2(3.1,1.7))*(.6+.4*sNoise(d2*5.2+vec2(7.3,4.9)));
    float s=(d-breathe)*k;
    float rim=exp(-pow(s/.024,2.));
    float corona=exp(-max(0.,s)/(.11+.08*rays))*smoothstep(-.045,.015,s)*rays*smoothstep(.38,.12,s);
    return clamp(rim*(.52+.40*rays)+corona*.74,0.,1.);
  }
  if(uSurfScene==11){
    float tt=t*.05;
    vec2 a=vec2(-.3+.12*sin(tt),.07*cos(tt*1.3)),b=vec2(.3+.1*cos(tt*.8),-.06*sin(tt*1.1));
    float f=6.2831853/max(px*4.6,.004);
    float m=cos(length(p-a)*f)+cos(length(p-b)*f);
    return smoothstep(.55,1.98,m);
  }
  if(uSurfScene==12){
    float tt=t*.07,m=0.;
    for(int n=0;n<4;n++){
      float f=float(n)*1.7;
      vec2 c=vec2(.66*sin(tt*(.7+f*.13)+f),.34*cos(tt*(.9-f*.07)+f*1.3));
      float s=.3+.07*sin(tt+f);
      m+=exp(-dot(p-c,p-c)/(s*s))*(.8-float(n)*.1);
    }
    return smoothstep(.05,1.08,m);
  }
  if(uSurfScene==13){
    float tone=0.,cw=uPitch.x/max(1.,uResolution.x),ch=uPitch.y/max(1.,uResolution.y);
    float col=floor(uv.x/cw);
    float xProf=exp(-pow((fract(uv.x/cw)-.5)*2.9,2.));
    for(int n=0;n<3;n++){
      float f=float(n);
      for(int k=0;k<2;k++){
        float seed=f*13.1+float(k)*41.7,h=hash(vec2(col,seed));
        if(h<1.-(.5-f*.15))continue;
        float speed=(.045+f*.07)*(.75+.5*hash(vec2(col,seed+2.)));
        float tail=.12+f*.16,y=fract(t*speed+hash(vec2(col,seed+5.)))*(1.+tail*2.)-tail;
        float d=y-uv.y;
        if(d<0.||d>tail)continue;
        float head=exp(-pow(d/(ch*1.1),2.));
        tone=max(tone,max(head*(.65+f*.18),pow(1.-d/tail,1.6)*(.32+f*.32))*xProf);
      }
    }
    return clamp(tone,0.,1.);
  }
  if(uSurfScene==14){
    float g=.23,tt=t*.18;
    vec2 q=p/g,id=floor(q);
    vec2 pts[9];
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 c=id+vec2(i,j);
      float h=hash(c),k=hash(c+3.7);
      pts[(j+1)*3+i+1]=c+.5+.36*vec2(sin(tt*(.6+h)+h*6.28),cos(tt*(.5+k)+k*6.28));
    }
    float line=0.,star=0.,lw=max(px/g*.65,.016);
    for(int n=0;n<9;n++){
      vec2 e=q-pts[n];
      float d2=dot(e,e),tw=.82+.18*sin(tt*3.+float(n)*1.7);
      star=max(star,max(exp(-d2/(lw*lw*2.0)),.44*exp(-d2/(lw*lw*11.)))*tw);
      for(int m=n+1;m<9;m++){
        vec2 a=pts[n],ba=pts[m]-a;
        float len=length(ba);
        if(len>1.35)continue;
        float hh=clamp(dot(q-a,ba)/dot(ba,ba),0.,1.);
        float d=length(q-a-ba*hh);
        float seg=(1.-smoothstep(lw*.22,lw*.82,d))*.78+exp(-d/(lw*2.2))*.30;
        line=max(line,seg*smoothstep(1.35,.55,len));
      }
    }
    return clamp(max(line,star),0.,1.);
  }
  if(uSurfScene==15){
    float tt=t*.16;
    vec2 q=p*1.22;
    vec2 w=vec2(sNoise(q*.78+vec2(tt*.45,-tt*.32)+11.7),sNoise(q*.78+vec2(-tt*.35+7.1,tt*.42+11.7)))*.88;
    float elev=clamp(sFbm(q+w)*1.24-.08,0.,1.);
    float band=elev*8.5,wb=max(fwidth(band),.0028*uSurfScale)*fwScale,dLine=abs(fract(band+.5)-.5)/wb;
    float contour=1.-smoothstep(.32,1.4,dLine);
    float idxBand=elev*2.125,wi=max(fwidth(idxBand),.0008*uSurfScale)*fwScale,dIdx=abs(fract(idxBand+.5)-.5)/wi;
    float indexLine=1.-smoothstep(.36,1.5,dIdx);
    float terrace=smoothstep(.25,.92,elev)*.26;
    float halo=exp(-dLine*.55)*.18+exp(-dIdx*.48)*.26;
    return clamp(terrace+contour*.54+indexLine*.42+halo,0.,1.);
  }
  if(uSurfScene==16){
    float tt=t*.22;
    vec2 q=p*1.12;
    vec2 w=vec2(sFbm(q*.92+vec2(tt*.35,-tt*.22)+17.3),sFbm(q*.92+vec2(-tt*.25+4.8,tt*.31+17.3)));
    float flow=q.x*1.48+q.y*.86+w.x*2.35+w.y*1.65-tt*.62;
    float fold=sin(flow*2.6)*.65+cos((q.x*.92-q.y*1.28+w.y*2.25)*2.2+tt*.48)*.35;
    float body=smoothstep(-.22,.76,fold)*.58;
    float crest=exp(-pow((fold-.62)/.18,2.))*.58;
    return clamp(body+crest,0.,1.);
  }
  if(uSurfScene==17){
    float tt=t*.30;
    vec2 ca=vec2(-.24+.16*cos(tt*.42+1.9),-.06+.16*sin(tt*.34+1.9));
    vec2 cb=vec2(.24+.18*sin(tt*.31+3.2),.06+.16*cos(tt*.39+2.5));
    float dA=length(p-ca),dB=length(p-cb);
    float rA=.5+.5*cos(dA*19.-tt*1.5),rB=.5+.5*cos(dB*16.+tt*1.2);
    float moire=abs(rA-rB);
    float carrier=(rA*.55+rB*.45)*.45+moire*.64;
    float c45=.70710678;
    vec2 rp=mat2(c45,-c45,c45,c45)*p;
    float screen=.92+.08*cos(rp.x*42.)*cos(rp.y*42.);
    float env=smoothstep(1.35,.22,min(dA,dB));
    return clamp(smoothstep(.16,.92,carrier*screen)*(.38+.62*env),0.,1.);
  }
  return 0.;
}\`,r0=\`
  {
    vec2 uv=frag/max(vec2(1.),uResolution);
    float aspect=uResolution.x/max(1.,uResolution.y);
    float rawVal=0.;
    if(uSurfScene==0){
      vec2 s=uv*uSurfSourceMap.xy+uSurfSourceMap.zw;
      bool inside=!(s.x<0.||s.y<0.||s.x>1.||s.y>1.);
      rawVal=inside?dot(sampleSurfCubic(uSurfSource,s).rgb,vec3(.2126,.7152,.0722)):0.;
    } else if(uSurfScene!=3){
      rawVal=generatedSurf(uv,aspect);
    }
    float wake=sampleSurfWake(frag);
    float pulseAdd=0.;
    for(int i=0;i<4;i++){
      if(uSurfPulse[i].w<=0.)continue;
      float dist=length((uv-uSurfPulse[i].xy)*vec2(aspect,1.)),front=uSurfPulse[i].z*.95;
      float ring=exp(-pow((dist-front)/.085,2.))*uSurfPulse[i].w*exp(-uSurfPulse[i].z*.9);
      pulseAdd+=ring*.82;
    }
    float calm=1.;
    if(uSurfClear.z>0.){
      vec2 half_=uSurfClear.zw*.5*vec2(aspect,1.),q=(uv-uSurfClear.xy-uSurfClear.zw*.5)*vec2(aspect,1.);
      float dz;
      if(uSurfClearInfo.y>.5){vec2 e=abs(q)-half_;dz=length(max(e,0.))+min(max(e.x,e.y),0.);}
      else dz=(length(q/max(half_,vec2(1e-4)))-1.)*min(half_.x,half_.y);
      calm=mix(.12,1.,smoothstep(-.04,max(.06,uSurfClearInfo.x),dz));
    }
    float val=clamp(rawVal*calm+(wake*.60+pulseAdd)*mix(calm,1.,uSurfClearInfo.z),0.,1.);
    float ridge=clamp(length(vec2(dFdx(val),dFdy(val)))*max(2.5,uPitch.y*.48),0.,1.);
    vec3 ground=uRampCount>1.5?uRamp[0]:vec3(.102,.102,.110);
    vec3 peak=uRampCount>1.5?rampAt(1.):vec3(.96);
    float tCol=clamp(val,0.,1.);
    vec3 palCol=uRampCount>1.5?rampAt(tCol):mix(ground,peak,tCol);
    if(uSurface==1){
      vec3 bg=surfThermalGrain(ground,gl_FragCoord.xy,uSurfaceInfo.y,uSurfaceInfo.x,.042);
      vec3 gCol=uRampCount>1.5?mix(rampAt(clamp(tCol*1.06+.10,.14,1.)),peak,clamp(ridge*.24+wake*.35,0.,.55)):mix(c.rgb,peak,clamp(wake*.35,0.,.55));
      float vis=smoothstep(.02,.12,val+wake*.45+c.a*.25);
      c=vec4(mix(bg,gCol,clamp(c.a*1.15,0.,1.)*vis),1.);
    } else if(uSurface==2){
      vec3 base=mix(palCol,peak,clamp(ridge*.20+wake*.26,0.,.45)*smoothstep(.08,.55,val));
      base=surfThermalGrain(base,gl_FragCoord.xy,uSurfaceInfo.y,uSurfaceInfo.x,.045);
      vec3 rInk=uRampCount>1.5?mix(rampAt(clamp(tCol+.22,.25,1.)),peak,smoothstep(.42,.92,tCol)*.62):peak;
      float mask=clamp(c.a*smoothstep(.09,.44,val+ridge*.28+wake*.42),0.,1.);
      c=vec4(mix(base,rInk,mask*.88),1.);
    } else if(uSurface==3){
      vec3 base=mix(palCol,peak,clamp(ridge*.18+wake*.24,0.,.42)*smoothstep(.10,.60,val));
      c=vec4(surfThermalGrain(base,gl_FragCoord.xy,uSurfaceInfo.y,uSurfaceInfo.x,.082),1.);
    } else if(uSurface==4){
      vec3 base=mix(palCol,peak,clamp(ridge*.24+wake*.28,0.,.50)*smoothstep(.10,.62,val));
      c=vec4(surfThermalGrain(base,gl_FragCoord.xy,uSurfaceInfo.y,uSurfaceInfo.x,.012),1.);
    } else if(uSurface==5){
      float pitch=max(1.5,uPitch.y/max(1.,uSurfaceInfo.y)*.22);
      vec2 px=gl_FragCoord.xy/max(1.,uSurfaceInfo.y);
      float b=bayer8(ivec2(floor(px/pitch)));
      vec3 col=uRampCount>1.5?rampQuant(tCol,b):mix(ground,peak,step(b,tCol));
      c=vec4(col,1.);
    } else if(uSurface==6){
      float pitch=max(4.,uPitch.y/max(1.,uSurfaceInfo.y)*.62);
      vec2 px=gl_FragCoord.xy/max(1.,uSurfaceInfo.y);
      float c45=.70710678;
      vec2 rot=mat2(c45,-c45,c45,c45)*px;
      float r=length(fract(rot/pitch)-.5);
      float rad=sqrt(clamp(tCol,0.,.96))*.50;
      float dotMask=smoothstep(rad+.06,rad-.06,r)*smoothstep(.03,.12,tCol);
      vec3 inkCol=uRampCount>1.5?rampAt(clamp(tCol*.92+.16,.18,1.)):peak;
      c=vec4(mix(ground,inkCol,dotMask),1.);
    } else if(uSurface>=7){
      // Unified Physically-Based Luxury Optical Materials across ALL 25 Backgrounds, GlyphFields & 3D Globes!
      // uSurface: 7=Liquid Mercury, 8=Prismatic Glass, 9=24K Gold Foil, 10=Kinetic Silk
      vec2 cellUv=fract(frag/max(vec2(1.),uPitch));
      vec2 pCell=cellUv*2.-1.;
      vec2 gVal=vec2(dFdx(val),dFdy(val))*max(4.5,uPitch.y*1.25);
      vec3 Nmacro=normalize(vec3(-gVal.x,-gVal.y,1.));
      vec2 capBox=abs(pCell)-vec2(.76,.80);
      float capSdf=length(max(capBox,0.))+min(max(capBox.x,capBox.y),0.)-.14;
      float pillMask=1.-smoothstep(-.08,.06,capSdf);
      float domeZ=sqrt(max(.08,1.-dot(pCell*.72,pCell*.72)));
      vec3 Ndome=normalize(vec3(pCell.x*.85,pCell.y*.85,domeZ));
      float lTime=uSurfaceInfo.x*.55;
      vec2 lightPos=vec2(.5+cos(lTime)*.28,.36+sin(lTime*.72)*.18);
      vec3 V=normalize(vec3((.5-uv.x)*.35,(.5-uv.y)*.35,1.));
      vec3 L1=normalize(vec3((lightPos.x-uv.x)*2.2,(lightPos.y-uv.y)*2.2,.68));
      vec3 L2=normalize(vec3(-.72,-.48,.50));
      float shaped=pow(clamp(val,0.,1.),.85);
      float gMask=clamp(c.a*1.15,0.,1.);
      vec3 basePal=uRampCount>1.5?palCol:mix(vec3(.22,.24,.28),vec3(.96,.97,1.),shaped);
      if(uSurface==7){
        // 7: Liquid Mercury Chrome \\u2014 molten sculpted silver capsules + studio softbox reflections + laser-etched glyphs
        float beadRad=mix(.36,.96,smoothstep(.04,.56,shaped));
        vec2 bp=pCell/max(.25,beadRad);
        float beadM=1.-smoothstep(.86,1.02,length(bp*vec2(1.,.88)));
        float molten=clamp(max(beadM,smoothstep(.20,.62,shaped)*.98),0.,1.);
        vec3 N=normalize(Nmacro*.85+normalize(vec3(bp*.78*beadM,1.))*mix(.65,.26,smoothstep(.35,.85,shaped)));
        vec3 R=reflect(-V,N);
        float fres=pow(1.-max(.02,dot(N,V)),3.4);
        float strip1=smoothstep(.58,.94,R.y)*smoothstep(.58,.08,abs(R.x-.16));
        float strip2=smoothstep(.50,.92,dot(normalize(R),normalize(vec3(-.68,.44,.58))));
        float horz=exp(-abs(R.y+.06)*12.)*(.45+.55*abs(R.x));
        vec3 chromeTint=mix(vec3(.90,.93,.99),basePal,.22);
        vec3 env=(mix(vec3(.04,.045,.058),vec3(.20,.22,.26),clamp(R.y*.5+.5,0.,1.))+vec3(1.25)*strip1*.95+vec3(1.08,1.05,1.)*strip2*.85+vec3(.94,.97,1.)*horz*.42)*chromeTint;
        float spec1=pow(max(0.,dot(N,normalize(V+L1))),42.)*1.55;
        float spec2=pow(max(0.,dot(N,normalize(V+L2))),22.)*.58;
        vec3 metal=env*(.35+1.25*shaped)+vec3(1.)*spec1*(.38+.85*shaped)+vec3(.74,.86,1.)*spec2+vec3(.96,.98,1.)*fres*.62*shaped;
        vec3 etched=mix(metal*.26,vec3(1.,.99,.98)*(.75+.50*shaped),smoothstep(.52,.92,shaped));
        vec3 body=mix(metal,etched,gMask*.65)+vec3(1.)*gMask*fres*.35;
        vec3 bg=vec3(.018,.020,.026)+env*.55*gMask*smoothstep(.02,.18,shaped+ridge*.25);
        c=vec4(clamp(mix(bg,body,molten),0.,1.),1.);
      } else if(uSurface==8){
        // 8: Prismatic Crystal Glass \\u2014 fluted optical crystal tiles + Cauchy spectral dispersion + frosted glyphs
        vec2 facet=sign(pCell)*smoothstep(.54,.96,abs(pCell));
        vec3 N=normalize(Nmacro*.65+vec3(facet*.92+pCell*.28,1.));
        float fres=pow(1.-max(.02,dot(N,V)),3.1);
        float bevel=smoothstep(.62,.94,max(abs(pCell.x),abs(pCell.y)));
        float phase=dot(facet,normalize(lightPos-uv+vec2(.001)))*3.14159+(uv.x-uv.y)*4.+uSurfaceInfo.x*.5;
        vec3 spectral=.5+.5*cos(phase+vec3(0.,2.094,4.188));
        vec3 core=mix(basePal,basePal*vec3(1.18,1.02,1.24),.32)*(.28+1.12*shaped);
        float dSpec=pow(max(0.,dot(N,normalize(V+L1))),58.)*1.65;
        float rSpec=pow(max(0.,dot(N,normalize(V+L2))),28.)*.65;
        vec3 frosted=mix(core*1.45+vec3(.18,.22,.28),vec3(1.,.99,1.),.35+.35*fres);
        vec3 tile=mix(core,frosted,gMask*(.45+.45*shaped))+spectral*(bevel*.45+gMask*.28)*(.28+.78*shaped)+vec3(1.)*(dSpec*(.30+.70*bevel+.45*gMask)+rSpec*.45);
        float pres=pillMask*smoothstep(.02,.20,shaped+ridge*.32+wake*.35);
        c=vec4(clamp(mix(vec3(.015,.018,.028)+core*.14,tile,pres),0.,1.),1.);
      } else if(uSurface==9){
        // 9: 24K Gold Foil \\u2014 blind-embossed obsidian cotton paper + anisotropic brushed 24K gold plates & intaglio glyphs
        float gr=hash(floor(frag*.8))*.024-.012;
        vec3 paper=vec3(.052,.046,.042)+gr;
        paper*=(.78+.42*clamp(dot(Nmacro,L1)*.5+.5,0.,1.));
        float brush=(hash(vec2(floor(frag.y*.8),floor(frag.x*.16)))-.5)*.22;
        vec3 N=normalize(Nmacro*.75+Ndome*.35+vec3(brush*.3,brush,0.));
        float fres=pow(1.-max(.02,dot(N,V)),3.2);
        vec3 H=normalize(V+L1);
        float specG=pow(max(0.,dot(N,H)),36.)*1.25+pow(max(0.,dot(N,normalize(V+L2))),18.)*.45;
        vec3 gDeep=vec3(.36,.24,.08),gRich=vec3(.90,.72,.34),gHot=vec3(1.,.95,.76);
        vec3 gold=mix(gDeep,gRich,clamp(.30+shaped*.68+max(0.,dot(N,L1))*.35,0.,1.));
        gold=mix(gold,gHot,clamp(specG*.58+fres*.35,0.,1.));
        float plateCov=pillMask*smoothstep(.34,.74,shaped);
        float glyphCov=gMask*smoothstep(.04,.22,shaped+ridge*.28+wake*.30);
        vec3 plateInt=mix(gold,gold*.42+gHot*.20,gMask*.56);
        vec3 stamped=mix(paper,plateInt,plateCov*.92);
        stamped=mix(stamped,gold,glyphCov*(1.-plateCov*.65));
        c=vec4(clamp(stamped,0.,1.),1.);
      } else {
        // 10: Kinetic Silk \\u2014 contour-flowing woven iridescent satin threads + engraved micro-typography
        float ang=atan(gVal.y,gVal.x)+1.5707963;
        float ca=cos(ang),sa=sin(ang);
        float wave=sin((uv.x*ca+uv.y*sa)*92.+sin((uv.x*-sa+uv.y*ca)*18.-uSurfaceInfo.x*1.2)*1.4)*.5+.5;
        float threads=pow(wave,1.55);
        vec3 tangV=normalize(vec3(ca,sa,.08));
        float tdh=dot(tangV,normalize(V+L1));
        float sinTH=sqrt(max(0.,1.-tdh*tdh));
        float sheen=pow(sinTH,14.)*1.25;
        float broad=pow(sinTH,3.2)*.55;
        vec3 pearl=.86+.14*cos(dot(Nmacro,V)*4.+ang*.7+uSurfaceInfo.x*.3+vec3(.2,1.1,2.3));
        vec3 tBase=mix(vec3(shaped),basePal,.72)*pearl;
        vec3 bed=tBase*(.22+.62*threads*(.4+.6*broad))*smoothstep(.03,.52,shaped)+pearl*sheen*threads*.42*shaped;
        vec3 glCol=tBase*(.58+.78*broad+.42*max(0.,dot(Nmacro,L1)))+mix(vec3(1.,.98,.95),pearl,.4)*sheen*(.42+.62*shaped);
        c=vec4(clamp(mix(vec3(.018,.020,.028)+bed,glCol,gMask*smoothstep(.02,.14,shaped+ridge*.25)),0.,1.),1.);
      }
    }
  }\`,ss=new Map;function Rr(e,t=!1,r=0){let n=\`\${e}\${t?"p":""}s\${r}\`,s=ss.get(n);return s||(s=e0.replace("uniform int uMark;",\`const int uMark=\${e};\`).replace("uniform int uSurface;",\`const int uSurface=\${r};\`).replace("/*__SURFACE_DECLS__*/",r>0?t0:"").replace("/*__SURFACE_BODY__*/",r>0?r0:""),t||(s=s.replace("uniform vec4 uPost, uPost2;","const vec4 uPost=vec4(0.), uPost2=vec4(0.,0.,0.,2.);").replace("uniform vec4 uPost3, uTint;","const vec4 uPost3=vec4(0.), uTint=vec4(0.);")),ss.set(n,s)),s}function a0(e={}){return ir({name:"hover-gravity",params:{radius:e.radius??.16,strength:e.strength??1},displace:\`
      vec2 away = (uv - pointer) * vec2(aspect, 1.);
      float r = length(away) + 1e-4, R = params.radius;
      // Light passing the well is pulled in, so each cell shows what lies nearer the pointer.
      at -= (away / r) / vec2(aspect, 1.) * R * .55 * params.strength * pointerOn * (R * R) / (r * r + R * R * .3);
    \`,shade:\`
      float r = length((uv - pointer) * vec2(aspect, 1.)), R = params.radius;
      float core = (1. - smoothstep(R * .3, R * .42, r)) * pointerOn;
      float rim = exp(-pow((r - R * .47) / (R * .085), 2.)) * pointerOn * params.strength;
      tone = max(tone * (1. - core), rim * .9);
    \`})}function n0(e={}){return ir({name:"hover-ripple",params:{radius:e.radius??.28,strength:e.strength??.7,speed:e.speed??5},animate:!0,displace:\`
      vec2 away = (uv - pointer) * vec2(aspect, 1.);
      float r = length(away) + 1e-4;
      float wave = sin(r * 52. - time * params.speed) * exp(-r / params.radius * 2.2) * pointerOn * motion;
      at += (away / r) / vec2(aspect, 1.) * wave * .012 * params.strength;
    \`,shade:\`
      float r = length((uv - pointer) * vec2(aspect, 1.));
      float wave = sin(r * 52. - time * params.speed) * exp(-r / params.radius * 2.2) * pointerOn;
      tone = clamp(tone + wave * .45 * params.strength, 0., 1.);
    \`})}function o0(e={}){return ir({name:"hover-scatter",params:{radius:e.radius??.2,strength:e.strength??1,steps:e.steps??5},animate:!0,shade:\`
      float r = length((uv - pointer) * vec2(aspect, 1.));
      float k = smoothstep(params.radius, 0., r) * pointerOn * params.strength;
      float roll = hash(cell + floor(time * 14.) * motion);
      glyph += floor((roll - .5) * 2. * params.steps * k + .5);
      tone = clamp(tone + k * (.18 + .3 * roll), 0., 1.);
    \`})}var us={gravity:a0,ripple:n0,scatter:o0};var fs=\`
      vec2 e = cellUv * 1.25;
      const vec3 Y = vec3(.2126, .7152, .0722);
      float hl = dot(sourceBlur(uv - vec2(e.x, 0.), 1.), Y), hr = dot(sourceBlur(uv + vec2(e.x, 0.), 1.), Y);
      float hu = dot(sourceBlur(uv - vec2(0., e.y), 1.), Y), hd = dot(sourceBlur(uv + vec2(0., e.y), 1.), Y);
      vec3 n = normalize(vec3((hl - hr) * 2.6 * params.relief + normal.x * .9, (hu - hd) * 2.6 * params.relief + normal.y * .9, 1.));\`,s0={"liquid-glass":{params:{radius:.22,strength:1.42,dispersion:.41,tint:.27},displace:\`
      vec2 d = (uv - pointer) * vec2(aspect, 1.), v = velocity * vec2(aspect, 1.);
      float sp = length(v);
      vec2 dir = sp > 1e-3 ? v / sp : vec2(1., 0.);
      vec2 q = vec2(dot(d, dir) / (1. + min(sp * .5, .7)), dot(d, vec2(-dir.y, dir.x)));
      float r = length(q) / params.radius, dome = sqrt(max(0., 1. - r * r));
      at -= (uv - pointer) * (1. - smoothstep(.0, 1., r)) * (.3 + .3 * dome) * params.strength * pointerOn;\`,shade:\`
      vec2 d = (uv - pointer) * vec2(aspect, 1.), v = velocity * vec2(aspect, 1.);
      float sp = length(v);
      vec2 dir = sp > 1e-3 ? v / sp : vec2(1., 0.);
      vec2 q = vec2(dot(d, dir) / (1. + min(sp * .5, .7)), dot(d, vec2(-dir.y, dir.x)));
      float r = length(q) / params.radius, dome = sqrt(max(0., 1. - r * r));
      float inside = (1. - smoothstep(.86, 1., r)) * pointerOn, rim = exp(-pow((r - .93) / .085, 2.)) * pointerOn;
      vec3 nrm = normalize(vec3(r > 1e-4 ? q / length(q) * min(r, 1.) : vec2(0.), dome + .05));
      float spec = pow(max(0., dot(nrm, normalize(vec3(-.42, -.58, .7)))), 28.) * inside;
      // The rim splits light: red outside, blue inside, as a lens edge does.
      vec2 radial = uv - pointer;
      float off = params.dispersion * .05;
      vec3 split = vec3(source(uv + radial * off).r, source(uv).g, source(uv - radial * off).b);
      float hue = clamp(r * 1.6 - .9, 0., 1.);
      vec3 fringe = mix(vec3(.25, .55, 1.), vec3(1., .42, .62), hue);
      float shadow = exp(-pow((r - 1.12) / .1, 2.)) * pointerOn;
      tone = clamp(tone * (1. + .3 * inside) * (1. - .45 * shadow * params.strength) + (rim * .75 + spec * 1.5) * params.strength, 0., 1.);
      ink = mix(mix(split * 1.35, fringe, .6), vec3(1.), clamp(spec * 1.5, 0., 1.));
      inkAmount = clamp((rim + spec * 1.2) * params.tint * 1.6, 0., 1.);\`},"gold-burnish":{params:{radius:.24,strength:1,tint:.6,relief:.73},shade:\`\${fs}
      vec3 L = normalize(vec3((pointer - uv) * vec2(aspect, 1.), .28));
      float diff = max(0., dot(n, L)), spec = pow(max(0., dot(n, normalize(L + vec3(0., 0., 1.)))), 14.);
      float brush = .72 + .28 * noise(vec2(uv.y * 520., uv.x * 9.));
      float k = exp(-pow(length((uv - pointer) * vec2(aspect, 1.)) / params.radius, 2.)) * pointerOn * params.strength;
      tone = clamp(tone * (1. + .35 * k) + k * (spec * 1.3 * brush + (diff - .5) * .45), 0., 1.);
      ink = mix(vec3(.8, .55, .17), vec3(1., .93, .7), clamp(spec * 1.4, 0., 1.));
      inkAmount = clamp(k * params.tint * (.75 + .5 * spec) * 1.3, 0., 1.);\`},"studio-light":{params:{radius:.42,strength:.62,relief:.75,height:.57},shade:\`\${fs}
      vec3 L = normalize(vec3((pointer - uv) * vec2(aspect, 1.), params.height));
      float diff = dot(n, L), spec = pow(max(0., dot(n, normalize(L + vec3(0., 0., 1.)))), 48.);
      float k = smoothstep(params.radius * 1.6, 0., length((uv - pointer) * vec2(aspect, 1.))) * pointerOn * params.strength;
      tone = clamp(mix(tone, tone * (.3 + 1.25 * max(0., diff)) + spec * .9, k), 0., 1.);\`},"silk-fold":{params:{radius:.27,strength:.89,folds:.58,tint:.29},displace:\`
      vec2 d = (uv - pointer) * vec2(aspect, 1.);
      float k = exp(-dot(d, d) / (params.radius * params.radius)) * pointerOn;
      float sp = min(length(velocity), 3.);
      vec2 dir = sp > 1e-3 ? velocity / length(velocity) : vec2(0.), perp = vec2(-dir.y, dir.x);
      float fold = sin(dot(d, perp) * 42. * params.folds + time * 1.6 * motion);
      at -= (dir * min(sp, 1.5) * .012 + perp * fold * .005 * min(1., sp + .2)) * k * params.strength;\`,shade:\`
      vec2 d = (uv - pointer) * vec2(aspect, 1.);
      float k = exp(-dot(d, d) / (params.radius * params.radius)) * pointerOn;
      float sp = min(length(velocity), 3.);
      vec2 dir = sp > 1e-3 ? velocity / length(velocity) : vec2(0.), perp = vec2(-dir.y, dir.x);
      float fold = sin(dot(d, perp) * 42. * params.folds + time * 1.6 * motion);
      float sheen = pow(fold * .5 + .5, 3.) * k * min(1., sp * .8 + .15) * params.strength;
      tone = clamp(tone + sheen * .9 - (1. - fold) * .06 * k, 0., 1.);
      ink = mix(vec3(.78, .74, .92), vec3(1., .97, .93), fold * .5 + .5);
      inkAmount = clamp(sheen * params.tint * 2.4, 0., 1.);\`}},lr=e=>\`
      for (int i = 0; i < 4; i++) {
        vec4 t = tapAt(i);
        if (t.w <= 0.) continue;
        vec2 d = (uv - t.xy) * vec2(aspect, 1.);
        float r = length(d) + 1e-4;
        \${e}
      }\`,i0={"liquid-glass":{params:{speed:1.16,width:.04,strength:1.16,tint:.64},displace:lr(\`
        float x = (r - t.z * params.speed) / params.width;
        float w = -x * exp(-x * x) * t.w * exp(-t.z * 1.4);
        at += (d / r) / vec2(aspect, 1.) * w * params.width * .7 * params.strength * motion;\`),shade:\`
      float crestAll = 0., glint = 0., hueAll = 0.;\${lr(\`
        float x = (r - t.z * params.speed) / params.width;
        float fade = t.w * exp(-t.z * 1.4);
        float crest = exp(-x * x) * fade;
        crestAll += crest; hueAll += x * crest;
        glint += pow(max(0., dot(d / r, normalize(vec2(-.6, -.8)))), 3.) * crest * smoothstep(.4, 0., abs(x + .35));\`)}
      float h = clamp(hueAll / max(crestAll, 1e-3) * .5 + .5, 0., 1.);
      tone = clamp(tone + (crestAll * .8 + glint * 1.4) * params.strength, 0., 1.);
      ink = mix(mix(vec3(1., .45, .6), vec3(.3, .6, 1.), h), vec3(1.), clamp(glint, 0., 1.));
      inkAmount = clamp(crestAll * params.tint * 1.5 + glint * .6, 0., 1.);\`},"gold-bloom":{params:{speed:.46,width:.04,strength:.84,tint:1.06,depthBend:1.78},shade:\`
      float bloom = 0., crestAll = 0.;\${lr(\`
        vec4 td = depthAt(t.xy);
        float geo = r + abs(depth - td.r) * params.depthBend * .35 + abs(subject - td.a) * .12;
        float front = t.z * params.speed, fade = t.w * exp(-t.z * 1.25);
        float crest = exp(-pow((geo - front) / params.width, 2.)) * fade;
        crestAll += crest;
        bloom += crest + smoothstep(front, front - params.width * 4., geo) * exp(-t.z * 2.2) * t.w * .35;\`)}
      float spark = step(.86, hash(cell + floor(time * 18.))) * crestAll;
      tone = clamp(tone * (1. + bloom * .6) + (bloom * .85 + spark * .7) * params.strength, 0., 1.);
      glyph += floor(crestAll * 2. + .5);
      ink = mix(vec3(.74, .5, .16), vec3(1., .9, .6), clamp(crestAll + spark, 0., 1.));
      inkAmount = clamp(bloom * params.tint * 1.5, 0., 1.);\`},"ink-drop":{params:{size:.37,life:3.03,strength:.71,tint:.43},shade:\`
      float blot = 0., edge = 0.;\${lr(\`
        float grow = params.size * (1. - exp(-t.z * 2.6));
        float ragged = grow * (1. + (fbm(uv * 11. + t.xy * 17.) - .5) * .55);
        float fade = t.w * exp(-pow(t.z / params.life, 2.));
        float b = smoothstep(ragged, ragged - .025, r) * fade;
        blot = max(blot, b);
        edge = max(edge, exp(-pow((r - ragged) / .012, 2.)) * fade);\`)}
      tone = clamp(mix(tone, max(tone, .9), blot * params.strength) + edge * .25, 0., 1.);
      glyph += floor(blot * 2. + .5);
      ink = mix(vec3(.1, .2, .78), vec3(.04, .08, .4), edge);
      inkAmount = clamp(max(blot, edge) * params.tint, 0., 1.);\`},"silk-sweep":{params:{speed:.37,width:.18,strength:.63,tint:.45,depthBend:1.07},shade:\`
      float band = 0.;\${lr(\`
        vec4 td = depthAt(t.xy);
        float geo = r + abs(depth - td.r) * params.depthBend * .3;
        float x = (geo - t.z * params.speed) / params.width;
        band += exp(-x * x) * t.w * exp(-t.z * 1.1) * (x < 0. ? 1. : .6);\`)}
      float threads = .65 + .35 * sin((uv.x * aspect + uv.y) * 260. + noise(uv * 40.) * 6.);
      tone = clamp(tone * (1. + band * .5) + band * threads * 1. * params.strength, 0., 1.);
      ink = mix(vec3(.82, .8, .96), vec3(1., .98, .95), threads);
      inkAmount = clamp(band * params.tint * 1.8, 0., 1.);\`},"glyph-decode":{params:{speed:.38,width:.05,strength:.6,steps:9},shade:\`
      float ringAll = 0.;\${lr(\`
        float x = (r - t.z * params.speed) / params.width;
        ringAll += exp(-x * x * (x > 0. ? 3. : .6)) * t.w * exp(-t.z * 1.2);\`)}
      float roll = hash(cell + floor(time * 22.) * motion);
      glyph += floor((roll - .5) * 2. * params.steps * clamp(ringAll, 0., 1.) * params.strength + .5);
      tone = clamp(tone + ringAll * (.25 + .55 * roll) * params.strength, 0., 1.);\`}},l0=new Set(["hover-gold-burnish","hover-studio-light","tap-gold-bloom","tap-silk-sweep"]),cr=new Map,ds=(e,t)=>(cr.has(e)||cr.set(e,ir({name:e,params:{...t.params},displace:t.displace,shade:t.shade,depth:l0.has(e)})),cr.get(e));function hs(e){let t=\`hover-\${e}\`;return e==="gravity"||e==="ripple"||e==="scatter"?(cr.has(t)||cr.set(t,us[e]()),cr.get(t)):ds(t,s0[e])}var ms=e=>ds(\`tap-\${e}\`,i0[e]);var c0=["gravity","ripple","scatter","liquid-glass","gold-burnish","studio-light","silk-fold"],u0=["liquid-glass","gold-bloom","ink-drop","silk-sweep","glyph-decode"],Cn=e=>c0.includes(e),pa=e=>u0.includes(e);var St=\`#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec2 uTexel;
out vec4 outColor;
vec2 here(){return gl_FragCoord.xy*uTexel;}
\`,f0=St+\`
uniform sampler2D uVelocity;
uniform vec2 uFrom, uTo, uForce;
uniform float uAspect, uRadius;
float segment(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-8),0.,1.);return length(pa-ba*h);}
void main(){
  vec2 uv=here(),scale=vec2(uAspect,1.);
  float d=segment(uv*scale,uFrom*scale,uTo*scale);
  outColor=vec4(texture(uVelocity,uv).xy+uForce*exp(-d*d/(uRadius*uRadius)),0.,1.);
}\`,d0=St+\`
uniform sampler2D uVelocity;
void main(){
  vec2 uv=here();
  float l=texture(uVelocity,uv-vec2(uTexel.x,0.)).y,r=texture(uVelocity,uv+vec2(uTexel.x,0.)).y;
  float t=texture(uVelocity,uv+vec2(0.,uTexel.y)).x,b=texture(uVelocity,uv-vec2(0.,uTexel.y)).x;
  outColor=vec4(.5*(r-l-t+b),0.,0.,1.);
}\`,h0=St+\`
uniform sampler2D uVelocity, uCurl;
uniform float uStrength, uDt;
void main(){
  vec2 uv=here();
  float l=texture(uCurl,uv-vec2(uTexel.x,0.)).x,r=texture(uCurl,uv+vec2(uTexel.x,0.)).x;
  float t=texture(uCurl,uv+vec2(0.,uTexel.y)).x,b=texture(uCurl,uv-vec2(0.,uTexel.y)).x,c=texture(uCurl,uv).x;
  vec2 force=.5*vec2(abs(t)-abs(b),abs(r)-abs(l));
  force=force/(length(force)+1e-4)*uStrength*c;
  force.y=-force.y;
  outColor=vec4(clamp(texture(uVelocity,uv).xy+force*uDt,-1000.,1000.),0.,1.);
}\`,m0=St+\`
uniform sampler2D uVelocity;
void main(){
  vec2 uv=here(),c=texture(uVelocity,uv).xy;
  float l=texture(uVelocity,uv-vec2(uTexel.x,0.)).x,r=texture(uVelocity,uv+vec2(uTexel.x,0.)).x;
  float t=texture(uVelocity,uv+vec2(0.,uTexel.y)).y,b=texture(uVelocity,uv-vec2(0.,uTexel.y)).y;
  if(uv.x-uTexel.x<0.)l=-c.x;
  if(uv.x+uTexel.x>1.)r=-c.x;
  if(uv.y+uTexel.y>1.)t=-c.y;
  if(uv.y-uTexel.y<0.)b=-c.y;
  outColor=vec4(.5*(r-l+t-b),0.,0.,1.);
}\`,p0=St+\`
uniform sampler2D uSource;
uniform float uAmount;
void main(){outColor=vec4(texture(uSource,here()).x*uAmount,0.,0.,1.);}\`,g0=St+\`
uniform sampler2D uPressure, uDivergence;
void main(){
  vec2 uv=here();
  float l=texture(uPressure,uv-vec2(uTexel.x,0.)).x,r=texture(uPressure,uv+vec2(uTexel.x,0.)).x;
  float t=texture(uPressure,uv+vec2(0.,uTexel.y)).x,b=texture(uPressure,uv-vec2(0.,uTexel.y)).x;
  outColor=vec4((l+r+b+t-texture(uDivergence,uv).x)*.25,0.,0.,1.);
}\`,v0=St+\`
uniform sampler2D uPressure, uVelocity;
void main(){
  vec2 uv=here();
  float l=texture(uPressure,uv-vec2(uTexel.x,0.)).x,r=texture(uPressure,uv+vec2(uTexel.x,0.)).x;
  float t=texture(uPressure,uv+vec2(0.,uTexel.y)).x,b=texture(uPressure,uv-vec2(0.,uTexel.y)).x;
  outColor=vec4(texture(uVelocity,uv).xy-vec2(r-l,t-b),0.,1.);
}\`,x0=St+\`
uniform sampler2D uVelocity;
uniform float uDt, uDissipation;
void main(){
  vec2 uv=here();
  vec2 back=uv-uDt*texture(uVelocity,uv).xy*uTexel;
  outColor=vec4(texture(uVelocity,back).xy/(1.+uDissipation*uDt),0.,1.);
}\`,b0=20;function ps(e,t,r){let n={splat:t(f0),curl:t(d0),vorticity:t(h0),divergence:t(m0),fade:t(p0),pressure:t(g0),gradient:t(v0),advect:t(x0)},s=Object.values(n),i=0,c=0,o=[],u=[],f=null,d=null,h=F=>{let a=e.createTexture();e.bindTexture(e.TEXTURE_2D,a),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,F),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,F),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,i,c,0,e.RGBA,e.HALF_FLOAT,null);let T=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,T),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,a,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE?(e.deleteFramebuffer(T),e.deleteTexture(a),null):(e.viewport(0,0,i,c),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),{texture:a,buffer:T})},w=F=>{F&&(e.deleteTexture(F.texture),e.deleteFramebuffer(F.buffer))},v=()=>{[...o,...u,f,d].forEach(w),o=[],u=[],f=d=null},b=(F,a)=>{let T=F.locations;return e.useProgram(F.program),e.bindFramebuffer(e.FRAMEBUFFER,a.buffer),e.uniform2f(T.uTexel,1/i,1/c),T},M=(F,a,T,S)=>{e.activeTexture(e.TEXTURE0+T),e.bindTexture(e.TEXTURE_2D,S),e.uniform1i(F[a],T)},y=()=>e.drawArrays(e.TRIANGLES,0,3),A=F=>{let a=F[0];F[0]=F[1],F[1]=a};return{resize(F,a){v(),i=F,c=a;let T=[h(e.LINEAR),h(e.LINEAR),h(e.NEAREST),h(e.NEAREST),h(e.NEAREST),h(e.NEAREST)];return e.bindFramebuffer(e.FRAMEBUFFER,null),T.some(S=>!S)?(T.forEach(w),!1):(o=[T[0],T[1]],u=[T[2],T[3]],f=T[4],d=T[5],!0)},ready(){return s.every(r)},step(F,a){if(!o.length||!f||!d)return;e.viewport(0,0,i,c);let T;F&&(T=b(n.splat,o[1]),M(T,"uVelocity",0,o[0].texture),e.uniform2f(T.uFrom,F.from[0],F.from[1]),e.uniform2f(T.uTo,F.to[0],F.to[1]),e.uniform2f(T.uForce,F.force[0],F.force[1]),e.uniform1f(T.uAspect,a.aspect),e.uniform1f(T.uRadius,a.radius),y(),A(o)),a.curl>0&&(T=b(n.curl,d),M(T,"uVelocity",0,o[0].texture),y(),T=b(n.vorticity,o[1]),M(T,"uVelocity",0,o[0].texture),M(T,"uCurl",1,d.texture),e.uniform1f(T.uStrength,a.curl),e.uniform1f(T.uDt,a.dt),y(),A(o)),T=b(n.divergence,f),M(T,"uVelocity",0,o[0].texture),y(),T=b(n.fade,u[1]),M(T,"uSource",0,u[0].texture),e.uniform1f(T.uAmount,.8),y(),A(u);for(let S=0;S<b0;S++)T=b(n.pressure,u[1]),M(T,"uPressure",0,u[0].texture),M(T,"uDivergence",1,f.texture),y(),A(u);T=b(n.gradient,o[1]),M(T,"uPressure",0,u[0].texture),M(T,"uVelocity",1,o[0].texture),y(),A(o),T=b(n.advect,o[1]),M(T,"uVelocity",0,o[0].texture),e.uniform1f(T.uDt,a.dt),e.uniform1f(T.uDissipation,a.dissipation),y(),A(o),e.bindFramebuffer(e.FRAMEBUFFER,null)},get velocity(){return o[0]?.texture??null},get size(){return[i,c]},release:v,dispose(){v(),s.forEach(({program:F})=>e.deleteProgram(F))}}}function ga(e,t,r){let n=0;for(;Math.max(e>>n,t>>n)>r&&e>>n+1>=1&&t>>n+1>=1;)n++;return{level:n,width:Math.max(1,e>>n),height:Math.max(1,t>>n)}}function gs(e){let t=null,r=null,n=null,s=0,i=0,c=0,o=!1,u=null,f=-1;return{get pending(){return!!n},request(d,h,w,v){if(n||o||!h||!w)return!1;let b=ga(h,w,v);try{t??(t=e.createFramebuffer()),r??(r=e.createBuffer());let M=e.getParameter(e.FRAMEBUFFER_BINDING);if(e.bindFramebuffer(e.FRAMEBUFFER,t),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,d,b.level),u!==d||f!==b.level){if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)return e.bindFramebuffer(e.FRAMEBUFFER,M),o=!0,!1;u=d,f=b.level}let y=b.width*b.height*4;return e.bindBuffer(e.PIXEL_PACK_BUFFER,r),y!==s&&(e.bufferData(e.PIXEL_PACK_BUFFER,y,e.STREAM_READ),s=y),e.pixelStorei(e.PACK_ALIGNMENT,4),e.readPixels(0,0,b.width,b.height,e.RGBA,e.UNSIGNED_BYTE,0),e.bindBuffer(e.PIXEL_PACK_BUFFER,null),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,null,0),e.bindFramebuffer(e.FRAMEBUFFER,M),n=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0),e.flush(),i=b.width,c=b.height,!!n}catch{return o=!0,!1}},poll(){if(!n)return null;let d=e.clientWaitSync(n,0,0);if(d!==e.ALREADY_SIGNALED&&d!==e.CONDITION_SATISFIED)return d===e.WAIT_FAILED&&(e.deleteSync(n),n=null,o=!0),null;e.deleteSync(n),n=null;let h=new Uint8Array(i*c*4);return e.bindBuffer(e.PIXEL_PACK_BUFFER,r),e.getBufferSubData(e.PIXEL_PACK_BUFFER,0,h),e.bindBuffer(e.PIXEL_PACK_BUFFER,null),{data:h,width:i,height:c}},dispose(){n&&e.deleteSync(n),t&&e.deleteFramebuffer(t),r&&e.deleteBuffer(r),n=t=r=null}}}var y0=\`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}\`,vs=\`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uSource;
uniform int uLevel;
float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
\`,A0=\`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uSource;
uniform int uLevel, uWidth;
void main(){
  vec4 c=texelFetch(uSource,ivec2(gl_VertexID%uWidth,gl_VertexID/uWidth),uLevel);
  float bin=floor(dot(c.rgb,vec3(.2126,.7152,.0722))*255.+.5);
  gl_Position=c.a*255.<8.?vec4(2.,2.,0.,1.):vec4((bin+.5)/128.-1.,0.,0.,1.);
  gl_PointSize=1.;
}\`,E0=\`#version 300 es
precision highp float;
out vec4 o;
void main(){ o=vec4(1.); }\`,w0=\`#version 300 es
precision highp float;
uniform sampler2D uHistogram;
out vec4 o;
void main(){
  float count=0.;
  for(int v=0;v<256;v++)count+=texelFetch(uHistogram,ivec2(v,0),0).r;
  if(count<.5){o=vec4(0.,1.,0.,1.);return;}
  float low=1.,high=1.,seen=0.;bool lowFound=false;
  for(int v=0;v<256;v++){
    seen+=texelFetch(uHistogram,ivec2(v,0),0).r;
    if(!lowFound&&seen>=count*.02){low=float(v)/255.;lowFound=true;}
    if(seen>=count*.98){high=float(v)/255.;break;}
  }
  o=high-low<.08?vec4(0.,1.,0.,1.):vec4(low,high,0.,1.);
}\`,M0=\`\${vs}
uniform ivec2 uSize;
out vec4 o;
void main(){
  int ring=max(1,int(floor(float(min(uSize.x,uSize.y))*.03+.5)));
  float clear=0.,sum=0.,square=0.,count=0.;
  for(int y=0;y<128;y++){
    if(y>=uSize.y)break;
    for(int x=0;x<128;x++){
      if(x>=uSize.x)break;
      vec4 c=texelFetch(uSource,ivec2(x,y),uLevel);
      if(c.a*255.<249.5)clear+=1.;
      if(x>=ring&&y>=ring&&x<uSize.x-ring&&y<uSize.y-ring)continue;
      float l=lum(c.rgb);sum+=l;square+=l*l;count+=1.;
    }
  }
  float ground=sum/max(1.,count);
  o=vec4(clear/float(uSize.x*uSize.y),ground,sqrt(max(0.,square/max(1.,count)-ground*ground)),1.);
}\`,T0=\`\${vs}
uniform sampler2D uStats;
out vec4 o;
void main(){
  vec4 stats=texelFetch(uStats,ivec2(0),0);
  vec4 c=texelFetch(uSource,ivec2(gl_FragCoord.xy),uLevel);
  if(stats.x>.01){o=vec4(0.,0.,0.,c.a);return;}
  if(stats.z>=.07){o=vec4(1.,0.,0.,1.);return;}
  float t=clamp((abs(lum(c.rgb)-stats.y)-.035)/.12,0.,1.);
  o=vec4(0.,0.,0.,t*t*(3.-2.*t));
}\`,F0=\`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uImage;
uniform ivec2 uStep;
uniform int uRadius;
out vec4 o;
void main(){
  ivec2 at=ivec2(gl_FragCoord.xy),last=textureSize(uImage,0)-1;
  float sum=0.,total=0.;
  for(int k=-16;k<=16;k++){
    if(k<-2*uRadius||k>2*uRadius)continue;
    float w=float(2*uRadius+1-abs(k));
    sum+=texelFetch(uImage,clamp(at+uStep*k,ivec2(0),last),0).a*w;total+=w;
  }
  o=vec4(texelFetch(uImage,at,0).r,0.,0.,sum/total);
}\`,Sn=new WeakMap,xs=e=>{Sn.delete(e)};function bs(e){if(!e.getExtension("EXT_color_buffer_float")||!e.getExtension("EXT_float_blend"))return null;let t=(A,F=y0)=>{let a=(K,te)=>{let ae=e.createShader(K);return e.shaderSource(ae,te),e.compileShader(ae),ae},T=e.createProgram(),S=a(e.VERTEX_SHADER,F),O=a(e.FRAGMENT_SHADER,A);if(e.attachShader(T,S),e.attachShader(T,O),e.linkProgram(T),e.deleteShader(S),e.deleteShader(O),!e.getProgramParameter(T,e.LINK_STATUS))return e.deleteProgram(T),null;let N=new Map;return{program:T,at:K=>(N.has(K)||N.set(K,e.getUniformLocation(T,K)),N.get(K))}},r=Sn.get(e);r||Sn.set(e,r=new Map);let n=r,s=(A,F)=>{let a=n.get(A);if(a)return a;let T=F();if(!T)throw new Error("The glyph field could not build its GPU measure.");return n.set(A,T),T},i=[],c=(A,F,a,T)=>{let S=e.createTexture(),O=e.createFramebuffer();e.bindTexture(e.TEXTURE_2D,S);for(let[K,te]of[[e.TEXTURE_MIN_FILTER,T],[e.TEXTURE_MAG_FILTER,T],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,K,te);let N={texture:S,buffer:O,width:0,height:0,format:A,type:F,base:a};return i.push(N),N},o=(A,F,a)=>{let T=A;A.width===F&&A.height===a||(A.width=F,A.height=a,e.bindTexture(e.TEXTURE_2D,A.texture),e.texImage2D(e.TEXTURE_2D,0,T.format,F,a,0,T.base,T.type,null),e.bindFramebuffer(e.FRAMEBUFFER,A.buffer),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,A.texture,0))},u=null,f=null,d=null,h=null,w=null,v=null,b=e.createVertexArray(),M=(A,F)=>{e.bindFramebuffer(e.FRAMEBUFFER,F.buffer),e.viewport(0,0,F.width,F.height),e.useProgram(A.program)},y=(A,F,a)=>{e.activeTexture(e.TEXTURE11),e.bindTexture(e.TEXTURE_2D,A),e.uniform1i(F.at(a),11)};return{get levels(){return f?.texture??null},get scope(){return v?.texture??null},measureLevels(A,F,a){let T=ga(F,a,128),S=s("histogram",()=>t(E0,A0)),O=s("levels",()=>t(w0));u??(u=c(e.R32F,e.FLOAT,e.RED,e.NEAREST)),f??(f=c(e.RGBA32F,e.FLOAT,e.RGBA,e.NEAREST)),o(u,256,1),o(f,1,1),M(S,u),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),y(A,S,"uSource"),e.uniform1i(S.at("uLevel"),T.level),e.uniform1i(S.at("uWidth"),T.width),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.bindVertexArray(b),e.drawArrays(e.POINTS,0,T.width*T.height),e.disable(e.BLEND),M(O,f),y(u.texture,O,"uHistogram"),e.drawArrays(e.TRIANGLES,0,3)},measureScope(A,F,a){let T=ga(F,a,128),S=Math.min(128,T.width),O=Math.min(128,T.height),N=s("stats",()=>t(M0)),K=s("subject",()=>t(T0)),te=s("blur",()=>t(F0));d??(d=c(e.RGBA32F,e.FLOAT,e.RGBA,e.NEAREST)),h??(h=c(e.RGBA8,e.UNSIGNED_BYTE,e.RGBA,e.NEAREST)),w??(w=c(e.RGBA8,e.UNSIGNED_BYTE,e.RGBA,e.NEAREST)),v??(v=c(e.RGBA8,e.UNSIGNED_BYTE,e.RGBA,e.LINEAR)),o(d,1,1),o(h,S,O),o(w,S,O),o(v,S,O),e.bindVertexArray(b),M(N,d),y(A,N,"uSource"),e.uniform1i(N.at("uLevel"),T.level),e.uniform2i(N.at("uSize"),S,O),e.drawArrays(e.TRIANGLES,0,3),M(K,h),y(A,K,"uSource"),e.uniform1i(K.at("uLevel"),T.level),e.activeTexture(e.TEXTURE12),e.bindTexture(e.TEXTURE_2D,d.texture),e.uniform1i(K.at("uStats"),12),e.drawArrays(e.TRIANGLES,0,3);let ae=Math.min(8,Math.max(1,Math.round(Math.min(S,O)*.02)));M(te,w),y(h.texture,te,"uImage"),e.uniform2i(te.at("uStep"),1,0),e.uniform1i(te.at("uRadius"),ae),e.drawArrays(e.TRIANGLES,0,3),M(te,v),y(w.texture,te,"uImage"),e.uniform2i(te.at("uStep"),0,1),e.drawArrays(e.TRIANGLES,0,3)},dispose(){for(let A of i)e.deleteTexture(A.texture),e.deleteFramebuffer(A.buffer);b&&e.deleteVertexArray(b),i.length=0,u=f=d=h=w=v=null}}}var B0=\`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}\`,dr=new Set,ys=new Set,Pt=0,In=0,As=null,Aa=120,Ls=new Float64Array(Aa),hr=0,Is=(e=hr)=>{let t=Math.min(e,hr),r=new Array(t);for(let n=0;n<t;n++)r[n]=Ls[(zr-t+n)%Aa];return r},ur=0,zr=0,Ir=1,va=0,Es=0;function C0(e){Pt=0,ur&&e>ur&&(Ls[zr%Aa]=e-ur,zr++,hr<Aa&&hr++),ur=e,In=performance.now();let t=dr;dr=ys,ys=t;for(let n of t)try{n(e)}catch(s){typeof console<"u"&&console.error(s)}t.clear(),kt?.endFrame(e);let r=performance.now()-In;if(va=va*.9+r*.1,e-Es>500){Es=e;let n=zs(),s=!!kt?.overloaded;(va>n*.5||s)&&Ir<3?Ir++:va<n*.2&&!s&&Ir>1&&Ir--}dr.size||(ur=0)}var Hs=()=>Ir;function Gn(e){dr.add(e),Pt&&As!==requestAnimationFrame&&(Pt=0),Pt||(As=requestAnimationFrame,Pt=requestAnimationFrame(C0))}function Un(e){dr.delete(e),!dr.size&&Pt&&(cancelAnimationFrame(Pt),Pt=0,ur=0)}var ws=1e3/60,Ms=-1/0;function zs(){if(hr<20)return 1e3/60;if(zr-Ms<15)return ws;Ms=zr;let e=Is().sort((t,r)=>t-r);return ws=Math.min(1e3/60,Math.max(1e3/360,e[Math.floor(e.length*.2)]))}var Gr=new Set,On=new Set,Qn=new Set,Gs=new Set,Nn=new Set,ya=new Map,Pn=!1,Ts=null,kn=null,Rn=null,xa=null,Fs=e=>{let t=null;for(let r of Gr){if(r.target===window){(!r.near||r.near()||r.inside)&&r.move(e);continue}t??(t=e.composedPath()),t.includes(r.target)?(r.inside=!0,r.move(e)):r.inside&&(r.inside=!1,r.leave())}},S0=()=>{for(let e of Gr)e.inside=!1,e.leave()},P0=()=>{for(let e of[...On])e()},k0=()=>{for(let e of[...Qn])e()},Bs=()=>{for(let e of[...Gs])e()},R0=e=>{for(let t of[...Nn])t(e)},Cs=e=>{Hn=-1,queueMicrotask?.(_s);let t=e.currentTarget??(typeof document>"u"?null:document);for(let r of[...(t&&ya.get(t))??[]])r()},D0=()=>typeof document>"u"?void 0:document.fonts;function Ss(){let e=Gr.size+On.size+Qn.size+Gs.size+Nn.size>0;if(typeof document>"u"||(Ts!==document&&(Pn=!1,Ts=document,kn=Rn=null,xa=null),e===Pn))return;Pn=e;let t=e?"addEventListener":"removeEventListener";if(typeof window<"u"&&(window[t]?.("pointermove",Fs,{capture:!0,passive:!0}),window[t]?.("pointerdown",Fs,{capture:!0,passive:!0})),document[t]?.("pointerleave",S0),document[t]?.("visibilitychange",P0),D0()?.[t]?.("loadingdone",R0),kn??(kn=typeof matchMedia=="function"?matchMedia("(prefers-reduced-motion: reduce)"):null),Rn??(Rn=typeof matchMedia=="function"?matchMedia("(prefers-color-scheme: dark)"):null),kn?.[t]?.("change",k0),Rn?.[t]?.("change",Bs),e){xa??(xa=typeof MutationObserver=="function"?new MutationObserver(Bs):null);for(let r of[document.documentElement,document.body])r&&xa?.observe(r,{attributes:!0,attributeFilter:["class","data-theme","data-mode","style"]})}else xa?.disconnect()}var Ur=(e,t)=>(e.add(t),Ss(),()=>{e.delete(t)&&Ss()});function Us(e){let t=e.target;if(typeof window>"u"||t===window||typeof document>"u")return Ur(Gr,e);let r=t,n=r.getRootNode?.();if(r.ownerDocument===document&&(!n||n===document))return Ur(Gr,e);let s=e.move,i=()=>e.leave();return r.addEventListener("pointermove",s,{passive:!0}),r.addEventListener("pointerdown",s,{passive:!0}),r.addEventListener("pointerleave",i),()=>{r.removeEventListener("pointermove",s),r.removeEventListener("pointerdown",s),r.removeEventListener("pointerleave",i)}}var Os=e=>Ur(On,e),Qs=e=>Ur(Qn,e);var Ns=e=>Ur(Nn,e);function Xs(e){if(typeof document>"u")return()=>{};let t=document,r=ya.get(t);return r||(ya.set(t,r=new Set),t.addEventListener?.("close",Cs,!0)),r.add(e),()=>{!r.delete(e)||r.size||(ya.delete(t),t.removeEventListener?.("close",Cs,!0))}}var Hn=-1,Dn=null;function L0(){if(typeof document>"u")return null;let e=typeof performance<"u"?Math.floor(performance.now()/8):0;if(e!==Hn){Hn=e;try{let t=document.querySelectorAll("dialog:modal");Dn=t.length?t[t.length-1]:null}catch{Dn=null}}return Dn}function Qr(e){let t=L0();if(!t)return!1;for(let d=e;d;){if(t.contains(d))return!1;let h=d.getRootNode?.();d=h&&h!==d&&"host"in h?h.host:null}let r=t.getBoundingClientRect(),n=e.getBoundingClientRect(),s=typeof innerWidth=="number"?innerWidth:n.right,i=typeof innerHeight=="number"?innerHeight:n.bottom,c=Math.max(n.left,0),o=Math.max(n.top,0),u=Math.min(n.right,s),f=Math.min(n.bottom,i);return u<=c||f<=o?!0:r.left<=c+1&&r.top<=o+1&&r.right>=u-1&&r.bottom>=f-1}var fr=new Map,Hr=0;function _s(){for(let[e,t]of[...fr]){if(e.isConnected===!1){fr.delete(e);continue}if(!Qr(e)){fr.delete(e);for(let r of t)r()}}!fr.size&&Hr&&(clearInterval(Hr),Hr=0)}function Xn(e,t){let r=fr.get(e);r||fr.set(e,r=new Set),r.add(t),!Hr&&typeof setInterval=="function"&&(Hr=setInterval(_s,250))}var Dr=new Map,Lr=null,Ln=new Map,js=e=>t=>{for(let r of t)for(let n of[...e.get(r.target)??[]])n(r)},qs=(e,t,r)=>{let n=e.get(t);return n?(n.add(r),!1):(e.set(t,new Set([r])),!0)},Ys=(e,t,r)=>{let n=e.get(t);return!n?.delete(r)||n.size?!1:(e.delete(t),!0)};function Ea(e,t){return typeof ResizeObserver!="function"?()=>{}:(Lr??(Lr=new ResizeObserver(js(Dr))),qs(Dr,e,t)?Lr.observe(e):queueMicrotask(()=>{Dr.get(e)?.has(t)&&t({target:e})}),()=>{Ys(Dr,e,t)&&Lr?.unobserve(e),Dr.size||(Lr?.disconnect(),Lr=null)})}function Ws(e,t,r){if(typeof IntersectionObserver!="function")return()=>{};let n=Ln.get(t);if(!n){let c=new Map;n={observer:new IntersectionObserver(js(c),{rootMargin:t}),watch:c},Ln.set(t,n)}let{observer:s,watch:i}=n;return qs(i,e,r)||s.unobserve(e),s.observe(e),()=>{Ys(i,e,r)&&s.unobserve(e),i.size||(s.disconnect(),Ln.delete(t))}}var Ps=new WeakMap;function _n(e){let t=Ps.get(e);if(t)return t;let r={activeTexture:e.activeTexture.bind(e),bindTexture:e.bindTexture.bind(e),deleteTexture:e.deleteTexture.bind(e),useProgram:e.useProgram.bind(e),deleteProgram:e.deleteProgram.bind(e),bindFramebuffer:e.bindFramebuffer.bind(e),deleteFramebuffer:e.deleteFramebuffer.bind(e),viewport:e.viewport.bind(e),pixelStorei:e.pixelStorei.bind(e)},n=e.TEXTURE0,s=e.TEXTURE_2D,i=e.FRAMEBUFFER,c=[],o=-1,u,f,d="",h=new Map,w=()=>{c.length=0,o=-1,u=void 0,f=void 0,d="",h.clear()},v=e;return v.activeTexture=b=>{let M=b-n;M!==o&&(o=M,r.activeTexture(b))},v.bindTexture=(b,M)=>{if(b===s&&o>=0){if(c[o]===M)return;c[o]=M}else b===s&&(c.length=0);r.bindTexture(b,M)},v.deleteTexture=b=>{for(let M=0;M<c.length;M++)c[M]===b&&(c[M]=void 0);r.deleteTexture(b)},v.useProgram=b=>{b!==u&&(u=b,r.useProgram(b))},v.deleteProgram=b=>{b===u&&(u=void 0),r.deleteProgram(b)},v.bindFramebuffer=(b,M)=>{if(b===i){if(M===f)return;f=M}else f=void 0;r.bindFramebuffer(b,M)},v.deleteFramebuffer=b=>{b===f&&(f=void 0),r.deleteFramebuffer(b)},v.pixelStorei=(b,M)=>{h.get(b)!==M&&(h.set(b,M),r.pixelStorei(b,M))},v.viewport=(b,M,y,A)=>{let F=\`\${b},\${M},\${y},\${A}\`;F!==d&&(d=F,r.viewport(b,M,y,A))},Ps.set(e,w),w}var I0=3e3,ks=256*1024*1024,H0=32,ba=[1,.85,.7,.58,.5],Or=class{constructor(t,r){this.gl=t;this.onChange=r;this.level=0;this.overloaded=!1;this.queries=[];this.open=null;this.drew=!1;this.gpuMs=[];this.cpuMs=[];this.changedAt=0;this.checkedAt=-1/0;this.frameNo=0;this.timer=t.getExtension("EXT_disjoint_timer_query_webgl2")}begin(){if(!this.drew&&(this.drew=!0,this.timer&&!this.open&&this.queries.length<4&&(this.frameNo++&7)===0)){let t=this.gl.createQuery();t&&(this.gl.beginQuery(this.timer.TIME_ELAPSED_EXT,t),this.open=t)}}end(t,r){let n=this.gl,s=this.timer;if(this.drew&&(this.cpuMs.push(r),this.cpuMs.length>60&&this.cpuMs.shift(),s&&this.open&&(n.endQuery(s.TIME_ELAPSED_EXT),this.queries.push({query:this.open,frame:t}),this.open=null)),this.drew=!1,s&&this.queries.length&&n.getQueryParameter(this.queries[0].query,n.QUERY_RESULT_AVAILABLE)){let i=n.getParameter(s.GPU_DISJOINT_EXT);for(;this.queries.length&&n.getQueryParameter(this.queries[0].query,n.QUERY_RESULT_AVAILABLE);){let{query:c}=this.queries.shift();i||(this.gpuMs.push(n.getQueryParameter(c,n.QUERY_RESULT)/1e6),this.gpuMs.length>60&&this.gpuMs.shift()),n.deleteQuery(c)}}this.adapt(t)}skip(){this.drew=!1}reset(){this.queries=[],this.open=null,this.gpuMs=[],this.cpuMs=[]}adapt(t){if(t-this.checkedAt<250)return;this.checkedAt=t;let r=zs(),n=this.gpuMs.length>=5&&Math.min(...this.gpuMs.slice(-5))>r*1.5,s=this.gpuMs.length>=10||n?this.gpuMs:null,i;if(s)i=s.slice().sort((o,u)=>o-u)[Math.floor(s.length*.75)]/r;else{if(hr<30||this.cpuMs.length<10)return;let o=Is(30).sort((f,d)=>f-d),u=this.cpuMs.slice().sort((f,d)=>f-d)[this.cpuMs.length>>1];i=o[Math.floor(o.length*.75)]/r>1.6&&u<r*.5?1:.5}if(this.overloaded=i>.8&&this.atMinimum,t-this.changedAt<(i>.8?800:4e3))return;let c=this.level;i>2?c=ba.length-1:i>.8&&c<ba.length-1?c++:i<.3&&c>0&&c--,c!==this.level&&(this.level=c,this.changedAt=t,this.gpuMs=[],this.cpuMs=[],this.onChange())}get scale(){return ba[this.level]}get atMinimum(){return this.level===ba.length-1}},zn=class{constructor(){this.lost=!1;this.programs=new Map;this.atlases=new Map;this.vertex=null;this.vao=null;this.clients=new Set;this.parallel=null;this.lostTimer=0;this.renderer="";this.forgetState=()=>{};this.onLost=t=>{t.preventDefault(),this.lost=!0,this.forgetState(),this.reset();for(let r of[...this.clients])r.lost();clearTimeout(this.lostTimer),this.lostTimer=setTimeout(()=>{if(this.lost){this.canvas.removeEventListener?.("webglcontextlost",this.onLost),this.canvas.removeEventListener?.("webglcontextrestored",this.onRestored);try{this.create()}catch{return}this.restored()}},1e3)};this.onRestored=()=>{clearTimeout(this.lostTimer),this.lost=!1,this.forgetState(),this.restored()};this.idleTimer=0;this.create()}create(){let t=null,r=null,n={alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!0,preserveDrawingBuffer:!0,powerPreference:"high-performance"};if(typeof document<"u"&&(t=document.createElement("canvas"),r=t.getContext("webgl2",n)),!r&&typeof OffscreenCanvas=="function")try{t=new OffscreenCanvas(1,1),r=t.getContext("webgl2",n)}catch{r=null}if(!r||!t)throw new Error("WebGL2 is not available for the glyph field.");this.canvas=t,this.gl=r,this.forgetState=_n(r),this.lost=!1,t.width=t.height=1,this.parallel=r.getExtension("KHR_parallel_shader_compile");let s=this.frames?.level??0;this.frames=new Or(r,()=>{for(let o of[...this.clients])o.rescale()}),this.frames.level=s;let i=r.getExtension("WEBGL_debug_renderer_info");this.renderer=String(r.getParameter(i?i.UNMASKED_RENDERER_WEBGL:r.RENDERER)??""),t.addEventListener?.("webglcontextlost",this.onLost),t.addEventListener?.("webglcontextrestored",this.onRestored);let c=!r.getExtension("EXT_color_buffer_float")&&!r.getExtension("EXT_color_buffer_half_float");this.program(ma(c)),this.program(Rr(0))}restored(){for(let t of[...this.clients])t.restored()}reset(){this.programs.clear(),this.atlases.clear(),this.vertex=null,this.vao=null,this.frames.reset()}join(t){this.clients.add(t),clearTimeout(this.idleTimer)}leave(t){if(this.clients.delete(t),this.clients.size){this.fit();return}this.lost||(this.canvas.width=this.canvas.height=1,this.frames.level=0),clearTimeout(this.idleTimer),this.idleTimer=setTimeout(()=>{this.clients.size||this.dispose()},I0)}dispose(){if(clearTimeout(this.lostTimer),this.canvas.removeEventListener?.("webglcontextlost",this.onLost),this.canvas.removeEventListener?.("webglcontextrestored",this.onRestored),!this.lost)try{this.gl.getExtension("WEBGL_lose_context")?.loseContext()}catch{}this.reset(),kt===this&&(kt=null)}program(t){let r=this.programs.get(t);if(r)return r;let n=this.gl,s=(u,f)=>{let d=n.createShader(u);return n.shaderSource(d,f),n.compileShader(d),d};this.vertex??(this.vertex=s(n.VERTEX_SHADER,B0));let i=n.createProgram(),c=s(n.FRAGMENT_SHADER,t);n.attachShader(i,this.vertex),n.attachShader(i,c),n.linkProgram(i);let o={program:i,locations:null,fragment:c};return this.programs.set(t,o),o}linked(t,r=!1){if(t.locations)return!0;let n=this.gl;if(!r&&this.parallel&&!n.getProgramParameter(t.program,this.parallel.COMPLETION_STATUS_KHR))return!1;if(!n.getProgramParameter(t.program,n.LINK_STATUS)){if(n.isContextLost())return!1;throw new Error(t.fragment&&n.getShaderInfoLog(t.fragment)||n.getProgramInfoLog(t.program)||"Glyph field program failed to link.")}let s={};for(let i=n.getProgramParameter(t.program,n.ACTIVE_UNIFORMS)-1;i>=0;i--){let c=n.getActiveUniform(t.program,i).name.replace(/\\[0\\]$/,"");s[c]=n.getUniformLocation(t.program,c)}return t.locations=s,!0}get canCompileInParallel(){return!!this.parallel}vertexArray(){return this.vao??(this.vao=this.gl.createVertexArray())}atlas(t,r,n){let s=this.atlases.get(t);if(s)s.refs||(this.atlases.delete(t),this.atlases.set(t,s));else{let i=this.gl,c=i.createTexture();i.bindTexture(i.TEXTURE_2D,c);for(let[o,u]of[[i.TEXTURE_MIN_FILTER,i.NEAREST],[i.TEXTURE_MAG_FILTER,i.NEAREST],[i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE],[i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE]])i.texParameteri(i.TEXTURE_2D,o,u);s={key:t,texture:c,refs:0,final:!1,users:new Set,bytes:0},this.atlases.set(t,s),this.paintAtlas(s,r)}return s.refs++,s.users.add(n),s}hasAtlas(t){return this.atlases.has(t)}paintAtlas(t,r){let n=this.gl,{image:s,final:i}=r();n.bindTexture(n.TEXTURE_2D,t.texture),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.texImage2D(n.TEXTURE_2D,0,n.RGBA8,n.RGBA,n.UNSIGNED_BYTE,s),t.bytes=s.width*s.height*4,t.final=i;for(let c of[...t.users])c()}releaseAtlas(t,r){!t||!t.users.delete(r)||--t.refs>0||this.evictAtlases()}evictAtlases(){let t=[...this.atlases.values()].filter(n=>!n.refs),r=t.length-H0;for(let n of t){if(r<=0&&!this.overBudget)break;r--,this.atlases.delete(n.key),this.lost||this.gl.deleteTexture(n.texture)}}fit(){if(this.lost)return;let t=1,r=1;for(let i of this.clients){let[c,o]=i.size();t=Math.max(t,c),r=Math.max(r,o)}let n=this.canvas,s=i=>Math.ceil(i/256)*256;n.width*n.height>s(t)*s(r)*2&&(n.width=s(t),n.height=s(r))}get bytes(){let t=this.canvas.width*this.canvas.height*4*2;for(let r of this.clients)t+=r.bytes();for(let r of this.atlases.values())t+=r.bytes;return t}get overBudget(){return this.bytes>ks}get roomy(){return this.bytes<ks*.85}begin(t,r){let n=this.canvas;if(n.width<t||n.height<r){let s=i=>Math.ceil(i/256)*256;n.width=Math.max(n.width,s(t)),n.height=Math.max(n.height,s(r))}this.frames.begin()}present(t,r,n){t.globalCompositeOperation="copy",t.imageSmoothingEnabled=!1,t.drawImage(this.canvas,0,this.canvas.height-n,r,n,0,0,r,n)}endFrame(t){if(this.lost){this.frames.skip();return}this.frames.end(t,performance.now()-In)}get level(){return this.frames.level}get overloaded(){return this.frames.overloaded}get scale(){return this.frames.scale}get atMinimum(){return this.frames.atMinimum}},kt=null,Rs=!1;function Ks(){if(kt||Rs)return kt;try{kt=new zn}catch{Rs=!0}return kt}var Ds=new WeakSet,Vs=(e,t)=>{t?Ds.add(e):Ds.delete(e)};var z0=/^[\\u1100-\\u115f\\u2e80-\\ua4cf\\uac00-\\ud7a3\\uf900-\\ufaff\\ufe30-\\ufe4f\\uff00-\\uff60\\uffe0-\\uffe6]|^[\\u{20000}-\\u{3fffd}]/u,wa=e=>z0.test(e),Js='"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", YuGothic, "Noto Sans JP", "Noto Sans CJK JP", Meiryo, sans-serif';var Ma=class{constructor(t,r,n){this.previous=null;this.peak=0;this.width=t,this.height=r,this.span=n??Math.min(t,r);let s=t*r;this.pixels=new Uint8Array(s*4),this.signal=new Float32Array(s),this.offsetX=new Float32Array(s),this.offsetY=new Float32Array(s),this.driftX=new Float32Array(s),this.driftY=new Float32Array(s),this.u=new Float32Array(s),this.v=new Float32Array(s),this.ink=new Float32Array(s),this.a=new Float32Array(s),this.b=new Float32Array(s),this.c=new Float32Array(s),this.pressure=new Float32Array(s),this.pressureNext=new Float32Array(s),this.divergence=new Float32Array(s),this.curl=new Float32Array(s)}get active(){return this.peak>2e-4}clear(){for(let t of[this.u,this.v,this.ink,this.a,this.b,this.c,this.pressure,this.pressureNext,this.divergence,this.curl,this.signal,this.pixels,this.offsetX,this.offsetY,this.driftX,this.driftY])t.fill(0);this.previous=null,this.peak=0}leave(){this.previous=null}move(t,r,n,s=performance.now()){if(!Number.isFinite(t+r+n+s))return;t=Math.max(0,Math.min(1,t)),r=Math.max(0,Math.min(1,r)),n=Math.max(.1,Math.min(1,n));let i=this.previous;if(this.previous={x:t,y:r,time:s},!i)return;let c=(t-i.x)*(this.width-1),o=(r-i.y)*(this.height-1),u=Math.hypot(c,o);if(u<.001)return;let f=this.span,d=s>i.time?Math.max(1/240,(s-i.time)/1e3):1/60,h=Math.min(12,u/f/d),w=1-Math.exp(-h/2.2),v=f*(.022+n*.075)*(.65+w*.95),b=Math.min(128,Math.max(1,Math.ceil(u/(v*.4)))),M=u/v*(.32+w*.22)/b,y=c/u,A=o/u,F=-A,a=y,T=u*(2+w*18)/b;for(let S=0;S<b;S++){let O=(S+.5)/b,N=(i.x+(t-i.x)*O)*(this.width-1),K=(i.y+(r-i.y)*O)*(this.height-1),te=Math.max(1,Math.floor(N-v*3)),ae=Math.min(this.width-2,Math.ceil(N+v*3)),H=Math.max(1,Math.floor(K-v*3)),V=Math.min(this.height-2,Math.ceil(K+v*3));for(let Q=H;Q<=V;Q++)for(let C=te;C<=ae;C++){let I=((C-N)*y+(Q-K)*A)/v,q=((C-N)*F+(Q-K)*a)/v,Z=Math.exp(-I*I*.65-q*q*1.7),R=Q*this.width+C;this.ink[R]=1-(1-this.ink[R])*Math.exp(-Z*M);let X=1-q*q*.55,j=I*q*.7;this.u[R]=Math.max(-80,Math.min(80,this.u[R]+(y*X+F*j)*Z*T)),this.v[R]=Math.max(-80,Math.min(80,this.v[R]+(A*X+a*j)*Z*T))}}this.peak=1}read(t,r,n){r=Math.max(.5,Math.min(this.width-1.5,r)),n=Math.max(.5,Math.min(this.height-1.5,n));let s=r|0,i=n|0,c=r-s,o=n-i,u=i*this.width+s;return(t[u]*(1-c)+t[u+1]*c)*(1-o)+(t[u+this.width]*(1-c)+t[u+this.width+1]*c)*o}sample(t,r){return this.read(this.signal,t*(this.width-1),r*(this.height-1))}displacement(t,r,n){n[0]=this.read(this.offsetX,t*(this.width-1),r*(this.height-1)),n[1]=this.read(this.offsetY,t*(this.width-1),r*(this.height-1))}step(t){if(!this.active||!Number.isFinite(t))return;let r=Math.max(0,Math.min(.05,t)),n=this.width,s=this.height;for(;r>1e-7;){let i=Math.min(.016666666666666666,r);r-=i;let c=Math.exp(-1.9*i),o=Math.exp(-3.2*i);for(let f=1;f<s-1;f++)for(let d=1;d<n-1;d++){let h=f*n+d,w=Math.max(.5,Math.min(n-1.5,d-this.u[h]*i)),v=Math.max(.5,Math.min(s-1.5,f-this.v[h]*i)),b=w|0,M=v|0,y=w-b,A=v-M,F=M*n+b,a=(1-y)*(1-A),T=y*(1-A),S=(1-y)*A,O=y*A;this.a[h]=(this.u[F]*a+this.u[F+1]*T+this.u[F+n]*S+this.u[F+n+1]*O)*c,this.b[h]=(this.v[F]*a+this.v[F+1]*T+this.v[F+n]*S+this.v[F+n+1]*O)*c,this.c[h]=(this.ink[F]*a+this.ink[F+1]*T+this.ink[F+n]*S+this.ink[F+n+1]*O)*o}[this.u,this.a]=[this.a,this.u],[this.v,this.b]=[this.b,this.v],[this.ink,this.c]=[this.c,this.ink];for(let f=1;f<s-1;f++)for(let d=1;d<n-1;d++){let h=f*n+d;this.curl[h]=(this.v[h+1]-this.v[h-1]-this.u[h+n]+this.u[h-n])*.5}for(let f=1;f<s-1;f++)for(let d=1;d<n-1;d++){let h=f*n+d,w=Math.abs(this.curl[h+1])-Math.abs(this.curl[h-1]),v=Math.abs(this.curl[h+n])-Math.abs(this.curl[h-n]),b=Math.hypot(w,v)+1e-4,M=this.curl[h]*i*10,y=Math.hypot(this.u[h],this.v[h]);this.u[h]+=v/b*M,this.v[h]-=w/b*M;let A=Math.min(1,y/(Math.hypot(this.u[h],this.v[h])+1e-6));this.u[h]*=A,this.v[h]*=A,this.divergence[h]=-.5*(this.u[h+1]-this.u[h-1]+this.v[h+n]-this.v[h-n])}this.pressure.fill(0);for(let f=0;f<4;f++){for(let d=1;d<s-1;d++)for(let h=1;h<n-1;h++){let w=d*n+h;this.pressureNext[w]=(this.divergence[w]+this.pressure[w-1]+this.pressure[w+1]+this.pressure[w-n]+this.pressure[w+n])*.25}[this.pressure,this.pressureNext]=[this.pressureNext,this.pressure]}let u=0;for(let f=1;f<s-1;f++)for(let d=1;d<n-1;d++){let h=f*n+d;this.u[h]=Math.max(-80,Math.min(80,this.u[h]-(this.pressure[h+1]-this.pressure[h-1])*.5)),this.v[h]=Math.max(-80,Math.min(80,this.v[h]-(this.pressure[h+n]-this.pressure[h-n])*.5)),this.driftX[h]+=(this.u[h]*3.6-58*this.offsetX[h]-12*this.driftX[h])*i,this.driftY[h]+=(this.v[h]*3.6-58*this.offsetY[h]-12*this.driftY[h])*i,this.offsetX[h]=Math.max(-2,Math.min(2,this.offsetX[h]+this.driftX[h]*i)),this.offsetY[h]=Math.max(-2,Math.min(2,this.offsetY[h]+this.driftY[h]*i)),this.signal[h]=1-Math.exp(-Math.hypot(this.u[h],this.v[h])*.06-this.ink[h]*.16),u=Math.max(u,this.signal[h])}this.peak=u}if(!this.active){this.clear();return}for(let i=0;i<this.ink.length;i++){let c=Math.round(Math.min(1,this.signal[i])*65535);this.pixels[i*4]=c>>>8,this.pixels[i*4+1]=c&255,this.pixels[i*4+2]=Math.round(128+this.offsetX[i]*63.5),this.pixels[i*4+3]=Math.round(128+this.offsetY[i]*63.5)}}};var Zs=e=>e==="subject"||e==="outside"?e:"all";function Fe(e,t,r,n,s){if(!(s<1))for(let i=0;i<2;i++){for(let c=0;c<n;c++){let o=0,u=c*r;for(let f=-s;f<=s;f++)o+=e[u+Math.max(0,Math.min(r-1,f))];for(let f=0;f<r;f++)t[u+f]=o/(s*2+1),o+=e[u+Math.min(r-1,f+s+1)]-e[u+Math.max(0,f-s)]}for(let c=0;c<r;c++){let o=0;for(let u=-s;u<=s;u++)o+=t[Math.max(0,Math.min(n-1,u))*r+c];for(let u=0;u<n;u++)e[u*r+c]=o/(s*2+1),o+=t[Math.min(n-1,u+s+1)*r+c]-t[Math.max(0,u-s)*r+c]}}}var jn=new Float32Array(0);function Ta(e,t,r,n,s){let i=t*r,c=s&&s.width===t&&s.height===r?s:{width:t,height:r,subject:new Float32Array(i),depth:new Float32Array(i),key:"none"},{subject:o,depth:u}=c,f=0;for(let b=0;b<i;b++)e[b*4+3]<250&&f++;let d=b=>(e[b*4]*.2126+e[b*4+1]*.7152+e[b*4+2]*.0722)/255,h="none",w=0;if(f>i*.01)h="alpha";else if(n)h="mask";else{let b=0,M=0,y=0,A=Math.max(1,Math.round(Math.min(t,r)*.03));for(let a=0;a<r;a++)for(let T=0;T<t;T++){if(T>=A&&a>=A&&T<t-A&&a<r-A)continue;let S=d(a*t+T);b+=S,M+=S*S,y++}w=b/Math.max(1,y),Math.sqrt(Math.max(0,M/Math.max(1,y)-w*w))<.07&&(h="ground")}for(let b=0;b<i;b++){let M=e[b*4+3]/255,y=d(b),A=1;if(h==="alpha")A=M;else if(h==="ground"){let F=Math.max(0,Math.min(1,(Math.abs(y-w)-.035)/.12));A=F*F*(3-2*F)}o[b]=A*(n?Math.max(0,Math.min(1,n[b])):1),u[b]=y*M}c.key=h,jn.length<i&&(jn=new Float32Array(i));let v=jn;return Fe(o,v,t,r,Math.max(1,Math.round(Math.min(t,r)*.02))),Fe(u,v,t,r,Math.max(1,Math.round(Math.min(t,r)*.035))),c}var $s=[24,32,48];var ei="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",ti=[{name:"stem",shape:[24,16,1,1],dilation:1,scale:[.0139937,.0143543,.0195121,.00861197,.033119,.0131143,.0200243,.0323489,.0105852,.00618059,.0091869,.0139767,.0107503,.0170324,.00808042,.0495375,.0330144,.023422,.0148213,.0121822,.00658905,.0137405,.00989623,.0177505],bias:[-.1216,.460239,.112375,.248647,-.0503649,.163896,.214248,.0922373,.335695,-.0849023,.0703786,.301248,-.111449,-.120662,-.0757032,-.748658,.0950057,.0349547,-.120227,.0836234,.48209,.115164,.151287,.398365],groups:1},{name:"e1a_dw",shape:[24,1,3,3],dilation:1,groups:24,scale:[.00797286,.00790954,.0111682,.00771559,.0239039,.00594472,.00357032,.00413363,.0070243,.00592193,.00532838,.00741891,.00326695,.0154838,.00898971,.00660588,.0218111,.00462835,.00634243,.00646666,.00872494,.00953305,.0051587,.0121392],bias:[.387767,-.0278572,.252285,.0231985,.201988,-.284874,.681024,-.52839,-.0563741,.495332,.0128859,-.0447704,-.346618,-.167325,.0469492,-.277948,.129787,-.344587,.488918,-.0409442,-.400224,.0123623,.329151,-.151028]},{name:"e1a_pw",shape:[24,24,1,1],dilation:1,scale:[.00746849,.00779467,.00939297,.00369341,.0142765,.0112506,.0090329,.00544445,.0086576,.00613526,.0071983,.0186599,.0116568,.00767511,.0142769,.0180142,.0103489,.014934,.00525886,.021378,.0123483,.0115817,.0103377,.01022],bias:[.228998,.172361,-.0275589,.0311029,.298203,-.0758269,.0412943,.322885,.121644,.212141,.145193,.254388,.0266917,-.415238,-.0892819,.354654,-.119321,.558816,-.0884656,-.102347,-.267673,-.187794,.0869839,.045548],groups:1},{name:"e1b_dw",shape:[24,1,3,3],dilation:2,groups:24,scale:[.00414458,.00978589,.00607901,.00896251,.00715886,.00477113,.00705213,.00476523,.00384595,.0102302,.0029522,.0140986,.00880468,.00693901,.00637737,.00707973,.00892012,.00588615,.00439952,.00572309,.00938809,.00588521,.00709752,.00658257],bias:[-.234824,.0367204,-.382135,.0211193,-.0698862,-.342469,.26726,-.00655858,-.106548,-.0210538,.243991,-.0817994,-.0153668,.0332165,-.0808796,.00416454,-.0143791,.0544298,.0470909,.42124,.194858,-.0661217,-.0966957,.0600293]},{name:"e1b_pw",shape:[24,24,1,1],dilation:1,scale:[.00765636,.020344,.00615873,.00452814,.008882,.00722525,.00556835,.0131234,.00387859,.00385098,.00347234,.00438992,.00461548,.00514836,.00749425,.00539989,.00655422,.00617501,.00539707,.00524917,.00638671,.0134706,.00593107,.00391449],bias:[-.286523,-.525406,-.114928,-.198194,-.264347,.122525,-.318743,-.382122,.037979,-.0882088,-.272636,-.269591,-.275039,.147756,-.18363,-.0885002,-.38437,-.262648,-.182426,.152337,-.048547,-.392768,.154658,.00278758],groups:1},{name:"e2_in",shape:[32,24,1,1],dilation:1,scale:[.00910934,.00872661,.00933435,.00969714,.0193293,.00648195,.00790821,.00796358,.0152446,.00861561,.00919268,.00884048,.00756968,.0120399,.00682317,.00693573,.00866029,.00913878,.00686434,.00861163,.00557022,.00959305,.00958486,.00771402,.0138814,.00800757,.0144193,.00937472,.00940622,.00907944,.00759481,.00885911],bias:[.38869,.216795,.100531,.685566,-.24759,-.190398,.049695,.13653,.163521,.290273,-.121967,-.0916906,.00642594,.0368798,-.0263309,-.129853,.228245,.200765,-.0801931,.0404873,-.0243161,.224452,.185757,.114537,.0874132,-.078308,.332211,.0364653,-.117777,.196797,-.146752,-.315582],groups:1},{name:"e2a_dw",shape:[32,1,3,3],dilation:1,groups:32,scale:[.0104069,.00572033,.00579773,.00963141,.00986808,.00280416,.0067183,.00828151,.00976676,.0058487,.00706799,.00560133,.0098774,.00438176,.00807568,.00393269,.00563996,.00860715,.00364151,.00635407,.00582911,.00807314,.00850422,.00725088,.0123811,.00971719,.00864663,.00464042,.00624683,.00462986,.0048771,.00608813],bias:[-.595981,-.0718808,-.203474,-.216981,.128975,-.0387788,-.0497996,-.175914,.0570107,.191129,-.117008,.0894819,.261243,.258013,.0452829,.301653,-.0544393,.15122,.167204,-.105283,.103865,-.269244,-.0029092,.184347,-.171044,-.268837,-.0773055,-.0726812,-.140841,-.00728445,.231416,-.276946]},{name:"e2a_pw",shape:[32,32,1,1],dilation:1,scale:[.00373208,.00867896,.00612106,.00398448,.00808671,.00768131,.00800237,.00646273,.0120946,.00737978,.0155378,.0124204,.00898995,.00670674,.0080675,.00935717,.00648691,.00754237,.0085467,.00781443,.00717449,.00822011,.00937556,.00869925,.0116528,.00566313,.00846202,.00936361,.0079579,.00554006,.0101191,.00832598],bias:[-.1599,-.20401,-.00214949,-.149904,.12514,.0761501,-.549339,.142856,-.79375,.346123,-.118697,-.216723,-.129925,.150758,-.163764,.156352,.117957,.259684,.0797025,-.271399,-.195929,.432167,.0870054,.152152,-.17693,.24663,.0398594,.266042,.162534,-.128767,.324851,-.0468764],groups:1},{name:"e2b_dw",shape:[32,1,3,3],dilation:2,groups:32,scale:[.00865135,.00622278,.005738,.00617102,.0153492,.00563935,.00344933,.00613996,.00832209,.0063907,.0105058,.00576282,.00701134,.0042649,.0102932,.00759264,.0116342,.00594542,.0052478,.0102793,.00706387,.00760867,.00669105,.00469647,.00890312,.00507683,.00822571,.00757415,.00426278,.00692,.0107995,.00676652],bias:[.064235,.0198025,-.0302567,-.0453839,-.123859,.0235749,.316578,-.034353,-.197523,-.143048,-.12252,-.0297449,-.0641825,-.0297645,-.28133,-.22383,-.274586,-.0808092,.0193707,.143127,.0314733,-.0236162,.104184,.100072,-.116498,-.0207008,-.37123,.0433719,-.19544,-.11222,-.234094,-.0701832]},{name:"e2b_pw",shape:[32,32,1,1],dilation:1,scale:[.00449571,.0122,.0070156,.00600173,.00884851,.00601351,.0125645,.0050077,.00632596,.00568312,.00857495,.00623585,.00635264,.00503363,.00789745,.00639654,.00708251,.00414938,.00760615,.00713818,.00612712,.00716248,.00759298,.0110724,.00494637,.00515811,.00675297,.0050514,.00713555,.00467825,.00491169,.00637526],bias:[-.157947,-.301766,-.214102,-.0357483,-.362833,-.0896073,-.130124,-.107096,-.137141,-.419917,-.161789,-.0477864,-.444444,.0819541,-.170571,-.23416,-.121847,.045627,-.0220486,.0103077,-.0731193,-.0935585,-.184805,-.301258,-.0206222,-.0792822,-.451624,-.38698,-.199573,-.25658,-.236837,-.0444666],groups:1},{name:"e3_in",shape:[48,32,1,1],dilation:1,scale:[.00981428,.00653653,.0087972,.00413335,.010293,.00843994,.00796372,.00783218,.00506505,.007049,.00769296,.00755359,.00611985,.00806278,.00545169,.00955924,.010416,.00865847,.00726355,.00759547,.00693725,.0106594,.00909422,.00735458,.00674402,.00998976,.00605695,.0068596,.00743989,.00725869,.00696531,.00854257,.0089222,.00632573,.00641803,.00844428,.00488261,.00543975,.00969126,.00677357,.00921842,.00716946,.00495008,.00729283,.00599609,.00804288,.00583033,.00862765],bias:[.306684,-.173708,-.133319,.345244,.153455,-.209982,-.11291,-.103092,.316423,.906582,-.181584,-.261176,.729378,.158383,.126406,.713831,-.0789888,.14306,.051807,-.052191,.282322,-.606495,-.178692,.503215,.246004,-.221211,.539669,.134772,.00673629,.227637,.0402195,-.135257,-.029555,.214183,.189568,.0808228,.187142,.346601,-.37289,.0768948,.112952,-.162777,.17142,-.431462,.224379,-.0781117,-.16347,-.33909],groups:1},{name:"e3a_dw",shape:[48,1,3,3],dilation:1,groups:48,scale:[.00457506,.0055495,.00372051,.00552507,.00578279,.00642595,.00521824,.00684956,.00642798,.00635406,.00477152,.00365119,.00628185,.0065252,.00789468,.00472533,.00682557,.0062157,.00422826,.00469907,.00735966,.00481544,.00861787,.00622148,.00345154,.00720211,.00426572,.00489601,.00515334,.00581294,.00403034,.00555915,.00419157,.00606502,.0074892,.00658476,.00538912,.00559374,.00732052,.00562145,.00559969,.00484849,.00597551,.00527916,.0062702,.0072852,.00597279,.00770829],bias:[-.294886,.113395,-.103698,.11092,-.110747,-.342161,.289364,-.199937,.349769,-.177094,.0561182,-.0611903,.478351,-.201134,-.0479356,-.0595482,-.0194588,.121695,.110204,-.31187,-.251245,.367822,.138881,.330033,.119517,.066262,.126394,-.216435,.252229,-.194471,-.0605708,-.187481,.163639,-.0837704,-.375901,.20234,.153344,.103256,.124831,.0442347,-.24549,-.247322,-.0456158,.131147,.278906,-.0047332,-.00764844,-.0980545]},{name:"e3a_pw",shape:[48,48,1,1],dilation:1,scale:[.0101045,.00835498,.00826024,.00554186,.00943896,.00902603,.00986604,.00880919,.00359332,.00685914,.00962411,.00799974,.00925836,.00571912,.00814642,.00675703,.0138533,.00965174,.0137475,.0107386,.00609216,.00662894,.0079106,.00911039,.00753851,.0101132,.00510495,.00753648,.00607451,.0153653,.00636201,.00797112,.0101688,.00846439,.00917193,.0105047,.00696097,.00636492,.0133382,.00799829,.00834085,.00835481,.00490492,.00773012,.0091716,.00902136,.00782289,.0137417],bias:[-.18731,.262393,-.0569245,.458158,-.043084,-.0749666,.488036,.0845359,.0771124,.510139,.00499763,.0279483,-.127189,-.0539221,.132035,-.169026,-.519884,.213411,.285424,-.131858,.160261,-.166897,-.0810616,-.51634,.327465,.186202,.0965169,-.192066,.0297772,-.0392788,.0934388,-.354933,.267102,.119296,.0648711,.0558544,.181832,.590203,-1.86582,-.259006,.0743575,.361049,-.223424,-.143238,.495572,-1.4567,.0122264,-.731586],groups:1},{name:"e3b_dw",shape:[48,1,3,3],dilation:2,groups:48,scale:[.00461862,.00402545,.0055354,.00585947,.00967749,.00491329,.00934495,.00515635,.00621913,.0074118,.00777583,.00554513,.00701788,.00478004,.00595398,.00834226,.00604642,.00602514,.00735445,.00486135,.00686669,.007228,.00651251,.00763627,.00640342,.00563319,.00670221,.0086402,.00406636,.00831364,.00318178,.00365936,.00637801,.00630269,.00557539,.00390441,.0149628,.00465037,.00989892,.00884148,.00571619,.00569116,.0042226,.00480003,.00502589,.00707127,.00582759,.00590131],bias:[.191433,.22829,.0586253,.249382,.0855886,-.12299,-.0438929,-.244266,.715598,.232859,.0748075,-.0362724,.0074236,-.232215,-.100688,-.141147,-.0598795,.302268,-.0185996,-.147447,-.0496168,-.410648,.00987392,.0971676,.0688294,.173374,-.336052,-.182568,-.304863,-956541e-9,.0917245,-.122993,.056745,.134163,-.0642707,.231701,.218628,.484668,.0617424,-.0399438,.0348079,.207072,-.369443,-.0789516,-.230172,.0508671,-.0896091,.228147]},{name:"e3b_pw",shape:[48,48,1,1],dilation:1,scale:[.00731339,.0101952,.00861462,.00515788,.00912394,.0072512,.0102881,.00978978,.00500488,.0054081,.0121742,.00947859,.00989722,.00681227,.00878309,.016327,.00986079,.0102737,.0108312,.0169182,.0113553,.00604062,.0123318,.00805111,.00936458,.00815393,.00883026,.0109119,.00795489,.0142256,.00640978,.00784679,.00990938,.00644086,.00735789,.0117279,.0109119,.00669052,.00795235,.00825163,.0127876,.00779883,.00916832,.0095195,.00779063,.0135803,.00833245,.009351],bias:[.15415,-.131669,.186971,-.00261128,.148464,.00673959,-730243e-9,-.0456287,-.118776,1.10781,-.325252,-.13513,-.12128,.0804608,.368966,-1.05928,-.275944,-.413641,.263856,-.241774,-.323404,-.207553,.0367498,-.159074,.0543784,.279545,-.0457228,.355792,-.100477,-.0489213,.876925,-.264211,-.256974,-.506661,.0819038,-.0094714,-1.01432,.504929,.033609,-.0458538,-.214919,.290281,257034e-9,.0196176,-.338003,.0267265,-.100076,-.0515904],groups:1},{name:"e3c_dw",shape:[48,1,3,3],dilation:1,groups:48,scale:[.00651015,.00336191,.00308156,.00333208,.00929085,.00698943,.00360941,.00398843,.00523939,.00807732,.0066237,.00331855,.00310317,.00794787,.00595943,.00725924,.00699669,.00426846,.00645707,.00528421,.0020693,.00478098,.00431261,.00400988,.00349387,.00403814,.00683818,.00407548,.00332601,.0048407,.0067044,.00410835,.00578447,.0071948,.00979496,.00384363,.00773192,.00330131,.00500897,.00363047,.00817592,.00267563,.00527663,.00384879,.00480008,.00475506,.00736894,.00426503],bias:[.27147,-.117571,.0669813,-.0407733,.181948,.260049,.517075,-.0467443,-.303066,.364504,-.0840148,.111459,.0398018,.139068,.142594,-.141027,-.0942586,-.0882349,.106746,.0633868,.327644,.135599,-.129645,.704379,-.0752484,.358986,.523542,-.486799,.413083,.1004,.0576265,.165251,.155096,-.221346,.53097,-.275443,.148445,-.594601,.114468,-.414819,-.0174165,-.310529,-.447711,.24937,-.152587,.0559415,-.158832,-.290974]},{name:"e3c_pw",shape:[48,48,1,1],dilation:1,scale:[.0110003,.0103911,.0122088,.0075939,.0129353,.0126912,.0119216,.0137662,.00569333,.00659639,.00816906,.00969714,.0100839,.00569773,.0100807,.00447659,.0112102,.00788604,.00647709,.0101844,.00948872,.00911535,.0158639,.00760914,.0105361,.0133923,.010032,.00945336,.0162668,.0107839,.00543127,.00865567,.0158236,.006499,.00659498,.00966559,.0052749,.00740133,.00859411,.0094611,.0112541,.00935985,.00582868,.0108278,.0157578,.00973693,.0100845,.0111593],bias:[.627852,.430476,.217957,.233504,.0345742,-.592549,.183863,.0605577,.724697,.8585,-.090276,.249776,-.381693,.289948,.295622,1.23881,-.351775,-.120066,.403093,.304785,.0678874,-.727419,-.260095,.228664,.166416,.105158,-.243962,.316341,-.0836741,.0118929,.761266,-.378023,-.560029,-.30043,.270718,.16738,-1.20521,.787001,-1.18545,-.205571,-.0784703,-614204e-9,.207835,.223413,-.13896,.0684084,-.215769,.128562],groups:1},{name:"gctx",shape:[48,48,1,1],dilation:1,scale:[.0148463,.0139074,.0144308,.0149278,.0163574,.0157434,.0200421,.0160999,.014489,.0114954,.0114158,.00954986,.0151489,.0141915,.0132924,.0195062,.0114237,.0100394,.0120889,.0311111,.0225356,.0184752,.0150964,.0174228,.0156373,.0115551,.0147004,.0155914,.0114927,.016083,.0127342,.0203036,.0168381,.0185615,.00829766,.0112408,.0157919,.0186224,.0173806,.0143156,.0194562,.0146577,.0122594,.0148717,.0147465,.0141472,.0117136,.0132041],bias:[-.269138,-.0118539,-.0801101,.0484176,-.0611301,-.370718,-.115845,.171943,-.0362232,-.229082,.210413,.0252188,-.579185,-.40015,.0227007,-.169705,.296143,-.397535,-.0202104,.0514537,.311023,-.228987,-.0768872,-.376576,-.154269,-.119207,-.369153,.0900805,-.0484917,-.148476,.171214,-.211417,-.0538628,.0142144,-.313859,-.0262151,.475502,.00454958,-.0664866,-.0810576,-.133984,-.189227,-.0719502,.185552,.061023,-.12571,-.358539,-.300218],groups:1},{name:"d2_fuse",shape:[32,80,1,1],dilation:1,scale:[.00849544,.00644092,.0127529,.0118421,.00787623,.00931802,.0099671,.00810782,.0174455,.00527764,.0108541,.00894501,.0108976,.00804577,.00919538,.0101365,.0292032,.00699196,.0137595,.00895732,.00622426,.00950388,.00513222,.0132724,.0080662,.00812324,.00829684,.0111677,.00589316,.00727822,.00872557,.00485981],bias:[.603278,-.165324,.0714102,.0305582,.381656,.48545,.166562,.31081,.521089,41447e-8,-.134009,.0323165,.314302,.0751004,.0732931,.758734,.334305,-.189752,-.336691,-.200602,-.538794,.868398,.441091,-1.03614,-.169103,.274427,-.22285,-.822035,.354915,-.479264,-.0262388,.408344],groups:1},{name:"d2a_dw",shape:[32,1,3,3],dilation:1,groups:32,scale:[.00405966,.00591923,.00582539,.00671038,.00383157,.0047433,.00199018,.00576873,.0054216,.00661808,.0039869,.00562727,.00328588,.0019532,.00427882,.00536316,.0030149,.00572325,.00386041,.0037647,.00210204,.00655653,.00569966,.00738176,.00841764,.00522282,.00422591,.0104783,.00510504,.00728662,.0072573,.00530382],bias:[.0866556,.100303,-.534348,-.00566393,.183383,-.00639349,.00394923,.0876366,-.0397805,-.0804599,.0559381,.122367,-.157977,.269339,.652353,-1.66828,.0362025,.514445,.280264,-.331394,-.030687,-.536454,.243455,-.0555251,-.523226,-.0421917,-.159941,.176711,-.155466,-.193599,-.0999295,.0276965]},{name:"d2a_pw",shape:[32,32,1,1],dilation:1,scale:[.00804705,.005153,.0111064,.00754554,.0113561,.0101829,.00876522,.0154691,.00663527,.015435,.00804569,.00555977,.00684055,.0138293,.00947057,.00706498,.0112746,.00930252,.0140811,.00750183,.0104031,.0120364,.00526031,.0077163,.00817183,.0143826,.00656175,.00846046,.00623937,.00738252,.0142522,.0120536],bias:[859653e-9,-.162877,.0888816,.121398,-.00153713,.290642,-.477921,.0343684,-.0898383,.38904,-.24627,-.141042,-.165487,-.00977001,-.0790171,-.190671,.211132,.0133743,-.144103,-.0559491,.103838,-.137796,.0932504,-.0957039,-.606636,-.158089,.162384,-.301041,-.117588,-.0595432,-.253639,.00934159],groups:1},{name:"d1_fuse",shape:[24,56,1,1],dilation:1,scale:[.00582072,.00393662,.00939228,.00634656,.00449859,.00424348,.00531799,.00485233,.00729979,.00387351,.0054035,.00620214,.0114506,.00306344,.00822672,.00366901,.0101169,.00417145,.0119801,.00367921,.0122059,.00332429,.00319874,.00464643],bias:[.146691,.261704,.347709,-.0349173,.298428,.259367,.444104,.30435,.109807,.238468,.883238,1.09385,-.297231,-.110057,-.0692891,.298591,-.0455873,.58527,-.308735,.284212,-.100809,.0582235,.166014,.0350879],groups:1},{name:"d1a_dw",shape:[24,1,3,3],dilation:1,groups:24,scale:[.00520757,.00787862,.00783346,.00541613,.00904294,.00648116,.00589621,.00384212,.0085674,.00615321,.0091883,.00550098,.00242457,.00937507,.00233953,.00530838,.00767445,.00570827,.00663594,.00307988,.00774373,.0124407,.0110281,.00805135],bias:[.146612,-.0415779,-.0216382,-.0110041,.0612469,.202776,.0653204,-.061809,.0346561,.0229682,-.279562,-.0946599,-.088563,-.0987399,.120656,.543614,.230703,-.12476,.303539,.401477,-.0327282,-.110914,-.0470631,.13885]},{name:"d1a_pw",shape:[24,24,1,1],dilation:1,scale:[.00978153,.00675563,.0115029,.0103904,.004721,.0103341,.00905607,.00803987,.00606639,.011605,.0187933,.0100996,.0175894,.00556161,.00915664,.0136717,.00830978,.0058444,.0101574,.00422796,.0081651,.019225,.00981402,.00576001],bias:[-.151366,-.0186506,-.0985185,.0367614,.243741,.0284813,.196383,-.0110321,-.0657954,-.00130196,-.412961,-.296912,-.0268594,.210152,.158673,-.0219679,.177249,-.248245,-.00476418,.554153,-.0910359,.192877,-.241661,.040999],groups:1},{name:"d1b_dw",shape:[24,1,3,3],dilation:1,groups:24,scale:[.00855979,.00383054,.00592935,.00528612,.00950471,.00711132,.00448901,.00927078,.00584455,.00801523,.00369152,.00336093,.00498071,.00681402,.00545467,.00558671,.00779813,.00234174,.00496165,.0058307,.00597639,.00721528,.00730427,.00986195],bias:[.013176,.0973387,.0287476,.104209,-.01458,-.0277497,.0705609,.0349566,.200067,.302788,.170333,-.36329,-.00164669,.0176873,-.0391018,.0633101,.239586,-.196813,-.0448014,.0713219,.0962942,-.20682,.107181,-.0135102]},{name:"d1b_pw",shape:[24,24,1,1],dilation:1,scale:[.00534268,.00507567,.00745993,.0147692,.00602856,.00649105,.0183818,.00543985,.00478067,.010804,.0290666,.0062642,.00349553,.0203162,.00872076,.00904353,.00783222,.014756,.0127928,.00713593,.0118675,.00991462,.00802776,.00476267],bias:[-.277992,-.0227212,.0207755,-.0267266,-.0334023,-.0515924,-.235227,.108455,-.0962709,-.115788,-.321923,-.601146,-.0544267,.20724,-.0474486,-.05811,-.112849,-.0255569,-.00523869,.430655,-.158895,-.252685,-.0738541,.186609],groups:1},{name:"head",shape:[4,24,1,1],dilation:1,scale:[.00295664,.00113516,.00255951,.0112508],bias:[-.277507,.0127231,-.0532815,-.126299],groups:1}];var Fa=e=>e<0?0:e>1?1:e,qn=e=>e<=-3?0:e>=3?e:e*(e+3)/6;function G0(e){let t;if(typeof atob=="function"){let r=atob(e);t=new Uint8Array(r.length);for(let n=0;n<r.length;n++)t[n]=r.charCodeAt(n)}else{let r=globalThis.Buffer.from(e,"base64");t=new Uint8Array(r.buffer,r.byteOffset,r.byteLength)}return new Int8Array(t.buffer,t.byteOffset,t.byteLength)}var ri=new WeakMap;function U0(e){let t=ri.get(e);if(t)return t;let r=G0(e.weightsB64),n={},s=0;for(let i of e.layers){let c=i.shape[0],o=1;for(let d=1;d<i.shape.length;d++)o*=i.shape[d];let u=c*o,f=new Float32Array(u);for(let d=0;d<c;d++){let h=i.scale[d],w=d*o;for(let v=0;v<o;v++)f[w+v]=r[s+w+v]*h}s+=u,n[i.name]={spec:i,weights:f,bias:Float32Array.from(i.bias)}}return ri.set(e,n),n}function ht(e,t,r,n){let s=new Float32Array(t*r),i=new Float32Array(t*r);for(let c=0;c<r;c++){let o=c*t;for(let u=0;u<t;u++){let f=0,d=0,h=u-n<0?0:u-n,w=u+n>=t?t-1:u+n;for(let v=h;v<=w;v++)f+=e[o+v],d++;s[o+u]=f/d}}for(let c=0;c<t;c++)for(let o=0;o<r;o++){let u=0,f=0,d=o-n<0?0:o-n,h=o+n>=r?r-1:o+n;for(let w=d;w<=h;w++)u+=s[w*t+c],f++;i[o*t+c]=u/f}return i}function Nt(e,t,r,n,s,i){let c=new Float32Array(r*n),o=s.weights,u=s.bias;for(let f=0;f<r;f++){let d=f*n,h=f*t,w=u[f];for(let v=0;v<n;v++)c[d+v]=w;for(let v=0;v<t;v++){let b=o[h+v],M=v*n;for(let y=0;y<n;y++)c[d+y]+=e[M+y]*b}if(i)for(let v=0;v<n;v++)c[d+v]=qn(c[d+v])}return c}function O0(e,t,r,n,s){let i=r*n,c=new Float32Array(t*i),o=s.spec.dilation,u=s.weights,f=s.bias;for(let d=0;d<t;d++){let h=d*i,w=d*9,v=u[w],b=u[w+1],M=u[w+2],y=u[w+3],A=u[w+4],F=u[w+5],a=u[w+6],T=u[w+7],S=u[w+8],O=f[d];for(let N=0;N<n;N++){let K=N-o,te=N+o,ae=K>=0?K*r:-1,H=N*r,V=te<n?te*r:-1;for(let Q=0;Q<r;Q++){let C=Q-o,I=Q+o,q=O;ae>=0&&(C>=0&&(q+=e[h+ae+C]*v),q+=e[h+ae+Q]*b,I<r&&(q+=e[h+ae+I]*M)),C>=0&&(q+=e[h+H+C]*y),q+=e[h+H+Q]*A,I<r&&(q+=e[h+H+I]*F),V>=0&&(C>=0&&(q+=e[h+V+C]*a),q+=e[h+V+Q]*T,I<r&&(q+=e[h+V+I]*S)),c[h+H+Q]=qn(q)}}}return c}function Q0(e,t){let r=new Float32Array(e.length);for(let n=0;n<e.length;n++)r[n]=qn(e[n]+t[n]);return r}function ai(e,t,r,n,s,i){let c=r*n,o=s*i,u=new Float32Array(t*o);for(let f=0;f<i;f++){let d=(f+.5)*n/i-.5,h=Math.max(0,Math.min(n-1,Math.floor(d))),w=Math.min(n-1,h+1),v=Math.max(0,Math.min(1,d-h));for(let b=0;b<s;b++){let M=(b+.5)*r/s-.5,y=Math.max(0,Math.min(r-1,Math.floor(M))),A=Math.min(r-1,y+1),F=Math.max(0,Math.min(1,M-y)),a=(1-F)*(1-v),T=F*(1-v),S=(1-F)*v,O=F*v,N=f*s+b,K=h*r+y,te=h*r+A,ae=w*r+y,H=w*r+A;for(let V=0;V<t;V++){let Q=V*c;u[V*o+N]=e[Q+K]*a+e[Q+te]*T+e[Q+ae]*S+e[Q+H]*O}}}return u}function N0(e,t,r){let n=t*r,s=new Float32Array(16*n),i=s.subarray(0,n),c=s.subarray(n,2*n),o=s.subarray(2*n,3*n),u=s.subarray(3*n,4*n),f=s.subarray(4*n,5*n),d=s.subarray(5*n,6*n),h=s.subarray(6*n,7*n),w=Math.max(1,Math.min(4,Math.floor(Math.min(t,r)/8))),v=0,b=0,M=0,y=0,A=0,F=0,a=0,T=0;for(let D=0;D<r;D++)for(let pe=0;pe<t;pe++){let ce=D*t+pe,ue=ce*4,fe=(e[ue]??0)/255,me=(e[ue+1]??0)/255,Se=(e[ue+2]??0)/255;i[ce]=fe,c[ce]=me,o[ce]=Se,u[ce]=.2126*fe+.7152*me+.0722*Se,f[ce]=fe-me,d[ce]=.5*(fe+me)-Se,D<w&&(v+=fe,b+=me,M+=Se,y++),(pe<w||pe>=t-w)&&(A+=fe,F+=me,a+=Se,T++)}let S=.55*(v/Math.max(1,y))+.45*(A/Math.max(1,T)),O=.55*(b/Math.max(1,y))+.45*(F/Math.max(1,T)),N=.55*(M/Math.max(1,y))+.45*(a/Math.max(1,T));for(let D=0;D<n;D++){let pe=i[D]-S,ce=c[D]-O,ue=o[D]-N;h[D]=Fa(Math.sqrt(.3*pe*pe+.59*ce*ce+.11*ue*ue+1e-6)*1.45)}let K=Math.max(1,Math.min(4,Math.floor(Math.min(t,r)/10))),te=Math.max(1,Math.min(3,Math.floor(Math.min(t,r)/14))),ae=Math.max(2,Math.min(7,Math.floor(Math.min(t,r)/7)));s.set(ht(h,t,r,K),7*n);let H=ht(u,t,r,1),V=ht(u,t,r,te),Q=ht(u,t,r,ae),C=new Float32Array(n),I=new Float32Array(n);for(let D=0;D<n;D++)C[D]=Math.abs(u[D]-V[D])+.6*Math.abs(H[D]-Q[D]),I[D]=Math.abs(V[D]-Q[D]);let q=ht(C,t,r,K),Z=ht(I,t,r,K),R=s.subarray(8*n,9*n),X=s.subarray(9*n,10*n);for(let D=0;D<n;D++)R[D]=Fa(q[D]*4.5),X[D]=Fa(Z[D]*5);let j=s.subarray(10*n,11*n),oe=s.subarray(11*n,12*n),le=s.subarray(12*n,13*n),be=s.subarray(13*n,14*n),Ge=s.subarray(14*n,15*n),$=s.subarray(15*n,16*n);for(let D=0;D<r;D++){let pe=D>0?D-1:0,ce=D+1<r?D+1:r-1,ue=r>1?D/(r-1):.5;for(let fe=0;fe<t;fe++){let me=fe>0?fe-1:0,Se=fe+1<t?fe+1:t-1,Ie=D*t+fe,G=u[pe*t+me],Ae=u[pe*t+fe],Ue=u[pe*t+Se],qe=u[D*t+me],ge=u[D*t+Se],Ye=u[ce*t+me],Qe=u[ce*t+fe],Me=u[ce*t+Se],We=(-G+Ue-2*qe+2*ge-Ye+Me)*.5,tt=(-G-2*Ae-Ue+Ye+2*Qe+Me)*.5,Ke=We<-1?-1:We>1?1:We,rt=tt<-1?-1:tt>1?1:tt;j[Ie]=Ke,oe[Ie]=rt,le[Ie]=Fa(Math.sqrt(Ke*Ke+rt*rt+1e-6)*1.6);let at=t>1?fe/(t-1):.5;be[Ie]=at,Ge[Ie]=ue;let nt=(at-.5)/.48,Lt=(ue-.52)/.52;$[Ie]=Math.exp(-(nt*nt+Lt*Lt))}}return s}function ni(e,t,r,n){let s=Math.max(1,Math.floor(r/2)),i=Math.max(1,Math.floor(n/2)),c=s*i,o=r*n,u=new Float32Array(t*c);for(let f=0;f<t;f++){let d=f*o,h=f*c;for(let w=0;w<i;w++){let v=w*2,b=Math.min(n-1,v+1);for(let M=0;M<s;M++){let y=M*2,A=Math.min(r-1,y+1);u[h+w*s+M]=.25*(e[d+v*r+y]+e[d+v*r+A]+e[d+b*r+y]+e[d+b*r+A])}}}return{data:u,gw:s,gh:i}}function dt(e,t,r,n,s,i){return Q0(e,Nt(O0(e,t,r,n,s),t,t,r*n,i,!1))}function X0(e,t,r,n){let s=new Float32Array(t),i=1/Math.max(1,r);for(let f=0;f<t;f++){let d=0,h=f*r;for(let w=0;w<r;w++)d+=e[h+w];s[f]=d*i}let c=n.weights,o=n.bias,u=new Float32Array(t*r);for(let f=0;f<t;f++){let d=o[f],h=f*t;for(let b=0;b<t;b++)d+=s[b]*c[h+b];let w=1/(1+Math.exp(-d)),v=f*r;for(let b=0;b<r;b++)u[v+b]=e[v+b]*w}return u}function oi(e,t,r,n){let[s,i,c]=e.channels,o=r*n,u=U0(e),f=N0(t,r,n),d=Nt(f,16,s,o,u.stem,!0);d=dt(d,s,r,n,u.e1a_dw,u.e1a_pw),d=dt(d,s,r,n,u.e1b_dw,u.e1b_pw);let h=ni(d,s,r,n),w=h.gw*h.gh,v=Nt(h.data,s,i,w,u.e2_in,!0);v=dt(v,i,h.gw,h.gh,u.e2a_dw,u.e2a_pw),v=dt(v,i,h.gw,h.gh,u.e2b_dw,u.e2b_pw);let b=ni(v,i,h.gw,h.gh),M=b.gw*b.gh,y=Nt(b.data,i,c,M,u.e3_in,!0);y=dt(y,c,b.gw,b.gh,u.e3a_dw,u.e3a_pw),y=dt(y,c,b.gw,b.gh,u.e3b_dw,u.e3b_pw),y=dt(y,c,b.gw,b.gh,u.e3c_dw,u.e3c_pw),y=X0(y,c,M,u.gctx);let A=ai(y,c,b.gw,b.gh,h.gw,h.gh),F=new Float32Array((c+i)*w);F.set(A,0),F.set(v,c*w);let a=Nt(F,c+i,i,w,u.d2_fuse,!0);a=dt(a,i,h.gw,h.gh,u.d2a_dw,u.d2a_pw);let T=ai(a,i,h.gw,h.gh,r,n),S=new Float32Array((i+s)*o);S.set(T,0),S.set(d,i*o);let O=Nt(S,i+s,s,o,u.d1_fuse,!0);O=dt(O,s,r,n,u.d1a_dw,u.d1a_pw),O=dt(O,s,r,n,u.d1b_dw,u.d1b_pw);let N=u.head.spec.shape[0];return{raw:Nt(O,s,N,o,u.head,!1),luma:f.subarray(3*o,4*o),outCh:N}}var _0=e=>e<0?0:e>1?1:e,si=e=>1/(1+Math.exp(-e)),j0={channels:$s,weightsB64:ei,layers:ti};function q0(e,t,r,n,s){let i=n*s,c=new Float32Array(i),o=new Float32Array(i),u=new Float32Array(i);for(let y=0;y<s;y++){let A=y>0?y-1:0,F=y+1<s?y+1:s-1;for(let a=0;a<n;a++){let T=a>0?a-1:0,S=a+1<n?a+1:n-1,O=y*n+a,N=(e[y*n+S]-e[y*n+T])*.65-t[O]*.45,K=(e[F*n+a]-e[A*n+a])*.65-r[O]*.45;c[O]=N*N,o[O]=K*K,u[O]=N*K}}let f=Math.max(1,Math.min(3,Math.floor(Math.min(n,s)/14))),d=ht(c,n,s,f),h=ht(o,n,s,f),w=ht(u,n,s,f),v=new Float32Array(i),b=new Float32Array(i),M=new Float32Array(i);for(let y=0;y<i;y++){let A=d[y]+h[y],F=d[y]-h[y],a=Math.sqrt(Math.max(0,F*F+4*w[y]*w[y])),T=.5*Math.atan2(2*w[y],F)+Math.PI*.5;v[y]=Math.cos(T),b[y]=Math.sin(T),M[y]=A>1e-5?_0(a/(A+1e-4)):0}return{tangentX:v,tangentY:b,coherence:M}}function Yn(e,t,r){let n=t*r,{raw:s,luma:i}=oi(j0,e,t,r),c=new Float32Array(n),o=new Float32Array(n),u=new Float32Array(n),f=new Float32Array(n);for(let v=0;v<n;v++)c[v]=si(s[v]),o[v]=Math.tanh(s[n+v]),u[v]=Math.tanh(s[2*n+v]),f[v]=si(s[3*n+v]);let{tangentX:d,tangentY:h,coherence:w}=q0(i,o,u,t,r);return{width:t,height:r,depth:c,normalX:o,normalY:u,subjectMask:f,tangentX:d,tangentY:h,coherence:w}}var _t=11,et=e=>Math.max(0,Math.min(1,e)),_=(e,t,r)=>{let n=et((r-e)/(t-e));return n*n*(3-2*n)};function ut(e,t,r=256){let n=0;for(let o=0;o<e.length;o++)e[o]>n&&(n=e[o]);if(n<=0)return 0;let s=new Uint32Array(r);for(let o=0;o<e.length;o++)s[Math.min(r-1,Math.floor(Math.max(0,e[o])/n*r))]++;let i=0,c=e.length*t;for(let o=0;o<r;o++)if(i+=s[o],i>=c)return(o+1)/r*n;return n}var Y0=12e3,Vn=class{constructor(t){this.n=t;this.arrays=[];this.next=0}take(t){this.next===this.arrays.length&&this.arrays.push(new Float32Array(this.n));let r=this.arrays[this.next++];return t?r.set(t):r.fill(0),r}reset(){this.next=0}},Ba=null;function W0(e,t,r,n,s,i,c,o,u){let f=s*i,d=u.take(),h=C=>(Xt(C,d,s,i,c),C),w=(C,I)=>{let q=u.take();for(let Z=0;Z<f;Z++)q[Z]=C[Z]*I[Z];return h(q)},v=h(u.take(t)),b=h(u.take(r)),M=h(u.take(n)),y=h(u.take(e)),A=w(t,t),F=w(t,r),a=w(t,n),T=w(r,r),S=w(r,n),O=w(n,n),N=w(t,e),K=w(r,e),te=w(n,e),ae=u.take(),H=u.take(),V=u.take(),Q=u.take();for(let C=0;C<f;C++){let I=N[C]-v[C]*y[C],q=K[C]-b[C]*y[C],Z=te[C]-M[C]*y[C],R=A[C]-v[C]*v[C]+o,X=F[C]-v[C]*b[C],j=a[C]-v[C]*M[C],oe=T[C]-b[C]*b[C]+o,le=S[C]-b[C]*M[C],be=O[C]-M[C]*M[C]+o,Ge=oe*be-le*le,$=j*le-X*be,D=X*le-j*oe,pe=R*be-j*j,ce=X*j-R*le,ue=R*oe-X*X,fe=R*Ge+X*$+j*D,me=Math.abs(fe)>1e-12?1/fe:0;ae[C]=(Ge*I+$*q+D*Z)*me,H[C]=($*I+pe*q+ce*Z)*me,V[C]=(D*I+ce*q+ue*Z)*me,Q[C]=y[C]-ae[C]*v[C]-H[C]*b[C]-V[C]*M[C]}h(ae),h(H),h(V),h(Q);for(let C=0;C<f;C++)e[C]=ae[C]*t[C]+H[C]*r[C]+V[C]*n[C]+Q[C]}function Xt(e,t,r,n,s){let i=s*2+1;for(let c=0;c<n;c++){let o=c*r,u=0;for(let f=-s;f<=s;f++)u+=e[o+Math.max(0,Math.min(r-1,f))];for(let f=0;f<r;f++)t[o+f]=u/i,u+=e[o+Math.min(r-1,f+s+1)]-e[o+Math.max(0,f-s)]}for(let c=0;c<r;c++){let o=0;for(let u=-s;u<=s;u++)o+=t[Math.max(0,Math.min(n-1,u))*r+c];for(let u=0;u<n;u++)e[u*r+c]=o/i,o+=t[Math.min(n-1,u+s+1)*r+c]-t[Math.max(0,u-s)*r+c]}}function Wn(e,t,r,n,s,i,c){let o=r*n,u=c.take(),f=c.take(t),d=c.take(e),h=c.take(),w=c.take();for(let v=0;v<o;v++)h[v]=t[v]*t[v],w[v]=t[v]*e[v];Xt(f,u,r,n,s),Xt(d,u,r,n,s),Xt(h,u,r,n,s),Xt(w,u,r,n,s);for(let v=0;v<o;v++){let b=(w[v]-f[v]*d[v])/(h[v]-f[v]*f[v]+i);h[v]=b,w[v]=d[v]-b*f[v]}Xt(h,u,r,n,s),Xt(w,u,r,n,s);for(let v=0;v<o;v++)e[v]=h[v]*t[v]+w[v]}function Kn(e,t,r,n,s,i=2){for(let c=0;c<i;c++){for(let o=0;o<n;o++)for(let u=0;u<r;u++){let f=o*r+u,d=e[f];u>0&&(d=Math.max(d,Math.min(t[f],e[f-1]*s))),o>0&&(d=Math.max(d,Math.min(t[f],e[f-r]*s),u>0?Math.min(t[f],e[f-r-1]*s):0,u<r-1?Math.min(t[f],e[f-r+1]*s):0)),e[f]=d}for(let o=n-1;o>=0;o--)for(let u=r-1;u>=0;u--){let f=o*r+u,d=e[f];u<r-1&&(d=Math.max(d,Math.min(t[f],e[f+1]*s))),o<n-1&&(d=Math.max(d,Math.min(t[f],e[f+r]*s),u>0?Math.min(t[f],e[f+r-1]*s):0,u<r-1?Math.min(t[f],e[f+r+1]*s):0)),e[f]=d}}}function Ca(e,t,r,n,s){for(let i=0;i<n;i++)for(let c=0;c<r;c++){let o=1;for(let u=Math.max(0,c-s);u<=Math.min(r-1,c+s);u++)o=Math.min(o,e[i*r+u]);t[i*r+c]=o}for(let i=0;i<n;i++)for(let c=0;c<r;c++){let o=1;for(let u=Math.max(0,i-s);u<=Math.min(n-1,i+s);u++)o=Math.min(o,t[u*r+c]);e[i*r+c]=o}}function K0(e,t,r,n,s){let i=r*n,c=Math.min(r,n),o=s.take(),u=s.take(),f=s.take(),d=s.take(),h=s.take();for(let x=0;x<i;x++){let U=e[x*4+3]/255;h[x]=U,o[x]=t[x*4]/255*U,u[x]=t[x*4+1]/255*U,f[x]=t[x*4+2]/255*U,d[x]=(e[x*4]*.299+e[x*4+1]*.587+e[x*4+2]*.114)/255*U}let w=s.take(),v=(x,U)=>{let P=s.take(x);return Fe(P,w,r,n,U),P},b=Math.max(2,Math.round(c*.04)),M=Math.max(b+2,Math.round(c*.12)),y=Math.max(2,Math.round(c*.05)),A=v(d,1),F=v(d,b),a=v(d,M),T=s.take(),S=s.take(),O=s.take(),N=s.take(),K=s.take();for(let x=0;x<n;x++)for(let U=0;U<r;U++){let P=x*r+U;T[P]=Math.abs(d[P]-A[P]),S[P]=Math.abs(A[P]-F[P]),O[P]=Math.abs(F[P]-a[P]),N[P]=Math.abs(d[x*r+Math.min(r-1,U+1)]-d[x*r+Math.max(0,U-1)]),K[P]=Math.abs(d[Math.min(n-1,x+1)*r+U]-d[Math.max(0,x-1)*r+U])}Fe(T,w,r,n,y),Fe(S,w,r,n,y),Fe(O,w,r,n,y),Fe(N,w,r,n,2),Fe(K,w,r,n,2);let te=Math.max(.01,ut(T,.9)+ut(S,.9)),ae=v(o,1),H=v(u,1),V=v(f,1),Q=s.take(),C=s.take(),I=s.take(),q=0;for(let x=0;x<i;x++){let U=ae[x],P=H[x],Te=V[x],ne=Math.max(U,P,Te),ve=Math.min(U,P,Te),Ee=ne-ve;I[x]=ne,C[x]=ne>.001?Ee/ne:0,q+=Ee;let k=0;Ee>1e-4&&(k=ne===U?((P-Te)/Ee+6)%6:ne===P?(Te-U)/Ee+2:(U-P)/Ee+4),Q[x]=k*60}let Z=_(.02,.07,q/i),R=Math.max(2,Math.round(n*.06)),X=new Float32Array(n);for(let x=0;x<n;x++){let U=0;for(let P=0;P<r;P++)U+=T[x*r+P]+S[x*r+P];X[x]=U/r}let j=.5,oe=0;for(let x=Math.max(R,Math.round(n*.12));x<=Math.min(n-R,Math.round(n*.88));x++){let U=0,P=0,Te=0,ne=0;for(let ee=0;ee<r;ee++){let de=0,ye=0,Le=0,He=0,ke=0,ze=0;for(let Oe=1;Oe<=R;Oe++){let lt=(x-Oe)*r+ee,ct=(x+Oe-1)*r+ee;de+=ae[lt],ye+=H[lt],Le+=V[lt],He+=ae[ct],ke+=H[ct],ze+=V[ct]}let ot=(Math.abs(de-He)+Math.abs(ye-ke)+Math.abs(Le-ze))/R;U+=ot,P+=ot>.12?1:0}let ve=Math.max(2,Math.round(n*.15)),Ee=Math.max(0,x-ve),k=Math.min(n,x+ve);for(let ee=Ee;ee<x;ee++)Te+=X[ee];for(let ee=x;ee<k;ee++)ne+=X[ee];Te/=x-Ee,ne/=k-x;let Y=_(-.05,.3,(ne-Te)/(ne+Te+1e-4)),re=_(.08,.35,U/r)*(P/r)*Y;re>oe&&(oe=re,j=x/n)}let le=_(.15,.45,oe),be=s.take(),Ge=s.take(),$=s.take();for(let x=0;x<i;x++)be[x]=Math.min(o[x],u[x],f[x]);Ca(be,w,r,n,1),Fe(be,w,r,n,b);for(let x=0;x<i;x++)Ge[x]=S[x]+O[x];let D=0,pe=0,ce=0;for(let x=0;x<i;x++)D+=ae[x],pe+=H[x],ce+=V[x];D/=i,pe/=i,ce/=i;let ue=v(ae,b),fe=v(H,b),me=v(V,b),Se=v(ae,M),Ie=v(H,M),G=v(V,M);for(let x=0;x<i;x++){let U=Math.hypot(ue[x]-D,fe[x]-pe,me[x]-ce),P=Math.hypot(ue[x]-Se[x],fe[x]-Ie[x],me[x]-G[x]);$[x]=(U+P*1.5)*(.4+.6*C[x]*Z+.4*(1-Z))}let Ae=s.take(),Ue=s.take(),qe=s.take(),ge=s.take(),Ye=s.take(),Qe=s.take(),Me=s.take(),We=s.take(),tt=s.take(),Ke=s.take();for(let x=0;x<n;x++)for(let U=0;U<r;U++)Ke[x*r+U]=Math.abs(d[Math.min(n-1,x+1)*r+U]-d[Math.max(0,x-1)*r+U]);Fe(Ke,w,r,n,1);for(let x=0;x<n;x++)for(let U=0;U<r;U++){let P=x*r+U,Te=(x+.5)/n,ne=Q[P],ve=C[P]*Z,Ee=I[P],k=T[P]+S[P],Y=_(175,200,ne)*(1-_(250,275,ne))*_(.08,.25,ve),re=(1-_(45,65,ne)+_(290,330,ne))*_(.2,.45,ve)*_(.3,.55,Ee),ee=(1-_(.15,.35,ve))*_(.45,.7,Ee)*le,de=(1-_(.08,.2,Ee))*le,ye=le>.3?1-_(j,j+.1,Te):1-_(.4,.8,Te),Le=1-_(.02,.06,k),He=1-_(.03,.09,k);Ue[P]=Math.max(Y*Le,de*.7*(1-_(.008,.025,k)),re*He*.9)*ye,qe[P]=Math.max(Ue[P],ee*Le*ye),Ae[P]=x===0?Ue[P]:0,ge[P]=_(150,172,ne)*(1-_(232,250,ne))*_(.25,.45,ve),Me[P]=_(1.3,2.2,(N[P]+.004)/(K[P]+.004))*_(.35,.55,A[P])*(1-_(.1,.18,C[P]*Z))*_(.025,.07,k)*_(.025,.045,Ke[P]);let ke=1-_(.18,.4,ve),ze=_(.55,.8,Ee)*_(.05,.12,k);Ye[P]=Math.max(ge[P],ke*.85,ze*.8)}Kn(Ae,Ue,r,n,.995,1),Kn(Ae,qe,r,n,.8,1);let rt=0;for(let x=0;x<i;x++)rt+=Ae[x];let at=rt>i*.04&&le>.3;if(at)for(let x=0;x<n;x++)for(let U=0;U<r;U++)ge[x*r+U]*=_(j,j+.05,(x+.5)/n);if(at){let x=s.take(),U=s.take(),P=s.take();for(let Y=0;Y<i;Y++)x[Y]=ue[Y]*.299+fe[Y]*.587+me[Y]*.114;for(let Y=0;Y<n;Y++)for(let re=0;re<r;re++)U[Y*r+re]=A[Math.min(n-1,Y+1)*r+re]-A[Math.max(0,Y-1)*r+re];let Te=new Uint8Array(i);for(let Y=1;Y<n-1;Y++)for(let re=0;re<r;re++){let ee=Math.abs(U[Y*r+re]),de=ee>.03;for(let ye=-3;ye<=3&&de;ye++)ye&&Y+ye>=0&&Y+ye<n&&Math.abs(U[(Y+ye)*r+re])>ee&&(de=!1);Te[Y*r+re]=de?1:0}let ne=(Y,re,ee,de=!0)=>{let ye=ue[re]+fe[re]+me[re]+.05,Le=ue[ee]+fe[ee]+me[ee]+.05,He=Math.abs(ue[re]/ye-ue[ee]/Le)+Math.abs(fe[re]/ye-fe[ee]/Le)+Math.abs(me[re]/ye-me[ee]/Le),ke=Math.min(Math.abs(Q[re]-Q[ee]),360-Math.abs(Q[re]-Q[ee])),ze=Math.max(1-_(.1,.25,He),(1-_(15,35,ke))*_(.15,.3,Math.min(C[re],C[ee]))),ot=Math.max(_(2,3,(K[re]+.004)/(N[re]+.004))*_(.015,.04,T[re]+S[re])*_(.4,.55,T[re]/(T[re]+S[re]+1e-4)),1-_(.12,.25,x[re]));return ze*(de?ot:1)*(1-_(x[ee]*.82+.02,x[ee]*1.02+.05,x[re]))},ve=0,Ee=0;for(let Y=Math.max(3,Math.round(n*Math.max(.25,j)));Y<Math.round(n*.88);Y++){let re=0;for(let de=0;de<r;de++)(Te[(Y-1)*r+de]||Te[Y*r+de]||Te[(Y+1)*r+de])&&re++;if(re<r*.5)continue;let ee=0;for(let de=Y+1;de<Math.min(n,2*Y);de++)for(let ye=0;ye<r;ye++)ee+=ne(Y,de*r+ye,(2*Y-de)*r+ye);ee>Ee&&(Ee=ee,ve=Y)}let k=_(.05,.1,Ee/i);if(k>0)for(let Y=ve+1;Y<Math.min(n,2*ve);Y++)for(let re=0;re<r;re++){let ee=Y*r+re;We[ee]=ne(ve,ee,(2*ve-Y)*r+re)*k,tt[ee]=ne(ve,ee,(2*ve-Y)*r+re,!1)*k,P[ee]=We[ee]}Fe(P,w,r,n,1);for(let Y=0;Y<i;Y++)We[Y]=Math.max(We[Y],P[Y]),ge[Y]=Math.max(ge[Y],We[Y])}let nt=v(ge,M);for(let x=0;x<i;x++)ge[x]*=_(.15,.35,nt[x]);let Lt=v(ge,b);for(let x=0;x<i;x++){ge[x]*=1-Ue[x]*.8;let U=Math.min(Math.abs(Q[x]-200),360-Math.abs(Q[x]-200));Qe[x]=_(.28,.45,C[x]*Z)*_(55,80,U)*(1-_(.3,.6,tt[x]))}let Yr=v(Qe,b);for(let x=0;x<i;x++)Qe[x]=Math.max(Qe[x]*(1-(1-_(.15,.3,Yr[x]))*_(.55,.7,I[x])*_(.5,.65,C[x])),1-h[x]),Ye[x]=Math.min(Math.max(Ye[x],tt[x]*.9),Math.max(ge[x],_(.25,.6,Lt[x])))*(1-Ae[x])*(1-Qe[x]);Kn(ge,Ye,r,n,.97);let Yt=s.take(Me),mt=Math.max(2,Math.round(n*.12));for(let x=0;x<r;x++){let U=0;for(let P=-mt;P<=mt;P++)U+=Me[Math.max(0,Math.min(n-1,P))*r+x];for(let P=0;P<n;P++)Yt[P*r+x]=U/(mt*2+1),U+=Me[Math.min(n-1,P+mt+1)*r+x]-Me[Math.max(0,P-mt)*r+x]}Fe(Yt,w,r,n,1);for(let x=0;x<i;x++)Me[x]=_(.2,.45,Yt[x])*_(.2,.5,Me[x]+Yt[x]*.5)*(1-Ae[x]);Wn(Ae,d,r,n,Math.max(2,Math.round(c*.04)),.002,s),Wn(ge,d,r,n,Math.max(2,Math.round(c*.04)),.002,s),Wn(Me,d,r,n,Math.max(2,Math.round(c*.03)),.002,s),Fe(Qe,w,r,n,1);for(let x=0;x<i;x++)Ae[x]=_(.3,.7,Ae[x])*h[x],Me[x]=_(.3,.7,Me[x])*h[x]*(1-Ae[x]),ge[x]=_(.3,.7,ge[x])*(1-Ae[x])*(1-Me[x])*(1-_(.15,.4,Qe[x]));Ca(Ae,w,r,n,2),Ca(ge,w,r,n,2),Ca(Me,w,r,n,1),Fe(Ae,w,r,n,1),Fe(ge,w,r,n,1),Fe(Me,w,r,n,1);let ft=1/Math.max(.02,ut($,.97)),br=1/Math.max(.01,ut(Ge,.9)),pt=ut(be,.97),ie=ut(be,.1),Ve=_(.06,.25,pt-ie),Pe=s.take();for(let x=0;x<n;x++)for(let U=0;U<r;U++){let P=x*r+U,Te=(U+.5)/r,ne=(x+.5)/n,ve=Math.max(Ae[P],ge[P]),Ee=T[P]+S[P]+O[P],k=et(((T[P]+S[P]*.6)/(Ee+.004)-.25)/.55)*.6+et((T[P]+S[P])/te)*.4,Y=_(.04,.35,Ee/te)*(1-ve),re=et((be[P]-ie)/Math.max(.05,pt-ie))*.55+(1-et(Ge[P]*br))*.25+et((V[P]-ae[P])*2+.3)*.2*Z,ee=Ve*_(.12,.35,F[P])*(.4+.6*le),de=ne<j?.45:.45+.55*_(0,1,(ne-j)/Math.max(.15,1-j)),ye=le*de+(1-le)*(.5+(ne-.5)*.4),Le=T[P]/(T[P]+S[P]+1e-4),He=_(.2,.7,(T[P]+S[P])/te)*(.35+.65*le)*(1-ve),ke=1-et(Math.hypot((Te-.5)*1.2,ne-.52)*1.5),ze=et($[P]*ft)*(.55+.45*ke),ot=.3*Y,Oe=.25*ee,lt=.12+.45*le,ct=.12*He,Ht=.35*(1-.4*le)*(1-ve);Pe[P]=(ot*k+Oe*(1-re)+lt*ye+ct*et(1.6-Le*1.6)+Ht*ze+.08*.5)/(ot+Oe+lt+ct+Ht+.08)*(1-.85*Ae[P])*(1-.45*ge[P]*(1-le))}let It=Ta(e,r,n);if(It.key!=="none")for(let x=0;x<i;x++)Pe[x]=It.subject[x]*.7+Pe[x]*.3;return Fe(Pe,w,r,n,Math.max(1,Math.round(c*.03))),W0(Pe,ae,H,V,r,n,Math.max(2,Math.round(c*.07)),.004,s),{depth:Pe,water:ge,sky:Ae,falls:Me}}function Sa(e,t,r,n,s,i,c){if(t===i&&r===c)return e[s*i+n];let o=Math.max(0,Math.min(t-1,(n+.5)*t/i-.5)),u=Math.max(0,Math.min(r-1,(s+.5)*r/c-.5)),f=Math.min(t-2,Math.floor(o)),d=Math.min(r-2,Math.floor(u)),h=o-f,w=u-d;if(f<0||d<0)return e[Math.round(u)*t+Math.round(o)];let v=d*t+f,b=v+t;return(e[v]*(1-h)+e[v+1]*h)*(1-w)+(e[b]*(1-h)+e[b+1]*h)*w}function ii(e,t,r,n,s=e){let i=t*r,c=n?.length===i*_t?n:new Float32Array(i*_t);if(!i)return c;let o=Math.min(t,r),u=new Float32Array(i),f=new Float32Array(i),d=new Float32Array(i),h=new Float32Array(i),w=new Float32Array(i),v=new Float32Array(i);for(let R=0;R<i;R++){let X=e[R*4+3]/255;u[R]=(e[R*4]*.299+e[R*4+1]*.587+e[R*4+2]*.114)/255*X}f.set(u),Fe(f,v,t,r,Math.max(1,Math.round(o*.012))),d.set(u),Fe(d,v,t,r,Math.max(1,Math.round(o*.03)));for(let R=0;R<i;R++){h[R]=Math.abs(u[R]-f[R]);let X=Math.max(0,u[R]-.55)/.45;w[R]=X*X}Fe(h,v,t,r,Math.max(1,Math.round(o*.02)));let b=1/Math.max(.02,ut(h,.95));Fe(w,v,t,r,Math.max(1,Math.round(o*.05)));let M=1/Math.max(.03,ut(w,.98)),y=Math.max(1,Math.ceil(Math.sqrt(i/Y0))),A=Math.max(1,Math.floor(t/y)),F=Math.max(1,Math.floor(r/y)),a=A*F,T=e,S=s;if(y>1){let R=new Uint8ClampedArray(a*4),X=s===e?R:new Uint8ClampedArray(a*4);for(let j=0;j<F;j++)for(let oe=0;oe<A;oe++){let le=[0,0,0,0,0,0,0];for(let $=j*y;$<(j+1)*y;$++)for(let D=oe*y;D<(oe+1)*y;D++){let pe=($*t+D)*4;for(let ce=0;ce<4;ce++)le[ce]+=e[pe+ce];if(X!==R)for(let ce=0;ce<3;ce++)le[4+ce]+=s[pe+ce]}let be=(j*A+oe)*4,Ge=y*y;for(let $=0;$<4;$++)R[be+$]=le[$]/Ge;if(X!==R){for(let $=0;$<3;$++)X[be+$]=le[4+$]/Ge;X[be+3]=R[be+3]}}T=R,S=X}Ba?.n!==a&&(Ba=new Vn(a)),Ba.reset();let{depth:O,water:N,sky:K,falls:te}=K0(T,S,A,F,Ba),ae=ut(O,.03),H=ut(O,.97),V=Math.max(.05,H-ae),Q=0,C=0,I=0,q=new Float32Array(i);for(let R=0;R<r;R++)for(let X=0;X<t;X++){let j=R*t+X,oe=j*_t,le=et((Sa(O,A,F,X,R,t,r)-ae)/V);c[oe+1]=le,c[oe+8]=et(Sa(N,A,F,X,R,t,r)),c[oe+9]=et(Sa(K,A,F,X,R,t,r)),c[oe+10]=et(Sa(te,A,F,X,R,t,r));let be=le*le*le*(.25+u[j]);Q+=(X+.5)/t*be,C+=(R+.5)/r*be,I+=be,q[j]=Math.hypot(d[R*t+Math.min(t-1,X+1)]-d[R*t+Math.max(0,X-1)],d[Math.min(r-1,R+1)*t+X]-d[Math.max(0,R-1)*t+X])}Q=I>0?Math.max(.3,Math.min(.7,Q/I)):.5,C=I>0?Math.max(.3,Math.min(.7,C/I)):.5;let Z=1/Math.max(.004,ut(q,.97));for(let R=0;R<r;R++)for(let X=0;X<t;X++){let j=R*t+X,oe=j*_t,le=(d[R*t+Math.min(t-1,X+1)]-d[R*t+Math.max(0,X-1)])*Z,be=(d[Math.min(r-1,R+1)*t+X]-d[Math.max(0,R-1)*t+X])*Z;c[oe]=d[j],c[oe+2]=Math.min(1,w[j]*M),c[oe+3]=Math.min(1,h[j]*b),c[oe+4]=Math.max(-1,Math.min(1,-le)),c[oe+5]=Math.max(-1,Math.min(1,-be)),c[oe+6]=Q,c[oe+7]=C}return c}var mr=(e,t,r)=>{let n=Math.max(0,Math.min(1,(r-e)/(t-e)));return n*n*(3-2*n)},Pa=class{constructor(t,r){this.base=40;this.mass=0;this.calm=0;this.drift=[0,0];this.fade=3;this.age=0;this.peak=0;this.front=0;this.live=!1;this.bins=new Uint32Array(64);this.spare=new Float32Array(0);this.cols=Math.max(3,t|0),this.rows=Math.max(3,r|0);let n=this.cols*this.rows;this.h=new Float32Array(n),this.p=new Float32Array(n),this.speed=new Float32Array(n).fill(1),this.damp=new Float32Array(n).fill(1),this.wall=new Float32Array(n),this.trace=new Float32Array(n)}clear(){this.h.fill(0),this.p.fill(0),this.trace.fill(0),this.live=!1,this.peak=0}drop(t,r,n=1,s=3){let{cols:i,rows:c,h:o,p:u}=this,f=Math.max(1,s),d=Math.ceil(f*3);for(let h=Math.max(1,Math.floor(r-d));h<Math.min(c-1,Math.ceil(r+d));h++)for(let w=Math.max(1,Math.floor(t-d));w<Math.min(i-1,Math.ceil(t+d));w++){let v=w-t,b=h-r,M=(v*v+b*b)/(f*f),y=n*(1-M)*Math.exp(-M),A=h*i+w;o[A]+=y,u[A]+=y}this.age=0,this.live=!0,this.peak=Math.max(this.peak,n),this.front=Math.max(this.front,n)}step(t,r=1){if(!this.live||!(t>0))return this.live;t=Math.min(.05,t),this.age+=t;let{cols:n,rows:s,speed:i,damp:c,wall:o,trace:u}=this,f=Math.max(0,this.base*r),d=0;for(let H=0;H<i.length;H++)i[H]>d&&(d=i[H]);let h=Math.max(1,Math.min(8,Math.ceil(f*t*Math.sqrt(d)/.6))),w=this.calm,v=t/h,b=f*v*(f*v),M=this.mass*v*v,y=this.h,A=this.p;for(let H=0;H<h;H++){for(let Q=1;Q<s-1;Q++)for(let C=1,I=Q*n+1;C<n-1;C++,I++){let q=y[I],Z=y[I-1]+y[I+1]+y[I-n]+y[I+n]-4*q,R=u[I],X=R>.02?Math.max(0,1-Math.abs(q)/R):0,j=w*X*X*v,oe=1-Math.min(.5,c[I]*v+j);A[I]=(q+(q-A[I])*oe+b*i[I]*Z-M*q)*(1-o[I])*(1-Math.min(.5,j*.5))}let V=y;y=A,A=V}this.h=y,this.p=A;let F=this.drift[0]*t,a=this.drift[1]*t;(F||a)&&(this.carry(y,F,a),this.carry(A,F,a));for(let H=0;H<n;H++)y[H]=y[n+H]*.5,y[(s-1)*n+H]=y[(s-2)*n+H]*.5;for(let H=0;H<s;H++)y[H*n]=y[H*n+1]*.5,y[H*n+n-1]=y[H*n+n-2]*.5;let T=Math.exp(-t*this.fade),S=0;for(let H=0;H<y.length;H++){let V=Math.abs(y[H]);V>S&&(S=V);let Q=u[H]*T;u[H]=V>=Q?V:Q<1e-4?0:Q}this.peak=S;let O=this.bins.fill(0),N=S*.05,K=0;for(let H=0;H<y.length;H++)y[H]>N&&(O[Math.min(63,y[H]/S*64|0)]++,K++);let te=0,ae=63;for(;ae>0&&(te+=O[ae],!(te>=K*.08));ae--);return this.front=Math.max(S*.15,(ae+1)/64*S),S<.004?(this.clear(),!1):!0}carry(t,r,n){let{cols:s,rows:i}=this;this.spare.length!==t.length&&(this.spare=new Float32Array(t.length));let c=this.spare;for(let o=0,u=0;o<i;o++){let f=Math.min(i-1.001,Math.max(0,o-n)),d=f|0,h=f-d;for(let w=0;w<s;w++,u++){let v=Math.min(s-1.001,Math.max(0,w-r)),b=v|0,M=v-b,y=d*s+b;c[u]=(t[y]*(1-M)+t[y+1]*M)*(1-h)+(t[y+s]*(1-M)+t[y+s+1]*M)*h}}t.set(c)}slope(t,r){let{h:n,cols:s}=this,i=n.length;return r[0]=(n[Math.min(i-1,t+1)]-n[Math.max(0,t-1)])*.5,r[1]=(n[Math.min(i-1,t+s)]-n[Math.max(0,t-s)])*.5,r}};function ci(e,t,r=[-.5,-.8],n=e.cols,s=e.rows){let{cols:i,rows:c,speed:o,damp:u,wall:f}=e,d=_t;if(t.length!==n*s*d)return r;let h=0,w=0,v=0;for(let b=0,M=0;b<c;b++){let y=Math.min(s-1,b*s/c|0);for(let A=0;A<i;A++,M++){let F=Math.min(n-1,A*n/i|0),a=(y*n+F)*d,T=t[a+3],S=t[a+8],O=t[a+9],N=t[a+2],K=t[a+1],te=F<n-1?d:0,ae=F>0?-d:0,H=y<s-1?n*d:0,V=y>0?-n*d:0,Q=Math.hypot(t[a+1+te]-t[a+1+ae],t[a+1+H]-t[a+1+V]),C=Math.hypot(t[a+4],t[a+5]),I=Math.max(S,O*.9),q=1-mr(.2,.8,T),Z=Math.max(.12,Math.max(I,.2+.65*q)*(1-.45*mr(.55,.95,K)*(1-S)));o[M]=Z*Z;let R=Math.max(0,1-I);u[M]=.9*S+1.6*O*(1-S)+R*(1.4+6.5*mr(.25,.9,T)),f[M]=Math.min(.4,.35*mr(.12,.35,Q)*(1-S*.6)+.1*mr(.6,1,C)*(1-I)),h+=(A/(i-1)-.5)*N,w+=(b/(c-1)-.5)*N,v+=N}}if(li(o,i,c,2),li(u,i,c,1),v>.5){let b=Math.hypot(h,w);b/v>.02&&(r[0]=h/b,r[1]=w/b)}return r}function li(e,t,r,n){let s=new Float32Array(e.length);for(let i=0;i<2;i++){let c=i?s:e,o=i?e:s;for(let u=0;u<r;u++)for(let f=0;f<t;f++){let d=0,h=0;for(let w=-n;w<=n;w++){let v=i?f:f+w,b=i?u+w:u;v<0||b<0||v>=t||b>=r||(d+=c[b*t+v],h++)}o[u*t+f]=d/h}}}function ui(e,t,r,n,s,i=e[0]?.cols??0,c=e[0]?.rows??0){if(!e.length)return s;let{cols:o,rows:u}=e[0],f=_t,d=e.length,h=e.map((y,A)=>(t[A]??1)/Math.max(.01,y.front)),w=n[0],v=n[1],b=r.length===i*c*f,M=y=>{let A=0;for(let F=0;F<d;F++)A+=e[F].h[y]*h[F];return A};for(let y=0,A=0;y<u;y++){let F=Math.min(c-1,y*c/u|0);for(let a=0;a<o;a++,A++){let T=M(A),S=(F*i+Math.min(i-1,a*i/o|0))*f,O=0;for(let j=0;j<d;j++)O=Math.max(O,e[j].trace[A]*h[j]);let N=b?r[S+9]:0,K=b?Math.max(r[S+8],.75*(1-mr(.1,.45,r[S+3]))*(1-N)):0,te=Math.max(0,1-Math.max(K,N)),ae=(M(a<o-1?A+1:A)-M(a>0?A-1:A))*.5,H=(M(y<u-1?A+o:A)-M(y>0?A-o:A))*.5,V=-ae*6+(b?r[S+4]*.35:0),Q=-H*6+(b?r[S+5]*.35:0),C=V*w+Q*v,I=Math.max(-1,Math.min(1,C)),q=T>0?T:T*.45,Z=K*(q*.8+I*.4*Math.min(1,Math.abs(T)*4))+N*(Math.min(1,O)*.3+q*.15)+te*(q*.55+I*.25*Math.min(1,Math.abs(T)*4)),R=K*Math.max(0,I)**3*Math.min(1,Math.max(0,T)*3)*.9+te*Math.max(0,I)**4*Math.min(1,Math.max(0,T)*3)*.25;Z=Math.max(-1,Math.min(1,Z));let X=Math.round(Z*32767+32768);s[A*4]=X>>>8,s[A*4+1]=X&255,s[A*4+2]=Math.round(Math.min(1,R)*255),s[A*4+3]=255}}return s}var V0=["none","flow","orb","drift","swell","caustics","contour","aurora","ripple","halo","interference","mesh","cascade","constellation","topographic","ribbon","zine"],jt=["glyph","dot","pixel","mosaic","lego","voxel","disco","dither","hex","led","cmyk","stipple","engraving","crosshatch","woodblock","risograph","pointillism","inlay","tick","bayer","blue-noise"],Xr=["plain","ascii","hybrid","grain","gradient","bayer","halftone","mercury","prism","foil","silk"],J0=[{value:"fluid",label:"Fluid",description:"An ink-in-water wake that bends the image and swirls the characters."},{value:"lantern",label:"Lantern",description:"A soft light follows the pointer and lifts the characters it passes, without distortion."},{value:"trail",label:"Trail",description:"The Asciify Trail: in the wake, sparse characters fill in and dense ones open up, then settle. No distortion."},{value:"loupe",label:"Loupe",description:"A glass loupe glides after the pointer and magnifies the characters it covers."},{value:"reveal",label:"Reveal",description:"Under a soft spotlight the characters take the source image's own colours. Best over a photo or video in one ink."},{value:"liquid-glass",label:"Liquid glass",description:"A glass lens rides the pointer and stretches with its speed: it magnifies what it covers, splits light at the rim and catches a highlight."},{value:"gold-burnish",label:"Gold burnish",description:"A warm light under the pointer rakes across the picture's relief: high points catch a brushed-gold highlight, low points fall into shadow."},{value:"studio-light",label:"Studio light",description:"The pointer is a softbox over the surface: forms turn toward it and fall away into shadow, with a clean highlight on near edges."},{value:"silk-fold",label:"Silk fold",description:"The picture folds like silk along the pointer's path, its creases catching a pearl sheen, and smooths out when the hand stops."},{value:"gravity",label:"Gravity",description:"A gravity well under the pointer: the picture bends round a dark core with a bright rim."},{value:"ripple",label:"Ripple",description:"Rings travel out from the pointer and fade, lifting the characters as they pass."},{value:"scatter",label:"Scatter",description:"Characters near the pointer shuffle to other glyphs and settle back as it moves on."},{value:"none",label:"Off",description:"The field stays still under the pointer."}],Z0=[{value:"surface",label:"Surface",description:"A wave travels over the picture, fast over smooth areas and slow on detail, wrapping round the subject. Photos and video."},{value:"depth",label:"Depth",description:"A shockwave rolls across the picture's 3D depth, wrapping over the subject before it crosses depth edges. Photos and video."},{value:"ring",label:"Ring",description:"A plain ring spreads from the press."},{value:"liquid-glass",label:"Liquid glass",description:"A glass ripple runs out from the press, bending the picture under it and catching light on its crest."},{value:"gold-bloom",label:"Gold bloom",description:"Warm gold light blooms from the press and flows outward over the surface's depth."},{value:"ink-drop",label:"Ink drop",description:"A drop of ultramarine ink lands where you press, feathers out along the grain and slowly lifts away."},{value:"silk-sweep",label:"Silk sweep",description:"A band of pearl light sweeps out over the surface's depth, combed into fine silk threads."},{value:"glyph-decode",label:"Glyph decode",description:"A ring of characters scrambles outward and decodes back into the picture behind its front."},{value:"none",label:"Off",description:"Presses leave the field alone."}],$0={radius:.13,strength:.5,trail:.45,follow:12},el={bloom:0,bloomRadius:2,scanlines:0,grain:0,chroma:0,curvature:0,vignette:0,glitch:0,dust:0,tint:"",tintAmount:0,tintBlend:"color"},tl={strength:.55,radius:.45},yt={radius:.075,force:1,dissipation:1.6,refraction:.03,glow:.55,resolution:128,curl:24},rl={charset:" .,:-=+*#%@",cellSize:12,cellAspect:1,cellFit:"pixel",font:'ui-monospace, "SF Mono", Menlo, Consolas, monospace',fontWeight:500,glyphScale:.8,mark:"glyph",surface:"plain",dotScale:.9,markAngle:-35,accents:0,shuffle:0,sample:"area",linePitch:.5,lineWeight:1,sparkle:0,textRepeat:"flow",glyphOrder:"tone",color:"ink",ink:"#f3ba32",highlight:"auto",background:"transparent",brightness:0,contrast:1,gamma:1,invert:!1,levels:"auto",blend:"auto",saturation:1.1,ramp:[],shade:.5,backdrop:0,fit:"cover",focus:{x:.5,y:.5},vignette:0,drift:0,scene:"flow",scale:1,clear:!1,speed:1,hover:"fluid",fluid:yt,lantern:$0,trail:tl,post:el,scope:"all",tap:"surface",depth:!1,maxPixelRatio:2,respectReducedMotion:!0},J=(e,t,r,n)=>typeof e=="number"&&Number.isFinite(e)?Math.min(r,Math.max(t,e)):n,Ra=(e,t)=>typeof e=="string"&&/^#([\\da-f]{3}|[\\da-f]{6})$/i.test(e.trim())?e.trim().toLowerCase():t,fi=/^[\\u0020-\\u007e\\u00a0-\\u02ff\\u0370-\\u0482\\u048a-\\u052f\\u2010-\\u20cf\\u2100-\\u2bff]*$/,ka;function Rt(e){return Da(e).slice()}var Nr=new Map;function Da(e){let t=Nr.get(e);if(t)return t;let r=al(e);return Nr.size>=32&&Nr.delete(Nr.keys().next().value),Nr.set(e,r),r}function al(e){if(!fi.test(e)&&ka===void 0){let r=Intl.Segmenter;ka=r?new r(void 0,{granularity:"grapheme"}):null}return(ka&&!fi.test(e)?Array.from(ka.segment(e),r=>r.segment):Array.from(e)).filter(r=>r!==\`
\`&&r!=="\\r"&&r!=="	").slice(0,256)}function nl(e){let t=Rt(e).filter(r=>r.trim());return t.length>0&&t.filter(wa).length*2>t.length}var ol=(e,t,r)=>{let n=jt.includes(e)?e:t;return(n==="glyph"||n==="inlay")&&nl(r)},sl=(e,t)=>{if(!Array.isArray(e))return t;let r=e.map(n=>Ra(n,"")).filter(Boolean).slice(0,6);return r.length>=2?r:[]};function Jn(e={},t=rl){let r=typeof e.charset=="string"&&Rt(e.charset).length>=2?e.charset:t.charset,n=t.fluid||yt,s=e.fluid===void 0?t.fluid:e.fluid,i=s===!1?!1:(()=>{let d=s===!0||!s?n:{...n,...s};return{radius:J(d.radius,.005,.5,yt.radius),force:J(d.force,0,8,yt.force),dissipation:J(d.dissipation,.05,20,yt.dissipation),refraction:J(d.refraction,0,.5,yt.refraction),glow:J(d.glow,0,2,yt.glow),resolution:Math.round(J(d.resolution,16,512,yt.resolution)),curl:J(d.curl,0,80,yt.curl)}})(),c=V0.includes(e.scene)?e.scene:t.scene,o=!!e.clear&&typeof e.clear=="object"&&("element"in e.clear||"nodeType"in e.clear||"rects"in e.clear),u=e.clear===void 0||o?t.clear:e.clear,f=u?{x:J(u.x,-.5,1.5,.25),y:J(u.y,-.5,1.5,.3),width:J(u.width,0,2,.5),height:J(u.height,0,2,.4),feather:J(u.feather,.005,1,.12),shape:u.shape==="rect"?"rect":"ellipse",pointer:J(u.pointer,0,1,0)}:!1;return{charset:r,cellSize:J(e.cellSize,1,96,t.cellSize),cellAspect:ol(e.mark,t.mark,r)?Math.max(1,J(e.cellAspect,.3,2,t.cellAspect)):J(e.cellAspect,.3,2,t.cellAspect),cellFit:e.cellFit==="fill"||e.cellFit==="pixel"?e.cellFit:t.cellFit,font:typeof e.font=="string"&&e.font.trim()?e.font:t.font,fontWeight:Math.round(J(e.fontWeight,100,900,t.fontWeight)),glyphScale:J(e.glyphScale,.3,1.6,t.glyphScale),mark:jt.includes(e.mark)?e.mark:t.mark,surface:Xr.includes(e.surface)?e.surface:t.surface,dotScale:J(e.dotScale,.1,1.4,t.dotScale),markAngle:J(e.markAngle,-360,360,t.markAngle),accents:J(e.accents,0,.3,t.accents),shuffle:J(e.shuffle,0,4,t.shuffle),sample:e.sample==="point"||e.sample==="area"||e.sample==="shape"?e.sample:t.sample,linePitch:J(e.linePitch,.2,4,t.linePitch),lineWeight:J(e.lineWeight,.2,3,t.lineWeight),sparkle:J(e.sparkle,0,.05,t.sparkle),textRepeat:e.textRepeat==="row"||e.textRepeat==="flow"?e.textRepeat:t.textRepeat,glyphOrder:e.glyphOrder==="text"||e.glyphOrder==="tone"||e.glyphOrder==="scatter"?e.glyphOrder:t.glyphOrder,color:e.color==="source"||e.color==="ink"?e.color:t.color,ink:Ra(e.ink,t.ink),highlight:e.highlight==="auto"?"auto":Ra(e.highlight,t.highlight),ramp:sl(e.ramp,t.ramp),background:e.background==="transparent"?"transparent":Ra(e.background,t.background),brightness:J(e.brightness,-1,1,t.brightness),contrast:J(e.contrast,0,4,t.contrast),gamma:J(e.gamma,.2,5,t.gamma),invert:typeof e.invert=="boolean"?e.invert:t.invert,levels:e.levels==="none"||e.levels==="auto"?e.levels:t.levels,blend:e.blend==="auto"||e.blend==="coarse"||e.blend==="on"||e.blend==="off"?e.blend:t.blend,saturation:J(e.saturation,0,3,t.saturation),shade:J(e.shade,0,1,t.shade),backdrop:J(e.backdrop,0,1,t.backdrop),fit:e.fit==="contain"||e.fit==="cover"?e.fit:t.fit,focus:{x:J(e.focus?.x,0,1,t.focus.x),y:J(e.focus?.y,0,1,t.focus.y)},vignette:J(e.vignette,0,1,t.vignette),drift:J(e.drift,0,2,t.drift),scene:c,scale:J(e.scale,.2,6,t.scale),clear:f,speed:J(e.speed,0,5,t.speed),hover:J0.some(d=>d.value===e.hover)?e.hover:t.hover,fluid:i,lantern:{radius:J(e.lantern?.radius,.02,.6,t.lantern.radius),strength:J(e.lantern?.strength,0,1.5,t.lantern.strength),trail:J(e.lantern?.trail,0,3,t.lantern.trail),follow:J(e.lantern?.follow,1,60,t.lantern.follow)},trail:{strength:J(e.trail?.strength,0,1,t.trail.strength),radius:J(e.trail?.radius,.1,1,t.trail.radius)},post:{bloom:J(e.post?.bloom,0,2,t.post.bloom),bloomRadius:J(e.post?.bloomRadius,.5,8,t.post.bloomRadius),scanlines:J(e.post?.scanlines,0,1,t.post.scanlines),grain:J(e.post?.grain,0,1,t.post.grain),chroma:J(e.post?.chroma,0,1,t.post.chroma),curvature:J(e.post?.curvature,0,1,t.post.curvature),vignette:J(e.post?.vignette,0,1,t.post.vignette),glitch:J(e.post?.glitch,0,1,t.post.glitch),dust:J(e.post?.dust,0,1,t.post.dust),tint:typeof e.post?.tint=="string"?e.post.tint.trim():t.post.tint,tintAmount:J(e.post?.tintAmount,0,1,t.post.tintAmount),tintBlend:e.post?.tintBlend==="multiply"||e.post?.tintBlend==="screen"||e.post?.tintBlend==="overlay"||e.post?.tintBlend==="color"?e.post.tintBlend:t.post.tintBlend},scope:e.scope===void 0?t.scope:Zs(e.scope),tap:Z0.some(d=>d.value===e.tap)?e.tap:t.tap,depth:typeof e.depth=="boolean"?e.depth:t.depth,maxPixelRatio:J(e.maxPixelRatio,.5,4,t.maxPixelRatio),respectReducedMotion:typeof e.respectReducedMotion=="boolean"?e.respectReducedMotion:t.respectReducedMotion}}function Zn(e,t,r,n,s,i={x:.5,y:.5}){if(!(e>0&&t>0&&r>0&&n>0))return{scale:[1,1],offset:[0,0]};let c=e/t,o=r/n,u=o>c,f=s==="cover"?u?[c/o,1]:[1,o/c]:u?[1,o/c]:[c/o,1],d=s==="cover"?[(1-f[0])*i.x,(1-f[1])*i.y]:[(1-f[0])*.5,(1-f[1])*.5];return{scale:f,offset:d}}function di(e,t,r,n,s,i,c=8){if(!(r>=16&&n>=16&&e>0&&t>0&&s>0))return 1;let o=i==="cover"?Math.min(e/r,t/n):Math.max(e/r,t/n),u=c/s/o;return u>.5?1:2**-Math.floor(Math.log2(1/u))}function hi(e,t,r,n,s,i,c){if(e!=="fill"||!(s>0&&i>0))return[c.width,c.height];let o=t*n,u=o*r;return[s/Math.max(1,Math.floor(s/u+1e-6)),i/Math.max(1,Math.floor(i/o+1e-6))]}function La(e,t,r,n){let s=Math.max(2,Math.round(e*r)),i=Math.max(2,Math.round(s*t)),c=Math.min(16,Math.max(1,n)),o=Math.ceil(n/c);return{width:i,height:s,columns:c,rows:o,atlasWidth:c*i,atlasHeight:o*s}}function pr(e){let t=e.replace("#",""),r=t.length===3?t.split("").map(s=>s+s).join(""):t,n=Number.parseInt(r,16);return Number.isFinite(n)&&r.length===6?[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]:[0,0,0]}function $n(e){let t=new Uint32Array(256),r=0;for(let c=0;c+3<e.length;c+=4)e[c+3]<8||(t[Math.round(.2126*e[c]+.7152*e[c+1]+.0722*e[c+2])]++,r++);if(!r)return[0,1];let n=c=>{let o=0;for(let u=0;u<256;u++)if(o+=t[u],o>=r*c)return u/255;return 1},s=n(.02),i=n(.98);return i-s<.08?[0,1]:[s,i]}var gr=e=>e.hover==="fluid"&&!e.fluid?"none":e.hover;function mi(e,t,r=24,n=.12,s="ellipse"){return e.width>0&&e.height>0?{x:(t.left-r-e.left)/e.width,y:(t.top-r-e.top)/e.height,width:(t.width+r*2)/e.width,height:(t.height+r*2)/e.height,feather:n,shape:s}:!1}function pi(e){let t=Rt(e),r=[];for(let n=0;n<t.length&&r.length<16;){if(!t[n].trim()){n++;continue}let s=n;for(;n<t.length&&t[n].trim();)n++;r.push(s,n-s)}return r}function gi(e,t,r=256){let n=Math.min(.16666666666666666,r/Math.max(1,e,t));return[Math.max(2,Math.round(e*n)),Math.max(2,Math.round(t*n))]}function vi(e,t,r,n,s=8,i=28,c=new Uint8Array(r*n)){let o=r*n;if(c.length!==o&&(c=new Uint8Array(o)),c.fill(0),!(t.width>0&&t.height>0)||!e.length)return c;let u=r/t.width,f=n/t.height,d=Math.max(0,Math.round(i/2.56*u)),h=s+i*.5;for(let M of e){if(!(M.width>0&&M.height>0))continue;let y=Math.max(0,Math.round((M.left-h-t.left)*u)),A=Math.min(r,Math.round((M.left+M.width+h-t.left)*u)),F=Math.max(0,Math.round((M.top-h-t.top)*f)),a=Math.min(n,Math.round((M.top+M.height+h-t.top)*f));for(let T=F;T<a;T++)c.fill(255,(n-1-T)*r+y,(n-1-T)*r+Math.max(y,A))}if(!d)return c;let w=new Float32Array(Math.max(r,n)),v=new Float32Array(Math.max(r,n)+1),b=(M,y,A)=>{for(let F=0;F<3;F++){for(let a=0;a<M;a++)w[a]=c[A+a*y];v[0]=0;for(let a=0;a<M;a++)v[a+1]=v[a]+w[a];for(let a=0;a<M;a++){let T=Math.max(0,a-d),S=Math.min(M,a+d+1);c[A+a*y]=Math.round((v[S]-v[T])/(S-T))}}};for(let M=0;M<n;M++)b(r,1,M*r);for(let M=0;M<r;M++)b(n,r,M);return c}var xi=!1,il=6,ll=4,cl=.08,ul=/\\.(mp4|webm|mov|m4v|ogv)(\\?|#|$)/i;var fl=()=>{let e=typeof navigator>"u"?void 0:navigator;return 1e3/(!!e&&(e.hardwareConcurrency>0&&e.hardwareConcurrency<=2||!!e.deviceMemory&&e.deviceMemory<=2||!!e.connection?.saveData)?30:60)-2},dl=3840*2160;var bi=new WeakMap;function Dt(e,t){let r=bi.get(e);(!r||r.length!==t.length)&&bi.set(e,r=new Float64Array(t.length).fill(NaN));let n=!1;for(let s=0;s<t.length;s++)r[s]!==t[s]&&(n=!0,r[s]=t[s]);return n}var hl=[new Float64Array(1),new Float64Array(2),new Float64Array(3),new Float64Array(4)],qr=(e,t,r,n)=>{let s=n!==void 0?4:r!==void 0?3:t!==void 0?2:1,i=hl[s-1];return i[0]=e,s>1&&(i[1]=t),s>2&&(i[2]=r),s>3&&(i[3]=n),i},W=(e,t,r)=>{t&&Dt(t,qr(r))&&e.uniform1f(t,r)},Be=(e,t,r)=>{t&&Dt(t,qr(r))&&e.uniform1i(t,r)},Xe=(e,t,r,n)=>{t&&Dt(t,qr(r,n))&&e.uniform2f(t,r,n)},ml=(e,t,r,n,s)=>{t&&Dt(t,qr(r,n,s))&&e.uniform3f(t,r,n,s)},_e=(e,t,r,n,s,i)=>{t&&Dt(t,qr(r,n,s,i))&&e.uniform4f(t,r,n,s,i)},pl=(e,t,r)=>{t&&Dt(t,r)&&e.uniform2fv(t,r)},_r=(e,t,r)=>{t&&Dt(t,r)&&e.uniform3fv(t,r)},jr=(e,t,r)=>{t&&Dt(t,r)&&e.uniform4fv(t,r)},to=0,gl=2,vl=1280*720,Ia={alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!0,powerPreference:"high-performance"},ro=(e,t)=>\`\${e.fontWeight} \${Math.max(1,t.height*e.glyphScale)}px \${e.font}\`,yi=(e,t)=>\`\${Da(e.charset).join("")}\\0\${ro(e,t)}\\0\${t.width}x\${t.height}x\${t.columns}\`;function xl(e,t,r,n){let s=Math.min(globalThis.devicePixelRatio||1,e.maxPixelRatio,Math.sqrt(dl/Math.max(1,t*r)));return n<1&&s>1?Math.max(1,s*n):s}var At={atlas:(e,t,r)=>Ei(e,t,r),shapes:e=>bl(e),blueNoise:()=>null},Ai=(e,t)=>yi(e,t);function Ei(e,t,r){let n=Rt(e.charset),s=document.createElement("canvas");s.width=t.atlasWidth,s.height=t.atlasHeight;let i=s.getContext("2d");i.fillStyle="#fff",i.textAlign="center",i.textBaseline="alphabetic";let c=ro(e,t),o=Math.max(1,t.height*e.glyphScale),u=\`\${e.fontWeight} \${o}px \${Js}, \${e.font}\`;i.font=c;let f=i.measureText("M"),d=f.actualBoundingBoxAscent||t.height*e.glyphScale*.7,h=f.actualBoundingBoxDescent||0,w=(t.height+d-h)/2;n.forEach((M,y)=>{let A=y%t.columns*t.width+t.width/2,F=Math.floor(y/t.columns)*t.height+w,a=wa(M);if(i.save(),i.beginPath(),i.rect(A-t.width/2,F-w,t.width,t.height),i.clip(),a){i.font=u;let T=i.measureText(M),S=Math.max(T.width,(T.actualBoundingBoxLeft||0)+(T.actualBoundingBoxRight||0)),O=(T.actualBoundingBoxAscent||o*.88)+(T.actualBoundingBoxDescent||o*.12),N=Math.min(1,t.width*.94/Math.max(1,S),t.height*.94/Math.max(1,O));i.translate(A,Math.floor(y/t.columns)*t.height+t.height/2),i.scale(N,N),i.translate(((T.actualBoundingBoxLeft||0)-(T.actualBoundingBoxRight||0))/2,((T.actualBoundingBoxAscent||o*.88)-(T.actualBoundingBoxDescent||o*.12))/2),i.fillText(M,0,0),i.font=c}else{let T=i.measureText(M).width;i.translate(A,F),T>t.width*.96&&i.scale(t.width*.96/T,1),i.fillText(M,0,0)}i.restore()});let v=!0,b=document.fonts;try{v=b?.check?b.check(c,n.join("")):!0}catch{}return r&&queueMicrotask(()=>{s.width=s.height=1}),{image:s,final:v}}function bl(e){let t=Rt(e.charset),r=new Uint8Array(t.length*16),n=La(60,e.cellAspect,1,t.length);try{let{image:s}=Ei(e,n,!1),i=s,c=i.width,o=i.getContext("2d",{willReadFrequently:!0}).getImageData(0,0,i.width,i.height).data;i.width=i.height=1,t.forEach((u,f)=>{let d=f%n.columns*n.width,h=Math.floor(f/n.columns)*n.height,w=new Float64Array(15),v=new Float64Array(15),b=0;for(let y=0;y<n.height;y++)for(let A=0;A<n.width;A++){let F=o[((h+y)*c+d+A)*4+3]/255,a=Math.min(4,Math.floor(y*5/n.height))*3+Math.min(2,Math.floor(A*3/n.width));w[a]+=F,v[a]++,b+=F}let M=0;for(let y=0;y<15;y++){let A=w[y]/Math.max(1,v[y]);A>M&&(M=A),r[f*16+y]=Math.round(255*A)}r[f*16+15]=Math.round(255*Math.max(M,b/(n.width*n.height)))})}catch{}return r}var yl=(e,t)=>e.length===t.length&&e.every((r,n)=>r===t[n]);function wi(e,t={}){let r=l=>typeof HTMLElement<"u"&&l instanceof HTMLElement,n=l=>{let m=l.clear;return s(m)?{element:null,rest:{...l,clear:!1}}:r(m)?{element:{element:m},rest:{...l,clear:void 0}}:m&&typeof m=="object"&&r(m.element)?{element:m,rest:{...l,clear:void 0}}:{element:null,rest:l}},s=l=>!!l&&typeof l=="object"&&"rects"in l,i=n(t).element,c=s(t.clear)?t.clear:null,o=Jn(n(t).rest),u=t.onError,f=e.ownerDocument,d=!f||typeof document>"u"||f===document,h=t.context??"auto",w=()=>{let l=e.clientWidth||0,m=e.clientHeight||0,p=Math.min(globalThis.devicePixelRatio||1,o.maxPixelRatio);return l*m*p*p},b=!d||h==="own"||h==="auto"&&to<gl&&w()>=vl?e.getContext("webgl2",Ia):null,M=!b&&d?Ks():null,y=M?e.getContext("2d",{alpha:!0}):null,A=!!(M&&y),F=A?M.gl:b??e.getContext("webgl2",Ia);if(!F)throw new Error("WebGL2 is not available for the glyph field.");let a=F;A||to++;let T=_n(a),S=A?null:a.getContextAttributes(),O=!!S&&Object.keys(Ia).every(l=>S[l]===Ia[l]),N=A?null:new Or(a,()=>{Ot()&&he()}),K=()=>A?M.frames:N;A&&Vs(e,!0),e.setAttribute("role","img"),e.setAttribute("aria-label",t.label??"ASCII artwork"),e.dataset.renderer="glyph-field";let te=!1,ae=A?null:a.getExtension("KHR_parallel_shader_compile"),H=null,V=null,Q=null,C,I,q=null,Z=null,R=[],X=[],j=null,oe=!1,le=null,be=null,Ge=[],$=0,D=0,pe=1,ce=0,ue=La(o.cellSize,o.cellAspect,1,2),fe=2,me=0,Se=0,Ie=0,G=null,Ae=!1,Ue=null,qe=0,ge=0,Ye=0,Qe=null,Me=0,We=0,tt=0,Ke=!0,rt=0,at=[0,1],nt=-1/0,Lt=-1/0,Yr=!1,Yt=fl(),mt=new Float32Array(16),ft=!1,br=0,pt=0,ie=!0,Ve=!1,Pe=!1,It=!1,x=!1,U=!0,P=t.effects??[],Te=()=>[...Cn(o.hover)?[hs(o.hover)]:[],...pa(o.tap)?[ms(o.tap)]:[],...P].slice(0,4),ne=Te(),ve=!!t.live,Ee=[],k={target:null,at:[-1,-1],presence:0,data:new Float32Array(32),vel:[0,0],down:!1,pressed:0,taps:[],tapData:new Float32Array(kr*4)},Y=4e3;function re(l,m,p){if(!ne.length||Ve||x)return;let E=performance.now(),g=k.taps[k.taps.length-1];g&&E-g.born<60&&Math.abs(g.x-l)+Math.abs(g.y-m)<.02||(k.taps=[...k.taps,{x:l,y:m,born:E,strength:p}].slice(-kr),he())}let ee=null,de=null,ye=1/60,Le=0,He=0,ke=[],ze=new Float32Array(16),ot=()=>{if(!i)return;let{element:l,padding:m=32,feather:p=.16,shape:E="rect",pointer:g=0}=i,B=mi(e.getBoundingClientRect(),l.getBoundingClientRect(),m,p,E),z=B&&g>0?{...B,pointer:Math.min(1,Math.max(0,g))}:B,L=o.clear;JSON.stringify(L)!==JSON.stringify(z)&&(o={...o,clear:z},ie=!0)},Oe=null,lt=new Uint8Array(0),ct=0,Ht=0,Wt=!1,so=null,za=new Float64Array(0),Kt=!0,Bi=()=>{if(!c){Wt&&(Wt=!1,ie=!0);return}let l=c.rects,m=typeof l=="function"?l():l;if(m===so&&!Kt)return;so=m;let p=e.getBoundingClientRect(),[E,g]=gi(p.width,p.height),B=new Float64Array(m.length*4+6);B[0]=p.left,B[1]=p.top,B[2]=p.width,B[3]=p.height,B[4]=c.padding??8,B[5]=c.softness??28,m.forEach((L,se)=>{B[6+se*4]=L.left,B[7+se*4]=L.top,B[8+se*4]=L.width,B[9+se*4]=L.height});let z=!Kt&&B.length===za.length&&B.every((L,se)=>L===za[se]);Kt=!1,!(z&&Wt)&&(za=B,lt=vi(m,p,E,g,B[4],B[5],lt),!Pe&&(Oe??(Oe=st(a.LINEAR)),a.bindTexture(a.TEXTURE_2D,Oe),a.pixelStorei(a.UNPACK_ALIGNMENT,1),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),E!==ct||g!==Ht?a.texImage2D(a.TEXTURE_2D,0,a.R8,E,g,0,a.RED,a.UNSIGNED_BYTE,lt):a.texSubImage2D(a.TEXTURE_2D,0,0,0,E,g,a.RED,a.UNSIGNED_BYTE,lt),a.pixelStorei(a.UNPACK_ALIGNMENT,4),ct=E,Ht=g,Wt=!0,ie=!0))},io=()=>{i&&ot(),ie=!0,he()},lo=!1,yr=()=>{let l=(!!i||!!c&&typeof c.rects=="function")&&typeof window<"u"&&typeof window.addEventListener=="function";l!==lo&&(lo=l,l?window.addEventListener("scroll",io,{passive:!0,capture:!0}):window.removeEventListener("scroll",io,{capture:!0}))},Ga=l=>l==="lantern"||l==="loupe"||l==="reveal",Re={target:null,at:null,strength:0,trail:[]},Ar=new Float32Array(36),Je=null,wt=null,Wr=!1,co=()=>{if(!$||!D)return null;let l=$/D,m=Math.round(l>=1?128:128*l),p=Math.round(l>=1?128/l:128);return(!Je||Je.width!==m||Je.height!==p)&&(Je=new Ma(m,p),wt||(wt=st(a.LINEAR)),a.bindTexture(a.TEXTURE_2D,wt),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,m,p,0,a.RGBA,a.UNSIGNED_BYTE,Je.pixels),Wr=!0),Je},Ci=l=>{let m=co();return!m||!m.active?!1:(m.step(l),a.bindTexture(a.TEXTURE_2D,wt),a.texSubImage2D(a.TEXTURE_2D,0,0,0,m.width,m.height,a.RGBA,a.UNSIGNED_BYTE,m.pixels),Wr=!0,!0)},we=[],Vt=null,Er=new Uint8Array(0),Mt=!1,wr=null,Jt=null,Ua=-1,uo=[-.5,-.8],Kr=[0,0],Si=6,Pi=.12,fo=()=>{let l=we[0];if(!(!l||!G))try{if(Jt??(Jt=document.createElement("canvas").getContext("2d",{willReadFrequently:!0})),!Jt)return;let m=G instanceof HTMLVideoElement,p=m?l.cols>>1:l.cols,E=m?l.rows>>1:l.rows,g=Jt.canvas;g.width!==p||g.height!==E?(g.width=p,g.height=E):Jt.clearRect(0,0,p,E);let B=qe||1,z=ge||1;Jt.drawImage(G,Ne.offset[0]*B,Ne.offset[1]*z,Ne.scale[0]*B,Ne.scale[1]*z,0,0,p,E),wr=ii(Jt.getImageData(0,0,p,E).data,p,E,wr),Kr[0]=p,Kr[1]=E,ci(l,wr,uo,p,E);for(let L=1;L<we.length;L++)ho(l,we[L])}catch{}},ho=(l,m)=>{m.speed.set(l.speed),m.damp.set(l.damp),m.wall.set(l.wall)},mo=(l,m,p)=>{if(!$||!D)return;let E=$/D,g=Math.round(E>=1?128:128*E),B=Math.round(E>=1?128/E:128);we.length&&(we[0].cols!==g||we[0].rows!==B)&&(we=[],wr=null),Er.length!==g*B*4&&(Er=new Uint8Array(g*B*4),Vt??(Vt=st(a.LINEAR)),a.bindTexture(a.TEXTURE_2D,Vt),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,g,B,0,a.RGBA,a.UNSIGNED_BYTE,null));let z=we[we.length-1],L=z;(!z||z.age>=Pi&&we.length<Si)&&(L=new Pa(g,B),L.base=Math.min(g,B)*1.1,L.mass=0,L.calm=7,L.fade=1.6,we.push(L),we.length===1?(fo(),Ua=tt):ho(we[0],L)),L.drop(l*(g-1),m*(B-1),p,2.2),he()},po=l=>Math.min(1,Math.exp(-(l.age-.9)/.5)),ki=l=>{if(!we.length||!Vt)return Mt?(Mt=!1,!0):!1;G instanceof HTMLVideoElement&&Ua!==tt&&(fo(),Ua=tt);for(let m of we)m.step(l,.45+.55*Math.exp(-m.age/.7));return we=we.filter(m=>m.live&&po(m)>=.02),we.length?(ui(we,we.map(po),wr??new Float32Array(0),uo,Er,Kr[0],Kr[1]),a.bindTexture(a.TEXTURE_2D,Vt),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.texSubImage2D(a.TEXTURE_2D,0,0,0,we[0].cols,we[0].rows,a.RGBA,a.UNSIGNED_BYTE,Er),Mt=!0,!0):(Mt=!1,!0)},Ri=(l,m)=>{let p=o.lantern,E=Re.target;if(E){let B=Re.at;if(!B)Re.at=[E[0],E[1]];else if(Tt())B[0]=E[0],B[1]=E[1];else{let se=1-Math.exp(-p.follow*l);B[0]+=(E[0]-B[0])*se,B[1]+=(E[1]-B[1])*se}let z=Re.at,L=Re.trail[Re.trail.length-1];p.trail>0&&(!L||m-L.born>28&&Math.hypot(z[0]-L.x,z[1]-L.y)>.004)&&(Re.trail.push({x:z[0],y:z[1],born:m}),Re.trail.length>12&&Re.trail.shift())}Re.strength+=((E?1:0)-Re.strength)*(1-Math.exp(-l*(E?9:5)));let g=Re.trail;for(let B=g.length-1;B>=0;B--)p.trail>0&&m-g[B].born<p.trail*4e3||g.splice(B,1);Ar.fill(0);for(let B=0;B<g.length;B++){let z=g[B];Ar[B*3]=z.x,Ar[B*3+1]=z.y,Ar[B*3+2]=.55*Math.exp(-(m-z.born)/1e3/Math.max(.01,p.trail))}return Re.strength>.003||g.length>0},Oa=0,go=typeof matchMedia=="function"?matchMedia("(prefers-reduced-motion: reduce)"):null,vo=!!go?.matches,Tt=()=>o.respectReducedMotion&&vo,Qa,Di=new Promise(l=>{Qa=l}),gt=!0,Zt=l=>u?.(l instanceof Error?l:new Error(String(l))),xo=(l,m)=>{let p=a.createShader(l);return Ge.push(p),a.shaderSource(p,m),a.compileShader(p),p},Mr=l=>{if(A)return M.program(l);be??(be=xo(a.VERTEX_SHADER,is));let m=a.createProgram(),p=xo(a.FRAGMENT_SHADER,l);return a.attachShader(m,be),a.attachShader(m,p),a.linkProgram(m),{program:m,locations:null,fragment:p}},Vr=(l,m=!1)=>{if(l.locations)return!0;if(A)return M.linked(l,m);let{program:p,fragment:E}=l;if(!m&&ae&&!a.getProgramParameter(p,ae.COMPLETION_STATUS_KHR))return!1;if(!a.getProgramParameter(p,a.LINK_STATUS)){if(a.isContextLost())return!1;throw new Error(a.getShaderInfoLog(E)||a.getProgramInfoLog(p)||"Glyph field program failed to link.")}let g={};for(let B=a.getProgramParameter(p,a.ACTIVE_UNIFORMS)-1;B>=0;B--){let z=a.getActiveUniform(p,B).name.replace(/\\[0\\]$/,"");g[z]=a.getUniformLocation(p,z)}return l.locations=g,!0},Na=(l=!1)=>{if(!H||!V)return!1;try{if(!Vr(H,l))return!1}catch(m){if(!ne.length)throw m;let p=ne.map(E=>E.name).join(", ");return on([]),$r(),Zt(new Error(\`Field effects (\${p}) did not compile, so the field draws without them. \${m instanceof Error?m.message:String(m)}\`)),!1}return Vr(V,l)},st=l=>{let m=a.createTexture();return a.bindTexture(a.TEXTURE_2D,m),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,l),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,l===a.LINEAR_MIPMAP_LINEAR?a.LINEAR:l),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE),m},Xa=()=>{Z&&(a.deleteTexture(Z.ink),a.deleteTexture(Z.under),a.deleteFramebuffer(Z.buffer),Z.glow&&a.deleteTexture(Z.glow),Z=null)},bo=()=>hi(o.cellFit,o.cellSize,o.cellAspect,pe,$,D,ue),Li=()=>{let[l,m]=bo(),p=Math.ceil($/l-1e-4),E=Math.ceil(D/m-1e-4),g=o.post.bloom>0;if(Z&&Z.columns===p&&Z.rows===E&&!!Z.glow===g)return Z;Xa();let B=()=>{let bt=st(a.NEAREST);return a.texStorage2D(a.TEXTURE_2D,1,te?a.RGBA8:a.RGBA16F,p,E),bt},z=B(),L=B(),se=a.createFramebuffer();a.bindFramebuffer(a.FRAMEBUFFER,se),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,z,0),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT1,a.TEXTURE_2D,L,0);let it=null;return g&&(it=st(a.LINEAR_MIPMAP_LINEAR),a.texStorage2D(a.TEXTURE_2D,Math.floor(Math.log2(Math.max(p,E)))+1,a.RGBA8,p,E),a.bindFramebuffer(a.FRAMEBUFFER,se),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT2,a.TEXTURE_2D,it,0)),a.drawBuffers(it?[a.COLOR_ATTACHMENT0,a.COLOR_ATTACHMENT1,a.COLOR_ATTACHMENT2]:[a.COLOR_ATTACHMENT0,a.COLOR_ATTACHMENT1]),Z={ink:z,under:L,glow:it,buffer:se,columns:p,rows:E}},_a=()=>!!o.fluid&&gr(o)==="fluid",ja=()=>{j?.release(),oe=!1,R.forEach(l=>a.deleteTexture(l)),X.forEach(l=>a.deleteFramebuffer(l)),R=[],X=[]};function yo(){Q&&!A&&a.deleteProgram(Q.program),Q=Mr(cs(te)),A?j?.release():j?.dispose(),j=te?null:ps(a,Mr,l=>Vr(l))}let Ao=()=>{ja();let l=o.fluid;if(!l||!_a()||!$||!D)return;Q||yo();let m=l.resolution,p=$/D;if(me=p>=1?m:Math.max(8,Math.round(m*p)),Se=p>=1?Math.max(8,Math.round(m/p)):m,oe=!!j&&j.resize(me,Se),oe){Ie=0;return}let E=()=>{ja();for(let g=0;g<2;g++){let B=st(a.LINEAR);a.texImage2D(a.TEXTURE_2D,0,te?a.RGBA8:a.RGBA16F,me,Se,0,a.RGBA,te?a.UNSIGNED_BYTE:a.HALF_FLOAT,null);let z=a.createFramebuffer();a.bindFramebuffer(a.FRAMEBUFFER,z),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,B,0),R.push(B),X.push(z)}return a.checkFramebufferStatus(a.FRAMEBUFFER)===a.FRAMEBUFFER_COMPLETE};if(!E()){if(te)throw new Error("The glyph field could not allocate its fluid buffers.");te=!0,$r(),yo(),E()}for(let g of X)a.bindFramebuffer(a.FRAMEBUFFER,g),a.viewport(0,0,me,Se),a.clearColor(te?.5:0,te?.5:0,0,1),a.clear(a.COLOR_BUFFER_BIT);a.bindFramebuffer(a.FRAMEBUFFER,null),Ie=0},Jr=-1,Tr=!1,Zr=-1,qa=l=>l.post.bloom>0||l.post.scanlines>0||l.post.grain>0||l.post.chroma>0||l.post.curvature>0||l.post.vignette>0||l.post.glitch>0||l.post.dust>0||l.post.tintAmount>0&&!!l.post.tint;function $r(){H&&!A&&a.deleteProgram(H.program),V&&!A&&a.deleteProgram(V.program),Xa(),H=Mr(ma(te,ne)),Jr=jt.indexOf(o.mark),Tr=qa(o),Zr=Xr.indexOf(o.surface),V=Mr(Rr(Jr,Tr,Zr)),(A?!M.canCompileInParallel:!ae)&&Na(!0)}let Eo=()=>ro(o,ue),Ya=()=>{ie=!0,he()},Wa=()=>yi(o,ue),Ka=()=>{if(fe=Rt(o.charset).length,ue=La(o.cellSize,o.cellAspect,pe,fe),ce=pe,A){let p=Wa();if(q?.key!==p){let E=q;q=M.atlas(p,Va,Ya),M.releaseAtlas(E,Ya),C=q.texture}ie=!0;return}let{image:m}=Va();a.bindTexture(a.TEXTURE_2D,C),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,a.RGBA,a.UNSIGNED_BYTE,m),typeof m.getContext=="function"&&(m.width=m.height=1),ie=!0};function Va(){return At.atlas(o,ue,A)}let wo=typeof document>"u"?void 0:document.fonts,Ja=()=>{if(!wo?.load)return;let l=Eo();wo.load(l,Rt(o.charset).join("")).then(()=>{if(!(Ve||Pe||Eo()!==l)){if(ra++,!A){Ka(),he();return}q&&!q.final&&q.key===Wa()&&M.paintAtlas(q,Va)}},()=>{})},Mo=l=>l.trim().replace(/^["']|["']$/g,"").toLowerCase(),Ii=l=>{let m=l.fontfaces??[],p=o.font.split(",").map(Mo);m.some(E=>p.includes(Mo(E.family)))&&Ja()},Za=()=>{if(at=[0,1],na=!1,!(!G||o.levels==="none"))try{let l=document.createElement("canvas");l.width=l.height=64;let m=l.getContext("2d",{willReadFrequently:!0});G===Qe&&(m.imageSmoothingQuality="medium"),m.drawImage(G,0,0,64,64),at=$n(m.getImageData(0,0,64,64).data)}catch{at=[0,1]}},$t=null,Ft=null,er=!1,Bt=-1/0,ea=new Uint8Array(0),tr=null,rr=null,ar=!1,ta=null,zt=new Uint8Array(0),nr=null,To=-1/0,$a=()=>o.depth||o.tap==="depth"||ne.some(l=>l.depth),en=()=>{if(!G||!$a()){ar=!1,ta=null;return}if(ar&&ta===G&&!(G instanceof HTMLVideoElement)&&!ve)return;let l=qe||1,m=ge||1,p=Math.max(16,Math.round(l>=m?64:64*l/m)),E=Math.max(16,Math.round(m>=l?64:64*m/l));try{if(nr??(nr=document.createElement("canvas").getContext("2d",{willReadFrequently:!0})),!nr)return;let g=nr.canvas;g.width!==p||g.height!==E?(g.width=p,g.height=E):nr.clearRect(0,0,p,E),nr.drawImage(G,0,0,p,E);let B=nr.getImageData(0,0,p,E).data,z=Yn(B,p,E);zt.length!==p*E*4&&(zt=new Uint8Array(p*E*4));for(let L=0;L<p*E;L++){let se=L*4;zt[se]=Math.max(0,Math.min(255,Math.round(z.depth[L]*255))),zt[se+1]=Math.max(0,Math.min(255,Math.round((z.normalX[L]*.5+.5)*255))),zt[se+2]=Math.max(0,Math.min(255,Math.round((z.normalY[L]*.5+.5)*255))),zt[se+3]=Math.max(0,Math.min(255,Math.round(z.subjectMask[L]*255)))}rr??(rr=st(a.LINEAR)),a.bindTexture(a.TEXTURE_2D,rr),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,p,E,0,a.RGBA,a.UNSIGNED_BYTE,zt),ar=!0,ta=G}catch{ar=!1}},tn=()=>{if(er=!1,Br=!1,!G||o.scope==="all")return;let l=qe||1,m=ge||1,p=Math.max(8,Math.round(l>=m?96:96*l/m)),E=Math.max(8,Math.round(m>=l?96:96*m/l));try{if(tr??(tr=document.createElement("canvas").getContext("2d",{willReadFrequently:!0})),!tr)return;let g=tr.canvas;g.width!==p||g.height!==E?(g.width=p,g.height=E):tr.clearRect(0,0,p,E),tr.drawImage(G,0,0,p,E),Fo(tr.getImageData(0,0,p,E).data,p,E)}catch{return}},Fo=(l,m,p)=>{if(er=!1,Br=!1,!(!G||o.scope==="all")){if(Ft=Ta(l,m,p,null,Ft),Ft.key==="none"&&m>=24&&p>=24){let E=Yn(l instanceof Uint8ClampedArray?l:Uint8ClampedArray.from(l),m,p);Ft.subject.set(E.subjectMask),Ft.depth.set(E.depth),Ft.key="ground"}if(Ft.key!=="none"){ea.length!==m*p*4&&(ea=new Uint8Array(m*p*4));for(let E=0;E<m*p;E++)ea[E*4+3]=Math.round(Ft.subject[E]*255);$t??($t=st(a.LINEAR)),a.bindTexture(a.TEXTURE_2D,$t),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,m,p,0,a.RGBA,a.UNSIGNED_BYTE,ea),er=!0}}},Gt=null,rn="",ra=0,Ut=null,Bo="",Co=null,So=null,Po=-1,Ct=!1,or=null,Fr={levels:!1,scope:!1},aa=0,an=-1/0,vt,na=!1,Br=!1,Hi=()=>{let l=or?.poll();l&&(Fr.levels&&o.levels!=="none"&&(at=$n(l.data)),Fr.scope&&Fo(l.data,l.width,l.height),(Fr.levels||Fr.scope)&&(ie=!0))},ko=null,Ro=0,Do=0,Cr=()=>{if(!G)return;let l=performance.now(),m=G instanceof HTMLVideoElement||ve;m&&vt===void 0&&(vt=bs(a));let p=m&&!!vt;m&&!p&&Hi(),aa++;let E=aa-an>=8,g=!m||nt===-1/0?"now":l-nt>1500&&E&&o.levels!=="none"?"later":null,B=!m||Bt===-1/0?"now":l-Bt>160&&E&&o.scope!=="all"&&o.hover!=="none"?"later":null;!p&&g==="now"&&(Za(),nt=l),!p&&B==="now"&&(tn(),Bt=l),$a()&&(!m||l-To>350)&&(en(),To=l),a.bindTexture(a.TEXTURE_2D,I),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1);try{let z=G,L=z.videoWidth||z.naturalWidth||z.width,se=z.videoHeight||z.naturalHeight||z.height;if(ko===I&&Ro===L&&Do===se&&L&&se?a.texSubImage2D(a.TEXTURE_2D,0,0,0,a.RGBA,a.UNSIGNED_BYTE,G):(a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,a.RGBA,a.UNSIGNED_BYTE,G),ko=I,Ro=L,Do=se),m?Ct=!0:(a.generateMipmap(a.TEXTURE_2D),Ct=!1),We=L*se*4*4/3,p){let sr=!!g&&o.levels!=="none",Pr=!!B&&o.scope!=="all"&&o.hover!=="none";(sr||Pr)&&(Ct&&(a.generateMipmap(a.TEXTURE_2D),Ct=!1),sr&&(vt.measureLevels(I,L,se),na=!0),Pr&&(vt.measureScope(I,L,se),Br=!0,er=!0),an=aa,ie=!0),g&&(nt=l),B&&(Bt=l);return}let it=g==="later",bt=B==="later";(it||bt)&&!or?.pending&&(or??(or=gs(a)),Ct&&(a.generateMipmap(a.TEXTURE_2D),Ct=!1),or.request(I,L,se,128)?(Fr={levels:it,scope:bt},an=aa,it&&(nt=l),bt&&(Bt=l)):(it&&(Za(),nt=l),bt&&(tn(),Bt=l)))}catch(z){Zt(z)}},Lo=()=>{or=null,Gt=null,rn="",Ut=null,te=!a.getExtension("EXT_color_buffer_float")&&!a.getExtension("EXT_color_buffer_half_float"),$r(),le=A?M.vertexArray():a.createVertexArray(),A||(C=st(a.NEAREST)),I=st(a.LINEAR_MIPMAP_LINEAR),a.bindTexture(a.TEXTURE_2D,I),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,1,1,0,a.RGBA,a.UNSIGNED_BYTE,new Uint8Array([0,0,0,255])),a.generateMipmap(a.TEXTURE_2D),$=D=0,ce=0,Ot(),Ja(),G&&Cr()};function Ot(){let l=e.clientWidth||e.clientHeight?{width:e.clientWidth,height:e.clientHeight}:e.getBoundingClientRect();Yr=!l.width||!l.height;let m=xl(o,l.width,l.height,K().scale),p=Math.max(1,Math.round(l.width*m)),E=Math.max(1,Math.round(l.height*m));if(p===$&&E===D&&m===pe)return!1;let g=!$||Math.abs(p/E-$/D)>.01;return pe=m,$=p,D=E,e.width=$,e.height=D,ce!==pe&&Ka(),(g||_a()&&!R.length&&!oe)&&Ao(),ie=!0,!0}let zi=()=>x||He>=2&&!(G instanceof HTMLVideoElement)?!1:G instanceof HTMLVideoElement&&!G.paused&&!G.ended?!0:Tt()?!1:!G&&o.scene!=="none"||o.drift>0||o.surface==="grain"||o.post.grain>0||o.post.glitch>0||o.post.dust>0||ne.some(m=>m.animate),Gi=(l,m)=>{let p=o.fluid;if(!p||!X.length&&!oe||(oe?!j?.ready():!Q||!Vr(Q)))return;let E=$/D,g=de;if(de=null,oe&&j){let se=5200*p.force*(Tt()?.35:1);g&&(Oa=m+Math.min(9,6/Math.max(.3,p.dissipation))*1e3),j.step(g?{from:g.from,to:g.to,force:[(g.to[0]-g.from[0])*se,(g.to[1]-g.from[1])*se]}:null,{dt:Math.min(l,1/60),radius:p.radius*1.1,curl:p.curl,dissipation:p.dissipation,aspect:E});return}let B=0,z=0;if(g){let se=(Tt()?1:3)*p.force;B=(g.to[0]-g.from[0])*E*se*4,z=(g.to[1]-g.from[1])*se*4,Oa=m+7/Math.min(p.dissipation,p.dissipation*1.1)*1e3}let L=Q.locations;a.bindFramebuffer(a.FRAMEBUFFER,X[1-Ie]),a.viewport(0,0,me,Se),a.useProgram(Q.program),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,R[Ie]),Be(a,L.uPrevious,0),Xe(a,L.uSize,me,Se),W(a,L.uAspect,E),W(a,L.uDt,l),W(a,L.uDecay,p.dissipation),W(a,L.uEnergyDecay,p.dissipation*1.1),W(a,L.uRadius,p.radius),W(a,L.uSplat,g?1:0),Xe(a,L.uFrom,g?.from[0]??0,g?.from[1]??0),Xe(a,L.uTo,g?.to[0]??0,g?.to[1]??0),Xe(a,L.uForce,B,z),a.drawArrays(a.TRIANGLES,0,3),Ie=1-Ie},Io=null,oa=new Float32Array(18),Sr=[0,0,0],Ho=[1,1,1],zo=[0,0,0,0],Ne=Zn(1,1,1,1,"cover"),Go=null,Uo=0,Oo=0,Qo=0,No=0,Ui=()=>{Io!==o&&(Io=o,Sr=pr(o.ink),Ho=pr(o.highlight==="auto"?"#ffffff":o.highlight),zo=o.background==="transparent"?[0,0,0,0]:[...pr(o.background),1],oa.fill(0),o.ramp.forEach((l,m)=>oa.set(pr(l),m*3))),(Go!==o||Uo!==$||Oo!==D||Qo!==qe||No!==ge)&&(Go=o,Uo=$,Oo=D,Qo=qe,No=ge,Ne=Zn($,D,qe||1,ge||1,o.fit,o.focus))},Xo=()=>{Ui(),A?M.begin($,D):N.begin();let l=o.fluid,m=G&&Me?ue.height/D*Me*Ne.scale[1]:1,p=o.sample==="point"?0:Math.max(0,Math.log2(Math.max(1,m))-.5);Ct&&G&&(p>0||o.backdrop>0)&&(a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,I),a.generateMipmap(a.TEXTURE_2D),Ct=!1);let E=Li(),g=H.locations,B=V.locations,z=gr(o),L=!Tt();a.bindFramebuffer(a.FRAMEBUFFER,E.buffer),a.viewport(0,0,E.columns,E.rows),a.useProgram(H.program),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,I),Be(a,g.uSource,0),a.activeTexture(a.TEXTURE2),a.bindTexture(a.TEXTURE_2D,(oe?j?.velocity:R[Ie])??I),Be(a,g.uFluid,2),a.activeTexture(a.TEXTURE3),a.bindTexture(a.TEXTURE_2D,wt??I),Be(a,g.uTrailMap,3),a.activeTexture(a.TEXTURE6),a.bindTexture(a.TEXTURE_2D,(Br?vt?.scope:$t)??I),Be(a,g.uScope,6);let se=na&&G&&o.levels==="auto"?vt?.levels??null:null;a.activeTexture(a.TEXTURE11),a.bindTexture(a.TEXTURE_2D,se??I),Be(a,g.uLevelMap,11),W(a,g.uLevelsFromMap,se?1:0),a.activeTexture(a.TEXTURE7),a.bindTexture(a.TEXTURE_2D,Vt??I),Be(a,g.uTapMap,7),W(a,g.uTapOn,Mt&&G&&Ae?1:0),a.activeTexture(a.TEXTURE12),a.bindTexture(a.TEXTURE_2D,rr??I),Be(a,g.uDepthMap,12),W(a,g.uDepthOn,ar&&$a()&&G?1:0),W(a,g.uScopeMode,er&&o.scope!=="all"?o.scope==="subject"?1:2:0),W(a,g.uFluidMode,oe?1:0),Be(a,g.uHoverMode,z==="fluid"?1:z==="lantern"?2:z==="trail"&&Wr?3:z==="loupe"?4:z==="reveal"?5:0),W(a,g.uTrailAmount,o.trail.strength),ml(a,g.uLight,Re.at?.[0]??-1,Re.at?.[1]??-1,Ga(z)?Re.strength:0),_r(a,g.uTrail,Ar),W(a,g.uLightRadius,o.lantern.radius),W(a,g.uLightGain,o.lantern.strength),W(a,g.uClock,performance.now()/1e3),W(a,g.uFlicker,L?1:0),Xe(a,g.uFluidTexel,1/Math.max(1,me),1/Math.max(1,Se)),Xe(a,g.uResolution,$,D);let[it,bt]=bo();Xe(a,g.uCell,it,bt),W(a,g.uCount,fe),W(a,g.uBlend,o.blend==="on"||fe<=9&&(o.blend==="coarse"||o.blend==="auto"&&Ae)?1:0),_e(a,g.uSourceMap,Ne.scale[0],Ne.scale[1],Ne.offset[0],Ne.offset[1]),Be(a,g.uScene,G?0:Bn(o.scene)),Be(a,g.uMark,jt.indexOf(o.mark)),W(a,g.uOrder,o.glyphOrder==="text"?1:o.glyphOrder==="scatter"&&o.mark==="glyph"?2:0);let sr=o.sample==="shape"&&!!G&&o.mark==="glyph"&&o.glyphOrder!=="text"&&o.glyphOrder!=="scatter"&&ue.height>=8;if(sr){(Co!==o||So!==ue||Po!==ra)&&(Co=o,So=ue,Po=ra,Bo=\`\${Wa()}|\${ra}\`);let De=Bo;if(rn!==De||!Gt){rn=De;let Qt=At.shapes(o);a.activeTexture(a.TEXTURE9),Gt??(Gt=st(a.NEAREST)),a.bindTexture(a.TEXTURE_2D,Gt),a.pixelStorei(a.UNPACK_ALIGNMENT,1),a.texImage2D(a.TEXTURE_2D,0,a.R8,16,Math.max(1,Qt.length/16),0,a.RED,a.UNSIGNED_BYTE,Qt),a.pixelStorei(a.UNPACK_ALIGNMENT,4)}}a.activeTexture(a.TEXTURE9),a.bindTexture(a.TEXTURE_2D,sr&&Gt||I),Be(a,g.uShapes,9),W(a,g.uShapeOn,sr?1:0),W(a,g.uShapeLod,Math.max(0,Math.log2(Math.max(1,m/5))-.5)),W(a,g.uShapeTone,il),W(a,g.uShapeWindow,ll),W(a,g.uShapeGate,cl);let Pr=o.glyphOrder==="text"&&o.textRepeat==="row"?pi(o.charset):[];mt.fill(0),mt.set(Pr),pl(a,g.uWords,mt),W(a,g.uWordCount,Pr.length/2),W(a,g.uScale,o.scale);let xe=o.clear;_e(a,g.uClear,xe?xe.x:0,xe?xe.y:0,xe?xe.width:0,xe?xe.height:0),W(a,g.uClearFeather,xe?xe.feather:.1),W(a,g.uClearShape,xe&&xe.shape==="rect"?1:0),W(a,g.uClearPointer,xe?xe.pointer??0:0),a.activeTexture(a.TEXTURE8),a.bindTexture(a.TEXTURE_2D,Oe??I),Be(a,g.uClearMap,8);let Zo=Wt&&!!c&&!!Oe;W(a,g.uClearMapOn,Zo?Math.min(1,Math.max(0,c.strength??.85)):0),W(a,g.uClearBend,Zo?Math.min(1,Math.max(0,c.bend??.5))*.035:0),Xe(a,g.uClearTexel,1/Math.max(1,ct),1/Math.max(1,Ht)),W(a,g.uStoreTone,o.surface!=="plain"?1:0);let Wi=performance.now();ze.fill(0);for(let De=0;De<ke.length;De++){let Qt=ke[De],ua=De*4;ze[ua]=Qt.x,ze[ua+1]=Qt.y,ze[ua+2]=(Wi-Qt.born)/1e3,ze[ua+3]=Qt.strength}jr(a,g.uPulse,ze),_r(a,g.uInk,Sr),_r(a,g.uRamp,oa),W(a,g.uRampCount,o.color==="source"?0:o.ramp.length),_r(a,g.uHighlight,Ho),W(a,g.uHighlightAuto,o.highlight==="auto"?1:0),jr(a,g.uBackground,zo),W(a,g.uBrightness,o.brightness),W(a,g.uContrast,o.contrast),W(a,g.uGamma,o.gamma),W(a,g.uInvert,o.invert?1:0),W(a,g.uVignette,o.vignette),W(a,g.uSourceColor,o.color==="source"?1:0),W(a,g.uRefraction,l?l.refraction*(L?1:.25):0),W(a,g.uGlow,l?l.glow:0),W(a,g.uTime,pt),W(a,g.uDrift,L?o.drift:0),W(a,g.uFluidOn,l&&z==="fluid"&&(R.length||oe)?1:0),W(a,g.uLod,p),W(a,g.uSaturation,o.saturation),W(a,g.uShade,o.shade),W(a,g.uBackdrop,G?o.backdrop:0),Xe(a,g.uLevels,G&&o.levels==="auto"?at[0]:0,G&&o.levels==="auto"?at[1]:1),ne.length&&Qi(H.locations),a.bindVertexArray(le),a.drawArrays(a.TRIANGLES,0,3),E.glow&&(a.activeTexture(a.TEXTURE10),a.bindTexture(a.TEXTURE_2D,E.glow),a.generateMipmap(a.TEXTURE_2D)),a.bindFramebuffer(a.FRAMEBUFFER,null),a.viewport(0,0,$,D),a.useProgram(V.program),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,C),Be(a,B.uAtlas,1),a.activeTexture(a.TEXTURE4),a.bindTexture(a.TEXTURE_2D,E.ink),Be(a,B.uCells,4),a.activeTexture(a.TEXTURE5),a.bindTexture(a.TEXTURE_2D,E.under),Be(a,B.uUnder,5),Xe(a,B.uResolution,$,D),Xe(a,B.uCell,ue.width,ue.height),Xe(a,B.uPitch,it,bt),W(a,B.uColumns,ue.columns),W(a,B.uDotScale,o.dotScale),Xe(a,B.uDir,Math.cos(o.markAngle*Math.PI/180),Math.sin(o.markAngle*Math.PI/180)),Be(a,B.uMark,jt.indexOf(o.mark)),Be(a,B.uSurface,Xr.indexOf(o.surface)),Xe(a,B.uSurfaceInfo,pt,pe),_e(a,B.uLine,o.linePitch,o.lineWeight,o.sparkle,0),_e(a,B.uInlay,o.accents,o.shuffle,Math.floor(pt*7),Da(o.charset).length),W(a,B.uSourceColor,o.color==="source"?1:0),_r(a,B.uRamp,oa),W(a,B.uRampCount,o.color==="source"?0:o.ramp.length),_e(a,B.uFade,Sr[0],Sr[1],Sr[2],o.mark==="inlay"||o.glyphOrder!=="tone"&&o.mark==="glyph"?1:0);let Ze=o.post;if(a.activeTexture(a.TEXTURE10),a.bindTexture(a.TEXTURE_2D,E.glow??I),Be(a,B.uGlow,10),o.mark==="blue-noise"&&!Ut){let De=At.blueNoise();De&&(Ut=st(a.NEAREST),a.activeTexture(a.TEXTURE3),a.bindTexture(a.TEXTURE_2D,Ut),a.pixelStorei(a.UNPACK_ALIGNMENT,1),a.texImage2D(a.TEXTURE_2D,0,a.R8,De.size,De.size,0,a.RED,a.UNSIGNED_BYTE,De.data),a.pixelStorei(a.UNPACK_ALIGNMENT,4))}a.activeTexture(a.TEXTURE3),a.bindTexture(a.TEXTURE_2D,Ut??I),Be(a,B.uBlueNoise,3),_e(a,B.uPost,E.glow?Ze.bloom:0,Ze.bloomRadius,Ze.scanlines,Ze.grain),_e(a,B.uPost2,Ze.chroma,Ze.curvature,pt,2);let ca=Ze.tint?pr(Ze.tint):null;if(_e(a,B.uPost3,Ze.vignette,Ze.glitch,Ze.dust,ca?Ze.tintAmount:0),_e(a,B.uTint,ca?.[0]??0,ca?.[1]??0,ca?.[2]??0,["color","multiply","screen","overlay"].indexOf(Ze.tintBlend)),o.surface!=="plain"){let De=B;a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,I),Be(a,De.uSurfSource,0),_e(a,De.uSurfSourceMap,Ne.scale[0],Ne.scale[1],Ne.offset[0],Ne.offset[1]),Be(a,De.uSurfScene,G?0:Bn(o.scene)),W(a,De.uSurfScale,o.scale),_e(a,De.uSurfClear,xe?xe.x:0,xe?xe.y:0,xe?xe.width:0,xe?xe.height:0),_e(a,De.uSurfClearInfo,xe?xe.feather:.1,xe&&xe.shape==="rect"?1:0,xe?xe.pointer??0:0,0),jr(a,De.uSurfPulse,ze)}a.drawArrays(a.TRIANGLES,0,3),A&&M.present(y,$,D)},nn=typeof document<"u"&&document.hidden,_o=()=>!Ve&&!Pe&&!It&&!Yr&&(U&&!Qr(e)||gt)&&!nn;function on(l){Ee.forEach(p=>p()),ne=l.slice(0,4);let m=()=>{ie=!0,he()};Ee=ne.map(p=>p.subscribe(m)),ne.length||(k.target=null,k.presence=0,k.taps=[],k.vel=[0,0],k.down=!1,k.pressed=0)}function Oi(l){let m=k.target&&!x?1:0,p=!1;if(k.target){k.presence===0&&(k.at=[...k.target]);let g=1-Math.exp(-l/.035),B=k.target[0]-k.at[0],z=k.target[1]-k.at[1];Math.abs(B)+Math.abs(z)>1e-4&&(k.at=[k.at[0]+B*g,k.at[1]+z*g],p=!0);let L=1-Math.exp(-l/.08);k.vel=[k.vel[0]+(B*g/l-k.vel[0])*L,k.vel[1]+(z*g/l-k.vel[1])*L]}else{let g=Math.exp(-l/.12);k.vel=[k.vel[0]*g,k.vel[1]*g]}Math.abs(k.vel[0])+Math.abs(k.vel[1])>.002?p=!0:k.vel=[0,0];let E=k.down?1:0;if(k.pressed!==E){let g=l/.12;k.pressed=E>k.pressed?Math.min(1,k.pressed+g):Math.max(0,k.pressed-g),p=!0}if(k.taps.length){let g=performance.now();k.taps=k.taps.filter(B=>g-B.born<Y),k.taps.length&&(p=!0)}if(k.presence!==m){let g=l/.15;k.presence=m>k.presence?Math.min(m,k.presence+g):Math.max(m,k.presence-g),p=!0}return p}function Qi(l){jr(a,l.uFx,os(ne,k.data)),_e(a,l.uFxPointer,k.at[0],k.at[1],k.presence,Tt()?0:1),W(a,l.uFxTime,pt);let m=performance.now(),p=k.tapData;p.fill(0),k.taps.forEach((E,g)=>{p[g*4]=E.x,p[g*4+1]=E.y,p[g*4+2]=(m-E.born)/1e3,p[g*4+3]=E.strength}),jr(a,l.uFxTaps,p),_e(a,l.uFxMotion,k.vel[0],k.vel[1],k.pressed,k.taps.length)}on(ne);let jo=()=>{ie=!0,he()},sa=l=>{if(ft=!1,!_o()){U&&!gt&&!Ve&&Qr(e)&&Xn(e,jo);return}let m=performance.now(),p=(l-br)/1e3,E=Math.min(1/30,Math.max(1/480,p));br=l,ye=ye*.9+Math.min(p,.25)*.1,Le=ye>1/24?Le+1:0;try{K().overloaded&&He<2&&Le>10&&(He=2),Le>45&&He<2&&K().atMinimum&&(Le=0,He++,He===1&&pe>1?(o={...o,maxPixelRatio:1},Ot()):He=2);let g=Na(),B=zi();B&&(pt+=E*o.speed),ve&&G&&!(G instanceof HTMLVideoElement)&&!x&&(Cr(),ie=!0),G instanceof HTMLVideoElement&&G.readyState>=2&&Ke&&("requestVideoFrameCallback"in G?Ke=!1:Ke=!0,Cr(),tt++,ie=!0);let z=gr(o),L=z==="fluid"&&(de!==null||l<Oa);if(L?Gi(E,l):de=null,Ga(z)&&(L=Ri(E,l)||L),z==="trail"){let se=!!Je?.active;L=Ci(E)||L,se&&!Je?.active&&(ie=!0)}if((we.length||Mt)&&(L=ki(E)||L,Mt||(ie=!0)),ne.length&&Oi(E)&&(L=!0),ke.length){for(let se=ke.length-1;se>=0;se--)l-ke[se].born>=2400&&ke.splice(se,1);L=!0,ke.length||(ie=!0)}c&&Bi(),g&&(L||ie||B&&l-Lt>=Yt*Hs())&&(Xo(),Lt=l,ie=!1,gt&&(!Ye||G)&&(gt=!1,Qa())),(B||L||de||!g||ve&&G&&!x)&&(ft=!0,Gn(sa)),N&&!Pe&&N.end(l,performance.now()-m)}catch(g){It=!0,Zt(g)}};function he(){ft||!_o()||(br=performance.now(),ft=!0,Gn(sa))}let ia=(l,m)=>{let p=e.getBoundingClientRect();if(!p.width||!p.height)return null;let E=(l-p.left)/p.width,g=(m-p.top)/p.height;return E<-.05||E>1.05||g<-.05||g>1.05?null:[E,1-g]},sn=l=>{ne.length&&!x&&(k.target=l?[l[0],1-l[1]]:null,he());let m=gr(o);if(m==="none"||Cn(m)||x){ee=null,Re.target=null;return}if(Ga(m)){Re.target=l?[l[0],1-l[1]]:null,ee=null,he();return}if(m==="trail"){let p=co();if(!p)return;l?p.move(l[0],1-l[1],o.trail.radius,performance.now()):p.leave(),ee=null,he();return}if(!l){ee=null;return}ee&&(de=de?{from:de.from,to:l}:{from:ee,to:l}),ee=l,he()},Ni=l=>{l.type==="pointerdown"&&_i(l);let m=ia(l.clientX,l.clientY);qo===window&&(Yo.inside=!!m),sn(m)},Xi=()=>{ee=null,Je?.leave(),k.target&&(k.target=null,he()),Re.target&&(Re.target=null,he())},qo=t.interactionTarget??window,Yo={target:qo,move:Ni,leave:Xi,near:()=>U},xt=[Us(Yo)];function _i(l){if(ne.length&&l.button===0&&!(typeof Element<"u"&&l.target instanceof Element&&l.target.closest("button, a, input, select, summary, textarea, label"))){let p=ia(l.clientX,l.clientY);p&&p[0]>=0&&p[0]<=1&&p[1]>=0&&p[1]<=1&&(k.down=!0,re(p[0],1-p[1],1))}if(o.tap==="none"||pa(o.tap)||!G||!Ae||x||Ve||Tt()||l.button!==0||typeof Element<"u"&&l.target instanceof Element&&l.target.closest("button, a, input, select, summary, textarea, label"))return;let m=ia(l.clientX,l.clientY);!m||m[0]<0||m[0]>1||m[1]<0||m[1]>1||(o.tap==="surface"?mo(m[0],1-m[1],1):(ke=[...ke,{x:m[0],y:1-m[1],born:performance.now(),strength:1}].slice(-4),he()))}let ln=()=>{let l=Ot();ot(),c&&(Kt=!0,ie=!0),(l||ie)&&he()},cn=i?Ea(i.element,ln):()=>{};xt.push(Ea(e,ln),()=>cn());let la=()=>{k.down&&(k.down=!1,he())};typeof addEventListener=="function"&&(addEventListener("pointerup",la,{passive:!0}),addEventListener("pointercancel",la,{passive:!0}),xt.push(()=>{removeEventListener("pointerup",la),removeEventListener("pointercancel",la)})),xt.push(Ws(e,"25% 0px",l=>{U=l.isIntersecting,U&&(ie=!0,he())})),xt.push(Os(()=>{nn=document.hidden,nn||(ie=!0,he())})),xt.push(Qs(()=>{vo=!!go?.matches,ie=!0,he()})),xt.push(Ns(Ii)),xt.push(Xs(()=>{U&&(ie=!0,he())})),yr(),xt.push(()=>{i=null,c=null,yr()});let un=l=>{l?.preventDefault(),Pe=!0,A||T(),ft&&Un(sa),ft=!1},fn=()=>{Pe=!1,A?a=M.gl:T(),N?.reset(),Ge.length=0,be=null,q=null,H=V=Q=null,Z=null,R=[],X=[],j=null,oe=!1,wt=null,Je=null,Wr=!1,$t=null,er=!1,rr=null,ar=!1,ta=null,Vt=null,we=[],Er=new Uint8Array(0),Mt=!1,xs(a),vt=void 0,na=Br=!1,Oe=null,Wt=!1,ct=Ht=0,Kt=!0;try{Lo(),ie=!0,he()}catch(l){Zt(l)}},Wo={lost:()=>un(),restored:fn,rescale:()=>{Ot()&&he()},size:()=>[$,D],bytes:()=>{let l=te?4:8;return $*D*4+We+(Z?Z.columns*Z.rows*(l*2+(Z.glow?16/3:0)):0)+me*Se*l*(oe?6:R.length)+(Je?Je.width*Je.height*4:0)}};A?M.join(Wo):(e.addEventListener("webglcontextlost",un),e.addEventListener("webglcontextrestored",fn));let dn=()=>{Ue&&(Ue.pause(),Ue.removeAttribute("src"),Ue.load(),Ue=null),rt&&G instanceof HTMLVideoElement&&"cancelVideoFrameCallback"in G&&G.cancelVideoFrameCallback(rt),rt=0},hn=()=>{Qe?.close(),Qe=null},ji=l=>{let m=l;if(!m.requestVideoFrameCallback)return;let p=()=>{Ve||G!==l||(Ke=!0,he(),rt=m.requestVideoFrameCallback(p))};rt=m.requestVideoFrameCallback(p)},mn=async(l,m=!1)=>{let p=await createImageBitmap(l,{premultiplyAlpha:"none"}),E=[p.width,p.height];if(m)return{element:p,owned:!0,natural:E};let g=di(p.width,p.height,$,D,ue.height,o.fit);if(g===1)return{element:p,owned:!0,natural:E};try{return{element:await createImageBitmap(p,{resizeWidth:Math.max(1,Math.round(p.width*g)),resizeHeight:Math.max(1,Math.round(p.height*g)),resizeQuality:"medium",premultiplyAlpha:"none"}),owned:!0,natural:E}}finally{p.close()}},pn=l=>new Promise((m,p)=>{let E=new Image;E.crossOrigin="anonymous",E.decoding="async",E.onload=()=>m({element:E,owned:!1}),E.onerror=()=>p(new Error("The glyph field could not load this image.")),E.src=l}),qi=async l=>{if(typeof l!="string"){if(l instanceof HTMLImageElement){l.complete||await l.decode();let E=l.currentSrc||l.src,g=(()=>{try{return typeof location<"u"&&new URL(E,location.href).origin===location.origin}catch{return!1}})();if(E&&g&&!xi&&typeof fetch=="function"&&typeof createImageBitmap=="function"&&!/\\.svgz?(\\?|#|$)/i.test(E)){let B=null;try{let z=await fetch(E);z.ok&&(B=await z.blob())}catch{xi=!0}if(B?.size&&!/svg/i.test(B.type))try{return await mn(B,!0)}catch{}}if(await l.decode().catch(()=>{}),typeof createImageBitmap=="function"&&l.naturalWidth)try{return await mn(l,!0)}catch{}return{element:l,owned:!1}}return l instanceof HTMLVideoElement&&l.readyState<2?new Promise((E,g)=>{l.addEventListener("loadeddata",()=>E({element:l,owned:!1}),{once:!0}),l.addEventListener("error",()=>g(new Error("The glyph field could not load this video.")),{once:!0})}):{element:l,owned:!1}}if(ul.test(l))return new Promise((E,g)=>{let B=document.createElement("video");B.crossOrigin="anonymous",B.muted=!0,B.loop=!0,B.playsInline=!0,B.preload="auto",B.addEventListener("loadeddata",()=>{B.play().catch(()=>{}),E({element:B,owned:!0})},{once:!0}),B.addEventListener("error",()=>g(new Error("The glyph field could not load this video.")),{once:!0}),B.src=l});if(typeof createImageBitmap!="function"||typeof fetch!="function")return pn(l);let m;try{m=await(await fetch(l).then(E=>{if(!E.ok)throw new Error("The glyph field could not load this image.");return E})).blob()}catch(E){if(E instanceof Error&&E.message.startsWith("The glyph field"))throw E;return pn(l)}if(!/svg/i.test(m.type))try{return await mn(m)}catch{}let p=URL.createObjectURL(m);try{return await pn(p)}finally{URL.revokeObjectURL(p)}},Ko=(l,m,p)=>{let{element:E,owned:g}=l;if(Ve||p!==Ye){g&&E instanceof HTMLVideoElement?(E.pause(),E.removeAttribute("src"),E.load()):g&&E.close();return}E!==G&&(dn(),hn()),Ue=g&&E instanceof HTMLVideoElement?E:null,g&&!(E instanceof HTMLVideoElement)&&(Qe=E);let B=E!==G;G=E,Ae=typeof m=="string"||m instanceof HTMLImageElement||m instanceof HTMLVideoElement,Me=E instanceof HTMLVideoElement?E.videoHeight:E instanceof HTMLImageElement?E.naturalHeight:E.height,qe=l.natural?.[0]??(E instanceof HTMLVideoElement?E.videoWidth:E instanceof HTMLImageElement?E.naturalWidth:E.width),ge=l.natural?.[1]??Me,Ke=!0,B&&(nt=Bt=-1/0),E instanceof HTMLVideoElement&&B&&ji(E),Pe||Cr(),ie=!0,he()},Vo=(l,m)=>{gt&&l===Ye&&(gt=!1,Qa()),Zt(m)},Yi=l=>typeof l!="string"&&!(typeof HTMLImageElement<"u"&&l instanceof HTMLImageElement)&&!(l instanceof HTMLVideoElement&&l.readyState<2),gn=l=>{let m=++Ye;if(!l)return dn(),hn(),G=null,qe=ge=Me=We=0,Ae=!1,ie=!0,he(),Promise.resolve();if(Yi(l)){try{Ko({element:l,owned:!1},l,m)}catch(p){Vo(m,p)}return Promise.resolve()}return qi(l).then(p=>Ko(p,l,m),p=>Vo(m,p))};Lo(),ot();let Jo=t.source??null;return Jo?(Ye=1,gn(Jo)):he(),{canvas:e,ready:Di,get settings(){return o},update(l){let m=o,{element:p,rest:E}=n(l);if("clear"in l&&i?.element!==p?.element?(cn(),i=p,cn=p?Ea(p.element,ln):()=>{},yr()):"clear"in l&&(i=p,yr()),"clear"in l){let L=s(l.clear)?l.clear:null;L!==c&&(c=L,Kt=!0,ie=!0,yr(),he())}o=Jn(p?{...E,clear:o.clear}:E,o),ot(),l.label&&e.setAttribute("aria-label",l.label),o.maxPixelRatio!==m.maxPixelRatio&&Ot(),(o.charset!==m.charset||o.cellSize!==m.cellSize||o.cellAspect!==m.cellAspect||o.font!==m.font||o.fontWeight!==m.fontWeight||o.glyphScale!==m.glyphScale)&&(Ka(),Ja()),o.levels!==m.levels&&Za(),o.scope!==m.scope&&!Pe&&(tn(),Bt=performance.now()),(o.depth!==m.depth||o.tap!==m.tap)&&!Pe&&en(),((!!m.fluid&&gr(m)==="fluid")!==_a()||o.fluid&&m.fluid&&o.fluid.resolution!==m.fluid.resolution)&&Ao(),"source"in l&&gn(l.source??null),"live"in l&&(ve=!!l.live),"effects"in l&&(P=l.effects??[]);let z=Te();yl(z,ne)?(o.mark!==m.mark||o.surface!==m.surface||qa(o)!==Tr)&&!Pe&&(V&&!A&&a.deleteProgram(V.program),Jr=jt.indexOf(o.mark),Tr=qa(o),Zr=Xr.indexOf(o.surface),V=Mr(Rr(Jr,Tr,Zr))):(on(z),Pe||($r(),en())),ie=!0,he()},setSource:gn,pointer(l,m=0){if(l===null){sn(null);return}let p=e.getBoundingClientRect();sn(ia(p.left+l,p.top+m))},redraw(){if(!(Ve||Pe||It||!$)){if(!gt&&Qr(e)){ie=!0,Xn(e,jo);return}try{Na(!(gt&&(A?M.canCompileInParallel:ae)))&&(ve&&G&&!(G instanceof HTMLVideoElement)&&Cr(),Xo(),gt||(ie=!1))}catch(l){It=!0,Zt(l)}}},pulse(l={}){if(Ve||Tt())return;let m=e.getBoundingClientRect();if(!m.width||!m.height)return;let p=l.x??m.width/2,E=l.y??m.height/2;if(l.element){let B=l.element.getBoundingClientRect();p=B.left+B.width/2-m.left,E=B.top+B.height/2-m.top}let g=Math.max(0,Math.min(2,l.strength??1));if(re(p/m.width,E/m.height,g),!pa(o.tap)){if(o.tap==="surface"&&G&&Ae){mo(p/m.width,E/m.height,g);return}ke=[...ke,{x:p/m.width,y:E/m.height,born:performance.now(),strength:g}].slice(-4),he()}},play(){x=!1,G instanceof HTMLVideoElement&&G.play().catch(()=>{}),ie=!0,he()},pause(){x=!0,G instanceof HTMLVideoElement&&G.pause()},resize(){Ot()&&he()},destroy(){if(!Ve){if(Ve=!0,A||to--,ft&&Un(sa),ft=!1,xt.forEach(l=>l()),Ee.forEach(l=>l()),A?M.leave(Wo):(e.removeEventListener("webglcontextlost",un),e.removeEventListener("webglcontextrestored",fn)),dn(),hn(),G=null,!Pe)if(ja(),Xa(),a.deleteTexture(I),wt&&a.deleteTexture(wt),$t&&a.deleteTexture($t),rr&&a.deleteTexture(rr),or?.dispose(),vt?.dispose(),Gt&&a.deleteTexture(Gt),Ut&&a.deleteTexture(Ut),Oe&&a.deleteTexture(Oe),A)M.releaseAtlas(q,Ya),j?.release();else{a.deleteTexture(C);for(let l of[H,V,Q])l&&a.deleteProgram(l.program);j?.dispose(),Ge.forEach(l=>a.deleteShader(l)),le&&a.deleteVertexArray(le),O&&a.getExtension("WEBGL_lose_context")?.loseContext()}q=null}}}}var Et=(e,t=[])=>self.postMessage(e,t),je=null,qt=null,Mi=null,vr=!1,Ha=new Map,Fi=new Map,xr=new Set,oo=null,Al=e=>\`\${e.charset}\\0\${e.fontWeight} \${e.font}\\0\${e.glyphScale}\`,El=At.atlas,wl=At.shapes;At.atlas=(e,t,r)=>{let n=Ai(e,t),s=Ha.get(n);return s?{image:s,final:!0}:(xr.has(n)||(xr.add(n),Et({type:"atlas",key:n,settings:e,layout:t})),{...El(e,t,r),final:!1})};At.shapes=e=>{let t=Al(e),r=Fi.get(t);return r||(xr.has(\`shapes:\${t}\`)||(xr.add(\`shapes:\${t}\`),Et({type:"shapes",key:t,settings:e})),wl(e))};At.blueNoise=()=>oo||(xr.has("blue-noise")||(xr.add("blue-noise"),Et({type:"blue-noise"})),null);var Ti=()=>{let e=je?.settings.font.split(",")[0]?.trim().replace(/^["']|["']$/g,"");e&&bn.announce(e)},Ml=e=>{let t="displayWidth"in e?e.displayWidth:e.width,r="displayHeight"in e?e.displayHeight:e.height;qt??(qt=new OffscreenCanvas(t,r)),(qt.width!==t||qt.height!==r)&&(qt.width=t,qt.height=r),Mi??(Mi=qt.getContext("2d")),Mi?.drawImage(e,0,0),e.close()};self.onmessage=({data:e})=>{try{switch(e.type){case"init":{self.devicePixelRatio=e.ratio,Mn(...e.box),An(e.hidden),En(e.reducedMotion,e.darkScheme),Tn(e.visible),vr=e.streaming;let t=as(e.canvas);je=wi(t,{...e.options,context:"own",live:vr,source:e.url??null,onError:r=>Et({type:"error",message:r.message})}),je.ready.then(()=>Et({type:"ready"}),r=>Et({type:"error",message:String(r?.message??r)}));break}case"box":Mn(...e.box);break;case"visible":Tn(e.value);break;case"hidden":An(e.value);break;case"media":En(e.reducedMotion,e.darkScheme);break;case"ratio":self.devicePixelRatio=e.value,je?.resize();break;case"pointer":rs(e.event,{clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType,buttons:e.buttons});break;case"frame":{if(Ml(e.frame),no||(no=!0,requestAnimationFrame(()=>requestAnimationFrame(()=>{no=!1,Et({type:"took"})}))),!je)break;e.streaming!==vr&&(vr=e.streaming,je.update({live:vr})),(!vr||!ao)&&(je.setSource(qt),ao=!0);break}case"url":ao=!1,je?.setSource(e.url);break;case"update":je?.update(e.options);break;case"call":{je?.[e.method]?.apply(je,e.args);break}case"atlas":Ha.set(e.key,e.image),Ti();break;case"shapes":Fi.set(e.key,e.data),Ti();break;case"blue-noise":oo={size:e.size,data:e.data},je?.redraw();break;case"destroy":je?.destroy(),je=null;for(let t of Ha.values())t.close();Ha.clear(),self.close();break}}catch(t){Et({type:"error",message:String(t?.message??t)})}};var ao=!1,no=!1;Et({type:"loaded"});})();
`;export{e as default};
