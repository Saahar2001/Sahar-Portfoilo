var Vs=Object.defineProperty;var Ks=(o,r)=>{for(var h in r)Vs(o,h,{get:r[h],enumerable:!0})};var Js=`#version 300 es
in vec2 a; out vec2 v;
void main() { v = a * .5 + .5; v.y = 1. - v.y; gl_Position = vec4(a, 0., 1.); }`;function as(o){let r=o.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance",preserveDrawingBuffer:!1});return r?(r.bindBuffer(r.ARRAY_BUFFER,r.createBuffer()),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),r.STATIC_DRAW),r.enableVertexAttribArray(0),r.vertexAttribPointer(0,2,r.FLOAT,!1,0,0),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE_MINUS_SRC_ALPHA),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,r.NONE),r.aniso=r.getExtension("EXT_texture_filter_anisotropic"),r.par=r.getExtension("KHR_parallel_shader_compile"),r):null}function Xe(o,r,h=Js,u=["a","b","c"]){let b=o.createProgram(),n=[];for(let[d,k]of[[o.VERTEX_SHADER,h],[o.FRAGMENT_SHADER,r]]){let S=o.createShader(d);o.shaderSource(S,k),o.compileShader(S),o.attachShader(b,S),n.push(S)}u.forEach((d,k)=>o.bindAttribLocation(b,k,d)),o.linkProgram(b);let m={p:b,at:null};return m.ready=()=>{if(m.at)return!0;if(o.isContextLost()||o.par&&!o.getProgramParameter(b,o.par.COMPLETION_STATUS_KHR))return!1;if(!o.getProgramParameter(b,o.LINK_STATUS))throw new Error(n.map(d=>o.getShaderInfoLog(d)).join(" ")+o.getProgramInfoLog(b));m.at={};for(let d=0,k=o.getProgramParameter(b,o.ACTIVE_UNIFORMS);d<k;d++){let S=o.getActiveUniform(b,d);m.at[S.name]=[o.getUniformLocation(b,S.name),S.type]}return!0},m}function se(o,r,h,u){if(!r.ready()){o.late=!0;return}o.useProgram(r.p);let b=0;for(let n in h){let m=r.at[n];if(!m)continue;let[d,k]=m,S=h[n];k===o.SAMPLER_2D?(o.activeTexture(o.TEXTURE0+b),o.bindTexture(o.TEXTURE_2D,S),o.uniform1i(d,b++)):k===o.FLOAT?o.uniform1f(d,S):k===o.FLOAT_VEC2?o.uniform2fv(d,S):k===o.FLOAT_VEC3?o.uniform3fv(d,S):k===o.FLOAT_VEC4?o.uniform4fv(d,S):(k===o.INT||k===o.BOOL)&&o.uniform1i(d,S)}u?u():o.drawArrays(o.TRIANGLES,0,3)}function Ct(o,r=[0,0,0,0]){let h=o.createTexture();return o.bindTexture(o.TEXTURE_2D,h),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,1,1,0,o.RGBA,o.UNSIGNED_BYTE,new Uint8Array(r)),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),h}var ut=async(o,r=2)=>{try{let h=await fetch(o);if(!h.ok)throw new Error(o+" "+h.status);return await h.blob()}catch(h){if(!r)throw h;return await new Promise(u=>setTimeout(u,r>1?500:2e3)),ut(o,r-1)}};async function Qs(o,r,h){let u=0,b=0,n=null,m=0,d=0,k=[],S=x=>{let g=new Uint8Array(x),H=0;for(b-=x;H<x;){let D=k[0],X=Math.min(D.length,x-H);g.set(D.subarray(0,X),H),H+=X,X===D.length?k.shift():k[0]=D.subarray(X)}return g},T=()=>{if(!n){if(b<4)return;let x=S(4),g=new DataView(x.buffer).getUint32(0,!0);n={n:g,need:8*g}}if(!n.list){if(b<n.need)return;let x=new DataView(S(n.need).buffer);n.list=Array.from({length:n.n},(g,H)=>[x.getUint32(8*H,!0),x.getUint32(8*H+4,!0)])}for(;m<n.n&&b>=n.list[m][1];){let[x,g]=n.list[m++];r(x,new Blob([S(g)],{type:"image/webp"}))}};for(;;)try{let x=await fetch(o,{priority:"low",...u?{headers:{Range:`bytes=${u}-`}}:{}});if(!x.ok)throw new Error(o+" "+x.status);let g=u&&x.status!==206?u:0,H=D=>{if(g){let X=Math.min(g,D.length);g-=X,D=D.subarray(X)}D.length&&(u+=D.length,b+=D.length,k.push(D),T())};if(!x.body)H(new Uint8Array(await x.arrayBuffer()));else for(let D=x.body.getReader();;){let{done:X,value:K}=await D.read();if(X)break;if(!h()){D.cancel();return}H(K)}if(!n||m<n.n)throw new Error(o+" was cut short");return}catch(x){if(!h())return;if(++d>2)throw x;await new Promise(g=>setTimeout(g,d>1?2e3:500))}}var Zs=async o=>createImageBitmap(await ut(o),{premultiplyAlpha:"none",colorSpaceConversion:"none"}),Ft=[],is=o=>{let r=Ft.shift();return r&&r(),Ft.length},ro=()=>Ft.length;function lt(o,r,{wrap:h=o.CLAMP_TO_EDGE,mips:u=!0,onload:b}={}){let n={tex:Ct(o),w:1,h:1,ready:!1};return n.done=Zs(r).then(m=>new Promise(d=>{Ft.push(()=>d(m)),o.wake?.()})).then(m=>{if(o.isContextLost())return n;let d=o.createTexture();return o.bindTexture(o.TEXTURE_2D,d),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,m),u&&o.generateMipmap(o.TEXTURE_2D),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,u?o.LINEAR_MIPMAP_LINEAR:o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,h),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,h),u&&o.aniso&&o.texParameterf(o.TEXTURE_2D,o.aniso.TEXTURE_MAX_ANISOTROPY_EXT,4),o.deleteTexture(n.tex),n.tex=d,n.w=m.width,n.h=m.height,n.ready=!0,m.close(),b&&b(n),n}).catch(m=>(n.failed=!0,console.warn(m.message),n)),n.drop=()=>{o.deleteTexture(n.tex),n.tex=Ct(o),n.ready=!1},n}var nt=class{constructor(r,h,u,{keep:b=20,onframe:n,twin:m,size:d,prog:k}={}){Object.assign(this,{gl:r,url:h,count:u,keep:b,onframe:n,size:d,prog:k}),this.files=m?m.files:new Array(u).fill(null),this.sheet=m?m.sheet:{pic:null},this.soft=new Set,this.cards=new Map,this.busy=new Set,this.out=new Map,this.at=0,this.way=1}load(){return this.asked?this.asked:this.asked=Qs(this.url,(r,h)=>{this.files[r]=h,this.want(),Math.abs(r-this.at)<6&&this.onframe&&this.onframe()},()=>!this.gone).then(()=>{this.sheet.pic&&(this.sheet.pic.drop(),this.sheet.over=!0)}).catch(r=>console.warn(r.message))}rough(){return this.sheet.pic||(this.sheet.pic=lt(this.gl,this.url.replace(".bin","s.webp"),{mips:!1,onload:r=>{this.gone||this.sheet.over?r.drop():this.onframe?.()}})),this.sheet.pic.done}sketch(r){let h=this.sheet.pic,u=this.gl;if(this.cards.has(r))return!0;if(!h||!h.ready||!this.prog.ready())return!1;let[b,n]=this.size,m=this.slot(r),d=h.w/14,k=d*n/b;return m?(u.bindFramebuffer(u.FRAMEBUFFER,this.sheet.fb||(this.sheet.fb=u.createFramebuffer())),u.framebufferTexture2D(u.FRAMEBUFFER,u.COLOR_ATTACHMENT0,u.TEXTURE_2D,m,0),u.viewport(0,0,b,n),se(u,this.prog,{sheet:h.tex,cell:[r%14*d,Math.floor(r/14)*k,d,k],size:[h.w,h.h]}),u.bindFramebuffer(u.FRAMEBUFFER,null),u.viewport(0,0,u.drawingBufferWidth,u.drawingBufferHeight),u.bindTexture(u.TEXTURE_2D,m),u.generateMipmap(u.TEXTURE_2D),this.cards.set(r,m),this.soft.add(r),!0):!1}get share(){let r=0;for(let h of this.files)h&&r++;return r/this.count}see(r){Math.abs(r-this.at)>.01&&(this.way=r>this.at?1:-1),this.at=r,this.want()}want(){if(this.gone)return;let r=[],h=Math.floor(this.at),u=Math.floor(this.keep*.62);for(let b=0;b<=u;b++)r.push(h+this.way*b+(this.way>0?0:1)),b<this.keep-u-1&&r.push(h-this.way*b-(this.way>0?1:0)+(this.way>0?0:1));for(let b of r){if(this.busy.size>=4)break;b<0||b>=this.count||this.cards.has(b)&&!this.soft.has(b)||this.busy.has(b)||!this.files[b]||(this.busy.add(b),createImageBitmap(this.files[b],{premultiplyAlpha:"none",colorSpaceConversion:"none"}).then(n=>{if(this.gone){n.close();return}this.out.set(b,n),this.gl.wake?.()}).catch(()=>{this.busy.delete(b)}))}}drop(){this.sheet.pic&&this.asked&&this.sheet.pic.drop();for(let r of this.cards.values())this.gl.deleteTexture(r);for(let r of this.out.values())r.close();this.cards.clear(),this.out.clear(),this.gone=!0}unload(r){let h=0;for(;h<r&&this.out.size;){let u=-1,b=1e9;for(let m of this.out.keys()){let d=Math.abs(m-this.at);d<b&&(b=d,u=m)}let n=this.out.get(u);this.out.delete(u),this.busy.delete(u),this.put(u,n),h++}return h&&this.want(),h}put(r,h){let u=this.gl;if(u.isContextLost())return;let b=this.soft.delete(r)?this.cards.get(r):this.slot(r);if(!b){h.close();return}u.bindTexture(u.TEXTURE_2D,b),u.texSubImage2D(u.TEXTURE_2D,0,0,0,u.RGBA,u.UNSIGNED_BYTE,h),u.generateMipmap(u.TEXTURE_2D),h.close(),this.cards.set(r,b),Math.abs(r-this.at)<3&&this.onframe&&this.onframe()}slot(r){let h=this.gl,u;if(this.cards.size>=this.keep){let b=-1,n=-1;for(let m of this.cards.keys()){let d=Math.abs(m-this.at)+((m-this.at)*this.way<0?5:0);d>n&&(n=d,b=m)}if(Math.abs(r-this.at)>n)return null;u=this.cards.get(b),this.cards.delete(b),this.soft.delete(b)}return u||(u=h.createTexture(),h.bindTexture(h.TEXTURE_2D,u),h.texStorage2D(h.TEXTURE_2D,5,h.RGBA8,...this.size),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_MIN_FILTER,h.LINEAR_MIPMAP_LINEAR),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_MAG_FILTER,h.LINEAR),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_WRAP_S,h.MIRRORED_REPEAT),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_WRAP_T,h.MIRRORED_REPEAT)),u}pair(r){this.see(r);let h=-1,u=1e9;for(let n of this.cards.keys())this.soft.has(n)||(n<=r&&n>h&&(h=n),n>=r&&n<u&&(u=n));if((h<0||u>1e8||u-h>2)&&this.sketch(Math.floor(r))&&this.sketch(Math.ceil(r))&&(h=Math.floor(r),u=Math.ceil(r)),h<0&&u>1e8)return null;h<0&&(h=u),u>1e8&&(u=h);let b=u===h?0:(r-h)/(u-h);return{a:this.cards.get(h),b:this.cards.get(u),ia:h,ib:u,m:b}}};var qt={};Ks(qt,{FALL:()=>ra,FILM:()=>ea,FOG:()=>aa,HAND:()=>$s,NIGHT:()=>sa,ROOM:()=>oa,SHEET:()=>ta,SKETCH:()=>na,VEIL:()=>ia});var me=`#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform vec2 res;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * .5 + noise(p * 2.1 + 7.) * .27 + noise(p * 4.3 + 3.) * .15 + noise(p * 8.7) * .08; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float grey(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
/* a six sided window; flat sides above and below, or left and right */
float hexFlat(vec2 p) { p = abs(p); return max(p.y, p.y * .5 + p.x * .8660254); }
float hexSide(vec2 p) { p = abs(p); return max(p.x, p.x * .5 + p.y * .8660254); }
`,rs=`
uniform sampler2D flake, crystal;
uniform vec2 C, lamp, fall, tilt;
uniform float s, roll, flip, spin, near;
vec2 lay(vec2 q) {
  /* the thin plate turned in space, seen with perspective */
  float cy = cos(tilt.x), sy = sin(tilt.x), cx = cos(tilt.y), sx = sin(tilt.y);
  vec3 X = vec3(cy, sx * sy, -cx * sy), Y = vec3(0., cx, sx);
  vec2 n = q / 380.; float k = .24;
  mat2 M = mat2(X.x - n.x * X.z * k, X.y - n.y * X.z * k, Y.x - n.x * Y.z * k, Y.y - n.y * Y.z * k);
  return rot(-spin) * (inverse(M) * q);
}
vec4 flakeAt(vec2 q) {
  if (max(abs(q.x), abs(q.y)) >= 384.) return vec4(0.);
  vec2 u = q / 768. + .5, uc = q * 2.5 / 2048. + .5;
  vec4 f = texture(flake, u);
  vec3 big = near > 0. ? texture(crystal, uc).rgb : vec3(0.);
  vec3 L = mix(f.rgb, big * 1.05, near);
  /* light has a side: edges that look at the lamp burn, the others stay blue */
  vec2 e = vec2(2.2, 0.) / 768.;
  vec3 k3 = vec3(.299, .587, .114);
  float gx = dot(textureLod(flake, u + e.xy, 1.2).rgb - textureLod(flake, u - e.xy, 1.2).rgb, k3);
  float gy = dot(textureLod(flake, u + e.yx, 1.2).rgb - textureLod(flake, u - e.yx, 1.2).rgb, k3);
  vec2 g = vec2(gx, gy);
  if (near > 0.) {
    vec2 ec = vec2(3., 0.) / 2048.;
    float bx = dot(textureLod(crystal, uc + ec.xy, 1.).rgb - textureLod(crystal, uc - ec.xy, 1.).rgb, k3);
    float by = dot(textureLod(crystal, uc + ec.yx, 1.).rgb - textureLod(crystal, uc - ec.yx, 1.).rgb, k3);
    g = mix(g, vec2(bx, by), near);
  }
  float side = dot(rot(spin) * g, lamp) * 2.9;
  float lum = grey(L);
  L *= clamp(1.02 + side, .45, 2.1);
  L += vec3(.62, .8, 1.) * lum * max(0., side) * .55;
  return vec4(L, mix(f.a, smoothstep(.02, .25, lum), near));
}
`;var $s=me+rs+`
uniform sampler2D air, wool;
uniform float sb, open, alpha, dusk, dawn, grown, woolShow, grain, lit, deep;
uniform vec4 shade;
void main() {
  vec2 p = v * res, d = rot(-roll) * (p - C); d.x *= flip;
  vec2 pic = vec2(735., 620.) + d / s, far = vec2(735., 620.) + d / sb;
  vec3 col = texture(air, far / vec2(2720., 1536.)).rgb;
  vec2 w = (pic - vec2(0., 740.)) / vec2(1640., 796.);
  if (woolShow > 0. && w.x < 1. && w.y > 0.) {
    vec2 wc = vec2(abs(w.x), min(w.y, 2. - w.y));
    vec4 k = texture(wool, clamp(wc, .001, .999));
    col = mix(col, k.rgb, k.a * woolShow * smoothstep(1., .97, w.x));
  }
  /* the night we come from: it lies behind the flake and behind the name */
  col *= mix(vec3(1.), vec3(.52, .70, .86), deep);
  vec2 q = lay(d / s - fall);
  float hex = hexSide(q);
  if (grown > 0.) {
    vec4 f = flakeAt(q);
    /* it grows from its heart, and burns where the snow lands on it */
    if (grown < 1.) { float e = grown * 450. - hex - (noise(q * .05) - .5) * 52.; f *= smoothstep(-4., 30., e); f.rgb *= 1. + 1.7 * exp(-e * e / 1900.) * (1. - grown * grown); }
    /* every finished line of the letter lights two arms */
    if (lit > 0.) {
      float t = mod(atan(q.x, -q.y) / 1.0471976 + .5, 6.), far_ = length(q), on = clamp(lit - floor(t), 0., 1.) * smoothstep(60., 170., far_), off = abs(fract(t) - .5) * 1.0471976 * far_;
      f.rgb *= 1. + on * vec3(1.25, .62, .42);
      col += on * vec3(.34, .15, .11) * exp(-off * off / 1700.) * smoothstep(400., 320., far_);
    }
    col = col * (1. - .17 * f.a) + f.rgb;
  }
  /* the hour of the day */
  vec3 warm = col * vec3(1.12, .99, .94) + vec3(.44, .20, .08) * pow(smoothstep(1.05, .0, distance(v * vec2(1., .8), vec2(flip > 0. ? .44 : .56, .74))), 1.35) + vec3(.10, .045, .03);
  col = mix(col, warm, dawn);
  col = mix(col, col * vec3(.56, .66, .86), dusk);
  /* a quiet place for the words */
  vec2 z = (p - shade.xy) / shade.zw;
  col = mix(col, mix(vec3(.030, .095, .250), vec3(.050, .105, .240), dawn), .66 * smoothstep(1.35, .15, length(z)));
  col += (hash(p + 3.1) - .5) * grain;
  float hole = smoothstep(61.5, 58.5, hex) * open;
  float a = alpha * (1. - hole);
  o = vec4(clamp(col, 0., 1.) * a, a);
}`,ea=me+`
uniform sampler2D a, b;
uniform vec2 C, F0, size;
uniform float mixv, s, flip, blur, alpha, sharp, lift, cold;
uniform vec2 za;
uniform vec3 hole;
uniform vec4 mist, mistc;
uniform float mistSoft, tone;

vec3 cubic(sampler2D t, vec2 x) {
  /* smooth and crisp enlargement: nine taps folded into five */
  vec2 p = x * size, c = floor(p - .5) + .5, f = p - c;
  vec2 w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f);
  vec2 w12 = w1 + w2, o12 = w2 / w12, t0 = (c - 1.) / size, t3 = (c + 2.) / size, t12 = (c + o12) / size;
  vec4 r = vec4(textureLod(t, vec2(t12.x, t0.y), 0.).rgb, 1.) * (w12.x * w0.y) + vec4(textureLod(t, vec2(t0.x, t12.y), 0.).rgb, 1.) * (w0.x * w12.y)
    + vec4(textureLod(t, t12, 0.).rgb, 1.) * (w12.x * w12.y) + vec4(textureLod(t, vec2(t3.x, t12.y), 0.).rgb, 1.) * (w3.x * w12.y) + vec4(textureLod(t, vec2(t12.x, t3.y), 0.).rgb, 1.) * (w12.x * w3.y);
  return max(r.rgb / r.a, 0.);
}
void main() {
  vec2 p = v * res, d = (p - C) / s; d.x *= flip;
  /* the two neighbouring pictures are stretched towards each other, so nothing shows double */
  vec2 e = d / size / za.x, e2 = d / size / za.y;
  vec3 col = vec3(0.);
  if (blur > .004) {
    float j = hash(p) - .5;
    for (int i = 0; i < 9; i++) {
      float k = 1. + blur * ((float(i) + .5 + j) / 9. - .5);
      col += mix(texture(a, F0 + e * k).rgb, texture(b, F0 + e2 * k).rgb, mixv);
    }
    col /= 9.;
  } else {
    vec2 x = F0 + e, y = F0 + e2;
    vec3 ca = cubic(a, x);
    col = mixv > .002 ? mix(ca, cubic(b, y), mixv) : ca;
    vec2 px = 1.35 / size;
    vec3 soft = (texture(a, x + vec2(px.x, 0.)).rgb + texture(a, x - vec2(px.x, 0.)).rgb + texture(a, x + vec2(0., px.y)).rgb + texture(a, x - vec2(0., px.y)).rgb) * .25;
    if (mixv > .002) soft = mix(soft, (texture(b, y + vec2(px.x, 0.)).rgb + texture(b, y - vec2(px.x, 0.)).rgb + texture(b, y + vec2(0., px.y)).rgb + texture(b, y - vec2(0., px.y)).rgb) * .25, mixv);
    col += clamp((col - soft) * sharp, -.09, .09);
  }
  /* grade: colder, a little more light and depth */
  float g = grey(col);
  col = mix(col, vec3(g) * vec3(.93, 1., 1.09), .30 * cold);
  col = mix(col, col * vec3(.94, .985, 1.075), cold);
  col = mix(col, 1. - (1. - col) * (1. - col * .55), lift);
  /* night: the same clouds and mountains by starlight */
  if (tone > 0.) {
    /* the blue line of the horizon keeps its own light */
    float l = grey(col), top = max(col.r, max(col.g, col.b)), sat = (top - min(col.r, min(col.g, col.b))) / max(top, .001);
    vec3 nightc = mix(col, vec3(l), .35) * mix(vec3(.12, .20, .42), vec3(.34, .48, .80), l);
    col = mix(col, nightc, tone * (1. - .78 * smoothstep(.38, .72, sat)));
  }
  if (mistc.a > 0.) {
    vec2 z = abs(p - mist.xy) - mist.zw;
    float dd = length(max(z, 0.)) / mistSoft + min(max(z.x, z.y), 0.) / mistSoft;
    if (dd < 1.3) {
      float n = dd > -.6 ? fbm(p / mistSoft * 2.2) - .5 : 0.;
      float m = smoothstep(1., -.25, dd + n * .55) * mistc.a;
      col = mix(col, mistc.rgb, m);
    }
  }
  float al = alpha;
  if (hole.z > 0.) al *= mix(1., smoothstep(hole.x - hole.y, hole.x + hole.y, hexFlat(p - C)), hole.z);
  o = vec4(clamp(col, 0., 1.) * al, al);
}`,ta=me+`
uniform sampler2D pic, a;
uniform vec2 at, half_, tilt, C, F0, size, src, lamp;
uniform vec4 part;
uniform float s, flip, rim, round_, alpha, soft, gloss, shadow, kind, frost, wave, time, dim;

float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
/* corners are cut the way ice cuts them */
float cut(vec2 p, vec2 b, float c) { p = abs(p); vec2 q = p - b; float d = max(q.x, q.y); return max(d, dot(p - b, vec2(.8660254, .5)) + c * .5); }
void main() {
  vec2 p = v * res, q = p - at;
  vec2 big = half_ + rim;
  if (abs(q.x) > big.x * 1.35 + 60. || abs(q.y) > big.y * 1.35 + 90.) discard;
  float cy = cos(tilt.x), sy = sin(tilt.x), cx = cos(tilt.y), sx = sin(tilt.y);
  vec3 X = vec3(cy, sx * sy, -cx * sy), Y = vec3(0., cx, sx);
  vec2 n = q / max(big.x, big.y); float k = .28;
  mat2 M = mat2(X.x - n.x * X.z * k, X.y - n.y * X.z * k, Y.x - n.x * Y.z * k, Y.y - n.y * Y.z * k);
  vec2 f = inverse(M) * q;
  float aa = max(1., soft * 2.);
  float outer = kind > .5 ? box(f, big, round_ + rim) : cut(f, big, rim * 1.6);
  float inner = kind > .5 ? box(f, half_, round_) : box(f, half_, round_);
  /* shadow on what lies behind */
  float sh = shadow * exp(-pow(max(0., outer + 4.) / (26. + rim * 2.2), 2.) * 1.2) * smoothstep(-big.y * 1.2, big.y, f.y + 30.);
  vec4 res_ = vec4(vec3(.02, .07, .19) * sh * .55, sh * .55);
  float body = smoothstep(aa, -aa, outer);
  if (body > 0.) {
    /* the ice around the picture bends the film behind it */
    float depth = clamp(-outer / max(rim, 1.), 0., 1.);
    vec2 e = vec2(1.5, 0.);
    float ox = (kind > .5 ? box(f + e.xy, big, round_ + rim) : cut(f + e.xy, big, rim * 1.6)) - outer, oy = (kind > .5 ? box(f + e.yx, big, round_ + rim) : cut(f + e.yx, big, rim * 1.6)) - outer;
    vec2 nn = normalize(vec2(ox, oy) + 1e-5);
    float bevel = 1. - smoothstep(0., .42, depth), bevelIn = smoothstep(.62, 1., depth);
    vec2 bend = nn * (bevel * 46. - bevelIn * 18.) + (fbm(f * .045) - .5) * 22.;
    vec2 d = (p + bend - C) / s; d.x *= flip;
    vec3 ice = textureLod(a, F0 + d / size, 1.6).rgb;
    float lit = dot(nn, -lamp);
    ice = ice * (.93 + .10 * lit) + vec3(.10, .13, .17);
    ice += vec3(1.) * bevel * (.10 + .62 * pow(max(0., lit), 2.)) + vec3(.7, .86, 1.) * bevel * .22 * max(0., -lit);
    ice += vec3(1.) * smoothstep(.80, .97, depth) * (.18 + .30 * max(0., -lit));
    float fr = fbm(f * .11) * .62 + fbm(f * .37 + 9.) * .38;
    ice = mix(ice, vec3(.93, .965, 1.), frost * smoothstep(.50, .78, fr + .16 * bevelIn));
    if (kind > .5) ice = mix(vec3(.055, .075, .115), vec3(.32, .40, .52), .55 * bevel + .3 * max(0., lit) * bevel);
    /* the picture itself: whole, straight, clear */
    vec2 t = f / half_ * .5 + .5;
    t = part.xy + t * part.zw;
    vec2 w = vec2(0.);
    if (wave > 0.) { float y = t.y; w = vec2(sin(y * 46. + time * 2.1) * .5 + sin(y * 91. - time * 3.3) * .3, sin(t.x * 9. + y * 30. + time * 1.7) * .35) * wave * .013 * (1. + 1.5 * smoothstep(.2, 1., y)); }
    float lod = soft > .8 ? log2(soft) + .4 : -.55;
    vec3 c;
    if (soft > .8) c = textureLod(pic, t + w, max(0., lod + log2(max(1., src.x * part.z / (half_.x * 2.))))).rgb;
    else c = texture(pic, t + w, lod).rgb;
    if (wave > 0.) c = mix(c, vec3(.88, .94, 1.), wave * .34 * smoothstep(.25, .9, fbm(vec2(t.x * 3., t.y * 7. - time * .35))));
    float sweep = smoothstep(.16, 0., abs(dot(f / big, vec2(.55, .32)) - gloss));
    c += vec3(.9, .96, 1.) * sweep * .34 * step(-1.4, gloss) * step(gloss, 1.4);
    c = mix(c, vec3(.045, .11, .26), dim);
    float inside = smoothstep(aa * .5, -aa * .5, inner);
    vec3 col = mix(ice, c, inside);
    /* a hair of shade where the picture meets the ice */
    col *= 1. - .22 * smoothstep(3.5, 0., abs(inner)) * (1. - inside * .5);
    res_ = mix(res_, vec4(col, 1.), body);
  }
  o = res_ * alpha;
}`,oa=me+`
uniform sampler2D pic, maps;
uniform vec2 C, pivot, shift;
uniform float s, flip, alpha, white, time, ping, snow, dark;
uniform vec4 shade;
void main() {
  vec2 p = v * res, d = (p - C) / s; d.x *= flip;
  vec2 u = pivot + d / vec2(2200., 1242.);
  vec3 m = textureLod(maps, clamp(u, .001, .999), 0.).rgb;
  /* near things move more than far things */
  vec2 w = u + shift * (m.r - .45);
  m = textureLod(maps, clamp(w, .001, .999), 0.).rgb;
  w = u + shift * (m.r - .45);
  vec3 c = texture(pic, w).rgb;
  m = textureLod(maps, clamp(w, .001, .999), 0.).rgb;
  if (snow > 0. && m.g > .02) {
    float f = 0.;
    for (int i = 0; i < 3; i++) {
      float fi = float(i), z = 26. + fi * 17.; vec2 g = vec2(w.x * 1.77, w.y) * z; g.y -= time * (1.5 + fi * .55); g.x += sin(time * .5 + g.y * .25 + fi) * .5;
      vec2 id = floor(g), q = fract(g) - .5; float h = hash(id + fi * 31.);
      q -= (vec2(hash(id + 5.), hash(id + 9.)) - .5) * .6;
      f += smoothstep(.16, .02, length(q)) * step(.80, h) * (.85 - fi * .2);
    }
    c += vec3(.78, .87, 1.) * f * m.g * snow * .8;
  }
  /* the small sensor on the wall wakes up */
  vec2 sen = vec2(.5325, .0735); float r = length((w - sen) * vec2(1.771, 1.));
  if (ping > 0.) {
    float t = fract(time * .55), ring = smoothstep(.010, 0., abs(r - t * .20)) * (1. - t);
    c += vec3(.45, .78, 1.) * (ring * .85 + smoothstep(.05, 0., r) * .55 + smoothstep(.012, 0., r) * .9) * ping;
  }
  vec2 z = (p - shade.xy) / shade.zw;
  c = mix(c, vec3(.035, .085, .205), .80 * dark * smoothstep(1.3, .2, length(z)));
  c = mix(c, vec3(.88, .94, 1.), white);
  c += (hash(p) - .5) * .012;
  o = vec4(clamp(c, 0., 1.) * alpha, alpha);
}`,sa=me+`
uniform sampler2D crystal, grow;
uniform vec2 H, lamp;
uniform float s, turn, alpha, arm, sweep, frozen, quiet, dim, stars, glow, big;
void main() {
  vec2 p = v * res, d = p - H;
  float r = length(d) / (s * 1024.);
  vec3 col = mix(vec3(.030, .095, .245), vec3(.006, .022, .072), smoothstep(0., 1.7, r / glow));
  vec2 c = floor(p / 3.), h2 = vec2(hash(c), hash(c + 7.));
  col += vec3(.75, .86, 1.) * step(.9968, h2.x) * h2.y * .8 * stars * smoothstep(.2, .9, r);
  vec2 q = rot(-turn) * d / s, u = q / 2048. + .5;
  if (max(abs(q.x), abs(q.y)) < 1022.) {
    vec3 L = texture(crystal, u, -.4).rgb;
    vec2 e = vec2(2.5, 0.) / 2048.; vec3 k3 = vec3(.299, .587, .114);
    float gx = dot(textureLod(crystal, u + e.xy, .8).rgb - textureLod(crystal, u - e.xy, .8).rgb, k3), gy = dot(textureLod(crystal, u + e.yx, .8).rgb - textureLod(crystal, u - e.yx, .8).rgb, k3);
    vec2 g = rot(turn) * vec2(gx, gy);
    float side = dot(g, lamp) * 2.6, lum = grey(L), R = length(q) / 894.;
    L *= clamp(1.05 + side, .5, 2.2);
    L += vec3(.75, .88, 1.) * lum * max(0., side) * .7;
    /* only the arm we talk about is fully awake */
    float ang = atan(q.y, q.x) - arm; ang = abs(mod(ang + 3.14159265, 6.2831853) - 3.14159265);
    float on = smoothstep(.60, .44, ang), heart = smoothstep(.235, .20, R);
    float lit = mix(dim, 1., max(on, heart));
    /* a light runs from the heart to the end of the arm */
    float run = smoothstep(.13, 0., abs(R - sweep)) * on;
    L *= lit * (1. + run * 1.9);
    L += vec3(.30, .55, 1.) * run * lum * .9;
    /* freezing: ice appears from the heart outwards */
    float t = texture(grow, u).r, ice = smoothstep(frozen + .012, frozen - .012, t), edge = smoothstep(.09, 0., frozen - t) * ice * step(frozen, 1.02);
    L = L * ice + vec3(.55, .82, 1.) * edge * texture(grow, u).g * .55 * (1. - smoothstep(.98, 1.05, frozen));
    float in_ = smoothstep(154., 140., hexSide(q));
    L *= 1. - in_ * quiet;
    col += L * big;
    col = mix(col, vec3(.020, .070, .195), in_ * quiet * .55);
  }
  o = vec4(clamp(col, 0., 1.) * alpha, alpha);
}`,aa=me+`
uniform vec2 C;
uniform float m, time;
void main() {
  vec2 p = v * res, d = p - C; float r = length(d) / length(res) * 2.; vec2 w = d / max(length(d), 1.);
  float n = fbm(w * 3.4 + vec2(r * 1.7 - time * 5., 3.)) * .62 + fbm(w * 11. + vec2(r * 2.6 - time * 9., 9.)) * .38;
  float k = smoothstep(1.55 - m * 2.1, 2.05 - m * 2.1, r + n * .75);
  o = vec4(mix(vec3(.80, .89, .98), vec3(.95, .98, 1.), n) * k, k);
}`,ia=me+`
uniform float high, day;
void main() {
  float k = clamp(1. - v.y * res.y / high, 0., 1.), a = .70 * k * k * (3. - 2. * k), b = .94 * smoothstep(0., .72, k);
  o = mix(vec4(vec3(.024, .086, .220) * a, a), vec4(vec3(.886, .945, .992) * b, b), day);
}`,ra=me+`
uniform sampler2D flake, grow;
uniform vec2 at, lamp, tilt;
uniform float s, spin, frozen, alpha, halo, flash;
void main() {
  vec2 p = v * res, q = (p - at) / s;
  if (max(abs(q.x), abs(q.y)) > 640.) discard;
  float cy = cos(tilt.x), sy = sin(tilt.x), cx = cos(tilt.y), sx = sin(tilt.y);
  vec3 X = vec3(cy, sx * sy, -cx * sy), Y = vec3(0., cx, sx);
  vec2 n = q / 380.; float k = .24;
  mat2 M = mat2(X.x - n.x * X.z * k, X.y - n.y * X.z * k, Y.x - n.x * Y.z * k, Y.y - n.y * Y.z * k);
  vec2 f = rot(-spin) * (inverse(M) * q), u = f / 768. + .5;
  vec3 add = vec3(.55, .74, 1.) * exp(-dot(q, q) / (70000. * (.25 + frozen))) * halo;
  float cover = 0.;
  if (max(abs(f.x), abs(f.y)) < 384.) {
    vec4 t = texture(flake, u); vec3 L = t.rgb; vec3 k3 = vec3(.299, .587, .114);
    vec2 e = vec2(2.2, 0.) / 768.;
    float gx = dot(textureLod(flake, u + e.xy, 1.2).rgb - textureLod(flake, u - e.xy, 1.2).rgb, k3), gy = dot(textureLod(flake, u + e.yx, 1.2).rgb - textureLod(flake, u - e.yx, 1.2).rgb, k3);
    float side = dot(rot(spin) * vec2(gx, gy), lamp) * 3.4;
    L *= clamp(1.08 + side, .5, 2.2);
    float g = texture(grow, u).r, ice = smoothstep(frozen + .02, frozen - .02, g), edge = smoothstep(.13, 0., frozen - g) * ice;
    add += (L * (1. + flash * .8) + vec3(.6, .85, 1.) * edge * flash * grey(L) * 2.2) * ice;
    cover = t.a * ice * .17;
  }
  o = vec4(add, cover) * alpha;
}`,na=`#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D sheet;
uniform vec4 cell;
uniform vec2 size;
void main() {
  vec2 p = cell.xy + vec2(v.x, 1. - v.y) * cell.zw, c = floor(p - .5) + .5, f = p - c, e = 1. - f;
  vec2 w0 = e * e * e / 6., w1 = (4. - 6. * f * f + 3. * f * f * f) / 6., w3 = f * f * f / 6., w2 = 1. - w0 - w1 - w3;
  vec2 a = w0 + w1, b = w2 + w3, lo = cell.xy + .5, hi = cell.xy + cell.zw - .5;
  vec2 s = clamp(c - 1. + w1 / a, lo, hi) / size, t = clamp(c + 1. + w3 / b, lo, hi) / size;
  o = vec4((texture(sheet, s).rgb * a.x + texture(sheet, vec2(t.x, s.y)).rgb * b.x) * a.y + (texture(sheet, vec2(s.x, t.y)).rgb * a.x + texture(sheet, t).rgb * b.x) * b.y, 1.);
}`;var la=me+`
uniform float q, high;
void main() {
  vec2 p = v * res / q; float y = p.y / high, wide = res.x / q;
  vec2 w = rot(.60) * (p - vec2(wide * .60, high * .22)) / high;
  float n = fbm(w * vec2(1.7, 3.2) + 4.), m = fbm(w * vec2(4.2, 8.) + 11.), band = exp(-pow((w.y + (n - .5) * .20) / .19, 2.));
  float dust = smoothstep(.40, .70, m) * exp(-pow((w.y + (n - .5) * .16) / .085, 2.));
  vec3 col = band * (.045 + .80 * n * n * n) * vec3(.40, .60, .95) * (1. - .75 * dust);
  for (int i = 0; i < 4; i++) {
    float j = float(i), c = i == 0 ? 5. : i == 1 ? 9. : i == 2 ? 21. : 64., s = i == 0 ? .42 : i == 1 ? .55 : i == 2 ? .78 : 1.15, much = i == 0 ? .05 + .34 * band : i == 1 ? .07 + .20 * band : i == 2 ? .17 : .26;
    vec2 g = p / c + j * 17.31, id = floor(g), o_ = (vec2(hash(id + 3.7), hash(id + 9.1)) - .5) * .8, d = (fract(g) - .5 - o_) * c; float h = hash(id + 21.3), b = hash(id + 5.5);
    s = max(s, .62 / q); col += step(1. - much, h) * (i == 0 ? .30 * b : i == 1 ? .22 + .55 * b * b : i == 2 ? .36 + .80 * b * b : .65 + .80 * b) * exp(-dot(d, d) / (s * s)) * mix(vec3(.72, .85, 1.), vec3(1.), b);
    if (i == 3) col += step(1. - much, h) * .10 * b * exp(-length(d) / 3.2) * vec3(.55, .75, 1.);
  }
  o = vec4(col, 1.);
}`,ca=me+`
uniform sampler2D stars, ridge;
uniform float q, high, down, horizon, wideR, midR, rise, land;
void main() {
  vec2 p = v * res / q; float Y = p.y + down, y = Y / horizon;
  vec3 col = mix(vec3(.012, .034, .105), vec3(.027, .088, .230), smoothstep(0., .70, y));
  col = mix(col, vec3(.110, .262, .520), pow(smoothstep(.34, 1.02, y), 1.8));
  col += texture(stars, vec2(v.x, 1. - clamp((p.y + down * .40) / high, .001, .999))).rgb * (1. - smoothstep(.70, 1.02, y));
  float t = (Y - horizon) / (wideR * rise), a = 1.;
  if (t > -.02) {
    vec4 m = texture(ridge, vec2((p.x - midR) / wideR + .5, clamp(t, .004, .995)));
    col = mix(col, m.rgb, m.a * smoothstep(-.02, .0, t) * land);
    /* the foot of the mountains stands in mist. Under it the first scene begins */
    float n = fbm(vec2(p.x / high * 2.2, Y / high * 3.6)) - .5;
    col = mix(col, vec3(.40, .57, .83), smoothstep(.34, .74, t + n * .42) * .94);
    a = 1. - smoothstep(.60, .95, t + n * .30);
  }
  col += (hash(p + 3.1) - .5) * .012;
  o = vec4(col * a, a);
}`,ns=`#version 300 es
precision highp float;
uniform sampler2D bits;
out vec4 o;
vec2 bit(float kind, float turn, float lod) {
  float c = cos(turn), s = sin(turn); vec2 d = mat2(c, s, -s, c) * (gl_PointCoord - .5); if (max(abs(d.x), abs(d.y)) > .497) return vec2(0.);
  return textureLod(bits, (vec2(mod(kind, 4.), floor(kind / 4.)) + .5 + d) / vec2(4., 2.), lod).ra;
}
`,ls=`
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec4 four(float n) { return vec4(hash(vec2(n * .731, .53)), hash(vec2(n * .417, 1.71)), hash(vec2(n * .913, 2.37)), hash(vec2(n * .271, 3.91))); }
`,fa=`#version 300 es
precision highp float;
in vec2 a; in vec4 b; in vec3 d;
uniform vec2 res, sign;
uniform vec3 at, finger;
uniform vec4 nest;
uniform float q, wide, high, tall, form, gone, flow, dir, flip, sweep, cell;
flat out vec4 k; flat out vec2 s;
${ls}
void main() {
  float n = float(gl_VertexID), R = b.x / 255. * .04 * at.z; vec4 h = four(n); vec2 u = a * 1.2 - .1, E = at.xy + (u - vec2(.5, tall * .5)) * at.z, P = E;
  float read = clamp(dir > 0. ? 1. - u.x : u.x, 0., 1.), show = 1., big = 1., spin = 0., flash = 0.;
  /* out of the sign, along the sky, and like falling snow down into its letter. The first letter is written first */
  float wait = read * .56 + h.x * .30, T = .62 + .24 * h.y, t = clamp((form - wait) / T, 0., 1.);
  if (t < 1.) {
    float e = 1. - pow(1. - t, 2.2), f = 1. - e; vec2 S = sign + (h.xy - .5) * 18., M = vec2(mix(sign.x, E.x, .74) + (h.z - .5) * .34 * wide, mix(sign.y, E.y, .10) + (h.w - .46) * .66 * high);
    P = f * f * S + 2. * f * e * M + e * e * E + vec2(sin(t * 7. + h.w * 6.28), cos(t * 6. + h.z * 6.28)) * 44. * f * e;
    big = mix(.22, 1., smoothstep(0., .34, t)) * (1. + sin(3.14159 * e) * (.35 + 1.25 * h.w)); spin = f * (h.y > .5 ? 5.5 : -5.5); show = smoothstep(0., .07, t); flash = .30 * f;
  } else flash = exp(-(form - wait - T) * 5.5) * .70;
  flash += exp(-pow((read + u.y * .10 - sweep) / .055, 2.)) * .55;
  /* near the pointer they step aside and turn */
  vec2 z = E - finger.xy; float l = length(z), near = finger.z * exp(-l * l / (at.z * at.z * .0042)); P += z / max(l, 1.) * near * R * 1.5; spin += near * (h.x > .5 ? 1.1 : -1.1); flash += near * .25;
  /* the way into the big flake: with the scroll, or as the snow that leaves the name in the beginning */
  float w = 0.;
  if (flow >= 0.) { w = clamp((flow - d.z / 21504. * .36 - h.x * .16) / (.60 + .20 * h.y), 0., 1.); show *= step(.0001, w) * smoothstep(0., .10, w); }
  else if (gone > 0.) { float order = clamp(abs(E.x - nest.x) / (abs(at.x - nest.x) + at.z * .5), 0., 1.); w = clamp(gone * 1.62 - (order * .42 + h.x * .20), 0., 1.); }
  if (w > 0.) {
    float g = w * w * (3. - 2. * w), cr = cos(nest.w), sr = sin(nest.w), up = sin(3.14159 * g); vec2 y = vec2(d.x * flip, d.y) / 64. * nest.z, G = nest.xy + vec2(cr * y.x - sr * y.y, sr * y.x + cr * y.y), way = G - E;
    P = mix(P, G, g) + vec2(-way.y, way.x) * up * (h.z - .42) * .42 + vec2(0., -up * 40. * h.w); spin += g * (h.y > .5 ? 5. : -5.); big *= mix(1., clamp(15. * nest.z / max(R, .1), .5, 2.2), g) * (1. + up * .45); show *= 1. - smoothstep(.88, 1., w); flash += smoothstep(.72, .95, w) * .7;
  }
  float size = max(R * 2.12 * big * q, 1.6);
  k = vec4(b.y, b.z / 255. * 1.0472 + spin, clamp(log2(cell / size) - .30, 0., 5.), .75 + b.w / 255. * .40); s = vec2(show, flash);
  if (show <= 0.) { gl_Position = vec4(3.); gl_PointSize = 1.; return; }
  gl_PointSize = size; vec2 x = P * q / res * 2. - 1.; gl_Position = vec4(x.x, -x.y, 0., 1.);
}`,ha=ns+`
flat in vec4 k; flat in vec2 s;
void main() {
  vec2 f = bit(k.x, k.y, k.z), r = gl_PointCoord - .5; float a = f.y * s.x, l = clamp((f.x - .45) / .5, 0., 1.) * k.w;
  o = vec4(min(mix(vec3(.471, .698, .933), vec3(.965, .984, 1.), l) + s.y * vec3(.34, .22, .10), 1.) * a, a);
  o.rgb += s.y * s.x * .34 * exp(-dot(r, r) * 26.) * vec3(.50, .76, 1.);
}`,da=`#version 300 es
precision highp float;
uniform vec2 res; uniform float q, wide, high, down, time, show, many;
flat out vec4 k; flat out vec2 s;
${ls}
void main() {
  float n = float(gl_VertexID); vec4 h = four(n + 7.), g = four(n * 1.7 + 311.); float z = pow(n / many, 2.2), size = mix(2.6, 9., pow(n / many, .8)) * (.75 + .5 * h.w); if (n > many - 6.) size = mix(18., 34., h.w);
  float fall = mix(24., 105., z) * (.8 + .4 * h.z), hi = high + 120.;
  vec2 P = vec2(mod(h.x * (wide + 120.) + sin(time * (.35 + .4 * h.w) + h.y * 6.28) * mix(9., 34., z) + time * mix(3., 12., z), wide + 120.) - 60., mod(h.y * hi + time * fall - down * mix(.50, 1.35, z), hi) - 60.);
  k = vec4(floor(g.x * 5.99), g.y * 6.28 + time * (g.z - .5) * 1.4, 0., 0.); if (k.x > 2.5) k.x = k.x > 4.5 ? 7. : 4.; bool near = n > many - 6.;
  size *= q; k.z = clamp(log2(192. / size), 0., 5.) + (near ? 3.2 : 0.); s = vec2((near ? .15 : mix(.35, .95, .4 * z + .6 * g.w)) * show, near ? 1. : 0.);
  gl_PointSize = max(size, 1.6); vec2 x = P * q / res * 2. - 1.; gl_Position = vec4(x.x, -x.y, 0., 1.);
}`,pa=ns+`
flat in vec4 k; flat in vec2 s;
void main() { vec2 f = bit(k.x, k.y, min(k.z, 5.)); float a = f.y * s.x; if (s.y > .5) { float r = length(gl_PointCoord - .5) * 2.; a = smoothstep(1., .1, r) * s.x * (.7 + .6 * f.y); } o = vec4(mix(vec3(.72, .86, 1.), vec3(1.), f.x) * a, a * .9); }`;function cs(o,r,h){let u={stars:Xe(o,la),sky:Xe(o,ca),name:Xe(o,ha,fa,["a","b","d"]),snow:Xe(o,pa,da)},b=o.createVertexArray(),n={},m=null,d="",k=null,S=x=>{o.bindBuffer(o.ARRAY_BUFFER,o.createBuffer()),o.bufferData(o.ARRAY_BUFFER,x,o.STATIC_DRAW)},T={P:u,bits:lt(o,r+"a/bits.webp",{onload:h}),ridge:lt(o,r+"a/ridge.webp",{onload:h,mips:!1}),goal:ut(r+"a/goal.bin").then(x=>x.arrayBuffer()).then(x=>{k=new Int16Array(x);for(let g in n)n[g].join?.();h()}).catch(x=>console.warn(x.message)),name(x){let g=n[x]||(n[x]={ready:!1});return g.done||(g.done=ut(r+"a/name-"+x+".bin").then(H=>H.arrayBuffer()).then(H=>(o.isContextLost()||([g.n,g.tall]=new Float32Array(H,0,4),g.vao=o.createVertexArray(),o.bindVertexArray(g.vao),S(new Uint8Array(H,16)),o.enableVertexAttribArray(0),o.vertexAttribPointer(0,2,o.UNSIGNED_SHORT,!0,8,0),o.enableVertexAttribArray(1),o.vertexAttribPointer(1,4,o.UNSIGNED_BYTE,!1,8,4),o.bindVertexArray(null),g.join=()=>{if(!k||g.whole)return;let D=k.length/3,X=new Int16Array(g.n*4);for(let K=0,j=0;K<g.n;K++)j=(j+389)%D,X.set(k.subarray(j*3,j*3+3),K*4);o.bindVertexArray(g.vao),S(X),o.enableVertexAttribArray(2),o.vertexAttribPointer(2,3,o.SHORT,!1,8,0),o.bindVertexArray(null),g.whole=!0},g.join(),g.ready=!0,h()),g)).catch(H=>(g.failed=!0,console.warn(H.message),g))),g},bake(x){let g=[...x.res,x.q].join();if(d===g)return!0;if(!u.stars.ready())return o.late=!0,!1;m&&o.deleteTexture(m),m=o.createTexture(),o.bindTexture(o.TEXTURE_2D,m),o.texStorage2D(o.TEXTURE_2D,1,o.RGBA8,...x.res);for(let[D,X]of[[o.TEXTURE_MIN_FILTER,o.LINEAR],[o.TEXTURE_MAG_FILTER,o.LINEAR],[o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE],[o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE]])o.texParameteri(o.TEXTURE_2D,D,X);let H=o.createFramebuffer();return o.bindFramebuffer(o.FRAMEBUFFER,H),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,m,0),se(o,u.stars,{res:x.res,q:x.q,high:x.high}),o.bindFramebuffer(o.FRAMEBUFFER,null),o.deleteFramebuffer(H),d=g,!0},sky(x){return!u.sky.ready()||!T.bake(x)?(o.late=!0,!1):(se(o,u.sky,{...x,stars:m,ridge:T.ridge.tex,rise:Dt}),!0)},snow(x){T.bits.ready&&(o.bindVertexArray(b),se(o,u.snow,{...x,bits:T.bits.tex},()=>o.drawArrays(o.POINTS,0,x.many)),o.bindVertexArray(null))},letters(x){let g=n[x.lang];if(!g||!g.ready||!T.bits.ready){(!g||!g.failed)&&(o.late=!0);return}o.bindVertexArray(g.vao),g.whole||o.vertexAttrib3f(2,0,0,0),se(o,u.name,{form:9,gone:0,flow:-1,sweep:-1,finger:[0,0,0],...x,tall:g.tall,bits:T.bits.tex,cell:T.bits.w/4},()=>o.drawArrays(o.POINTS,0,g.n)),o.bindVertexArray(null)},drop(){m&&o.deleteTexture(m),m=null,d="",T.ridge.drop?.()}};return T}var Dt=.3886;var wt=(o,r=0,h=1)=>o<r?r:o>h?h:o,fs=(o,r,h)=>o+(r-o)*h,hs=(o,r,h)=>{let u=wt((h-o)/(r-o));return u*u*(3-2*u)},no=1.74,ma=1.1,ua=.4,wa=1.2,ds=2.1;function ps(o,r,h,u){let b=cs(o,r,h),n=null,m={w:b,time:0,land:0,snow:0,warm:0,form:0,look:0,go:0,rate:1,spent:0,seen:!1,done:!1,hold:!1,place(d){n=d;let k=d.lang==="ar",{W:S,H:T,tall:x}=d;n.air=[S/2,T*(x?.4:.405),k?Math.min(S*(x?.9:.76),T*1.62):Math.min(S*(x?.84:.6),T*1.08)],n.high=T*(x?.72:.7),n.wide=Math.max(S*1.02,d.CH*(x?1.5:1.15)),n.deep=n.high+1.1*Dt*n.wide},name:d=>b.name(d),get lost(){return!!(b.bits.failed||b.name(n.lang).failed)},get ready(){return m.lost||b.bits.ready&&b.name(n.lang).ready&&b.P.name.ready()},step(d,k,S,T){if(m.done||m.hold)return;let x=Math.min(d,50)/1e3,g=x*m.rate;m.time+=x,b.ridge.ready&&(m.land=Math.min(1,m.land+g/.5)),k&&(m.snow=Math.min(1,m.snow+g/.6),m.ready&&(m.lost||m.warm>2)&&(!m.form&&!m.lost&&u(),m.form=m.lost?no:m.form+g*ma),m.form>=no&&S&&(m.look+=g),m.look>ua&&(m.go+=g),(m.go>ds||S&&m.ready&&(m.spent+=Math.min(T,400))>7500)&&m.end())},get busy(){return!m.done&&m.form>0&&m.go<1.45},end(){m.done||(m.done=m.seen=!0,b.drop())},get way(){let d=m.done?1:wt(m.go/wa);return d<.5?4*d**3:1-(2-2*d)**3/2},get under(){return(1-m.way)*(n.deep-.34*Dt*n.wide)},get flow(){return wt((m.go-.3)/1.02)*1.36},get grown(){return m.done?1:wt((m.flow-.56)/.74)},get shown(){return m.done?1:hs(.84,1.28,m.go)},sky(d){let{res:k,q:S}=d,T=m.way*n.deep;if(m.way>=1)return;o.enable(o.SCISSOR_TEST);let x=Math.min(k[1],Math.ceil((n.deep-T)*S));o.scissor(0,k[1]-x,k[0],x),b.sky({res:k,q:S,high:n.CH,down:T,horizon:n.high,wideR:n.wide,midR:n.W/2,land:m.land})&&(m.seen=!0),o.disable(o.SCISSOR_TEST)},letters(d){if(!n.box||d.gone>=1||m.lost)return;let k=!m.done&&!m.form;if(k){if(!m.ready||m.warm>3)return;m.warm++,o.enable(o.SCISSOR_TEST),o.scissor(d.res[0]>>1,d.res[1]>>1,1,1)}let S=[n.box.x,n.box.y,n.box.w*2],T=m.way,x=m.done?S:S.map((H,D)=>fs(n.air[D],H,T)),g={...d,lang:n.lang,wide:n.W,high:n.CH,dir:n.dir,flip:n.dir,sign:n.sign,at:x};b.letters({...g,form:m.done||k?9:m.form,sweep:m.done?-1:fs(-.15,1.2,wt((m.form-no+.12)/.62))}),!m.done&&m.flow>0&&m.flow<1.36&&b.letters({...g,form:9,flow:m.flow,gone:0}),k&&(b.snow({res:d.res,q:d.q,wide:n.W,high:n.CH,down:0,time:40,show:1,many:170}),o.disable(o.SCISSOR_TEST))},fall(d){let k=m.snow*(1-hs(1.25,ds,m.go));k>0&&b.snow({res:d.res,q:d.q,wide:n.W,high:n.CH,down:m.way*n.deep,time:m.time+40,show:k,many:n.tall?130:170})}};return m}var ms=me+`
uniform sampler2D wall;
uniform vec3 edge;
uniform vec2 lamp;
uniform vec2 seat;
uniform float q, drift, dawn;
float n1(float t, float k) { return noise(vec2(t, k)); }
float saw(float t, float k) { float i = floor(t), f = t - i; return mix(hash(vec2(i, k)), hash(vec2(i + 1., k)), f); }
/* the surface of the snow. It is level where the flake has landed */
float top(float x) {
  float quiet = smoothstep(20., 330., abs(x - seat.x));
  return edge.x + ((n1(x * .0040, 3.) - .5) * 54. + (n1(x * .0165, 9.) - .5) * 13.) * quiet + (n1(x * .075, 5.) - .5) * 2.6;
}
/* one row of icicles: y below the ceiling, the light on its side, and how thick it is there */
vec3 cones(float x, float w, float k, float big) {
  vec3 best = vec3(-1e3, 0., 0.); float t = x / w, i0 = floor(t);
  for (float d = -1.; d <= 1.; d++) {
    float i = i0 + d, h = hash(vec2(i, k)), c = (i + .5 + (hash(vec2(i, k + 3.)) - .5) * .6) * w, hw = w * (.20 + .26 * hash(vec2(i, k + 5.))), e = (x - c) / hw;
    if (abs(e) >= 1.) continue;
    float l = mix(.10, 1., h * h * h) * big * pow(1. - abs(e), 1.55);
    if (l > best.x) best = vec3(l, e, hw);
  }
  return best;
}
void main() {
  vec2 p = v * res / q;
  float x = p.x, s0 = top(x), d = p.y - s0;
  /* fine snow blows over the surface */
  float mist = exp(min(d, 0.) / 34.) * (.34 + .30 * n1(x * .011, 14.)) * smoothstep(-150., -10., d);
  if (d < -150.) discard;
  float s1 = edge.y + (saw(x * .0058, 7.) - .5) * 74. + (saw(x * .019, 8.) - .5) * 24. + (saw(x * .083, 9.) - .5) * 5.;
  float c = p.y - s1, room = edge.z + (n1(x * .0052, 21.) - .5) * 46., m = room - p.y;
  vec3 ic = vec3(-1e3, 0., 0.);
  if (m < 4.) { ic = cones(x, 34., 31., 78.); vec3 b = cones(x + 11., 71., 41., 168.); if (b.x > ic.x) ic = b; }
  float hang = m + max(ic.x, 0.);
  float a = smoothstep(-.8 / q, .8 / q, d) * smoothstep(-.8 / q, .8 / q, hang);
  vec3 col = vec3(1.);
  if (a > 0.) {
    vec2 u = vec2(x, p.y + drift);
    vec3 w = texture(wall, u / 1000.).rgb, far = texture(wall, vec2(x * .8 + 370., p.y * .8 + drift * .72) / 760., 1.2).rgb;
    float day = 1. - smoothstep(-1. / q, 1. / q, c);
    if (day > 0.) {
      /* snow, packed snow, clear ice */
      float slope = top(x + 5.) - top(x - 5.), deep = max(d, 0.);
      vec3 snow = mix(vec3(1.), vec3(.80, .885, .975), smoothstep(0., 74., deep)) - vec3(.075, .048, .016) * clamp(slope * .5, -1., 1.) * exp(-deep / 15.);
      snow += (noise(p * 1.7) - .5) * .035;
      float g = hash(floor(p * .8)); snow += step(.9975, g) * max(0., sin(g * 9e4 + lamp.x * 3. + lamp.y * 2.)) * .5;
      vec3 ice = mix(vec3(.885, .945, .995), vec3(.655, .805, .955), smoothstep(40., 1150., deep));
      ice *= 1. + (w.r - .5) * .13; ice += w.g * .15 + far.g * .05 - w.b * vec3(.05, .03, .0) + far.b * .04;
      float f = smoothstep(52., 128., deep + (noise(p * .032) - .5) * 46. + (noise(p * .11) - .5) * 14.);
      col = mix(snow, ice, f);
      /* the light grows weak towards the crack */
      col = mix(col, vec3(.36, .60, .88), smoothstep(-170., 0., c) * .42);
    }
    if (day < 1.) {
      float k = max(c, 0.);
      vec3 ice = mix(vec3(.085, .235, .50), vec3(.030, .108, .275), smoothstep(0., 520., k));
      ice *= 1. + (w.r - .5) * .34; ice += vec3(.42, .68, 1.) * (w.g * .26 + far.g * .10 + w.b * .20 + far.b * .09);
      ice += vec3(.40, .68, 1.) * (exp(-k / 13.) * .44 + exp(-k / 120.) * .17);
      /* the broken face just under the crack: flat glassy planes */
      float th = 9. + saw(x * .041, 17.) * 26., plane = hash(vec2(floor(x * .041), 18.));
      float face = 1. - smoothstep(th - 1. / q, th + 1. / q, k); vec3 glass = mix(vec3(.50, .74, .97), vec3(.94, .975, 1.), plane * .75 + .25 * smoothstep(th, 0., k));
      ice = mix(ice, glass, face * .92);
      ice += vec3(.8, .92, 1.) * exp(-abs(k - th) * 1.1) * .35;
      col = mix(ice, col, day);
    }
    /* the mouth of the cave: the dawn shines into the ice */
    float near = max(m, 0.);
    col = mix(col, vec3(.99, .80, .79), (exp(-near / 46.) * .62 + exp(-near / 190.) * .24) * dawn);
    if (m < 0.) {
      float e = ic.y, body = clamp(-m / max(ic.x, 1.), 0., 1.);
      vec3 cone = mix(vec3(.60, .76, .95), vec3(1., .90, .885), smoothstep(-.9, .75, e + body * .35));
      cone += vec3(.45) * exp(-pow((e + .34) / .13, 2.)) + vec3(.30, .20, .18) * exp(-pow((e - .55) / .16, 2.));
      cone *= .90 + .10 * noise(vec2(x * .4, p.y * .06));
      col = mix(col, cone, smoothstep(0., 26., -m));
    }
    col += vec3(.55, .5, .5) * exp(-max(hang, 0.) * .55) * dawn;
  }
  o = vec4(col * a + vec3(.86, .93, 1.) * mist * (1. - a) * step(d, 0.), max(a, mist * .82 * step(d, 0.)));
}`;var B=document.documentElement,L=(o,r=0,h=1)=>o<r?r:o>h?h:o,C=(o,r,h)=>o+(r-o)*h,y=(o,r,h)=>{let u=L((h-o)/(r-o));return u*u*(3-2*u)},xt=o=>C(o,o*o*(3-2*o),.8),Ut=29500,bt=292,Ze=34,$e={showroom:{a:96,b:188,roll:0,way:1},odoo:{a:188,b:292,roll:0,way:1},wafd:{a:188,b:292,roll:1,way:-1},mirage:{a:72,b:188,roll:0,way:1},tibyan:{a:188,b:292,roll:0,way:1},more1:{a:72,b:188,roll:1,way:-1},more2:{a:188,b:292,roll:1,way:-1},more3:{a:72,b:188,roll:0,way:1},skills:{a:188,b:307,roll:0,way:1}},Nt={showroom:[["show-1.webp",1320,389,[.0547,.388,.945,.806]],["show-2.webp",960,562,[.0547,.823,.495,1.24]],["show-3.webp",960,562,[.505,.823,.945,1.24]],["show-4.webp",860,589,[.25,1.02,.75,1.5]],["show-5.webp",640,409,[.777,.228,.945,.371]]],odoo:[[null,930,240,[.0156,.575,.5,.775]],["odoo-2.webp",1320,788,[.2,.95,.8,1.4]],["odoo-3.webp",1200,638,[.2,.95,.8,1.4]],["odoo-4.webp",1320,788,[.2,.95,.8,1.4]]],wafd:[[54,326],[381,652],[706,984],[1040,1306],[1360,1632]].map(([o,r])=>[null,r-o,423,[o/1672,352/941,r/1672,775/941]]),tibyan:[1,2,3,4].map(o=>[`tib-${o}.webp`,460,612,[.36,1.02,.64,1.5]])},xa=[[58,598],[700,596],[1344,598]].map(([o,r])=>[o/2e3,83/1500,r/2e3,1334/1500]);function us({$:o,$$:r,plain:h,rail:u}){let b=o("#film"),n=as(b);if(!n)throw new Error("no WebGL2");let m=[.012,.034,.105];n.clearColor(...m,1),n.clear(n.COLOR_BUFFER_BIT);let d=ps(n,window.B,()=>ie(),()=>u.glint(!0)),k={};for(let e in qt)k[e]=Xe(n,qt[e]);k.UNDER=Xe(n,ms);let S=!1;b.addEventListener("webglcontextlost",e=>{e.preventDefault(),!S&&(It.end(),h())});let T=r(".s").map((e,t)=>({el:e,i:t,id:e.id,type:e.dataset.s,n:+e.dataset.n||0,stage:o(".stage",e),words:o(".words",e),steps:r(".steps li",e),pics:r(".vis .pic",e),stops:[]})),x=Object.fromEntries(T.map(e=>[e.id,e])),g=o(".hero"),H=o("h1"),D=o(".ask"),X=o(".tell"),K=r(".arm"),j=o(".six"),z=r(".six button"),U=r(".caps li"),Y=o(".end"),_e=o(".reach"),re=o(".heart"),ht=r(".ways li"),je=r(".job"),Ms=o("#about"),Xt=o("#about .plate"),mo=r(".hall").map(e=>r("figure",e)),uo=r(".certs").map(e=>r("li",e)),et=o("#year"),E=0,M=0,Q=0,O=1,ne=[1,1],P=!1,F=1,Ie=1,wo=1,ae=[0,0],ce=[],tt=[],ot=[],Ue=0,he={},G=(e,t)=>he[e]||(he[e]=lt(n,window.B+"a/"+e,{onload:()=>ie(),...t})),xo=["air.webp","wool.webp","flake.webp","grow.webp","crystal.webp","crystal-grow.webp","room.webp","room-maps.webp","wall.webp"],bo=e=>e?[...e.pics.map(t=>t.dataset.f),...(Nt[e.id]||[]).map(t=>t[0]).filter(Boolean)]:[],vo=!1;function yo(e){if(!vo&&e===0)return;let t=new Set(xo);for(let s of[e,e+1,e-1,e+2])if(T[s]&&T[s].stage)for(let a of bo(T[s]))t.add(a);for(let s of t)xo.includes(s)||G(s);for(let s in he)!t.has(s)&&he[s].ready&&(he[s].drop(),delete he[s])}let we=[],Re=null,Yt="";function ks(){let e=P?"m":"",t=!!Yt;if(Yt==="x"+e)return;Yt="x"+e;for(let f of[...we,Re])f&&f.drop();let s=()=>ie(),a={onframe:s,size:P?[512,768]:[1344,768],prog:k.SKETCH},l=new nt(n,window.B+"film/g"+e+".bin",147,{keep:18,...a});we=[l,new nt(n,window.B+"film/g"+e+".bin",147,{keep:10,...a,twin:l})],Re=new nt(n,window.B+"film/d"+e+".bin",147,{keep:14,...a}),t&&go()}function go(){let[e]=we,t=Re;return e.rough().then(()=>t.rough()),e.load().then(()=>t.load())}let Le=e=>{let t=e.getBoundingClientRect();return{x:t.left+t.width/2,y:t.top+t.height/2,w:t.width/2,h:t.height/2}},Eo=1,st=1;function gt(){O=Eo*st;let e=Math.round(E*O),t=Math.round(Q*O);(b.width!==e||b.height!==t)&&(b.width=e,b.height=t),ne=[e,t],n.viewport(0,0,e,t)}function Et(){E=B.clientWidth,M=o(".probe").offsetHeight||innerHeight,Q=b.clientHeight||M,P=E/M<.9,F=B.dir==="rtl"?1:-1,Eo=Math.min(devicePixelRatio||1,E<820?2:1.5),ks(),gt(),Ie=Math.max(E/(P?512:1344),Q/768)*1.002,wo=Ie,ae=[E/2,M/2];for(let i of T){let p=i.type,R=i.n,A=0;i.arr=0,i.gap=1,p==="top"&&(i.tell=300,A=880,i.stops=[0,i.tell]),p==="room"&&(i.arr=430,i.gap=125,A=i.arr+R*i.gap+80),p==="proj"&&(i.arr=370,i.gap=118,A=i.arr+R*i.gap+80),p==="pair"&&(i.arr=360,A=i.arr+110),p==="night"&&(i.arr=420,i.gap=200,A=i.arr+R*i.gap+90),p==="path"&&(i.arr=440,A=i.arr+(P?230:130)),p==="land"&&(A=M+340),i.arr&&(i.stops=Array.from({length:R+1},(I,q)=>i.arr+q*i.gap)),p!=="flow"&&(i.el.style.height=A+"px"),i.len=A}for(let i of[g,D,X,Y,re,...ht,...T.map(p=>p.words)])i&&(i.style.transform="",i._k="");let t=scrollY;for(let i of T)i.top=i.el.getBoundingClientRect().top+t;Ue=B.scrollHeight-M,x.road.len=x.contact.top-x.road.top,ce=[];for(let i of T)for(let p of i.stops)ce.push(Math.round(i.top+p));for(let i of[Xt,...mo.flat(),...uo.flat(),...je.map(p=>o(".txt",p)),...je.map(p=>o(".shots",p))])i&&(i.style.transform=i.style.opacity=i.style.visibility="",i._k="");for(let i of T)i.rest=i.pics.map(Le),i.wb=i.words&&Le(i.words),i.sw=i.wb&&!P&&Math.sign(i.wb.x-E/2)||F,i.hb=r(".half .words",i.el).map(Le),i.stage&&(i.vis=o(".vis",i.el)&&Le(o(".vis",i.el)));g.box=Le(g);let s=Le(D),a=g.box.y-g.box.h,l=s.y+s.h;g.both={...g.box,y:(a+l)/2,h:(l-a)/2},X.box=Le(X),Y.box=Le(Y),_s();{let i=Le(o(".me .mark"));d.place({W:E,H:M,CH:Q,tall:P,dir:F,lang:B.lang,box:Le(H),sign:[i.x,i.y]})}$.fit();let f=x.road,c=i=>Math.round(i.getBoundingClientRect().top+t);f.marks=je.map(i=>{let p=i.getBoundingClientRect();return p.top+t+p.height/2}),f.about=c(Ms),f.marks.push(f.about+M*.53),f.panes=r(".pane").flatMap(i=>{let p=r(".hall",i).filter(R=>R.offsetHeight);return p.length?p:[i]}).map(i=>({top:c(i),h:i.offsetHeight}));let w=L((M-470)*.4,28,64);f.awards=c(o("#awards")),f.courses=c(o("#certificates")),f.edges=[f.awards-w,f.courses-w*.55,x.contact.top+60];let v=parseFloat(getComputedStyle(o(".chapter")).paddingInlineEnd)||40,_=i=>F>0?E-v-(E-2*v)*i:v+(E-2*v)*i;f.poses=je.map(i=>{if(P)return{x:F>0?E-50:50,s:82/744};let p=o(".shots",i);if(!p)return{x:_(.74),s:Math.min(M*.66,E*.32)/744};let R=o(".txt",i).getBoundingClientRect(),A=p.getBoundingClientRect(),I=Math.min(R.right,A.right),q=Math.max(R.left,A.left);return{x:(I+q)/2,s:Math.min(M*.46,(q-I)*.9)/744}}),f.poses.unshift(P?{...f.poses[0]}:{x:_(.62),s:Math.min(M*.5,E*.2)/744});for(let i of f.poses)i.y=M*(P?.5:.53);{let i=Xt.getBoundingClientRect(),p=i.bottom+t-f.about,R=M-w-p-12;f.poses.push(P?{x:E/2,s:L(R/690,.1,.42),y:M-w-L(R/690,.1,.42)*316}:{x:_((i.width/(E-2*v)+1)/2+.012),s:Math.min(M*.6,E*.29)/744,y:M*.46})}if(tt=[],P){let i=Math.round(f.top+M*.42);ce.push(i),tt.push([i,f.panes[0].top])}else for(let i of f.marks.slice(0,-1))ce.push(Math.round(i-M*.53));for(let i of f.panes)ce.push(i.top),i.h>M+6&&(tt.push([i.top,i.top+i.h-M]),ce.push(i.top+i.h-M));ce.push(Math.round(Ue)),u.measure(),ot=[0,x.raqeeb.top+x.raqeeb.stops[0],x.skills.top+x.skills.stops[0],x.experience.top+x.experience.stops[0],f.about,f.awards,f.courses,Ue]}let le=e=>e.map(t=>t*O),Ae=null,Ce=[-.55,-.75],Mt=[-.55,-.75],ue=[0,0],kt=[0,0],at=0,Ge=0,it=[0,0,0,0],Mo=null;function Ne(e,t,s={}){let a=we[e.roll],l=a.pair(L(t,0,bt)/2),f=t<0?122/(122-t):t>bt?(346-bt)/(346-t):1;if(!l)return n.late=!0,!s.hole&&s.alpha!==0&&(se(n,k.FOG,{res:ne,C:le(ae),m:s.alpha??1,time:0}),Ae={a:Mo||(Mo=Ct(n,[206,226,246,255])),C:le(ae),F0:[.5,.507],size:P?[512,768]:[1344,768],s:Ie*f*O,flip:1}),!1;let c=Math.min(40,(l.ib-l.ia)*2),w=c?80/(80-c):1;return Ae={a:l.a,C:le(ae),F0:[.5,.507],size:P?[512,768]:[1344,768],s:Ie*f*O,flip:e.way*F},s.alpha===0||se(n,k.FILM,{res:ne,...Ae,b:l.b,mixv:l.m,za:[w**l.m,w**(l.m-1)],blur:s.blur||0,alpha:s.alpha??1,sharp:1.15,lift:.4,cold:.38,hole:s.hole||[0,0,0],mist:s.mist||it,mistc:s.mistc||it,mistSoft:(s.soft||90)*O,tone:0}),!0}function ko(e,t={}){Re.load();let s=Re.pair(L(e,0,bt)/2);if(!s){n.late=!0;return}Ae={a:s.a,C:le([E/2,Q/2]),F0:[.5,.5],size:P?[512,768]:[1344,768],s:wo*O*(t.zoom||1),flip:F},se(n,k.FILM,{res:ne,...Ae,b:s.b,mixv:s.m,za:[1,1],blur:t.blur||0,alpha:t.alpha??1,sharp:1,lift:0,cold:.3,hole:[0,0,0],mist:t.mist||it,mistc:t.mistc||it,mistSoft:(t.soft||120)*O,tone:t.tone||0})}function Tt(e,t,s={}){if(!e.ready&&!e.failed&&(n.late=!0),!e.ready||!Ae||t.w<6)return;let a=(s.rim??11)*(s.k||1),l=a+130,f=t.x-t.w*1.3-l,c=t.y-t.h*1.3-l,w=t.x+t.w*1.3+l,v=t.y+t.h*1.3+l;w<0||v<0||f>E||c>Q||(n.enable(n.SCISSOR_TEST),n.scissor(Math.floor(L(f,0,E)*O),Math.floor(ne[1]-L(v,0,Q)*O),Math.ceil((L(w,0,E)-L(f,0,E))*O),Math.ceil((L(v,0,Q)-L(c,0,Q))*O)+1),se(n,k.SHEET,{res:ne,...Ae,pic:e.tex,at:le([t.x,t.y]),half_:le([t.w,t.h]),tilt:s.tilt||[0,0],src:[e.w,e.h],lamp:Ce,part:s.part||[0,0,1,1],rim:a*O,round_:(s.round??4)*O,alpha:s.alpha??1,soft:(s.soft||0)*O,gloss:s.gloss??9,shadow:(s.shadow??.9)*(P?.42:1),kind:s.kind||0,frost:s.frost??.75,wave:s.wave||0,time:s.time||0,dim:s.dim||0}),n.disable(n.SCISSOR_TEST))}let J=(e,t,s=0,a=0)=>{t=t<.005?0:t>.995?1:+t.toFixed(3),s=t?Math.round(s*2)/2:0,a=t?Math.round(a*2)/2:0;let l=t+"|"+s+"|"+a;e._k!==l&&(e._k=l,e.style.opacity=t,e.style.transform=s||a?`translate(${s}px,${a}px)`:"none",e.style.visibility=t?"":"hidden")},_t=new Set,ve=(e,t)=>{t<.01||(_t.add(e),e.stage.classList.add("on"),e.stage.classList.toggle("live",t>.55))},Ts=(e,t)=>e.forEach((s,a)=>s.classList.toggle("on",a===t));function To(){if(P){let a=L(Math.min(E*.86,g.box?g.box.y-g.box.h-62+(F>0?26:-2):1e4)/744,.24,.62),l=[E*.5,Math.min(M*.3,62+a*372)];return{C:l,s:a,sb:Math.max(l[0]/735,(E-l[0])/1985,l[1]/620,(Q-l[1])/916)}}let e=[F>0?E*.27:E*.73,M*.45],t=F>0?e[0]:E-e[0],s=Math.max(t/735,(E-t)/1985,e[1]/620,(Q-e[1])/916);return{C:e,s,sb:s}}function _o(e,t={}){let s=t.fall??1,a=1-s,l=t.words,f={res:ne,flake:G("flake.webp").tex,C:le(e.C),lamp:Ce,fall:[Math.sin(s*8.5)*a*170,-760*a**1.25],tilt:[Math.sin(s*10.5)*a*1.25+ue[0]*.1,Math.cos(s*7.5)*a*1.05-ue[1]*.08],s:e.s*O,roll:t.roll||0,flip:F,spin:-a*2.6,near:t.near||0,dusk:t.dusk??.16,shade:l?le([l.x,l.y,(l.w*1.12+60)*(t.wide||1),(l.h*1.05+90)*(t.wide||1)]):[0,0,1,1]};se(n,k.HAND,{...f,air:G("air.webp").tex,wool:G("wool.webp").tex,sb:e.sb*O,lit:t.lit||0,open:t.open||0,alpha:t.alpha??1,dawn:t.dawn||0,grown:t.grown??1,woolShow:t.wool??1,deep:t.deep||0,grain:.014})}let Rt={x:0,y:0,R:1,r:1};function _s(){let e=o("#bar").offsetHeight,t=P||E<820;B.classList.toggle("stack",t),B.classList.toggle("up",P);let s=parseFloat(getComputedStyle(Y).insetInlineStart)||24,a=L(Math.min(E,M)*(P?.122:.105),36,68),l=t?Y.offsetHeight+4:0,f=M-e-l-10,c,w;P?(c=Math.min((E/2-8-a/2)/.866,f/2-a*.433-11,330),w=c-(a/2+10)/.866):(c=Math.min((f/2-a*.433-3)/.866,t?E/2-14-a/2:E*.212,340),w=c-a*.5-Math.max(13,c*.125));let v=t?E/2:F>0?Math.max(E*.275,s+c+a/2):Math.min(E*.725,E-s-c-a/2),_=e+l+f/2+(P?-6:1);Rt={x:v,y:_,R:c,r:w,tw:a};for(let[i,p]of[["--cx",v],["--cy",_],["--r",w],["--tw",a]])_e.style.setProperty(i,p.toFixed(1)+"px");ht.forEach((i,p)=>{let R=(P?-90:-120)+p*60,A=Math.cos(R*Math.PI/180),I=Math.sin(R*Math.PI/180);i._c=[A*c,I*c],i.style.left=v+A*c+"px",i.style.top=_+I*c+"px",i.className=(i.classList.contains("lit")?"lit ":"")+(Math.abs(I)>.8&&(!P||I<0)?P?"to-"+(F>0?"l":"r"):A<0?"to-l":"to-r":"")})}let Z={lit:0,to:0,t:-1},Rs=[[-187,482,0],[187,482,1],[-168,661,0],[168,661,1],[0,816,2],[-76,327,0],[76,327,1]],Ro={4:[5,1,2,4],5:[5,2,3,6,4],6:[5,6,0,1,3,4],7:[5,6,0,1,2,3,4]},$={fit(){let t=!P&&M<470;if(this.list=P||t,B.classList.toggle("list",this.list),B.style.setProperty("--gap","999px"),this.list){for(let i of K)for(let p of[i,o("h3",i),...r("li",i)])p.style.left=p.style.top=p.style.transform="",i._d="";for(let i of K)for(let p of r("li",i))p.className="";if(t){let i=Math.min((M-64)/2,E*.21);this.s=i/930,this.H=[F>0?E-i-26:i+26,50+(M-50)/2],this.base=F>0?Math.PI:0,B.style.setProperty("--hw",154*this.s+"px"),B.style.setProperty("--side",2*i+60+"px"),j.style.left=(F>0?E-2*i-60:E+2*i+60)/2+"px",j.style.top=M-38+"px";return}let c=56,w=Math.max(...K.map(i=>i.offsetHeight)),v=Math.max(60,Math.min(E*.48,(M-c-w-64)/2)),_=c+2+v+Math.max(0,M-c-w-64-2*v)*.4;this.s=v/930,this.H=[E/2,_],this.base=Math.PI/2,B.style.setProperty("--hw",154*this.s+"px"),j.style.left=E/2+"px",j.style.top=M-44+"px";for(let i of K)i.style.top=_+v+12+"px";return}else{let c=Math.max(...K.flatMap(v=>r("li",v)).map(v=>(v.className="tip",o("b",v).offsetWidth)))+16;this.s=Math.min((E*.95-c)/(154*1.15+905),(M-172)/456);let w=E*.035+154*1.15*this.s+Math.max(0,E*.95-(154*1.15+905)*this.s-c)*.45;this.H=[F>0?E-w:w,M*.5+30],this.base=F>0?Math.PI:0}let s=this.s,a=Math.cos(this.base),l=Math.sin(this.base),f=154*s;B.style.setProperty("--hw",f+"px"),B.style.setProperty("--gap",179*s+"px"),B.style.setProperty("--ts",84*s+"px"),j.style.left=this.H[0]+"px",j.style.top=this.H[1]+f*.5+"px",K.forEach(c=>{let w=o("h3",c),v=r("li",c),_=this.seat(v,Ro[v.length]||Ro[7]);w.style.left=this.H[0]+"px",w.style.top=this.H[1]-f*.06+"px",c._d="",v.forEach((i,p)=>{let[R,A,I]=Rs[_[p]],q=R*(a<0||a>0,1),W=this.H[0]+a*A*s-l*q*s,fe=this.H[1]+l*A*s+a*q*s*(a?Math.sign(a):1);i.className=["above","below","tip"][I]+(_[p]>4?" near":""),i._p=[W-this.H[0],fe-this.H[1]],i.style.left=W+"px",i.style.top=fe+"px",i.style.setProperty("--in",(.05+A/2600).toFixed(2)+"s")})})},arm:-1,sweep:2,seat(e,t){for(let c of e)c.className="tip";let s=e.map(c=>o("b",c).offsetWidth),a=e.map((c,w)=>w).sort((c,w)=>s[c]-s[w]||c-w),l=[],f=t.filter(c=>c<4);return t.filter(c=>c>4).forEach((c,w)=>{l[a[w]]=c}),l[a[a.length-1]]=4,e.map((c,w)=>l[w]===void 0?f.shift():l[w])},carry(e,t){let s=K[e],a=t.toFixed(3);if(s._d===a)return;s._d=a;let l=-t*Math.PI/3,f=Math.cos(l)-1,c=Math.sin(l);if(s.style.opacity=(1-y(.05,.24,Math.abs(t))).toFixed(3),!this.list)for(let w of s._l||(s._l=r("li",s)))w.style.transform=+a?`translate(${(w._p[0]*f-w._p[1]*c).toFixed(1)}px,${(w._p[0]*c+w._p[1]*f).toFixed(1)}px)`:"none"},draw(e){let t=e.act;!G("crystal.webp").ready&&!he["crystal.webp"].failed&&(n.late=!0),se(n,k.NIGHT,{res:ne,crystal:G("crystal.webp").tex,grow:G("crystal-grow.webp").tex,H:le(e.H||this.H),lamp:Ce,s:(e.s||this.s)*O,turn:this.base+Math.PI/2-t*Math.PI/3+(e.turn||0),alpha:e.alpha??1,arm:-Math.PI/2+Math.round(L(t,0,5))*Math.PI/3,sweep:e.sweep??this.sweep,frozen:e.frozen??1.1,quiet:e.quiet??1,dim:Math.max(e.dim??.3,this.list?.5:0),stars:1,glow:1.15,big:e.big??.86})}},Lo=(e,t)=>({x:e.x-e.w+(t[0]+t[2])*e.w,y:e.y-e.h+(t[1]+t[3])*e.h,w:(t[2]-t[0])*e.w,h:(t[3]-t[1])*e.h}),Ls=(e,t,s)=>({x:C(e.x,t.x,s),y:C(e.y,t.y,s),w:C(e.w,t.w,s),h:C(e.h,t.h,s)}),Ao=(e,t)=>({x:ae[0]+(e.x-ae[0])*t,y:ae[1]+(e.y-ae[1])*t,w:e.w*t,h:e.h*t});function As(e,t){let[,s,a,l]=Nt[e.id][t],f=e.vis,c=e.rest[0],w=Math.min(f.w*1.94/s,f.h*1.9/a,(Nt[e.id][t][0]?1.35:1.75)/Math.min(O,1.5),!P&&a>s?f.w*1.24/s:1e3),v={x:c.x,y:c.y,w:s*w/2,h:a*w/2};return e.id==="wafd"&&(v.x=L(L(Lo(c,l).x,c.x-c.w*.72,c.x+c.w*.72),(!P&&e.sw<0?f.x-f.w:20)+v.w,(!P&&e.sw>0?f.x+f.w:E-20)-v.w)),v}let Wt=(e,t)=>{let s=L((t-e.arr)/e.gap,0,e.n),a=Math.floor(s);return a+y(.16,.86,s-a)};function jt(e,t,s,a={}){let l=G(e.pics[0].dataset.f),f=e.rest[0],c=Nt[e.id]||[],w=L((t-1)/1.1),v=Math.sign(f.x-E/2)||1,_={x:v*w*w*E*.16},i=[v*(.55*(1-y(.35,1,t))-w*.95),0],p=(a.alpha??1)*y(.235,.34,t)*(1-y(.55,1,w)),R=I=>{let q=Ao(I,t);return q.x+=_.x,q},A=L(s,0,1)*(s>0?1:0);Tt(l,R(f),{...a,k:Math.min(1.6,t),tilt:i,alpha:p,dim:Math.min(1,A)*.46,soft:(a.soft||0)+5*(1-y(.26,.62,t)),gloss:a.gloss});for(let I=0;I<c.length;I++){let q=s-I;if(q<=.01||q>=1.99)continue;let W=L(q),fe=L(q-1),Se=c[I],xe=As(e,I),de=1-(1-W)**2.2,te=Ls(Lo(f,Se[3]),xe,de);if(fe){let pe=1+fe*.42;te={x:ae[0]+(te.x-ae[0])*pe+v*fe*40,y:ae[1]+(te.y-ae[1])*pe,w:te.w*pe,h:te.h*pe}}let oe=Se[3];Tt(Se[0]?G(Se[0]):l,R(te),{k:Math.min(1.6,t),rim:8,frost:.5,tilt:[i[0]+v*((1-de)*.5-fe*.5),(1-de)*-.35],alpha:p*y(0,.22,W)*(1-y(.08,.62,fe)),part:Se[0]?void 0:[oe[0],oe[1],oe[2]-oe[0],oe[3]-oe[1]],gloss:C(-1.3,1.5,de)})}}function So(e,t,s,a){let l=e.vis,f=P?l.h*.885:Math.min(l.h*.885,l.w*1.75),c=f*.4483,w=G(e.pics[0].dataset.f),v=P?E*.27:l.w*.52,_=P?l.x:l.x-F*Math.max(0,v*.74+c-l.w),i=[0,1,2].sort((p,R)=>Math.abs(R-t)-Math.abs(p-t));for(let p of i){let R=p-t,A=Math.min(1,Math.abs(R)),I=y(p*.1,.72+p*.14,s),q=(1-.2*A)*C(.72,1,I)*(1+a*.5),W={x:_-F*(p-1)*v*(.74+.26*A)+F*a*E*.12,y:l.y-l.h*.075+(1-I)*M*.62+a*a*M*.9,w:c*q,h:f*q};if(Tt(w,W,{kind:1,rim:4.5*q,round:15*q,part:xa[p],tilt:[L(-F*R,-1,1)*-.52,(1-I)*-.5],dim:.5*A,alpha:y(0,.2,I),shadow:1,gloss:A<.02?9:C(1.4,-1.4,A)}),U[p]){let fe=(1-y(.12,.45,Math.abs(R)))*y(.8,1,I)*(1-y(0,.2,a));U[p].style.left=(P?L(W.x-165,8,E-338):W.x-165)+"px",U[p].style.top=l.y-l.h*.06+f+"px",J(U[p],fe)}}}let Gt=(e,t)=>({mist:le([e.wb.x,e.wb.y,e.wb.w*.86,e.wb.h*.92]),mistc:[.925,.963,1,.93*t],soft:P?60:105}),Fe=0;function zo(e,t,s={}){let a=$e[e.id],l=C(a.a,a.b,t),f=$e[T[e.i-1].id],c=L((Fe-1.6)*.013,0,.11);f&&(f.roll!==a.roll||f.b!==a.a)&&t<.2&&Ne(f,f.b+(l-a.a),{blur:c}),Ne(a,l,{blur:c,...s,alpha:f&&(f.roll!==a.roll||f.b!==a.a)?y(.02,.2,t):1});let w=T[e.i+1]&&$e[T[e.i+1].id];return w&&w.roll!==a.roll&&t>.6&&we[w.roll].see(w.a/2),l}function Vt(e,t){let s=Ze/(Ze-Math.min(t,Ze*.72));if(s>2.6)return;let a=1-y(0,9,t);e.type==="proj"&&jt(e,s,e.n),e.type==="pair"&&Po(e,s),e.words&&J(e.words,a,e.sw*y(0,12,t)*90);for(let l of e.halfW||(e.halfW=r(".half .words",e.el)))J(l,a);ve(e,a)}function Po(e,t,s){e.pics.forEach((a,l)=>{let f=L((t-1)/1.1),c=Math.sign(e.rest[l].x-E/2)||(l?-F:F),w=Ao(e.rest[l],t);w.x+=c*f*f*E*.1,Tt(G(a.dataset.f),w,{rim:9,k:Math.min(1.6,t),tilt:[c*(.62*(1-y(.35,1,t))-f*.8),0],alpha:y(.235,.34,t)*(1-y(.5,1,f)),soft:5*(1-y(.26,.62,t)),gloss:s})})}let Ss={top(e,t){let s=To(),a=x.raqeeb,l=e.tell,f=Math.max(Q/2,Q/4+E*.433)*1.05,c=f/60,w=P?L((X.box.y-X.box.h-M*.34-8)/372,s.s*1.2,.9):Math.max(s.s*1.9,.9),v=y(0,l,t),_=L((t-l-10)/(e.len-l-10)),i=C(_,_*_*(3-2*_),.45),p=s.s*Math.exp(Math.log(w/s.s)*v+Math.log(c/w)*i),R=60*p,A=y(0,.75,_),I=[C(C(s.C[0],P?E*.5:s.C[0]+F*E*.015,v),ae[0],A),C(C(s.C[1],P?M*.34:M*.5,v),ae[1],A)],q=122-Ie*Ut/R;if(R>58){let xe={roll:0,way:1},de=y(20,66,q);de>0&&Kt(0,0),Ne(xe,q,{hole:[Ie*Ut/(238-q)*.985,7*O,de].map((te,oe)=>oe?te:te*O),blur:L((Fe-2.4)*.008,0,.07)})}if(_<1){let xe=d.done?0:d.under,de=F*-y(.1,.85,_)*Math.PI/6,te=t<170?g.both:X.box,oe={res:ne,q:O,nest:[I[0],I[1]+xe,p,de],gone:y(14,175,t),finger:[(ue[0]+1)*E/2,(ue[1]+1)*M/2,at]},pe=l["wool.webp"]?.ready&&l["flake.webp"].ready,Be=xe>=Q&&pe&&!Oo;Be&&(Oo=!0,n.enable(n.SCISSOR_TEST),n.scissor(0,0,1,1)),(xe<Q||Be)&&_o({C:[I[0],I[1]+xe],s:p,sb:s.sb*(p/s.s)**.8},{grown:d.grown,roll:de,near:y(1.5,3.4,p),open:y(62,150,R),words:{...te,y:te.y+xe},wide:t<170?1.25:1.1,dusk:.16+.1*v,deep:1-y(20,210,t),wool:1-y(4,7,p)}),Be&&n.disable(n.SCISSOR_TEST),d.done||d.sky(oe),d.letters(oe),d.done||d.fall(oe)}let W=1-y(16,120,t),fe=y(150,270,t)*(1-y(l+50,l+200,t)),Se=ge>0?.011:d.shown;J(g,W*Se,F*(1-W)*60),J(D,W*Se,0,(1-W)*-30),J(X,fe,F*(t<l?(1-fe)*70:0),0),ve(e,Math.max(W,fe,.02)),e.stage.classList.toggle("live",t<90),a&&t>l&&we[0].see(L(q,0,200)/2)},room(e,t){let s=L(t/e.arr),a=C(81,206,xt(s)),l=Wt(e,t),f=Ie*Ut/Math.max(4,238-a)*.985;Kt(s,0),s<1?Ne({roll:0,way:1},a,{hole:[f*O,7*O,1],blur:L((Fe-1.6)*.012,0,.1)}):(we[0].see($e.showroom.a/2),Ae||Ne({roll:0,way:1},a,{alpha:0})),So(e,l,y(.52,1,s),0),J(e.words,y(.6,.95,s),F*(1-y(.6,.95,s))*70),ve(e,y(.5,.9,s)),s>=1&&(Qt=!0)},proj(e,t){let s=T[e.i-1],a=L(t/e.arr),l=$e[e.id],f=xt(a),c=l.b-l.a,w=C(l.a,l.b,f),v=Ze/(Ze+c*(1-f)),_=y(.62,.97,a),i=Wt(e,t);if(s.type==="room"){let p=L(a/.5);if(a<.5&&(Kt(1,p),Ne({roll:0,way:1},206,{alpha:0}),So(s,s.n,1,y(0,.8,p)),J(s.words,1-y(0,.35,p),F*p*90),ve(s,1-y(0,.5,p))),a>=.42){let R=y(.46,.82,a);Ne(l,w,{alpha:y(.42,.5,a),blur:L((Fe-1.6)*.012,0,.1),mist:R<1?le([E/2,M/2,E,M]):Gt(e,1).mist,mistc:R<1?[.925,.963,1,1-R]:Gt(e,_).mistc,soft:105}),R>0&&jt(e,v,i,{gloss:C(-1.4,1.5,y(.6,1,a)),alpha:R})}}else{zo(e,f,_?Gt(e,_):{});let p={gloss:C(-1.4,1.5,y(.6,1,a))};e.id==="mirage"&&(p.wave=1-y(.66,1,a),p.time=t*.02),e.id==="tibyan"&&(p.soft=16*(1-y(.62,1,a))*y(.3,.5,a)),jt(e,v,i,p),a<.5&&Vt(s,w-l.a)}J(e.words,_,e.sw*(1-_)*80),ve(e,_),Ts(e.steps,Math.round(i)-1)},pair(e,t){let s=T[e.i-1],a=L(t/e.arr),l=$e[e.id],f=xt(a),c=C(l.a,l.b,f),w=Ze/(Ze+(l.b-l.a)*(1-f)),v=y(.62,.97,a),_=Math.min(...e.hb.map(p=>p.y-p.h)),i=Math.max(...e.hb.map(p=>p.y+p.h));zo(e,f,v?{mist:le(P?[E/2,M*.55,E*.5,M*.5]:[E/2,(_+i)/2,E*.47,(i-_)/2*.8]),mistc:[.925,.963,1,(P?.8:.92)*v],soft:P?50:80}:{}),Po(e,w,C(-1.4,1.5,y(.6,1,a))),a<.5&&Vt(s,c-l.a);for(let p of e.halfW||(e.halfW=r(".half .words",e.el)))J(p,v,0,(1-v)*40);ve(e,v)},night(e,t){let s=T[e.i-1],a=L(t/e.arr),l=$e[e.id],f=xt(a),c=C(l.a,l.b,f),w=Wt(e,t),v=Math.round(w),_=y(.35,1,a);if($.draw({act:w,s:$.s*C(.16,1,_**1.6),H:[C(ae[0],$.H[0],_),C(ae[1],$.H[1],_)],turn:(1-_)*-F*1.4,quiet:_,dim:C(.8,.3,_)}),a<1){let p=Ie*Ut/Math.max(4,346-c)*.985;Ne(l,c,{hole:[p*O,7*O,y(0,.22,a)],blur:L((Fe-1.6)*.013,0,.11)}),a<.5&&Vt(s,c-l.a)}let i=a>.93&&Math.abs(w-v)<.24?v:-1;K.forEach((p,R)=>p.classList.toggle("on",R===i)),i>=0&&$.carry(i,w-i),z.forEach((p,R)=>R===v?p.setAttribute("aria-current","true"):p.removeAttribute("aria-current")),i>=0&&i!==$.arm&&($.sweep=.1),i>=0?$.arm=i:a<.5&&($.arm=-1),ve(e,y(.85,1,a)),J(o(".arms h2"),y(.9,1,a)),J(j,y(.9,1,a))},path(e,t){let s=T[e.i-1],a=L(t/e.arr),l=xt(a),f=Io(-1),c=f.x,w=y(.5,.9,a),v=y(.55,.95,a),_=f.s;ko(0,Fo(0)),v<1&&$.draw({act:5,H:[C($.H[0],c,y(0,.9,a)),C($.H[1],M*.53,y(0,.9,a))],s:C($.s,_*.42,l),turn:l*F*1.7,quiet:1-y(0,.2,a),dim:C(.3,1,y(0,.25,a)),frozen:C(1.04,.09,y(.05,.92,a)),alpha:1-v,sweep:2}),qo(c,M*.53,_,f.f,v,0);let i=1-y(0,.16,a);i?(K.forEach((R,A)=>R.classList.toggle("on",A===5)),$.carry(5,-l*F*1.7*3/Math.PI),ve(s,i)):K.forEach(R=>R.classList.remove("on")),J(j,i),J(o(".arms h2"),i),$.arm=-1;let p=P?y(e.arr+112,e.arr+222,t):0;J(e.words,w*(1-p),e.sw*(1-w)*80,p*-46),ve(e,w*(1-p)),Re.see(0)},flow(e,t){let s=t+e.top,a=T[e.i-1],l=s+M*.53,f=e.marks,c=f.length,w=c-1,v=0;for(;v<w&&l>f[v+1];)v++;let _=e.top+M*.2,i=l<f[0]?L((s-_)/(f[0]-M*.53-_))-1:v<w?v+(l-f[v])/(f[v+1]-f[v]):w,p=e.edges.map(I=>I-s),R=Io(i),A=i-Math.floor(i);if(p[0]>-90){let I=i<w-1?(i+1)/w*226:C(226,bt,L(i-w+1)*.55+L((s-e.about)/M)*.45);ko(I,Fo(I));let q=P?0:1-y(0,M*.34,t);a.words&&q&&(J(a.words,q,0,-t*.9),ve(a,q)),qo(R.x,Math.min(R.y+y(0,90,s-e.about)*50,p[0]-R.s*316),R.s,R.f,1,i<w?Math.sin(Math.PI*L((A-.12)/.76))*.5:0,i*.55)}else Ae=null;if(!P){let I=(1-y(w-.85,w-.55,i))*y(-.75,-.3,i),q=L(Math.round(i),0,w-1),W=je[q].parentNode,fe=je[L(q+(A<.5?1:-1),0,w-1)].parentNode,Se=fe!==W&&i>0&&i<w-1?y(.02,.22,Math.abs(A-.5)):1,xe=o("h3",W).textContent.replace(/(\d{4}).+/,"$1");et.textContent!==xe&&(et.textContent=xe),J(et,I*Se,0,0),et.style.left=R.x+"px",et.style.top=Math.min(M-48,M*.53+R.s*372*Math.min(1,R.f)+16)+"px",je.forEach((de,te)=>{let oe=te-i,pe=Math.abs(oe);if(pe>1.7)return;J(o(".txt",de),1-y(.3,.85,pe)*.92,0,oe*40);let Be=o(".shots",de);Be&&zs(Be,oe,1-y(.45,1,pe)*.75)}),i>w-1.7&&J(Xt,1-y(.3,.85,w-i)*.92,0,(w-i)*40),e.panes.forEach((de,te)=>{let oe=te===1||te===2?mo[te-1]:te===3?uo[F>0?0:1]:null,pe=(s-de.top)/M;oe&&pe>-1.2&&pe<.5&&oe.forEach((Be,ss)=>Ps(Be,1-y(-.8+ss*.045,-.22+ss*.026,pe)))})}p[2]<M+190&&Do(s),p[0]<Q+60&&Co(p,s,R.x)},land(e,t){let s=t+e.top,a=x.road.edges.map(l=>l-s);Do(s),a[2]>-210&&Co(a,s,0)}};function Io(e){let t=x.road.poses,s=t.length-1,a=L(e+1,0,s),l=Math.min(s-1,Math.floor(a)),f=y(.1,.9,a-l),c=t[l],w=t[l+1],v=P?1:C(1.55,1,L(a/s)**.8);return{x:C(c.x,w.x,f),y:C(c.y,w.y,f),s:C(c.s,w.s,f)*v,f:C(.085,1.1,L((l+f)/s))}}let zs=(e,t,s)=>{let a=Math.abs(t)<.004?"none":`perspective(1000px) translateY(${(t*70).toFixed(1)}px) rotateX(${(t*-30).toFixed(2)}deg)`;e._k!==a+s&&(e._k=a+s,e.style.transform=a,e.style.opacity=s)},Ps=(e,t)=>{t=t<.003?0:+t.toFixed(3),e._k!==t&&(e._k=t,e.style.transform=t?`perspective(1100px) translateY(${(t*120).toFixed(1)}px) rotateX(${(t*-34).toFixed(2)}deg) scale(${(1-t*.1).toFixed(4)})`:"none",e.style.opacity=1-t*.9)},Co=(e,t,s)=>{let a=G("wall.webp",{wrap:n.REPEAT});!a.ready&&!a.failed&&(n.late=!0),se(n,k.UNDER,{res:ne,wall:a.tex,edge:e,lamp:Ce,seat:[s,0],q:O,drift:t,dawn:1})},Fo=e=>({tone:.92*(1-y(150,292,e)*.3),mist:it,mistc:it});function qo(e,t,s,a,l,f,c=0){se(n,k.FALL,{res:ne,flake:G("flake.webp").tex,grow:G("grow.webp").tex,at:le([e,t]),lamp:Ce,tilt:[Math.sin(c*3.1)*.42+ue[0]*.2,Math.cos(c*2.3)*.3-ue[1]*.2],s:s*O,spin:c*1.4,frozen:a,alpha:l,halo:.34,flash:f})}function Do(e){let t=x.contact,s=To(),a=e-t.top,l=L((a+M*.45)/(M*.45+110)),f=y(-M*.02,120,a),c=y(70,300,a),w=Math.log((Rt.R+6)/372/s.s),v=s.s*Math.exp(w*c),_=[C(s.C[0],Rt.x,c),C(s.C[1],Rt.y,c)],i=Math.max(s.sb*(v/s.s)**.8,_[0]/735,(E-_[0])/1985,_[1]/620,(Q-_[1])/916),p=Z.t,R=p<0?1:p<.8?1-(p/.8)**2.2:L((p-.85)/.85);_o({C:_,s:v,sb:i},{dawn:1,dusk:0,fall:l*R,words:Y.box,wide:1.4,roll:P?0:Math.PI/6*c,lit:Z.lit}),J(Y,f,P||E<820?0:F*(1-f)*70),ve(t,f);let A=y(.62,.98,c);re._z!==A&&(re._z=A,re.style.opacity=A===1?"":A,re.style.scale=A===1?"":.55+.45*A,re.style.visibility=A?"":"hidden"),ht.forEach((I,q)=>{let W=y(.55+q*.035,.8+q*.036,c);I._z!==W&&(I._z=W,I.style.opacity=W,I.style.visibility=W?"":"hidden",I.style.transform=W===1?"none":`translate(${(I._c[0]*(W-1)*.5).toFixed(1)}px,${(I._c[1]*(W-1)*.5).toFixed(1)}px) scale(${(.4+.6*W).toFixed(3)})`)})}function Kt(e,t){let s=Math.max(E/2200,Q/1242)*1.004,a=G("room.webp"),l=C(.7,1,y(0,1,e))*Math.exp(y(0,1,t)*1.75),f=2200*s,c=1242*s,w=P?L(.3,E/2/f,1-E/2/f):.5,v=P?.5:(M*.5+2)/c,_=y(0,.9,t),i=[C(w,.355,_),C(v,.24,_)];if(!a.ready)return;let p=x.raqeeb.wb;se(n,k.ROOM,{res:ne,pic:a.tex,maps:G("room-maps.webp").tex,C:le(ae),pivot:i,shift:[ue[0]*-.01*F+(1-e)*.02,ue[1]*-.008],s:s*l*O,flip:F,alpha:1,dark:y(.58,.92,e)*(1-y(0,.5,t)),white:y(.35,.95,t),time:Jt,ping:1-y(0,.3,t),snow:1,shade:le([p.x,p.y,p.w*1.25+40,p.h*1.2+70])})}let N=0,Jt=0,Qt=!1,ye=-1,He=0,rt=1,Lt=1;function Zt(){let e=0;for(let a of T)a.top<=N+.5&&(e=a.i);let t=T[e];e!==ye&&(ye=e,yo(e),Cs(e)),Qt=!1,n.late=!1,Ae=null,_t=new Set,n.clearColor(...d.done?[.04,.12,.28]:m,1),n.clear(n.COLOR_BUFFER_BIT),t.type!=="flow"&&J(et,0),Ss[t.type](t,N-t.top),qe>0&&se(n,k.FOG,{res:ne,C:le(ae),m:qe,time:Jt});for(let a of T)a.stage&&!_t.has(a)&&a.stage.classList.remove("on","live");let s=t.type==="proj"?N-t.top>t.arr*(T[e-1].type==="room"?.42:0):t.type==="pair"||t.type==="night"&&N-t.top<t.arr*.55||t.type==="top"&&N>t.len*.82||t.type==="room"&&N-t.top<t.arr*.45;if(Lt=s?1:0,t.type!=="flow"||N-t.top<M*.4){n.enable(n.SCISSOR_TEST);let a=C(t.type==="top"?76:156,96,rt)*O;n.scissor(0,ne[1]-Math.ceil(a),ne[0],Math.ceil(a)),se(n,k.VEIL,{res:ne,high:a,day:rt}),n.disable(n.SCISSOR_TEST)}if(d.seen&&B.classList.remove("iced"),!d.done&&d.shown===0&&N>40&&d.end(),d.shown>0&&window.hush&&(removeEventListener("wheel",window.hush),window.hush=null),B.classList.toggle("intro",d.shown===0),Is(N),B.classList.toggle("is-day",!!s),B.classList.toggle("at-top",N<90),B.classList.toggle("in-road",t.type==="flow"&&N-t.top>M*.3),t.type==="flow"){let a=N+M*.5;Uo(a>x.contact.top?"contact":a>t.courses?"certificates":a>t.awards?"awards":a>t.about?"about":"experience")}B.classList.toggle("in-work",t.type==="room"&&N-t.top>t.arr*.8||t.type==="proj"||t.type==="pair")}let Uo=e=>u.light(u.ids.indexOf(e)),Is=e=>{let t=0;for(;t<ot.length-2&&e>ot[t+1];)t++;u.at(t+L((e-ot[t])/Math.max(1,ot[t+1]-ot[t])))},Cs=e=>{let t=T[e].id;t!=="road"&&Uo(e>=x.raqeeb.i&&e<=x.more3.i?"raqeeb":t==="skills"?"skills":t==="experience"?"experience":t==="contact"?"contact":"top")},ge=0,Ve=null,$t=0,No=["raqeeb","showroom","odoo","mirage","more1","skills","experience","contact"].map(e=>x[e]);function Fs(){ge++;for(let t in k)if(!k[t].warm&&k[t].ready()){k[t].warm=!0,n.enable(n.SCISSOR_TEST),n.scissor(0,0,1,1),se(n,k[t],{res:ne,s:1,alpha:0}),n.disable(n.SCISSOR_TEST);break}ge===3&&(Ve=document.createElement("div"),Ve.className="film is-day in-work coat bare",Ve.inert=!0,Ve.setAttribute("aria-hidden","true"),Ve.append(o("#bar").cloneNode(!0)),document.body.append(Ve));let e=ge>9||N>5;if(ge>2&&!e)for(let t of No)t.el.classList.add("under"),t.stage.classList.add("on","coat");if(e){Ve?.remove();for(let t of No)t.el.classList.remove("under"),t.stage.classList.remove("coat"),_t.has(t)||t.stage.classList.remove("on","live");ge=-1}}let Ho=0,Oo=!1,Bo=()=>he["flake.webp"].ready&&he["wool.webp"].ready&&he["air.webp"].ready;function qs(){if(d.busy&&Bo())return ro();let e=2;for(let s of[...we,Re])s&&e>0&&(e-=s.unload(e));let t=0;return(e>0||++Ho>3)&&(Ho=0,t=is(n)),t||ro()||[...we,Re].some(s=>s&&s.out.size)}let dt=0,Xo=0,ee=null,qe=0,pt=0,eo=!1,At=!1,Yo=1,Ee=0,Me=!1,Ke=[],Oe=0,to=0,oo=!0,ie=()=>{!dt&&!Me&&(dt=requestAnimationFrame(Ds))};function Ds(e){if(dt=0,Me)return;let t=e-Xo,s=oo||t>400,a=s?16:Math.min(t,100);if(Xo=e,oo=!1,Jt+=a/1e3,ee){let c=L((e-ee.t)/ee.T),w=ee.soft?c*c*(3-2*c):1-(1-c)**2.6,v=C(ee.a,ee.b,w);scrollTo({top:v,behavior:"instant"}),c>=1&&(ee=null),N+=(v-N)*(1-Math.exp(-a/28)),ee||(N=scrollY)}else{let c=scrollY;N+=(c-N)*(1-Math.exp(-a/70)),Math.abs(c-N)<.4&&(N=c)}Fe=C(Fe,Math.abs(N-He)*.29*(16.7/a),.5),He=N;for(let c of[0,1])Ce[c]+=(Mt[c]-Ce[c])*(1-Math.exp(-a/110)),ue[c]+=(kt[c]-ue[c])*(1-Math.exp(-a/130));at+=(Ge-at)*(1-Math.exp(-a/160)),Math.abs(Ge-at)<.004&&(at=Ge);let l=qs();$t=$t||e;let f=ge>0||d.seen||e-$t>3e3;d.done||(d.step(a,ge<0,Bo(),t),N>640&&d.end()),$.sweep<1.3&&($.sweep+=a/620),Z.lit+=(Z.to-Z.lit)*(1-Math.exp(-a/150)),Math.abs(Z.to-Z.lit)<.01&&(Z.lit=Z.to),Z.t>=0&&(Z.t+=a/1e3,Z.t>1.75&&(Z.t=-1)),Te&&Te(e),Zt(),ge<0?Us(a,s,l):f&&Fs(),rt!==Lt&&(rt+=Math.sign(Lt-rt)*Math.min(Math.abs(Lt-rt),a/170),ie()),l||ge>=0||n.late||Qt||ee||Te||N!==scrollY||!d.done||$.sweep<1.3||Z.t>=0||Z.lit!==Z.to||Fe>.02||at!==Ge||Math.abs(Mt[0]-Ce[0])+Math.abs(Mt[1]-Ce[1])>.004||Math.abs(kt[0]-ue[0])+Math.abs(kt[1]-ue[1])>.004?ie():oo=!dt}function Us(e,t,s){if(t||Oe>3){Ke.length=0;return}if(s||(Ke.push(e),Ke.length<40&&Ke.reduce((l,f)=>l+f)<1600))return;let a=Ke.sort((l,f)=>l-f)[Math.floor(Ke.length*.6)];if(Ke=[],st<1&&to>=0&&a<18){++to>4&&(to=-1,st=1,Oe=0,gt());return}if(Oe&&Oe.ms&&a>Oe.ms*.9){st=1,Oe=9,gt();return}if(a>23){let l=(Oe.n||0)+1;st=Math.max(.6,1-.2*l),Oe=l>2?9:{n:l,ms:a},gt()}}let ke=null,Wo=1/0,Je=(e,t,s)=>{!s&&e>Ue-5&&e-scrollY>M&&(s=1150),ke=null,e=L(e,0,Ue),ee={a:scrollY,b:e,t:performance.now(),T:s||L(190+Math.abs(e-scrollY)*.82,240,900),soft:t},ie()};function Ns(){if(pt=0,ee||eo||At||Te||Me||so||It.debug.still)return;let e=scrollY;if(tt.some(l=>e>l[0]+1&&e<l[1]-1))return;let t=0,s=ce.at(-1);for(let l of ce)if(l<=e+1&&(t=l),l>=e-1){s=l;break}if(Math.abs(e-t)<1.5||Math.abs(e-s)<1.5)return;let a=Math.min(34,(s-t)*.2);Je(Yo>0?e-t>a?s:t:s-e>a?t:s)}let jo=e=>{clearTimeout(pt),pt=setTimeout(Ns,e)},Hs=()=>{let e=scrollY;if(ke!==null&&!ee&&performance.now()<Wo&&Math.abs(e-Ee)>1){clearTimeout(pt),mt(ke,!1,!0);return}!ee&&e!==Ee&&(Yo=e>Ee?1:-1,jo(130)),Ee=e,ie()},so=!1,Qe=e=>{ke=null,d.rate=3.5,ee&&(ee=null,Ee=scrollY),At=!1,so=e===!0};function Go(e){let t=ee?ee.b:scrollY;if(tt.some(s=>e>0?t>s[0]-3&&t<s[1]-3:t>s[0]+3&&t<s[1]+3))return!1;if(e>0){let s=ce.find(a=>a>t+3);if(s===void 0)return!1;Je(s,!0)}else{let s=ce.findLast?ce.findLast(a=>a<t-3):[...ce].reverse().find(a=>a<t-3);if(s===void 0)return!1;Je(s,!0)}return!0}function Os(e){if(ke=null,e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||document.querySelector("dialog[open]"))return;if(e.key==="Tab"){Bs(e);return}if(e.target.closest?.("input,textarea,select,summary"))return;if(!d.done&&d.shown===0){d.rate=3.5,/^(Arrow|Page|End|Home| )/.test(e.key)&&e.preventDefault();return}d.rate=3.5;let t={ArrowDown:1,PageDown:1," ":e.shiftKey?-1:1,ArrowUp:-1,PageUp:-1}[e.key];if(!(e.key===" "&&e.target.closest?.("a,button"))){if(t){Go(t)&&e.preventDefault();return}Qe()}}let St=e=>r("a[href],button,input,textarea",e).filter(t=>t.getClientRects().length&&!t.disabled&&t.tabIndex>=0),Vo=()=>{let e=document.activeElement;if(Me||!so||!e?.closest?.("#road"))return;let t=e.getBoundingClientRect(),s=84,a=t.top<s?t.top-s:t.bottom>M-14?Math.min(t.bottom-M+14,t.top-s):0;Math.abs(a)>4&&Je(scrollY+a,!0)},ao=()=>{setTimeout(Vo,110),setTimeout(Vo,520)};function Bs(e){Te&&(scrollTo({top:Te.y,behavior:"instant"}),N=He=Ee=scrollY,Te=null,qe=0,Zt());let t=document.activeElement,s=e.shiftKey?-1:1,a=p=>p.stage||p.el,l=(p,R)=>{e.preventDefault(),p.focus({preventScroll:R})};if(t.closest("#bar")){if(s<0||t.id!=="lang")return;let p=St(a(T[ye])),R=T[ye].stage?p[0]:p.find(A=>A.getBoundingClientRect().bottom>90);R&&(Qe(!T[ye].stage),l(R,!!T[ye].stage),ao());return}let f=T.find(p=>p.el.contains(t))||(t===document.body?T[ye]:null);if(!f)return;let c=St(a(f)),w=c.indexOf(t);if(s>0?w<c.length-1:w>0){f.stage||(Qe(!0),ao());return}let v=T[f.i+s];if(!v)return;if(!v.stage){let p=St(v.el);Qe(!0),l(s>0?p[0]:p[p.length-1],!1),ao();return}e.preventDefault(),mt(v.id,!1);let _=0,i=()=>{let p=document.activeElement;if(p!==t&&p!==document.body||++_>60)return;if(!v.stage.classList.contains("live")){setTimeout(i,50);return}let R=St(v.stage),A=o("h2",v.stage),I=R.length?s>0?R[0]:R[R.length-1]:A;I===A&&(A.tabIndex=-1),I.focus({preventScroll:!0})};setTimeout(i,50)}let Te=null;function mt(e,t,s){let a=typeof e=="number",l=x[e],f=a?document.body:document.getElementById(e);if(!f)return!1;let c;a?c=e:l&&l.type!=="flow"?c=l.type==="land"?Ue:l.top+(l.stops[0]||0):c=f.getBoundingClientRect().top+scrollY-(e==="road"?-M*.42:f.classList.contains("pane")?0:74),c=Math.round(L(c,0,Ue));let w=()=>{let i=!a&&o("h1,h2",f);t&&i&&(i.tabIndex=-1,i.focus({preventScroll:!0}))};if(s)return ke=e,d.end(),scrollTo({top:c,behavior:"instant"}),N=He=Ee=c,ie(),!0;if(Math.abs(c-scrollY)<760)return Je(c,!0),w(),!0;ke=ee=null;let v=0,_=0;return Te=i=>{if(_=_||i,v===0)qe=L((i-_)/230),qe>=1&&(v=1,_=i,d.end(),scrollTo({top:c,behavior:"instant"}),N=He=Ee=scrollY,Fe=0,w());else if(v===1){qe=1;let p=T.findLast?T.findLast(A=>A.top<=c+1):[...T].reverse().find(A=>A.top<=c+1);((!p.stage||bo(p).every(A=>he[A]&&he[A].ready))&&!n.late&&i-_>60||i-_>1500)&&(v=2,_=i)}else qe=1-L((i-_)/330),qe<=0&&(qe=0,Te=null)},Te.y=c,ie(),!0}let Xs=e=>{if(e.pointerType!=="mouse")return;let t=e.clientX/E*2-1,s=e.clientY/M*2-1;Mt=[L(t*.95,-.95,.95),L(s*.85-.28,-.95,.8)],kt=[t,s],Ge||(ue=[t,s]),Ge=1,ie()},Ys=()=>{Ge=0,ie()},Ws=e=>{Qe(),At=e.pointerType==="mouse"&&e.clientX>=B.clientWidth},js=()=>{At=!1},Gs=()=>{eo=!0,Qe()},Ko=()=>{eo=!1,jo(170)},zt=()=>{if(ke!==null){Et(),mt(ke,!1,!0);return}let e=T[Math.max(0,ye)],t=e.len?(scrollY-e.top)/e.len:0,s=ce.indexOf(Math.round(scrollY));Et(),s>=0?scrollTo({top:ce[s],behavior:"instant"}):e.type!=="flow"&&scrollTo({top:e.top+t*e.len,behavior:"instant"}),N=He=Ee=scrollY,ie()},io=()=>B.clientWidth===Pt&&re.contains(document.activeElement)&&document.activeElement.matches("input,textarea")&&matchMedia("(pointer:coarse)").matches;re.addEventListener("focusout",()=>setTimeout(()=>{!Me&&!io()&&Math.abs((o(".probe").offsetHeight||innerHeight)-M)>1&&zt()},350));let Jo=0,Pt=0,Qo=new ResizeObserver(()=>{cancelAnimationFrame(Jo),Jo=requestAnimationFrame(()=>{io()||(Math.abs(b.clientHeight-Q)>1||B.clientWidth!==Pt||Math.abs(B.scrollHeight-M-Ue)>2)&&(Pt=B.clientWidth,zt())})}),Zo=[[window,"scroll",Hs,{passive:!0}],[window,"wheel",Qe,{passive:!0}],[window,"touchstart",Gs,{passive:!0}],[window,"touchend",Ko,{passive:!0}],[window,"touchcancel",Ko,{passive:!0}],[window,"pointermove",Xs,{passive:!0}],[B,"mouseleave",Ys],[window,"pointerdown",Ws,{passive:!0}],[window,"pointerup",js,{passive:!0}],[window,"keydown",Os],[window,"pageshow",()=>ie()]];for(let[e,t,s,a]of Zo)e.addEventListener(t,s,a);o(".ask").addEventListener("click",()=>Go(1));for(let e of T)e.steps.forEach((t,s)=>o("button",t).addEventListener("click",()=>Je(e.top+e.arr+(s+1)*e.gap,!0)));z.forEach((e,t)=>e.addEventListener("click",()=>Je(x.skills.top+x.skills.arr+t*x.skills.gap,!0))),n.wake=()=>ie();for(let e of["flake.webp","wool.webp","air.webp"])G(e);Et(),Pt=B.clientWidth,Qo.observe(document.body),scrollY>0&&scrollY<=200&&B.classList.contains("intro")&&scrollTo({top:0,behavior:"instant"}),N=He=Ee=scrollY,N>200&&d.end();let $o=e=>Promise.all([d.name(e).done,d.w.bits.done]).then(t=>{t.some(s=>s.failed)&&!Me&&(B.classList.add("plainname"),zt())});$o(B.lang),Promise.race([Promise.all([d.name(B.lang).done,d.w.bits.done,d.w.ridge.done,...["flake.webp","wool.webp","air.webp"].map(e=>he[e].done)]),new Promise(e=>setTimeout(e,6e3))]).then(()=>{vo=!0,Me||yo(ye)}),Promise.all(["flake.webp","wool.webp","air.webp"].map(e=>he[e].done)).then(e=>{if(e.some(t=>t.failed)&&!Me)throw It.end(),h(),new Error("the first pictures did not arrive");return Promise.all([G("room.webp").done,G("room-maps.webp").done,we[0].rough()])}).then(()=>G("crystal.webp").done).then(()=>{go().then(()=>$o(F>0?"en":"ar")),G("grow.webp"),G("crystal-grow.webp"),G("wall.webp",{wrap:n.REPEAT})}).catch(e=>console.warn(e.message));let es=0,ts=()=>{clearTimeout(es),es=setTimeout(()=>{!Me&&!io()&&zt()},30)};document.fonts?.ready.then(ts),document.fonts?.addEventListener?.("loadingdone",ts);let os=()=>{setTimeout(()=>{ke!==null&&!Me&&mt(ke,!1,!0)},80),Wo=performance.now()+900};document.readyState==="complete"?os():addEventListener("load",os,{once:!0}),"scrollRestoration"in history&&(history.scrollRestoration="manual"),Zt(),ie();let It={letter:{lit(e){Z.to=e,ht.forEach((t,s)=>t.classList.toggle("lit",s<e)),ie()},send(){Z.t=0,Z.to=0,ht.forEach(e=>e.classList.remove("lit")),ie()}},jump:mt,mark:()=>{let e=T[Math.max(0,ye)];return{s:e,u:e.type==="flow"?(scrollY-e.top)/e.len:scrollY-e.top}},turn(e){Et();let t=e.s;scrollTo({top:t.type==="flow"?t.top+e.u*t.len:t.top+e.u,behavior:"instant"}),N=He=Ee=scrollY,ie()},leave(){S=!0,this.end();for(let e of[...we,Re])e&&e.drop();n.getExtension("WEBGL_lose_context")?.loseContext()},end(){Me=!0,Qo.disconnect(),cancelAnimationFrame(dt),clearTimeout(pt);for(let[e,t,s,a]of Zo)e.removeEventListener(t,s,a)},debug:{S:T,rolls:()=>[...we,Re],still:!1,stops:()=>ce,zones:()=>tt,state:()=>({busy:!!(Te||ee),dressing:ge>=0,pos:N,now:ye,q:O,qNow:st,late:n.late,fallen:d.done?1:Math.min(.99,d.go/2.1),W:E,H:M,CH:Q,cs:Ie}),T:he,op:d}};return It}function ws(o,r){let h=r(".me polygon"),u=o(".me .mark"),b=matchMedia("(prefers-reduced-motion: reduce)"),n=o("nav"),m=o(".rail"),d=o("#here"),k=o("#gone"),S=r("a",m),T=document.documentElement,x=[],g=0,H=0,D=-2,X="",K=(z,U)=>{if(z<0||H<=g+4)return;let Y=x[z]-g/2;n.scrollTo({left:T.dir==="rtl"?Y-(H-g):Y,behavior:U?"smooth":"instant"})},j={ids:S.map(z=>z.hash.slice(1)),measure(){x=S.map(z=>z.offsetLeft+z.offsetWidth/2),H=m.offsetWidth,g=n.clientWidth,X="",j.k!==void 0&&j.at(j.k),K(D)},at(z){j.k=z=Math.max(0,Math.min(x.length-1,z));let U=Math.min(x.length-2,Math.floor(z)),Y=x[U]+(x[U+1]-x[U])*(z-U),_e=Y.toFixed(1);if(_e===X)return;X=_e,d.style.transform=`translateX(${_e}px) rotate(${(z*(T.dir==="rtl"?-240:240)).toFixed(1)}deg)`;let re=x[0];k.style.transform=`translateX(${Math.min(re,Y).toFixed(1)}px) scaleX(${Math.abs(Y-re).toFixed(1)})`},glint(z){b.matches||!u.animate||(h.forEach((U,Y)=>U.animate([{fill:"var(--lit)",stroke:"var(--lit)",offset:.3}],{duration:z?420:340,delay:Y*(z?105:80),easing:"ease-out"})),z&&u.animate([{scale:1.18,offset:.28},{scale:1.1,offset:.7}],{duration:1500,easing:"ease-in-out"}))},light(z){z!==D&&(D>-2&&j.glint(),D=z,S.forEach((U,Y)=>Y===z?U.setAttribute("aria-current","true"):U.removeAttribute("aria-current")),K(z,!0))}};return j.measure(),new ResizeObserver(()=>j.measure()).observe(m),j}function xs({$:o,$$:r,words:h,film:u}){let b=o("#write"),n=o(".heart"),m=o(".send",b),d=b.elements,k=o(".mail a").getAttribute("href").slice(7),S=z=>z.value.trim(),T={name:()=>S(d.name).length>1,email:()=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(S(d.email)),message:()=>S(d.message).length>3},x={name:"needName",email:"needEmail",message:"needMsg"},g=z=>{n.dataset.state=z,m.disabled=z==="sending";let U=z==="sending"?"sending":"send",Y=o("span",m);Y.dataset.t=U,Y.textContent=h()[U]},H=()=>{let z=0;for(let U in T){let Y=T[U]();d[U].classList.toggle("ok",Y),Y&&z++}return u()?.letter.lit(z*2),z},D=o(".say",b),X=z=>{D.textContent=z?h()[x[z]]:"",z?D.dataset.t=x[z]:D.removeAttribute("data-t");for(let U in T)U===z?(d[U].setAttribute("aria-invalid","true"),d[U].setAttribute("aria-describedby","say")):(d[U].removeAttribute("aria-invalid"),d[U].removeAttribute("aria-describedby"))};b.addEventListener("input",z=>{z.target.getAttribute("aria-invalid")&&T[z.target.name]()&&X(),H()});let K=()=>"mailto:"+k+"?subject="+encodeURIComponent(h().mailSubject+S(d.name))+"&body="+encodeURIComponent(S(d.message)+`

`+S(d.name)+`
`+S(d.email));async function j(){let z=new AbortController,U=setTimeout(()=>z.abort(),14e3);try{let Y=await fetch("https://formsubmit.co/ajax/"+k,{method:"POST",signal:z.signal,headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({name:S(d.name),email:S(d.email),message:S(d.message),_subject:h().mailSubject+S(d.name),_replyto:S(d.email),_template:"table",_captcha:"false"})}),_e=await Y.json().catch(()=>({}));return Y.ok&&String(_e.success)!=="false"}catch{return!1}finally{clearTimeout(U)}}b.addEventListener("submit",async z=>{if(z.preventDefault(),n.dataset.state==="sending")return;let U=["name","email","message"].find(re=>!T[re]());if(X(U),U){d[U].focus({preventScroll:!0});return}if(d.website.value){g("sent");return}document.activeElement?.blur(),g("sending");let[Y]=await Promise.all([j(),new Promise(re=>setTimeout(re,500))]);if(!Y){o(".fail a",n).href=K(),g("fail"),o(".fail a",n).focus({preventScroll:!0});return}let _e=u();_e&&(n.classList.add("away"),_e.letter.send(),await new Promise(re=>setTimeout(re,1500))),b.reset(),H(),g("sent"),n.classList.add("seed"),n.classList.remove("away"),n.offsetWidth,n.classList.remove("seed"),o(".sent button",n).focus({preventScroll:!0})});for(let z of r(".again-letter",n))z.addEventListener("click",()=>{g("write"),H(),d.name.focus({preventScroll:!0})});g("write")}var Pe=document,ze=Pe.documentElement,be=(o,r=Pe)=>r.querySelector(o),yt=(o,r=Pe)=>[...r.querySelectorAll(o)],Bt=()=>window.W[ze.lang],ct=(o,r,h)=>{try{history.replaceState(o,r,h)}catch{}},vs=(o,r,h)=>{try{history.pushState(o,r,h)}catch{}},De=be("#view"),vt=be("img",De),We=be("#list"),ft=be("#courses"),ys=()=>{for(let o of yt(".pic"))o.setAttribute("aria-label",Bt().bigger+Bt()[be("img",o).dataset.alt])};function ba(o){let r=be("img",o);vt.removeAttribute("src"),vt.width=o.dataset.w,vt.height=o.dataset.h,vt.alt=Bt()[r.dataset.alt],vt.src=window.B+"a/"+o.dataset.f,gs(De)}De.addEventListener("click",()=>De.close());for(let o of[We,ft])o.addEventListener("click",r=>{(r.target===o||r.target.closest(".shut"))&&o.close()});for(let[o,r]of[["#all",We],["#allc",ft]])be(o).addEventListener("click",()=>gs(r));var lo=!1;function gs(o){ct({...history.state,y:Math.round(scrollY)},""),vs({sheet:o.id},""),o.showModal(),o.scrollTop=0,be(".shut",o).focus({preventScroll:!0})}for(let o of[De,We,ft])o.addEventListener("close",()=>{history.state?.sheet===o.id&&(lo=!0,history.back())});addEventListener("popstate",o=>{if(lo){lo=!1;return}let r=[De,We,ft].find(b=>b.open);if(r){r.close();return}if(!V)return;let h=o.state?.y,u=location.hash.slice(1);V.jump(h!==void 0?h:u||"top",!1)});var Es=o=>o===De||o.scrollHeight<=o.clientHeight+1,ho=!1;Pe.addEventListener("pointerdown",()=>{ho=!0},!0);Pe.addEventListener("keydown",o=>{ho=!1;let r=[De,We,ft].find(h=>h.open);r&&Es(r)&&/^(Arrow|Page|Home|End)/.test(o.key)&&o.preventDefault()},!0);for(let o of[De,We,ft])o.addEventListener("wheel",r=>{Es(o)&&r.preventDefault()},{passive:!1}),o.addEventListener("close",()=>{ho&&Pe.activeElement?.blur()});var V=null,Ye=ws(be,yt),po=()=>{let o=new Image,r=ze.lang;o.onload=()=>{ze.lang===r&&!V&&ze.classList.add("snowname")},o.src=window.B+"a/snow-"+r+".webp"},co=()=>{ze.classList.remove("film","iced","intro","is-day","in-work","at-top"),window.hush&&(removeEventListener("wheel",window.hush),window.hush=null),po();for(let o of yt(".s, .s *"))for(let r of["height","transform","opacity","visibility","left","top"])o.style.removeProperty(r);V=null};if(ze.classList.contains("film"))try{V=us({$:be,$$:yt,plain:co,rail:Ye})}catch(o){console.warn(o),co()}else po();matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change",o=>{o.matches&&V&&(V.end(),co())});Pe.addEventListener("click",o=>{let r=o.target.closest(".pic");if(r)return ba(r);let h=o.target.closest('a[href^="#"]');if(!h)return;let u=h.getAttribute("href"),b=Math.round(scrollY),n=history.state;V&&V.jump(u.slice(1),o.detail===0)&&(o.preventDefault(),n?.sheet?ct({id:u},"",u):(ct({...n,y:b},""),vs({id:u},"",u))),We.open&&We.close()});be("#lang").addEventListener("click",()=>{let o=V&&V.mark();window.setLang(ze.lang==="ar"?"en":"ar");try{localStorage.setItem("pageLang",ze.lang)}catch{}new URLSearchParams(location.search).has("lang")&&ct(history.state,"",location.pathname+location.hash),window.tell(),ys(),V?V.turn(o):(ze.classList.remove("snowname"),po(),Ye.measure())});ys();xs({$:be,$$:yt,words:Bt,film:()=>V});addEventListener("pagehide",o=>{V&&(ct({...history.state,y:Math.round(scrollY)},""),o.persisted||(V.leave(),addEventListener("pageshow",()=>location.reload(),{once:!0})))});var bs=performance.getEntriesByType?.("navigation")[0]?.type==="back_forward"?history.state?.y:void 0;history.state?.sheet&&ct({y:history.state.y},"");var va={home:"top",projects:"raqeeb",more:"more1",moments:"experience"},fo=location.hash.slice(1),Ht=va[fo]||fo;V&&bs>0?V.jump(bs,!1,!0):Ht&&(V?V.jump(Ht,!1,!0):Ht!==fo&&Pe.getElementById(Ht)?.scrollIntoView());var Ot=()=>{if(V)return;let o=0;Ye.ids.forEach((r,h)=>{let u=Pe.getElementById(r);u&&u.getBoundingClientRect().top<innerHeight*.4&&(o=h)}),scrollY+innerHeight>ze.scrollHeight-4&&(o=Ye.ids.length-1),Ye.at(o),Ye.light(o)};V||(addEventListener("scroll",Ot,{passive:!0}),addEventListener("resize",()=>{Ye.measure(),Ot()}),Pe.fonts?.ready.then(()=>{Ye.measure(),Ot()}),Ot());window.show=V;
