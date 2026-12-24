var Bo=Object.defineProperty;var Go=(a,n)=>{for(var d in n)Bo(a,d,{get:n[d],enumerable:!0})};var Wo=`#version 300 es
in vec2 a; out vec2 v;
void main() { v = a * .5 + .5; v.y = 1. - v.y; gl_Position = vec4(a, 0., 1.); }`;function ho(a){let n=a.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance",preserveDrawingBuffer:!1});return n?(n.bindBuffer(n.ARRAY_BUFFER,n.createBuffer()),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),n.STATIC_DRAW),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,2,n.FLOAT,!1,0,0),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE_MINUS_SRC_ALPHA),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.NONE),n.aniso=n.getExtension("EXT_texture_filter_anisotropic"),n.par=n.getExtension("KHR_parallel_shader_compile"),n):null}function po(a,n){let d=a.createProgram(),m=[];for(let[b,y]of[[a.VERTEX_SHADER,Wo],[a.FRAGMENT_SHADER,n]]){let M=a.createShader(b);a.shaderSource(M,y),a.compileShader(M),a.attachShader(d,M),m.push(M)}a.bindAttribLocation(d,0,"a"),a.linkProgram(d);let p={p:d,at:null};return p.ready=()=>{if(p.at)return!0;if(a.isContextLost()||a.par&&!a.getProgramParameter(d,a.par.COMPLETION_STATUS_KHR))return!1;if(!a.getProgramParameter(d,a.LINK_STATUS))throw new Error(m.map(b=>a.getShaderInfoLog(b)).join(" ")+a.getProgramInfoLog(d));p.at={};for(let b=0,y=a.getProgramParameter(d,a.ACTIVE_UNIFORMS);b<y;b++){let M=a.getActiveUniform(d,b);p.at[M.name]=[a.getUniformLocation(d,M.name),M.type]}return!0},p}function rt(a,n,d){if(!n.ready()){a.late=!0;return}a.useProgram(n.p);let m=0;for(let p in d){let b=n.at[p];if(!b)continue;let[y,M]=b,I=d[p];M===a.SAMPLER_2D?(a.activeTexture(a.TEXTURE0+m),a.bindTexture(a.TEXTURE_2D,I),a.uniform1i(y,m++)):M===a.FLOAT?a.uniform1f(y,I):M===a.FLOAT_VEC2?a.uniform2fv(y,I):M===a.FLOAT_VEC3?a.uniform3fv(y,I):M===a.FLOAT_VEC4?a.uniform4fv(y,I):(M===a.INT||M===a.BOOL)&&a.uniform1i(y,I)}a.drawArrays(a.TRIANGLES,0,3)}function fo(a,n=[0,0,0,0]){let d=a.createTexture();return a.bindTexture(a.TEXTURE_2D,d),a.texImage2D(a.TEXTURE_2D,0,a.RGBA,1,1,0,a.RGBA,a.UNSIGNED_BYTE,new Uint8Array(n)),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),d}var mo=async(a,n=2)=>{try{let d=await fetch(a);if(!d.ok)throw new Error(a+" "+d.status);return await d.blob()}catch(d){if(!n)throw d;return await new Promise(m=>setTimeout(m,n>1?500:2e3)),mo(a,n-1)}};async function jo(a,n,d){let m=0,p=0,b=null,y=0,M=0,I=[],It=A=>{let q=new Uint8Array(A),Z=0;for(p-=A;Z<A;){let U=I[0],G=Math.min(U.length,A-Z);q.set(U.subarray(0,G),Z),Z+=G,G===U.length?I.shift():I[0]=U.subarray(G)}return q},pt=()=>{if(!b){if(p<4)return;let A=It(4),q=new DataView(A.buffer).getUint32(0,!0);b={n:q,need:8*q}}if(!b.list){if(p<b.need)return;let A=new DataView(It(b.need).buffer);b.list=Array.from({length:b.n},(q,Z)=>[A.getUint32(8*Z,!0),A.getUint32(8*Z+4,!0)])}for(;y<b.n&&p>=b.list[y][1];){let[A,q]=b.list[y++];n(A,new Blob([It(q)],{type:"image/webp"}))}};for(;;)try{let A=await fetch(a,{priority:"low",...m?{headers:{Range:`bytes=${m}-`}}:{}});if(!A.ok)throw new Error(a+" "+A.status);let q=m&&A.status!==206?m:0,Z=U=>{if(q){let G=Math.min(q,U.length);q-=G,U=U.subarray(G)}U.length&&(m+=U.length,p+=U.length,I.push(U),pt())};if(!A.body)Z(new Uint8Array(await A.arrayBuffer()));else for(let U=A.body.getReader();;){let{done:G,value:mt}=await U.read();if(G)break;if(!d()){U.cancel();return}Z(mt)}if(!b||y<b.n)throw new Error(a+" was cut short");return}catch(A){if(!d())return;if(++M>2)throw A;await new Promise(q=>setTimeout(q,M>1?2e3:500))}}var Vo=async a=>createImageBitmap(await mo(a),{premultiplyAlpha:"none",colorSpaceConversion:"none"}),fe=[],uo=a=>{let n=fe.shift();return n&&n(),fe.length},xo=()=>fe.length;function wo(a,n,{wrap:d=a.CLAMP_TO_EDGE,mips:m=!0,onload:p}={}){let b={tex:fo(a),w:1,h:1,ready:!1};return b.done=Vo(n).then(y=>new Promise(M=>{fe.push(()=>M(y)),a.wake?.()})).then(y=>{if(a.isContextLost())return b;let M=a.createTexture();return a.bindTexture(a.TEXTURE_2D,M),a.texImage2D(a.TEXTURE_2D,0,a.RGBA,a.RGBA,a.UNSIGNED_BYTE,y),m&&a.generateMipmap(a.TEXTURE_2D),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,m?a.LINEAR_MIPMAP_LINEAR:a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,d),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,d),m&&a.aniso&&a.texParameterf(a.TEXTURE_2D,a.aniso.TEXTURE_MAX_ANISOTROPY_EXT,4),a.deleteTexture(b.tex),b.tex=M,b.w=y.width,b.h=y.height,b.ready=!0,y.close(),p&&p(b),b}).catch(y=>(b.failed=!0,console.warn(y.message),b)),b.drop=()=>{a.deleteTexture(b.tex),b.tex=fo(a),b.ready=!1},b}var Yt=class{constructor(n,d,m,{keep:p=20,onframe:b,twin:y}={}){Object.assign(this,{gl:n,url:d,count:m,keep:p,onframe:b}),this.files=y?y.files:new Array(m).fill(null),this.cards=new Map,this.busy=new Set,this.out=new Map,this.at=0,this.way=1}load(){this.asked||(this.asked=!0,jo(this.url,(n,d)=>{this.files[n]=d,this.want(),Math.abs(n-this.at)<6&&this.onframe&&this.onframe()},()=>!this.gone).catch(n=>console.warn(n.message)))}get share(){let n=0;for(let d of this.files)d&&n++;return n/this.count}see(n){Math.abs(n-this.at)>.01&&(this.way=n>this.at?1:-1),this.at=n,this.want()}want(){if(this.gone)return;let n=[],d=Math.floor(this.at),m=Math.floor(this.keep*.62);for(let p=0;p<=m;p++)n.push(d+this.way*p+(this.way>0?0:1)),p<this.keep-m-1&&n.push(d-this.way*p-(this.way>0?1:0)+(this.way>0?0:1));for(let p of n){if(this.busy.size>=4)break;p<0||p>=this.count||this.cards.has(p)||this.busy.has(p)||!this.files[p]||(this.busy.add(p),createImageBitmap(this.files[p],{premultiplyAlpha:"none",colorSpaceConversion:"none"}).then(b=>{if(this.gone){b.close();return}this.out.set(p,b),this.gl.wake?.()}).catch(()=>{this.busy.delete(p)}))}}drop(){for(let n of this.cards.values())this.gl.deleteTexture(n);for(let n of this.out.values())n.close();this.cards.clear(),this.out.clear(),this.gone=!0}unload(n){let d=0;for(;d<n&&this.out.size;){let m=-1,p=1e9;for(let y of this.out.keys()){let M=Math.abs(y-this.at);M<p&&(p=M,m=y)}let b=this.out.get(m);this.out.delete(m),this.busy.delete(m),this.put(m,b),d++}return d&&this.want(),d}put(n,d){let m=this.gl;if(m.isContextLost())return;let p;if(this.cards.size>=this.keep){let b=-1,y=-1;for(let M of this.cards.keys()){let I=Math.abs(M-this.at)+((M-this.at)*this.way<0?5:0);I>y&&(y=I,b=M)}if(Math.abs(n-this.at)>y){d.close();return}p=this.cards.get(b),this.cards.delete(b)}p?m.bindTexture(m.TEXTURE_2D,p):(p=m.createTexture(),m.bindTexture(m.TEXTURE_2D,p),m.texStorage2D(m.TEXTURE_2D,5,m.RGBA8,d.width,d.height),m.texParameteri(m.TEXTURE_2D,m.TEXTURE_MIN_FILTER,m.LINEAR_MIPMAP_LINEAR),m.texParameteri(m.TEXTURE_2D,m.TEXTURE_MAG_FILTER,m.LINEAR),m.texParameteri(m.TEXTURE_2D,m.TEXTURE_WRAP_S,m.MIRRORED_REPEAT),m.texParameteri(m.TEXTURE_2D,m.TEXTURE_WRAP_T,m.MIRRORED_REPEAT)),m.texSubImage2D(m.TEXTURE_2D,0,0,0,m.RGBA,m.UNSIGNED_BYTE,d),m.generateMipmap(m.TEXTURE_2D),this.w=d.width,this.h=d.height,d.close(),this.cards.set(n,p),Math.abs(n-this.at)<3&&this.onframe&&this.onframe()}pair(n){this.see(n);let d=-1,m=1e9;for(let b of this.cards.keys())b<=n&&b>d&&(d=b),b>=n&&b<m&&(m=b);if(d<0&&m>1e8)return null;d<0&&(d=m),m>1e8&&(m=d);let p=m===d?0:(n-d)/(m-d);return{a:this.cards.get(d),b:this.cards.get(m),ia:d,ib:m,m:p,exact:m-d<=1}}};var he={};Go(he,{FALL:()=>oa,FILM:()=>Jo,FOG:()=>ta,HAND:()=>Ko,NIGHT:()=>$o,ROOM:()=>Zo,SHEET:()=>Qo,VEIL:()=>ea});var St=`#version 300 es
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
`,Ko=St+`
uniform sampler2D air, wool, flake, crystal;
uniform vec2 C, lamp, fall, tilt;
uniform float s, sb, roll, flip, spin, near, open, alpha, dusk, dawn, ice, woolShow, grain;
uniform vec4 shade;

vec2 lay(vec2 q) {
  /* the thin plate turned in space, seen with perspective */
  float cy = cos(tilt.x), sy = sin(tilt.x), cx = cos(tilt.y), sx = sin(tilt.y);
  vec3 X = vec3(cy, sx * sy, -cx * sy), Y = vec3(0., cx, sx);
  vec2 n = q / 380.; float k = .24;
  mat2 M = mat2(X.x - n.x * X.z * k, X.y - n.y * X.z * k, Y.x - n.x * Y.z * k, Y.y - n.y * Y.z * k);
  return rot(-spin) * (inverse(M) * q);
}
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
  vec2 q = lay(d / s - fall);
  float hex = hexSide(q);
  vec2 u = q / 768. + .5, uc = q * 2.5 / 2048. + .5;
  if (ice > 0. && max(abs(q.x), abs(q.y)) < 384.) {
    vec4 f = texture(flake, u);
    vec3 big = texture(crystal, uc).rgb;
    vec3 L = mix(f.rgb, big * 1.05, near);
    /* light has a side: edges that look at the lamp burn, the others stay blue */
    vec2 e = vec2(2.2, 0.) / 768.;
    vec3 k3 = vec3(.299, .587, .114);
    float gx = dot(textureLod(flake, u + e.xy, 1.2).rgb - textureLod(flake, u - e.xy, 1.2).rgb, k3);
    float gy = dot(textureLod(flake, u + e.yx, 1.2).rgb - textureLod(flake, u - e.yx, 1.2).rgb, k3);
    vec2 ec = vec2(3., 0.) / 2048.;
    float bx = dot(textureLod(crystal, uc + ec.xy, 1.).rgb - textureLod(crystal, uc - ec.xy, 1.).rgb, k3);
    float by = dot(textureLod(crystal, uc + ec.yx, 1.).rgb - textureLod(crystal, uc - ec.yx, 1.).rgb, k3);
    vec2 g = rot(spin) * mix(vec2(gx, gy), vec2(bx, by), near);
    float side = dot(g, lamp) * 2.9;
    float lum = grey(L);
    L *= clamp(1.02 + side, .45, 2.1);
    L += vec3(.62, .8, 1.) * lum * max(0., side) * .55;
    float body = mix(f.a, smoothstep(.02, .25, lum), near);
    col = col * (1. - .17 * body * ice) + L * ice;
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
}`,Jo=St+`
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
}`,Qo=St+`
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
}`,Zo=St+`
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
}`,$o=St+`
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
}`,ta=St+`
uniform vec2 C;
uniform float m, time;
void main() {
  vec2 p = v * res, d = p - C; float r = length(d) / length(res) * 2.; vec2 w = d / max(length(d), 1.);
  float n = fbm(w * 3.4 + vec2(r * 1.7 - time * 5., 3.)) * .62 + fbm(w * 11. + vec2(r * 2.6 - time * 9., 9.)) * .38;
  float k = smoothstep(1.55 - m * 2.1, 2.05 - m * 2.1, r + n * .75);
  o = vec4(mix(vec3(.80, .89, .98), vec3(.95, .98, 1.), n) * k, k);
}`,ea=St+`
uniform float high, day;
void main() {
  float k = clamp(1. - v.y * res.y / high, 0., 1.), a = .70 * k * k * (3. - 2. * k), b = .94 * smoothstep(0., .72, k);
  o = mix(vec4(vec3(.024, .086, .220) * a, a), vec4(vec3(.886, .945, .992) * b, b), day);
}`,oa=St+`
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
}`;var N=document.documentElement,E=(a,n=0,d=1)=>a<n?n:a>d?d:a,T=(a,n,d)=>a+(n-a)*d,u=(a,n,d)=>{let m=E((d-a)/(n-a));return m*m*(3-2*m)},Wt=a=>T(a,a*a*(3-2*a),.8),pe=29500,jt=292,qt=34,Ct={showroom:{a:96,b:188,roll:0,way:1},odoo:{a:188,b:292,roll:0,way:1},wafd:{a:188,b:292,roll:1,way:-1},mirage:{a:72,b:188,roll:0,way:1},tibyan:{a:188,b:292,roll:0,way:1},more1:{a:72,b:188,roll:1,way:-1},more2:{a:188,b:292,roll:1,way:-1},more3:{a:72,b:188,roll:0,way:1},skills:{a:188,b:307,roll:0,way:1}},me={showroom:[["show-1.webp",1320,389,[.0547,.388,.945,.806]],["show-2.webp",960,562,[.0547,.823,.495,1.24]],["show-3.webp",960,562,[.505,.823,.945,1.24]],["show-4.webp",860,589,[.25,1.02,.75,1.5]],["show-5.webp",640,409,[.777,.228,.945,.371]]],odoo:[[null,930,240,[.0156,.575,.5,.775]],["odoo-2.webp",1320,788,[.2,.95,.8,1.4]],["odoo-3.webp",1200,638,[.2,.95,.8,1.4]],["odoo-4.webp",1320,788,[.2,.95,.8,1.4]]],wafd:[[54,326],[381,652],[706,984],[1040,1306],[1360,1632]].map(([a,n])=>[null,n-a,423,[a/1672,352/941,n/1672,775/941]]),tibyan:[1,2,3,4].map(a=>[`tib-${a}.webp`,460,612,[.36,1.02,.64,1.5]])},aa=[[58,598],[700,596],[1344,598]].map(([a,n])=>[a/2e3,83/1500,n/2e3,1334/1500]);function bo({$:a,$$:n,plain:d}){let m=a("#film"),p=ho(m);if(!p)throw new Error("no WebGL2");let b={};for(let t in he)b[t]=po(p,he[t]);m.addEventListener("webglcontextlost",t=>{t.preventDefault(),ce.end(),d()});let y=n(".s").map((t,e)=>({el:t,i:e,id:t.id,type:t.dataset.s,n:+t.dataset.n||0,stage:a(".stage",t),words:a(".words",t),steps:n(".steps li",t),pics:n(".vis .pic",t),stops:[]})),M=Object.fromEntries(y.map(t=>[t.id,t])),I=a(".hero"),It=a(".ask"),pt=a(".tell"),A=n(".arm"),q=a(".six"),Z=n(".six button"),U=n(".caps li"),G=a(".end"),mt=n(".job"),go=a("#about"),Ut=a("#year"),Eo=n('nav a[href^="#"]'),g=0,v=0,W=0,S=1,V=[1,1],L=!1,_=1,vt=1,ze=1,B=[0,0],K=[],Bt=0,J={},C=(t,e)=>J[t]||(J[t]=wo(p,window.B+"a/"+t,{onload:()=>Q(),...e})),De=["air.webp","wool.webp","flake.webp","grow.webp","crystal.webp","crystal-grow.webp","room.webp","room-maps.webp"],qe=t=>t?[...t.pics.map(e=>e.dataset.f),...(me[t.id]||[]).map(e=>e[0]).filter(Boolean)]:[];function Mo(t){let e=new Set(De);for(let o of[t,t+1,t-1,t+2])if(y[o]&&y[o].stage)for(let s of qe(y[o]))e.add(s);for(let o of e)De.includes(o)||C(o);for(let o in J)!e.has(o)&&J[o].ready&&(J[o].drop(),delete J[o])}let dt=[],gt=null,we="";function ko(){let t=L?"m":"",e=!!we;if(we==="x"+t)return;we="x"+t;for(let i of[...dt,gt])i&&i.drop();let o=()=>Q(),s=new Yt(p,window.B+"film/g"+t+".bin",147,{keep:18,onframe:o});dt=[s,new Yt(p,window.B+"film/g"+t+".bin",147,{keep:10,onframe:o,twin:s})],gt=new Yt(p,window.B+"film/d"+t+".bin",147,{keep:14,onframe:o}),e&&(s.load(),gt.load())}let Et=t=>{let e=t.getBoundingClientRect();return{x:e.left+e.width/2,y:e.top+e.height/2,w:e.width/2,h:e.height/2}},Ce=1,Ft=1;function Jt(){S=Ce*Ft;let t=Math.round(g*S),e=Math.round(W*S);(m.width!==t||m.height!==e)&&(m.width=t,m.height=e),V=[t,e],p.viewport(0,0,t,e)}function Qt(){g=N.clientWidth,v=a(".probe").offsetHeight||innerHeight,W=m.clientHeight||v,L=g/v<.9,_=N.dir==="rtl"?1:-1,Ce=Math.min(devicePixelRatio||1,g<820?2:1.5),ko(),Jt(),vt=Math.max(g/(L?512:1344),W/768)*1.002,ze=vt,B=[g/2,v/2];for(let r of y){let x=r.type,w=r.n,h=0;r.arr=0,r.gap=1,x==="top"&&(r.tell=300,h=880,r.stops=[0,r.tell]),x==="room"&&(r.arr=430,r.gap=125,h=r.arr+w*r.gap+80),x==="proj"&&(r.arr=370,r.gap=118,h=r.arr+w*r.gap+80),x==="pair"&&(r.arr=360,h=r.arr+110),x==="night"&&(r.arr=420,r.gap=200,h=r.arr+w*r.gap+90),x==="path"&&(r.arr=440,h=r.arr+130),x==="land"&&(h=v+170),r.arr&&(r.stops=Array.from({length:w+1},(k,z)=>r.arr+z*r.gap)),x!=="flow"&&(r.el.style.height=h+"px"),r.len=h}for(let r of[I,It,pt,G,...y.map(x=>x.words)])r&&(r.style.transform="",r._k="");let e=scrollY;for(let r of y)r.top=r.el.getBoundingClientRect().top+e;Bt=N.scrollHeight-v,M.road.len=M.contact.top-M.road.top,K=[];for(let r of y)for(let x of r.stops)K.push(Math.round(r.top+x));for(let r of[...mt.map(x=>a(".txt",x)),...mt.map(x=>a(".shots",x))])r&&(r.style.transform=r.style.opacity=r.style.visibility="",r._k="");for(let r of y)r.rest=r.pics.map(Et),r.wb=r.words&&Et(r.words),r.sw=r.wb&&!L&&Math.sign(r.wb.x-g/2)||_,r.hb=n(".half .words",r.el).map(Et),r.stage&&(r.vis=a(".vis",r.el)&&Et(a(".vis",r.el)));I.box=Et(I);let o=Et(It),s=I.box.y-I.box.h,i=o.y+o.h;I.both={...I.box,y:(s+i)/2,h:(i-s)/2},pt.box=Et(pt),G.box=Et(G),H.fit();let c=M.road;c.marks=mt.map(r=>{let x=r.getBoundingClientRect();return x.top+e+x.height/2}),c.about=go.getBoundingClientRect().top+e;let l=parseFloat(getComputedStyle(a(".chapter")).paddingInlineEnd)||40,f=r=>_>0?g-l-(g-2*l)*r:l+(g-2*l)*r;if(c.poses=mt.map(r=>L?{x:_>0?g-50:50,s:82/744}:a(".shots",r)?{x:f(.51),s:Math.min(v*.46,g*.205)/744}:{x:f(.74),s:Math.min(v*.66,g*.32)/744}),c.poses.unshift(L?c.poses[0]:{x:f(.62),s:Math.min(v*.5,g*.2)/744}),L)c.free=Math.round(c.top+v*.42),K.push(c.free);else{for(let r of c.marks)K.push(Math.round(r-v*.53));c.free=K.at(-1)}}let j=t=>t.map(e=>e*S),Mt=null,kt=[-.55,-.75],Zt=[-.55,-.75],it=[0,0],$t=[0,0],Xt=[0,0,0,0];function Tt(t,e,o={}){let s=dt[t.roll],i=s.pair(E(e,0,jt)/2),c=e<0?122/(122-e):e>jt?(346-jt)/(346-e):1;if(!i)return p.late=!0,!1;let l=Math.min(40,(i.ib-i.ia)*2),f=l?80/(80-l):1;return Mt={a:i.a,C:j(B),F0:[.5,.507],size:L?[512,768]:[1344,768],s:vt*c*S,flip:t.way*_},o.alpha===0||rt(p,b.FILM,{res:V,...Mt,b:i.b,mixv:i.m,za:[f**i.m,f**(i.m-1)],blur:o.blur||0,alpha:o.alpha??1,sharp:1.15,lift:.4,cold:.38,hole:o.hole||[0,0,0],mist:o.mist||Xt,mistc:o.mistc||Xt,mistSoft:(o.soft||90)*S,tone:0}),!0}function Ue(t,e={}){let o=gt.pair(E(t,0,jt)/2);if(!o){p.late=!0;return}Mt={a:o.a,C:j([g/2,W/2]),F0:[.5,.5],size:L?[512,768]:[1344,768],s:ze*S*(e.zoom||1),flip:_},rt(p,b.FILM,{res:V,...Mt,b:o.b,mixv:o.m,za:[1,1],blur:e.blur||0,alpha:e.alpha??1,sharp:1,lift:0,cold:.3,hole:[0,0,0],mist:e.mist||Xt,mistc:e.mistc||Xt,mistSoft:(e.soft||120)*S,tone:e.tone||0})}function te(t,e,o={}){if(!t.ready&&!t.failed&&(p.late=!0),!t.ready||!Mt||e.w<6)return;let s=(o.rim??11)*(o.k||1),i=s+130,c=e.x-e.w*1.3-i,l=e.y-e.h*1.3-i,f=e.x+e.w*1.3+i,r=e.y+e.h*1.3+i;f<0||r<0||c>g||l>W||(p.enable(p.SCISSOR_TEST),p.scissor(Math.floor(E(c,0,g)*S),Math.floor(V[1]-E(r,0,W)*S),Math.ceil((E(f,0,g)-E(c,0,g))*S),Math.ceil((E(r,0,W)-E(l,0,W))*S)+1),rt(p,b.SHEET,{res:V,...Mt,pic:t.tex,at:j([e.x,e.y]),half_:j([e.w,e.h]),tilt:o.tilt||[0,0],src:[t.w,t.h],lamp:kt,part:o.part||[0,0,1,1],rim:s*S,round_:(o.round??4)*S,alpha:o.alpha??1,soft:(o.soft||0)*S,gloss:o.gloss??9,shadow:(o.shadow??.9)*(L?.42:1),kind:o.kind||0,frost:o.frost??.75,wave:o.wave||0,time:o.time||0,dim:o.dim||0}),p.disable(p.SCISSOR_TEST))}let F=(t,e,o=0,s=0)=>{e=e<.005?0:e>.995?1:+e.toFixed(3),o=e?Math.round(o*2)/2:0,s=e?Math.round(s*2)/2:0;let i=e+"|"+o+"|"+s;t._k!==i&&(t._k=i,t.style.opacity=e,t.style.transform=o||s?`translate(${o}px,${s}px)`:"none",t.style.visibility=e?"":"hidden")},ee=new Set,at=(t,e)=>{e<.01||(ee.add(t),t.stage.classList.add("on"),t.stage.classList.toggle("live",e>.55))},To=(t,e)=>t.forEach((o,s)=>o.classList.toggle("on",s===e));function Fe(){if(L){let s=[g*.5,v*.3],i=E(Math.min(g*.86,I.box?I.box.y-I.box.h-40:1e4)/744,.24,.62);return{C:s,s:i,sb:Math.max(s[0]/735,(g-s[0])/1985,s[1]/620,(W-s[1])/916)}}let t=[_>0?g*.27:g*.73,v*.45],e=_>0?t[0]:g-t[0],o=Math.max(e/735,(g-e)/1985,t[1]/620,(W-t[1])/916);return{C:t,s:o,sb:o}}let ut=0;function Xe(t,e={}){let o=e.fall??1,s=1-o,i=e.words;rt(p,b.HAND,{res:V,air:C("air.webp").tex,wool:C("wool.webp").tex,flake:C("flake.webp").tex,crystal:C("crystal.webp").tex,C:j(t.C),lamp:kt,fall:[Math.sin(o*8.5)*s*170,-760*s**1.25],tilt:[Math.sin(o*10.5)*s*1.25+it[0]*.1,Math.cos(o*7.5)*s*1.05-it[1]*.08],s:t.s*S,sb:t.sb*S,roll:e.roll||0,flip:_,spin:-s*2.6,near:e.near||0,open:e.open||0,alpha:e.alpha??1,dusk:e.dusk??.16,dawn:e.dawn||0,ice:e.ice??1,woolShow:e.wool??1,grain:.014,shade:i?j([i.x,i.y,(i.w*1.12+60)*(e.wide||1),(i.h*1.05+90)*(e.wide||1)]):[0,0,1,1]})}let Lo=[[-228,470,0],[228,470,1],[-222,660,0],[222,660,1],[0,918,2],[-150,322,0],[150,322,1]],Ne={4:[5,1,2,4],5:[5,2,3,6,4],6:[5,6,0,1,3,4],7:[5,6,0,1,2,3,4]},H={fit(){let e=!L&&v<470;if(this.list=L||e,N.classList.toggle("list",this.list),N.style.setProperty("--gap","999px"),this.list){for(let w of A)for(let h of[w,a("h3",w),...n("li",w)])h.style.left=h.style.top=h.style.transform="",w._d="";if(e){let w=Math.min((v-64)/2,g*.21);this.s=w/930,this.H=[_>0?g-w-26:w+26,50+(v-50)/2],this.base=_>0?Math.PI:0,N.style.setProperty("--hw",154*this.s+"px"),N.style.setProperty("--side",2*w+60+"px"),q.style.left=(_>0?g-2*w-60:g+2*w+60)/2+"px",q.style.top=v-38+"px";return}let l=56,f=Math.max(...A.map(w=>w.offsetHeight)),r=Math.max(60,Math.min(g*.48,(v-l-f-64)/2)),x=l+2+r+Math.max(0,v-l-f-64-2*r)*.4;this.s=r/930,this.H=[g/2,x],this.base=Math.PI/2,N.style.setProperty("--hw",154*this.s+"px"),q.style.left=g/2+"px",q.style.top=v-44+"px";for(let w of A)w.style.top=x+r+12+"px";return}else{let l=Math.max(...A.flatMap(r=>n("li",r)).map(r=>(r.className="",r.offsetWidth)))+16;this.s=Math.min((g*.95-l)/(154*1.15+945),(v-176)/456);let f=g*.035+154*1.15*this.s+Math.max(0,g*.95-(154*1.15+945)*this.s-l)*.45;this.H=[_>0?g-f:f,v*.5+30],this.base=_>0?Math.PI:0}let o=this.s,s=Math.cos(this.base),i=Math.sin(this.base),c=154*o;N.style.setProperty("--hw",c+"px"),N.style.setProperty("--gap",190*o+"px"),N.style.setProperty("--lab",190*o<172&&v*.5+228*o+96<v?Math.max(84,190*o-12)+"px":"none"),q.style.left=this.H[0]+"px",q.style.top=this.H[1]+c*.5+"px",A.forEach(l=>{let f=a("h3",l),r=n("li",l),x=this.seat(r,Ne[r.length]||Ne[7]);f.style.left=this.H[0]+"px",f.style.top=this.H[1]-c*.06+"px",l._d="",r.forEach((w,h)=>{let[k,z,P]=Lo[x[h]],D=k*(s<0||s>0,1),O=this.H[0]+s*z*o-i*D*o,X=this.H[1]+i*z*o+s*D*o*(s?Math.sign(s):1);w.className=["above","below","tip"][P]+(x[h]>4?" near":""),X+=P===0?-8:P===1?8:0,w._p=[O-this.H[0],X-this.H[1]],w.style.left=O+"px",w.style.top=X+"px",w.style.setProperty("--in",(.05+z/2600).toFixed(2)+"s")})})},arm:-1,sweep:2,seat(t,e){for(let l of t)l.className="";let o=t.map(l=>l.offsetWidth),s=t.map((l,f)=>f).sort((l,f)=>o[l]-o[f]||l-f),i=[],c=e.filter(l=>l<4);return e.filter(l=>l>4).forEach((l,f)=>{i[s[f]]=l}),i[s[s.length-1]]=4,t.map((l,f)=>i[f]===void 0?c.shift():i[f])},carry(t,e){let o=A[t],s=e.toFixed(3);if(o._d===s)return;o._d=s;let i=-e*Math.PI/3,c=Math.cos(i)-1,l=Math.sin(i);if(o.style.opacity=(1-u(.05,.24,Math.abs(e))).toFixed(3),!this.list)for(let f of o._l||(o._l=n("li",o)))f.style.transform=+s?`translate(${(f._p[0]*c-f._p[1]*l).toFixed(1)}px,${(f._p[0]*l+f._p[1]*c).toFixed(1)}px)`:"none"},draw(t){let e=t.act;rt(p,b.NIGHT,{res:V,crystal:C("crystal.webp").tex,grow:C("crystal-grow.webp").tex,H:j(t.H||this.H),lamp:kt,s:(t.s||this.s)*S,turn:this.base+Math.PI/2-e*Math.PI/3+(t.turn||0),alpha:t.alpha??1,arm:-Math.PI/2+Math.round(E(e,0,5))*Math.PI/3,sweep:t.sweep??this.sweep,frozen:t.frozen??1.1,quiet:t.quiet??1,dim:Math.max(t.dim??.3,this.list?.5:0),stars:1,glow:1.15,big:t.big??.86})}},He=(t,e)=>({x:t.x-t.w+(e[0]+e[2])*t.w,y:t.y-t.h+(e[1]+e[3])*t.h,w:(e[2]-e[0])*t.w,h:(e[3]-e[1])*t.h}),_o=(t,e,o)=>({x:T(t.x,e.x,o),y:T(t.y,e.y,o),w:T(t.w,e.w,o),h:T(t.h,e.h,o)}),Oe=(t,e)=>({x:B[0]+(t.x-B[0])*e,y:B[1]+(t.y-B[1])*e,w:t.w*e,h:t.h*e});function Ro(t,e){let[,o,s,i]=me[t.id][e],c=t.vis,l=t.rest[0],f=Math.min(c.w*1.94/o,c.h*1.9/s,(me[t.id][e][0]?1.35:1.75)/Math.min(S,1.5),!L&&s>o?c.w*1.24/o:1e3),r={x:l.x,y:l.y,w:o*f/2,h:s*f/2};return t.id==="wafd"&&(r.x=E(E(He(l,i).x,l.x-l.w*.72,l.x+l.w*.72),(!L&&t.sw<0?c.x-c.w:20)+r.w,(!L&&t.sw>0?c.x+c.w:g-20)-r.w)),r}let be=(t,e)=>{let o=E((e-t.arr)/t.gap,0,t.n),s=Math.floor(o);return s+u(.16,.86,o-s)};function ye(t,e,o,s={}){let i=C(t.pics[0].dataset.f),c=t.rest[0],l=me[t.id]||[],f=E((e-1)/1.1),r=Math.sign(c.x-g/2)||1,x={x:r*f*f*g*.16},w=[r*(.55*(1-u(.35,1,e))-f*.95),0],h=(s.alpha??1)*u(.235,.34,e)*(1-u(.55,1,f)),k=P=>{let D=Oe(P,e);return D.x+=x.x,D},z=E(o,0,1)*(o>0?1:0);te(i,k(c),{...s,k:Math.min(1.6,e),tilt:w,alpha:h,dim:Math.min(1,z)*.46,soft:(s.soft||0)+5*(1-u(.26,.62,e)),gloss:s.gloss});for(let P=0;P<l.length;P++){let D=o-P;if(D<=.01||D>=1.99)continue;let O=E(D),X=E(D-1),ot=l[P],st=Ro(t,P),$=1-(1-O)**2.2,tt=_o(He(c,ot[3]),st,$);if(X){let le=1+X*.42;tt={x:B[0]+(tt.x-B[0])*le+r*X*40,y:B[1]+(tt.y-B[1])*le,w:tt.w*le,h:tt.h*le}}let bt=ot[3];te(ot[0]?C(ot[0]):i,k(tt),{k:Math.min(1.6,e),rim:8,frost:.5,tilt:[w[0]+r*((1-$)*.5-X*.5),(1-$)*-.35],alpha:h*u(0,.22,O)*(1-u(.08,.62,X)),part:ot[0]?void 0:[bt[0],bt[1],bt[2]-bt[0],bt[3]-bt[1]],gloss:T(-1.3,1.5,$)})}}function Ye(t,e,o,s){let i=t.vis,c=L?i.h*.885:Math.min(i.h*.885,i.w*1.75),l=c*.4483,f=C(t.pics[0].dataset.f),r=L?g*.27:i.w*.52,x=L?i.x:i.x-_*Math.max(0,r*.74+l-i.w),w=[0,1,2].sort((h,k)=>Math.abs(k-e)-Math.abs(h-e));for(let h of w){let k=h-e,z=Math.min(1,Math.abs(k)),P=u(h*.1,.72+h*.14,o),D=(1-.2*z)*T(.72,1,P)*(1+s*.5),O={x:x-_*(h-1)*r*(.74+.26*z)+_*s*g*.12,y:i.y-i.h*.075+(1-P)*v*.62+s*s*v*.9,w:l*D,h:c*D};if(te(f,O,{kind:1,rim:4.5*D,round:15*D,part:aa[h],tilt:[E(-_*k,-1,1)*-.52,(1-P)*-.5],dim:.5*z,alpha:u(0,.2,P),shadow:1,gloss:z<.02?9:T(1.4,-1.4,z)}),U[h]){let X=(1-u(.12,.45,Math.abs(k)))*u(.8,1,P)*(1-u(0,.2,s));U[h].style.left=(L?E(O.x-165,8,g-338):O.x-165)+"px",U[h].style.top=i.y-i.h*.06+c+"px",F(U[h],X)}}}let ve=(t,e)=>({mist:j([t.wb.x,t.wb.y,t.wb.w*.86,t.wb.h*.92]),mistc:[.925,.963,1,.93*e],soft:L?60:105}),xt=0;function Be(t,e,o={}){let s=Ct[t.id],i=T(s.a,s.b,e),c=Ct[y[t.i-1].id],l=E((xt-1.6)*.013,0,.11);c&&(c.roll!==s.roll||c.b!==s.a)&&e<.2&&Tt(c,c.b+(i-s.a),{blur:l}),Tt(s,i,{blur:l,...o,alpha:c&&(c.roll!==s.roll||c.b!==s.a)?u(.02,.2,e):1});let f=y[t.i+1]&&Ct[y[t.i+1].id];return f&&f.roll!==s.roll&&e>.6&&dt[f.roll].see(f.a/2),i}function ge(t,e){let o=qt/(qt-Math.min(e,qt*.72));if(o>2.6)return;let s=1-u(0,9,e);t.type==="proj"&&ye(t,o,t.n),t.type==="pair"&&Ge(t,o),t.words&&F(t.words,s,t.sw*u(0,12,e)*90);for(let i of t.halfW||(t.halfW=n(".half .words",t.el)))F(i,s);at(t,s)}function Ge(t,e,o){t.pics.forEach((s,i)=>{let c=E((e-1)/1.1),l=Math.sign(t.rest[i].x-g/2)||(i?-_:_),f=Oe(t.rest[i],e);f.x+=l*c*c*g*.1,te(C(s.dataset.f),f,{rim:9,k:Math.min(1.6,e),tilt:[l*(.62*(1-u(.35,1,e))-c*.8),0],alpha:u(.235,.34,e)*(1-u(.5,1,c)),soft:5*(1-u(.26,.62,e)),gloss:o})})}let Ao={top(t,e){let o=Fe(),s=M.raqeeb,i=t.tell,c=Math.max(W/2,W/4+g*.433)*1.05,l=c/60,f=L?E((pt.box.y-pt.box.h-v*.34-8)/372,o.s*1.2,.9):Math.max(o.s*1.9,.9),r=u(0,i,e),x=E((e-i-10)/(t.len-i-10)),w=T(x,x*x*(3-2*x),.45),h=o.s*Math.exp(Math.log(f/o.s)*r+Math.log(l/f)*w),k=60*h,z=u(0,.75,x),P=[T(T(o.C[0],L?g*.5:o.C[0]+_*g*.015,r),B[0],z),T(T(o.C[1],L?v*.34:v*.5,r),B[1],z)],D=122-vt*pe/k;if(k>58){let ot={roll:0,way:1},st=u(20,66,D);st>0&&Ee(0,0),Tt(ot,D,{hole:[vt*pe/(238-D)*.985,7*S,st].map(($,tt)=>tt?$:$*S),blur:E((xt-2.4)*.008,0,.07)})}x<1&&Xe({C:P,s:h,sb:o.sb*(h/o.s)**.8},{fall:ut,roll:_*-u(.1,.85,x)*Math.PI/6,near:u(1.5,3.4,h),open:u(62,150,k),words:e<170?I.both:pt.box,wide:e<170?1.25:1.1,dusk:.16+.1*r,wool:1-u(4,7,h)});let O=1-u(16,120,e),X=u(150,270,e)*(1-u(i+50,i+200,e));F(I,O,_*(1-O)*60),F(It,O*u(.55,.95,ut),0,(1-O)*-30),F(pt,X,_*(e<i?(1-X)*70:0),0),at(t,Math.max(O,X,.02)),t.stage.classList.toggle("live",e<90),s&&e>i&&dt[0].see(E(D,0,200)/2)},room(t,e){let o=E(e/t.arr),s=T(81,206,Wt(o)),i=be(t,e),c=vt*pe/Math.max(4,238-s)*.985;Ee(o,0),o<1?Tt({roll:0,way:1},s,{hole:[c*S,7*S,1],blur:E((xt-1.6)*.012,0,.1)}):(dt[0].see(Ct.showroom.a/2),Mt||Tt({roll:0,way:1},s,{alpha:0})),Ye(t,i,u(.52,1,o),0),F(t.words,u(.6,.95,o),_*(1-u(.6,.95,o))*70),at(t,u(.5,.9,o)),o>=1&&(ke=!0)},proj(t,e){let o=y[t.i-1],s=E(e/t.arr),i=Ct[t.id],c=Wt(s),l=i.b-i.a,f=T(i.a,i.b,c),r=qt/(qt+l*(1-c)),x=u(.62,.97,s),w=be(t,e);if(o.type==="room"){let h=E(s/.5);if(s<.5&&(Ee(1,h),Tt({roll:0,way:1},206,{alpha:0}),Ye(o,o.n,1,u(0,.8,h)),F(o.words,1-u(0,.35,h),_*h*90),at(o,1-u(0,.5,h))),s>=.42){let k=u(.46,.82,s);Tt(i,f,{alpha:u(.42,.5,s),blur:E((xt-1.6)*.012,0,.1),mist:k<1?j([g/2,v/2,g,v]):ve(t,1).mist,mistc:k<1?[.925,.963,1,1-k]:ve(t,x).mistc,soft:105}),k>0&&ye(t,r,w,{gloss:T(-1.4,1.5,u(.6,1,s)),alpha:k})}}else{Be(t,c,x?ve(t,x):{});let h={gloss:T(-1.4,1.5,u(.6,1,s))};t.id==="mirage"&&(h.wave=1-u(.66,1,s),h.time=e*.02),t.id==="tibyan"&&(h.soft=16*(1-u(.62,1,s))*u(.3,.5,s)),ye(t,r,w,h),s<.5&&ge(o,f-i.a)}F(t.words,x,t.sw*(1-x)*80),at(t,x),To(t.steps,Math.round(w)-1)},pair(t,e){let o=y[t.i-1],s=E(e/t.arr),i=Ct[t.id],c=Wt(s),l=T(i.a,i.b,c),f=qt/(qt+(i.b-i.a)*(1-c)),r=u(.62,.97,s),x=Math.min(...t.hb.map(h=>h.y-h.h)),w=Math.max(...t.hb.map(h=>h.y+h.h));Be(t,c,r?{mist:j(L?[g/2,v*.55,g*.5,v*.5]:[g/2,(x+w)/2,g*.47,(w-x)/2*.8]),mistc:[.925,.963,1,(L?.8:.92)*r],soft:L?50:80}:{}),Ge(t,f,T(-1.4,1.5,u(.6,1,s))),s<.5&&ge(o,l-i.a);for(let h of t.halfW||(t.halfW=n(".half .words",t.el)))F(h,r,0,(1-r)*40);at(t,r)},night(t,e){let o=y[t.i-1],s=E(e/t.arr),i=Ct[t.id],c=Wt(s),l=T(i.a,i.b,c),f=be(t,e),r=Math.round(f),x=u(.35,1,s);if(H.draw({act:f,s:H.s*T(.16,1,x**1.6),H:[T(B[0],H.H[0],x),T(B[1],H.H[1],x)],turn:(1-x)*-_*1.4,quiet:x,dim:T(.8,.3,x)}),s<1){let h=vt*pe/Math.max(4,346-l)*.985;Tt(i,l,{hole:[h*S,7*S,u(0,.22,s)],blur:E((xt-1.6)*.013,0,.11)}),s<.5&&ge(o,l-i.a)}let w=s>.93&&Math.abs(f-r)<.24?r:-1;A.forEach((h,k)=>h.classList.toggle("on",k===w)),w>=0&&H.carry(w,f-w),Z.forEach((h,k)=>k===r?h.setAttribute("aria-current","true"):h.removeAttribute("aria-current")),w>=0&&w!==H.arm&&(H.sweep=.1),w>=0?H.arm=w:s<.5&&(H.arm=-1),at(t,u(.85,1,s)),F(a(".arms h2"),u(.9,1,s)),F(q,u(.9,1,s))},path(t,e){let o=y[t.i-1],s=E(e/t.arr),i=Wt(s),c=We(-1),l=c.x,f=u(.5,.9,s),r=u(.55,.95,s),x=c.s;Ue(0,je(0)),r<1&&H.draw({act:5,H:[T(H.H[0],l,u(0,.9,s)),T(H.H[1],v*.53,u(0,.9,s))],s:T(H.s,x*.42,i),turn:i*_*1.7,quiet:1-u(0,.2,s),dim:T(.3,1,u(0,.25,s)),frozen:T(1.04,.09,u(.05,.92,s)),alpha:1-r,sweep:2}),Ve(l,v*.53,x,c.f,r,0);let w=1-u(0,.16,s);w?(A.forEach((h,k)=>h.classList.toggle("on",k===5)),H.carry(5,-i*_*1.7*3/Math.PI),at(o,w)):A.forEach(h=>h.classList.remove("on")),F(q,w),F(a(".arms h2"),w),H.arm=-1,F(t.words,f,t.sw*(1-f)*80),at(t,f),gt.see(0)},flow(t,e){let o=e+t.top,s=y[t.i-1],i=M.contact,c=o+v*.53,l=t.marks,f=l.length,r=0;for(;r<f-1&&c>l[r+1];)r++;let x=t.top+v*.2,w=c<l[0]?E((o-x)/(l[0]-v*.53-x))-1:r<f-1?r+(c-l[r])/(l[r+1]-l[r]):f-1+(c-l[r])/(v*.9),h=w<f-1?(w+1)/f*226:T(226,jt,E((c-l[f-1])/(i.top-v*.4-l[f-1]))),k=u(-v*.72,-v*.05,o-i.top),z=u(t.about-v*.8,t.about-v*.3,o),P=We(w),D=w-Math.floor(w);Ue(h,je(h));let O=1-u(0,v*.34,e);if(s.words&&O&&(F(s.words,O,0,-e*.9),at(s,O)),z<1&&Ve(P.x,v*(L?.5:.53),P.s,P.f,1-z,w<f-1?Math.sin(Math.PI*E((D-.12)/.76))*.5:0,w*.55),!L){let X=Math.min(1-z,u(-.75,-.3,w)),ot=E(Math.round(w),0,f-1),st=mt[ot].parentNode,$=mt[E(ot+(D<.5?1:-1),0,f-1)].parentNode,tt=$!==st&&w>0&&w<f-1?u(.02,.22,Math.abs(D-.5)):1,bt=a("h3",st).textContent.replace(/(\d{4}).+/,"$1");Ut.textContent!==bt&&(Ut.textContent=bt),F(Ut,X*tt,0,0),Ut.style.left=P.x+"px",Ut.style.top=Math.min(v-48,v*.53+P.s*372*Math.min(1,P.f)+16)+"px"}L||mt.forEach((X,ot)=>{let st=ot-w,$=Math.abs(st);if($>1.7)return;F(a(".txt",X),1-u(.3,.85,$)*.92,0,st*40);let tt=a(".shots",X);tt&&So(tt,st,1-u(.45,1,$)*.75)}),k>0&&Ke(o)},land(t,e){Ke(e+t.top)}};function We(t){let e=M.road.poses,o=e.length-1,s=E(t+1,0,o),i=Math.min(o-1,Math.floor(s)),c=u(.1,.9,s-i),l=e[i],f=e[i+1],r=L?1:T(1.55,1,E(s/o)**.8);return{x:T(l.x,f.x,c),s:T(l.s,f.s,c)*r,f:T(.085,1.1,E((i+c)/o))}}let So=(t,e,o)=>{let s=Math.abs(e)<.004?"none":`perspective(1000px) translateY(${(e*70).toFixed(1)}px) rotateX(${(e*-30).toFixed(2)}deg)`;t._k!==s+o&&(t._k=s+o,t.style.transform=s,t.style.opacity=o)},je=t=>({tone:.92*(1-u(150,292,t)*.3),mist:Xt,mistc:Xt});function Ve(t,e,o,s,i,c,l=0){rt(p,b.FALL,{res:V,flake:C("flake.webp").tex,grow:C("grow.webp").tex,at:j([t,e]),lamp:kt,tilt:[Math.sin(l*3.1)*.42+it[0]*.2,Math.cos(l*2.3)*.3-it[1]*.2],s:o*S,spin:l*1.4,frozen:s,alpha:i,halo:.34,flash:c})}function Ke(t){let e=M.contact,o=Fe(),s=u(e.top-v*.72,e.top-v*.12,t),i=E((t-(e.top-v*.45))/(v*.45+150)),c=u(e.top-v*.02,e.top+130,t);Xe(o,{alpha:s,dawn:1,dusk:0,fall:i,words:G.box,wide:1.4}),F(G,c,_*(1-c)*70),at(e,c)}function Ee(t,e){let o=Math.max(g/2200,W/1242)*1.004,s=C("room.webp"),i=T(.7,1,u(0,1,t))*Math.exp(u(0,1,e)*1.75),c=2200*o,l=1242*o,f=L?E(.3,g/2/c,1-g/2/c):.5,r=L?.5:(v*.5+2)/l,x=u(0,.9,e),w=[T(f,.355,x),T(r,.24,x)];if(!s.ready)return;let h=M.raqeeb.wb;rt(p,b.ROOM,{res:V,pic:s.tex,maps:C("room-maps.webp").tex,C:j(B),pivot:w,shift:[it[0]*-.01*_+(1-t)*.02,it[1]*-.008],s:o*i*S,flip:_,alpha:1,dark:u(.58,.92,t)*(1-u(0,.5,e)),white:u(.35,.95,e),time:Me,ping:1-u(0,.3,e),snow:1,shade:j([h.x,h.y,h.w*1.25+40,h.h*1.2+70])})}let R=0,Me=0,ke=!1,nt=-1,Lt=0,Nt=0,oe=0;function Je(){let t=0;for(let s of y)s.top<=R+.5&&(t=s.i);let e=y[t];t!==nt&&(nt=t,Mo(t),Po(t)),ke=!1,p.late=!1,Mt=null,ee=new Set,p.clearColor(.04,.12,.28,1),p.clear(p.COLOR_BUFFER_BIT),e.type!=="flow"&&F(Ut,0),Ao[e.type](e,R-e.top),wt>0&&rt(p,b.FOG,{res:V,C:j(B),m:wt,time:Me});for(let s of y)s.stage&&!ee.has(s)&&s.stage.classList.remove("on","live");let o=e.type==="proj"?R-e.top>e.arr*(y[t-1].type==="room"?.42:0):e.type==="pair"||e.type==="night"&&R-e.top<e.arr*.55||e.type==="top"&&R>e.len*.82||e.type==="room"&&R-e.top<e.arr*.45;if(oe=o?1:0,e.type!=="flow"||R-e.top<v*.4){p.enable(p.SCISSOR_TEST);let s=T(156,96,Nt)*S;p.scissor(0,V[1]-Math.ceil(s),V[0],Math.ceil(s)),rt(p,b.VEIL,{res:V,high:s,day:Nt}),p.disable(p.SCISSOR_TEST)}N.classList.toggle("is-day",!!o),N.classList.toggle("at-top",R<90),N.classList.toggle("in-road",e.type==="flow"&&R-e.top>v*.3),e.type==="flow"&&Ze(R>e.about+v*.1?"awards":"experience"),N.classList.toggle("in-work",e.type==="room"&&R-e.top>e.arr*.8||e.type==="proj"||e.type==="pair")}let Qe=null,Ze=t=>{if(t!==Qe){Qe=t;for(let e of Eo)e.hash.slice(1)===t?e.setAttribute("aria-current","true"):e.removeAttribute("aria-current")}},Po=t=>{let e=y[t].id;e!=="road"&&Ze(t>=M.raqeeb.i&&t<=M.more3.i?"raqeeb":e==="skills"?"skills":e==="experience"?"experience":e==="contact"?"contact":"")},_t=0,zt=null,$e=["raqeeb","showroom","odoo","mirage","more1","skills","experience","contact"].map(t=>M[t]);function Io(){_t++;for(let e in b)if(!b[e].warm&&b[e].ready()){b[e].warm=!0,p.enable(p.SCISSOR_TEST),p.scissor(0,0,1,1),rt(p,b[e],{res:V,s:1,alpha:0}),p.disable(p.SCISSOR_TEST);break}_t===3&&(zt=document.createElement("div"),zt.className="film is-day in-work coat bare",zt.inert=!0,zt.setAttribute("aria-hidden","true"),zt.append(a("#bar").cloneNode(!0)),document.body.append(zt));let t=_t>9||R>5;if(_t>2&&!t)for(let e of $e)e.el.classList.add("under"),e.stage.classList.add("on","coat");if(t){zt?.remove();for(let e of $e)e.el.classList.remove("under"),e.stage.classList.remove("coat"),ee.has(e)||e.stage.classList.remove("on","live");_t=-1}}let to=0;function zo(){let t=2;for(let o of[...dt,gt])o&&t>0&&(t-=o.unload(t));let e=0;return(t>0||++to>3)&&(to=0,e=uo(p)),e||xo()||[...dt,gt].some(o=>o&&o.out.size)}let ae=0,Te=0,Y=null,wt=0,se=0,Le=!1,re=!1,eo=1,ct=0,_e=0,Ht=!1,Gt=[],Rt=0,Re=0,Q=()=>{!ae&&!Ht&&(ae=requestAnimationFrame(Do))};function Do(t){if(ae=0,Ht)return;let e=t-Te>80,o=e?16:t-Te;if(Te=t,Me+=o/1e3,Y){let i=E((t-Y.t)/Y.T),c=Y.soft?i*i*(3-2*i):1-(1-i)**2.6,l=T(Y.a,Y.b,c);scrollTo({top:l,behavior:"instant"}),i>=1&&(Y=null),R+=(l-R)*(1-Math.exp(-o/28)),Y||(R=scrollY)}else{let i=scrollY;R+=(i-R)*(1-Math.exp(-o/70)),Math.abs(i-R)<.4&&(R=i)}xt=T(xt,Math.abs(R-Lt)*.29*(16.7/o),.5),Lt=R;for(let i of[0,1])kt[i]+=(Zt[i]-kt[i])*(1-Math.exp(-o/110)),it[i]+=($t[i]-it[i])*(1-Math.exp(-o/130));let s=zo();_t<0&&ut<1&&J["flake.webp"].ready&&J["wool.webp"].ready&&J["air.webp"].ready&&(_e=_e||t,ut=E((t-_e)/1500),R>200&&(ut=1)),H.sweep<1.3&&(H.sweep+=o/620),lt&&lt(t),Je(),_t>=0?Io():qo(o,e,s),Nt!==oe&&(Nt+=Math.sign(oe-Nt)*Math.min(Math.abs(oe-Nt),o/170),Q()),(s||_t>=0||p.late||ke||Y||lt||R!==scrollY||ut<1||H.sweep<1.3||xt>.02||Math.abs(Zt[0]-kt[0])+Math.abs(Zt[1]-kt[1])>.004||Math.abs($t[0]-it[0])+Math.abs($t[1]-it[1])>.004)&&Q()}function qo(t,e,o){if(e||Rt>3){Gt.length=0;return}if(o||(Gt.push(t),Gt.length<40))return;let s=Gt.sort((i,c)=>i-c)[24];if(Gt=[],Ft<1&&Re>=0&&s<18){++Re>4&&(Re=-1,Ft=1,Rt=0,Jt());return}if(Rt&&Rt.ms&&s>Rt.ms*.9){Ft=1,Rt=9,Jt();return}if(s>23){let i=(Rt.n||0)+1;Ft=Math.max(.6,1-.2*i),Rt=i>2?9:{n:i,ms:s},Jt()}}let At=null,Ot=(t,e,o)=>{At=null,t=E(t,0,Bt),Y={a:scrollY,b:t,t:performance.now(),T:o||E(190+Math.abs(t-scrollY)*.82,240,900),soft:e},Q()};function Co(){if(se=0,Y||Le||re||lt||Ht||ao||ce.debug.still)return;let t=scrollY;if(t>M.road.free+1)return;let e=0,o=K.at(-1);for(let i of K)if(i<=t+1&&(e=i),i>=t-1){o=i;break}if(Math.abs(t-e)<1.5||Math.abs(t-o)<1.5)return;let s=Math.min(34,(o-e)*.2);Ot(eo>0?t-e>s?o:e:o-t>s?e:o)}let oo=t=>{clearTimeout(se),se=setTimeout(Co,t)},Uo=()=>{let t=scrollY;!Y&&t!==ct&&(eo=t>ct?1:-1,oo(130)),ct=t,Q()},ao=!1,Dt=t=>{At=null,Y&&(Y=null,ct=scrollY),re=!1,ao=t===!0};function so(t){let e=Y?Y.b:scrollY;if(t>0){let o=K.find(s=>s>e+3);if(o===void 0)return!1;Ot(o,!0)}else{if(e>M.road.free+3)return!1;let o=K.findLast?K.findLast(s=>s<e-3):[...K].reverse().find(s=>s<e-3);if(o===void 0)return!1;Ot(o,!0)}return!0}function Fo(t){if(t.defaultPrevented||t.ctrlKey||t.metaKey||t.altKey||document.querySelector("dialog[open]"))return;if(t.key==="Tab"){Xo(t);return}if(t.target.closest?.("input,textarea,select,summary"))return;let e={ArrowDown:1,PageDown:1," ":t.shiftKey?-1:1,ArrowUp:-1,PageUp:-1}[t.key];if(!(t.key===" "&&t.target.closest?.("a,button"))){if(e&&!(e<0&&scrollY>M.road.free+3)){so(e)&&t.preventDefault();return}Dt()}}let ie=t=>n("a[href],button,summary",t).filter(e=>e.getClientRects().length&&!e.closest("details:not([open])>:not(summary)"));function Xo(t){lt&&(scrollTo({top:lt.y,behavior:"instant"}),R=Lt=ct=scrollY,lt=null,wt=0,Je());let e=document.activeElement,o=t.shiftKey?-1:1,s=h=>h.stage||h.el,i=(h,k)=>{t.preventDefault(),h.focus({preventScroll:k})};if(e.closest("#bar")){if(o<0||e.id!=="lang")return;let h=ie(s(y[nt])),k=y[nt].stage?h[0]:h.find(z=>z.getBoundingClientRect().bottom>90);k&&(Dt(!y[nt].stage),i(k,!!y[nt].stage));return}let c=y.find(h=>h.el.contains(e))||(e===document.body?y[nt]:null);if(!c)return;let l=ie(s(c)),f=l.indexOf(e);if(o>0?f<l.length-1:f>0){c.stage||Dt(!0);return}let r=y[c.i+o];if(!r)return;if(!r.stage){let h=ie(r.el);Dt(!0),i(o>0?h[0]:h[h.length-1],!1);return}t.preventDefault(),ne(r.id,!1);let x=0,w=()=>{let h=document.activeElement;if(h!==e&&h!==document.body||++x>60)return;if(!r.stage.classList.contains("live")){setTimeout(w,50);return}let k=ie(r.stage),z=a("h2",r.stage),P=k.length?o>0?k[0]:k[k.length-1]:z;P===z&&(z.tabIndex=-1),P.focus({preventScroll:!0})};setTimeout(w,50)}let lt=null;function ne(t,e,o){let s=M[t],i=document.getElementById(t);if(!i)return!1;let c;s&&s.type!=="flow"?c=s.type==="land"?Bt:s.top+(s.stops[0]||0):c=i.getBoundingClientRect().top+scrollY-(t==="road"?-v*.42:74),c=Math.round(E(c,0,Bt));let l=()=>{let x=a("h1,h2",i);e&&x&&(x.tabIndex=-1,x.focus({preventScroll:!0}))};if(o)return At=t,ut=1,scrollTo({top:c,behavior:"instant"}),R=Lt=ct=c,Q(),!0;if(Math.abs(c-scrollY)<760)return Ot(c,!0),l(),!0;At=Y=null;let f=0,r=0;return lt=x=>{if(r=r||x,f===0)wt=E((x-r)/230),wt>=1&&(f=1,r=x,scrollTo({top:c,behavior:"instant"}),R=Lt=ct=scrollY,xt=0,l());else if(f===1){wt=1;let w=y.findLast?y.findLast(k=>k.top<=c+1):[...y].reverse().find(k=>k.top<=c+1);((!w.stage||qe(w).every(k=>J[k]&&J[k].ready))&&!p.late&&x-r>60||x-r>1500)&&(f=2,r=x)}else wt=1-E((x-r)/330),wt<=0&&(wt=0,lt=null)},lt.y=c,Q(),!0}let No=t=>{if(t.pointerType!=="mouse")return;let e=t.clientX/g*2-1,o=t.clientY/v*2-1;Zt=[E(e*.95,-.95,.95),E(o*.85-.28,-.95,.8)],$t=[e,o],Q()},Ho=t=>{Dt(),re=t.pointerType==="mouse"&&t.clientX>=N.clientWidth},Oo=()=>{re=!1},Yo=()=>{Le=!0,Dt()},ro=()=>{Le=!1,oo(170)},io=()=>{if(At){Qt(),ne(At,!1,!0);return}let t=y[Math.max(0,nt)],e=t.len?(scrollY-t.top)/t.len:0,o=K.indexOf(Math.round(scrollY));Qt(),o>=0?scrollTo({top:K[o],behavior:"instant"}):t.type!=="flow"&&scrollTo({top:t.top+e*t.len,behavior:"instant"}),R=Lt=ct=scrollY,Q()},no=0,Ae=0,co=new ResizeObserver(()=>{cancelAnimationFrame(no),no=requestAnimationFrame(()=>{(Math.abs(m.clientHeight-W)>1||N.clientWidth!==Ae||Math.abs(N.scrollHeight-v-Bt)>2)&&(Ae=N.clientWidth,io())})}),lo=[[window,"scroll",Uo,{passive:!0}],[window,"wheel",Dt,{passive:!0}],[window,"touchstart",Yo,{passive:!0}],[window,"touchend",ro,{passive:!0}],[window,"touchcancel",ro,{passive:!0}],[window,"pointermove",No,{passive:!0}],[window,"pointerdown",Ho,{passive:!0}],[window,"pointerup",Oo,{passive:!0}],[window,"keydown",Fo],[window,"pageshow",()=>Q()]];for(let[t,e,o,s]of lo)t.addEventListener(e,o,s);a(".ask").addEventListener("click",()=>so(1));for(let t of y)t.steps.forEach((e,o)=>a("button",e).addEventListener("click",()=>Ot(t.top+t.arr+(o+1)*t.gap,!0)));Z.forEach((t,e)=>t.addEventListener("click",()=>Ot(M.skills.top+M.skills.arr+e*M.skills.gap,!0))),p.wake=()=>Q();for(let t of["flake.webp","wool.webp","air.webp"])C(t);Qt(),Ae=N.clientWidth,co.observe(document.body),R=Lt=ct=scrollY,R>200&&(ut=1),Promise.all(["flake.webp","wool.webp","air.webp"].map(t=>J[t].done)).then(t=>{if(t.some(e=>e.failed)&&!Ht)throw ce.end(),d(),new Error("the first pictures did not arrive");return dt[0].load(),C("crystal.webp"),C("room.webp"),C("room-maps.webp"),J["crystal.webp"].done}).then(()=>{C("grow.webp"),C("crystal-grow.webp"),gt.load()}).catch(t=>console.warn(t.message)),document.fonts?.ready.then(()=>io()),addEventListener("load",()=>setTimeout(()=>{At&&!Ht&&ne(At,!1,!0)},80),{once:!0}),"scrollRestoration"in history&&(history.scrollRestoration="manual"),Q();let ce={jump:ne,mark:()=>{let t=y[Math.max(0,nt)];return{s:t,u:t.type==="flow"?(scrollY-t.top)/t.len:scrollY-t.top}},turn(t){Qt();let e=t.s;scrollTo({top:e.type==="flow"?e.top+t.u*e.len:e.top+t.u,behavior:"instant"}),R=Lt=ct=scrollY,Q()},end(){Ht=!0,co.disconnect(),cancelAnimationFrame(ae),clearTimeout(se);for(let[t,e,o,s]of lo)t.removeEventListener(e,o,s)},debug:{S:y,still:!1,stops:()=>K,state:()=>({pos:R,now:nt,q:S,qNow:Ft,late:p.late,fallen:ut,W:g,H:v,CH:W,cs:vt}),T:J}};return ce}var Pt=document,Kt=Pt.documentElement,ht=(a,n=Pt)=>n.querySelector(a),xe=(a,n=Pt)=>[...n.querySelectorAll(a)],ue=()=>window.W[Kt.lang],yt=ht("#view"),Vt=ht("img",yt),ft=ht("#list"),yo=()=>{for(let a of xe(".pic"))a.setAttribute("aria-label",ue().bigger+ue()[ht("img",a).dataset.alt]);for(let a of xe(".shut"))a.setAttribute("aria-label",ue().close)};function sa(a){let n=ht("img",a);Vt.removeAttribute("src"),Vt.width=a.dataset.w,Vt.height=a.dataset.h,Vt.alt=ue()[n.dataset.alt],Vt.src=window.B+"a/"+a.dataset.f,yt.showModal(),ht(".shut",yt).focus()}yt.addEventListener("click",()=>yt.close());ft.addEventListener("click",a=>{(a.target===ft||a.target.closest(".shut"))&&ft.close()});ht("#all").addEventListener("click",()=>{ft.showModal(),ht(".shut",ft).focus()});var vo=a=>a===yt||a.scrollHeight<=a.clientHeight+1,Ie=!1;Pt.addEventListener("pointerdown",()=>{Ie=!0},!0);Pt.addEventListener("keydown",a=>{Ie=!1;let n=yt.open?yt:ft.open?ft:null;n&&vo(n)&&/^(Arrow|Page|Home|End)/.test(a.key)&&a.preventDefault()},!0);for(let a of[yt,ft])a.addEventListener("wheel",n=>{vo(a)&&n.preventDefault()},{passive:!1}),a.addEventListener("close",()=>{Ie&&Pt.activeElement?.blur()});var et=null,Se=()=>{Kt.classList.remove("film","is-day","in-work","at-top");for(let a of xe(".s, .s *"))for(let n of["height","transform","opacity","visibility","left","top"])a.style.removeProperty(n);et=null};if(Kt.classList.contains("film"))try{et=bo({$:ht,$$:xe,plain:Se})}catch(a){console.warn(a),Se()}matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change",a=>{a.matches&&et&&(et.end(),Se())});Pt.addEventListener("click",a=>{let n=a.target.closest(".pic");if(n)return sa(n);let d=a.target.closest('a[href^="#"]');d&&(ft.open&&ft.close(),et&&et.jump(d.getAttribute("href").slice(1),a.detail===0)&&(a.preventDefault(),history.replaceState(null,"",d.getAttribute("href"))))});ht("#lang").addEventListener("click",()=>{let a=et&&et.mark();window.setLang(Kt.lang==="ar"?"en":"ar");try{localStorage.setItem("pageLang",Kt.lang)}catch{}new URLSearchParams(location.search).has("lang")&&history.replaceState(null,"",location.pathname+location.hash),window.tell(),yo(),et&&et.turn(a)});yo();var ra={home:"top",projects:"raqeeb",more:"more1",moments:"experience"},Pe=location.hash.slice(1),de=ra[Pe]||Pe;de&&(et?et.jump(de,!1,!0):de!==Pe&&Pt.getElementById(de)?.scrollIntoView());window.show=et;
