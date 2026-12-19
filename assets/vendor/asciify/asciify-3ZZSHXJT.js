var fl=/^[A-Za-z_][A-Za-z0-9_]*$/,hl=new Set(["in","out","inout","uniform","float","int","bool","vec2","vec3","vec4","if","else","for","while","return","struct","const","discard","break","continue","true","false","void","main","mat2","mat3","mat4","highp","mediump","lowp","precision","sampler2D","layout","switch","case","default","do"]);function Fa(e){let n=String(e.name??"").trim();if(!/^[\w-]+$/.test(n))throw new Error(`A field effect needs a name of letters, digits and dashes (got "${e.name}").`);let t={...e.params??{}},r=Object.keys(t);if(r.length>8)throw new Error(`Field effect "${n}" has ${r.length} params; the limit is 8.`);for(let i of r){if(!fl.test(i)||hl.has(i))throw new Error(`Field effect "${n}": "${i}" cannot be a param name; use a plain identifier.`);if(typeof t[i]!="number"||!Number.isFinite(t[i]))throw new Error(`Field effect "${n}": param "${i}" must be a finite number.`)}let o=e.displace?.trim()??"",s=e.shade?.trim()??"";if(!o&&!s)throw new Error(`Field effect "${n}" needs a displace or a shade snippet.`);for(let i of[o,s]){let c=0;for(let h of i)if(h==="{")c++;else if(h==="}"&&--c<0)break;if(c!==0)throw new Error(`Field effect "${n}" has unbalanced braces.`);if(/#\s*version|\bvoid\s+main\b/.test(i))throw new Error(`Field effect "${n}": a snippet is statements, not a whole shader.`)}let u=new Set;return{name:n,params:new Proxy(t,{set(i,c,h){if(typeof c!="string"||!r.includes(c))return Reflect.set(i,c,h);let f=Number(h);return!Number.isFinite(f)||(i[c]!==f&&(i[c]=f,u.forEach(w=>w())),!0)},deleteProperty:()=>!1}),displace:o,shade:s,animate:!!e.animate,depth:!!e.depth,subscribe:i=>(u.add(i),()=>{u.delete(i)})}}var Bo=e=>Object.keys(e.params);function dl(e){if(!e.length)return null;let n=e.map((o,s)=>{let u=Bo(o);return`struct Fx${s}Params{${u.length?u.map(i=>`float ${i};`).join(""):"float unused;"}};`}).join(`
`),t={displace:["vec2 at=sampleAt;","sampleAt=at;"],shade:["vec3 color=rgb;vec3 ink=fxInk;float inkAmount=fxInkAmount;float glyph=fxGlyph;","fxInk=ink;fxInkAmount=inkAmount;fxGlyph=glyph;"]},r=o=>e.map((s,u)=>s[o]?`{// effect "${s.name}"
${((i,c)=>{let h=Bo(i),f=h.length?h.map((w,E)=>`uFx[${2*c+(E>>2)}].${"xyzw"[3&E]}`).join(","):"0.";return`Fx${c}Params params=Fx${c}Params(${f});`})(s,u)}${t[o][0]}
${s[o]}
${t[o][1]}}`:"").filter(Boolean).join(`
`);return{declarations:`uniform vec4 uFx[8];
uniform vec4 uFxPointer;
uniform float uFxTime;
uniform vec4 uFxTaps[4];
uniform vec4 uFxMotion;
vec4 tapAt(int i){return uFxTaps[clamp(i,0,3)];}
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
vec3 source(vec2 p){return sourceBlur(p,0.);}
${n}`,displace:r("displace"),shade:r("shade")}}var pl={none:3,flow:1,orb:2,drift:4,swell:5,caustics:6,contour:7,aurora:8,ripple:9,halo:10,interference:11,mesh:12,cascade:13,constellation:14,topographic:15,ribbon:16,zine:17},Oi=e=>pl[e]??3,gs=e=>e?`
const float VSCALE=6.;
vec4 decodeFluid(vec4 t){return vec4((t.xy*2.-1.)*VSCALE,t.z,t.w);}
vec4 encodeFluid(vec4 v){return vec4(clamp(v.xy/VSCALE*.5+.5,0.,1.),clamp(v.z,0.,1.),1.);}`:`
vec4 decodeFluid(vec4 t){return t;}
vec4 encodeFluid(vec4 v){return vec4(v.xyz,1.);}`,vs=(e,n=[])=>{let t=(u=>`#version 300 es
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
${gs(u)}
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
}`)(e),r=dl(n);if(!r)return t;let o=(u,i,c,h=!1)=>{let f=u.indexOf(i);if(f<0||u.indexOf(i,f+1)>=0)throw new Error(`The cell pass lost its effect anchor: ${i}`);return h?u.slice(0,f)+c+u.slice(f):u.slice(0,f+i.length)+c+u.slice(f+i.length)},s=o(t,"void main(){",`${r.declarations}
`,!0);return s=o(s,"float aspect=uResolution.x/uResolution.y;",`
  vec2 pointer=uFxPointer.xy;float pointerOn=uFxPointer.z,motion=uFxPointer.w,time=uFxTime;
  vec2 cellUv=uCell/uResolution,velocity=uFxMotion.xy;float pointerSpeed=length(velocity),pressed=uFxMotion.z;int tapCount=int(uFxMotion.w+.5);
  vec3 fxInk=vec3(0.);float fxInkAmount=0.,fxGlyph=0.;`),s=o(s,`+drift;
`,`${r.displace}
`),s=o(s,"  tone*=1.-uVignette*",`${r.shade}
  tone=clamp(tone,0.,1.);
`,!0),s=o(s,"+(flick>.5&&tone>.02?1.:0.));",`
  if(tone>.008)index=clamp(index+floor(fxGlyph+.5),tone>.008?1.:0.,uCount-1.);`),s=o(s,"ink=mix(ink,lifted,wake*.7);",`
  ink=mix(ink,clamp(fxInk,0.,1.),clamp(fxInkAmount,0.,1.));`),s},ml=`#version 300 es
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
}`,Ni=new Map;function Po(e,n=!1,t=0){let r=`${e}${n?"p":""}s${t}`,o=Ni.get(r);return o||(o=ml.replace("uniform int uMark;",`const int uMark=${e};`).replace("uniform int uSurface;",`const int uSurface=${t};`).replace("/*__SURFACE_DECLS__*/",t>0?`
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
}`:"").replace("/*__SURFACE_BODY__*/",t>0?`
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
        // 7: Liquid Mercury Chrome \u2014 molten sculpted silver capsules + studio softbox reflections + laser-etched glyphs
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
        // 8: Prismatic Crystal Glass \u2014 fluted optical crystal tiles + Cauchy spectral dispersion + frosted glyphs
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
        // 9: 24K Gold Foil \u2014 blind-embossed obsidian cotton paper + anisotropic brushed 24K gold plates & intaglio glyphs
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
        // 10: Kinetic Silk \u2014 contour-flowing woven iridescent satin threads + engraved micro-typography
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
  }`:""),n||(o=o.replace("uniform vec4 uPost, uPost2;","const vec4 uPost=vec4(0.), uPost2=vec4(0.,0.,0.,2.);").replace("uniform vec4 uPost3, uTint;","const vec4 uPost3=vec4(0.), uTint=vec4(0.);")),Ni.set(r,o)),o}function gl(e={}){return Fa({name:"hover-gravity",params:{radius:e.radius??.16,strength:e.strength??1},displace:`
      vec2 away = (uv - pointer) * vec2(aspect, 1.);
      float r = length(away) + 1e-4, R = params.radius;
      // Light passing the well is pulled in, so each cell shows what lies nearer the pointer.
      at -= (away / r) / vec2(aspect, 1.) * R * .55 * params.strength * pointerOn * (R * R) / (r * r + R * R * .3);
    `,shade:`
      float r = length((uv - pointer) * vec2(aspect, 1.)), R = params.radius;
      float core = (1. - smoothstep(R * .3, R * .42, r)) * pointerOn;
      float rim = exp(-pow((r - R * .47) / (R * .085), 2.)) * pointerOn * params.strength;
      tone = max(tone * (1. - core), rim * .9);
    `})}function vl(e={}){return Fa({name:"hover-ripple",params:{radius:e.radius??.28,strength:e.strength??.7,speed:e.speed??5},animate:!0,displace:`
      vec2 away = (uv - pointer) * vec2(aspect, 1.);
      float r = length(away) + 1e-4;
      float wave = sin(r * 52. - time * params.speed) * exp(-r / params.radius * 2.2) * pointerOn * motion;
      at += (away / r) / vec2(aspect, 1.) * wave * .012 * params.strength;
    `,shade:`
      float r = length((uv - pointer) * vec2(aspect, 1.));
      float wave = sin(r * 52. - time * params.speed) * exp(-r / params.radius * 2.2) * pointerOn;
      tone = clamp(tone + wave * .45 * params.strength, 0., 1.);
    `})}function xl(e={}){return Fa({name:"hover-scatter",params:{radius:e.radius??.2,strength:e.strength??1,steps:e.steps??5},animate:!0,shade:`
      float r = length((uv - pointer) * vec2(aspect, 1.));
      float k = smoothstep(params.radius, 0., r) * pointerOn * params.strength;
      float roll = hash(cell + floor(time * 14.) * motion);
      glyph += floor((roll - .5) * 2. * params.steps * k + .5);
      tone = clamp(tone + k * (.18 + .3 * roll), 0., 1.);
    `})}var wl={gravity:gl,ripple:vl,scatter:xl},Gi=`
      vec2 e = cellUv * 1.25;
      const vec3 Y = vec3(.2126, .7152, .0722);
      float hl = dot(sourceBlur(uv - vec2(e.x, 0.), 1.), Y), hr = dot(sourceBlur(uv + vec2(e.x, 0.), 1.), Y);
      float hu = dot(sourceBlur(uv - vec2(0., e.y), 1.), Y), hd = dot(sourceBlur(uv + vec2(0., e.y), 1.), Y);
      vec3 n = normalize(vec3((hl - hr) * 2.6 * params.relief + normal.x * .9, (hu - hd) * 2.6 * params.relief + normal.y * .9, 1.));`,bl={"liquid-glass":{params:{radius:.22,strength:1.42,dispersion:.41,tint:.27},displace:`
      vec2 d = (uv - pointer) * vec2(aspect, 1.), v = velocity * vec2(aspect, 1.);
      float sp = length(v);
      vec2 dir = sp > 1e-3 ? v / sp : vec2(1., 0.);
      vec2 q = vec2(dot(d, dir) / (1. + min(sp * .5, .7)), dot(d, vec2(-dir.y, dir.x)));
      float r = length(q) / params.radius, dome = sqrt(max(0., 1. - r * r));
      at -= (uv - pointer) * (1. - smoothstep(.0, 1., r)) * (.3 + .3 * dome) * params.strength * pointerOn;`,shade:`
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
      inkAmount = clamp((rim + spec * 1.2) * params.tint * 1.6, 0., 1.);`},"gold-burnish":{params:{radius:.24,strength:1,tint:.6,relief:.73},shade:`${Gi}
      vec3 L = normalize(vec3((pointer - uv) * vec2(aspect, 1.), .28));
      float diff = max(0., dot(n, L)), spec = pow(max(0., dot(n, normalize(L + vec3(0., 0., 1.)))), 14.);
      float brush = .72 + .28 * noise(vec2(uv.y * 520., uv.x * 9.));
      float k = exp(-pow(length((uv - pointer) * vec2(aspect, 1.)) / params.radius, 2.)) * pointerOn * params.strength;
      tone = clamp(tone * (1. + .35 * k) + k * (spec * 1.3 * brush + (diff - .5) * .45), 0., 1.);
      ink = mix(vec3(.8, .55, .17), vec3(1., .93, .7), clamp(spec * 1.4, 0., 1.));
      inkAmount = clamp(k * params.tint * (.75 + .5 * spec) * 1.3, 0., 1.);`},"studio-light":{params:{radius:.42,strength:.62,relief:.75,height:.57},shade:`${Gi}
      vec3 L = normalize(vec3((pointer - uv) * vec2(aspect, 1.), params.height));
      float diff = dot(n, L), spec = pow(max(0., dot(n, normalize(L + vec3(0., 0., 1.)))), 48.);
      float k = smoothstep(params.radius * 1.6, 0., length((uv - pointer) * vec2(aspect, 1.))) * pointerOn * params.strength;
      tone = clamp(mix(tone, tone * (.3 + 1.25 * max(0., diff)) + spec * .9, k), 0., 1.);`},"silk-fold":{params:{radius:.27,strength:.89,folds:.58,tint:.29},displace:`
      vec2 d = (uv - pointer) * vec2(aspect, 1.);
      float k = exp(-dot(d, d) / (params.radius * params.radius)) * pointerOn;
      float sp = min(length(velocity), 3.);
      vec2 dir = sp > 1e-3 ? velocity / length(velocity) : vec2(0.), perp = vec2(-dir.y, dir.x);
      float fold = sin(dot(d, perp) * 42. * params.folds + time * 1.6 * motion);
      at -= (dir * min(sp, 1.5) * .012 + perp * fold * .005 * min(1., sp + .2)) * k * params.strength;`,shade:`
      vec2 d = (uv - pointer) * vec2(aspect, 1.);
      float k = exp(-dot(d, d) / (params.radius * params.radius)) * pointerOn;
      float sp = min(length(velocity), 3.);
      vec2 dir = sp > 1e-3 ? velocity / length(velocity) : vec2(0.), perp = vec2(-dir.y, dir.x);
      float fold = sin(dot(d, perp) * 42. * params.folds + time * 1.6 * motion);
      float sheen = pow(fold * .5 + .5, 3.) * k * min(1., sp * .8 + .15) * params.strength;
      tone = clamp(tone + sheen * .9 - (1. - fold) * .06 * k, 0., 1.);
      ink = mix(vec3(.78, .74, .92), vec3(1., .97, .93), fold * .5 + .5);
      inkAmount = clamp(sheen * params.tint * 2.4, 0., 1.);`}},Yn=e=>`
      for (int i = 0; i < 4; i++) {
        vec4 t = tapAt(i);
        if (t.w <= 0.) continue;
        vec2 d = (uv - t.xy) * vec2(aspect, 1.);
        float r = length(d) + 1e-4;
        ${e}
      }`,yl={"liquid-glass":{params:{speed:1.16,width:.04,strength:1.16,tint:.64},displace:Yn(`
        float x = (r - t.z * params.speed) / params.width;
        float w = -x * exp(-x * x) * t.w * exp(-t.z * 1.4);
        at += (d / r) / vec2(aspect, 1.) * w * params.width * .7 * params.strength * motion;`),shade:`
      float crestAll = 0., glint = 0., hueAll = 0.;${Yn(`
        float x = (r - t.z * params.speed) / params.width;
        float fade = t.w * exp(-t.z * 1.4);
        float crest = exp(-x * x) * fade;
        crestAll += crest; hueAll += x * crest;
        glint += pow(max(0., dot(d / r, normalize(vec2(-.6, -.8)))), 3.) * crest * smoothstep(.4, 0., abs(x + .35));`)}
      float h = clamp(hueAll / max(crestAll, 1e-3) * .5 + .5, 0., 1.);
      tone = clamp(tone + (crestAll * .8 + glint * 1.4) * params.strength, 0., 1.);
      ink = mix(mix(vec3(1., .45, .6), vec3(.3, .6, 1.), h), vec3(1.), clamp(glint, 0., 1.));
      inkAmount = clamp(crestAll * params.tint * 1.5 + glint * .6, 0., 1.);`},"gold-bloom":{params:{speed:.46,width:.04,strength:.84,tint:1.06,depthBend:1.78},shade:`
      float bloom = 0., crestAll = 0.;${Yn(`
        vec4 td = depthAt(t.xy);
        float geo = r + abs(depth - td.r) * params.depthBend * .35 + abs(subject - td.a) * .12;
        float front = t.z * params.speed, fade = t.w * exp(-t.z * 1.25);
        float crest = exp(-pow((geo - front) / params.width, 2.)) * fade;
        crestAll += crest;
        bloom += crest + smoothstep(front, front - params.width * 4., geo) * exp(-t.z * 2.2) * t.w * .35;`)}
      float spark = step(.86, hash(cell + floor(time * 18.))) * crestAll;
      tone = clamp(tone * (1. + bloom * .6) + (bloom * .85 + spark * .7) * params.strength, 0., 1.);
      glyph += floor(crestAll * 2. + .5);
      ink = mix(vec3(.74, .5, .16), vec3(1., .9, .6), clamp(crestAll + spark, 0., 1.));
      inkAmount = clamp(bloom * params.tint * 1.5, 0., 1.);`},"ink-drop":{params:{size:.37,life:3.03,strength:.71,tint:.43},shade:`
      float blot = 0., edge = 0.;${Yn(`
        float grow = params.size * (1. - exp(-t.z * 2.6));
        float ragged = grow * (1. + (fbm(uv * 11. + t.xy * 17.) - .5) * .55);
        float fade = t.w * exp(-pow(t.z / params.life, 2.));
        float b = smoothstep(ragged, ragged - .025, r) * fade;
        blot = max(blot, b);
        edge = max(edge, exp(-pow((r - ragged) / .012, 2.)) * fade);`)}
      tone = clamp(mix(tone, max(tone, .9), blot * params.strength) + edge * .25, 0., 1.);
      glyph += floor(blot * 2. + .5);
      ink = mix(vec3(.1, .2, .78), vec3(.04, .08, .4), edge);
      inkAmount = clamp(max(blot, edge) * params.tint, 0., 1.);`},"silk-sweep":{params:{speed:.37,width:.18,strength:.63,tint:.45,depthBend:1.07},shade:`
      float band = 0.;${Yn(`
        vec4 td = depthAt(t.xy);
        float geo = r + abs(depth - td.r) * params.depthBend * .3;
        float x = (geo - t.z * params.speed) / params.width;
        band += exp(-x * x) * t.w * exp(-t.z * 1.1) * (x < 0. ? 1. : .6);`)}
      float threads = .65 + .35 * sin((uv.x * aspect + uv.y) * 260. + noise(uv * 40.) * 6.);
      tone = clamp(tone * (1. + band * .5) + band * threads * 1. * params.strength, 0., 1.);
      ink = mix(vec3(.82, .8, .96), vec3(1., .98, .95), threads);
      inkAmount = clamp(band * params.tint * 1.8, 0., 1.);`},"glyph-decode":{params:{speed:.38,width:.05,strength:.6,steps:9},shade:`
      float ringAll = 0.;${Yn(`
        float x = (r - t.z * params.speed) / params.width;
        ringAll += exp(-x * x * (x > 0. ? 3. : .6)) * t.w * exp(-t.z * 1.2);`)}
      float roll = hash(cell + floor(time * 22.) * motion);
      glyph += floor((roll - .5) * 2. * params.steps * clamp(ringAll, 0., 1.) * params.strength + .5);
      tone = clamp(tone + ringAll * (.25 + .55 * roll) * params.strength, 0., 1.);`}},Al=new Set(["hover-gold-burnish","hover-studio-light","tap-gold-bloom","tap-silk-sweep"]),Zn=new Map,xs=(e,n)=>(Zn.has(e)||Zn.set(e,Fa({name:e,params:{...n.params},displace:n.displace,shade:n.shade,depth:Al.has(e)})),Zn.get(e));function El(e){let n=`hover-${e}`;return e==="gravity"||e==="ripple"||e==="scatter"?(Zn.has(n)||Zn.set(n,wl[e]()),Zn.get(n)):xs(n,bl[e])}var Ml=["gravity","ripple","scatter","liquid-glass","gold-burnish","studio-light","silk-fold"],Tl=["liquid-glass","gold-bloom","ink-drop","silk-sweep","glyph-decode"],ko=e=>Ml.includes(e),gr=e=>Tl.includes(e),bn=`#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec2 uTexel;
out vec4 outColor;
vec2 here(){return gl_FragCoord.xy*uTexel;}
`,Bl=bn+`
uniform sampler2D uVelocity;
uniform vec2 uFrom, uTo, uForce;
uniform float uAspect, uRadius;
float segment(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-8),0.,1.);return length(pa-ba*h);}
void main(){
  vec2 uv=here(),scale=vec2(uAspect,1.);
  float d=segment(uv*scale,uFrom*scale,uTo*scale);
  outColor=vec4(texture(uVelocity,uv).xy+uForce*exp(-d*d/(uRadius*uRadius)),0.,1.);
}`,Pl=bn+`
uniform sampler2D uVelocity;
void main(){
  vec2 uv=here();
  float l=texture(uVelocity,uv-vec2(uTexel.x,0.)).y,r=texture(uVelocity,uv+vec2(uTexel.x,0.)).y;
  float t=texture(uVelocity,uv+vec2(0.,uTexel.y)).x,b=texture(uVelocity,uv-vec2(0.,uTexel.y)).x;
  outColor=vec4(.5*(r-l-t+b),0.,0.,1.);
}`,kl=bn+`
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
}`,Rl=bn+`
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
}`,Cl=bn+`
uniform sampler2D uSource;
uniform float uAmount;
void main(){outColor=vec4(texture(uSource,here()).x*uAmount,0.,0.,1.);}`,Dl=bn+`
uniform sampler2D uPressure, uDivergence;
void main(){
  vec2 uv=here();
  float l=texture(uPressure,uv-vec2(uTexel.x,0.)).x,r=texture(uPressure,uv+vec2(uTexel.x,0.)).x;
  float t=texture(uPressure,uv+vec2(0.,uTexel.y)).x,b=texture(uPressure,uv-vec2(0.,uTexel.y)).x;
  outColor=vec4((l+r+b+t-texture(uDivergence,uv).x)*.25,0.,0.,1.);
}`,Sl=bn+`
uniform sampler2D uPressure, uVelocity;
void main(){
  vec2 uv=here();
  float l=texture(uPressure,uv-vec2(uTexel.x,0.)).x,r=texture(uPressure,uv+vec2(uTexel.x,0.)).x;
  float t=texture(uPressure,uv+vec2(0.,uTexel.y)).x,b=texture(uPressure,uv-vec2(0.,uTexel.y)).x;
  outColor=vec4(texture(uVelocity,uv).xy-vec2(r-l,t-b),0.,1.);
}`,Ll=bn+`
uniform sampler2D uVelocity;
uniform float uDt, uDissipation;
void main(){
  vec2 uv=here();
  vec2 back=uv-uDt*texture(uVelocity,uv).xy*uTexel;
  outColor=vec4(texture(uVelocity,back).xy/(1.+uDissipation*uDt),0.,1.);
}`;function go(e,n,t){let r=0;for(;Math.max(e>>r,n>>r)>t&&e>>r+1>=1&&n>>r+1>=1;)r++;return{level:r,width:Math.max(1,e>>r),height:Math.max(1,n>>r)}}var ws=`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uSource;
uniform int uLevel;
float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
`,Fl=`${ws}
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
}`,Il=`${ws}
uniform sampler2D uStats;
out vec4 o;
void main(){
  vec4 stats=texelFetch(uStats,ivec2(0),0);
  vec4 c=texelFetch(uSource,ivec2(gl_FragCoord.xy),uLevel);
  if(stats.x>.01){o=vec4(0.,0.,0.,c.a);return;}
  if(stats.z>=.07){o=vec4(1.,0.,0.,1.);return;}
  float t=clamp((abs(lum(c.rgb)-stats.y)-.035)/.12,0.,1.);
  o=vec4(0.,0.,0.,t*t*(3.-2.*t));
}`,vo=new WeakMap,_n=new Set,ji=new Set,vn=0,Ro=0,Xi=null,yr=120,bs=new Float64Array(yr),ea=0,ys=(e=ea)=>{let n=Math.min(e,ea),t=new Array(n);for(let r=0;r<n;r++)t[r]=bs[(Da-n+r)%yr];return t},Jn=0,Da=0,Pa=1,or=0,Yi=0;function zl(e){vn=0,Jn&&e>Jn&&(bs[Da%yr]=e-Jn,Da++,ea<yr&&ea++),Jn=e,Ro=performance.now();let n=_n;_n=ji,ji=n;for(let r of n)try{r(e)}catch(o){typeof console<"u"&&console.error(o)}n.clear(),rn?.endFrame(e);let t=performance.now()-Ro;if(or=.9*or+.1*t,e-Yi>500){Yi=e;let r=As(),o=!!rn?.overloaded;(or>.5*r||o)&&Pa<3?Pa++:or<.2*r&&!o&&Pa>1&&Pa--}_n.size||(Jn=0)}var So=()=>Pa;function In(e){_n.add(e),vn&&Xi!==requestAnimationFrame&&(vn=0),vn||(Xi=requestAnimationFrame,vn=requestAnimationFrame(zl))}function zn(e){_n.delete(e),!_n.size&&vn&&(cancelAnimationFrame(vn),vn=0,Jn=0)}var qi=1e3/60,Ki=-1/0;function As(){if(ea<20)return 1e3/60;if(Da-Ki<15)return qi;Ki=Da;let e=ys().sort((n,t)=>n-t);return qi=Math.min(1e3/60,Math.max(1e3/360,e[Math.floor(.2*e.length)]))}var Sa=new Set,Lo=new Set,Fo=new Set,Io=new Set,zo=new Set,vr=new Map,xo=!1,Ji=null,ir=null,sr=null,xa=null,Wi=e=>{let n=null;for(let t of Sa){if(t.target===window){(!t.near||t.near()||t.inside)&&t.move(e);continue}n??(n=e.composedPath()),n.includes(t.target)?(t.inside=!0,t.move(e)):t.inside&&(t.inside=!1,t.leave())}},Hl=()=>{for(let e of Sa)e.inside=!1,e.leave()},Ql=()=>{for(let e of[...Lo])e()},Ul=()=>{for(let e of[...Fo])e()},Vi=()=>{for(let e of[...Io])e()},Ol=e=>{for(let n of[...zo])n(e)},Zi=e=>{Co=-1,queueMicrotask?.(Es);let n=e.currentTarget??(typeof document>"u"?null:document);for(let t of[...(n&&vr.get(n))??[]])t()};function _i(){let e=Sa.size+Lo.size+Fo.size+Io.size+zo.size>0;if(typeof document>"u"||(Ji!==document&&(xo=!1,Ji=document,ir=sr=null,xa=null),e===xo))return;xo=e;let n=e?"addEventListener":"removeEventListener";if(typeof window<"u"&&(window[n]?.("pointermove",Wi,{capture:!0,passive:!0}),window[n]?.("pointerdown",Wi,{capture:!0,passive:!0})),document[n]?.("pointerleave",Hl),document[n]?.("visibilitychange",Ql),(typeof document>"u"?void 0:document.fonts)?.[n]?.("loadingdone",Ol),ir??(ir=typeof matchMedia=="function"?matchMedia("(prefers-reduced-motion: reduce)"):null),sr??(sr=typeof matchMedia=="function"?matchMedia("(prefers-color-scheme: dark)"):null),ir?.[n]?.("change",Ul),sr?.[n]?.("change",Vi),e){xa??(xa=typeof MutationObserver=="function"?new MutationObserver(Vi):null);for(let t of[document.documentElement,document.body])t&&xa?.observe(t,{attributes:!0,attributeFilter:["class","data-theme","data-mode","style"]})}else xa?.disconnect()}var ta=(e,n)=>(e.add(n),_i(),()=>{e.delete(n)&&_i()});function Ho(e){let n=e.target;if(typeof window>"u"||n===window||typeof document>"u")return ta(Sa,e);let t=n,r=t.getRootNode?.();if(t.ownerDocument===document&&(!r||r===document))return ta(Sa,e);let o=e.move,s=()=>e.leave();return t.addEventListener("pointermove",o,{passive:!0}),t.addEventListener("pointerdown",o,{passive:!0}),t.addEventListener("pointerleave",s),()=>{t.removeEventListener("pointermove",o),t.removeEventListener("pointerdown",o),t.removeEventListener("pointerleave",s)}}var Mr=e=>ta(Lo,e),Tr=e=>ta(Fo,e),Qo=e=>ta(Io,e);function Uo(e){if(typeof document>"u")return()=>{};let n=document,t=vr.get(n);return t||(vr.set(n,t=new Set),n.addEventListener?.("close",Zi,!0)),t.add(e),()=>{t.delete(e)&&!t.size&&(vr.delete(n),n.removeEventListener?.("close",Zi,!0))}}var Co=-1,wo=null;function $n(e){let n=(function(){if(typeof document>"u")return null;let f=typeof performance<"u"?Math.floor(performance.now()/8):0;if(f!==Co){Co=f;try{let w=document.querySelectorAll("dialog:modal");wo=w.length?w[w.length-1]:null}catch{wo=null}}return wo})();if(!n)return!1;for(let f=e;f;){if(n.contains(f))return!1;let w=f.getRootNode?.();f=w&&w!==f&&"host"in w?w.host:null}let t=n.getBoundingClientRect(),r=e.getBoundingClientRect(),o=typeof innerWidth=="number"?innerWidth:r.right,s=typeof innerHeight=="number"?innerHeight:r.bottom,u=Math.max(r.left,0),i=Math.max(r.top,0),c=Math.min(r.right,o),h=Math.min(r.bottom,s);return c<=u||h<=i||t.left<=u+1&&t.top<=i+1&&t.right>=c-1&&t.bottom>=h-1}var Wn=new Map,Ra=0;function Es(){for(let[e,n]of[...Wn])if(e.isConnected!==!1){if(!$n(e)){Wn.delete(e);for(let t of n)t()}}else Wn.delete(e);!Wn.size&&Ra&&(clearInterval(Ra),Ra=0)}function Ar(e,n){let t=Wn.get(e);t||Wn.set(e,t=new Set),t.add(n),Ra||typeof setInterval!="function"||(Ra=setInterval(Es,250))}var wa=new Map,qn=null,bo=new Map,Ms=e=>n=>{for(let t of n)for(let r of[...e.get(t.target)??[]])r(t)},Ts=(e,n,t)=>{let r=e.get(n);return r?(r.add(t),!1):(e.set(n,new Set([t])),!0)},Bs=(e,n,t)=>{let r=e.get(n);return!(!r?.delete(t)||r.size)&&(e.delete(n),!0)};function xr(e,n){return typeof ResizeObserver!="function"?()=>{}:(qn??(qn=new ResizeObserver(Ms(wa))),Ts(wa,e,n)?qn.observe(e):queueMicrotask(()=>{wa.get(e)?.has(n)&&n({target:e})}),()=>{Bs(wa,e,n)&&qn?.unobserve(e),wa.size||(qn?.disconnect(),qn=null)})}function Ps(e,n,t){if(typeof IntersectionObserver!="function")return()=>{};let r=bo.get(n);if(!r){let u=new Map;r={observer:new IntersectionObserver(Ms(u),{rootMargin:n}),watch:u},bo.set(n,r)}let{observer:o,watch:s}=r;return Ts(s,e,t)||o.unobserve(e),o.observe(e),()=>{Bs(s,e,t)&&o.unobserve(e),s.size||(o.disconnect(),bo.delete(n))}}var $i=new WeakMap;function ks(e){let n=$i.get(e);if(n)return n;let t={activeTexture:e.activeTexture.bind(e),bindTexture:e.bindTexture.bind(e),deleteTexture:e.deleteTexture.bind(e),useProgram:e.useProgram.bind(e),deleteProgram:e.deleteProgram.bind(e),bindFramebuffer:e.bindFramebuffer.bind(e),deleteFramebuffer:e.deleteFramebuffer.bind(e),viewport:e.viewport.bind(e),pixelStorei:e.pixelStorei.bind(e)},r=e.TEXTURE0,o=e.TEXTURE_2D,s=e.FRAMEBUFFER,u=[],i,c,h=-1,f="",w=new Map,E=()=>{u.length=0,h=-1,i=void 0,c=void 0,f="",w.clear()},v=e;return v.activeTexture=d=>{let y=d-r;y!==h&&(h=y,t.activeTexture(d))},v.bindTexture=(d,y)=>{if(d===o&&h>=0){if(u[h]===y)return;u[h]=y}else d===o&&(u.length=0);t.bindTexture(d,y)},v.deleteTexture=d=>{for(let y=0;y<u.length;y++)u[y]===d&&(u[y]=void 0);t.deleteTexture(d)},v.useProgram=d=>{d!==i&&(i=d,t.useProgram(d))},v.deleteProgram=d=>{d===i&&(i=void 0),t.deleteProgram(d)},v.bindFramebuffer=(d,y)=>{if(d===s){if(y===c)return;c=y}else c=void 0;t.bindFramebuffer(d,y)},v.deleteFramebuffer=d=>{d===c&&(c=void 0),t.deleteFramebuffer(d)},v.pixelStorei=(d,y)=>{w.get(d)!==y&&(w.set(d,y),t.pixelStorei(d,y))},v.viewport=(d,y,C,a)=>{let j=`${d},${y},${C},${a}`;j!==f&&(f=j,t.viewport(d,y,C,a))},$i.set(e,E),E}var Nl=268435456,lr=[1,.85,.7,.58,.5],Rs=class{constructor(e,n){this.gl=e,this.onChange=n,this.level=0,this.overloaded=!1,this.queries=[],this.open=null,this.drew=!1,this.gpuMs=[],this.cpuMs=[],this.changedAt=0,this.checkedAt=-1/0,this.frameNo=0,this.timer=e.getExtension("EXT_disjoint_timer_query_webgl2")}begin(){if(!this.drew&&(this.drew=!0,this.timer&&!this.open&&this.queries.length<4&&!(7&this.frameNo++))){let e=this.gl.createQuery();e&&(this.gl.beginQuery(this.timer.TIME_ELAPSED_EXT,e),this.open=e)}}end(e,n){let t=this.gl,r=this.timer;if(this.drew&&(this.cpuMs.push(n),this.cpuMs.length>60&&this.cpuMs.shift(),r&&this.open&&(t.endQuery(r.TIME_ELAPSED_EXT),this.queries.push({query:this.open,frame:e}),this.open=null)),this.drew=!1,r&&this.queries.length&&t.getQueryParameter(this.queries[0].query,t.QUERY_RESULT_AVAILABLE)){let o=t.getParameter(r.GPU_DISJOINT_EXT);for(;this.queries.length&&t.getQueryParameter(this.queries[0].query,t.QUERY_RESULT_AVAILABLE);){let{query:s}=this.queries.shift();o||(this.gpuMs.push(t.getQueryParameter(s,t.QUERY_RESULT)/1e6),this.gpuMs.length>60&&this.gpuMs.shift()),t.deleteQuery(s)}}this.adapt(e)}skip(){this.drew=!1}reset(){this.queries=[],this.open=null,this.gpuMs=[],this.cpuMs=[]}adapt(e){if(e-this.checkedAt<250)return;this.checkedAt=e;let n=As(),t=this.gpuMs.length>=5&&Math.min(...this.gpuMs.slice(-5))>1.5*n,r=this.gpuMs.length>=10||t?this.gpuMs:null,o;if(r)o=r.slice().sort((u,i)=>u-i)[Math.floor(.75*r.length)]/n;else{if(ea<30||this.cpuMs.length<10)return;let u=ys(30).sort((c,h)=>c-h),i=this.cpuMs.slice().sort((c,h)=>c-h)[this.cpuMs.length>>1];o=u[Math.floor(.75*u.length)]/n>1.6&&i<.5*n?1:.5}if(this.overloaded=o>.8&&this.atMinimum,e-this.changedAt<(o>.8?800:4e3))return;let s=this.level;o>2?s=lr.length-1:o>.8&&s<lr.length-1?s++:o<.3&&s>0&&s--,s!==this.level&&(this.level=s,this.changedAt=e,this.gpuMs=[],this.cpuMs=[],this.onChange())}get scale(){return lr[this.level]}get atMinimum(){return this.level===lr.length-1}},Gl=class{constructor(){this.lost=!1,this.programs=new Map,this.atlases=new Map,this.vertex=null,this.vao=null,this.clients=new Set,this.parallel=null,this.lostTimer=0,this.renderer="",this.forgetState=()=>{},this.onLost=e=>{e.preventDefault(),this.lost=!0,this.forgetState(),this.reset();for(let n of[...this.clients])n.lost();clearTimeout(this.lostTimer),this.lostTimer=setTimeout(()=>{if(this.lost){this.canvas.removeEventListener?.("webglcontextlost",this.onLost),this.canvas.removeEventListener?.("webglcontextrestored",this.onRestored);try{this.create()}catch{return}this.restored()}},1e3)},this.onRestored=()=>{clearTimeout(this.lostTimer),this.lost=!1,this.forgetState(),this.restored()},this.idleTimer=0,this.create()}create(){let e=null,n=null,t={alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!0,preserveDrawingBuffer:!0,powerPreference:"high-performance"};if(typeof document<"u"&&(e=document.createElement("canvas"),n=e.getContext("webgl2",t)),!n&&typeof OffscreenCanvas=="function")try{e=new OffscreenCanvas(1,1),n=e.getContext("webgl2",t)}catch{n=null}if(!n||!e)throw new Error("WebGL2 is not available for the glyph field.");this.canvas=e,this.gl=n,this.forgetState=ks(n),this.lost=!1,e.width=e.height=1,this.parallel=n.getExtension("KHR_parallel_shader_compile");let r=this.frames?.level??0;this.frames=new Rs(n,()=>{for(let u of[...this.clients])u.rescale()}),this.frames.level=r;let o=n.getExtension("WEBGL_debug_renderer_info");this.renderer=String(n.getParameter(o?o.UNMASKED_RENDERER_WEBGL:n.RENDERER)??""),e.addEventListener?.("webglcontextlost",this.onLost),e.addEventListener?.("webglcontextrestored",this.onRestored);let s=!n.getExtension("EXT_color_buffer_float")&&!n.getExtension("EXT_color_buffer_half_float");this.program(vs(s)),this.program(Po(0))}restored(){for(let e of[...this.clients])e.restored()}reset(){this.programs.clear(),this.atlases.clear(),this.vertex=null,this.vao=null,this.frames.reset()}join(e){this.clients.add(e),clearTimeout(this.idleTimer)}leave(e){this.clients.delete(e),this.clients.size?this.fit():(this.lost||(this.canvas.width=this.canvas.height=1,this.frames.level=0),clearTimeout(this.idleTimer),this.idleTimer=setTimeout(()=>{this.clients.size||this.dispose()},3e3))}dispose(){if(clearTimeout(this.lostTimer),this.canvas.removeEventListener?.("webglcontextlost",this.onLost),this.canvas.removeEventListener?.("webglcontextrestored",this.onRestored),!this.lost)try{this.gl.getExtension("WEBGL_lose_context")?.loseContext()}catch{}this.reset(),rn===this&&(rn=null)}program(e){let n=this.programs.get(e);if(n)return n;let t=this.gl,r=(i,c)=>{let h=t.createShader(i);return t.shaderSource(h,c),t.compileShader(h),h};this.vertex??(this.vertex=r(t.VERTEX_SHADER,`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`));let o=t.createProgram(),s=r(t.FRAGMENT_SHADER,e);t.attachShader(o,this.vertex),t.attachShader(o,s),t.linkProgram(o);let u={program:o,locations:null,fragment:s};return this.programs.set(e,u),u}linked(e,n=!1){if(e.locations)return!0;let t=this.gl;if(!n&&this.parallel&&!t.getProgramParameter(e.program,this.parallel.COMPLETION_STATUS_KHR))return!1;if(!t.getProgramParameter(e.program,t.LINK_STATUS)){if(t.isContextLost())return!1;throw new Error(e.fragment&&t.getShaderInfoLog(e.fragment)||t.getProgramInfoLog(e.program)||"Glyph field program failed to link.")}let r={};for(let o=t.getProgramParameter(e.program,t.ACTIVE_UNIFORMS)-1;o>=0;o--){let s=t.getActiveUniform(e.program,o).name.replace(/\[0\]$/,"");r[s]=t.getUniformLocation(e.program,s)}return e.locations=r,!0}get canCompileInParallel(){return!!this.parallel}vertexArray(){return this.vao??(this.vao=this.gl.createVertexArray())}atlas(e,n,t){let r=this.atlases.get(e);if(r)r.refs||(this.atlases.delete(e),this.atlases.set(e,r));else{let o=this.gl,s=o.createTexture();o.bindTexture(o.TEXTURE_2D,s);for(let[u,i]of[[o.TEXTURE_MIN_FILTER,o.NEAREST],[o.TEXTURE_MAG_FILTER,o.NEAREST],[o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE],[o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE]])o.texParameteri(o.TEXTURE_2D,u,i);r={key:e,texture:s,refs:0,final:!1,users:new Set,bytes:0},this.atlases.set(e,r),this.paintAtlas(r,n)}return r.refs++,r.users.add(t),r}hasAtlas(e){return this.atlases.has(e)}paintAtlas(e,n){let t=this.gl,{image:r,final:o}=n();t.bindTexture(t.TEXTURE_2D,e.texture),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,t.RGBA,t.UNSIGNED_BYTE,r),e.bytes=r.width*r.height*4,e.final=o;for(let s of[...e.users])s()}releaseAtlas(e,n){e&&e.users.delete(n)&&(--e.refs>0||this.evictAtlases())}evictAtlases(){let e=[...this.atlases.values()].filter(t=>!t.refs),n=e.length-32;for(let t of e){if(n<=0&&!this.overBudget)break;n--,this.atlases.delete(t.key),this.lost||this.gl.deleteTexture(t.texture)}}fit(){if(this.lost)return;let e=1,n=1;for(let o of this.clients){let[s,u]=o.size();e=Math.max(e,s),n=Math.max(n,u)}let t=this.canvas,r=o=>256*Math.ceil(o/256);t.width*t.height>r(e)*r(n)*2&&(t.width=r(e),t.height=r(n))}get bytes(){let e=this.canvas.width*this.canvas.height*4*2;for(let n of this.clients)e+=n.bytes();for(let n of this.atlases.values())e+=n.bytes;return e}get overBudget(){return this.bytes>Nl}get roomy(){return this.bytes<2281701376e-1}begin(e,n){let t=this.canvas;if(t.width<e||t.height<n){let r=o=>256*Math.ceil(o/256);t.width=Math.max(t.width,r(e)),t.height=Math.max(t.height,r(n))}this.frames.begin()}present(e,n,t){e.globalCompositeOperation="copy",e.imageSmoothingEnabled=!1,e.drawImage(this.canvas,0,this.canvas.height-t,n,t,0,0,n,t)}endFrame(e){this.lost?this.frames.skip():this.frames.end(e,performance.now()-Ro)}get level(){return this.frames.level}get overloaded(){return this.frames.overloaded}get scale(){return this.frames.scale}get atMinimum(){return this.frames.atMinimum}},rn=null,es=!1;function Oo(){if(rn||es)return rn;try{rn=new Gl}catch{es=!0}return rn}var Cs=()=>rn,Ds=new WeakSet,Ss=e=>Ds.has(e),jl=/^[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]|^[\u{20000}-\u{3fffd}]/u,Ls=e=>jl.test(e),Xl=class{constructor(e,n,t){this.previous=null,this.peak=0,this.width=e,this.height=n,this.span=t??Math.min(e,n);let r=e*n;this.pixels=new Uint8Array(4*r),this.signal=new Float32Array(r),this.offsetX=new Float32Array(r),this.offsetY=new Float32Array(r),this.driftX=new Float32Array(r),this.driftY=new Float32Array(r),this.u=new Float32Array(r),this.v=new Float32Array(r),this.ink=new Float32Array(r),this.a=new Float32Array(r),this.b=new Float32Array(r),this.c=new Float32Array(r),this.pressure=new Float32Array(r),this.pressureNext=new Float32Array(r),this.divergence=new Float32Array(r),this.curl=new Float32Array(r)}get active(){return this.peak>2e-4}clear(){for(let e of[this.u,this.v,this.ink,this.a,this.b,this.c,this.pressure,this.pressureNext,this.divergence,this.curl,this.signal,this.pixels,this.offsetX,this.offsetY,this.driftX,this.driftY])e.fill(0);this.previous=null,this.peak=0}leave(){this.previous=null}move(e,n,t,r=performance.now()){if(!Number.isFinite(e+n+t+r))return;e=Math.max(0,Math.min(1,e)),n=Math.max(0,Math.min(1,n)),t=Math.max(.1,Math.min(1,t));let o=this.previous;if(this.previous={x:e,y:n,time:r},!o)return;let s=(e-o.x)*(this.width-1),u=(n-o.y)*(this.height-1),i=Math.hypot(s,u);if(i<.001)return;let c=this.span,h=r>o.time?Math.max(1/240,(r-o.time)/1e3):1/60,f=Math.min(12,i/c/h),w=1-Math.exp(-f/2.2),E=c*(.022+.075*t)*(.65+.95*w),v=Math.min(128,Math.max(1,Math.ceil(i/(.4*E)))),d=i/E*(.32+.22*w)/v,y=s/i,C=u/i,a=-C,j=y,Re=i*(2+18*w)/v;for(let K=0;K<v;K++){let ie=(K+.5)/v,Pe=(o.x+(e-o.x)*ie)*(this.width-1),Me=(o.y+(n-o.y)*ie)*(this.height-1),Le=Math.max(1,Math.floor(Pe-3*E)),G=Math.min(this.width-2,Math.ceil(Pe+3*E)),D=Math.max(1,Math.floor(Me-3*E)),U=Math.min(this.height-2,Math.ceil(Me+3*E));for(let O=D;O<=U;O++)for(let P=Le;P<=G;P++){let H=((P-Pe)*y+(O-Me)*C)/E,J=((P-Pe)*a+(O-Me)*j)/E,ae=Math.exp(-H*H*.65-J*J*1.7),_=O*this.width+P;this.ink[_]=1-(1-this.ink[_])*Math.exp(-ae*d);let de=1-J*J*.55,pe=H*J*.7;this.u[_]=Math.max(-80,Math.min(80,this.u[_]+(y*de+a*pe)*ae*Re)),this.v[_]=Math.max(-80,Math.min(80,this.v[_]+(C*de+j*pe)*ae*Re))}}this.peak=1}read(e,n,t){let r=0|(n=Math.max(.5,Math.min(this.width-1.5,n))),o=0|(t=Math.max(.5,Math.min(this.height-1.5,t))),s=n-r,u=t-o,i=o*this.width+r;return(e[i]*(1-s)+e[i+1]*s)*(1-u)+(e[i+this.width]*(1-s)+e[i+this.width+1]*s)*u}sample(e,n){return this.read(this.signal,e*(this.width-1),n*(this.height-1))}displacement(e,n,t){t[0]=this.read(this.offsetX,e*(this.width-1),n*(this.height-1)),t[1]=this.read(this.offsetY,e*(this.width-1),n*(this.height-1))}step(e){if(!this.active||!Number.isFinite(e))return;let n=Math.max(0,Math.min(.05,e)),t=this.width,r=this.height;for(;n>1e-7;){let o=Math.min(.016666666666666666,n);n-=o;let s=Math.exp(-1.9*o),u=Math.exp(-3.2*o);for(let c=1;c<r-1;c++)for(let h=1;h<t-1;h++){let f=c*t+h,w=Math.max(.5,Math.min(t-1.5,h-this.u[f]*o)),E=Math.max(.5,Math.min(r-1.5,c-this.v[f]*o)),v=0|w,d=0|E,y=w-v,C=E-d,a=d*t+v,j=(1-y)*(1-C),Re=y*(1-C),K=(1-y)*C,ie=y*C;this.a[f]=(this.u[a]*j+this.u[a+1]*Re+this.u[a+t]*K+this.u[a+t+1]*ie)*s,this.b[f]=(this.v[a]*j+this.v[a+1]*Re+this.v[a+t]*K+this.v[a+t+1]*ie)*s,this.c[f]=(this.ink[a]*j+this.ink[a+1]*Re+this.ink[a+t]*K+this.ink[a+t+1]*ie)*u}[this.u,this.a]=[this.a,this.u],[this.v,this.b]=[this.b,this.v],[this.ink,this.c]=[this.c,this.ink];for(let c=1;c<r-1;c++)for(let h=1;h<t-1;h++){let f=c*t+h;this.curl[f]=.5*(this.v[f+1]-this.v[f-1]-this.u[f+t]+this.u[f-t])}for(let c=1;c<r-1;c++)for(let h=1;h<t-1;h++){let f=c*t+h,w=Math.abs(this.curl[f+1])-Math.abs(this.curl[f-1]),E=Math.abs(this.curl[f+t])-Math.abs(this.curl[f-t]),v=Math.hypot(w,E)+1e-4,d=this.curl[f]*o*10,y=Math.hypot(this.u[f],this.v[f]);this.u[f]+=E/v*d,this.v[f]-=w/v*d;let C=Math.min(1,y/(Math.hypot(this.u[f],this.v[f])+1e-6));this.u[f]*=C,this.v[f]*=C,this.divergence[f]=-.5*(this.u[f+1]-this.u[f-1]+this.v[f+t]-this.v[f-t])}this.pressure.fill(0);for(let c=0;c<4;c++){for(let h=1;h<r-1;h++)for(let f=1;f<t-1;f++){let w=h*t+f;this.pressureNext[w]=.25*(this.divergence[w]+this.pressure[w-1]+this.pressure[w+1]+this.pressure[w-t]+this.pressure[w+t])}[this.pressure,this.pressureNext]=[this.pressureNext,this.pressure]}let i=0;for(let c=1;c<r-1;c++)for(let h=1;h<t-1;h++){let f=c*t+h;this.u[f]=Math.max(-80,Math.min(80,this.u[f]-.5*(this.pressure[f+1]-this.pressure[f-1]))),this.v[f]=Math.max(-80,Math.min(80,this.v[f]-.5*(this.pressure[f+t]-this.pressure[f-t]))),this.driftX[f]+=(3.6*this.u[f]-58*this.offsetX[f]-12*this.driftX[f])*o,this.driftY[f]+=(3.6*this.v[f]-58*this.offsetY[f]-12*this.driftY[f])*o,this.offsetX[f]=Math.max(-2,Math.min(2,this.offsetX[f]+this.driftX[f]*o)),this.offsetY[f]=Math.max(-2,Math.min(2,this.offsetY[f]+this.driftY[f]*o)),this.signal[f]=1-Math.exp(.06*-Math.hypot(this.u[f],this.v[f])-.16*this.ink[f]),i=Math.max(i,this.signal[f])}this.peak=i}if(this.active)for(let o=0;o<this.ink.length;o++){let s=Math.round(65535*Math.min(1,this.signal[o]));this.pixels[4*o]=s>>>8,this.pixels[4*o+1]=255&s,this.pixels[4*o+2]=Math.round(128+63.5*this.offsetX[o]),this.pixels[4*o+3]=Math.round(128+63.5*this.offsetY[o])}else this.clear()}};function st(e,n,t,r,o){if(!(o<1))for(let s=0;s<2;s++){for(let u=0;u<r;u++){let i=0,c=u*t;for(let h=-o;h<=o;h++)i+=e[c+Math.max(0,Math.min(t-1,h))];for(let h=0;h<t;h++)n[c+h]=i/(2*o+1),i+=e[c+Math.min(t-1,h+o+1)]-e[c+Math.max(0,h-o)]}for(let u=0;u<t;u++){let i=0;for(let c=-o;c<=o;c++)i+=n[Math.max(0,Math.min(r-1,c))*t+u];for(let c=0;c<r;c++)e[c*t+u]=i/(2*o+1),i+=n[Math.min(r-1,c+o+1)*t+u]-n[Math.max(0,c-o)*t+u]}}}var yo=new Float32Array(0);function Fs(e,n,t,r,o){let s=n*t,u=o&&o.width===n&&o.height===t?o:{width:n,height:t,subject:new Float32Array(s),depth:new Float32Array(s),key:"none"},{subject:i,depth:c}=u,h=0;for(let d=0;d<s;d++)e[4*d+3]<250&&h++;let f=d=>(.2126*e[4*d]+.7152*e[4*d+1]+.0722*e[4*d+2])/255,w="none",E=0;if(h>.01*s)w="alpha";else if(r)w="mask";else{let d=0,y=0,C=0,a=Math.max(1,Math.round(.03*Math.min(n,t)));for(let j=0;j<t;j++)for(let Re=0;Re<n;Re++){if(Re>=a&&j>=a&&Re<n-a&&j<t-a)continue;let K=f(j*n+Re);d+=K,y+=K*K,C++}E=d/Math.max(1,C),Math.sqrt(Math.max(0,y/Math.max(1,C)-E*E))<.07&&(w="ground")}for(let d=0;d<s;d++){let y=e[4*d+3]/255,C=f(d),a=1;if(w==="alpha")a=y;else if(w==="ground"){let j=Math.max(0,Math.min(1,(Math.abs(C-E)-.035)/.12));a=j*j*(3-2*j)}i[d]=a*(r?Math.max(0,Math.min(1,r[d])):1),c[d]=C*y}u.key=w,yo.length<s&&(yo=new Float32Array(s));let v=yo;return st(i,v,n,t,Math.max(1,Math.round(.02*Math.min(n,t)))),st(c,v,n,t,Math.max(1,Math.round(.035*Math.min(n,t)))),u}var cr=e=>e<0?0:e>1?1:e,Do=e=>e<=-3?0:e>=3?e:e*(e+3)/6,ts=new WeakMap;function Yl(e){let n=ts.get(e);if(n)return n;let t=(function(s){let u;if(typeof atob=="function"){let i=atob(s);u=new Uint8Array(i.length);for(let c=0;c<i.length;c++)u[c]=i.charCodeAt(c)}else{let i=globalThis.Buffer.from(s,"base64");u=new Uint8Array(i.buffer,i.byteOffset,i.byteLength)}return new Int8Array(u.buffer,u.byteOffset,u.byteLength)})(e.weightsB64),r={},o=0;for(let s of e.layers){let u=s.shape[0],i=1;for(let f=1;f<s.shape.length;f++)i*=s.shape[f];let c=u*i,h=new Float32Array(c);for(let f=0;f<u;f++){let w=s.scale[f],E=f*i;for(let v=0;v<i;v++)h[E+v]=t[o+E+v]*w}o+=c,r[s.name]={spec:s,weights:h,bias:Float32Array.from(s.bias)}}return ts.set(e,r),r}function an(e,n,t,r){let o=new Float32Array(n*t),s=new Float32Array(n*t);for(let u=0;u<t;u++){let i=u*n;for(let c=0;c<n;c++){let h=0,f=0,w=c+r>=n?n-1:c+r;for(let E=c-r<0?0:c-r;E<=w;E++)h+=e[i+E],f++;o[i+c]=h/f}}for(let u=0;u<n;u++)for(let i=0;i<t;i++){let c=0,h=0,f=i+r>=t?t-1:i+r;for(let w=i-r<0?0:i-r;w<=f;w++)c+=o[w*n+u],h++;s[i*n+u]=c/h}return s}function Ln(e,n,t,r,o,s){let u=new Float32Array(t*r),i=o.weights,c=o.bias;for(let h=0;h<t;h++){let f=h*r,w=h*n,E=c[h];for(let v=0;v<r;v++)u[f+v]=E;for(let v=0;v<n;v++){let d=i[w+v],y=v*r;for(let C=0;C<r;C++)u[f+C]+=e[y+C]*d}if(s)for(let v=0;v<r;v++)u[f+v]=Do(u[f+v])}return u}function ns(e,n,t,r,o,s){let u=t*r,i=o*s,c=new Float32Array(n*i);for(let h=0;h<s;h++){let f=(h+.5)*r/s-.5,w=Math.max(0,Math.min(r-1,Math.floor(f))),E=Math.min(r-1,w+1),v=Math.max(0,Math.min(1,f-w));for(let d=0;d<o;d++){let y=(d+.5)*t/o-.5,C=Math.max(0,Math.min(t-1,Math.floor(y))),a=Math.min(t-1,C+1),j=Math.max(0,Math.min(1,y-C)),Re=(1-j)*(1-v),K=j*(1-v),ie=(1-j)*v,Pe=j*v,Me=h*o+d,Le=w*t+C,G=w*t+a,D=E*t+C,U=E*t+a;for(let O=0;O<n;O++){let P=O*u;c[O*i+Me]=e[P+Le]*Re+e[P+G]*K+e[P+D]*ie+e[P+U]*Pe}}}return c}function as(e,n,t,r){let o=Math.max(1,Math.floor(t/2)),s=Math.max(1,Math.floor(r/2)),u=o*s,i=t*r,c=new Float32Array(n*u);for(let h=0;h<n;h++){let f=h*i,w=h*u;for(let E=0;E<s;E++){let v=2*E,d=Math.min(r-1,v+1);for(let y=0;y<o;y++){let C=2*y,a=Math.min(t-1,C+1);c[w+E*o+y]=.25*(e[f+v*t+C]+e[f+v*t+a]+e[f+d*t+C]+e[f+d*t+a])}}}return{data:c,gw:o,gh:s}}function Wt(e,n,t,r,o,s){return(function(u,i){let c=new Float32Array(u.length);for(let h=0;h<u.length;h++)c[h]=Do(u[h]+i[h]);return c})(e,Ln((function(u,i,c,h,f){let w=c*h,E=new Float32Array(i*w),v=f.spec.dilation,d=f.weights,y=f.bias;for(let C=0;C<i;C++){let a=C*w,j=9*C,Re=d[j],K=d[j+1],ie=d[j+2],Pe=d[j+3],Me=d[j+4],Le=d[j+5],G=d[j+6],D=d[j+7],U=d[j+8],O=y[C];for(let P=0;P<h;P++){let H=P-v,J=P+v,ae=H>=0?H*c:-1,_=P*c,de=J<h?J*c:-1;for(let pe=0;pe<c;pe++){let Te=pe-v,ze=pe+v,W=O;ae>=0&&(Te>=0&&(W+=u[a+ae+Te]*Re),W+=u[a+ae+pe]*K,ze<c&&(W+=u[a+ae+ze]*ie)),Te>=0&&(W+=u[a+_+Te]*Pe),W+=u[a+_+pe]*Me,ze<c&&(W+=u[a+_+ze]*Le),de>=0&&(Te>=0&&(W+=u[a+de+Te]*G),W+=u[a+de+pe]*D,ze<c&&(W+=u[a+de+ze]*U)),E[a+_+pe]=Do(W)}}}return E})(e,n,t,r,o),n,n,t*r,s,!1))}function ql(e,n,t,r){let[o,s,u]=e.channels,i=t*r,c=Yl(e),h=(function(Le,G,D){let U=G*D,O=new Float32Array(16*U),P=O.subarray(0,U),H=O.subarray(U,2*U),J=O.subarray(2*U,3*U),ae=O.subarray(3*U,4*U),_=O.subarray(4*U,5*U),de=O.subarray(5*U,6*U),pe=O.subarray(6*U,7*U),Te=Math.max(1,Math.min(4,Math.floor(Math.min(G,D)/8))),ze=0,W=0,ee=0,M=0,$=0,Ae=0,fe=0,Ee=0;for(let xe=0;xe<D;xe++)for(let rt=0;rt<G;rt++){let tt=xe*G+rt,Ce=4*tt,Ue=(Le[Ce]??0)/255,Ke=(Le[Ce+1]??0)/255,dt=(Le[Ce+2]??0)/255;P[tt]=Ue,H[tt]=Ke,J[tt]=dt,ae[tt]=.2126*Ue+.7152*Ke+.0722*dt,_[tt]=Ue-Ke,de[tt]=.5*(Ue+Ke)-dt,xe<Te&&(ze+=Ue,W+=Ke,ee+=dt,M++),(rt<Te||rt>=G-Te)&&($+=Ue,Ae+=Ke,fe+=dt,Ee++)}let Ie=ze/Math.max(1,M)*.55+$/Math.max(1,Ee)*.45,qe=W/Math.max(1,M)*.55+Ae/Math.max(1,Ee)*.45,_e=ee/Math.max(1,M)*.55+fe/Math.max(1,Ee)*.45;for(let xe=0;xe<U;xe++){let rt=P[xe]-Ie,tt=H[xe]-qe,Ce=J[xe]-_e;pe[xe]=cr(1.45*Math.sqrt(.3*rt*rt+.59*tt*tt+.11*Ce*Ce+1e-6))}let te=Math.max(1,Math.min(4,Math.floor(Math.min(G,D)/10))),Yt=Math.max(1,Math.min(3,Math.floor(Math.min(G,D)/14))),qt=Math.max(2,Math.min(7,Math.floor(Math.min(G,D)/7)));O.set(an(pe,G,D,te),7*U);let Je=an(ae,G,D,1),ht=an(ae,G,D,Yt),zt=an(ae,G,D,qt),We=new Float32Array(U),Mt=new Float32Array(U);for(let xe=0;xe<U;xe++)We[xe]=Math.abs(ae[xe]-ht[xe])+.6*Math.abs(Je[xe]-zt[xe]),Mt[xe]=Math.abs(ht[xe]-zt[xe]);let Tt=an(We,G,D,te),it=an(Mt,G,D,te),kt=O.subarray(8*U,9*U),Ht=O.subarray(9*U,10*U);for(let xe=0;xe<U;xe++)kt[xe]=cr(4.5*Tt[xe]),Ht[xe]=cr(5*it[xe]);let Rt=O.subarray(10*U,11*U),Ct=O.subarray(11*U,12*U),yn=O.subarray(12*U,13*U),Hn=O.subarray(13*U,14*U),ia=O.subarray(14*U,15*U),An=O.subarray(15*U,16*U);for(let xe=0;xe<D;xe++){let rt=xe>0?xe-1:0,tt=xe+1<D?xe+1:D-1,Ce=D>1?xe/(D-1):.5;for(let Ue=0;Ue<G;Ue++){let Ke=Ue>0?Ue-1:0,dt=Ue+1<G?Ue+1:G-1,$e=xe*G+Ue,Dt=ae[rt*G+Ke],m=ae[rt*G+Ue],V=ae[rt*G+dt],R=ae[xe*G+Ke],Qe=ae[xe*G+dt],He=ae[tt*G+Ke],z=ae[tt*G+Ue],Ve=ae[tt*G+dt],Ne=.5*(-Dt+V-2*R+2*Qe-He+Ve),X=.5*(-Dt-2*m-V+He+2*z+Ve),ge=Ne<-1?-1:Ne>1?1:Ne,we=X<-1?-1:X>1?1:X;Rt[$e]=ge,Ct[$e]=we,yn[$e]=cr(1.6*Math.sqrt(ge*ge+we*we+1e-6));let Se=G>1?Ue/(G-1):.5;Hn[$e]=Se,ia[$e]=Ce;let ke=(Se-.5)/.48,je=(Ce-.52)/.52;An[$e]=Math.exp(-(ke*ke+je*je))}}return O})(n,t,r),f=Ln(h,16,o,i,c.stem,!0);f=Wt(f,o,t,r,c.e1a_dw,c.e1a_pw),f=Wt(f,o,t,r,c.e1b_dw,c.e1b_pw);let w=as(f,o,t,r),E=w.gw*w.gh,v=Ln(w.data,o,s,E,c.e2_in,!0);v=Wt(v,s,w.gw,w.gh,c.e2a_dw,c.e2a_pw),v=Wt(v,s,w.gw,w.gh,c.e2b_dw,c.e2b_pw);let d=as(v,s,w.gw,w.gh),y=d.gw*d.gh,C=Ln(d.data,s,u,y,c.e3_in,!0);C=Wt(C,u,d.gw,d.gh,c.e3a_dw,c.e3a_pw),C=Wt(C,u,d.gw,d.gh,c.e3b_dw,c.e3b_pw),C=Wt(C,u,d.gw,d.gh,c.e3c_dw,c.e3c_pw),C=(function(Le,G,D,U){let O=new Float32Array(G),P=1/Math.max(1,D);for(let _=0;_<G;_++){let de=0,pe=_*D;for(let Te=0;Te<D;Te++)de+=Le[pe+Te];O[_]=de*P}let H=U.weights,J=U.bias,ae=new Float32Array(G*D);for(let _=0;_<G;_++){let de=J[_],pe=_*G;for(let W=0;W<G;W++)de+=O[W]*H[pe+W];let Te=1/(1+Math.exp(-de)),ze=_*D;for(let W=0;W<D;W++)ae[ze+W]=Le[ze+W]*Te}return ae})(C,u,y,c.gctx);let a=ns(C,u,d.gw,d.gh,w.gw,w.gh),j=new Float32Array((u+s)*E);j.set(a,0),j.set(v,u*E);let Re=Ln(j,u+s,s,E,c.d2_fuse,!0);Re=Wt(Re,s,w.gw,w.gh,c.d2a_dw,c.d2a_pw);let K=ns(Re,s,w.gw,w.gh,t,r),ie=new Float32Array((s+o)*i);ie.set(K,0),ie.set(f,s*i);let Pe=Ln(ie,s+o,o,i,c.d1_fuse,!0);Pe=Wt(Pe,o,t,r,c.d1a_dw,c.d1a_pw),Pe=Wt(Pe,o,t,r,c.d1b_dw,c.d1b_pw);let Me=c.head.spec.shape[0];return{raw:Ln(Pe,o,Me,i,c.head,!1),luma:h.subarray(3*i,4*i),outCh:Me}}var Kl=e=>e<0?0:e>1?1:e,rs=e=>1/(1+Math.exp(-e)),Jl={channels:[24,32,48],weightsB64:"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",layers:[{name:"stem",shape:[24,16,1,1],dilation:1,scale:[.0139937,.0143543,.0195121,.00861197,.033119,.0131143,.0200243,.0323489,.0105852,.00618059,.0091869,.0139767,.0107503,.0170324,.00808042,.0495375,.0330144,.023422,.0148213,.0121822,.00658905,.0137405,.00989623,.0177505],bias:[-.1216,.460239,.112375,.248647,-.0503649,.163896,.214248,.0922373,.335695,-.0849023,.0703786,.301248,-.111449,-.120662,-.0757032,-.748658,.0950057,.0349547,-.120227,.0836234,.48209,.115164,.151287,.398365],groups:1},{name:"e1a_dw",shape:[24,1,3,3],dilation:1,groups:24,scale:[.00797286,.00790954,.0111682,.00771559,.0239039,.00594472,.00357032,.00413363,.0070243,.00592193,.00532838,.00741891,.00326695,.0154838,.00898971,.00660588,.0218111,.00462835,.00634243,.00646666,.00872494,.00953305,.0051587,.0121392],bias:[.387767,-.0278572,.252285,.0231985,.201988,-.284874,.681024,-.52839,-.0563741,.495332,.0128859,-.0447704,-.346618,-.167325,.0469492,-.277948,.129787,-.344587,.488918,-.0409442,-.400224,.0123623,.329151,-.151028]},{name:"e1a_pw",shape:[24,24,1,1],dilation:1,scale:[.00746849,.00779467,.00939297,.00369341,.0142765,.0112506,.0090329,.00544445,.0086576,.00613526,.0071983,.0186599,.0116568,.00767511,.0142769,.0180142,.0103489,.014934,.00525886,.021378,.0123483,.0115817,.0103377,.01022],bias:[.228998,.172361,-.0275589,.0311029,.298203,-.0758269,.0412943,.322885,.121644,.212141,.145193,.254388,.0266917,-.415238,-.0892819,.354654,-.119321,.558816,-.0884656,-.102347,-.267673,-.187794,.0869839,.045548],groups:1},{name:"e1b_dw",shape:[24,1,3,3],dilation:2,groups:24,scale:[.00414458,.00978589,.00607901,.00896251,.00715886,.00477113,.00705213,.00476523,.00384595,.0102302,.0029522,.0140986,.00880468,.00693901,.00637737,.00707973,.00892012,.00588615,.00439952,.00572309,.00938809,.00588521,.00709752,.00658257],bias:[-.234824,.0367204,-.382135,.0211193,-.0698862,-.342469,.26726,-.00655858,-.106548,-.0210538,.243991,-.0817994,-.0153668,.0332165,-.0808796,.00416454,-.0143791,.0544298,.0470909,.42124,.194858,-.0661217,-.0966957,.0600293]},{name:"e1b_pw",shape:[24,24,1,1],dilation:1,scale:[.00765636,.020344,.00615873,.00452814,.008882,.00722525,.00556835,.0131234,.00387859,.00385098,.00347234,.00438992,.00461548,.00514836,.00749425,.00539989,.00655422,.00617501,.00539707,.00524917,.00638671,.0134706,.00593107,.00391449],bias:[-.286523,-.525406,-.114928,-.198194,-.264347,.122525,-.318743,-.382122,.037979,-.0882088,-.272636,-.269591,-.275039,.147756,-.18363,-.0885002,-.38437,-.262648,-.182426,.152337,-.048547,-.392768,.154658,.00278758],groups:1},{name:"e2_in",shape:[32,24,1,1],dilation:1,scale:[.00910934,.00872661,.00933435,.00969714,.0193293,.00648195,.00790821,.00796358,.0152446,.00861561,.00919268,.00884048,.00756968,.0120399,.00682317,.00693573,.00866029,.00913878,.00686434,.00861163,.00557022,.00959305,.00958486,.00771402,.0138814,.00800757,.0144193,.00937472,.00940622,.00907944,.00759481,.00885911],bias:[.38869,.216795,.100531,.685566,-.24759,-.190398,.049695,.13653,.163521,.290273,-.121967,-.0916906,.00642594,.0368798,-.0263309,-.129853,.228245,.200765,-.0801931,.0404873,-.0243161,.224452,.185757,.114537,.0874132,-.078308,.332211,.0364653,-.117777,.196797,-.146752,-.315582],groups:1},{name:"e2a_dw",shape:[32,1,3,3],dilation:1,groups:32,scale:[.0104069,.00572033,.00579773,.00963141,.00986808,.00280416,.0067183,.00828151,.00976676,.0058487,.00706799,.00560133,.0098774,.00438176,.00807568,.00393269,.00563996,.00860715,.00364151,.00635407,.00582911,.00807314,.00850422,.00725088,.0123811,.00971719,.00864663,.00464042,.00624683,.00462986,.0048771,.00608813],bias:[-.595981,-.0718808,-.203474,-.216981,.128975,-.0387788,-.0497996,-.175914,.0570107,.191129,-.117008,.0894819,.261243,.258013,.0452829,.301653,-.0544393,.15122,.167204,-.105283,.103865,-.269244,-.0029092,.184347,-.171044,-.268837,-.0773055,-.0726812,-.140841,-.00728445,.231416,-.276946]},{name:"e2a_pw",shape:[32,32,1,1],dilation:1,scale:[.00373208,.00867896,.00612106,.00398448,.00808671,.00768131,.00800237,.00646273,.0120946,.00737978,.0155378,.0124204,.00898995,.00670674,.0080675,.00935717,.00648691,.00754237,.0085467,.00781443,.00717449,.00822011,.00937556,.00869925,.0116528,.00566313,.00846202,.00936361,.0079579,.00554006,.0101191,.00832598],bias:[-.1599,-.20401,-.00214949,-.149904,.12514,.0761501,-.549339,.142856,-.79375,.346123,-.118697,-.216723,-.129925,.150758,-.163764,.156352,.117957,.259684,.0797025,-.271399,-.195929,.432167,.0870054,.152152,-.17693,.24663,.0398594,.266042,.162534,-.128767,.324851,-.0468764],groups:1},{name:"e2b_dw",shape:[32,1,3,3],dilation:2,groups:32,scale:[.00865135,.00622278,.005738,.00617102,.0153492,.00563935,.00344933,.00613996,.00832209,.0063907,.0105058,.00576282,.00701134,.0042649,.0102932,.00759264,.0116342,.00594542,.0052478,.0102793,.00706387,.00760867,.00669105,.00469647,.00890312,.00507683,.00822571,.00757415,.00426278,.00692,.0107995,.00676652],bias:[.064235,.0198025,-.0302567,-.0453839,-.123859,.0235749,.316578,-.034353,-.197523,-.143048,-.12252,-.0297449,-.0641825,-.0297645,-.28133,-.22383,-.274586,-.0808092,.0193707,.143127,.0314733,-.0236162,.104184,.100072,-.116498,-.0207008,-.37123,.0433719,-.19544,-.11222,-.234094,-.0701832]},{name:"e2b_pw",shape:[32,32,1,1],dilation:1,scale:[.00449571,.0122,.0070156,.00600173,.00884851,.00601351,.0125645,.0050077,.00632596,.00568312,.00857495,.00623585,.00635264,.00503363,.00789745,.00639654,.00708251,.00414938,.00760615,.00713818,.00612712,.00716248,.00759298,.0110724,.00494637,.00515811,.00675297,.0050514,.00713555,.00467825,.00491169,.00637526],bias:[-.157947,-.301766,-.214102,-.0357483,-.362833,-.0896073,-.130124,-.107096,-.137141,-.419917,-.161789,-.0477864,-.444444,.0819541,-.170571,-.23416,-.121847,.045627,-.0220486,.0103077,-.0731193,-.0935585,-.184805,-.301258,-.0206222,-.0792822,-.451624,-.38698,-.199573,-.25658,-.236837,-.0444666],groups:1},{name:"e3_in",shape:[48,32,1,1],dilation:1,scale:[.00981428,.00653653,.0087972,.00413335,.010293,.00843994,.00796372,.00783218,.00506505,.007049,.00769296,.00755359,.00611985,.00806278,.00545169,.00955924,.010416,.00865847,.00726355,.00759547,.00693725,.0106594,.00909422,.00735458,.00674402,.00998976,.00605695,.0068596,.00743989,.00725869,.00696531,.00854257,.0089222,.00632573,.00641803,.00844428,.00488261,.00543975,.00969126,.00677357,.00921842,.00716946,.00495008,.00729283,.00599609,.00804288,.00583033,.00862765],bias:[.306684,-.173708,-.133319,.345244,.153455,-.209982,-.11291,-.103092,.316423,.906582,-.181584,-.261176,.729378,.158383,.126406,.713831,-.0789888,.14306,.051807,-.052191,.282322,-.606495,-.178692,.503215,.246004,-.221211,.539669,.134772,.00673629,.227637,.0402195,-.135257,-.029555,.214183,.189568,.0808228,.187142,.346601,-.37289,.0768948,.112952,-.162777,.17142,-.431462,.224379,-.0781117,-.16347,-.33909],groups:1},{name:"e3a_dw",shape:[48,1,3,3],dilation:1,groups:48,scale:[.00457506,.0055495,.00372051,.00552507,.00578279,.00642595,.00521824,.00684956,.00642798,.00635406,.00477152,.00365119,.00628185,.0065252,.00789468,.00472533,.00682557,.0062157,.00422826,.00469907,.00735966,.00481544,.00861787,.00622148,.00345154,.00720211,.00426572,.00489601,.00515334,.00581294,.00403034,.00555915,.00419157,.00606502,.0074892,.00658476,.00538912,.00559374,.00732052,.00562145,.00559969,.00484849,.00597551,.00527916,.0062702,.0072852,.00597279,.00770829],bias:[-.294886,.113395,-.103698,.11092,-.110747,-.342161,.289364,-.199937,.349769,-.177094,.0561182,-.0611903,.478351,-.201134,-.0479356,-.0595482,-.0194588,.121695,.110204,-.31187,-.251245,.367822,.138881,.330033,.119517,.066262,.126394,-.216435,.252229,-.194471,-.0605708,-.187481,.163639,-.0837704,-.375901,.20234,.153344,.103256,.124831,.0442347,-.24549,-.247322,-.0456158,.131147,.278906,-.0047332,-.00764844,-.0980545]},{name:"e3a_pw",shape:[48,48,1,1],dilation:1,scale:[.0101045,.00835498,.00826024,.00554186,.00943896,.00902603,.00986604,.00880919,.00359332,.00685914,.00962411,.00799974,.00925836,.00571912,.00814642,.00675703,.0138533,.00965174,.0137475,.0107386,.00609216,.00662894,.0079106,.00911039,.00753851,.0101132,.00510495,.00753648,.00607451,.0153653,.00636201,.00797112,.0101688,.00846439,.00917193,.0105047,.00696097,.00636492,.0133382,.00799829,.00834085,.00835481,.00490492,.00773012,.0091716,.00902136,.00782289,.0137417],bias:[-.18731,.262393,-.0569245,.458158,-.043084,-.0749666,.488036,.0845359,.0771124,.510139,.00499763,.0279483,-.127189,-.0539221,.132035,-.169026,-.519884,.213411,.285424,-.131858,.160261,-.166897,-.0810616,-.51634,.327465,.186202,.0965169,-.192066,.0297772,-.0392788,.0934388,-.354933,.267102,.119296,.0648711,.0558544,.181832,.590203,-1.86582,-.259006,.0743575,.361049,-.223424,-.143238,.495572,-1.4567,.0122264,-.731586],groups:1},{name:"e3b_dw",shape:[48,1,3,3],dilation:2,groups:48,scale:[.00461862,.00402545,.0055354,.00585947,.00967749,.00491329,.00934495,.00515635,.00621913,.0074118,.00777583,.00554513,.00701788,.00478004,.00595398,.00834226,.00604642,.00602514,.00735445,.00486135,.00686669,.007228,.00651251,.00763627,.00640342,.00563319,.00670221,.0086402,.00406636,.00831364,.00318178,.00365936,.00637801,.00630269,.00557539,.00390441,.0149628,.00465037,.00989892,.00884148,.00571619,.00569116,.0042226,.00480003,.00502589,.00707127,.00582759,.00590131],bias:[.191433,.22829,.0586253,.249382,.0855886,-.12299,-.0438929,-.244266,.715598,.232859,.0748075,-.0362724,.0074236,-.232215,-.100688,-.141147,-.0598795,.302268,-.0185996,-.147447,-.0496168,-.410648,.00987392,.0971676,.0688294,.173374,-.336052,-.182568,-.304863,-956541e-9,.0917245,-.122993,.056745,.134163,-.0642707,.231701,.218628,.484668,.0617424,-.0399438,.0348079,.207072,-.369443,-.0789516,-.230172,.0508671,-.0896091,.228147]},{name:"e3b_pw",shape:[48,48,1,1],dilation:1,scale:[.00731339,.0101952,.00861462,.00515788,.00912394,.0072512,.0102881,.00978978,.00500488,.0054081,.0121742,.00947859,.00989722,.00681227,.00878309,.016327,.00986079,.0102737,.0108312,.0169182,.0113553,.00604062,.0123318,.00805111,.00936458,.00815393,.00883026,.0109119,.00795489,.0142256,.00640978,.00784679,.00990938,.00644086,.00735789,.0117279,.0109119,.00669052,.00795235,.00825163,.0127876,.00779883,.00916832,.0095195,.00779063,.0135803,.00833245,.009351],bias:[.15415,-.131669,.186971,-.00261128,.148464,.00673959,-730243e-9,-.0456287,-.118776,1.10781,-.325252,-.13513,-.12128,.0804608,.368966,-1.05928,-.275944,-.413641,.263856,-.241774,-.323404,-.207553,.0367498,-.159074,.0543784,.279545,-.0457228,.355792,-.100477,-.0489213,.876925,-.264211,-.256974,-.506661,.0819038,-.0094714,-1.01432,.504929,.033609,-.0458538,-.214919,.290281,257034e-9,.0196176,-.338003,.0267265,-.100076,-.0515904],groups:1},{name:"e3c_dw",shape:[48,1,3,3],dilation:1,groups:48,scale:[.00651015,.00336191,.00308156,.00333208,.00929085,.00698943,.00360941,.00398843,.00523939,.00807732,.0066237,.00331855,.00310317,.00794787,.00595943,.00725924,.00699669,.00426846,.00645707,.00528421,.0020693,.00478098,.00431261,.00400988,.00349387,.00403814,.00683818,.00407548,.00332601,.0048407,.0067044,.00410835,.00578447,.0071948,.00979496,.00384363,.00773192,.00330131,.00500897,.00363047,.00817592,.00267563,.00527663,.00384879,.00480008,.00475506,.00736894,.00426503],bias:[.27147,-.117571,.0669813,-.0407733,.181948,.260049,.517075,-.0467443,-.303066,.364504,-.0840148,.111459,.0398018,.139068,.142594,-.141027,-.0942586,-.0882349,.106746,.0633868,.327644,.135599,-.129645,.704379,-.0752484,.358986,.523542,-.486799,.413083,.1004,.0576265,.165251,.155096,-.221346,.53097,-.275443,.148445,-.594601,.114468,-.414819,-.0174165,-.310529,-.447711,.24937,-.152587,.0559415,-.158832,-.290974]},{name:"e3c_pw",shape:[48,48,1,1],dilation:1,scale:[.0110003,.0103911,.0122088,.0075939,.0129353,.0126912,.0119216,.0137662,.00569333,.00659639,.00816906,.00969714,.0100839,.00569773,.0100807,.00447659,.0112102,.00788604,.00647709,.0101844,.00948872,.00911535,.0158639,.00760914,.0105361,.0133923,.010032,.00945336,.0162668,.0107839,.00543127,.00865567,.0158236,.006499,.00659498,.00966559,.0052749,.00740133,.00859411,.0094611,.0112541,.00935985,.00582868,.0108278,.0157578,.00973693,.0100845,.0111593],bias:[.627852,.430476,.217957,.233504,.0345742,-.592549,.183863,.0605577,.724697,.8585,-.090276,.249776,-.381693,.289948,.295622,1.23881,-.351775,-.120066,.403093,.304785,.0678874,-.727419,-.260095,.228664,.166416,.105158,-.243962,.316341,-.0836741,.0118929,.761266,-.378023,-.560029,-.30043,.270718,.16738,-1.20521,.787001,-1.18545,-.205571,-.0784703,-614204e-9,.207835,.223413,-.13896,.0684084,-.215769,.128562],groups:1},{name:"gctx",shape:[48,48,1,1],dilation:1,scale:[.0148463,.0139074,.0144308,.0149278,.0163574,.0157434,.0200421,.0160999,.014489,.0114954,.0114158,.00954986,.0151489,.0141915,.0132924,.0195062,.0114237,.0100394,.0120889,.0311111,.0225356,.0184752,.0150964,.0174228,.0156373,.0115551,.0147004,.0155914,.0114927,.016083,.0127342,.0203036,.0168381,.0185615,.00829766,.0112408,.0157919,.0186224,.0173806,.0143156,.0194562,.0146577,.0122594,.0148717,.0147465,.0141472,.0117136,.0132041],bias:[-.269138,-.0118539,-.0801101,.0484176,-.0611301,-.370718,-.115845,.171943,-.0362232,-.229082,.210413,.0252188,-.579185,-.40015,.0227007,-.169705,.296143,-.397535,-.0202104,.0514537,.311023,-.228987,-.0768872,-.376576,-.154269,-.119207,-.369153,.0900805,-.0484917,-.148476,.171214,-.211417,-.0538628,.0142144,-.313859,-.0262151,.475502,.00454958,-.0664866,-.0810576,-.133984,-.189227,-.0719502,.185552,.061023,-.12571,-.358539,-.300218],groups:1},{name:"d2_fuse",shape:[32,80,1,1],dilation:1,scale:[.00849544,.00644092,.0127529,.0118421,.00787623,.00931802,.0099671,.00810782,.0174455,.00527764,.0108541,.00894501,.0108976,.00804577,.00919538,.0101365,.0292032,.00699196,.0137595,.00895732,.00622426,.00950388,.00513222,.0132724,.0080662,.00812324,.00829684,.0111677,.00589316,.00727822,.00872557,.00485981],bias:[.603278,-.165324,.0714102,.0305582,.381656,.48545,.166562,.31081,.521089,41447e-8,-.134009,.0323165,.314302,.0751004,.0732931,.758734,.334305,-.189752,-.336691,-.200602,-.538794,.868398,.441091,-1.03614,-.169103,.274427,-.22285,-.822035,.354915,-.479264,-.0262388,.408344],groups:1},{name:"d2a_dw",shape:[32,1,3,3],dilation:1,groups:32,scale:[.00405966,.00591923,.00582539,.00671038,.00383157,.0047433,.00199018,.00576873,.0054216,.00661808,.0039869,.00562727,.00328588,.0019532,.00427882,.00536316,.0030149,.00572325,.00386041,.0037647,.00210204,.00655653,.00569966,.00738176,.00841764,.00522282,.00422591,.0104783,.00510504,.00728662,.0072573,.00530382],bias:[.0866556,.100303,-.534348,-.00566393,.183383,-.00639349,.00394923,.0876366,-.0397805,-.0804599,.0559381,.122367,-.157977,.269339,.652353,-1.66828,.0362025,.514445,.280264,-.331394,-.030687,-.536454,.243455,-.0555251,-.523226,-.0421917,-.159941,.176711,-.155466,-.193599,-.0999295,.0276965]},{name:"d2a_pw",shape:[32,32,1,1],dilation:1,scale:[.00804705,.005153,.0111064,.00754554,.0113561,.0101829,.00876522,.0154691,.00663527,.015435,.00804569,.00555977,.00684055,.0138293,.00947057,.00706498,.0112746,.00930252,.0140811,.00750183,.0104031,.0120364,.00526031,.0077163,.00817183,.0143826,.00656175,.00846046,.00623937,.00738252,.0142522,.0120536],bias:[859653e-9,-.162877,.0888816,.121398,-.00153713,.290642,-.477921,.0343684,-.0898383,.38904,-.24627,-.141042,-.165487,-.00977001,-.0790171,-.190671,.211132,.0133743,-.144103,-.0559491,.103838,-.137796,.0932504,-.0957039,-.606636,-.158089,.162384,-.301041,-.117588,-.0595432,-.253639,.00934159],groups:1},{name:"d1_fuse",shape:[24,56,1,1],dilation:1,scale:[.00582072,.00393662,.00939228,.00634656,.00449859,.00424348,.00531799,.00485233,.00729979,.00387351,.0054035,.00620214,.0114506,.00306344,.00822672,.00366901,.0101169,.00417145,.0119801,.00367921,.0122059,.00332429,.00319874,.00464643],bias:[.146691,.261704,.347709,-.0349173,.298428,.259367,.444104,.30435,.109807,.238468,.883238,1.09385,-.297231,-.110057,-.0692891,.298591,-.0455873,.58527,-.308735,.284212,-.100809,.0582235,.166014,.0350879],groups:1},{name:"d1a_dw",shape:[24,1,3,3],dilation:1,groups:24,scale:[.00520757,.00787862,.00783346,.00541613,.00904294,.00648116,.00589621,.00384212,.0085674,.00615321,.0091883,.00550098,.00242457,.00937507,.00233953,.00530838,.00767445,.00570827,.00663594,.00307988,.00774373,.0124407,.0110281,.00805135],bias:[.146612,-.0415779,-.0216382,-.0110041,.0612469,.202776,.0653204,-.061809,.0346561,.0229682,-.279562,-.0946599,-.088563,-.0987399,.120656,.543614,.230703,-.12476,.303539,.401477,-.0327282,-.110914,-.0470631,.13885]},{name:"d1a_pw",shape:[24,24,1,1],dilation:1,scale:[.00978153,.00675563,.0115029,.0103904,.004721,.0103341,.00905607,.00803987,.00606639,.011605,.0187933,.0100996,.0175894,.00556161,.00915664,.0136717,.00830978,.0058444,.0101574,.00422796,.0081651,.019225,.00981402,.00576001],bias:[-.151366,-.0186506,-.0985185,.0367614,.243741,.0284813,.196383,-.0110321,-.0657954,-.00130196,-.412961,-.296912,-.0268594,.210152,.158673,-.0219679,.177249,-.248245,-.00476418,.554153,-.0910359,.192877,-.241661,.040999],groups:1},{name:"d1b_dw",shape:[24,1,3,3],dilation:1,groups:24,scale:[.00855979,.00383054,.00592935,.00528612,.00950471,.00711132,.00448901,.00927078,.00584455,.00801523,.00369152,.00336093,.00498071,.00681402,.00545467,.00558671,.00779813,.00234174,.00496165,.0058307,.00597639,.00721528,.00730427,.00986195],bias:[.013176,.0973387,.0287476,.104209,-.01458,-.0277497,.0705609,.0349566,.200067,.302788,.170333,-.36329,-.00164669,.0176873,-.0391018,.0633101,.239586,-.196813,-.0448014,.0713219,.0962942,-.20682,.107181,-.0135102]},{name:"d1b_pw",shape:[24,24,1,1],dilation:1,scale:[.00534268,.00507567,.00745993,.0147692,.00602856,.00649105,.0183818,.00543985,.00478067,.010804,.0290666,.0062642,.00349553,.0203162,.00872076,.00904353,.00783222,.014756,.0127928,.00713593,.0118675,.00991462,.00802776,.00476267],bias:[-.277992,-.0227212,.0207755,-.0267266,-.0334023,-.0515924,-.235227,.108455,-.0962709,-.115788,-.321923,-.601146,-.0544267,.20724,-.0474486,-.05811,-.112849,-.0255569,-.00523869,.430655,-.158895,-.252685,-.0738541,.186609],groups:1},{name:"head",shape:[4,24,1,1],dilation:1,scale:[.00295664,.00113516,.00255951,.0112508],bias:[-.277507,.0127231,-.0532815,-.126299],groups:1}]};function os(e,n,t){let r=n*t,{raw:o,luma:s}=ql(Jl,e,n,t),u=new Float32Array(r),i=new Float32Array(r),c=new Float32Array(r),h=new Float32Array(r);for(let v=0;v<r;v++)u[v]=rs(o[v]),i[v]=Math.tanh(o[r+v]),c[v]=Math.tanh(o[2*r+v]),h[v]=rs(o[3*r+v]);let{tangentX:f,tangentY:w,coherence:E}=(function(v,d,y,C,a){let j=C*a,Re=new Float32Array(j),K=new Float32Array(j),ie=new Float32Array(j);for(let P=0;P<a;P++){let H=P>0?P-1:0,J=P+1<a?P+1:a-1;for(let ae=0;ae<C;ae++){let _=ae>0?ae-1:0,de=P*C+ae,pe=.65*(v[P*C+(ae+1<C?ae+1:C-1)]-v[P*C+_])-.45*d[de],Te=.65*(v[J*C+ae]-v[H*C+ae])-.45*y[de];Re[de]=pe*pe,K[de]=Te*Te,ie[de]=pe*Te}}let Pe=Math.max(1,Math.min(3,Math.floor(Math.min(C,a)/14))),Me=an(Re,C,a,Pe),Le=an(K,C,a,Pe),G=an(ie,C,a,Pe),D=new Float32Array(j),U=new Float32Array(j),O=new Float32Array(j);for(let P=0;P<j;P++){let H=Me[P]+Le[P],J=Me[P]-Le[P],ae=Math.sqrt(Math.max(0,J*J+4*G[P]*G[P])),_=.5*Math.atan2(2*G[P],J)+.5*Math.PI;D[P]=Math.cos(_),U[P]=Math.sin(_),O[P]=H>1e-5?Kl(ae/(H+1e-4)):0}return{tangentX:D,tangentY:U,coherence:O}})(s,i,c,n,t);return{width:n,height:t,depth:u,normalX:i,normalY:c,subjectMask:h,tangentX:f,tangentY:w,coherence:E}}var ba=11,Pt=e=>Math.max(0,Math.min(1,e)),me=(e,n,t)=>{let r=Pt((t-e)/(n-e));return r*r*(3-2*r)};function Xt(e,n,t=256){let r=0;for(let i=0;i<e.length;i++)e[i]>r&&(r=e[i]);if(r<=0)return 0;let o=new Uint32Array(t);for(let i=0;i<e.length;i++)o[Math.min(t-1,Math.floor(Math.max(0,e[i])/r*t))]++;let s=0,u=e.length*n;for(let i=0;i<t;i++)if(s+=o[i],s>=u)return(i+1)/t*r;return r}var Wl=class{constructor(e){this.n=e,this.arrays=[],this.next=0}take(e){this.next===this.arrays.length&&this.arrays.push(new Float32Array(this.n));let n=this.arrays[this.next++];return e?n.set(e):n.fill(0),n}reset(){this.next=0}},ur=null;function Fn(e,n,t,r,o){let s=2*o+1;for(let u=0;u<r;u++){let i=u*t,c=0;for(let h=-o;h<=o;h++)c+=e[i+Math.max(0,Math.min(t-1,h))];for(let h=0;h<t;h++)n[i+h]=c/s,c+=e[i+Math.min(t-1,h+o+1)]-e[i+Math.max(0,h-o)]}for(let u=0;u<t;u++){let i=0;for(let c=-o;c<=o;c++)i+=n[Math.max(0,Math.min(r-1,c))*t+u];for(let c=0;c<r;c++)e[c*t+u]=i/s,i+=n[Math.min(r-1,c+o+1)*t+u]-n[Math.max(0,c-o)*t+u]}}function Ao(e,n,t,r,o,s,u){let i=t*r,c=u.take(),h=u.take(n),f=u.take(e),w=u.take(),E=u.take();for(let v=0;v<i;v++)w[v]=n[v]*n[v],E[v]=n[v]*e[v];Fn(h,c,t,r,o),Fn(f,c,t,r,o),Fn(w,c,t,r,o),Fn(E,c,t,r,o);for(let v=0;v<i;v++){let d=(E[v]-h[v]*f[v])/(w[v]-h[v]*h[v]+s);w[v]=d,E[v]=f[v]-d*h[v]}Fn(w,c,t,r,o),Fn(E,c,t,r,o);for(let v=0;v<i;v++)e[v]=w[v]*n[v]+E[v]}function Eo(e,n,t,r,o,s=2){for(let u=0;u<s;u++){for(let i=0;i<r;i++)for(let c=0;c<t;c++){let h=i*t+c,f=e[h];c>0&&(f=Math.max(f,Math.min(n[h],e[h-1]*o))),i>0&&(f=Math.max(f,Math.min(n[h],e[h-t]*o),c>0?Math.min(n[h],e[h-t-1]*o):0,c<t-1?Math.min(n[h],e[h-t+1]*o):0)),e[h]=f}for(let i=r-1;i>=0;i--)for(let c=t-1;c>=0;c--){let h=i*t+c,f=e[h];c<t-1&&(f=Math.max(f,Math.min(n[h],e[h+1]*o))),i<r-1&&(f=Math.max(f,Math.min(n[h],e[h+t]*o),c>0?Math.min(n[h],e[h+t-1]*o):0,c<t-1?Math.min(n[h],e[h+t+1]*o):0)),e[h]=f}}}function fr(e,n,t,r,o){for(let s=0;s<r;s++)for(let u=0;u<t;u++){let i=1;for(let c=Math.max(0,u-o);c<=Math.min(t-1,u+o);c++)i=Math.min(i,e[s*t+c]);n[s*t+u]=i}for(let s=0;s<r;s++)for(let u=0;u<t;u++){let i=1;for(let c=Math.max(0,s-o);c<=Math.min(r-1,s+o);c++)i=Math.min(i,n[c*t+u]);e[s*t+u]=i}}function Vl(e,n,t,r,o){let s=t*r,u=Math.min(t,r),i=o.take(),c=o.take(),h=o.take(),f=o.take(),w=o.take();for(let m=0;m<s;m++){let V=e[4*m+3]/255;w[m]=V,i[m]=n[4*m]/255*V,c[m]=n[4*m+1]/255*V,h[m]=n[4*m+2]/255*V,f[m]=(.299*e[4*m]+.587*e[4*m+1]+.114*e[4*m+2])/255*V}let E=o.take(),v=(m,V)=>{let R=o.take(m);return st(R,E,t,r,V),R},d=Math.max(2,Math.round(.04*u)),y=Math.max(d+2,Math.round(.12*u)),C=Math.max(2,Math.round(.05*u)),a=v(f,1),j=v(f,d),Re=v(f,y),K=o.take(),ie=o.take(),Pe=o.take(),Me=o.take(),Le=o.take();for(let m=0;m<r;m++)for(let V=0;V<t;V++){let R=m*t+V;K[R]=Math.abs(f[R]-a[R]),ie[R]=Math.abs(a[R]-j[R]),Pe[R]=Math.abs(j[R]-Re[R]),Me[R]=Math.abs(f[m*t+Math.min(t-1,V+1)]-f[m*t+Math.max(0,V-1)]),Le[R]=Math.abs(f[Math.min(r-1,m+1)*t+V]-f[Math.max(0,m-1)*t+V])}st(K,E,t,r,C),st(ie,E,t,r,C),st(Pe,E,t,r,C),st(Me,E,t,r,2),st(Le,E,t,r,2);let G=Math.max(.01,Xt(K,.9)+Xt(ie,.9)),D=v(i,1),U=v(c,1),O=v(h,1),P=o.take(),H=o.take(),J=o.take(),ae=0;for(let m=0;m<s;m++){let V=D[m],R=U[m],Qe=O[m],He=Math.max(V,R,Qe),z=He-Math.min(V,R,Qe);J[m]=He,H[m]=He>.001?z/He:0,ae+=z;let Ve=0;z>1e-4&&(Ve=He===V?((R-Qe)/z+6)%6:He===R?(Qe-V)/z+2:(V-R)/z+4),P[m]=60*Ve}let _=me(.02,.07,ae/s),de=Math.max(2,Math.round(.06*r)),pe=new Float32Array(r);for(let m=0;m<r;m++){let V=0;for(let R=0;R<t;R++)V+=K[m*t+R]+ie[m*t+R];pe[m]=V/t}let Te=.5,ze=0;for(let m=Math.max(de,Math.round(.12*r));m<=Math.min(r-de,Math.round(.88*r));m++){let V=0,R=0,Qe=0,He=0;for(let we=0;we<t;we++){let Se=0,ke=0,je=0,lt=0,et=0,ct=0;for(let vt=1;vt<=de;vt++){let mt=(m-vt)*t+we,Qt=(m+vt-1)*t+we;Se+=D[mt],ke+=U[mt],je+=O[mt],lt+=D[Qt],et+=U[Qt],ct+=O[Qt]}let gt=(Math.abs(Se-lt)+Math.abs(ke-et)+Math.abs(je-ct))/de;V+=gt,R+=gt>.12?1:0}let z=Math.max(2,Math.round(.15*r)),Ve=Math.max(0,m-z),Ne=Math.min(r,m+z);for(let we=Ve;we<m;we++)Qe+=pe[we];for(let we=m;we<Ne;we++)He+=pe[we];Qe/=m-Ve,He/=Ne-m;let X=me(-.05,.3,(He-Qe)/(He+Qe+1e-4)),ge=me(.08,.35,V/t)*(R/t)*X;ge>ze&&(ze=ge,Te=m/r)}let W=me(.15,.45,ze),ee=o.take(),M=o.take(),$=o.take();for(let m=0;m<s;m++)ee[m]=Math.min(i[m],c[m],h[m]);fr(ee,E,t,r,1),st(ee,E,t,r,d);for(let m=0;m<s;m++)M[m]=ie[m]+Pe[m];let Ae=0,fe=0,Ee=0;for(let m=0;m<s;m++)Ae+=D[m],fe+=U[m],Ee+=O[m];Ae/=s,fe/=s,Ee/=s;let Ie=v(D,d),qe=v(U,d),_e=v(O,d),te=v(D,y),Yt=v(U,y),qt=v(O,y);for(let m=0;m<s;m++){let V=Math.hypot(Ie[m]-Ae,qe[m]-fe,_e[m]-Ee),R=Math.hypot(Ie[m]-te[m],qe[m]-Yt[m],_e[m]-qt[m]);$[m]=(V+1.5*R)*(.4+.6*H[m]*_+.4*(1-_))}let Je=o.take(),ht=o.take(),zt=o.take(),We=o.take(),Mt=o.take(),Tt=o.take(),it=o.take(),kt=o.take(),Ht=o.take(),Rt=o.take();for(let m=0;m<r;m++)for(let V=0;V<t;V++)Rt[m*t+V]=Math.abs(f[Math.min(r-1,m+1)*t+V]-f[Math.max(0,m-1)*t+V]);st(Rt,E,t,r,1);for(let m=0;m<r;m++)for(let V=0;V<t;V++){let R=m*t+V,Qe=(m+.5)/r,He=P[R],z=H[R]*_,Ve=J[R],Ne=K[R]+ie[R],X=me(175,200,He)*(1-me(250,275,He))*me(.08,.25,z),ge=(1-me(45,65,He)+me(290,330,He))*me(.2,.45,z)*me(.3,.55,Ve),we=(1-me(.15,.35,z))*me(.45,.7,Ve)*W,Se=(1-me(.08,.2,Ve))*W,ke=W>.3?1-me(Te,Te+.1,Qe):1-me(.4,.8,Qe),je=1-me(.02,.06,Ne),lt=1-me(.03,.09,Ne);ht[R]=Math.max(X*je,.7*Se*(1-me(.008,.025,Ne)),ge*lt*.9)*ke,zt[R]=Math.max(ht[R],we*je*ke),Je[R]=m===0?ht[R]:0,We[R]=me(150,172,He)*(1-me(232,250,He))*me(.25,.45,z),it[R]=me(1.3,2.2,(Me[R]+.004)/(Le[R]+.004))*me(.35,.55,a[R])*(1-me(.1,.18,H[R]*_))*me(.025,.07,Ne)*me(.025,.045,Rt[R]);let et=1-me(.18,.4,z),ct=me(.55,.8,Ve)*me(.05,.12,Ne);Mt[R]=Math.max(We[R],.85*et,.8*ct)}Eo(Je,ht,t,r,.995,1),Eo(Je,zt,t,r,.8,1);let Ct=0;for(let m=0;m<s;m++)Ct+=Je[m];let yn=Ct>.04*s&&W>.3;if(yn)for(let m=0;m<r;m++)for(let V=0;V<t;V++)We[m*t+V]*=me(Te,Te+.05,(m+.5)/r);if(yn){let m=o.take(),V=o.take(),R=o.take();for(let X=0;X<s;X++)m[X]=.299*Ie[X]+.587*qe[X]+.114*_e[X];for(let X=0;X<r;X++)for(let ge=0;ge<t;ge++)V[X*t+ge]=a[Math.min(r-1,X+1)*t+ge]-a[Math.max(0,X-1)*t+ge];let Qe=new Uint8Array(s);for(let X=1;X<r-1;X++)for(let ge=0;ge<t;ge++){let we=Math.abs(V[X*t+ge]),Se=we>.03;for(let ke=-3;ke<=3&&Se;ke++)ke&&X+ke>=0&&X+ke<r&&Math.abs(V[(X+ke)*t+ge])>we&&(Se=!1);Qe[X*t+ge]=Se?1:0}let He=(X,ge,we,Se=!0)=>{let ke=Ie[ge]+qe[ge]+_e[ge]+.05,je=Ie[we]+qe[we]+_e[we]+.05,lt=Math.abs(Ie[ge]/ke-Ie[we]/je)+Math.abs(qe[ge]/ke-qe[we]/je)+Math.abs(_e[ge]/ke-_e[we]/je),et=Math.min(Math.abs(P[ge]-P[we]),360-Math.abs(P[ge]-P[we])),ct=Math.max(1-me(.1,.25,lt),(1-me(15,35,et))*me(.15,.3,Math.min(H[ge],H[we]))),gt=Math.max(me(2,3,(Le[ge]+.004)/(Me[ge]+.004))*me(.015,.04,K[ge]+ie[ge])*me(.4,.55,K[ge]/(K[ge]+ie[ge]+1e-4)),1-me(.12,.25,m[ge]));return ct*(Se?gt:1)*(1-me(.82*m[we]+.02,1.02*m[we]+.05,m[ge]))},z=0,Ve=0;for(let X=Math.max(3,Math.round(r*Math.max(.25,Te)));X<Math.round(.88*r);X++){let ge=0;for(let Se=0;Se<t;Se++)(Qe[(X-1)*t+Se]||Qe[X*t+Se]||Qe[(X+1)*t+Se])&&ge++;if(ge<.5*t)continue;let we=0;for(let Se=X+1;Se<Math.min(r,2*X);Se++)for(let ke=0;ke<t;ke++)we+=He(X,Se*t+ke,(2*X-Se)*t+ke);we>Ve&&(Ve=we,z=X)}let Ne=me(.05,.1,Ve/s);if(Ne>0)for(let X=z+1;X<Math.min(r,2*z);X++)for(let ge=0;ge<t;ge++){let we=X*t+ge;kt[we]=He(z,we,(2*z-X)*t+ge)*Ne,Ht[we]=He(z,we,(2*z-X)*t+ge,!1)*Ne,R[we]=kt[we]}st(R,E,t,r,1);for(let X=0;X<s;X++)kt[X]=Math.max(kt[X],R[X]),We[X]=Math.max(We[X],kt[X])}let Hn=v(We,y);for(let m=0;m<s;m++)We[m]*=me(.15,.35,Hn[m]);let ia=v(We,d);for(let m=0;m<s;m++){We[m]*=1-.8*ht[m];let V=Math.min(Math.abs(P[m]-200),360-Math.abs(P[m]-200));Tt[m]=me(.28,.45,H[m]*_)*me(55,80,V)*(1-me(.3,.6,Ht[m]))}let An=v(Tt,d);for(let m=0;m<s;m++)Tt[m]=Math.max(Tt[m]*(1-(1-me(.15,.3,An[m]))*me(.55,.7,J[m])*me(.5,.65,H[m])),1-w[m]),Mt[m]=Math.min(Math.max(Mt[m],.9*Ht[m]),Math.max(We[m],me(.25,.6,ia[m])))*(1-Je[m])*(1-Tt[m]);Eo(We,Mt,t,r,.97);let xe=o.take(it),rt=Math.max(2,Math.round(.12*r));for(let m=0;m<t;m++){let V=0;for(let R=-rt;R<=rt;R++)V+=it[Math.max(0,Math.min(r-1,R))*t+m];for(let R=0;R<r;R++)xe[R*t+m]=V/(2*rt+1),V+=it[Math.min(r-1,R+rt+1)*t+m]-it[Math.max(0,R-rt)*t+m]}st(xe,E,t,r,1);for(let m=0;m<s;m++)it[m]=me(.2,.45,xe[m])*me(.2,.5,it[m]+.5*xe[m])*(1-Je[m]);Ao(Je,f,t,r,Math.max(2,Math.round(.04*u)),.002,o),Ao(We,f,t,r,Math.max(2,Math.round(.04*u)),.002,o),Ao(it,f,t,r,Math.max(2,Math.round(.03*u)),.002,o),st(Tt,E,t,r,1);for(let m=0;m<s;m++)Je[m]=me(.3,.7,Je[m])*w[m],it[m]=me(.3,.7,it[m])*w[m]*(1-Je[m]),We[m]=me(.3,.7,We[m])*(1-Je[m])*(1-it[m])*(1-me(.15,.4,Tt[m]));fr(Je,E,t,r,2),fr(We,E,t,r,2),fr(it,E,t,r,1),st(Je,E,t,r,1),st(We,E,t,r,1),st(it,E,t,r,1);let tt=1/Math.max(.02,Xt($,.97)),Ce=1/Math.max(.01,Xt(M,.9)),Ue=Xt(ee,.97),Ke=Xt(ee,.1),dt=me(.06,.25,Ue-Ke),$e=o.take();for(let m=0;m<r;m++)for(let V=0;V<t;V++){let R=m*t+V,Qe=(V+.5)/t,He=(m+.5)/r,z=Math.max(Je[R],We[R]),Ve=K[R]+ie[R]+Pe[R],Ne=.6*Pt(((K[R]+.6*ie[R])/(Ve+.004)-.25)/.55)+.4*Pt((K[R]+ie[R])/G),X=me(.04,.35,Ve/G)*(1-z),ge=.55*Pt((ee[R]-Ke)/Math.max(.05,Ue-Ke))+.25*(1-Pt(M[R]*Ce))+.2*Pt(2*(O[R]-D[R])+.3)*_,we=dt*me(.12,.35,j[R])*(.4+.6*W),Se=W*(He<Te?.45:.45+.55*me(0,1,(He-Te)/Math.max(.15,1-Te)))+(1-W)*(.5+.4*(He-.5)),ke=K[R]/(K[R]+ie[R]+1e-4),je=me(.2,.7,(K[R]+ie[R])/G)*(.35+.65*W)*(1-z),lt=1-Pt(1.5*Math.hypot(1.2*(Qe-.5),He-.52)),et=Pt($[R]*tt)*(.55+.45*lt),ct=.3*X,gt=.25*we,vt=.12+.45*W,mt=.12*je,Qt=.35*(1-.4*W)*(1-z);$e[R]=(ct*Ne+gt*(1-ge)+vt*Se+mt*Pt(1.6-1.6*ke)+Qt*et+.04)/(ct+gt+vt+mt+Qt+.08)*(1-.85*Je[R])*(1-.45*We[R]*(1-W))}let Dt=Fs(e,t,r);if(Dt.key!=="none")for(let m=0;m<s;m++)$e[m]=.7*Dt.subject[m]+.3*$e[m];return st($e,E,t,r,Math.max(1,Math.round(.03*u))),(function(m,V,R,Qe,He,z,Ve,Ne,X){let ge=He*z,we=X.take(),Se=ne=>(Fn(ne,we,He,z,Ve),ne),ke=(ne,xt)=>{let Ut=X.take();for(let St=0;St<ge;St++)Ut[St]=ne[St]*xt[St];return Se(Ut)},je=Se(X.take(V)),lt=Se(X.take(R)),et=Se(X.take(Qe)),ct=Se(X.take(m)),gt=ke(V,V),vt=ke(V,R),mt=ke(V,Qe),Qt=ke(R,R),sa=ke(R,Qe),ln=ke(Qe,Qe),Ir=ke(V,m),Na=ke(R,m),Ga=ke(Qe,m),Kt=X.take(),cn=X.take(),Ze=X.take(),Vt=X.take();for(let ne=0;ne<ge;ne++){let xt=Ir[ne]-je[ne]*ct[ne],Ut=Na[ne]-lt[ne]*ct[ne],St=Ga[ne]-et[ne]*ct[ne],Xe=gt[ne]-je[ne]*je[ne]+Ne,wt=vt[ne]-je[ne]*lt[ne],Lt=mt[ne]-je[ne]*et[ne],Ft=Qt[ne]-lt[ne]*lt[ne]+Ne,Ot=sa[ne]-lt[ne]*et[ne],Nt=ln[ne]-et[ne]*et[ne]+Ne,Qn=Ft*Nt-Ot*Ot,Un=Lt*Ot-wt*Nt,un=wt*Ot-Lt*Ft,ja=Xe*Nt-Lt*Lt,la=wt*Lt-Xe*Ot,Xa=Xe*Ft-wt*wt,ca=Xe*Qn+wt*Un+Lt*un,ua=Math.abs(ca)>1e-12?1/ca:0;Kt[ne]=(Qn*xt+Un*Ut+un*St)*ua,cn[ne]=(Un*xt+ja*Ut+la*St)*ua,Ze[ne]=(un*xt+la*Ut+Xa*St)*ua,Vt[ne]=ct[ne]-Kt[ne]*je[ne]-cn[ne]*lt[ne]-Ze[ne]*et[ne]}Se(Kt),Se(cn),Se(Ze),Se(Vt);for(let ne=0;ne<ge;ne++)m[ne]=Kt[ne]*V[ne]+cn[ne]*R[ne]+Ze[ne]*Qe[ne]+Vt[ne]})($e,D,U,O,t,r,Math.max(2,Math.round(.07*u)),.004,o),{depth:$e,water:We,sky:Je,falls:it}}function hr(e,n,t,r,o,s,u){if(n===s&&t===u)return e[o*s+r];let i=Math.max(0,Math.min(n-1,(r+.5)*n/s-.5)),c=Math.max(0,Math.min(t-1,(o+.5)*t/u-.5)),h=Math.min(n-2,Math.floor(i)),f=Math.min(t-2,Math.floor(c)),w=i-h,E=c-f;if(h<0||f<0)return e[Math.round(c)*n+Math.round(i)];let v=f*n+h,d=v+n;return(e[v]*(1-w)+e[v+1]*w)*(1-E)+(e[d]*(1-w)+e[d+1]*w)*E}var Kn=(e,n,t)=>{let r=Math.max(0,Math.min(1,(t-e)/(n-e)));return r*r*(3-2*r)},Zl=class{constructor(e,n){this.base=40,this.mass=0,this.calm=0,this.drift=[0,0],this.fade=3,this.age=0,this.peak=0,this.front=0,this.live=!1,this.bins=new Uint32Array(64),this.spare=new Float32Array(0),this.cols=Math.max(3,0|e),this.rows=Math.max(3,0|n);let t=this.cols*this.rows;this.h=new Float32Array(t),this.p=new Float32Array(t),this.speed=new Float32Array(t).fill(1),this.damp=new Float32Array(t).fill(1),this.wall=new Float32Array(t),this.trace=new Float32Array(t)}clear(){this.h.fill(0),this.p.fill(0),this.trace.fill(0),this.live=!1,this.peak=0}drop(e,n,t=1,r=3){let{cols:o,rows:s,h:u,p:i}=this,c=Math.max(1,r),h=Math.ceil(3*c);for(let f=Math.max(1,Math.floor(n-h));f<Math.min(s-1,Math.ceil(n+h));f++)for(let w=Math.max(1,Math.floor(e-h));w<Math.min(o-1,Math.ceil(e+h));w++){let E=w-e,v=f-n,d=(E*E+v*v)/(c*c),y=t*(1-d)*Math.exp(-d),C=f*o+w;u[C]+=y,i[C]+=y}this.age=0,this.live=!0,this.peak=Math.max(this.peak,t),this.front=Math.max(this.front,t)}step(e,n=1){if(!(this.live&&e>0))return this.live;e=Math.min(.05,e),this.age+=e;let{cols:t,rows:r,speed:o,damp:s,wall:u,trace:i}=this,c=Math.max(0,this.base*n),h=0;for(let D=0;D<o.length;D++)o[D]>h&&(h=o[D]);let f=Math.max(1,Math.min(8,Math.ceil(c*e*Math.sqrt(h)/.6))),w=this.calm,E=e/f,v=c*E*(c*E),d=this.mass*E*E,y=this.h,C=this.p;for(let D=0;D<f;D++){for(let O=1;O<r-1;O++)for(let P=1,H=O*t+1;P<t-1;P++,H++){let J=y[H],ae=y[H-1]+y[H+1]+y[H-t]+y[H+t]-4*J,_=i[H],de=_>.02?Math.max(0,1-Math.abs(J)/_):0,pe=w*de*de*E,Te=1-Math.min(.5,s[H]*E+pe);C[H]=(J+(J-C[H])*Te+v*o[H]*ae-d*J)*(1-u[H])*(1-Math.min(.5,.5*pe))}let U=y;y=C,C=U}this.h=y,this.p=C;let a=this.drift[0]*e,j=this.drift[1]*e;(a||j)&&(this.carry(y,a,j),this.carry(C,a,j));for(let D=0;D<t;D++)y[D]=.5*y[t+D],y[(r-1)*t+D]=.5*y[(r-2)*t+D];for(let D=0;D<r;D++)y[D*t]=.5*y[D*t+1],y[D*t+t-1]=.5*y[D*t+t-2];let Re=Math.exp(-e*this.fade),K=0;for(let D=0;D<y.length;D++){let U=Math.abs(y[D]);U>K&&(K=U);let O=i[D]*Re;i[D]=U>=O?U:O<1e-4?0:O}this.peak=K;let ie=this.bins.fill(0),Pe=.05*K,Me=0;for(let D=0;D<y.length;D++)y[D]>Pe&&(ie[Math.min(63,y[D]/K*64|0)]++,Me++);let Le=0,G=63;for(;G>0&&(Le+=ie[G],!(Le>=.08*Me));G--);return this.front=Math.max(.15*K,(G+1)/64*K),!(K<.004)||(this.clear(),!1)}carry(e,n,t){let{cols:r,rows:o}=this;this.spare.length!==e.length&&(this.spare=new Float32Array(e.length));let s=this.spare;for(let u=0,i=0;u<o;u++){let c=Math.min(o-1.001,Math.max(0,u-t)),h=0|c,f=c-h;for(let w=0;w<r;w++,i++){let E=Math.min(r-1.001,Math.max(0,w-n)),v=0|E,d=E-v,y=h*r+v;s[i]=(e[y]*(1-d)+e[y+1]*d)*(1-f)+(e[y+r]*(1-d)+e[y+r+1]*d)*f}}e.set(s)}slope(e,n){let{h:t,cols:r}=this,o=t.length;return n[0]=.5*(t[Math.min(o-1,e+1)]-t[Math.max(0,e-1)]),n[1]=.5*(t[Math.min(o-1,e+r)]-t[Math.max(0,e-r)]),n}};function is(e,n,t,r){let o=new Float32Array(e.length);for(let s=0;s<2;s++){let u=s?o:e,i=s?e:o;for(let c=0;c<t;c++)for(let h=0;h<n;h++){let f=0,w=0;for(let E=-r;E<=r;E++){let v=s?h:h+E,d=s?c+E:c;v<0||d<0||v>=n||d>=t||(f+=u[d*n+v],w++)}i[c*n+h]=f/w}}}var dr,_l=["none","flow","orb","drift","swell","caustics","contour","aurora","ripple","halo","interference","mesh","cascade","constellation","topographic","ribbon","zine"],Vn=["glyph","dot","pixel","mosaic","lego","voxel","disco","dither","hex","led","cmyk","stipple","engraving","crosshatch","woodblock","risograph","pointillism","inlay","tick","bayer","blue-noise"],wr=["plain","ascii","hybrid","grain","gradient","bayer","halftone","mercury","prism","foil","silk"],$l=[{value:"fluid",label:"Fluid",description:"An ink-in-water wake that bends the image and swirls the characters."},{value:"lantern",label:"Lantern",description:"A soft light follows the pointer and lifts the characters it passes, without distortion."},{value:"trail",label:"Trail",description:"The Asciify Trail: in the wake, sparse characters fill in and dense ones open up, then settle. No distortion."},{value:"loupe",label:"Loupe",description:"A glass loupe glides after the pointer and magnifies the characters it covers."},{value:"reveal",label:"Reveal",description:"Under a soft spotlight the characters take the source image's own colours. Best over a photo or video in one ink."},{value:"liquid-glass",label:"Liquid glass",description:"A glass lens rides the pointer and stretches with its speed: it magnifies what it covers, splits light at the rim and catches a highlight."},{value:"gold-burnish",label:"Gold burnish",description:"A warm light under the pointer rakes across the picture's relief: high points catch a brushed-gold highlight, low points fall into shadow."},{value:"studio-light",label:"Studio light",description:"The pointer is a softbox over the surface: forms turn toward it and fall away into shadow, with a clean highlight on near edges."},{value:"silk-fold",label:"Silk fold",description:"The picture folds like silk along the pointer's path, its creases catching a pearl sheen, and smooths out when the hand stops."},{value:"gravity",label:"Gravity",description:"A gravity well under the pointer: the picture bends round a dark core with a bright rim."},{value:"ripple",label:"Ripple",description:"Rings travel out from the pointer and fade, lifting the characters as they pass."},{value:"scatter",label:"Scatter",description:"Characters near the pointer shuffle to other glyphs and settle back as it moves on."},{value:"none",label:"Off",description:"The field stays still under the pointer."}],ec=[{value:"surface",label:"Surface",description:"A wave travels over the picture, fast over smooth areas and slow on detail, wrapping round the subject. Photos and video."},{value:"depth",label:"Depth",description:"A shockwave rolls across the picture's 3D depth, wrapping over the subject before it crosses depth edges. Photos and video."},{value:"ring",label:"Ring",description:"A plain ring spreads from the press."},{value:"liquid-glass",label:"Liquid glass",description:"A glass ripple runs out from the press, bending the picture under it and catching light on its crest."},{value:"gold-bloom",label:"Gold bloom",description:"Warm gold light blooms from the press and flows outward over the surface's depth."},{value:"ink-drop",label:"Ink drop",description:"A drop of ultramarine ink lands where you press, feathers out along the grain and slowly lifts away."},{value:"silk-sweep",label:"Silk sweep",description:"A band of pearl light sweeps out over the surface's depth, combed into fine silk threads."},{value:"glyph-decode",label:"Glyph decode",description:"A ring of characters scrambles outward and decodes back into the picture behind its front."},{value:"none",label:"Off",description:"Presses leave the field alone."}],tc={radius:.13,strength:.5,trail:.45,follow:12},nc={bloom:0,bloomRadius:2,scanlines:0,grain:0,chroma:0,curvature:0,vignette:0,glitch:0,dust:0,tint:"",tintAmount:0,tintBlend:"color"},ac={strength:.55,radius:.45},nn={radius:.075,force:1,dissipation:1.6,refraction:.03,glow:.55,resolution:128,curl:24},rc={charset:" .,:-=+*#%@",cellSize:12,cellAspect:1,cellFit:"pixel",font:'ui-monospace, "SF Mono", Menlo, Consolas, monospace',fontWeight:500,glyphScale:.8,mark:"glyph",surface:"plain",dotScale:.9,markAngle:-35,accents:0,shuffle:0,sample:"area",linePitch:.5,lineWeight:1,sparkle:0,textRepeat:"flow",glyphOrder:"tone",color:"ink",ink:"#f3ba32",highlight:"auto",background:"transparent",brightness:0,contrast:1,gamma:1,invert:!1,levels:"auto",blend:"auto",saturation:1.1,ramp:[],shade:.5,backdrop:0,fit:"cover",focus:{x:.5,y:.5},vignette:0,drift:0,scene:"flow",scale:1,clear:!1,speed:1,hover:"fluid",fluid:nn,lantern:tc,trail:ac,post:nc,scope:"all",tap:"surface",depth:!1,maxPixelRatio:2,respectReducedMotion:!0},be=(e,n,t,r)=>typeof e=="number"&&Number.isFinite(e)?Math.min(t,Math.max(n,e)):r,br=(e,n)=>typeof e=="string"&&/^#([\da-f]{3}|[\da-f]{6})$/i.test(e.trim())?e.trim().toLowerCase():n,ss=/^[\u0020-\u007e\u00a0-\u02ff\u0370-\u0482\u048a-\u052f\u2010-\u20cf\u2100-\u2bff]*$/;function xn(e){return No(e).slice()}var ya=new Map;function No(e){let n=ya.get(e);if(n)return n;let t=(function(r){if(!ss.test(r)&&dr===void 0){let s=Intl.Segmenter;dr=s?new s(void 0,{granularity:"grapheme"}):null}return(dr&&!ss.test(r)?Array.from(dr.segment(r),s=>s.segment):Array.from(r)).filter(s=>s!==`
`&&s!=="\r"&&s!=="	").slice(0,256)})(e);return ya.size>=32&&ya.delete(ya.keys().next().value),ya.set(e,t),t}function oc(e){let n=xn(e).filter(t=>t.trim());return n.length>0&&2*n.filter(Ls).length>n.length}var ic=(e,n,t)=>{let r=Vn.includes(e)?e:n;return(r==="glyph"||r==="inlay")&&oc(t)},sc=(e,n)=>{if(!Array.isArray(e))return n;let t=e.map(r=>br(r,"")).filter(Boolean).slice(0,6);return t.length>=2?t:[]};function La(e={},n=rc){let t=typeof e.charset=="string"&&xn(e.charset).length>=2?e.charset:n.charset,r=n.fluid||nn,o=e.fluid===void 0?n.fluid:e.fluid,s=o!==!1&&(()=>{let w=o!==!0&&o?{...r,...o}:r;return{radius:be(w.radius,.005,.5,nn.radius),force:be(w.force,0,8,nn.force),dissipation:be(w.dissipation,.05,20,nn.dissipation),refraction:be(w.refraction,0,.5,nn.refraction),glow:be(w.glow,0,2,nn.glow),resolution:Math.round(be(w.resolution,16,512,nn.resolution)),curl:be(w.curl,0,80,nn.curl)}})(),u=_l.includes(e.scene)?e.scene:n.scene,i=!!e.clear&&typeof e.clear=="object"&&("element"in e.clear||"nodeType"in e.clear||"rects"in e.clear),c=e.clear===void 0||i?n.clear:e.clear,h=!!c&&{x:be(c.x,-.5,1.5,.25),y:be(c.y,-.5,1.5,.3),width:be(c.width,0,2,.5),height:be(c.height,0,2,.4),feather:be(c.feather,.005,1,.12),shape:c.shape==="rect"?"rect":"ellipse",pointer:be(c.pointer,0,1,0)};return{charset:t,cellSize:be(e.cellSize,1,96,n.cellSize),cellAspect:ic(e.mark,n.mark,t)?Math.max(1,be(e.cellAspect,.3,2,n.cellAspect)):be(e.cellAspect,.3,2,n.cellAspect),cellFit:e.cellFit==="fill"||e.cellFit==="pixel"?e.cellFit:n.cellFit,font:typeof e.font=="string"&&e.font.trim()?e.font:n.font,fontWeight:Math.round(be(e.fontWeight,100,900,n.fontWeight)),glyphScale:be(e.glyphScale,.3,1.6,n.glyphScale),mark:Vn.includes(e.mark)?e.mark:n.mark,surface:wr.includes(e.surface)?e.surface:n.surface,dotScale:be(e.dotScale,.1,1.4,n.dotScale),markAngle:be(e.markAngle,-360,360,n.markAngle),accents:be(e.accents,0,.3,n.accents),shuffle:be(e.shuffle,0,4,n.shuffle),sample:e.sample==="point"||e.sample==="area"||e.sample==="shape"?e.sample:n.sample,linePitch:be(e.linePitch,.2,4,n.linePitch),lineWeight:be(e.lineWeight,.2,3,n.lineWeight),sparkle:be(e.sparkle,0,.05,n.sparkle),textRepeat:e.textRepeat==="row"||e.textRepeat==="flow"?e.textRepeat:n.textRepeat,glyphOrder:e.glyphOrder==="text"||e.glyphOrder==="tone"||e.glyphOrder==="scatter"?e.glyphOrder:n.glyphOrder,color:e.color==="source"||e.color==="ink"?e.color:n.color,ink:br(e.ink,n.ink),highlight:e.highlight==="auto"?"auto":br(e.highlight,n.highlight),ramp:sc(e.ramp,n.ramp),background:e.background==="transparent"?"transparent":br(e.background,n.background),brightness:be(e.brightness,-1,1,n.brightness),contrast:be(e.contrast,0,4,n.contrast),gamma:be(e.gamma,.2,5,n.gamma),invert:typeof e.invert=="boolean"?e.invert:n.invert,levels:e.levels==="none"||e.levels==="auto"?e.levels:n.levels,blend:e.blend==="auto"||e.blend==="coarse"||e.blend==="on"||e.blend==="off"?e.blend:n.blend,saturation:be(e.saturation,0,3,n.saturation),shade:be(e.shade,0,1,n.shade),backdrop:be(e.backdrop,0,1,n.backdrop),fit:e.fit==="contain"||e.fit==="cover"?e.fit:n.fit,focus:{x:be(e.focus?.x,0,1,n.focus.x),y:be(e.focus?.y,0,1,n.focus.y)},vignette:be(e.vignette,0,1,n.vignette),drift:be(e.drift,0,2,n.drift),scene:u,scale:be(e.scale,.2,6,n.scale),clear:h,speed:be(e.speed,0,5,n.speed),hover:$l.some(w=>w.value===e.hover)?e.hover:n.hover,fluid:s,lantern:{radius:be(e.lantern?.radius,.02,.6,n.lantern.radius),strength:be(e.lantern?.strength,0,1.5,n.lantern.strength),trail:be(e.lantern?.trail,0,3,n.lantern.trail),follow:be(e.lantern?.follow,1,60,n.lantern.follow)},trail:{strength:be(e.trail?.strength,0,1,n.trail.strength),radius:be(e.trail?.radius,.1,1,n.trail.radius)},post:{bloom:be(e.post?.bloom,0,2,n.post.bloom),bloomRadius:be(e.post?.bloomRadius,.5,8,n.post.bloomRadius),scanlines:be(e.post?.scanlines,0,1,n.post.scanlines),grain:be(e.post?.grain,0,1,n.post.grain),chroma:be(e.post?.chroma,0,1,n.post.chroma),curvature:be(e.post?.curvature,0,1,n.post.curvature),vignette:be(e.post?.vignette,0,1,n.post.vignette),glitch:be(e.post?.glitch,0,1,n.post.glitch),dust:be(e.post?.dust,0,1,n.post.dust),tint:typeof e.post?.tint=="string"?e.post.tint.trim():n.post.tint,tintAmount:be(e.post?.tintAmount,0,1,n.post.tintAmount),tintBlend:e.post?.tintBlend==="multiply"||e.post?.tintBlend==="screen"||e.post?.tintBlend==="overlay"||e.post?.tintBlend==="color"?e.post.tintBlend:n.post.tintBlend},scope:e.scope===void 0?n.scope:(f=e.scope,f==="subject"||f==="outside"?f:"all"),tap:ec.some(w=>w.value===e.tap)?e.tap:n.tap,depth:typeof e.depth=="boolean"?e.depth:n.depth,maxPixelRatio:be(e.maxPixelRatio,.5,4,n.maxPixelRatio),respectReducedMotion:typeof e.respectReducedMotion=="boolean"?e.respectReducedMotion:n.respectReducedMotion};var f}function ls(e,n,t,r,o,s={x:.5,y:.5}){if(!(e>0&&n>0&&t>0&&r>0))return{scale:[1,1],offset:[0,0]};let u=e/n,i=t/r,c=i>u,h=o==="cover"?c?[u/i,1]:[1,i/u]:c?[1,i/u]:[u/i,1];return{scale:h,offset:o==="cover"?[(1-h[0])*s.x,(1-h[1])*s.y]:[.5*(1-h[0]),.5*(1-h[1])]}}function Er(e,n,t,r){let o=Math.max(2,Math.round(e*t)),s=Math.max(2,Math.round(o*n)),u=Math.min(16,Math.max(1,r)),i=Math.ceil(r/u);return{width:s,height:o,columns:u,rows:i,atlasWidth:u*s,atlasHeight:i*o}}function Aa(e){let n=e.replace("#",""),t=n.length===3?n.split("").map(o=>o+o).join(""):n,r=Number.parseInt(t,16);return Number.isFinite(r)&&t.length===6?[(r>>16&255)/255,(r>>8&255)/255,(255&r)/255]:[0,0,0]}function cs(e){let n=new Uint32Array(256),t=0;for(let u=0;u+3<e.length;u+=4)e[u+3]<8||(n[Math.round(.2126*e[u]+.7152*e[u+1]+.0722*e[u+2])]++,t++);if(!t)return[0,1];let r=u=>{let i=0;for(let c=0;c<256;c++)if(i+=n[c],i>=t*u)return c/255;return 1},o=r(.02),s=r(.98);return s-o<.08?[0,1]:[o,s]}var Ea=e=>e.hover!=="fluid"||e.fluid?e.hover:"none";function lc(e,n,t=24,r=.12,o="ellipse"){return e.width>0&&e.height>0&&{x:(n.left-t-e.left)/e.width,y:(n.top-t-e.top)/e.height,width:(n.width+2*t)/e.width,height:(n.height+2*t)/e.height,feather:r,shape:o}}var Sn,us=!1,cc=/\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i,fs=/swiftshader|llvmpipe|softpipe|software|basic render/i;function uc(){if(Sn)return Sn;if(typeof document>"u"||globalThis.WebGL2RenderingContext===void 0)return Sn="none";try{let e=Oo();if(e)return Sn=fs.test(e.renderer)?"software":"gpu";let n=document.createElement("canvas").getContext("webgl2");if(!n)return Sn="none";let t=n.getExtension("WEBGL_debug_renderer_info"),r=String(n.getParameter(t?t.UNMASKED_RENDERER_WEBGL:n.RENDERER)??"");return n.getExtension("WEBGL_lose_context")?.loseContext(),Sn=fs.test(r)?"software":"gpu"}catch{return Sn="none"}}var hs=new WeakMap;function wn(e,n){let t=hs.get(e);t&&t.length===n.length||hs.set(e,t=new Float64Array(n.length).fill(NaN));let r=!1;for(let o=0;o<n.length;o++)t[o]!==n[o]&&(r=!0,t[o]=n[o]);return r}var fc=[new Float64Array(1),new Float64Array(2),new Float64Array(3),new Float64Array(4)],Ia=(e,n,t,r)=>{let o=r!==void 0?4:t!==void 0?3:n!==void 0?2:1,s=fc[o-1];return s[0]=e,o>1&&(s[1]=n),o>2&&(s[2]=t),o>3&&(s[3]=r),s},ve=(e,n,t)=>{n&&wn(n,Ia(t))&&e.uniform1f(n,t)},ot=(e,n,t)=>{n&&wn(n,Ia(t))&&e.uniform1i(n,t)},At=(e,n,t,r)=>{n&&wn(n,Ia(t,r))&&e.uniform2f(n,t,r)},Et=(e,n,t,r,o,s)=>{n&&wn(n,Ia(t,r,o,s))&&e.uniform4f(n,t,r,o,s)},Ma=(e,n,t)=>{n&&wn(n,t)&&e.uniform3fv(n,t)},Ta=(e,n,t)=>{n&&wn(n,t)&&e.uniform4fv(n,t)},Mo=0,pr={alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!0,powerPreference:"high-performance"},Go=(e,n)=>`${e.fontWeight} ${Math.max(1,n.height*e.glyphScale)}px ${e.font}`,Is=(e,n)=>`${No(e.charset).join("")}\0${Go(e,n)}\0${n.width}x${n.height}x${n.columns}`;function zs(e,n,t,r){let o=Math.min(globalThis.devicePixelRatio||1,e.maxPixelRatio,Math.sqrt(8294400/Math.max(1,n*t)));return r<1&&o>1?Math.max(1,o*r):o}var Ca={atlas:(e,n,t)=>Br(e,n,t),shapes:e=>Hs(e),blueNoise:()=>null};function Br(e,n,t){let r=xn(e.charset),o=document.createElement("canvas");o.width=n.atlasWidth,o.height=n.atlasHeight;let s=o.getContext("2d");s.fillStyle="#fff",s.textAlign="center",s.textBaseline="alphabetic";let u=Go(e,n),i=Math.max(1,n.height*e.glyphScale),c=`${e.fontWeight} ${i}px "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", YuGothic, "Noto Sans JP", "Noto Sans CJK JP", Meiryo, sans-serif, ${e.font}`;s.font=u;let h=s.measureText("M"),f=h.actualBoundingBoxAscent||n.height*e.glyphScale*.7,w=h.actualBoundingBoxDescent||0,E=(n.height+f-w)/2;r.forEach((y,C)=>{let a=C%n.columns*n.width+n.width/2,j=Math.floor(C/n.columns)*n.height+E,Re=Ls(y);if(s.save(),s.beginPath(),s.rect(a-n.width/2,j-E,n.width,n.height),s.clip(),Re){s.font=c;let K=s.measureText(y),ie=Math.max(K.width,(K.actualBoundingBoxLeft||0)+(K.actualBoundingBoxRight||0)),Pe=(K.actualBoundingBoxAscent||.88*i)+(K.actualBoundingBoxDescent||.12*i),Me=Math.min(1,.94*n.width/Math.max(1,ie),.94*n.height/Math.max(1,Pe));s.translate(a,Math.floor(C/n.columns)*n.height+n.height/2),s.scale(Me,Me),s.translate(((K.actualBoundingBoxLeft||0)-(K.actualBoundingBoxRight||0))/2,((K.actualBoundingBoxAscent||.88*i)-(K.actualBoundingBoxDescent||.12*i))/2),s.fillText(y,0,0),s.font=u}else{let K=s.measureText(y).width;s.translate(a,j),K>.96*n.width&&s.scale(.96*n.width/K,1),s.fillText(y,0,0)}s.restore()});let v=!0,d=document.fonts;try{v=!d?.check||d.check(u,r.join(""))}catch{}return t&&queueMicrotask(()=>{o.width=o.height=1}),{image:o,final:v}}function Hs(e){let n=xn(e.charset),t=new Uint8Array(16*n.length),r=Er(60,e.cellAspect,1,n.length);try{let{image:o}=Br(e,r,!1),s=o,u=s.width,i=s.getContext("2d",{willReadFrequently:!0}).getImageData(0,0,s.width,s.height).data;s.width=s.height=1,n.forEach((c,h)=>{let f=h%r.columns*r.width,w=Math.floor(h/r.columns)*r.height,E=new Float64Array(15),v=new Float64Array(15),d=0;for(let C=0;C<r.height;C++)for(let a=0;a<r.width;a++){let j=i[4*((w+C)*u+f+a)+3]/255,Re=3*Math.min(4,Math.floor(5*C/r.height))+Math.min(2,Math.floor(3*a/r.width));E[Re]+=j,v[Re]++,d+=j}let y=0;for(let C=0;C<15;C++){let a=E[C]/Math.max(1,v[C]);a>y&&(y=a),t[16*h+C]=Math.round(255*a)}t[16*h+15]=Math.round(255*Math.max(y,d/(r.width*r.height)))})}catch{}return t}var ds=()=>{};function Qs(e,n={}){if(typeof document>"u"||e.ownerDocument!==document)return!1;let t=e.clientWidth,r=e.clientHeight;if(!t||!r)return!1;let o=Oo();if(!o||o.lost)return!1;let{clear:s,source:u,interactionTarget:i,onError:c,label:h,...f}=n,w=La(f),E=Er(w.cellSize,w.cellAspect,zs(w,t,r,o.scale),xn(w.charset).length),v=Is(w,E);if(o.hasAtlas(v))return!1;try{o.releaseAtlas(o.atlas(v,()=>Br(w,E,!0),ds),ds)}catch{return!1}return!0}function jo(e={}){let n=uc();return n==="gpu"||n==="software"&&!!e.allowSoftware}function Us(e,n={}){let t=l=>typeof HTMLElement<"u"&&l instanceof HTMLElement,r=l=>{let x=l.clear;return o(x)?{element:null,rest:{...l,clear:!1}}:t(x)?{element:{element:x},rest:{...l,clear:void 0}}:x&&typeof x=="object"&&t(x.element)?{element:x,rest:{...l,clear:void 0}}:{element:null,rest:l}},o=l=>!!l&&typeof l=="object"&&"rects"in l,s=r(n).element,u=o(n.clear)?n.clear:null,i=La(r(n).rest),c=n.onError,h=e.ownerDocument,f=!h||typeof document>"u"||h===document,w=n.context??"auto",E=!f||w==="own"||w==="auto"&&Mo<2&&(()=>{let l=e.clientWidth||0,x=e.clientHeight||0,g=Math.min(globalThis.devicePixelRatio||1,i.maxPixelRatio);return l*x*g*g})()>=921600?e.getContext("webgl2",pr):null,v=!E&&f?Oo():null,d=v?e.getContext("2d",{alpha:!0}):null,y=!(!v||!d),C=y?v.gl:E??e.getContext("webgl2",pr);if(!C)throw new Error("WebGL2 is not available for the glyph field.");let a=C;y||Mo++;let j=ks(a),Re=y?null:a.getContextAttributes(),K=!!Re&&Object.keys(pr).every(l=>Re[l]===pr[l]),ie=y?null:new Rs(a,()=>{Cn()&&Oe()}),Pe=()=>y?v.frames:ie;y&&(l=>{Ds.add(l)})(e),e.setAttribute("role","img"),e.setAttribute("aria-label",n.label??"ASCII artwork"),e.dataset.renderer="glyph-field";let Me=!1,Le=y?null:a.getExtension("KHR_parallel_shader_compile"),G,D,U=null,O=null,P=null,H=null,J=null,ae=[],_=[],de=null,pe=!1,Te=null,ze=null,W=[],ee=0,M=0,$=1,Ae=0,fe=Er(i.cellSize,i.cellAspect,1,2),Ee=2,Ie=0,qe=0,_e=0,te=null,Yt=!1,qt=null,Je=0,ht=0,zt=0,We=null,Mt=0,Tt=0,it=0,kt=!0,Ht=0,Rt=[0,1],Ct=-1/0,yn=-1/0,Hn=!1,ia=(()=>{let l=typeof navigator>"u"?void 0:navigator;return 1e3/(l&&(l.hardwareConcurrency>0&&l.hardwareConcurrency<=2||l.deviceMemory&&l.deviceMemory<=2||l.connection?.saveData)?30:60)-2})(),An=new Float32Array(16),xe=!1,rt=0,tt=0,Ce=!0,Ue=!1,Ke=!1,dt=!1,$e=!1,Dt=!0,m=n.effects??[],V=()=>{return[...ko(i.hover)?[El(i.hover)]:[],...gr(i.tap)?[(l=i.tap,xs(`tap-${l}`,yl[l]))]:[],...m].slice(0,4);var l},R=V(),Qe=!!n.live,He=[],z={target:null,at:[-1,-1],presence:0,data:new Float32Array(32),vel:[0,0],down:!1,pressed:0,taps:[],tapData:new Float32Array(16)};function Ve(l,x,g){if(!R.length||Ue||$e)return;let A=performance.now(),b=z.taps[z.taps.length-1];b&&A-b.born<60&&Math.abs(b.x-l)+Math.abs(b.y-x)<.02||(z.taps=[...z.taps,{x:l,y:x,born:A,strength:g}].slice(-4),Oe())}let Ne=null,X=null,ge=1/60,we=0,Se=0,ke=[],je=new Float32Array(16),lt=()=>{if(!s)return;let{element:l,padding:x=32,feather:g=.16,shape:A="rect",pointer:b=0}=s,k=lc(e.getBoundingClientRect(),l.getBoundingClientRect(),x,g,A),p=k&&b>0?{...k,pointer:Math.min(1,Math.max(0,b))}:k,T=i.clear;JSON.stringify(T)!==JSON.stringify(p)&&(i={...i,clear:p},Ce=!0)},et=null,ct=new Uint8Array(0),gt=0,vt=0,mt=!1,Qt=null,sa=new Float64Array(0),ln=!0,Ir=()=>{if(!u)return void(mt&&(mt=!1,Ce=!0));let l=u.rects,x=typeof l=="function"?l():l;if(x===Qt&&!ln)return;Qt=x;let g=e.getBoundingClientRect(),[A,b]=(function(T,B,Y=256){let N=Math.min(.16666666666666666,Y/Math.max(1,T,B));return[Math.max(2,Math.round(T*N)),Math.max(2,Math.round(B*N))]})(g.width,g.height),k=new Float64Array(4*x.length+6);k[0]=g.left,k[1]=g.top,k[2]=g.width,k[3]=g.height,k[4]=u.padding??8,k[5]=u.softness??28,x.forEach((T,B)=>{k[6+4*B]=T.left,k[7+4*B]=T.top,k[8+4*B]=T.width,k[9+4*B]=T.height});let p=!ln&&k.length===sa.length&&k.every((T,B)=>T===sa[B]);ln=!1,p&&mt||(sa=k,ct=(function(T,B,Y,N,F=8,Q=28,S=new Uint8Array(Y*N)){let se=Y*N;if(S.length!==se&&(S=new Uint8Array(se)),S.fill(0),!(B.width>0&&B.height>0&&T.length))return S;let le=Y/B.width,ue=N/B.height,re=Math.max(0,Math.round(Q/2.56*le)),I=F+.5*Q;for(let ce of T){if(!(ce.width>0&&ce.height>0))continue;let he=Math.max(0,Math.round((ce.left-I-B.left)*le)),Be=Math.min(Y,Math.round((ce.left+ce.width+I-B.left)*le)),ye=Math.max(0,Math.round((ce.top-I-B.top)*ue)),q=Math.min(N,Math.round((ce.top+ce.height+I-B.top)*ue));for(let Fe=ye;Fe<q;Fe++)S.fill(255,(N-1-Fe)*Y+he,(N-1-Fe)*Y+Math.max(he,Be))}if(!re)return S;let Z=new Float32Array(Math.max(Y,N)),L=new Float32Array(Math.max(Y,N)+1),oe=(ce,he,Be)=>{for(let ye=0;ye<3;ye++){for(let q=0;q<ce;q++)Z[q]=S[Be+q*he];L[0]=0;for(let q=0;q<ce;q++)L[q+1]=L[q]+Z[q];for(let q=0;q<ce;q++){let Fe=Math.max(0,q-re),Ye=Math.min(ce,q+re+1);S[Be+q*he]=Math.round((L[Ye]-L[Fe])/(Ye-Fe))}}};for(let ce=0;ce<N;ce++)oe(Y,1,ce*Y);for(let ce=0;ce<Y;ce++)oe(N,Y,ce);return S})(x,g,A,b,k[4],k[5],ct),Ke||(et??(et=It(a.LINEAR)),a.bindTexture(a.TEXTURE_2D,et),a.pixelStorei(a.UNPACK_ALIGNMENT,1),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),A!==gt||b!==vt?a.texImage2D(a.TEXTURE_2D,0,a.R8,A,b,0,a.RED,a.UNSIGNED_BYTE,ct):a.texSubImage2D(a.TEXTURE_2D,0,0,0,A,b,a.RED,a.UNSIGNED_BYTE,ct),a.pixelStorei(a.UNPACK_ALIGNMENT,4),gt=A,vt=b,mt=!0,Ce=!0))},Na=()=>{s&&lt(),Ce=!0,Oe()},Ga=!1,Kt=()=>{let l=(!!s||!!u&&typeof u.rects=="function")&&typeof window<"u"&&typeof window.addEventListener=="function";l!==Ga&&(Ga=l,l?window.addEventListener("scroll",Na,{passive:!0,capture:!0}):window.removeEventListener("scroll",Na,{capture:!0}))},cn=l=>l==="lantern"||l==="loupe"||l==="reveal",Ze={target:null,at:null,strength:0,trail:[]},Vt=new Float32Array(36),ne=null,xt=null,Ut=!1,St=()=>{if(!ee||!M)return null;let l=ee/M,x=Math.round(l>=1?128:128*l),g=Math.round(l>=1?128/l:128);return ne&&ne.width===x&&ne.height===g||(ne=new Xl(x,g),xt||(xt=It(a.LINEAR)),a.bindTexture(a.TEXTURE_2D,xt),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,x,g,0,a.RGBA,a.UNSIGNED_BYTE,ne.pixels),Ut=!0),ne},Xe=[],wt=null,Lt=new Uint8Array(0),Ft=!1,Ot=null,Nt=null,Qn=-1,Un=[-.5,-.8],un=[0,0],ja=()=>{let l=Xe[0];if(l&&te)try{if(Nt??(Nt=document.createElement("canvas").getContext("2d",{willReadFrequently:!0})),!Nt)return;let x=te instanceof HTMLVideoElement,g=x?l.cols>>1:l.cols,A=x?l.rows>>1:l.rows,b=Nt.canvas;b.width!==g||b.height!==A?(b.width=g,b.height=A):Nt.clearRect(0,0,g,A);let k=Je||1,p=ht||1;Nt.drawImage(te,bt.offset[0]*k,bt.offset[1]*p,bt.scale[0]*k,bt.scale[1]*p,0,0,g,A),Ot=(function(T,B,Y,N,F=T){let Q=B*Y,S=N?.length===Q*ba?N:new Float32Array(Q*ba);if(!Q)return S;let se=Math.min(B,Y),le=new Float32Array(Q),ue=new Float32Array(Q),re=new Float32Array(Q),I=new Float32Array(Q),Z=new Float32Array(Q),L=new Float32Array(Q);for(let De=0;De<Q;De++){let Ge=T[4*De+3]/255;le[De]=(.299*T[4*De]+.587*T[4*De+1]+.114*T[4*De+2])/255*Ge}ue.set(le),st(ue,L,B,Y,Math.max(1,Math.round(.012*se))),re.set(le),st(re,L,B,Y,Math.max(1,Math.round(.03*se)));for(let De=0;De<Q;De++){I[De]=Math.abs(le[De]-ue[De]);let Ge=Math.max(0,le[De]-.55)/.45;Z[De]=Ge*Ge}st(I,L,B,Y,Math.max(1,Math.round(.02*se)));let oe=1/Math.max(.02,Xt(I,.95));st(Z,L,B,Y,Math.max(1,Math.round(.05*se)));let ce=1/Math.max(.03,Xt(Z,.98)),he=Math.max(1,Math.ceil(Math.sqrt(Q/12e3))),Be=Math.max(1,Math.floor(B/he)),ye=Math.max(1,Math.floor(Y/he)),q=Be*ye,Fe=T,Ye=F;if(he>1){let De=new Uint8ClampedArray(4*q),Ge=F===T?De:new Uint8ClampedArray(4*q);for(let yt=0;yt<ye;yt++)for(let ft=0;ft<Be;ft++){let jt=[0,0,0,0,0,0,0];for(let Bt=yt*he;Bt<(yt+1)*he;Bt++)for(let mo=ft*he;mo<(ft+1)*he;mo++){let Ui=4*(Bt*B+mo);for(let tn=0;tn<4;tn++)jt[tn]+=T[Ui+tn];if(Ge!==De)for(let tn=0;tn<3;tn++)jt[4+tn]+=F[Ui+tn]}let Jt=4*(yt*Be+ft),Qi=he*he;for(let Bt=0;Bt<4;Bt++)De[Jt+Bt]=jt[Bt]/Qi;if(Ge!==De){for(let Bt=0;Bt<3;Bt++)Ge[Jt+Bt]=jt[4+Bt]/Qi;Ge[Jt+3]=De[Jt+3]}}Fe=De,Ye=Ge}ur?.n!==q&&(ur=new Wl(q)),ur.reset();let{depth:nt,water:at,sky:ut,falls:Gt}=Vl(Fe,Ye,Be,ye,ur),Dn=Xt(nt,.03),gn=Xt(nt,.97),po=Math.max(.05,gn-Dn),jn=0,Xn=0,en=0,rr=new Float32Array(Q);for(let De=0;De<Y;De++)for(let Ge=0;Ge<B;Ge++){let yt=De*B+Ge,ft=yt*ba,jt=Pt((hr(nt,Be,ye,Ge,De,B,Y)-Dn)/po);S[ft+1]=jt,S[ft+8]=Pt(hr(at,Be,ye,Ge,De,B,Y)),S[ft+9]=Pt(hr(ut,Be,ye,Ge,De,B,Y)),S[ft+10]=Pt(hr(Gt,Be,ye,Ge,De,B,Y));let Jt=jt*jt*jt*(.25+le[yt]);jn+=(Ge+.5)/B*Jt,Xn+=(De+.5)/Y*Jt,en+=Jt,rr[yt]=Math.hypot(re[De*B+Math.min(B-1,Ge+1)]-re[De*B+Math.max(0,Ge-1)],re[Math.min(Y-1,De+1)*B+Ge]-re[Math.max(0,De-1)*B+Ge])}jn=en>0?Math.max(.3,Math.min(.7,jn/en)):.5,Xn=en>0?Math.max(.3,Math.min(.7,Xn/en)):.5;let va=1/Math.max(.004,Xt(rr,.97));for(let De=0;De<Y;De++)for(let Ge=0;Ge<B;Ge++){let yt=De*B+Ge,ft=yt*ba,jt=(re[De*B+Math.min(B-1,Ge+1)]-re[De*B+Math.max(0,Ge-1)])*va,Jt=(re[Math.min(Y-1,De+1)*B+Ge]-re[Math.max(0,De-1)*B+Ge])*va;S[ft]=re[yt],S[ft+2]=Math.min(1,Z[yt]*ce),S[ft+3]=Math.min(1,I[yt]*oe),S[ft+4]=Math.max(-1,Math.min(1,-jt)),S[ft+5]=Math.max(-1,Math.min(1,-Jt)),S[ft+6]=jn,S[ft+7]=Xn}return S})(Nt.getImageData(0,0,g,A).data,g,A,Ot),un[0]=g,un[1]=A,(function(T,B,Y=[-.5,-.8],N=T.cols,F=T.rows){let{cols:Q,rows:S,speed:se,damp:le,wall:ue}=T,re=ba;if(B.length!==N*F*re)return Y;let I=0,Z=0,L=0;for(let oe=0,ce=0;oe<S;oe++){let he=Math.min(F-1,oe*F/S|0);for(let Be=0;Be<Q;Be++,ce++){let ye=Math.min(N-1,Be*N/Q|0),q=(he*N+ye)*re,Fe=B[q+3],Ye=B[q+8],nt=B[q+9],at=B[q+2],ut=B[q+1],Gt=ye<N-1?re:0,Dn=ye>0?-re:0,gn=he<F-1?N*re:0,po=he>0?-N*re:0,jn=Math.hypot(B[q+1+Gt]-B[q+1+Dn],B[q+1+gn]-B[q+1+po]),Xn=Math.hypot(B[q+4],B[q+5]),en=Math.max(Ye,.9*nt),rr=1-Kn(.2,.8,Fe),va=Math.max(.12,Math.max(en,.2+.65*rr)*(1-.45*Kn(.55,.95,ut)*(1-Ye)));se[ce]=va*va;let De=Math.max(0,1-en);le[ce]=.9*Ye+1.6*nt*(1-Ye)+De*(1.4+6.5*Kn(.25,.9,Fe)),ue[ce]=Math.min(.4,.35*Kn(.12,.35,jn)*(1-.6*Ye)+.1*Kn(.6,1,Xn)*(1-en)),I+=(Be/(Q-1)-.5)*at,Z+=(oe/(S-1)-.5)*at,L+=at}}if(is(se,Q,S,2),is(le,Q,S,1),L>.5){let oe=Math.hypot(I,Z);oe/L>.02&&(Y[0]=I/oe,Y[1]=Z/oe)}})(l,Ot,Un,g,A);for(let T=1;T<Xe.length;T++)la(l,Xe[T])}catch{}},la=(l,x)=>{x.speed.set(l.speed),x.damp.set(l.damp),x.wall.set(l.wall)},Xa=(l,x,g)=>{if(!ee||!M)return;let A=ee/M,b=Math.round(A>=1?128:128*A),k=Math.round(A>=1?128/A:128);!Xe.length||Xe[0].cols===b&&Xe[0].rows===k||(Xe=[],Ot=null),Lt.length!==b*k*4&&(Lt=new Uint8Array(b*k*4),wt??(wt=It(a.LINEAR)),a.bindTexture(a.TEXTURE_2D,wt),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,b,k,0,a.RGBA,a.UNSIGNED_BYTE,null));let p=Xe[Xe.length-1],T=p;(!p||p.age>=.12&&Xe.length<6)&&(T=new Zl(b,k),T.base=1.1*Math.min(b,k),T.mass=0,T.calm=7,T.fade=1.6,Xe.push(T),Xe.length===1?(ja(),Qn=it):la(Xe[0],T)),T.drop(l*(b-1),x*(k-1),g,2.2),Oe()},ca=l=>Math.min(1,Math.exp(-(l.age-.9)/.5)),ua=l=>{if(!Xe.length||!wt)return!!Ft&&(Ft=!1,!0);te instanceof HTMLVideoElement&&Qn!==it&&(ja(),Qn=it);for(let x of Xe)x.step(l,.45+.55*Math.exp(-x.age/.7));return Xe=Xe.filter(x=>x.live&&ca(x)>=.02),Xe.length?((function(x,g,A,b,k,p=x[0]?.cols??0,T=x[0]?.rows??0){if(!x.length)return k;let{cols:B,rows:Y}=x[0],N=x.length,F=x.map((ue,re)=>(g[re]??1)/Math.max(.01,ue.front)),Q=b[0],S=b[1],se=A.length===p*T*11,le=ue=>{let re=0;for(let I=0;I<N;I++)re+=x[I].h[ue]*F[I];return re};for(let ue=0,re=0;ue<Y;ue++){let I=Math.min(T-1,ue*T/Y|0);for(let Z=0;Z<B;Z++,re++){let L=le(re),oe=11*(I*p+Math.min(p-1,Z*p/B|0)),ce=0;for(let gn=0;gn<N;gn++)ce=Math.max(ce,x[gn].trace[re]*F[gn]);let he=se?A[oe+9]:0,Be=se?Math.max(A[oe+8],.75*(1-Kn(.1,.45,A[oe+3]))*(1-he)):0,ye=Math.max(0,1-Math.max(Be,he)),q=.5*(le(Z<B-1?re+1:re)-le(Z>0?re-1:re)),Fe=.5*(le(ue<Y-1?re+B:re)-le(ue>0?re-B:re)),Ye=(6*-q+(se?.35*A[oe+4]:0))*Q+(6*-Fe+(se?.35*A[oe+5]:0))*S,nt=Math.max(-1,Math.min(1,Ye)),at=L>0?L:.45*L,ut=Be*(.8*at+.4*nt*Math.min(1,4*Math.abs(L)))+he*(.3*Math.min(1,ce)+.15*at)+ye*(.55*at+.25*nt*Math.min(1,4*Math.abs(L))),Gt=Be*Math.max(0,nt)**3*Math.min(1,3*Math.max(0,L))*.9+ye*Math.max(0,nt)**4*Math.min(1,3*Math.max(0,L))*.25;ut=Math.max(-1,Math.min(1,ut));let Dn=Math.round(32767*ut+32768);k[4*re]=Dn>>>8,k[4*re+1]=255&Dn,k[4*re+2]=Math.round(255*Math.min(1,Gt)),k[4*re+3]=255}}})(Xe,Xe.map(ca),Ot??new Float32Array(0),Un,Lt,un[0],un[1]),a.bindTexture(a.TEXTURE_2D,wt),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.texSubImage2D(a.TEXTURE_2D,0,0,0,Xe[0].cols,Xe[0].rows,a.RGBA,a.UNSIGNED_BYTE,Lt),Ft=!0,!0):(Ft=!1,!0)},zr=0,ai=typeof matchMedia=="function"?matchMedia("(prefers-reduced-motion: reduce)"):null,ri=!!ai?.matches,fn=()=>i.respectReducedMotion&&ri,Hr,ul=new Promise(l=>{Hr=l}),Zt=!0,On=l=>c?.(l instanceof Error?l:new Error(String(l))),oi=(l,x)=>{let g=a.createShader(l);return W.push(g),a.shaderSource(g,x),a.compileShader(g),g},fa=l=>{if(y)return v.program(l);ze??(ze=oi(a.VERTEX_SHADER,`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`));let x=a.createProgram(),g=oi(a.FRAGMENT_SHADER,l);return a.attachShader(x,ze),a.attachShader(x,g),a.linkProgram(x),{program:x,locations:null,fragment:g}},Ya=(l,x=!1)=>{if(l.locations)return!0;if(y)return v.linked(l,x);let{program:g,fragment:A}=l;if(!x&&Le&&!a.getProgramParameter(g,Le.COMPLETION_STATUS_KHR))return!1;if(!a.getProgramParameter(g,a.LINK_STATUS)){if(a.isContextLost())return!1;throw new Error(a.getShaderInfoLog(A)||a.getProgramInfoLog(g)||"Glyph field program failed to link.")}let b={};for(let k=a.getProgramParameter(g,a.ACTIVE_UNIFORMS)-1;k>=0;k--){let p=a.getActiveUniform(g,k).name.replace(/\[0\]$/,"");b[p]=a.getUniformLocation(g,p)}return l.locations=b,!0},Qr=(l=!1)=>{if(!U||!O)return!1;try{if(!Ya(U,l))return!1}catch(x){if(!R.length)throw x;let g=R.map(A=>A.name).join(", ");return no([]),Ja(),On(new Error(`Field effects (${g}) did not compile, so the field draws without them. ${x instanceof Error?x.message:String(x)}`)),!1}return Ya(O,l)},It=l=>{let x=a.createTexture();return a.bindTexture(a.TEXTURE_2D,x),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,l),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,l===a.LINEAR_MIPMAP_LINEAR?a.LINEAR:l),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE),x},Ur=()=>{J&&(a.deleteTexture(J.ink),a.deleteTexture(J.under),a.deleteFramebuffer(J.buffer),J.glow&&a.deleteTexture(J.glow),J=null)},ii=()=>(function(l,x,g,A,b,k,p){if(l!=="fill"||!(b>0&&k>0))return[p.width,p.height];let T=x*A,B=T*g;return[b/Math.max(1,Math.floor(b/B+1e-6)),k/Math.max(1,Math.floor(k/T+1e-6))]})(i.cellFit,i.cellSize,i.cellAspect,$,ee,M,fe),Or=()=>!!i.fluid&&Ea(i)==="fluid",Nr=()=>{de?.release(),pe=!1,ae.forEach(l=>a.deleteTexture(l)),_.forEach(l=>a.deleteFramebuffer(l)),ae=[],_=[]};function si(){P&&!y&&a.deleteProgram(P.program),P=fa((l=>`#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uPrevious;
uniform vec2 uSize;
uniform float uAspect, uDt, uDecay, uEnergyDecay, uRadius, uSplat;
uniform vec2 uFrom, uTo, uForce;
out vec4 outColor;
${gs(l)}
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
}`)(Me)),y?de?.release():de?.dispose(),de=Me?null:(function(l,x,g){let A={splat:x(Bl),curl:x(Pl),vorticity:x(kl),divergence:x(Rl),fade:x(Cl),pressure:x(Dl),gradient:x(Sl),advect:x(Ll)},b=Object.values(A),k=0,p=0,T=[],B=[],Y=null,N=null,F=I=>{let Z=l.createTexture();l.bindTexture(l.TEXTURE_2D,Z),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,I),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MAG_FILTER,I),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_S,l.CLAMP_TO_EDGE),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_T,l.CLAMP_TO_EDGE),l.texImage2D(l.TEXTURE_2D,0,l.RGBA16F,k,p,0,l.RGBA,l.HALF_FLOAT,null);let L=l.createFramebuffer();return l.bindFramebuffer(l.FRAMEBUFFER,L),l.framebufferTexture2D(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0,l.TEXTURE_2D,Z,0),l.checkFramebufferStatus(l.FRAMEBUFFER)!==l.FRAMEBUFFER_COMPLETE?(l.deleteFramebuffer(L),l.deleteTexture(Z),null):(l.viewport(0,0,k,p),l.clearColor(0,0,0,1),l.clear(l.COLOR_BUFFER_BIT),{texture:Z,buffer:L})},Q=I=>{I&&(l.deleteTexture(I.texture),l.deleteFramebuffer(I.buffer))},S=()=>{[...T,...B,Y,N].forEach(Q),T=[],B=[],Y=N=null},se=(I,Z)=>{let L=I.locations;return l.useProgram(I.program),l.bindFramebuffer(l.FRAMEBUFFER,Z.buffer),l.uniform2f(L.uTexel,1/k,1/p),L},le=(I,Z,L,oe)=>{l.activeTexture(l.TEXTURE0+L),l.bindTexture(l.TEXTURE_2D,oe),l.uniform1i(I[Z],L)},ue=()=>l.drawArrays(l.TRIANGLES,0,3),re=I=>{let Z=I[0];I[0]=I[1],I[1]=Z};return{resize(I,Z){S(),k=I,p=Z;let L=[F(l.LINEAR),F(l.LINEAR),F(l.NEAREST),F(l.NEAREST),F(l.NEAREST),F(l.NEAREST)];return l.bindFramebuffer(l.FRAMEBUFFER,null),L.some(oe=>!oe)?(L.forEach(Q),!1):(T=[L[0],L[1]],B=[L[2],L[3]],Y=L[4],N=L[5],!0)},ready:()=>b.every(g),step(I,Z){if(!T.length||!Y||!N)return;let L;l.viewport(0,0,k,p),I&&(L=se(A.splat,T[1]),le(L,"uVelocity",0,T[0].texture),l.uniform2f(L.uFrom,I.from[0],I.from[1]),l.uniform2f(L.uTo,I.to[0],I.to[1]),l.uniform2f(L.uForce,I.force[0],I.force[1]),l.uniform1f(L.uAspect,Z.aspect),l.uniform1f(L.uRadius,Z.radius),ue(),re(T)),Z.curl>0&&(L=se(A.curl,N),le(L,"uVelocity",0,T[0].texture),ue(),L=se(A.vorticity,T[1]),le(L,"uVelocity",0,T[0].texture),le(L,"uCurl",1,N.texture),l.uniform1f(L.uStrength,Z.curl),l.uniform1f(L.uDt,Z.dt),ue(),re(T)),L=se(A.divergence,Y),le(L,"uVelocity",0,T[0].texture),ue(),L=se(A.fade,B[1]),le(L,"uSource",0,B[0].texture),l.uniform1f(L.uAmount,.8),ue(),re(B);for(let oe=0;oe<20;oe++)L=se(A.pressure,B[1]),le(L,"uPressure",0,B[0].texture),le(L,"uDivergence",1,Y.texture),ue(),re(B);L=se(A.gradient,T[1]),le(L,"uPressure",0,B[0].texture),le(L,"uVelocity",1,T[0].texture),ue(),re(T),L=se(A.advect,T[1]),le(L,"uVelocity",0,T[0].texture),l.uniform1f(L.uDt,Z.dt),l.uniform1f(L.uDissipation,Z.dissipation),ue(),re(T),l.bindFramebuffer(l.FRAMEBUFFER,null)},get velocity(){return T[0]?.texture??null},get size(){return[k,p]},release:S,dispose(){S(),b.forEach(({program:I})=>l.deleteProgram(I))}}})(a,fa,l=>Ya(l))}let li=()=>{Nr();let l=i.fluid;if(!(l&&Or()&&ee&&M))return;P||si();let x=l.resolution,g=ee/M;if(Ie=g>=1?x:Math.max(8,Math.round(x*g)),qe=g>=1?Math.max(8,Math.round(x/g)):x,pe=!!de&&de.resize(Ie,qe),pe)return void(_e=0);let A=()=>{Nr();for(let b=0;b<2;b++){let k=It(a.LINEAR);a.texImage2D(a.TEXTURE_2D,0,Me?a.RGBA8:a.RGBA16F,Ie,qe,0,a.RGBA,Me?a.UNSIGNED_BYTE:a.HALF_FLOAT,null);let p=a.createFramebuffer();a.bindFramebuffer(a.FRAMEBUFFER,p),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,k,0),ae.push(k),_.push(p)}return a.checkFramebufferStatus(a.FRAMEBUFFER)===a.FRAMEBUFFER_COMPLETE};if(!A()){if(Me)throw new Error("The glyph field could not allocate its fluid buffers.");Me=!0,Ja(),si(),A()}for(let b of _)a.bindFramebuffer(a.FRAMEBUFFER,b),a.viewport(0,0,Ie,qe),a.clearColor(Me?.5:0,Me?.5:0,0,1),a.clear(a.COLOR_BUFFER_BIT);a.bindFramebuffer(a.FRAMEBUFFER,null),_e=0},qa=-1,ha=!1,Ka=-1,Gr=l=>l.post.bloom>0||l.post.scanlines>0||l.post.grain>0||l.post.chroma>0||l.post.curvature>0||l.post.vignette>0||l.post.glitch>0||l.post.dust>0||l.post.tintAmount>0&&!!l.post.tint;function Ja(){U&&!y&&a.deleteProgram(U.program),O&&!y&&a.deleteProgram(O.program),Ur(),U=fa(vs(Me,R)),qa=Vn.indexOf(i.mark),ha=Gr(i),Ka=wr.indexOf(i.surface),O=fa(Po(qa,ha,Ka)),(y?v.canCompileInParallel:Le)||Qr(!0)}let ci=()=>Go(i,fe),jr=()=>{Ce=!0,Oe()},Xr=()=>Is(i,fe),Yr=()=>{if(Ee=xn(i.charset).length,fe=Er(i.cellSize,i.cellAspect,$,Ee),Ae=$,y){let g=Xr();if(H?.key!==g){let A=H;H=v.atlas(g,qr,jr),v.releaseAtlas(A,jr),G=H.texture}return void(Ce=!0)}let{image:x}=qr();a.bindTexture(a.TEXTURE_2D,G),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,a.RGBA,a.UNSIGNED_BYTE,x),typeof x.getContext=="function"&&(x.width=x.height=1),Ce=!0};function qr(){return Ca.atlas(i,fe,y)}let ui=typeof document>"u"?void 0:document.fonts,Kr=()=>{if(!ui?.load)return;let l=ci();ui.load(l,xn(i.charset).join("")).then(()=>{if(!Ue&&!Ke&&ci()===l){if(Za++,!y)return Yr(),void Oe();H&&!H.final&&H.key===Xr()&&v.paintAtlas(H,qr)}},()=>{})},fi=l=>l.trim().replace(/^["']|["']$/g,"").toLowerCase(),Jr=()=>{if(Rt=[0,1],$a=!1,te&&i.levels!=="none")try{let l=document.createElement("canvas");l.width=l.height=64;let x=l.getContext("2d",{willReadFrequently:!0});te===We&&(x.imageSmoothingQuality="medium"),x.drawImage(te,0,0,64,64),Rt=cs(x.getImageData(0,0,64,64).data)}catch{Rt=[0,1]}},En=null,hn=null,Nn=!1,dn=-1/0,Wa=new Uint8Array(0),Mn=null,Tn=null,Gn=!1,Va=null,Bn=new Uint8Array(0),Pn=null,hi=-1/0,Wr=()=>i.depth||i.tap==="depth"||R.some(l=>l.depth),Vr=()=>{if(!te||!Wr())return Gn=!1,void(Va=null);if(Gn&&Va===te&&!(te instanceof HTMLVideoElement)&&!Qe)return;let l=Je||1,x=ht||1,g=Math.max(16,Math.round(l>=x?64:64*l/x)),A=Math.max(16,Math.round(x>=l?64:64*x/l));try{if(Pn??(Pn=document.createElement("canvas").getContext("2d",{willReadFrequently:!0})),!Pn)return;let b=Pn.canvas;b.width!==g||b.height!==A?(b.width=g,b.height=A):Pn.clearRect(0,0,g,A),Pn.drawImage(te,0,0,g,A);let k=os(Pn.getImageData(0,0,g,A).data,g,A);Bn.length!==g*A*4&&(Bn=new Uint8Array(g*A*4));for(let p=0;p<g*A;p++){let T=4*p;Bn[T]=Math.max(0,Math.min(255,Math.round(255*k.depth[p]))),Bn[T+1]=Math.max(0,Math.min(255,Math.round(255*(.5*k.normalX[p]+.5)))),Bn[T+2]=Math.max(0,Math.min(255,Math.round(255*(.5*k.normalY[p]+.5)))),Bn[T+3]=Math.max(0,Math.min(255,Math.round(255*k.subjectMask[p])))}Tn??(Tn=It(a.LINEAR)),a.bindTexture(a.TEXTURE_2D,Tn),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,g,A,0,a.RGBA,a.UNSIGNED_BYTE,Bn),Gn=!0,Va=te}catch{Gn=!1}},Zr=()=>{if(Nn=!1,pa=!1,!te||i.scope==="all")return;let l=Je||1,x=ht||1,g=Math.max(8,Math.round(l>=x?96:96*l/x)),A=Math.max(8,Math.round(x>=l?96:96*x/l));try{if(Mn??(Mn=document.createElement("canvas").getContext("2d",{willReadFrequently:!0})),!Mn)return;let b=Mn.canvas;b.width!==g||b.height!==A?(b.width=g,b.height=A):Mn.clearRect(0,0,g,A),Mn.drawImage(te,0,0,g,A),di(Mn.getImageData(0,0,g,A).data,g,A)}catch{return}},di=(l,x,g)=>{if(Nn=!1,pa=!1,te&&i.scope!=="all"){if(hn=Fs(l,x,g,null,hn),hn.key==="none"&&x>=24&&g>=24){let A=os(l instanceof Uint8ClampedArray?l:Uint8ClampedArray.from(l),x,g);hn.subject.set(A.subjectMask),hn.depth.set(A.depth),hn.key="ground"}if(hn.key!=="none"){Wa.length!==x*g*4&&(Wa=new Uint8Array(x*g*4));for(let A=0;A<x*g;A++)Wa[4*A+3]=Math.round(255*hn.subject[A]);En??(En=It(a.LINEAR)),a.bindTexture(a.TEXTURE_2D,En),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,x,g,0,a.RGBA,a.UNSIGNED_BYTE,Wa),Nn=!0}}},_t,pn=null,_r="",Za=0,kn=null,$r="",pi=null,mi=null,gi=-1,mn=!1,Rn=null,da={levels:!1,scope:!1},_a=0,eo=-1/0,$a=!1,pa=!1,vi=null,xi=0,wi=0,ma=()=>{if(!te)return;let l=performance.now(),x=te instanceof HTMLVideoElement||Qe;x&&_t===void 0&&(_t=(function(p){if(!p.getExtension("EXT_color_buffer_float")||!p.getExtension("EXT_float_blend"))return null;let T=(he,Be=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`)=>{let ye=(at,ut)=>{let Gt=p.createShader(at);return p.shaderSource(Gt,ut),p.compileShader(Gt),Gt},q=p.createProgram(),Fe=ye(p.VERTEX_SHADER,Be),Ye=ye(p.FRAGMENT_SHADER,he);if(p.attachShader(q,Fe),p.attachShader(q,Ye),p.linkProgram(q),p.deleteShader(Fe),p.deleteShader(Ye),!p.getProgramParameter(q,p.LINK_STATUS))return p.deleteProgram(q),null;let nt=new Map;return{program:q,at:at=>(nt.has(at)||nt.set(at,p.getUniformLocation(q,at)),nt.get(at))}},B=vo.get(p);B||vo.set(p,B=new Map);let Y=B,N=(he,Be)=>{let ye=Y.get(he);if(ye)return ye;let q=Be();if(!q)throw new Error("The glyph field could not build its GPU measure.");return Y.set(he,q),q},F=[],Q=(he,Be,ye,q)=>{let Fe=p.createTexture(),Ye=p.createFramebuffer();p.bindTexture(p.TEXTURE_2D,Fe);for(let[at,ut]of[[p.TEXTURE_MIN_FILTER,q],[p.TEXTURE_MAG_FILTER,q],[p.TEXTURE_WRAP_S,p.CLAMP_TO_EDGE],[p.TEXTURE_WRAP_T,p.CLAMP_TO_EDGE]])p.texParameteri(p.TEXTURE_2D,at,ut);let nt={texture:Fe,buffer:Ye,width:0,height:0,format:he,type:Be,base:ye};return F.push(nt),nt},S=(he,Be,ye)=>{let q=he;he.width===Be&&he.height===ye||(he.width=Be,he.height=ye,p.bindTexture(p.TEXTURE_2D,he.texture),p.texImage2D(p.TEXTURE_2D,0,q.format,Be,ye,0,q.base,q.type,null),p.bindFramebuffer(p.FRAMEBUFFER,he.buffer),p.framebufferTexture2D(p.FRAMEBUFFER,p.COLOR_ATTACHMENT0,p.TEXTURE_2D,he.texture,0))},se=null,le=null,ue=null,re=null,I=null,Z=null,L=p.createVertexArray(),oe=(he,Be)=>{p.bindFramebuffer(p.FRAMEBUFFER,Be.buffer),p.viewport(0,0,Be.width,Be.height),p.useProgram(he.program)},ce=(he,Be,ye)=>{p.activeTexture(p.TEXTURE11),p.bindTexture(p.TEXTURE_2D,he),p.uniform1i(Be.at(ye),11)};return{get levels(){return le?.texture??null},get scope(){return Z?.texture??null},measureLevels(he,Be,ye){let q=go(Be,ye,128),Fe=N("histogram",()=>T(`#version 300 es
precision highp float;
out vec4 o;
void main(){ o=vec4(1.); }`,`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uSource;
uniform int uLevel, uWidth;
void main(){
  vec4 c=texelFetch(uSource,ivec2(gl_VertexID%uWidth,gl_VertexID/uWidth),uLevel);
  float bin=floor(dot(c.rgb,vec3(.2126,.7152,.0722))*255.+.5);
  gl_Position=c.a*255.<8.?vec4(2.,2.,0.,1.):vec4((bin+.5)/128.-1.,0.,0.,1.);
  gl_PointSize=1.;
}`)),Ye=N("levels",()=>T(`#version 300 es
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
}`));se??(se=Q(p.R32F,p.FLOAT,p.RED,p.NEAREST)),le??(le=Q(p.RGBA32F,p.FLOAT,p.RGBA,p.NEAREST)),S(se,256,1),S(le,1,1),oe(Fe,se),p.clearColor(0,0,0,0),p.clear(p.COLOR_BUFFER_BIT),ce(he,Fe,"uSource"),p.uniform1i(Fe.at("uLevel"),q.level),p.uniform1i(Fe.at("uWidth"),q.width),p.enable(p.BLEND),p.blendFunc(p.ONE,p.ONE),p.bindVertexArray(L),p.drawArrays(p.POINTS,0,q.width*q.height),p.disable(p.BLEND),oe(Ye,le),ce(se.texture,Ye,"uHistogram"),p.drawArrays(p.TRIANGLES,0,3)},measureScope(he,Be,ye){let q=go(Be,ye,128),Fe=Math.min(128,q.width),Ye=Math.min(128,q.height),nt=N("stats",()=>T(Fl)),at=N("subject",()=>T(Il)),ut=N("blur",()=>T(`#version 300 es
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
}`));ue??(ue=Q(p.RGBA32F,p.FLOAT,p.RGBA,p.NEAREST)),re??(re=Q(p.RGBA8,p.UNSIGNED_BYTE,p.RGBA,p.NEAREST)),I??(I=Q(p.RGBA8,p.UNSIGNED_BYTE,p.RGBA,p.NEAREST)),Z??(Z=Q(p.RGBA8,p.UNSIGNED_BYTE,p.RGBA,p.LINEAR)),S(ue,1,1),S(re,Fe,Ye),S(I,Fe,Ye),S(Z,Fe,Ye),p.bindVertexArray(L),oe(nt,ue),ce(he,nt,"uSource"),p.uniform1i(nt.at("uLevel"),q.level),p.uniform2i(nt.at("uSize"),Fe,Ye),p.drawArrays(p.TRIANGLES,0,3),oe(at,re),ce(he,at,"uSource"),p.uniform1i(at.at("uLevel"),q.level),p.activeTexture(p.TEXTURE12),p.bindTexture(p.TEXTURE_2D,ue.texture),p.uniform1i(at.at("uStats"),12),p.drawArrays(p.TRIANGLES,0,3);let Gt=Math.min(8,Math.max(1,Math.round(.02*Math.min(Fe,Ye))));oe(ut,I),ce(re.texture,ut,"uImage"),p.uniform2i(ut.at("uStep"),1,0),p.uniform1i(ut.at("uRadius"),Gt),p.drawArrays(p.TRIANGLES,0,3),oe(ut,Z),ce(I.texture,ut,"uImage"),p.uniform2i(ut.at("uStep"),0,1),p.drawArrays(p.TRIANGLES,0,3)},dispose(){for(let he of F)p.deleteTexture(he.texture),p.deleteFramebuffer(he.buffer);L&&p.deleteVertexArray(L),F.length=0,se=le=ue=re=I=Z=null}}})(a));let g=x&&!!_t;x&&!g&&(()=>{let p=Rn?.poll();p&&(da.levels&&i.levels!=="none"&&(Rt=cs(p.data)),da.scope&&di(p.data,p.width,p.height),(da.levels||da.scope)&&(Ce=!0))})(),_a++;let A=_a-eo>=8,b=x&&Ct!==-1/0?l-Ct>1500&&A&&i.levels!=="none"?"later":null:"now",k=x&&dn!==-1/0?l-dn>160&&A&&i.scope!=="all"&&i.hover!=="none"?"later":null:"now";g||b!=="now"||(Jr(),Ct=l),g||k!=="now"||(Zr(),dn=l),Wr()&&(!x||l-hi>350)&&(Vr(),hi=l),a.bindTexture(a.TEXTURE_2D,D),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1);try{let p=te,T=p.videoWidth||p.naturalWidth||p.width,B=p.videoHeight||p.naturalHeight||p.height;if(vi===D&&xi===T&&wi===B&&T&&B?a.texSubImage2D(a.TEXTURE_2D,0,0,0,a.RGBA,a.UNSIGNED_BYTE,te):(a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,a.RGBA,a.UNSIGNED_BYTE,te),vi=D,xi=T,wi=B),x?mn=!0:(a.generateMipmap(a.TEXTURE_2D),mn=!1),Tt=T*B*4*4/3,g){let F=!!b&&i.levels!=="none",Q=!!k&&i.scope!=="all"&&i.hover!=="none";return(F||Q)&&(mn&&(a.generateMipmap(a.TEXTURE_2D),mn=!1),F&&(_t.measureLevels(D,T,B),$a=!0),Q&&(_t.measureScope(D,T,B),pa=!0,Nn=!0),eo=_a,Ce=!0),b&&(Ct=l),void(k&&(dn=l))}let Y=b==="later",N=k==="later";!Y&&!N||Rn?.pending||(Rn??(Rn=(function(F){let Q=null,S=null,se=null,le=0,ue=0,re=0,I=!1,Z=null,L=-1;return{get pending(){return!!se},request(oe,ce,he,Be){if(se||I||!ce||!he)return!1;let ye=go(ce,he,Be);try{Q??(Q=F.createFramebuffer()),S??(S=F.createBuffer());let q=F.getParameter(F.FRAMEBUFFER_BINDING);if(F.bindFramebuffer(F.FRAMEBUFFER,Q),F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,oe,ye.level),Z!==oe||L!==ye.level){if(F.checkFramebufferStatus(F.FRAMEBUFFER)!==F.FRAMEBUFFER_COMPLETE)return F.bindFramebuffer(F.FRAMEBUFFER,q),I=!0,!1;Z=oe,L=ye.level}let Fe=ye.width*ye.height*4;return F.bindBuffer(F.PIXEL_PACK_BUFFER,S),Fe!==le&&(F.bufferData(F.PIXEL_PACK_BUFFER,Fe,F.STREAM_READ),le=Fe),F.pixelStorei(F.PACK_ALIGNMENT,4),F.readPixels(0,0,ye.width,ye.height,F.RGBA,F.UNSIGNED_BYTE,0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,null,0),F.bindFramebuffer(F.FRAMEBUFFER,q),se=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0),F.flush(),ue=ye.width,re=ye.height,!!se}catch{return I=!0,!1}},poll(){if(!se)return null;let oe=F.clientWaitSync(se,0,0);if(oe!==F.ALREADY_SIGNALED&&oe!==F.CONDITION_SATISFIED)return oe===F.WAIT_FAILED&&(F.deleteSync(se),se=null,I=!0),null;F.deleteSync(se),se=null;let ce=new Uint8Array(ue*re*4);return F.bindBuffer(F.PIXEL_PACK_BUFFER,S),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,ce),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),{data:ce,width:ue,height:re}},dispose(){se&&F.deleteSync(se),Q&&F.deleteFramebuffer(Q),S&&F.deleteBuffer(S),se=Q=S=null}}})(a)),mn&&(a.generateMipmap(a.TEXTURE_2D),mn=!1),Rn.request(D,T,B,128)?(da={levels:Y,scope:N},eo=_a,Y&&(Ct=l),N&&(dn=l)):(Y&&(Jr(),Ct=l),N&&(Zr(),dn=l)))}catch(p){On(p)}},bi=()=>{Rn=null,pn=null,_r="",kn=null,Me=!a.getExtension("EXT_color_buffer_float")&&!a.getExtension("EXT_color_buffer_half_float"),Ja(),Te=y?v.vertexArray():a.createVertexArray(),y||(G=It(a.NEAREST)),D=It(a.LINEAR_MIPMAP_LINEAR),a.bindTexture(a.TEXTURE_2D,D),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,1,1,0,a.RGBA,a.UNSIGNED_BYTE,new Uint8Array([0,0,0,255])),a.generateMipmap(a.TEXTURE_2D),ee=M=0,Ae=0,Cn(),Kr(),te&&ma()};function Cn(){let l=e.clientWidth||e.clientHeight?{width:e.clientWidth,height:e.clientHeight}:e.getBoundingClientRect();Hn=!l.width||!l.height;let x=zs(i,l.width,l.height,Pe().scale),g=Math.max(1,Math.round(l.width*x)),A=Math.max(1,Math.round(l.height*x));if(g===ee&&A===M&&x===$)return!1;let b=!ee||Math.abs(g/A-ee/M)>.01;return $=x,ee=g,M=A,e.width=ee,e.height=M,Ae!==$&&Yr(),(b||Or()&&!ae.length&&!pe)&&li(),Ce=!0,!0}let yi=null,er=new Float32Array(18),ga=[0,0,0],Ai=[1,1,1],Ei=[0,0,0,0],bt=ls(1,1,1,1,"cover"),Mi=null,Ti=0,Bi=0,Pi=0,ki=0,Ri=()=>{yi!==i&&(yi=i,ga=Aa(i.ink),Ai=Aa(i.highlight==="auto"?"#ffffff":i.highlight),Ei=i.background==="transparent"?[0,0,0,0]:[...Aa(i.background),1],er.fill(0),i.ramp.forEach((I,Z)=>er.set(Aa(I),3*Z))),Mi===i&&Ti===ee&&Bi===M&&Pi===Je&&ki===ht||(Mi=i,Ti=ee,Bi=M,Pi=Je,ki=ht,bt=ls(ee,M,Je||1,ht||1,i.fit,i.focus)),y?v.begin(ee,M):ie.begin();let l=i.fluid,x=te&&Mt?fe.height/M*Mt*bt.scale[1]:1,g=i.sample==="point"?0:Math.max(0,Math.log2(Math.max(1,x))-.5);mn&&te&&(g>0||i.backdrop>0)&&(a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,D),a.generateMipmap(a.TEXTURE_2D),mn=!1);let A=(()=>{let[I,Z]=ii(),L=Math.ceil(ee/I-1e-4),oe=Math.ceil(M/Z-1e-4),ce=i.post.bloom>0;if(J&&J.columns===L&&J.rows===oe&&!!J.glow===ce)return J;Ur();let he=()=>{let Ye=It(a.NEAREST);return a.texStorage2D(a.TEXTURE_2D,1,Me?a.RGBA8:a.RGBA16F,L,oe),Ye},Be=he(),ye=he(),q=a.createFramebuffer();a.bindFramebuffer(a.FRAMEBUFFER,q),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,Be,0),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT1,a.TEXTURE_2D,ye,0);let Fe=null;return ce&&(Fe=It(a.LINEAR_MIPMAP_LINEAR),a.texStorage2D(a.TEXTURE_2D,Math.floor(Math.log2(Math.max(L,oe)))+1,a.RGBA8,L,oe),a.bindFramebuffer(a.FRAMEBUFFER,q),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT2,a.TEXTURE_2D,Fe,0)),a.drawBuffers(Fe?[a.COLOR_ATTACHMENT0,a.COLOR_ATTACHMENT1,a.COLOR_ATTACHMENT2]:[a.COLOR_ATTACHMENT0,a.COLOR_ATTACHMENT1]),J={ink:Be,under:ye,glow:Fe,buffer:q,columns:L,rows:oe}})(),b=U.locations,k=O.locations,p=Ea(i),T=!fn();a.bindFramebuffer(a.FRAMEBUFFER,A.buffer),a.viewport(0,0,A.columns,A.rows),a.useProgram(U.program),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,D),ot(a,b.uSource,0),a.activeTexture(a.TEXTURE2),a.bindTexture(a.TEXTURE_2D,(pe?de?.velocity:ae[_e])??D),ot(a,b.uFluid,2),a.activeTexture(a.TEXTURE3),a.bindTexture(a.TEXTURE_2D,xt??D),ot(a,b.uTrailMap,3),a.activeTexture(a.TEXTURE6),a.bindTexture(a.TEXTURE_2D,(pa?_t?.scope:En)??D),ot(a,b.uScope,6);let B=$a&&te&&i.levels==="auto"?_t?.levels??null:null;a.activeTexture(a.TEXTURE11),a.bindTexture(a.TEXTURE_2D,B??D),ot(a,b.uLevelMap,11),ve(a,b.uLevelsFromMap,B?1:0),a.activeTexture(a.TEXTURE7),a.bindTexture(a.TEXTURE_2D,wt??D),ot(a,b.uTapMap,7),ve(a,b.uTapOn,Ft&&te&&Yt?1:0),a.activeTexture(a.TEXTURE12),a.bindTexture(a.TEXTURE_2D,Tn??D),ot(a,b.uDepthMap,12),ve(a,b.uDepthOn,Gn&&Wr()&&te?1:0),ve(a,b.uScopeMode,Nn&&i.scope!=="all"?i.scope==="subject"?1:2:0),ve(a,b.uFluidMode,pe?1:0),ot(a,b.uHoverMode,p==="fluid"?1:p==="lantern"?2:p==="trail"&&Ut?3:p==="loupe"?4:p==="reveal"?5:0),ve(a,b.uTrailAmount,i.trail.strength),((I,Z,L,oe,ce)=>{Z&&wn(Z,Ia(L,oe,ce))&&I.uniform3f(Z,L,oe,ce)})(a,b.uLight,Ze.at?.[0]??-1,Ze.at?.[1]??-1,cn(p)?Ze.strength:0),Ma(a,b.uTrail,Vt),ve(a,b.uLightRadius,i.lantern.radius),ve(a,b.uLightGain,i.lantern.strength),ve(a,b.uClock,performance.now()/1e3),ve(a,b.uFlicker,T?1:0),At(a,b.uFluidTexel,1/Math.max(1,Ie),1/Math.max(1,qe)),At(a,b.uResolution,ee,M);let[Y,N]=ii();At(a,b.uCell,Y,N),ve(a,b.uCount,Ee),ve(a,b.uBlend,i.blend==="on"||Ee<=9&&(i.blend==="coarse"||i.blend==="auto"&&Yt)?1:0),Et(a,b.uSourceMap,bt.scale[0],bt.scale[1],bt.offset[0],bt.offset[1]),ot(a,b.uScene,te?0:Oi(i.scene)),ot(a,b.uMark,Vn.indexOf(i.mark)),ve(a,b.uOrder,i.glyphOrder==="text"?1:i.glyphOrder==="scatter"&&i.mark==="glyph"?2:0);let F=i.sample==="shape"&&!!te&&i.mark==="glyph"&&i.glyphOrder!=="text"&&i.glyphOrder!=="scatter"&&fe.height>=8;if(F&&(pi===i&&mi===fe&&gi===Za||(pi=i,mi=fe,gi=Za,$r=`${Xr()}|${Za}`),_r!==$r||!pn)){_r=$r;let I=Ca.shapes(i);a.activeTexture(a.TEXTURE9),pn??(pn=It(a.NEAREST)),a.bindTexture(a.TEXTURE_2D,pn),a.pixelStorei(a.UNPACK_ALIGNMENT,1),a.texImage2D(a.TEXTURE_2D,0,a.R8,16,Math.max(1,I.length/16),0,a.RED,a.UNSIGNED_BYTE,I),a.pixelStorei(a.UNPACK_ALIGNMENT,4)}a.activeTexture(a.TEXTURE9),a.bindTexture(a.TEXTURE_2D,F&&pn||D),ot(a,b.uShapes,9),ve(a,b.uShapeOn,F?1:0),ve(a,b.uShapeLod,Math.max(0,Math.log2(Math.max(1,x/5))-.5)),ve(a,b.uShapeTone,6),ve(a,b.uShapeWindow,4),ve(a,b.uShapeGate,.08);let Q=i.glyphOrder==="text"&&i.textRepeat==="row"?(function(I){let Z=xn(I),L=[];for(let oe=0;oe<Z.length&&L.length<16;){if(!Z[oe].trim()){oe++;continue}let ce=oe;for(;oe<Z.length&&Z[oe].trim();)oe++;L.push(ce,oe-ce)}return L})(i.charset):[];An.fill(0),An.set(Q),((I,Z,L)=>{Z&&wn(Z,L)&&I.uniform2fv(Z,L)})(a,b.uWords,An),ve(a,b.uWordCount,Q.length/2),ve(a,b.uScale,i.scale);let S=i.clear;Et(a,b.uClear,S?S.x:0,S?S.y:0,S?S.width:0,S?S.height:0),ve(a,b.uClearFeather,S?S.feather:.1),ve(a,b.uClearShape,S&&S.shape==="rect"?1:0),ve(a,b.uClearPointer,S?S.pointer??0:0),a.activeTexture(a.TEXTURE8),a.bindTexture(a.TEXTURE_2D,et??D),ot(a,b.uClearMap,8);let se=mt&&!!u&&!!et;ve(a,b.uClearMapOn,se?Math.min(1,Math.max(0,u.strength??.85)):0),ve(a,b.uClearBend,se?.035*Math.min(1,Math.max(0,u.bend??.5)):0),At(a,b.uClearTexel,1/Math.max(1,gt),1/Math.max(1,vt)),ve(a,b.uStoreTone,i.surface!=="plain"?1:0);let le=performance.now();je.fill(0);for(let I=0;I<ke.length;I++){let Z=ke[I],L=4*I;je[L]=Z.x,je[L+1]=Z.y,je[L+2]=(le-Z.born)/1e3,je[L+3]=Z.strength}Ta(a,b.uPulse,je),Ma(a,b.uInk,ga),Ma(a,b.uRamp,er),ve(a,b.uRampCount,i.color==="source"?0:i.ramp.length),Ma(a,b.uHighlight,Ai),ve(a,b.uHighlightAuto,i.highlight==="auto"?1:0),Ta(a,b.uBackground,Ei),ve(a,b.uBrightness,i.brightness),ve(a,b.uContrast,i.contrast),ve(a,b.uGamma,i.gamma),ve(a,b.uInvert,i.invert?1:0),ve(a,b.uVignette,i.vignette),ve(a,b.uSourceColor,i.color==="source"?1:0),ve(a,b.uRefraction,l?l.refraction*(T?1:.25):0),ve(a,b.uGlow,l?l.glow:0),ve(a,b.uTime,tt),ve(a,b.uDrift,T?i.drift:0),ve(a,b.uFluidOn,l&&p==="fluid"&&(ae.length||pe)?1:0),ve(a,b.uLod,g),ve(a,b.uSaturation,i.saturation),ve(a,b.uShade,i.shade),ve(a,b.uBackdrop,te?i.backdrop:0),At(a,b.uLevels,te&&i.levels==="auto"?Rt[0]:0,te&&i.levels==="auto"?Rt[1]:1),R.length&&(function(I){Ta(a,I.uFx,(function(oe,ce=new Float32Array(32)){return ce.fill(0),oe.slice(0,4).forEach((he,Be)=>{Bo(he).forEach((ye,q)=>{ce[8*Be+q]=he.params[ye]})}),ce})(R,z.data)),Et(a,I.uFxPointer,z.at[0],z.at[1],z.presence,fn()?0:1),ve(a,I.uFxTime,tt);let Z=performance.now(),L=z.tapData;L.fill(0),z.taps.forEach((oe,ce)=>{L[4*ce]=oe.x,L[4*ce+1]=oe.y,L[4*ce+2]=(Z-oe.born)/1e3,L[4*ce+3]=oe.strength}),Ta(a,I.uFxTaps,L),Et(a,I.uFxMotion,z.vel[0],z.vel[1],z.pressed,z.taps.length)})(U.locations),a.bindVertexArray(Te),a.drawArrays(a.TRIANGLES,0,3),A.glow&&(a.activeTexture(a.TEXTURE10),a.bindTexture(a.TEXTURE_2D,A.glow),a.generateMipmap(a.TEXTURE_2D)),a.bindFramebuffer(a.FRAMEBUFFER,null),a.viewport(0,0,ee,M),a.useProgram(O.program),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,G),ot(a,k.uAtlas,1),a.activeTexture(a.TEXTURE4),a.bindTexture(a.TEXTURE_2D,A.ink),ot(a,k.uCells,4),a.activeTexture(a.TEXTURE5),a.bindTexture(a.TEXTURE_2D,A.under),ot(a,k.uUnder,5),At(a,k.uResolution,ee,M),At(a,k.uCell,fe.width,fe.height),At(a,k.uPitch,Y,N),ve(a,k.uColumns,fe.columns),ve(a,k.uDotScale,i.dotScale),At(a,k.uDir,Math.cos(i.markAngle*Math.PI/180),Math.sin(i.markAngle*Math.PI/180)),ot(a,k.uMark,Vn.indexOf(i.mark)),ot(a,k.uSurface,wr.indexOf(i.surface)),At(a,k.uSurfaceInfo,tt,$),Et(a,k.uLine,i.linePitch,i.lineWeight,i.sparkle,0),Et(a,k.uInlay,i.accents,i.shuffle,Math.floor(7*tt),No(i.charset).length),ve(a,k.uSourceColor,i.color==="source"?1:0),Ma(a,k.uRamp,er),ve(a,k.uRampCount,i.color==="source"?0:i.ramp.length),Et(a,k.uFade,ga[0],ga[1],ga[2],i.mark==="inlay"||i.glyphOrder!=="tone"&&i.mark==="glyph"?1:0);let ue=i.post;if(a.activeTexture(a.TEXTURE10),a.bindTexture(a.TEXTURE_2D,A.glow??D),ot(a,k.uGlow,10),i.mark==="blue-noise"&&!kn){let I=Ca.blueNoise();I&&(kn=It(a.NEAREST),a.activeTexture(a.TEXTURE3),a.bindTexture(a.TEXTURE_2D,kn),a.pixelStorei(a.UNPACK_ALIGNMENT,1),a.texImage2D(a.TEXTURE_2D,0,a.R8,I.size,I.size,0,a.RED,a.UNSIGNED_BYTE,I.data),a.pixelStorei(a.UNPACK_ALIGNMENT,4))}a.activeTexture(a.TEXTURE3),a.bindTexture(a.TEXTURE_2D,kn??D),ot(a,k.uBlueNoise,3),Et(a,k.uPost,A.glow?ue.bloom:0,ue.bloomRadius,ue.scanlines,ue.grain),Et(a,k.uPost2,ue.chroma,ue.curvature,tt,2);let re=ue.tint?Aa(ue.tint):null;if(Et(a,k.uPost3,ue.vignette,ue.glitch,ue.dust,re?ue.tintAmount:0),Et(a,k.uTint,re?.[0]??0,re?.[1]??0,re?.[2]??0,["color","multiply","screen","overlay"].indexOf(ue.tintBlend)),i.surface!=="plain"){let I=k;a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,D),ot(a,I.uSurfSource,0),Et(a,I.uSurfSourceMap,bt.scale[0],bt.scale[1],bt.offset[0],bt.offset[1]),ot(a,I.uSurfScene,te?0:Oi(i.scene)),ve(a,I.uSurfScale,i.scale),Et(a,I.uSurfClear,S?S.x:0,S?S.y:0,S?S.width:0,S?S.height:0),Et(a,I.uSurfClearInfo,S?S.feather:.1,S&&S.shape==="rect"?1:0,S?S.pointer??0:0,0),Ta(a,I.uSurfPulse,je)}a.drawArrays(a.TRIANGLES,0,3),y&&v.present(d,ee,M)},to=typeof document<"u"&&document.hidden,Ci=()=>!Ue&&!Ke&&!dt&&!Hn&&(Dt&&!$n(e)||Zt)&&!to;function no(l){He.forEach(g=>g()),R=l.slice(0,4);let x=()=>{Ce=!0,Oe()};He=R.map(g=>g.subscribe(x)),R.length||(z.target=null,z.presence=0,z.taps=[],z.vel=[0,0],z.down=!1,z.pressed=0)}no(R);let Di=()=>{Ce=!0,Oe()},tr=l=>{if(xe=!1,!Ci())return void(Dt&&!Zt&&!Ue&&$n(e)&&Ar(e,Di));let x=performance.now(),g=(l-rt)/1e3,A=Math.min(1/30,Math.max(1/480,g));rt=l,ge=.9*ge+.1*Math.min(g,.25),we=ge>1/24?we+1:0;try{Pe().overloaded&&Se<2&&we>10&&(Se=2),we>45&&Se<2&&Pe().atMinimum&&(we=0,Se++,Se===1&&$>1?(i={...i,maxPixelRatio:1},Cn()):Se=2);let b=Qr(),k=!$e&&(!(Se>=2)||te instanceof HTMLVideoElement)&&(!(!(te instanceof HTMLVideoElement)||te.paused||te.ended)||!fn()&&(!te&&i.scene!=="none"||i.drift>0||i.surface==="grain"||i.post.grain>0||i.post.glitch>0||i.post.dust>0||R.some(B=>B.animate)));k&&(tt+=A*i.speed),!Qe||!te||te instanceof HTMLVideoElement||$e||(ma(),Ce=!0),te instanceof HTMLVideoElement&&te.readyState>=2&&kt&&(kt=!("requestVideoFrameCallback"in te),ma(),it++,Ce=!0);let p=Ea(i),T=p==="fluid"&&(X!==null||l<zr);if(T?((B,Y)=>{let N=i.fluid;if(!N||!_.length&&!pe||(pe?!de?.ready():!P||!Ya(P)))return;let F=ee/M,Q=X;if(X=null,pe&&de){let ue=5200*N.force*(fn()?.35:1);return Q&&(zr=Y+1e3*Math.min(9,6/Math.max(.3,N.dissipation))),void de.step(Q?{from:Q.from,to:Q.to,force:[(Q.to[0]-Q.from[0])*ue,(Q.to[1]-Q.from[1])*ue]}:null,{dt:Math.min(B,1/60),radius:1.1*N.radius,curl:N.curl,dissipation:N.dissipation,aspect:F})}let S=0,se=0;if(Q){let ue=(fn()?1:3)*N.force;S=(Q.to[0]-Q.from[0])*F*ue*4,se=(Q.to[1]-Q.from[1])*ue*4,zr=Y+7/Math.min(N.dissipation,1.1*N.dissipation)*1e3}let le=P.locations;a.bindFramebuffer(a.FRAMEBUFFER,_[1-_e]),a.viewport(0,0,Ie,qe),a.useProgram(P.program),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,ae[_e]),ot(a,le.uPrevious,0),At(a,le.uSize,Ie,qe),ve(a,le.uAspect,F),ve(a,le.uDt,B),ve(a,le.uDecay,N.dissipation),ve(a,le.uEnergyDecay,1.1*N.dissipation),ve(a,le.uRadius,N.radius),ve(a,le.uSplat,Q?1:0),At(a,le.uFrom,Q?.from[0]??0,Q?.from[1]??0),At(a,le.uTo,Q?.to[0]??0,Q?.to[1]??0),At(a,le.uForce,S,se),a.drawArrays(a.TRIANGLES,0,3),_e=1-_e})(A,l):X=null,cn(p)&&(T=((B,Y)=>{let N=i.lantern,F=Ze.target;if(F){let S=Ze.at;if(S)if(fn())S[0]=F[0],S[1]=F[1];else{let ue=1-Math.exp(-N.follow*B);S[0]+=(F[0]-S[0])*ue,S[1]+=(F[1]-S[1])*ue}else Ze.at=[F[0],F[1]];let se=Ze.at,le=Ze.trail[Ze.trail.length-1];N.trail>0&&(!le||Y-le.born>28&&Math.hypot(se[0]-le.x,se[1]-le.y)>.004)&&(Ze.trail.push({x:se[0],y:se[1],born:Y}),Ze.trail.length>12&&Ze.trail.shift())}Ze.strength+=((F?1:0)-Ze.strength)*(1-Math.exp(-B*(F?9:5)));let Q=Ze.trail;for(let S=Q.length-1;S>=0;S--)N.trail>0&&Y-Q[S].born<4e3*N.trail||Q.splice(S,1);Vt.fill(0);for(let S=0;S<Q.length;S++){let se=Q[S];Vt[3*S]=se.x,Vt[3*S+1]=se.y,Vt[3*S+2]=.55*Math.exp(-(Y-se.born)/1e3/Math.max(.01,N.trail))}return Ze.strength>.003||Q.length>0})(A,l)||T),p==="trail"){let B=!!ne?.active;T=(Y=>{let N=St();return!(!N||!N.active||(N.step(Y),a.bindTexture(a.TEXTURE_2D,xt),a.texSubImage2D(a.TEXTURE_2D,0,0,0,N.width,N.height,a.RGBA,a.UNSIGNED_BYTE,N.pixels),Ut=!0,0))})(A)||T,B&&!ne?.active&&(Ce=!0)}if((Xe.length||Ft)&&(T=ua(A)||T,Ft||(Ce=!0)),R.length&&(function(B){let Y=z.target&&!$e?1:0,N=!1;if(z.target){z.presence===0&&(z.at=[...z.target]);let Q=1-Math.exp(-B/.035),S=z.target[0]-z.at[0],se=z.target[1]-z.at[1];Math.abs(S)+Math.abs(se)>1e-4&&(z.at=[z.at[0]+S*Q,z.at[1]+se*Q],N=!0);let le=1-Math.exp(-B/.08);z.vel=[z.vel[0]+(S*Q/B-z.vel[0])*le,z.vel[1]+(se*Q/B-z.vel[1])*le]}else{let Q=Math.exp(-B/.12);z.vel=[z.vel[0]*Q,z.vel[1]*Q]}Math.abs(z.vel[0])+Math.abs(z.vel[1])>.002?N=!0:z.vel=[0,0];let F=z.down?1:0;if(z.pressed!==F){let Q=B/.12;z.pressed=F>z.pressed?Math.min(1,z.pressed+Q):Math.max(0,z.pressed-Q),N=!0}if(z.taps.length){let Q=performance.now();z.taps=z.taps.filter(S=>Q-S.born<4e3),z.taps.length&&(N=!0)}if(z.presence!==Y){let Q=B/.15;z.presence=Y>z.presence?Math.min(Y,z.presence+Q):Math.max(Y,z.presence-Q),N=!0}return N})(A)&&(T=!0),ke.length){for(let B=ke.length-1;B>=0;B--)l-ke[B].born>=2400&&ke.splice(B,1);T=!0,ke.length||(Ce=!0)}u&&Ir(),b&&(T||Ce||k&&l-yn>=ia*So())&&(Ri(),yn=l,Ce=!1,!Zt||zt&&!te||(Zt=!1,Hr())),(k||T||X||!b||Qe&&te&&!$e)&&(xe=!0,In(tr)),ie&&!Ke&&ie.end(l,performance.now()-x)}catch(b){dt=!0,On(b)}};function Oe(){!xe&&Ci()&&(rt=performance.now(),xe=!0,In(tr))}let nr=(l,x)=>{let g=e.getBoundingClientRect();if(!g.width||!g.height)return null;let A=(l-g.left)/g.width,b=(x-g.top)/g.height;return A<-.05||A>1.05||b<-.05||b>1.05?null:[A,1-b]},ao=l=>{R.length&&!$e&&(z.target=l?[l[0],1-l[1]]:null,Oe());let x=Ea(i);if(x==="none"||ko(x)||$e)return Ne=null,void(Ze.target=null);if(cn(x))return Ze.target=l?[l[0],1-l[1]]:null,Ne=null,void Oe();if(x==="trail"){let g=St();return g?(l?g.move(l[0],1-l[1],i.trail.radius,performance.now()):g.leave(),Ne=null,void Oe()):void 0}l?(Ne&&(X=X?{from:X.from,to:l}:{from:Ne,to:l}),Ne=l,Oe()):Ne=null},Si=n.interactionTarget??window,Li={target:Si,move:l=>{l.type==="pointerdown"&&(function(g){if(R.length&&g.button===0&&!(typeof Element<"u"&&g.target instanceof Element&&g.target.closest("button, a, input, select, summary, textarea, label"))){let b=nr(g.clientX,g.clientY);b&&b[0]>=0&&b[0]<=1&&b[1]>=0&&b[1]<=1&&(z.down=!0,Ve(b[0],1-b[1],1))}if(i.tap==="none"||gr(i.tap)||!te||!Yt||$e||Ue||fn()||g.button!==0||typeof Element<"u"&&g.target instanceof Element&&g.target.closest("button, a, input, select, summary, textarea, label"))return;let A=nr(g.clientX,g.clientY);!A||A[0]<0||A[0]>1||A[1]<0||A[1]>1||(i.tap==="surface"?Xa(A[0],1-A[1],1):(ke=[...ke,{x:A[0],y:1-A[1],born:performance.now(),strength:1}].slice(-4),Oe()))})(l);let x=nr(l.clientX,l.clientY);Si===window&&(Li.inside=!!x),ao(x)},leave:()=>{Ne=null,ne?.leave(),z.target&&(z.target=null,Oe()),Ze.target&&(Ze.target=null,Oe())},near:()=>Dt},$t=[Ho(Li)],ro=()=>{let l=Cn();lt(),u&&(ln=!0,Ce=!0),(l||Ce)&&Oe()},oo=s?xr(s.element,ro):()=>{};$t.push(xr(e,ro),()=>oo());let ar=()=>{z.down&&(z.down=!1,Oe())};typeof addEventListener=="function"&&(addEventListener("pointerup",ar,{passive:!0}),addEventListener("pointercancel",ar,{passive:!0}),$t.push(()=>{removeEventListener("pointerup",ar),removeEventListener("pointercancel",ar)})),$t.push(Ps(e,"25% 0px",l=>{Dt=l.isIntersecting,Dt&&(Ce=!0,Oe())})),$t.push(Mr(()=>{to=document.hidden,to||(Ce=!0,Oe())})),$t.push(Tr(()=>{ri=!!ai?.matches,Ce=!0,Oe()})),$t.push(ta(zo,l=>{let x=l.fontfaces??[],g=i.font.split(",").map(fi);x.some(A=>g.includes(fi(A.family)))&&Kr()})),$t.push(Uo(()=>{Dt&&(Ce=!0,Oe())})),Kt(),$t.push(()=>{s=null,u=null,Kt()});let io=l=>{l?.preventDefault(),Ke=!0,y||j(),xe&&zn(tr),xe=!1},so=()=>{Ke=!1,y?a=v.gl:j(),ie?.reset(),W.length=0,ze=null,H=null,U=O=P=null,J=null,ae=[],_=[],de=null,pe=!1,xt=null,ne=null,Ut=!1,En=null,Nn=!1,Tn=null,Gn=!1,Va=null,wt=null,Xe=[],Lt=new Uint8Array(0),Ft=!1,(l=>{vo.delete(l)})(a),_t=void 0,$a=pa=!1,et=null,mt=!1,gt=vt=0,ln=!0;try{bi(),Ce=!0,Oe()}catch(l){On(l)}},Fi={lost:()=>io(),restored:so,rescale:()=>{Cn()&&Oe()},size:()=>[ee,M],bytes:()=>{let l=Me?4:8;return ee*M*4+Tt+(J?J.columns*J.rows*(2*l+(J.glow?16/3:0)):0)+Ie*qe*l*(pe?6:ae.length)+(ne?ne.width*ne.height*4:0)}};y?v.join(Fi):(e.addEventListener("webglcontextlost",io),e.addEventListener("webglcontextrestored",so));let lo=()=>{qt&&(qt.pause(),qt.removeAttribute("src"),qt.load(),qt=null),Ht&&te instanceof HTMLVideoElement&&"cancelVideoFrameCallback"in te&&te.cancelVideoFrameCallback(Ht),Ht=0},co=()=>{We?.close(),We=null},uo=async(l,x=!1)=>{let g=await createImageBitmap(l,{premultiplyAlpha:"none"}),A=[g.width,g.height];if(x)return{element:g,owned:!0,natural:A};let b=(function(k,p,T,B,Y,N,F=8){if(!(T>=16&&B>=16&&k>0&&p>0&&Y>0))return 1;let Q=F/Y/(N==="cover"?Math.min(k/T,p/B):Math.max(k/T,p/B));return Q>.5?1:2**-Math.floor(Math.log2(1/Q))})(g.width,g.height,ee,M,fe.height,i.fit);if(b===1)return{element:g,owned:!0,natural:A};try{return{element:await createImageBitmap(g,{resizeWidth:Math.max(1,Math.round(g.width*b)),resizeHeight:Math.max(1,Math.round(g.height*b)),resizeQuality:"medium",premultiplyAlpha:"none"}),owned:!0,natural:A}}finally{g.close()}},fo=l=>new Promise((x,g)=>{let A=new Image;A.crossOrigin="anonymous",A.decoding="async",A.onload=()=>x({element:A,owned:!1}),A.onerror=()=>g(new Error("The glyph field could not load this image.")),A.src=l}),Ii=(l,x,g)=>{let{element:A,owned:b}=l;if(Ue||g!==zt)return void(b&&A instanceof HTMLVideoElement?(A.pause(),A.removeAttribute("src"),A.load()):b&&A.close());A!==te&&(lo(),co()),qt=b&&A instanceof HTMLVideoElement?A:null,!b||A instanceof HTMLVideoElement||(We=A);let k=A!==te;te=A,Yt=typeof x=="string"||x instanceof HTMLImageElement||x instanceof HTMLVideoElement,Mt=A instanceof HTMLVideoElement?A.videoHeight:A instanceof HTMLImageElement?A.naturalHeight:A.height,Je=l.natural?.[0]??(A instanceof HTMLVideoElement?A.videoWidth:A instanceof HTMLImageElement?A.naturalWidth:A.width),ht=l.natural?.[1]??Mt,kt=!0,k&&(Ct=dn=-1/0),A instanceof HTMLVideoElement&&k&&(p=>{let T=p;if(!T.requestVideoFrameCallback)return;let B=()=>{Ue||te!==p||(kt=!0,Oe(),Ht=T.requestVideoFrameCallback(B))};Ht=T.requestVideoFrameCallback(B)})(A),Ke||ma(),Ce=!0,Oe()},zi=(l,x)=>{Zt&&l===zt&&(Zt=!1,Hr()),On(x)},ho=l=>{let x=++zt;if(!l)return lo(),co(),te=null,Je=ht=Mt=Tt=0,Yt=!1,Ce=!0,Oe(),Promise.resolve();if((g=>!(typeof g=="string"||typeof HTMLImageElement<"u"&&g instanceof HTMLImageElement||g instanceof HTMLVideoElement&&g.readyState<2))(l)){try{Ii({element:l,owned:!1},l,x)}catch(g){zi(x,g)}return Promise.resolve()}return(async g=>{if(typeof g!="string"){if(g instanceof HTMLImageElement){g.complete||await g.decode();let k=g.currentSrc||g.src,p=(()=>{try{return typeof location<"u"&&new URL(k,location.href).origin===location.origin}catch{return!1}})();if(k&&p&&!us&&typeof fetch=="function"&&typeof createImageBitmap=="function"&&!/\.svgz?(\?|#|$)/i.test(k)){let T=null;try{let B=await fetch(k);B.ok&&(T=await B.blob())}catch{us=!0}if(T?.size&&!/svg/i.test(T.type))try{return await uo(T,!0)}catch{}}if(await g.decode().catch(()=>{}),typeof createImageBitmap=="function"&&g.naturalWidth)try{return await uo(g,!0)}catch{}return{element:g,owned:!1}}return g instanceof HTMLVideoElement&&g.readyState<2?new Promise((k,p)=>{g.addEventListener("loadeddata",()=>k({element:g,owned:!1}),{once:!0}),g.addEventListener("error",()=>p(new Error("The glyph field could not load this video.")),{once:!0})}):{element:g,owned:!1}}if(cc.test(g))return new Promise((k,p)=>{let T=document.createElement("video");T.crossOrigin="anonymous",T.muted=!0,T.loop=!0,T.playsInline=!0,T.preload="auto",T.addEventListener("loadeddata",()=>{T.play().catch(()=>{}),k({element:T,owned:!0})},{once:!0}),T.addEventListener("error",()=>p(new Error("The glyph field could not load this video.")),{once:!0}),T.src=g});if(typeof createImageBitmap!="function"||typeof fetch!="function")return fo(g);let A;try{A=await(await fetch(g).then(k=>{if(!k.ok)throw new Error("The glyph field could not load this image.");return k})).blob()}catch(k){if(k instanceof Error&&k.message.startsWith("The glyph field"))throw k;return fo(g)}if(!/svg/i.test(A.type))try{return await uo(A)}catch{}let b=URL.createObjectURL(A);try{return await fo(b)}finally{URL.revokeObjectURL(b)}})(l).then(g=>Ii(g,l,x),g=>zi(x,g))};bi(),lt();let Hi=n.source??null;return Hi?(zt=1,ho(Hi)):Oe(),{canvas:e,ready:ul,get settings(){return i},update(l){let x=i,{element:g,rest:A}=r(l);if("clear"in l&&s?.element!==g?.element?(oo(),s=g,oo=g?xr(g.element,ro):()=>{},Kt()):"clear"in l&&(s=g,Kt()),"clear"in l){let T=o(l.clear)?l.clear:null;T!==u&&(u=T,ln=!0,Ce=!0,Kt(),Oe())}i=La(g?{...A,clear:i.clear}:A,i),lt(),l.label&&e.setAttribute("aria-label",l.label),i.maxPixelRatio!==x.maxPixelRatio&&Cn(),i.charset===x.charset&&i.cellSize===x.cellSize&&i.cellAspect===x.cellAspect&&i.font===x.font&&i.fontWeight===x.fontWeight&&i.glyphScale===x.glyphScale||(Yr(),Kr()),i.levels!==x.levels&&Jr(),i.scope===x.scope||Ke||(Zr(),dn=performance.now()),i.depth===x.depth&&i.tap===x.tap||Ke||Vr(),((!!x.fluid&&Ea(x)==="fluid")!==Or()||i.fluid&&x.fluid&&i.fluid.resolution!==x.fluid.resolution)&&li(),"source"in l&&ho(l.source??null),"live"in l&&(Qe=!!l.live),"effects"in l&&(m=l.effects??[]);let b=V();var k,p;p=R,(k=b).length===p.length&&k.every((T,B)=>T===p[B])?i.mark===x.mark&&i.surface===x.surface&&Gr(i)===ha||Ke||(O&&!y&&a.deleteProgram(O.program),qa=Vn.indexOf(i.mark),ha=Gr(i),Ka=wr.indexOf(i.surface),O=fa(Po(qa,ha,Ka))):(no(b),Ke||(Ja(),Vr())),Ce=!0,Oe()},setSource:ho,pointer(l,x=0){if(l===null)return void ao(null);let g=e.getBoundingClientRect();ao(nr(g.left+l,g.top+x))},redraw(){if(!(Ue||Ke||dt)&&ee){if(!Zt&&$n(e))return Ce=!0,void Ar(e,Di);try{Qr(!(Zt&&(y?v.canCompileInParallel:Le)))&&(!Qe||!te||te instanceof HTMLVideoElement||ma(),Ri(),Zt||(Ce=!1))}catch(l){dt=!0,On(l)}}},pulse(l={}){if(Ue||fn())return;let x=e.getBoundingClientRect();if(!x.width||!x.height)return;let g=l.x??x.width/2,A=l.y??x.height/2;if(l.element){let k=l.element.getBoundingClientRect();g=k.left+k.width/2-x.left,A=k.top+k.height/2-x.top}let b=Math.max(0,Math.min(2,l.strength??1));Ve(g/x.width,A/x.height,b),gr(i.tap)||(i.tap==="surface"&&te&&Yt?Xa(g/x.width,A/x.height,b):(ke=[...ke,{x:g/x.width,y:A/x.height,born:performance.now(),strength:b}].slice(-4),Oe()))},play(){$e=!1,te instanceof HTMLVideoElement&&te.play().catch(()=>{}),Ce=!0,Oe()},pause(){$e=!0,te instanceof HTMLVideoElement&&te.pause()},resize(){Cn()&&Oe()},destroy(){if(!Ue){if(Ue=!0,y||Mo--,xe&&zn(tr),xe=!1,$t.forEach(l=>l()),He.forEach(l=>l()),y?v.leave(Fi):(e.removeEventListener("webglcontextlost",io),e.removeEventListener("webglcontextrestored",so)),lo(),co(),te=null,!Ke)if(Nr(),Ur(),a.deleteTexture(D),xt&&a.deleteTexture(xt),En&&a.deleteTexture(En),Tn&&a.deleteTexture(Tn),Rn?.dispose(),_t?.dispose(),pn&&a.deleteTexture(pn),kn&&a.deleteTexture(kn),et&&a.deleteTexture(et),y)v.releaseAtlas(H,jr),de?.release();else{a.deleteTexture(G);for(let l of[U,O,P])l&&a.deleteProgram(l.program);de?.dispose(),W.forEach(l=>a.deleteShader(l)),Te&&a.deleteVertexArray(Te),K&&a.getExtension("WEBGL_lose_context")?.loseContext()}H=null}}}}var hc="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",ka=(function(e,n){let t=new Int8Array(128).fill(-1);for(let c=0;c<64;c++)t[hc.charCodeAt(c)]=c;let r=Math.ceil(14*n/8),o=new Uint8Array(r),s=0;for(let c=0;c<e.length&&s<r;c+=4){let h=63&t[e.charCodeAt(c)],f=63&t[e.charCodeAt(c+1)],w=c+2<e.length&&e.charCodeAt(c+2)!==61?63&t[e.charCodeAt(c+2)]:0,E=c+3<e.length&&e.charCodeAt(c+3)!==61?63&t[e.charCodeAt(c+3)]:0;o[s++]=h<<2|f>>>4,s<r&&(o[s++]=(15&f)<<4|w>>>2),s<r&&(o[s++]=(3&w)<<6|E)}let u=new Uint16Array(n),i=0;for(let c=0;c<n;c++){let h=i>>3,f=7&i,w=o[h]>>>f|o[h+1]<<8-f;f>2&&(w|=o[h+2]<<16-f),u[c]=16383&w,i+=14}return u})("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",16384);ka.length;var Ba,dc=/\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i,ps=null;function pc(){if(Ba!==void 0)return Ba;try{let e=typeof OffscreenCanvas=="function"?new OffscreenCanvas(1,1).getContext("webgl2"):null;Ba=typeof Worker=="function"&&typeof HTMLCanvasElement=="function"&&"transferControlToOffscreen"in HTMLCanvasElement.prototype&&typeof createImageBitmap=="function"&&typeof URL.createObjectURL=="function"&&!!e,e?.getExtension("WEBGL_lose_context")?.loseContext()}catch{Ba=!1}return Ba}function ms(e){let n=e.clear,t=typeof HTMLElement=="function"&&(n instanceof HTMLElement||!!n&&typeof n=="object"&&n.element instanceof HTMLElement),r=!!n&&typeof n=="object"&&typeof n.rects=="function",o=e.interactionTarget;return!(e.effects?.length||ko(e.hover)||gr(e.tap)||t||r||o!=null&&o!==window)}var mr=e=>{let{source:n,onError:t,effects:r,interactionTarget:o,worker:s,label:u,...i}=e;return i};function mc(e,n){if(!pc()||!ms(n))return null;let t={...n},r=La(mr(t)),o=null,s="",u=!1,i=!1,c=null,h=[],f=(M,$=[])=>{if(c||u)for(let Ae of $)Ae.close?.();else o&&i?o.postMessage(M,$):h.push({message:M,transfer:$})},w,E,v=new Promise((M,$)=>{w=M,E=$});v.catch(()=>{});let d=M=>{t.onError?t.onError(M):typeof console<"u"&&console.error(M)};e.setAttribute("role","img"),e.setAttribute("aria-label",t.label??"ASCII artwork"),e.dataset.renderer="glyph-field";let y=()=>{let M=e.getBoundingClientRect();return[e.clientWidth||M.width,e.clientHeight||M.height,M.left,M.top]},C=!0,a=()=>({reducedMotion:typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches,darkScheme:typeof matchMedia=="function"&&matchMedia("(prefers-color-scheme: dark)").matches}),j=!1,Re=()=>{j||(j=!0,requestAnimationFrame(()=>{j=!1,f({type:"box",box:y()})}))},K=[xr(e,Re),Ps(e,"25% 0px",M=>{C=M.isIntersecting,f({type:"visible",value:C})}),Mr(()=>f({type:"hidden",value:document.hidden})),Tr(()=>f({type:"media",...a()})),Qo(()=>f({type:"media",...a()}))],ie=()=>Re(),Pe=M=>f({type:"pointer",event:M.type,clientX:M.clientX,clientY:M.clientY,pointerType:M.pointerType,buttons:M.buttons}),Me=()=>f({type:"pointer",event:"pointerleave",clientX:0,clientY:0});addEventListener("scroll",ie,{passive:!0,capture:!0}),addEventListener("resize",ie,{passive:!0}),addEventListener("pointermove",Pe,{passive:!0,capture:!0}),addEventListener("pointerdown",Pe,{passive:!0,capture:!0}),document.addEventListener("pointerleave",Me),K.push(()=>{removeEventListener("scroll",ie,{capture:!0}),removeEventListener("resize",ie),removeEventListener("pointermove",Pe,{capture:!0}),removeEventListener("pointerdown",Pe,{capture:!0}),document.removeEventListener("pointerleave",Me)});let Le,G=null,D=0,U=!1,O=!1,P=0,H=async(M,$,Ae)=>{let fe=await M;Ae!==D||u?fe.close():($&&i&&!c&&(O=!0,P=performance.now()),f({type:"frame",frame:fe,streaming:$},[fe]))},J=(M,$)=>{if(U||$!==D||O&&performance.now()-P<500||M instanceof HTMLVideoElement&&M.readyState<2)return;let Ae;U=!0;try{Ae=M instanceof HTMLVideoElement&&typeof VideoFrame=="function"?new VideoFrame(M):createImageBitmap(M)}catch{return void(U=!1)}H(Ae,!0,$).finally(()=>{U=!1})},ae=()=>{G?.(),G=null},_=(M,$)=>{let Ae=0,fe=!1,Ee=()=>{fe||(J(M,$),Ie())},Ie=()=>{Ae="requestVideoFrameCallback"in M?M.requestVideoFrameCallback(Ee):requestAnimationFrame(Ee)};Ie(),G=()=>{fe=!0,"cancelVideoFrameCallback"in M?M.cancelVideoFrameCallback(Ae):cancelAnimationFrame(Ae)}},de=null,pe=()=>{de&&(de.pause(),de.removeAttribute("src"),de.load(),de=null)},Te=null,ze=async M=>{if(c)return c.setSource(M);let $=++D;if(ae(),pe(),Te=null,!M)return Le=void 0,void f({type:"url",url:null});if(typeof M=="string"&&!dc.test(M))return Le=new URL(M,document.baseURI).href,void f({type:"url",url:Le});if(Le=void 0,typeof M=="string"){let Ae=document.createElement("video");return Object.assign(Ae,{crossOrigin:"anonymous",muted:!0,loop:!0,playsInline:!0,preload:"auto"}),await new Promise((fe,Ee)=>{Ae.addEventListener("loadeddata",()=>fe(),{once:!0}),Ae.addEventListener("error",()=>Ee(new Error("The glyph field could not load this video.")),{once:!0}),Ae.src=M}).catch(fe=>{d(fe)}),$!==D?(Ae.removeAttribute("src"),void Ae.load()):(de=Ae,Ae.play().catch(()=>{}),void _(Ae,$))}if(M instanceof HTMLVideoElement)_(M,$);else if(M instanceof HTMLCanvasElement)t.live?(Te=M,((Ae,fe)=>{let Ee=0,Ie=()=>{Ee=requestAnimationFrame(Ie),C&&!document.hidden&&J(Ae,fe)};Ee=requestAnimationFrame(Ie),G=()=>cancelAnimationFrame(Ee)})(M,$)):await H(createImageBitmap(M),!1,$);else if(M instanceof HTMLImageElement){try{await M.decode()}catch{}await H(createImageBitmap(M),!1,$)}else await H(createImageBitmap(M),!1,$)},W=()=>{if(!u&&!c){for(let{transfer:M}of h)for(let $ of M)$.close?.();h.length=0;try{c=Us(e,{...t,worker:!1}),c.ready.then(w,E)}catch(M){E(M),d(M)}}};(ps??(ps=import("./asciify-ZTPMX5W2.js").then(({default:M})=>M||null,()=>null))).then(M=>{if(u)return;if(!M)return void W();try{s=URL.createObjectURL(new Blob([M],{type:"text/javascript"})),o=new Worker(s)}catch{return void W()}let $=o,Ae=setTimeout(()=>{i||($.terminate(),o=null,W())},1e4);$.onerror=fe=>{fe.preventDefault(),i?d(new Error("The glyph field worker stopped.")):(clearTimeout(Ae),$.terminate(),o=null,W())},$.onmessage=({data:fe})=>{if(fe.type==="loaded"){if(clearTimeout(Ae),u)return;let Ee;try{Ee=e.transferControlToOffscreen()}catch{return $.terminate(),o=null,void W()}i=!0,$.postMessage({type:"init",canvas:Ee,options:mr(t),ratio:globalThis.devicePixelRatio||1,box:y(),hidden:document.hidden,visible:C,...a(),streaming:!!Te||!!G,url:Le},[Ee]);for(let{message:Ie,transfer:qe}of h.splice(0))$.postMessage(Ie,qe)}else if(fe.type==="took")O=!1;else if(fe.type==="ready")w();else if(fe.type==="error")d(new Error(String(fe.message)));else if(fe.type==="atlas"||fe.type==="shapes")(async Ee=>{let Ie=document.fonts,qe=Ee.settings;try{await Ie?.load(`${qe.fontWeight} 16px ${qe.font}`,qe.charset)}catch{}if(!u&&!c)if(Ee.type==="atlas"&&Ee.layout){let{image:_e}=Br(qe,Ee.layout,!1),te=await createImageBitmap(_e);_e.width=_e.height=1,f({type:"atlas",key:Ee.key,image:te},[te])}else{let _e=Hs(qe);f({type:"shapes",key:Ee.key,data:_e},[_e.buffer])}})(fe);else if(fe.type==="blue-noise"){let Ee=Ca.blueNoise();if(Ee){let Ie=Ee.data.slice();f({type:"blue-noise",size:Ee.size,data:Ie},[Ie.buffer])}}}}),t.source!=null&&ze(t.source);let ee=(M,...$)=>{c?c[M](...$):f({type:"call",method:M,args:$})};return{canvas:e,ready:v,get settings(){return c?c.settings:r},update(M){if(c)return void c.update(M);ms({...t,...M})||d(new Error("This change needs the page (effects, an element clear zone or another interaction target); the field in a worker leaves it out.")),t={...t,...M},r=La(mr(t));let $=mr(M);f({type:"update",options:$}),"source"in M?ze(M.source??null):"live"in M&&Te===null&&t.live&&ze(t.source??null)},setSource:M=>(t={...t,source:M},ze(M)),pointer(M,$){ee("pointer",M,$)},redraw(){Te&&(U=!1,O=!1,J(Te,D)),ee("redraw")},pulse(M={}){let{element:$,...Ae}=M;if($){let fe=$.getBoundingClientRect(),Ee=e.getBoundingClientRect();ee("pulse",{...Ae,x:fe.left+fe.width/2-Ee.left,y:fe.top+fe.height/2-Ee.top})}else ee("pulse",Ae)},play(){ee("play")},pause(){ee("pause")},resize(){c?c.resize():f({type:"box",box:y()})},destroy(){if(u)return;c&&c.destroy(),f({type:"destroy"}),u=!0,D++,ae(),pe(),K.forEach($=>$());let M=o;M&&setTimeout(()=>M.terminate(),1e3),s&&URL.revokeObjectURL(s)}}}var To=null;function Os(e,n={}){if(n.worker){let t=mc(e,n);if(t)return t}return Us(e,n)}Ca.blueNoise=function(){if(!To){let e=new Uint8Array(ka.length),n=255/ka.length;for(let t=0;t<ka.length;t++)e[t]=Math.min(255,Math.round((ka[t]+.5)*n));To={size:128,data:e}}return To};var Ko={standard:{label:"Classic ASCII",chars:" .:-=+*#%@"},asciify:{label:"Asciify",chars:" .:-=+YCIFSA#@"},minimal:{label:"Minimal",chars:" .:+"},detailed:{label:"Detailed",chars:" .,:;-~=+*xX#%@"},letters:{label:"Letters",chars:" .liLTYCFSAWM"},technical:{label:"Technical",chars:" ._:;+/>=][{}*$#@"},blocks:{label:"Tonal blocks",chars:" \u2591\u2592\u2593\u2588"},braille:{label:"Braille",chars:" \u2801\u2803\u2807\u2847\u28C7\u28E7\u28F7\u28FF"},fish:{label:"Fish",chars:" .'-,:;txoSX%#8@"},kanji:{label:"Kanji (Japanese)",chars:" \u4E00\u4E8C\u4EBA\u5C0F\u5927\u4E2D\u65E5\u672C\u76EE\u7530\u9577\u9593\u8A9E\u66F8\u66DC\u9A5A\u9727"},bars:{label:"Bars",chars:" \u2581\u2582\u2583\u2584\u2585\u2586\u2587\u2588"},quadrants:{label:"Quadrants",chars:" \u2597\u259A\u2599\u2588"},katakana:{label:"Katakana (half-width)",chars:" \uFF65\uFF70\uFF86\uFF89\uFF9D\uFF72\uFF7C\uFF98\uFF71\uFF9C\uFF82\uFF8A\uFF7B\uFF88\uFF99\uFF8E"},matrix:{label:"Matrix",chars:" \uFF65\uFF70:1\uFF86\uFF897\uFF72\uFF7C\uFF982\uFF71\uFF825\uFF8A\uFF7B9\uFF880\uFF8E"},dots:{label:"Dots",chars:" \xB7\u2219\u2022\u25CB\u25CE\u25C9\u25CF"},geometric:{label:"Geometric",chars:" \xB7\u25E6\u25AB\u25B3\u25C7\u25CB\u25A1\u25CE\u25AA\u25B2\u25C6\u25C9\u25CF\u25A0"},math:{label:"Math",chars:" \xB7\u2236\u2234\xF7\xD7\u2248\u221E\u222B\xB1\u2260\u2261\u2211\u2208\u2295\u2200\u2207\u220F"},stars:{label:"Stars",chars:" \xB7\u22C6\u2727\u2606\u2726\u2736\u2605\u2737\u2738\u2739\u273A"},circuit:{label:"Circuit",chars:" \u2576\u2508\u254C\u2500\u2502\u2550\u253C\u256A\u256B\u254B\u256C"},numbers:{label:"Numbers",chars:" 7132456980"},binary:{label:"Binary",chars:" 01"},bourke:{label:"70 levels (Paul Bourke)",chars:" .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$"},terminal:{label:"Terminal",chars:" .-=o#@"}};function gc(e){if(e)return Object.prototype.hasOwnProperty.call(Ko,e)?Ko[e].chars:e.startsWith(" ")?e:" "+e}var vc=/^[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]|^[\u{20000}-\u{3fffd}]/u,Wc=e=>vc.test(e),Vc='"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", YuGothic, "Noto Sans JP", "Noto Sans CJK JP", Meiryo, sans-serif',xc={ascii:{mark:"glyph",charset:" .:-=+*#%@"},blocks:{mark:"glyph",charset:" \u2591\u2592\u2593\u2588"},braille:{mark:"glyph",charset:" \u2801\u2803\u2807\u2847\u28C7\u28E7\u28F7\u28FF"},dots:{mark:"dot"},lines:{mark:"glyph",charset:" -\u2550\u256A\u256C"},cross:{mark:"glyph",charset:" \xB7+xX#"},diagonal:{mark:"glyph",charset:" /\u2571\u2573"},diamond:{mark:"glyph",charset:" \xB7\u25C7\u25C8\u25C6"},mixed:{mark:"glyph",charset:" .:+/\u25C7#@"},pixel:{mark:"pixel"},mosaic:{mark:"mosaic"},lego:{mark:"lego"},voxel:{mark:"voxel"},disco:{mark:"disco"},dither:{mark:"dither"},hex:{mark:"hex"},led:{mark:"led"},cmyk:{mark:"cmyk"},stipple:{mark:"stipple"},engraving:{mark:"engraving"},crosshatch:{mark:"crosshatch"},woodblock:{mark:"woodblock"},risograph:{mark:"risograph"},pointillism:{mark:"pointillism"}};var wc=/\p{L}/u,bc=new Set(Object.values(Ko).map(e=>e.chars));var yc=new Set(["glyph","inlay"]),za=e=>yc.has(e??"glyph"),Ac=e=>({cellSize:Math.max(7,e.cellSize??8),cellAspect:.62,glyphScale:.9}),Ks=new WeakSet,Zc=e=>{Ks.add(e)},Vo=e=>e&&!Ks.has(e)?e.current.charset:void 0;function Zo(e,n){let t=gc(n);if(!t)return e;if(za(e.mark))return{...e,charset:t,...Wo(t,e)};let r={...e,...Ac(e)};return{...r,mark:"glyph",charset:t,...Wo(t,r)}}var Pr=null;var Ns=new Set;var Gs=12,pt=new Set,on=null,Qa=null,Rr=0,Ha=-1e9,Cr=0,Dr=0,Xo=!1,Yo=!1,Ec=()=>{let e=Qa?.timeline?.currentTime;return typeof e=="number"?e:null};var qo=()=>typeof performance<"u"?performance.now():Date.now(),_o=()=>typeof innerHeight=="number"?innerHeight:0;function Lr(e,n=e.getBoundingClientRect()){if(e.isConnected===!1||typeof e.getClientRects=="function"&&e.getClientRects().length===0)return 1/0;let t=n.bottom<0?-n.bottom:n.top-_o();return t>0?t:0}function Mc(){try{let e=Qa?.querySelectorAll?.("dialog:modal");return e?.length?e[e.length-1]:null}catch{return null}}var Tc=1e8;function Js(e,n){if(e.eager)return void(e.wanted=!0);let t=_o(),r=Lr(e.host,n);!t||r<=2*t?e.wanted=!0:r>3*t&&(e.wanted=!1)}function Bc(e){let n=!1;for(let t of e)if(t?.target)for(let r of pt)r.host===t.target&&(Js(r,t.boundingClientRect??void 0),n=!0);n&&ra()}var js=()=>ra(),Fr=0,Sr=0,Xs=()=>{let e=typeof scrollY=="number"?scrollY:0;e!==Sr&&(Fr=e>Sr?1:-1),Sr=e};function Pc(e,n){return!n||!Fr||e.getBoundingClientRect().top>0==Fr>0?n:2*n}var kr=null,Ws=e=>{kr!==e&&(kr?.removeEventListener?.("close",js,!0),kr?.removeEventListener?.("scroll",Xs,!0),e?.addEventListener?.("close",js,!0),e?.addEventListener?.("scroll",Xs,{capture:!0,passive:!0}),kr=e)},Jo=new WeakSet,na=0;function $o(){na||typeof requestIdleCallback!="function"||(na=requestIdleCallback(kc,{timeout:2e3}))}function kc(e){na=0;let n=[...pt].filter(t=>!t.live&&t.prewarm&&!Jo.has(t)).sort((t,r)=>Lr(t.host)-Lr(r.host));for(let t of n){if(e.timeRemaining()<2&&!e.didTimeout)return void $o();Jo.add(t);try{t.prewarm()}catch{}}}function Rc(e){Qa!==e.doc&&(Qa=e.doc,pt.clear(),Rr=Cr=Dr=Fr=0,Ha=-1e9,Sr=typeof scrollY=="number"?scrollY:0),Ws(Qa),pt.add(e);let n=(function(){let t=typeof IntersectionObserver=="function"?IntersectionObserver:null;if(!t)return null;if(on?.ctor!==t){on?.list.forEach(r=>r.disconnect()),on={ctor:t,list:["200% 0px","300% 0px","0px"].map(r=>new t(Bc,{rootMargin:r}))};for(let r of pt)on.list.forEach(o=>o.observe(r.host))}return on.list})();n?.forEach(t=>t.observe(e.host)),n?Js(e):e.wanted=!0,ra(),e.live||$o()}function ra(e=!1){if(Xo)Yo=!0;else{Xo=!0;try{do{Yo=!1;let n=qo(),t=Ec();(e||(t===null?n-Ha>16||n<Ha:t!==Ha))&&(Ha=t??n,Cr=Dr=0);for(let d of pt)d.host.isConnected===!1&&(d.wanted=!1);for(let d of pt)d.live&&!d.wanted&&d.release();let r=[...pt].filter(d=>d.live&&!d.shared),o=Mc(),s=d=>!!o&&!o.contains(d.host),u=d=>Lr(d.host)+(s(d)?Tc:0),i=d=>d.eager&&!s(d),c=()=>r.filter(d=>d.live&&!d.shared).map(d=>[d,u(d)+(i(d)?0:1e9)]).sort((d,y)=>y[1]-d[1]);for(let d=r.length-Gs,y=d>0?c():[];d>0;d--)y.shift()?.[0].release();let h=Cs(),f=1*_o(),w=()=>[...pt].filter(d=>d.live&&d.shared&&u(d)>f).sort((d,y)=>u(y)-u(d));if(h?.overBudget)for(let d of w()){if(!h.overBudget)break;d.release()}let E=[...pt].filter(d=>d.wanted&&!d.live).map(d=>[d,d.eager?-1:u(d)]).map(([d,y])=>[d,y,y>0?Pc(d.host,y):y]).sort((d,y)=>d[2]-y[2]),v=0;for(let[d,y]of E){if(!pt.has(d)||d.live)continue;if(h&&!h.roomy){let a=w()[0];if(!a||u(a)<=u(d)||(a.release(),!h.roomy))break}if(!d.eager&&(Cr>=4||Dr>=2)&&(!e||v)){Rr||(Rr=requestAnimationFrame(()=>{Rr=0,ra(!0)}));break}if(r.filter(a=>a.live&&!a.shared).length>=Gs){let a=c()[0]?.[0];if(!a||(i(a)?!d.eager||u(a)<=u(d):!d.eager&&u(a)<=y))break;a.release()}let C=qo();d.mount(),Cr+=qo()-C,v++,d.eager||Dr++,d.live&&!d.shared&&r.push(d)}}while(Yo)}finally{Xo=!1}}}var Vs='ui-monospace, "SF Mono", Menlo, Consolas, monospace',Ys=new Map,Cc=".:-=+*#%@";function Dc(e,n=Vs){let t=`${n}\0${e}`,r=Ys.get(t);if(r)return r;let o={max:1,mean:1};try{let s=typeof document>"u"?null:Object.assign(document.createElement("canvas"),{width:48,height:48}).getContext("2d",{willReadFrequently:!0});if(s&&typeof s.getImageData=="function"){s.font=`500 36px ${n}`,s.textAlign="center",s.textBaseline="middle";let u=E=>{s.clearRect(0,0,48,48),s.fillStyle="#000",s.fillText(E,24,25);let v=s.getImageData(0,0,48,48).data,d=0;for(let y=3;y<v.length;y+=4)d+=v[y];return d/255},i=E=>[...E].filter(v=>v.trim()).map(u),c=E=>E.reduce((v,d)=>v+d,0)/Math.max(1,E.length),h=i(e),f=i(Cc),w=u("@");h.length&&w>0&&c(f)>0&&(o={max:Math.max(...h)/w,mean:c(h)/c(f)})}}catch{}return Ys.set(t,o),o}function Wo(e,n){let{max:t,mean:r}=Dc(e,n.font??Vs),o=n.glyphScale??.8,s=n.gamma??1,u=n.fontWeight??500;return t>1.15?{glyphScale:Math.max(.3,o*Math.max(.62,t**-.36)),gamma:s,fontWeight:u}:r>1.5?{glyphScale:Math.max(.3,o*r**-.25),gamma:s,fontWeight:u}:t<.85?{glyphScale:Math.min(1.6,o*Math.min(1.3,t**-.3)),gamma:s,fontWeight:t<.6?Math.max(u,700):u}:{glyphScale:o,gamma:s,fontWeight:u}}var aa=new WeakMap;function Zs(e,n){for(let t of aa.get(e)?.keys()??[])t.getAttribute("src")!==n&&(t.src=n)}function _s(e){let n=aa.get(e);aa.delete(e),n?.forEach(t=>t())}function ei(e,n,t,r,o){let s=document.createElement("img");s.alt="",s.decoding="async",s.setAttribute("aria-hidden","true"),s.style.cssText=`${t};object-fit:cover`,s.style.opacity="1",s.dataset.asciiPoster="",s.src=n;let u=e.style.getPropertyValue("position"),i=typeof getComputedStyle=="function"&&getComputedStyle(e).position==="static";i&&e.style.setProperty("position","relative");let c=e.style.getPropertyValue("isolation"),h=/z-index:\s*-1/.test(t)&&typeof getComputedStyle=="function"&&getComputedStyle(e).isolation==="auto";h&&e.style.setProperty("isolation","isolate"),o?.parentElement===e?e.insertBefore(s,o):e.appendChild(s);let f=!1,w=()=>{f||(f=!0,s.remove(),aa.get(r)?.delete(s),i&&(u?e.style.setProperty("position",u):e.style.removeProperty("position")),h&&(c?e.style.setProperty("isolation",c):e.style.removeProperty("isolation")))},E=aa.get(r)??new Map;return E.set(s,w),aa.set(r,E),{show(v){s.style.opacity=v?"1":"0"},remove:w}}function qs(e){let n=document.createElement("canvas");for(let t of e.getAttributeNames?.()??[])t!=="width"&&t!=="height"&&n.setAttribute(t,e.getAttribute(t));return n.style.cssText=e.style.cssText,Object.assign(n.dataset,e.dataset),e.replaceWith?e.replaceWith(n):e.parentElement&&(e.parentElement.insertBefore(n,e),e.remove()),n}function $s(e){let{host:n,kit:t}=e,r,o=e.canvas,s=null,u=!1,i=!1,c=!1,h=!1,f={},w={},E=e.source,v=!1,d={},y=null,C=null,a=!1,j=null,Re=()=>{},K=!e.ownPoster&&t?.current.poster?ei(n,t.current.poster,e.place,t,o):null,ie=()=>{if(!Pr||t?.current.globalLook===!1||t?.current.charset||!za(w.mark)&&!e.glyphs||w.glyphOrder!=="scatter"&&!bc.has(w.charset??"")&&wc.test(w.charset??""))return;let P=Pr.style?xc[Pr.style]:void 0,H=P?.mark??(za(w.mark)?w.mark??"glyph":"glyph"),J=za(H)?Pr.charset||(P&&"charset"in P?P.charset:void 0):void 0;return P||J?{mark:H,charset:J}:void 0},Pe=()=>({...e.glyphs?Object.fromEntries(Object.keys(e.glyphs()).map(P=>[P,w[P]]).filter(([,P])=>P!==void 0)):{},mark:w.mark??"glyph",charset:w.charset??" .,:-=+*#%@",glyphScale:w.glyphScale??.8,gamma:w.gamma??1,fontWeight:w.fontWeight??500}),Me=P=>{if(!P.charset)return{...Pe(),mark:P.mark};let H=e.glyphs&&!za(w.mark)?e.glyphs():{};return{...H,mark:P.mark,charset:P.charset,...Wo(P.charset,{...w,...H})}},Le=()=>{let P=ie(),H=P&&`${P.mark}\0${P.charset??""}`;return H===r?null:(r=H,P?Me(P):Pe())},G={host:n,doc:document,eager:t?.current.lazy===!1,wanted:!1,live:!1,poster:!!K||!!e.ownPoster,mount(){if(i||s)return;u&&(o=e.canvas=qs(o)),u=!0,w={...e.options(),...f},r=void 0;let P=Le(),H;try{H=Os(o,{...w,...P,...E===void 0?{}:{source:E},onError:()=>{s===H&&D()}})}catch{return void D()}s=H,G.live=!0,G.shared=Ss(o);let J=o;if(G.shared)Re=()=>{};else{let ae=0,_=()=>{s===H&&(K?.show(!0),clearTimeout(ae),ae=setTimeout(()=>{s===H&&o===J&&(G.release(),ra())},1e3))},de=()=>{clearTimeout(ae),requestAnimationFrame(()=>requestAnimationFrame(()=>{s===H&&K?.show(!1)}))};J.addEventListener?.("webglcontextlost",_),J.addEventListener?.("webglcontextrestored",de),Re=()=>{clearTimeout(ae),J.removeEventListener?.("webglcontextlost",_),J.removeEventListener?.("webglcontextrestored",de)}}v&&H.pause(),H.ready.then(()=>{s===H&&(a=!0,K?.show(!1),y?.(),y=C=null)},()=>{}),e.onMount?.(H,o)},release(){if(!s)return;let P=s;s=null,G.live=!1,a=!1,Re(),j?.clear(),j=null,d=P.settings,P.destroy(),G.shared?i||(o.width=o.width,u=!1):((H=>{try{let J=H.getContext("webgl2");J&&!J.isContextLost?.()&&J.getExtension("WEBGL_lose_context")?.loseContext()}catch{}})(o),i||(o=e.canvas=qs(o),u=!1)),K?.show(!0),e.onRelease?.()},prewarm(){if(i||s)return;w={...e.options(),...f};let P=ie();Qs(o,{...w,...P?Me(P):{}})}};function D(){c||(c=!0,U(),h||e.onFail())}function U(){i||(i=!0,G.release(),(function(P){pt.delete(P)&&([...pt].some(H=>H.host===P.host)||on?.list.forEach(H=>H.unobserve(P.host)),!pt.size&&on&&(on.list.forEach(H=>H.disconnect()),on=null),pt.size||(Ws(null),na&&typeof cancelIdleCallback=="function"&&cancelIdleCallback(na),na=0),ra())})(G),Ns.delete(O),o.remove(),c?K?.show(!0):K?.remove())}let O={relook(){s||(_=>{Jo.delete(_),pt.has(_)&&$o()})(G);let P=Le();if(!P||!s)return;let H=s,J=a&&!(t?.current.reducedMotion??(typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches));j?.clear(),j=null,J&&(H.redraw(),j=(function(_,de){if(!_.width||!_.height||typeof document>"u")return null;let pe=document.createElement("canvas");pe.width=_.width,pe.height=_.height;let Te=pe.getContext("2d");if(!Te||typeof pe.animate!="function")return null;try{Te.drawImage(_,0,0)}catch{return null}pe.setAttribute("aria-hidden","true"),pe.dataset.asciiSweep="",pe.style.cssText=de;let ze=document.createElement("span"),W,ee;ze.setAttribute("aria-hidden","true"),ze.dataset.asciiSweep="",ze.style.cssText=`${de};right:auto;width:2px;margin-left:-1px;opacity:0;background:var(--ascii-sweep, #f3ba32);box-shadow:0 0 10px 1px color-mix(in srgb, var(--ascii-sweep, #f3ba32) 40%, transparent)`,_.after(pe,ze);let M=()=>{W?.cancel(),ee?.cancel(),pe.remove(),ze.remove()};return{clear:M,reveal(){if(!pe.isConnected)return;let $={duration:200,delay:40,easing:"cubic-bezier(.23,1,.32,1)",fill:"both"};W=pe.animate([{clipPath:"inset(0% 0% 0% 0%)"},{clipPath:"inset(0% 0% 0% 100%)"}],$);let Ae=_.clientWidth||_.getBoundingClientRect().width;ee=ze.animate([{transform:"translateX(0px)",opacity:.35},{opacity:.35,offset:.7},{transform:`translateX(${Ae}px)`,opacity:0}],$),W.onfinish=M}}})(o,e.place)),H.update(P);let ae=j;ae&&requestAnimationFrame(()=>requestAnimationFrame(()=>{j===ae&&s===H?ae.reveal():ae.clear()}))}};return{field:{get canvas(){return o},get ready(){return s?s.ready:C??(C=new Promise(P=>{y=P}))},get settings(){return s?.settings??d},update(P){if(f={...f,...P},w={...w,...P},!s)return;let H=Le(),J=ie();s.update(J?{...P,...Me(J)}:H?{...P,...H}:P)},setSource:P=>(E=P,s?s.setSource(P):Promise.resolve()),pointer(P,H){s?.pointer(P,H)},redraw(){s?.redraw()},pulse(P){s?.pulse(P)},play(){v=!1,s?.play()},pause(){v=!0,s?.pause()},resize(){s?.resize()},destroy(){U()}},get canvas(){return o},get live(){return!!s},get failed(){return c},start(){Ns.add(O),h=!0;try{Rc(G)}finally{h=!1}},destroy:U}}var t0=()=>jo();var Ua=(e,n=0,t=1)=>Math.min(t,Math.max(n,e));var n0=(e,n,t)=>{let r=Ua((t-e)/(n-e));return r*r*(3-2*r)};function oa(e,n,t,r){let o=(s,u,i)=>3*u*s*(1-s)**2+3*i*s*s*(1-s)+s**3;return s=>{if(s<=0)return 0;if(s>=1)return 1;let u=0,i=1,c=s;for(let h=0;h<22;h++)c=(u+i)/2,o(c,e,t)<s?u=c:i=c;return o(c,n,r)}}var Sc=oa(.16,1,.3,1),Lc={linear:e=>e,house:Sc,ease:oa(.25,.1,.25,1),"ease-in":oa(.42,0,1,1),"ease-out":oa(0,0,.58,1),"ease-in-out":oa(.42,0,.58,1)};function Fc(e){if(typeof e=="function")return o=>{let s=e(o);return Number.isFinite(s)?s:o};if(typeof e!="string")return null;let n=Lc[e.trim()];if(n)return n;let t=/^cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)$/.exec(e.trim());if(t){let[o,s,u,i]=t.slice(1).map(Number);if([o,s,u,i].every(Number.isFinite))return oa(Ua(o),s,Ua(u),i)}let r=/^steps\(\s*(\d+)\s*\)$/.exec(e.trim());if(r){let o=Math.max(1,Number(r[1]));return s=>Math.min(1,Math.ceil(Ua(s)*o)/o)}return null}var el,ti=null;var tl=new WeakMap;function nl(e){let n=typeof performance>"u"?Date.now():performance.now();if(!e)return n;let t=e.current.timing?.speed,r=typeof t=="number"&&Number.isFinite(t)?Math.min(8,Math.max(0,t)):1,o=tl.get(e);return o||(o={real:n,virtual:n},tl.set(e,o)),o.virtual+=(n-o.real)*r,o.real=n,o.virtual}function al(e,n,t){let r=ti;ti=Fc(e?.current.timing?.ease);try{let o=e?.current.draw;return typeof o!="function"?t(n):!!o(n,s=>t(s??n))}finally{ti=r}}var sn,Ic=()=>typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;var rl={scene:"none",background:"transparent",color:"ink",levels:"none",fit:"cover",focus:{x:.5,y:.5},vignette:0,drift:0,hover:"none",shade:0,contrast:1,brightness:0,gamma:1,maxPixelRatio:2,clear:!1};function Oa(e,n,t){let r=(e??"").trim(),o=/^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/.exec(r);if(o?r=ol(n,o[1])||(o[2]??"").trim():r.startsWith("--")&&(r=ol(n,r)),!r)return t?Oa(t,n):null;if(/^#[\da-f]{6}$/i.test(r))return r.toLowerCase();if(/^#[\da-f]{3}$/i.test(r))return`#${[...r.slice(1)].map(h=>h+h).join("")}`.toLowerCase();let s=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(r);if(s)return il([+s[1],+s[2],+s[3]]);if(sn===void 0)try{sn=typeof document>"u"?null:Object.assign(document.createElement("canvas"),{width:1,height:1}).getContext("2d",{willReadFrequently:!0})}catch{sn=null}if(!sn)return t?Oa(t,n):null;sn.clearRect(0,0,1,1),sn.fillStyle="#000",sn.fillStyle=r,sn.fillRect(0,0,1,1);let[u,i,c]=sn.getImageData(0,0,1,1).data;return il([u,i,c])}var ol=(e,n)=>typeof getComputedStyle=="function"?getComputedStyle(e).getPropertyValue(n).trim():"",il=e=>`#${e.map(n=>Math.round(Ua(n,0,255)).toString(16).padStart(2,"0")).join("")}`,zc=e=>{let n=parseInt(e.slice(1,7),16);return[n>>16&255,n>>8&255,255&n]};function ni(e){let n=typeof getComputedStyle=="function"?getComputedStyle(e):null,t=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?/i.exec(n?.backgroundColor??"");if(t&&(t[4]===void 0?1:t[4].endsWith("%")?parseFloat(t[4])/100:parseFloat(t[4]))>=.5)return .2126*+t[1]+.7152*+t[2]+.0722*+t[3]<128;let r=Oa(n?.color??"",e);if(!r)return typeof matchMedia=="function"&&matchMedia("(prefers-color-scheme: dark)").matches;let[o,s,u]=zc(r);return .2126*o+.7152*s+.0722*u>140}function Hc(){let e=[];return{set(n,t,r){e.some(([o,s])=>o===n&&s===t)||e.push([n,t,n.style.getPropertyValue(t)]),n.style.setProperty(t,r)},restore(){for(let[n,t,r]of e.reverse())r?n.style.setProperty(t,r):n.style.removeProperty(t);e.length=0}}}function Qc(e,n){let t=e.getBoundingClientRect(),r=n.getBoundingClientRect(),o=t.width/(e.offsetWidth||t.width||1)||1;return{x:(r.left-t.left)/o,y:(r.top-t.top)/o,w:r.width/o,h:r.height/o}}function Uc(e,n){let t={...e,...n},r=e.look,o=n.look;return o&&(t.look=Object.fromEntries(Object.entries({...r,...o}).filter(([,s])=>s!==void 0))),t}var sl=new WeakMap;function a0(e){let{host:n,layer:t="over",outset:r=0,kit:o}=e;if(typeof document>"u")return null;let s=`position:absolute;left:${-r}px;top:${-r}px;width:calc(100% + ${2*r}px);height:calc(100% + ${2*r}px);pointer-events:none;z-index:${t==="under"?-1:"auto"}`;if(!jo())return o?.current.poster&&ei(n,o.current.poster,s,o),null;let u=Hc(),i=document.createElement("canvas"),c=document.createElement("canvas"),h=c.getContext("2d");if(!h)return null;getComputedStyle(n).position==="static"&&u.set(n,"position","relative"),t==="under"&&u.set(n,"isolation","isolate"),i.setAttribute("aria-hidden","true"),i.dataset.asciiKit="";let f=i.style;f.position="absolute",f.left=f.top=-r+"px",f.width=f.height=`calc(100% + ${2*r}px)`,f.pointerEvents="none",f.zIndex=t==="under"?"-1":"",n.appendChild(i);let w=()=>{let W=getComputedStyle(n);ie.canvas.style.borderRadius=[W.borderTopLeftRadius,W.borderTopRightRadius,W.borderBottomRightRadius,W.borderBottomLeftRadius].map(ee=>r&&/^[\d.]+px$/.test(ee)?`${parseFloat(ee)+r}px`:ee).join(" ")},E=ni(n),v=()=>Oa(e.ink(E),n)??Oa(getComputedStyle(n).color,n)??(E?"#d8d6cf":"#1d1d1b"),d=!1,y=!1,C=!0,a=!1,j=-1/0,Re=-1/0,K=Ho({target:n,move:W=>{Re=W.timeStamp},leave(){}}),ie=$s({host:n,canvas:i,kit:o,place:s,options:()=>({...Zo({...rl,...e.look()},Vo(o)),ink:v(),interactionTarget:n,label:""}),onMount:(W,ee)=>{sl.set(ee,D),ee.removeAttribute("role"),ee.removeAttribute("aria-label"),W.ready.then(O,()=>{}),O()},onRelease:()=>{d&&zn(U),d=!1},onFail:()=>{ze(),e.onFail?.()}}),Pe=ie.field;w();let Me=()=>!!(e.reducedMotion()??Ic()),Le=W=>Qc(ie.canvas,W),G=W=>{let ee=ie.canvas,M=Math.max(1,ee.clientWidth||n.clientWidth+2*r),$=Math.max(1,ee.clientHeight||n.clientHeight+2*r),Ae=e.resolution??1,[fe,Ee]=typeof Ae=="function"?Ae(M,$):[Math.max(1,Math.round(M*Ae)),Math.max(1,Math.round($*Ae))];c.width===fe&&c.height===Ee||(c.width=fe,c.height=Ee),h.setTransform(1,0,0,1,0,0),h.globalAlpha=1,h.globalCompositeOperation="source-over",h.filter="none",h.fillStyle="#000",h.fillRect(0,0,fe,Ee);let Ie=!1;try{Ie=al(o,{pen:h,width:fe,height:Ee,w:M,h:$,scale:fe/M,now:o?nl(o):W,still:Me(),dark:E,box:Le},e.paint)}catch(qe){typeof console<"u"&&console.error(qe)}return Pe.setSource(c),a||Pe.redraw(),Ie};function D(){let W=ie.canvas,ee=Math.max(1,W.clientWidth||n.clientWidth+2*r),M=Math.max(1,W.clientHeight||n.clientHeight+2*r),$=e.resolution??1,[Ae,fe]=typeof $=="function"?$(ee,M):[Math.max(1,Math.round(ee*$)),Math.max(1,Math.round(M*$))],Ee=document.createElement("canvas");Ee.width=Ae,Ee.height=fe;let Ie=Ee.getContext("2d");if(!Ie)return null;Ie.fillStyle="#000",Ie.fillRect(0,0,Ae,fe);try{al(o,{pen:Ie,width:Ae,height:fe,w:ee,h:M,scale:Ae/ee,now:nl(o),still:!0,dark:E,box:Le},e.paint)}catch{return null}return Ee}function U(W){if(d=!1,!(a||y||!ie.live)){if(W-j<(el??(el=(()=>{let ee=typeof navigator>"u"?void 0:navigator;return 1e3/(ee&&(ee.hardwareConcurrency>0&&ee.hardwareConcurrency<=2||ee.deviceMemory&&ee.deviceMemory<=2||ee.connection?.saveData)?30:60)-2})()))*So()&&W-Re>1e3)return d=!0,void In(U);if($n(n))return void Ar(n,O);j=W,!G(W)||Me()||!C||typeof document<"u"&&document.hidden||(d=!0,In(U))}}function O(){d||a||y||!ie.live||(d=!0,In(U))}sl.set(i,D);let P=typeof ResizeObserver=="function"?new ResizeObserver(()=>{w(),Pe.resize(),!ie.live||a||y||G(performance.now()),O()}):null;P?.observe(n);let H=typeof IntersectionObserver=="function"?new IntersectionObserver(([W])=>{C=W.isIntersecting,C&&O()},{rootMargin:"64px"}):null;H?.observe(n);let J=Mr(()=>{document.hidden||O()}),ae=Uo(O),_=!1,de=()=>{_=!1,a||(E=ni(n),Pe.update({ink:v()}),e.onTheme?.(),O())},pe=Qo(()=>{_||a||(_=!0,In(de))}),Te=Tr(O);function ze(){a||(a=!0,d&&zn(U),_&&zn(de),d=_=!1,P?.disconnect(),H?.disconnect(),J(),ae(),K(),pe(),Te(),ie.destroy(),u.restore(),c.width=c.height=1)}return ie.start(),ie.failed?(ze(),null):{field:Pe,get canvas(){return ie.canvas},get live(){return ie.live},kick:O,refresh(){a||(E=ni(n),Pe.update({...Zo({...rl,...e.look()},Vo(o)),ink:v()}),O())},still:Me,dark:()=>E,box:Le,play(){y&&(y=!1,Pe.play(),O())},pause(){y=!0,d&&zn(U),d=!1,Pe.pause()},destroy:ze}}function r0(e,n,t,r,o=()=>{}){let s=!1;return Object.defineProperties(r,Object.getOwnPropertyDescriptors({get supported(){return!!e()&&!s},get field(){return s?null:e()?.field??null},update(i){if(s)return;n.current=Uc(n.current,i);let c=i.poster;c&&Zs(n,c),t(n.current)},play(){s||e()?.play()},pause(){s||e()?.pause()},destroy(){s||(s=!0,e()?.destroy(),_s(n),o())}}))}var cl={"thermal-violet":["#1a1a1c","#4d44c4","#6aa0b0","#5d851e","#d2f5ea"],"thermal-lime":["#1a1a1c","#357a1c","#e63c28","#5e6cff","#8cf2f6"],"thermal-prism":["#1a1a1c","#c9431e","#269a57","#2596f3","#dcf6ff"],"wrapped-hyper":["#080710","#4321c8","#ff2a85","#1ed760","#f7ff6b"],"wrapped-sunset":["#120711","#991862","#ff3b30","#ff9f1c","#fff4d6"],"wrapped-cyan":["#050a14","#16347a","#00d4ff","#cdf564","#f0fff4"],"wrapped-aura":["#0d0816","#5e35b1","#ff5ea8","#ff9966","#ffefc4"],"wrapped-acid":["#07080a","#1638f5","#f02997","#1ed760","#f4f7ec"],"wrapped-solar":["#0b090a","#4c1dff","#ff4f17","#ffcb2e","#fff8e6"],aurora:["#0c1630","#2563eb","#8b5cf6","#c4b5fd","#e0f2fe"],ember:["#1c0c07","#c2410c","#f97316","#fbbf24","#fff7ed"],cobalt:["#071326","#0369a1","#38bdf8","#93c5fd","#f0f9ff"],cyanotype:["#061124","#10346e","#2d76d6","#8ec7fa","#f0f7ff"],"riso-vermilion":["#140907","#7a190e","#e8481e","#f5ac6e","#fcf3e8"],phosphor:["#040906","#0b381e","#17a354","#69ff9f","#e8fff0"],"editorial-ink":["#f4f1ea","#d6cfc2","#8f887b","#383530","#121110"],"wcag-cobalt":["#0a0b0f","#0529b2","#5b92fd","#e89906","#fefcfd"],"wcag-amber":["#0a0b0f","#4d20c1","#ae3b11","#fc9e0b","#f6fefe"],"wcag-teal":["#0a0b0f","#104d81","#2f9ffa","#fa950e","#e9fdfe"],"wcag-paper":["#f5f2eb","#8f90fe","#1c25c2","#c34808","#121217"]};function Oc(e){return typeof e=="string"&&Object.prototype.hasOwnProperty.call(cl,e)}function Nc(e){if(Oc(e))return[...cl[e]];if(Array.isArray(e)&&e.length>=2){let n=e.filter(t=>typeof t=="string"&&t.trim().length>0).slice(0,6);return n.length>=2?n:null}return null}function i0(e){let n=Nc(e);if(n)return n[Math.min(n.length-1,Math.max(1,n.length-2))]}function s0(e){let n=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(e.trim());if(!n)return null;let t=n[1].length===3?n[1].split("").map(c=>c+c).join(""):n[1],r=parseInt(t,16),o=r>>16&255,s=r>>8&255,u=255&r,i=(c,h,f)=>"#"+[c,h,f].map(w=>Math.max(0,Math.min(255,Math.round(w))).toString(16).padStart(2,"0")).join("");return[i(.06*o+6,.06*s+7,.06*u+10),i(.34*o,.34*s,.34*u),i(.76*o,.76*s,.76*u),i(o,s,u),i(o+.74*(255-o),s+.74*(255-s),u+.74*(255-u))]}var ll=typeof WeakMap<"u"?new WeakMap:null;function l0(e,n=256){if(typeof window>"u")return null;let t=ll?.get(e);if(t)return t.ctx.state==="suspended"&&t.ctx.resume().catch(()=>{}),t;let r=window.AudioContext??window.webkitAudioContext;if(!r)return null;try{let o=new r,s=o.createAnalyser();s.fftSize=n,s.smoothingTimeConstant=.78,o.createMediaElementSource(e).connect(s),s.connect(o.destination);let u={ctx:o,analyser:s};return ll?.set(e,u),u}catch{return null}}export{In as a,zn as b,Qo as c,jo as d,gc as e,Wc as f,Vc as g,Zc as h,Vo as i,Zo as j,Zs as k,_s as l,ei as m,$s as n,t0 as o,n0 as p,Ic as q,rl as r,Oa as s,ni as t,Hc as u,Qc as v,Uc as w,a0 as x,r0 as y,cl as z,Nc as A,i0 as B,s0 as C,l0 as D};
