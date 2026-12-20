import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import LETTERS from './letters.json';
import ICONS from './icons.json';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * t * (t * (t * 6 - 15) + 10), glide = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (() => { let s = 20261220; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();

const G = 90, Z = i => -G * i, FAR = -G * 5;
const STOPS = {
  hero:    { pos: V(0, 3, 30),           look: V(0, 4, 0),             side: 0, tint: '#5a6bd8', via: [[V(0, 13, 2), V(0, 3, -70)]] },
  raqeeb:  { pos: V(-3, 1.6, Z(1) + 19), look: V(0, .2, Z(1)),         side: 1, tint: '#3f8fd0', via: [[V(-16, 6, Z(1) - 6), V(-2, 1, Z(2) + 8)]] },
  mirage:  { pos: V(2.5, 1.4, Z(2) + 24.5), look: V(0, .2, Z(2)),        side: 1, tint: '#8a58d8', via: [[V(15, 6, Z(2) - 6), V(1, 1, Z(3) + 8)]] },
  wafd:    { pos: V(-5, 3, Z(3) + 22),   look: V(0, 0, Z(3)),          side: 1, tint: '#c0589c', via: [[V(-16, 6, Z(3) - 6), V(-2, .5, Z(4) + 8)]] },
  tibyan:  { pos: V(2, .6, Z(4) + 20),   look: V(0, .4, Z(4)),         side: 1, tint: '#3f78d8', via: [[V(-14, 7, Z(4) - 6), V(0, 1, Z(5) + 8)]] },
  factory: { pos: V(-3, 4.6, Z(5) + 27), look: V(0, 0, Z(5)),          side: 1, tint: '#d8845a', via: [[V(0, 17, Z(5) + 6), V(0, 4, Z(5) - 80)]] },
  sky:     { pos: V(0, 14, FAR - 40),    look: V(0, 1, FAR - 130),    side: 0, tint: '#5a58d0', via: [[V(0, 16, FAR - 150), V(0, 6, FAR - 230)]] },
  end:     { pos: V(0, 4, FAR - 236),    look: V(0, 5.5, FAR - 266),   side: 0, tint: '#d08a6a', via: [] },
};



function canvasTexture(size, draw) { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// Random points inside a drawn shape. A share of them sits on the edge, so letters stay crisp.
function pointsIn(draw, w, h, n) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d', { willReadFrequently: true }); k.fillStyle = '#fff'; draw(k);
  const px = k.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && px[(y * w + x) * 4 + 3] > 128, fill = [], edge = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) (on(x - 2, y) && on(x + 2, y) && on(x, y - 2) && on(x, y + 2) ? fill : edge).push([x, y]);
  if (!fill.length) return []; const out = [];
  for (let i = 0; i < n; i++) { const e = i < n * .36, s = e ? edge : fill, p = s[Math.floor(rnd() * s.length)]; out.push([p[0] + rnd(), p[1] + rnd(), e]); }
  return out;
}

export function createScene(canvas, { calm = false } = {}) {
  const small = Math.min(innerWidth, innerHeight) < 620;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const dpr = devicePixelRatio || 1, sharp = Math.min(dpr, small ? 1.5 : 1.25);   // never draw softer than this
  let ratio = Math.min(dpr, small ? 2 : 1.5);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.setClearColor('#03040c');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, .1, 1600);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .32; pm.dispose();
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: (devicePixelRatio || 1) < 1.4 ? 4 : 0 }));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .42, .62, 1);
  composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom); composer.addPass(new OutputPass());

  // Planet surfaces are ready-made pictures, painted once with src/paint.html.
  const bitmaps = new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), surfaces = {}, waiting = [], arrived = [];
  const picture = (url, color = true) => { const t = new THREE.Texture(); t.flipY = false; if (color) t.colorSpace = THREE.SRGBColorSpace; waiting.push(new Promise(ok => bitmaps.load(url, b => { t.image = b; arrived.push(t); ok(); }, undefined, ok))); return t; };
  const bake = (name, color = true) => surfaces[name] ||= (() => { const t = picture(`assets/space/${name}.webp`, color); t.wrapS = THREE.RepeatWrapping; t.anisotropy = small ? 2 : 6; return t; })();
  const clouds = bake('cloud', false), city = bake('city', false);

  let ready = calm; const tick = [], groups = []; tick.push = f => { if (groups.length > 2) f.g = groups[groups.length - 1].g; return Array.prototype.push.call(tick, f); };
  const group = (z, near = 109, y = 0) => { const g = new THREE.Group(); g.position.set(0, y, z); scene.add(g); groups.push({ g, z, near, y }); return g; };

  // ---------------------------------------------------------------- planets
  const ball = new THREE.SphereGeometry(1, small ? 72 : 128, small ? 48 : 80);
  function planet(g, map, r, pos, o = {}) {
    const u = { map: { value: map }, cloud: { value: clouds }, city: { value: city }, sun: { value: (o.sun || V(-.86, .4, .3)).clone().normalize() }, atm: { value: new THREE.Color(o.atm || '#7fb4ff') }, bump: { value: o.bump ?? 1.6 }, cloudA: { value: o.clouds || 0 }, lights: { value: o.lights || 0 }, shift: { value: 0 }, glow: { value: o.glow ?? 1 }, alpha: { value: 1 } };
    const m = new THREE.Mesh(ball, new THREE.ShaderMaterial({ uniforms: u, transparent: !!o.ghost,
      vertexShader: 'varying vec2 u;varying vec3 n,w;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `uniform sampler2D map,cloud,city;uniform vec3 sun,atm;uniform float bump,cloudA,lights,shift,glow,alpha;varying vec2 u;varying vec3 n,w;
      void main(){vec3 N=normalize(n),E=normalize(cameraPosition-w);vec4 t=texture2D(map,u);float e=.0016;float hx=texture2D(map,u+vec2(e,0.)).g-t.g,hy=texture2D(map,u+vec2(0.,e)).g-t.g;
      vec3 T=normalize(cross(vec3(0.,1.,.001),N)),B=cross(N,T);vec3 M=normalize(N-bump*(hx*T+hy*B));float s=dot(N,sun);float day=max(dot(M,sun),0.)*smoothstep(-.06,.16,s);
      vec3 c=t.rgb*(day*1.5+.008);float cl=texture2D(cloud,u+vec2(shift,0.)).r*cloudA;float shade=texture2D(cloud,u+vec2(shift+.004,.003)).r*cloudA;c*=1.-shade*.35;c=mix(c,vec3(.8,.86,.95)*(max(s,0.)*.78+.006),cl*.82);
      c+=vec3(1.,.5,.22)*smoothstep(.2,0.,abs(s-.03))*day*.3;if(lights>0.)c+=vec3(1.,.66,.3)*texture2D(city,u).r*lights*smoothstep(.1,-.1,s)*(1.-cl*.8);
      float f=pow(1.-max(dot(N,E),0.),3.2);c+=atm*f*smoothstep(-.28,.42,s)*glow*.8;gl_FragColor=vec4(c,alpha);}` }));
    m.scale.setScalar(r); m.position.copy(pos); m.rotation.set(o.tilt || .12, o.turn || 0, o.roll || .1); g.add(m);
    const th = o.air || r * .07, shell = new THREE.Mesh(ball, new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { c: { value: V(0, 0, 0) }, r: { value: r }, th: { value: th }, sun: u.sun, atm: u.atm, glow: u.glow, rise: { value: o.rise || 0 } },
      vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `uniform vec3 c,sun,atm;uniform float r,th,glow,rise;varying vec3 w;void main(){vec3 v=normalize(w-cameraPosition);vec3 o=c-cameraPosition;float k=max(dot(o,v),0.);vec3 p=cameraPosition+v*k-c;float b=length(p);float h=max(b-r,0.)/th;
      float s=dot(p/max(b,.001),sun);float f=pow(max(dot(v,sun),0.),26.);float a=exp(-h*2.1)*smoothstep(-.34,.5,s)*.85;float q=exp(-h*3.4)*(.1+f*3.2)*rise;vec3 warm=mix(atm,vec3(1.,.62,.34),clamp(f*1.1-h*.25,0.,1.));
      float edge=smoothstep(4.,2.4,h);gl_FragColor=vec4((atm*a+warm*q)*glow*edge,1.);}` }));
    shell.scale.setScalar(r + th * 4); shell.position.copy(pos); g.add(shell); shell.updateWorldMatrix(true, false); shell.getWorldPosition(shell.material.uniforms.c.value);
    const turn = o.spin ?? .012; tick.push(t => { m.rotation.y = (o.turn || 0) + (calm ? 0 : t * turn); u.shift.value = calm ? 0 : t * .0011; });
    return { m, u, shell };
  }

  // ---------------------------------------------------------------- sky: nebula, stars, sun
  const skyU = { map: { value: bake('nebula') }, tint: { value: new THREE.Color('#5a6bd8') }, k: { value: 1 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: skyU,
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D map;uniform vec3 tint;uniform float k;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec4 t=texture2D(map,u);vec3 c=t.rgb*k+tint*smoothstep(.02,.2,t.b)*.05*k;c+=(h(gl_FragCoord.xy)-.5)/150.;gl_FragColor=vec4(max(c,0.),1.);}` }));
  sky.renderOrder = -10; scene.add(sky);

  const dot = canvasTexture(64, (k, s) => { const g = k.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, '#fff'); g.addColorStop(.28, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = g; k.fillRect(0, 0, s, s); });
  const px = { value: 1 }, time = { value: 0 };
  const POINT = 'float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.08,d);';
  { const n = small ? 2200 : 4200, p = [], c = [], s = [], cols = ['#ffffff', '#cfe0ff', '#a9c4ff', '#ffe2bd', '#ffc9a0'].map(x => new THREE.Color(x));
    for (let i = 0; i < n; i++) { const a = rnd() * 6.2832, y = rnd() * 2 - 1, r = Math.sqrt(1 - y * y); p.push(Math.cos(a) * r * 800, y * 800, Math.sin(a) * r * 800); const q = cols[Math.floor(rnd() * 5)], b = .35 + Math.pow(rnd(), 9) * 2.6; c.push(q.r * b, q.g * b, q.b * b); s.push(1 + Math.pow(rnd(), 11) * 3.2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('c', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('s', new THREE.Float32BufferAttribute(s, 1));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { px, time },
      vertexShader: 'attribute vec3 c;attribute float s;uniform float px,time;varying vec3 k;void main(){k=c*(.82+.18*sin(time*1.4+position.x*3.));gl_PointSize=max(s*px*1.25,1.4);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 k;void main(){${POINT}gl_FragColor=vec4(k*a,1.);}` })); m.renderOrder = -9; m.frustumCulled = false; sky.add(m); }

  // dust that stretches into streaks while travelling
  const dustU = { cam: { value: V(0, 0, 0) }, vel: { value: V(0, 0, 0) }, k: { value: 0 } };
  { const n = small ? 380 : 800, p = [], e = []; for (let i = 0; i < n; i++) { const a = [rnd() * 90, rnd() * 60, rnd() * 130]; p.push(...a, ...a); e.push(0, 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(e, 1));
    const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: dustU,
      vertexShader: 'attribute float e;uniform vec3 cam,vel;varying float a;void main(){vec3 s=vec3(90.,60.,130.);vec3 p=mod(position-cam,s)-s*.5+cam;vec4 v=viewMatrix*vec4(p,1.);a=smoothstep(62.,20.,-v.z)*smoothstep(1.,7.,-v.z)*(1.-e*.9);gl_Position=projectionMatrix*viewMatrix*vec4(p+vel*e,1.);}',
      fragmentShader: 'uniform float k;varying float a;void main(){gl_FragColor=vec4(vec3(.72,.84,1.)*a*k,1.);}' })); m.frustumCulled = false; scene.add(m); }

  const sunTex = canvasTexture(256, (k, s) => { const g = k.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, '#fff'); g.addColorStop(.1, 'rgba(255,244,220,.95)'); g.addColorStop(.22, 'rgba(255,196,130,.34)'); g.addColorStop(.5, 'rgba(255,150,90,.08)'); g.addColorStop(1, 'rgba(255,120,80,0)'); k.fillStyle = g; k.fillRect(0, 0, s, s); });
  const sprite = (scale, color, depthTest) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest })); s.scale.set(scale, scale, 1); scene.add(s); return s; };
  const core = sprite(62, new THREE.Color(3.2, 2.7, 2.1), true), halo = sprite(250, new THREE.Color(.2, .15, .12), false), flare = sprite(1, new THREE.Color(.2, .26, .46), false); flare.scale.set(620, 4.5, 1);

  // ---------------------------------------------------------------- the dawn planet, at the start and at the end
  const nightMap = bake('night'), R = 60;
  const dawnA = planet(group(-30, 260), nightMap, R, V(0, -62, 0), { lights: 2.1, clouds: .5, air: 2.3, rise: 1, atm: '#5f9dff', spin: .0035, turn: 2.2, tilt: 1.15, bump: .5, glow: 1 });
  const dawnB = planet(group(FAR - 296, 215), nightMap, R, V(0, -62, 0), { lights: 1.7, clouds: .7, air: 2.6, rise: 1.2, atm: '#78b2ff', spin: .0035, turn: 4.4, tilt: 1.15, bump: .5, glow: 1.15 });

  // ---------------------------------------------------------------- the name, written in stars
  const names = {}, nameU = { form: { value: calm ? 1 : 0 }, burst: { value: 0 }, time, px, unit: { value: 1 }, mouse: { value: V(99, 99, 0) } };
  for (const [lang, size, y0] of [['en', 6.1, 1.25], ['ar', 8, 2.3]]) {
    const L = LETTERS[lang], sc = 250, pad = 40, up = 1.05, w = Math.ceil(L.w * sc + pad * 2), h = Math.ceil(1.7 * sc);
    const list = pointsIn(k => { for (const g of L.g) { k.beginPath(); for (const c of g) { const v = c.slice(1).map((n, i) => i % 2 ? (up - n) * sc : n * sc + pad); if (c[0] === 'M') k.moveTo(...v); else if (c[0] === 'L') k.lineTo(...v); else if (c[0] === 'Q') k.quadraticCurveTo(...v); else if (c[0] === 'C') k.bezierCurveTo(...v); else k.closePath(); } k.fill(); } }, w, h, small ? 11000 : 21000);
    const p = [], r = [], e = []; for (const [x, y, ed] of list) { p.push(((x - pad) / sc - L.w / 2) * size, (up - y / sc) * size + y0, (rnd() - .5) * (ed ? .25 : .9)); r.push(rnd(), rnd(), rnd()); e.push(ed ? 1 : 0); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('r', new THREE.Float32BufferAttribute(r, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(e, 1));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: nameU,
      vertexShader: `attribute vec3 r;attribute float e;uniform float form,burst,time,px,unit;uniform vec3 mouse;varying vec3 k;
      void main(){vec3 p=position;float f=clamp(form*1.7-r.x*.7,0.,1.);f=1.-pow(1.-f,3.);float an=r.y*6.283,ph=r.z*2.-1.;vec3 o=vec3(cos(an)*sqrt(1.-ph*ph)*1.5,sin(an)*sqrt(1.-ph*ph),ph);
      p=mix(o*(16.+r.x*26.),p,f);p+=o*vec3(1.,1.,.7)*burst*(1.5+r.x*9.);p+=vec3(sin(time*.7+r.x*40.),cos(time*.6+r.y*40.),0.)*.018;
      vec2 q=p.xy-mouse.xy;float d=length(q);p.xy+=q/max(d,.01)*exp(-d*d*.7)*.85;p.z+=exp(-d*d*.7)*1.4*(r.z-.3);
      vec4 v=viewMatrix*modelMatrix*vec4(p,1.);gl_PointSize=clamp((.058+.05*r.z*r.z+.022*e)*unit/-v.z,1.15*px,6.*px);gl_Position=projectionMatrix*v;
      float tw=.78+.22*sin(time*(1.+r.y*2.)+r.x*60.);vec3 c=mix(vec3(.62,.8,1.),vec3(1.,.83,.62),clamp(r.y*.5+smoothstep(-8.,11.,position.x)*.6,0.,1.));k=c*tw*(.62+e*.62+pow(r.z,14.)*3.)*(1.-burst*.55)*smoothstep(0.,.25,form+.05);}`,
      fragmentShader: `varying vec3 k;void main(){${POINT}gl_FragColor=vec4(k*a,1.);}` }));
    m.frustumCulled = false; m.renderOrder = 4; scene.add(m); names[lang] = m;
  }
  names.ar.visible = false;

  // A figure made of stars: bright outline, dust inside, a few larger stars joined by lines.
  const figures = [];
  function figure(g, name, height, pos, colors, o = {}) {
    const [iw, ih, d, ox = 0, oy = 0] = ICONS[name], pad = 40, q = 380 / ih, w = Math.ceil(iw * q + pad * 2), h = Math.ceil(ih * q + pad * 2), u = height / (ih * q), big = height > 2, n = Math.round((big ? 1500 + height * 700 : 620) * (small ? .55 : 1));
    const list = pointsIn(k => { k.translate(pad, pad); k.scale(q, q); k.translate(ox, oy); k.fill(new Path2D(d));
      if (o.folds) { k.globalCompositeOperation = 'destination-out'; k.lineWidth = iw * .021; k.lineCap = 'round'; for (const m of [1, -1]) { k.save(); if (m < 0) { k.translate(iw, 0); k.scale(-1, 1); } k.scale(iw / 100, ih / 100); k.lineWidth = 2.1; for (const c of o.folds) k.stroke(new Path2D(c)); k.restore(); } } }, w, h, n), p = [], e = [], nodes = [], gap = height * (o.gap || .085);
    for (const [x, y, ed] of list) { const v = V((x - w / 2) * u * (o.flip ? -1 : 1), (h / 2 - y) * u, (rnd() - .5) * height * (ed ? .05 : .13)); p.push(v.x, v.y, v.z); e.push(ed ? 1 : 0, rnd()); if (big && ed && nodes.length < 90 && nodes.every(m => m.distanceTo(v) > gap)) nodes.push(v); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('e', new THREE.Float32BufferAttribute(e, 2));
    const un = { time, px, unit: nameU.unit, a: { value: new THREE.Color(colors[0]) }, b: { value: new THREE.Color(colors[1] || colors[0]) }, k: { value: 1 }, hh: { value: height }, dot: { value: o.dot || .05 } }, f = new THREE.Group(); f.position.copy(pos);
    f.add(new THREE.Points(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: un,
      vertexShader: 'attribute vec2 e;uniform float time,px,unit,k,hh,dot;uniform vec3 a,b;varying vec3 c;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(dot*(.8+e.x*.45)*unit/-v.z,px*1.1,px*7.);gl_Position=projectionMatrix*v;float y=position.y/hh+.5;float scan=smoothstep(.07,0.,abs(fract(time*.16)*1.5-.25-y));c=mix(a,b,y)*(.5+e.x*.75+scan*1.1)*(.78+.22*sin(time*2.+e.y*50.))*k;}',
      fragmentShader: `varying vec3 c;void main(){${POINT}gl_FragColor=vec4(c*a,1.);}` })));
    if (big) { const seg = []; nodes.forEach((m, i) => nodes.map((x, j) => [m.distanceTo(x), j]).filter(x => x[1] > i && x[0] < gap * 2.1).sort((x, y) => x[0] - y[0]).slice(0, 2).forEach(([, j]) => seg.push(m, nodes[j])));
      f.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), new THREE.LineBasicMaterial({ color: colors[1] || colors[0], transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false })), new THREE.Points(new THREE.BufferGeometry().setFromPoints(nodes), new THREE.PointsMaterial({ map: dot, color: new THREE.Color(colors[0]).multiplyScalar(1.9), size: o.node || .2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))); }
    g.add(f); f.k = un.k; if (o.turn !== 0) { const ph = rnd() * 6; tick.push(t => { f.rotation.y = calm ? 0 : Math.sin(t * .4 + ph) * .1; }); } return f;
  }

  const line = (pts, color, o = .5, loop = false) => new (loop ? THREE.LineLoop : THREE.Line)(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false }));
  const circle = (r, n = 160) => Array.from({ length: n }, (_, i) => V(Math.cos(i / n * 6.2832) * r, 0, Math.sin(i / n * 6.2832) * r));
  const tex = u => { const x = picture(u); x.anisotropy = 8; return x; };
  const key = new THREE.DirectionalLight('#fff1dd', 2.6); key.position.set(-.62, .5, .66); scene.add(key, new THREE.HemisphereLight('#8fa8ff', '#1a1440', .5));

  // ---------------------------------------------------------------- Raqeeb: the app, and a planet under watch
  { const g = group(Z(1)); planet(g, bake('ocean'), 10, V(13, -6.5, -26), { clouds: .7, atm: '#5aa2ff', turn: 1.2, bump: 1.3, air: .9 });
    const scr = new THREE.PlaneGeometry(2.36, 5.23), body = new RoundedBoxGeometry(2.6, 5.48, .26, 5, .13), metal = new THREE.MeshStandardMaterial({ color: '#59617f', metalness: .95, roughness: .28 }), glass = new THREE.MeshBasicMaterial({ color: '#05060c' });
    [['assets/raqeeb-home.webp', 1.75, .95, -1, .1], ['assets/raqeeb-sos.webp', 5.15, .95, -1.2, -.1]].forEach(([u, x, y, z, ry], i) => {
      const ph = new THREE.Group(); ph.position.set(x, y, z); ph.rotation.y = ry; ph.scale.setScalar(1.24); ph.add(new THREE.Mesh(body, metal)); const bz = new THREE.Mesh(new THREE.PlaneGeometry(2.48, 5.35), glass); bz.position.z = .1315; ph.add(bz);
      const s = new THREE.Mesh(scr, new THREE.MeshBasicMaterial({ map: tex(u), color: new THREE.Color(.9, .9, .91) })); s.position.z = .134; ph.add(s); g.add(ph);
      tick.push(t => { if (calm) return; ph.position.y = y + Math.sin(t * .6 + i * 1.4) * .06; ph.rotation.y = ry + Math.sin(t * .5 + i) * .03; }); });
    const floor = -3.35, gold = ['#ffc27a', '#ffe9c8'];
    [[-4.4, 5.5, 1.4, 'elderly'], [-1.65, 4.9, .9, 'elderly_woman']].forEach(([x, h, z, icon], i) => {
      const f = figure(g, icon, h, V(x, floor + h / 2 - .2, z), gold, { dot: .046, gap: .06, node: .16 }); tick.push(t => { if (!calm) f.position.y = floor + h / 2 - .2 + Math.abs(Math.sin(t * 1.1 + i)) * .07; });
      for (let j = 0; j < 3; j++) { const ring = line(circle(1, 90), i ? '#7cc8ff' : '#ffb070', .8, true); ring.position.set(x, floor, z); g.add(ring); tick.push(t => { const k = calm ? (j + 1) / 3.5 : (t * .24 + j / 3 + i * .17) % 1; ring.scale.setScalar(.4 + k * 2.2); ring.material.opacity = (1 - k) * .85; }); }
      const c = new THREE.CatmullRomCurve3([V(x, floor + h + .1, z), V(x + 1.4, floor + h + 1.5, z - .8), V(1.9, 4.1, -1.6)]); g.add(line(c.getPoints(50), '#ffd9a8', .4)); const s = new THREE.Mesh(new THREE.SphereGeometry(.065, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3, 2) })); g.add(s); tick.push(t => { c.getPoint(calm ? .5 : (t * .42 + i * .5) % 1, s.position); }); });
    figure(g, 'heart-pulse', 1.05, V(-3.4, 3.2, .6), ['#ff6f8f', '#ffb0b8'], { dot: .035 }); figure(g, 'bell', .95, V(-.9, 4.7, .2), ['#ffd08a'], { dot: .035 });
    const orb = new THREE.Group(); orb.position.set(13, -6.5, -26); orb.rotation.set(.35, 0, -.3); g.add(orb);
    [[13, .5, 0], [15.6, -.34, 2]].forEach(([r, sp, o]) => { orb.add(line(circle(r), '#7fb8ff', .32, true)); const s = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.6, 3.4) })); orb.add(s); tick.push(t => { const a = o + (calm ? 0 : t * sp * .5); s.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); }); }); }

  // ---------------------------------------------------------------- MIRAGE-MEM: a real world, and an imagined one that slowly turns real
  let ghost;
  { const g = group(Z(2)), map = bake('amethyst'); planet(g, map, 2.7, V(-4.4, 1.5, 0), { atm: '#b48cff', turn: .4, bump: 2.2 }); ghost = planet(g, map, 2.7, V(4.4, 1.5, 0), { atm: '#b48cff', turn: .4, bump: 2.2, ghost: true }); ghost.m.renderOrder = 2;
    const n = small ? 4500 : 9000, p = [], r = []; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y); p.push(Math.cos(a) * q, y, Math.sin(a) * q); r.push(rnd()); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('r', new THREE.Float32BufferAttribute(r, 1));
    ghost.pu = { time, k: { value: 0 }, unit: nameU.unit, px, map: { value: map } };
    const pts = new THREE.Points(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: ghost.pu,
      vertexShader: 'attribute float r;uniform float time,k,unit,px;varying vec3 c;void main(){vec3 n=position;float w=sin(n.y*7.+time*.9+r*2.)*sin(n.x*6.-time*.7);float d=1.+(1.-k)*(.05+.13*w+.5*pow(r,14.));vec4 v=modelViewMatrix*vec4(n*2.7*d,1.);vec3 N=normalize(normalMatrix*n);float rim=1.-abs(N.z);gl_PointSize=max(.07*unit/-v.z,px*1.1);gl_Position=projectionMatrix*v;c=mix(vec3(.5,.42,1.),vec3(1.,.6,.9),r)*(.3+rim*1.1)*(1.-k*.85)*smoothstep(-.75,.1,N.z);}',
      fragmentShader: `varying vec3 c;void main(){${POINT}gl_FragColor=vec4(c*a,1.);}` })); pts.position.set(4.4, 1.5, 0); pts.renderOrder = 3; g.add(pts); tick.push(t => { pts.rotation.y = calm ? 0 : t * .05; });
    figure(g, 'robot', 3.7, V(0, -2.6, 1.2), ['#a9b8ff', '#f0d8ff']); figure(g, 'circle-check', 1.25, V(-4.4, 5.2, 0), ['#7fe8c4'], { dot: .04 }); figure(g, 'circle-question', 1.25, V(4.4, 5.2, 0), ['#ff9fd0'], { dot: .04 });
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const c = new THREE.CatmullRomCurve3([V(sx * .9, -1.4 + i * .25, 1), V(sx * (2 + i * .25), -2.4 - i * .55, .5), V(sx * (4 + i * .35), -2 - i * .5, 0), V(sx * 4.4, -1.05, 0)]); g.add(line(c.getPoints(50), sx < 0 ? '#9ff0d4' : '#ffb3dc', .42 - i * .1)); const s = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshBasicMaterial({ color: sx < 0 ? new THREE.Color(1.6, 3.6, 2.8) : new THREE.Color(4, 2, 3.2) })); g.add(s); tick.push(t => { c.getPoint(calm ? .5 : 1 - (t * .22 + i * .33) % 1, s.position); }); } }

  // ---------------------------------------------------------------- WAFD: thousands of virtual visitors flow through a gate, and some get stuck
  { const g = group(Z(3)), ring = (r, w, c, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, w, 16, 180), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); g.add(m); return m; };
    ring(6.2, .045, '#ffb98a', 3.2); ring(6.75, .018, '#ff8fc0', 1.6); const frame = new THREE.Mesh(new THREE.TorusGeometry(6.48, .17, 20, 180), new THREE.MeshStandardMaterial({ color: '#4a4468', metalness: .95, roughness: .3 })); frame.position.z = -.12; g.add(frame);
    const marks = new THREE.Group(); for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832, l = i % 4 ? .22 : .5; marks.add(line([V(Math.cos(a) * 7.15, Math.sin(a) * 7.15, 0), V(Math.cos(a) * (7.15 + l), Math.sin(a) * (7.15 + l), 0)], '#ffc6dc', .6)); } g.add(marks); tick.push(t => { marks.rotation.z = calm ? 0 : t * .03; });
    const n = small ? 5000 : 10000, p = [], r = []; for (let i = 0; i < n; i++) { p.push(rnd(), rnd(), rnd()); r.push(rnd()); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('r', new THREE.Float32BufferAttribute(r, 1));
    const pts = new THREE.Points(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time, unit: nameU.unit, px },
      vertexShader: `attribute float r;uniform float time,unit,px;varying vec3 c;void main(){float bad=step(.91,r);float s=fract(position.x+time*(.028+position.y*.02)*(1.-bad));float z=mix(17.,-30.,s);float far=abs(z)/17.;
      float lane=floor(position.z*7.)/7.*6.283+position.y*.5;float a=lane+z*.11+time*.03;float rad=mix(1.2+4.2*sqrt(fract(position.y*13.7)),3.+7.*fract(position.y*13.7),smoothstep(.0,1.2,far));
      vec3 p=vec3(cos(a)*rad,sin(a)*rad,z);vec3 q=vec3(cos(lane*1.7+r*90.)*(6.6+fract(r*77.)*1.6),sin(lane*1.7+r*90.)*(6.6+fract(r*77.)*1.6),.8+fract(r*331.)*2.6)+vec3(sin(time*3.+r*300.),cos(time*2.6+r*200.),0.)*.07;p=mix(p,q,bad);
      vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp((.06+.05*position.z)*unit/-v.z,px*1.2,6.*px);gl_Position=projectionMatrix*v;vec3 ok=mix(vec3(.55,.78,1.),vec3(1.,.82,.6),smoothstep(4.,-3.,z));c=mix(ok*.9,vec3(1.9,.22,.4),bad)*smoothstep(0.,.07,s+bad)*smoothstep(1.,.75,s*(1.-bad))*smoothstep(.6,3.,-v.z);}`,
      fragmentShader: `varying vec3 c;void main(){${POINT}gl_FragColor=vec4(c*a,1.);}` })); pts.frustumCulled = false; g.add(pts);
    const blue = ['#8fc8ff', '#e6f3ff'], red = ['#ff4d73', '#ffa3b0'];
    [['person-walking-luggage', -1.4, 0, 0], ['person-walking', 1.5, .34, 0], ['person-dress', .1, .67, 0], ['wheelchair-move', -4.5, 0, 1], ['person-walking-with-cane', 4.5, 0, 1]].forEach(([n, x, o, stuck]) => { const h = 3, f = figure(g, n, h, V(x, -3.5, stuck ? 4.2 : 2.4), stuck ? red : blue, { turn: 0 });
      tick.push(t => { if (stuck) { f.rotation.y = calm ? 0 : Math.sin(t * .8 + x) * .12; f.position.x = x + (calm ? 0 : Math.sin(t * .9 + x) * .06); return; } const k = calm ? .25 + o * .6 : (t * .05 + o) % 1; f.position.z = 5 - k * 21; f.position.y = -3.3 + Math.max(0, k - .25) * 3.4 + (calm ? 0 : Math.abs(Math.sin(t * 3 + o * 9)) * .07); f.k.value = clamp(k * 7) * clamp((1 - k) * 4); }); });
    for (const x of [-4.5, 4.5]) { const ring = line(circle(1.35, 80), '#ff5f80', .7, true); ring.position.set(x, -5.05, 4.2); g.add(ring); }
    planet(g, bake('rose'), 5, V(17, 8, -56), { atm: '#ff9fb4', turn: 1, air: .6 }); }

  // ---------------------------------------------------------------- Tibyan: the name as a constellation, with a planet and its small moon
  { const g = group(Z(4)); planet(g, bake('rose'), 3.4, V(8.4, -8.4, -14), { atm: '#ffb08a', turn: 2, bump: 1.6 }); const moon = planet(g, bake('moon'), 1.15, V(0, 0, 0), { atm: '#cfd6ff', glow: .25, bump: 2.6 }); moon.shell.visible = false;
    tick.push(t => { const a = calm ? 2.5 : 2.5 + t * .09; moon.m.position.set(8.4 + Math.cos(a) * 6, -6.6 + Math.sin(a) * 1, -12 + Math.sin(a) * 5); });
    figure(g, 'brain', 5.2, V(.6, 1.75, -.6), ['#7fb8ff', '#ffb9e4'], { gap: .075, node: .2, folds: ['M47 22C38 20 36 30 28 27S20 34 14 33', 'M47 38C40 36 38 46 30 43S18 42 11 49', 'M47 54C41 52 37 60 30 57S17 58 10 63', 'M47 71C40 69 38 78 31 74S22 75 17 79', 'M31 8C32 14 25 16 26 20', 'M38 92C39 86 33 85 34 80'] });
    figure(g, 'child-reaching', 3.5, V(-2.7, -3.3, 1.8), ['#ffb45e', '#fff0cf']); figure(g, 'child-dress', 3.1, V(.5, -3.5, 2.2), ['#ff86b8', '#ffe0ee']);
    [['puzzle-piece', '#ffd06b'], ['star', '#fff0b0'], ['pencil', '#7fe0c4'], ['futbol', '#ffffff'], ['music', '#c59bff'], ['shapes', '#ff9a7a'], ['bell', '#8fd0ff']].forEach(([n, c], i) => { const f = figure(g, n, 1, V(0, 0, 0), [c], { dot: .038, turn: 0 }), sp = .2 + (i % 3) * .09, a0 = i / 7 * 6.2832;
      tick.push(t => { const a = a0 + (calm ? 0 : t * sp * (i % 2 ? -1 : 1) * .6 + Math.sin(t * .9 + i * 2) * .35), R = 4.4 + (i % 3) * .5; f.position.set(.6 + Math.cos(a) * R, 1.75 + Math.sin(a) * R * .68, .6 + Math.sin(a * 2 + i) * 1.4); f.rotation.set(0, calm ? 0 : Math.sin(t + i) * .7, calm ? 0 : Math.sin(t * 1.3 + i) * .3); }); }); }

  // ---------------------------------------------------------------- the factory: a ringed world whose ring is made of plastic granules
  { const g = group(Z(5)), tilt = new THREE.Group(); tilt.rotation.set(.3, 0, -.24); tilt.position.set(1.2, .9, 0); g.add(tilt); planet(g, bake('giant'), 4.5, V(1.2, .9, 0), { atm: '#ffbe8a', turn: 0, bump: .35, spin: .03, tilt: .3, roll: -.24 });
    const n = small ? 1500 : 3400, m = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.5, .5, 3, 10), new THREE.MeshPhysicalMaterial({ roughness: .25, clearcoat: 1, clearcoatRoughness: .15 }), n), o = new THREE.Object3D(), cols = ['#ffcf8a', '#ff8f7a', '#7cc8ff', '#f4f0ff', '#9a86ff', '#7fe0c4'].map(c => new THREE.Color(c));
    for (let i = 0; i < n; i++) { let r = 7 + Math.pow(rnd(), .8) * 5.6; if (r > 9.5 && r < 10.05) r += .7; const a = rnd() * 6.2832; o.position.set(Math.cos(a) * r, (rnd() - .5) * .28, Math.sin(a) * r); o.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); o.scale.setScalar(.05 + Math.pow(rnd(), 3) * .13); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, cols[Math.floor(rnd() * 6)]); } m.frustumCulled = false; tilt.add(m);
    const d = small ? 5000 : 12000, p = [], c = []; for (let i = 0; i < d; i++) { let r = 6.6 + rnd() * 6.4; if (r > 9.5 && r < 10.1) r -= .8; const a = rnd() * 6.2832, b = .25 + rnd() * .35; p.push(Math.cos(a) * r, (rnd() - .5) * .07, Math.sin(a) * r); c.push(b, b * .8, b * .62); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const dust = new THREE.Points(geo, new THREE.PointsMaterial({ map: dot, size: .075, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); tilt.add(dust);
    tick.push(t => { m.rotation.y = calm ? 0 : t * .035; dust.rotation.y = calm ? 0 : t * .028; });
    figure(g, 'factory', 4, V(1.4, -3.7, 8), ['#8fd0ff', '#ffffff'], { gap: .07, node: .16 });
    const lathe = p => new THREE.LatheGeometry(p.map(v => new THREE.Vector2(...v)), 28), shiny = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .22, clearcoat: 1, clearcoatRoughness: .12, side: THREE.DoubleSide });
    const bottle = lathe([[0, 0], [.42, 0], [.46, .08], [.46, 1.15], [.4, 1.32], [.17, 1.6], [.17, 1.86], [0, 1.86]]), cup = lathe([[0, 0], [.36, 0], [.5, 1.05], [.55, 1.08], [.5, 1.1], [.45, 1.04], [.33, .08], [0, .08]]), crate = new RoundedBoxGeometry(1.2, .75, .9, 3, .09), cap = lathe([[0, 0], [.3, 0], [.3, .3], [.26, .34], [0, .34]]);
    [[bottle, '#7cc8ff'], [crate, '#ff8f7a'], [cup, '#ffcf8a'], [bottle, '#ffb0cf'], [cap, '#7fe0c4'], [crate, '#9a86ff'], [bottle, '#7fe0c4'], [cup, '#f4f0ff'], [crate, '#ffcf8a'], [bottle, '#ffcf8a']].forEach(([geo, c], i) => { const b = new THREE.Mesh(geo, shiny(c)), a0 = i / 10 * 6.2832, R = 7.6 + (i % 3) * 1.7; b.scale.setScalar(.85); tilt.add(b); tick.push(t => { const a = a0 - (calm ? 0 : t * .05); b.position.set(Math.cos(a) * R, .35, Math.sin(a) * R); b.rotation.set(i + (calm ? 0 : t * .3), i * 2 + (calm ? 0 : t * .22), .4); }); });
    const mn = planet(g, bake('moon'), .85, V(-9, 4.6, -7), { glow: .2, bump: 2.4 }); mn.shell.visible = false; }

  // ---------------------------------------------------------------- a galaxy behind the rest of the page
  { const g = group(FAR - 158, 170, -9); g.rotation.set(.5, 0, .22); const n = small ? 14000 : 30000, p = [], c = [], inC = new THREE.Color('#ffd9a8'), mid = new THREE.Color('#c98cff'), out = new THREE.Color('#5f8dff'), q = new THREE.Color();
    for (let i = 0; i < n; i++) { const r = Math.pow(rnd(), 1.7) * 74 + .4, a = (i % 4) * 1.5708 + r * .062 + (rnd() - .5) * (1.3 - r * .008) * (rnd() < .3 ? 2 : .7), th = (rnd() - .5) * (9 * Math.exp(-r * .09) + 1.4); p.push(Math.cos(a) * r, th, Math.sin(a) * r); r < 26 ? q.lerpColors(inC, mid, r / 26) : q.lerpColors(mid, out, clamp((r - 26) / 40)); const b = .5 + rnd() * .75 + Math.pow(rnd(), 24) * 3; c.push(q.r * b, q.g * b, q.b * b); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const s = new THREE.Points(geo, new THREE.PointsMaterial({ map: dot, size: .52, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(s); tick.push(t => { s.rotation.y = calm ? 0 : t * .012; });
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, color: new THREE.Color(.5, .34, .25), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); h.scale.set(58, 34, 1); g.add(h); }

  // ---------------------------------------------------------------- flight
  const order = Object.keys(STOPS), legs = {}; order.forEach(k => { STOPS[k].c = new THREE.Color(STOPS[k].tint); });
  const from = k => k === 'sky' ? STOPS.sky.pos.clone().add(V(0, 0, -44)) : STOPS[k].pos;
  order.forEach((k, i) => { const a = STOPS[k], b = STOPS[order[i + 1]]; if (b) legs[k] = { p: new THREE.CatmullRomCurve3([from(k), ...a.via.map(v => v[0]), b.pos], false, 'centripetal'), l: new THREE.CatmullRomCurve3([a.look, ...a.via.map(v => v[1]), b.look], false, 'centripetal') }; });
  let marks = [], W = 1, H = 1, rtl = false, cur = null; const P = V(0, 0, 0), Lk = V(0, 0, 0), dir = V(0, 0, 0), last = V(0, 0, 0), vel = V(0, 0, 0), sunA = V(0, 0, -1), sunB = V(0, 0, -1), pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  function at(y) { for (let i = 0; i < marks.length; i++) { const m = marks[i], n = marks[i + 1]; if (y <= m.out || !n) return { a: m, b: null, k: 0, hold: clamp((y - m.in) / Math.max(1, m.out - m.in)) }; if (y < n.in) return { a: m, b: n, k: (y - m.out) / (n.in - m.out), hold: 1 }; } }
  const portrait = () => W / H < .9, swing = k => STOPS[k].side ? .05 : 0;
  const grow = k => k === 'hero' ? Math.max(0, 12.6 / (Math.tan((portrait() ? 50 : 38) * Math.PI / 360) * W / H) / 30 - 1) : STOPS[k].side ? clamp((1.25 - W / H) / .75) * .42 : 0;

  // The sun sits exactly on the planet's edge, for any screen shape.
  function aimSun() {
    const limb = (p, cy, cz) => { const d = Math.hypot(p.y - cy, p.z - cz); return Math.asin(R / d) - Math.asin((p.y - cy) / d); }, a = STOPS.hero, b = STOPS.end; dir.subVectors(a.pos, a.look).multiplyScalar(1 + grow('hero')).add(a.look);
    const ea = limb(dir, -62, -30) + .004, eb = limb(b.pos, -62, FAR - 296) + .085, az = (portrait() ? .1 : .23) * (rtl ? -1 : 1); sunA.set(Math.sin(az), Math.tan(ea), -Math.cos(az)).normalize(); sunB.set(-Math.sin(az) * 1.2, Math.tan(eb), -Math.cos(az)).normalize(); dawnA.u.sun.value.copy(sunA); dawnB.u.sun.value.copy(sunB);
  }
  function place(y, dt) {
    const s = at(y); if (!s) return; const A = STOPS[s.a.key], i = order.indexOf(s.a.key); let side = A.side, orbit = calm ? 0 : (s.hold * 2 - 1) * swing(s.a.key), back = 1 + grow(s.a.key), warp = 0; skyU.tint.value.copy(A.c);
    if (s.b) { const B = STOPS[s.b.key], k = calm ? Math.round(s.k) : s.k, e = glide(k); legs[s.a.key].p.getPoint(e, P); legs[s.a.key].l.getPoint(e, Lk); side = lerp(A.side, B.side, e); skyU.tint.value.lerp(B.c, e); warp = Math.sin(k * Math.PI);
      orbit = calm ? 0 : k < .5 ? swing(s.a.key) * (1 - ease(clamp(k / .3))) : -swing(s.b.key) * ease(clamp((k - .62) / .38)); back = 1 + (k < .5 ? grow(s.a.key) * (1 - ease(clamp(k / .42))) : grow(s.b.key) * ease(clamp((k - .58) / .42))); }
    else { P.copy(A.pos); Lk.copy(A.look); if (s.a.key === 'sky') P.z -= s.hold * 44; }
    dir.subVectors(P, Lk).multiplyScalar(back).applyAxisAngle(V(0, 1, 0), orbit); P.addVectors(Lk, dir);
    pointer.sx += (pointer.x - pointer.sx) * .05; pointer.sy += (pointer.y - pointer.sy) * .05; if (!calm) { P.x += pointer.sx * .3 * (1 - warp); P.y -= pointer.sy * .18 * (1 - warp); }
    camera.position.copy(P); camera.lookAt(Lk); camera.fov = (portrait() ? 50 : 38); camera.setViewOffset(W, H, portrait() ? 0 : side * .2 * (rtl ? W : -W), portrait() ? side * .2 * H : 0, W, H);
    if (cur0) { vel.lerp(dir.subVectors(P, last).divideScalar(Math.max(dt, .008)), .25); } last.copy(P); cur0 = true; const sp = Math.min(vel.length(), 260); dustU.cam.value.copy(P); dustU.vel.value.copy(vel).setLength(calm ? .05 : .05 + sp * .008); dustU.k.value = .34;
    nameU.burst.value = calm && (i > 0 || s.b) ? 1 : 0; const show = i === 0 && (!s.b || s.k < .55); names.en.visible = show && !rtl; names.ar.visible = show && rtl;
    const mk = s.a.key === 'mirage' ? (s.b ? 1 : s.hold) : i > 2 ? 1 : 0; ghost.u.alpha.value = ease(clamp(mk * 1.35 - .2)); ghost.u.glow.value = ghost.u.alpha.value; ghost.pu.k.value = ghost.u.alpha.value;
    for (const o of groups) { const big = o.near === 215, d = P.z - o.z, f = clamp((o.near - d) / (big ? 120 : 38)); o.g.visible = f > 0 && d > -110; if (big) { o.g.position.y = (ease(f) - 1) * 70; dawnB.shell.material.uniforms.c.value.y = -62 + o.g.position.y; } else if (o.near !== 260) o.g.scale.setScalar(Math.max(.001, ease(f))); }
    const end = P.z < FAR - 100, w = end ? ease(clamp((FAR - 110 - P.z) / 70)) : 1 - ease(clamp((-10 - P.z) / 60)), q = end ? sunB : sunA, rise = calm ? 1 : end ? 1 : nameU.form.value; for (const o of [core, halo, flare]) { o.position.copy(P).addScaledVector(q, 700); o.position.y -= (1 - ease(rise)) * 45; o.visible = w > .01; o.material.opacity = w * (o === core ? 1 : .35 + .65 * rise); }
    sky.position.copy(P); skyU.k.value = 1;
  }
  let cur0 = false;

  function resize() { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); composer.setPixelRatio(ratio); composer.setSize(W, H); bloom.setSize(W * ratio * .5, H * ratio * .5); camera.aspect = W / H; camera.updateProjectionMatrix(); px.value = ratio; nameU.unit.value = H * ratio / (2 * Math.tan((portrait() ? 50 : 38) * Math.PI / 360)); aimSun(); }
  addEventListener('resize', resize); resize();
  if (!calm && matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { pointer.x = e.clientX / innerWidth * 2 - 1; pointer.y = e.clientY / innerHeight * 2 - 1; const r = V(pointer.x, -pointer.y, .5).unproject(camera).sub(camera.position); if (r.z < 0) nameU.mouse.value.copy(camera.position).addScaledVector(r, -camera.position.z / r.z); }, { passive: true });

  // Each scene only moves while it can be seen.
  const animate = (t, all) => { for (const f of tick) if (all || !f.g || f.g.visible) f(t); };
  // Prepare every material in the background, then draw everything once, so nothing stutters later.
  const everything = f => { const was = []; scene.traverse(o => { was.push([o, o.frustumCulled, o.visible]); o.frustumCulled = false; o.visible = true; }); const out = f(); was.forEach(([o, c, v]) => { o.frustumCulled = c; o.visible = v; }); return out; };
  const prepare = async () => {
    animate(0, true); camera.position.set(0, 4, 30); renderer.setRenderTarget(composer.renderTarget1); const done = everything(() => renderer.compileAsync(scene, camera)); renderer.setRenderTarget(null);
    await Promise.all([done, Promise.race([Promise.all(waiting.slice(0, 4)), new Promise(ok => setTimeout(ok, 4000))])]); upload(99); everything(() => composer.render());
  };
  const upload = n => { while (n-- > 0 && arrived.length) { const t = arrived.shift(); t.needsUpdate = true; renderer.initTexture(t); } };

  let slow = 0, frames = 0, prev = performance.now();
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden) { prev = now; return; } const dt = Math.min(.1, Math.max(0, (now - prev) / 1000)); prev = now; if (!calm) { time.value += dt; if (ready && nameU.form.value < 1) nameU.form.value = Math.min(1, nameU.form.value + dt / 2.6); }
    const goal = scrollY; if (cur === null || calm) { cur = goal; cur0 = false; vel.set(0, 0, 0); } cur += (goal - cur) * (1 - Math.exp(-dt * 5)); if (Math.abs(goal - cur) < .2) cur = goal;
    upload(1); place(cur, dt); animate(time.value); composer.render();
    frames++; slow += dt > .024 ? 1 : -.5; slow = Math.max(0, slow); if (frames > 60 && slow > 50 && ratio > sharp) { ratio = Math.max(sharp, ratio - .25); slow = 0; resize(); }
  }
  const started = prepare().catch(() => {}).then(() => { ready = true; prev = performance.now(); canvas.classList.add('on'); requestAnimationFrame(frame); });

  return { started, setMarks(m) { marks = m; }, setLang(l) { rtl = l === 'ar'; aimSun(); }, jump() { cur = null; nameU.form.value = 1; }, info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, ratio }) };
}
