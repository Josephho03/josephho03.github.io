/* One set of points, five shapes: fingerprint, portrait, globe, piano strings, paper plane.
   Each section with data-shape owns a .stage box; the points move to whichever box is on screen.
   The hero holds two shapes: the fingerprint, and the portrait that a scan reveals. */
const Points = (() => {
  const canvas = document.getElementById('gl');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const api = {
    ok: false, calm, notes: new Float32Array(17), hooks: [], mix: 0,
    push: { x: -9999, y: -9999, r: 0 }, scan: { y: 0, k: 0 }, reveal: 0, revealTo: 0,
    globe: { lon: 108, lat: 9, toLon: 108, toLat: 9, z: 0, toZoom: 1 }, zoom: 1, lens: { x: 0, y: 0, r: 0 },
    intro: calm ? 1 : 0,
  };
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) { document.documentElement.classList.add('nogl'); return api; }

  /* ---- shapes: x, y, z, tone. tone < 0 is the dark colour, > 0 the light one, 2 is the accent ---- */
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const small = innerWidth < 760;
  const cols = small ? 138 : 212;
  const rnd = Math.random;

  const portrait = (() => {
    const src = bytes(PORTRAIT.d), W = PORTRAIT.w, H = PORTRAIT.h, step = 1.5 / cols, out = [];
    let row = 0;
    for (let y = 1; y > -1; y -= step * 0.866, row++)
      for (let x = -0.75 + (row % 2) * step / 2; x < 0.75; x += step) {
        const v = src[Math.min(H - 1, (1 - y) / 2 * H | 0) * W + Math.min(W - 1, (x + 0.75) / 1.5 * W | 0)];
        if (!v) continue;
        const l = (v - 1) / 254, cut = 0.3;
        const tone = l > cut ? 0.2 + 0.8 * Math.sqrt((l - cut) / (1 - cut)) : -(0.3 + 0.7 * Math.sqrt((cut - l) / cut));
        /* shoulders and hem break up into loose points instead of ending in a straight cut */
        const e = Math.max((Math.abs(x) - 0.5) / 0.25, (-y - 0.8) / 0.2), q = Math.max(0, Math.min(1, e));
        if (rnd() < q * q * 0.97) continue;
        out.push([x + Math.sign(x) * q * q * rnd() * 0.12, y + (rnd() - 0.5) * q * 0.06, 0, tone * (1 - q * 0.45)]);
      }
    return out;
  })();
  const N = portrait.length;

  const print = (() => {
    const out = [];
    const wob = (x, y) => Math.sin(x * 5.1 + y * 2.3) * 0.5 + Math.sin(y * 7.7 - x * 3.1) * 0.3 + Math.sin(x * 13 + y * 11) * 0.12;
    while (out.length < N) {
      const x = (rnd() * 2 - 1) * 0.74, y = rnd() * 2 - 1;
      if ((x / 0.72) ** 2 + (y / 0.99) ** 2 > 1 - 0.05 * wob(x * 3, y * 3)) continue;
      const dx = x, dy = y - 0.14;
      const r = Math.sqrt(dx * dx * 1.9 + dy * dy * (dy > 0 ? 1 : 0.55));
      const whorl = r * 13 + Math.atan2(dy, dx) / 6.2832 + wob(x, y) * 0.42;
      const arch = (-y + x * x * 0.55) * 13 + wob(x, y) * 0.42 + 0.3;
      let s = Math.min(1, Math.max(0, (-y - 0.42) / 0.3)); s = s * s * (3 - 2 * s);
      const c = Math.cos(6.2832 * (whorl * (1 - s) + arch * s));
      if (c < 0.05) continue;
      if (Math.sin(x * 31 + y * 17) * Math.sin(y * 29 - x * 23) > 0.82) continue;
      out.push([x, y, 0, 0.45 + 0.55 * c]);
    }
    return out;
  })();

  const D = Math.PI / 180;
  const ball = (lon, lat, r = 1) => [Math.cos(lat * D) * Math.sin(lon * D) * r, Math.sin(lat * D) * r, Math.cos(lat * D) * Math.cos(lon * D) * r];
  const globe = (() => {
    const src = bytes(LAND.d), W = LAND.w, H = LAND.h, out = [];
    const land = (lon, lat) => { const i = Math.min(H - 1, (90 - lat) / 180 * H | 0) * W + ((lon + 180) / 360 * W | 0) % W; return src[i >> 3] >> (7 - (i & 7)) & 1; };
    const places = [[103.74, 1.49], [101.69, 3.14], [-71.3, 42.2]];
    places.forEach(([a, b]) => { for (let i = 0; i < 46; i++) { const q = Math.sqrt(i / 46) * 1.1, w = i * 2.4; out.push([...ball(a + q * Math.cos(w) / Math.cos(b * D), b + q * Math.sin(w), 1.012), 2.99]); } });
    const A = ball(...places[0]), B = ball(...places[2]), om = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]);
    for (let i = 0; i < 620; i++) {
      const t = i / 619, a = Math.sin((1 - t) * om) / Math.sin(om), b = Math.sin(t * om) / Math.sin(om), h = 1 + Math.sin(t * Math.PI) * 0.09;
      out.push([(A[0] * a + B[0] * b) * h, (A[1] * a + B[1] * b) * h, (A[2] * a + B[2] * b) * h, 2 + t * 0.95]);
    }
    const grid = Math.round(N * 0.16);
    for (let i = 0; i < grid; i++) {
      const p = i % 2 ? ball(rnd() * 360 - 180, Math.round(rnd() * 10 - 5) * 15) : ball(Math.round(rnd() * 24) * 15, Math.asin(rnd() * 2 - 1) / D);
      out.push([...p, 0.3]);
    }
    const M = Math.ceil((N - out.length) / 0.27);
    const hits = [];
    for (let i = 0; i < M; i++) {
      const lat = Math.asin(1 - 2 * (i + 0.5) / M) / D, lon = (i * 222.4922) % 360 - 180;
      if (land(lon, lat)) hits.push([lon, lat]);
    }
    while (out.length < N) {
      if (!hits.length) { out.push([...ball(0, -85), 0.5]); continue; }
      const i = rnd() * hits.length | 0, [a, b] = hits[i]; hits[i] = hits.at(-1); hits.pop();
      out.push([...ball(a, b), 0.85]);
    }
    return out;
  })();

  const strings = Array.from({ length: N }, (_, i) => {
    const s = i % 17;
    return [-1.02 + rnd() * (2.04 - s * 0.05), 0.86 - s * 0.084, s, 1 - s * 0.02];
  });

  /* a paper plane: two wings, the fold between them, and a looping trail whose lights run towards it */
  const nose = [2.3, 0.86], tri = (a, b, c) => { let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } return [0, 1].map(i => a[i] + (b[i] - a[i]) * u + (c[i] - a[i]) * v); };
  const faces = [[[0.5, 0.18], [1.16, -0.1], 1, 0.46], [[1.34, -0.2], [1.74, -0.82], 0.94, 0.34], [[1.16, -0.1], [1.2, -0.74], -1, 0.12], [[1.2, -0.74], [1.43, -0.34], -0.8, 0.08]];
  const plane = Array.from({ length: N }, (_, i) => {
    if (i % 9 === 0) { const u = Math.floor(rnd() * 46) / 46, w = Math.PI * 2 * Math.min(1, Math.max(0, (u - 0.3) / 0.42)), q = rnd() * 6.28, d = Math.sqrt(rnd()) * 0.017; return [-2.34 + 3.1 * u + 0.4 * Math.sin(w) + Math.cos(q) * d, -0.72 + 0.62 * u * u + 0.36 * (1 - Math.cos(w)) + Math.sin(q) * d, 0, 2 + 0.95 * u]; }
    let k = rnd(), f = faces[3]; for (const g of faces) { if (k < g[3]) { f = g; break; } k -= g[3]; }
    return [...tri(nose, f[0], f[1]), 0, f[2]];
  });

  /* keep high points high, so the shapes flow into each other instead of exploding */
  const pack = list => {
    const a = list.map(p => [p[1] + rnd() * 0.3, p]).sort((m, n) => m[0] - n[0]), f = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) f.set(a[i][1], i * 4);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW); return b;
  };
  const shapes = {
    portrait: { id: 0, buf: pack(portrait), hw: 0.75, dot: 1.5 / cols * 1.1 },
    print: { id: 1, buf: pack(print), hw: 0.74, dot: 0.0098 * Math.sqrt(36000 / N) },
    globe: { id: 2, buf: pack(globe), hw: 1.1, hh: 1.1, dot: 0.0125 * Math.sqrt(36000 / N) },
    strings: { id: 3, buf: pack(strings), full: true, px: small ? 2 : 2.6 },
    plane: { id: 4, buf: pack(plane), hw: 2.4, hh: 1, dot: 0.0155 * Math.sqrt(14000 / N) },
  };
  const rb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, rb);
  const M = Math.max(N, 24000); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: M * 2 }, rnd), gl.STATIC_DRAW);

  /* closer maps for the zoom: south-east Asia, then the peninsula, then the strait between Johor Bahru and Singapore.
     Each map is split in two, so the part that a closer map covers can give way to it. */
  const near = NEAR.map((m, k) => {
    const src = bytes(m.d), on = (i, j) => i >= 0 && j >= 0 && i < m.w && j < m.h && src[j * m.w + i >> 3] >> (7 - (j * m.w + i & 7)) & 1, next = NEAR[k + 1], inner = [], outer = [];
    for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) {
      if (!on(i, j)) continue;
      const lon = m.x + (i + (j % 2) * 0.5) * m.s, lat = m.y + j * m.s * 0.866, coast = !on(i - 1, j) || !on(i + 1, j) || !on(i, j - 1) || !on(i, j + 1);
      const edge = i < 2 || j < 2 || i > m.w - 3 || j > m.h - 3;
      (next && lon > next.x && lon < next.x + next.w * next.s && lat > next.y && lat < next.y + next.h * next.s * 0.866 ? inner : outer).push(...ball(lon, lat), coast && !edge ? 1 : -0.8);
    }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from([...inner, ...outer].slice(0, M * 4)), gl.STATIC_DRAW);
    return { buf, inner: inner.length / 4, outer: Math.min(M, (inner.length + outer.length) / 4) - inner.length / 4, step: m.s * Math.PI / 180 };
  });

  const VS = `#version 300 es
  precision highp float;
  in vec4 a; in vec4 b; in vec2 r;
  uniform int uIa,uIb; uniform vec4 uRa,uRb; uniform vec2 uRes,uGlobe,uScan,uEdge[4]; uniform vec3 uPush,uLens; uniform float uFade;
  uniform float uMix,uTime,uDpr,uSa,uSb,uIntro,uN[17]; uniform vec3 uCa[3],uCb[3];
  out vec4 vC; out float vS;
  vec4 put(int id,vec4 p,vec4 R,out float vis){
    vis=1.; vec3 q=p.xyz;
    if(id==2){
      float c=cos(uGlobe.x),s=sin(uGlobe.x); q=vec3(c*q.x-s*q.z,q.y,s*q.x+c*q.z);
      c=cos(uGlobe.y);s=sin(uGlobe.y); q=vec3(q.x,c*q.y-s*q.z,s*q.y+c*q.z);
      vis=smoothstep(-.12,.3,q.z); vis=mix(.1,1.,vis);
      if(q.z<0.&&length(q.xy)>1.) vis=.6;
    }
    if(id==3){
      int k=int(p.z+.5); float u=(p.x+1.02)/(2.04-p.z*.05);
      q.y+=uN[k]*.1*sin(3.1416*u*(1.+float(k%3)))*sin(uTime*(26.+float(k)*1.7));
      q.y+=uN[k]*.05*(r.x-.5);
    }
    return vec4(R.x+q.x*R.z,R.y-q.y*R.w,q.z,1.);
  }
  float pulse(float t){ float u=(t-2.)/.95; return u>1.?.7:exp(-fract(uTime*.24-u)*7.); }
  vec4 col(float t,float vis,vec3 c[3]){ return t>1.5?vec4(c[2],vis*(.3+.7*pulse(t))):vec4(t>0.?c[1]:c[0],vis); }
  float siz(float t,float s){ return t>1.5?s*(1.05+pulse(t)*.9):s*abs(t); }
  void main(){
    float va,vb; vec4 A=put(uIa,a,uRa,va),B=put(uIb,b,uRb,vb);
    float m=smoothstep(r.x*.45,.55+r.x*.45,uMix), mid=sin(3.14159*m);
    vec2 p=mix(A.xy,B.xy,m);
    float an=r.y*6.2832+p.y*.006+uTime*.25;
    p+=vec2(cos(an),sin(an*1.3))*mid*(30.+150.*r.x);
    float it=clamp(uIntro*1.7-r.x*.7,0.,1.); it=1.-pow(1.-it,4.);
    vec2 far=vec2(r.x,r.y)*uRes*1.3-uRes*.15;
    p=mix(far,p,it);
    float g=0.; if(uPush.z>1.){ float l=length(p-uPush.xy)/uPush.z; g=exp(-l*l*1.6)*it; }
    p+=vec2(sin(uTime*.9+r.x*50.),cos(uTime*.8+r.y*50.))*(uIb>2?.45*(1.-m):uIa>2?.45*m:.45);
    float sc=uScan.y*exp(-abs(p.y-uScan.x)/15.); p.x+=sin(p.y*.5+uTime*40.)*sc*3.5;
    gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.);
    float s=mix(siz(a.w,uSa),siz(b.w,uSb),m);
    s=mix(min(s,2.6),s,it);
    vC=mix(col(a.w,va,uCa),col(b.w,vb,uCb),m); vC.rgb=mix(vC.rgb,vec3(1.),sc); s*=1.+sc*.8; vC.rgb=mix(vC.rgb,vec3(.45,1.,.84),g); s*=1.+g*.5;
    /* every section shares one dark page, so the points fade out where their section ends */
    float e=0.; for(int i=0;i<4;i++) e=max(e,smoothstep(uEdge[i].x,uEdge[i].x+110.,p.y)*(1.-smoothstep(uEdge[i].y-110.,uEdge[i].y,p.y)));
    vC.a*=e*uFade*(1.-smoothstep(uLens.z-10.,uLens.z,distance(p,uLens.xy)));
    vS=max(s*uDpr,1.); gl_PointSize=vS+1.;
  }`;
  const FS = `#version 300 es
  precision mediump float; in vec4 vC; in float vS; out vec4 o;
  void main(){ float d=length(gl_PointCoord-.5)*(vS+1.); float a=clamp(vS*.5+.5-d,0.,1.); if(a<.01) discard; o=vec4(vC.rgb,vC.a*a); }`;
  const prog = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh));
    gl.attachShader(prog, sh);
  }
  ['a', 'b', 'r'].forEach((n, i) => gl.bindAttribLocation(prog, i, n));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { document.documentElement.classList.add('nogl'); return api; }
  gl.useProgram(prog);
  const U = {}; for (const n of ['uIa', 'uIb', 'uRa', 'uRb', 'uRes', 'uGlobe', 'uPush', 'uLens', 'uFade', 'uScan', 'uEdge', 'uMix', 'uTime', 'uDpr', 'uSa', 'uSb', 'uIntro', 'uN', 'uCa', 'uCb']) U[n] = gl.getUniformLocation(prog, n);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);

  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const BG = hex('#080b0d');
  /* dark tone, light tone, accent */
  const paint = (...c) => Float32Array.from(c.flatMap(hex));
  shapes.print.c = paint('#4a3512', '#ffb02e', '#ffffff'); shapes.portrait.c = paint('#2d210f', '#ffd08a', '#ffffff');
  shapes.globe.c = paint('#22423f', '#56c4b0', '#ffb02e'); shapes.strings.c = paint('#4a3512', '#ffc56a', '#ffffff'); shapes.plane.c = paint('#8a5a16', '#ffb02e', '#58e6c0'); const closer = paint('#2c6f63', '#8ff5df', '#ffb02e');
  const scenes = [...document.querySelectorAll('[data-shape]')].map(sec => ({ sec, stage: sec.querySelector('.stage'), shape: shapes[sec.dataset.shape] }));

  let W = 0, H = 0, dpr = 1;
  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(W * dpr), h = Math.round(H * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const box = (s, q = s.shape) => {
    const r = s.stage.getBoundingClientRect(), cy = clamp(r.top + r.height / 2, -0.8 * H, 1.8 * H);
    if (q.full) return [r.left + r.width / 2, r.top + r.height / 2, r.width / 2, r.height / 2, q.px];
    const k = Math.min(r.width / 2 / q.hw, r.height / 2 / (q.hh || 1));
    return [r.left + r.width / 2, cy, k, k, q.dot * k];
  };
  /* a place on the globe to a spot on the screen, and back again */
  const world = scenes.find(s => s.shape.id === 2), turn = v => ((v + 540) % 360 + 360) % 360 - 180, ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const wide = () => { const R = box(world); R[2] *= api.zoom; R[3] *= api.zoom; return R; };
  api.ball = ball; api.turn = turn;
  api.spot = ([x, y, z]) => {
    const g = api.globe, R = wide(), a = g.lon * D, b = g.lat * D;
    [x, z] = [Math.cos(a) * x - Math.sin(a) * z, Math.sin(a) * x + Math.cos(a) * z];
    [y, z] = [Math.cos(b) * y - Math.sin(b) * z, Math.sin(b) * y + Math.cos(b) * z];
    return { x: R[0] + x * R[2], y: R[1] - y * R[2], z, r: Math.hypot(x, y) };
  };
  api.project = (lon, lat) => api.spot(ball(lon, lat));
  api.pick = (px, py) => {
    const g = api.globe, R = wide(), a = g.lon * D, b = g.lat * D; let x = (px - R[0]) / R[2], y = (R[1] - py) / R[2];
    const q = x * x + y * y; if (q > 1) return null; let z = Math.sqrt(1 - q);
    [y, z] = [Math.cos(b) * y + Math.sin(b) * z, -Math.sin(b) * y + Math.cos(b) * z];
    [x, z] = [Math.cos(a) * x + Math.sin(a) * z, -Math.sin(a) * x + Math.cos(a) * z];
    return [Math.atan2(x, z) / D, Math.asin(Math.max(-1, Math.min(1, y))) / D];
  };

  let cur = -1, last = performance.now(), blank = false;
  const frame = now => {
    requestAnimationFrame(frame);
    /* real time, so a slow computer drops frames instead of playing in slow motion */
    const gone = (now - last) / 1000, dt = Math.min(0.2, gone); last = now;
    if (W !== canvas.clientWidth || H !== canvas.clientHeight) size();
    const rects = scenes.map(s => s.sec.getBoundingClientRect());
    const left = document.documentElement.scrollHeight - H - scrollY; let want = 0;
    /* a short last section may never reach the top of a tall screen, so it finishes forming when the page ends */
    for (let i = 1; i < scenes.length; i++) { const d = H * (small ? 0.8 : 0.98) - rects[i].top; want += clamp(d / clamp(d + left - 30, 80, H * (small ? 0.4 : 0.72)), 0, 1); };
    if (cur < 0) cur = want;
    if (Math.abs(want - cur) > 1.1) cur = want - Math.sign(want - cur) * 1.1;
    cur = calm ? Math.round(want) : cur + (want - cur) * (1 - Math.exp(-dt * 8));
    if (cur < 0.02 || rects[0].bottom < 0) { const d = api.revealTo - api.reveal; api.reveal = calm ? api.revealTo : api.reveal + Math.sign(d) * Math.min(Math.abs(d), Math.min(0.5, gone) / 1.5); }
    if (want < 1 && api.reveal > 0.001 && api.reveal < 0.999) cur = Math.min(cur, 0.0199);
    api.mix = cur;
    if (!calm) api.intro = Math.min(1, api.intro + Math.min(1, gone) / 2.4);
    /* a long flight pulls back first, turns, then drops in */
    const g = api.globe, dl = turn(g.toLon - g.lon), db = g.toLat - g.lat, far = Math.max(0.001, Math.hypot(dl * Math.cos(g.lat * D), db));
    const want2 = Math.log(clamp(45 / far, 1, g.toZoom)), fast = calm ? 99 : 1;
    const e = 1 - Math.exp(-dt * 2.7 * fast * (calm ? 1 : clamp((45 / far / Math.exp(g.z)) ** 1.5, 0.03, 1)));
    g.lon = turn(g.lon + dl * e); g.lat += db * e; g.z += (want2 - g.z) * (1 - Math.exp(-dt * (want2 < g.z ? 3 : 2) * fast));
    api.zoom = Math.exp(g.z * clamp((0.32 - Math.abs(cur - 1)) / 0.26, 0, 1));
    { const R = box(world); api.lens = { x: R[0], y: R[1], r: R[2] }; }
    for (let i = 0; i < 17; i++) api.notes[i] *= Math.exp(-dt * 1.7);
    for (const f of api.hooks) f(now / 1000, dt);
    const vis = rects.map(r => r.bottom > 0 && r.top < H), any = vis.includes(true);
    if (!any && blank) return;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(...BG, 1); gl.clear(gl.COLOR_BUFFER_BIT); blank = !any;
    if (!any) return;

    const first = cur < 0.02, n = scenes.length - 1, ia = Math.min(n, Math.floor(cur + 1e-4)), ib = Math.min(n, ia + 1);
    const qa = first ? shapes.print : ia ? scenes[ia].shape : api.reveal > 0.5 ? shapes.portrait : shapes.print, qb = first ? shapes.portrait : scenes[ib].shape;
    const Ra = box(scenes[ia], qa), Rb = box(scenes[first ? 0 : ib], qb), Z = api.zoom, L = api.lens, home = 1 - ease(7, 15, Math.hypot(turn(g.lon - 104), g.lat - 3));
    [[qa, Ra], [qb, Rb]].forEach(([s, R]) => { if (s.id === 2) { R[2] *= Z; R[3] *= Z; R[4] *= Math.min(Z, 3) ** 0.7; } });
    const deep = Z > 1.01; gl.uniform3f(U.uLens, L.x, L.y, deep ? L.r * (1.02 + 0.12 * Math.max(0, 2 - Z)) : 1e6); const planet = 1 - ease(2.6, 5, Z) * home; gl.uniform1f(U.uFade, planet);
    gl.bindBuffer(gl.ARRAY_BUFFER, qa.buf); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, qb.buf); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
    gl.uniform1i(U.uIa, qa.id); gl.uniform1i(U.uIb, qb.id);
    gl.uniform4f(U.uRa, Ra[0], Ra[1], Ra[2], Ra[3]); gl.uniform4f(U.uRb, Rb[0], Rb[1], Rb[2], Rb[3]);
    gl.uniform1f(U.uSa, Ra[4]); gl.uniform1f(U.uSb, Rb[4]);
    gl.uniform3fv(U.uCa, qa.c); gl.uniform3fv(U.uCb, qb.c);
    gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uDpr, dpr);
    gl.uniform2f(U.uGlobe, g.lon * D, g.lat * D);
    gl.uniform3f(U.uPush, api.push.x, api.push.y, api.push.r); gl.uniform2f(U.uScan, api.scan.y, api.scan.k);
    gl.uniform1f(U.uMix, first ? api.reveal : ia === ib ? 0 : clamp(cur - ia, 0, 1)); gl.uniform1f(U.uTime, calm ? 0 : now / 1000 % 1000); gl.uniform1f(U.uIntro, api.intro);
    gl.uniform1fv(U.uN, api.notes);
    gl.uniform2fv(U.uEdge, scenes.slice(0, 4).flatMap((s, i) => vis[i] ? [i ? rects[i].top : -999, rects[i].bottom] : [-9e3, -8e3]));
    if (planet > 0.01) gl.drawArrays(gl.POINTS, 0, N);
    if (!deep || !home) return;
    const R = box(world), k = R[2] * Z; gl.uniform1i(U.uIa, 2); gl.uniform1i(U.uIb, 2); gl.uniform4f(U.uRa, R[0], R[1], k, k); gl.uniform4f(U.uRb, R[0], R[1], k, k);
    gl.uniform1f(U.uMix, 0); gl.uniform1f(U.uIntro, 1); gl.uniform3fv(U.uCa, closer); gl.uniform3fv(U.uCb, closer); gl.uniform3f(U.uPush, 0, 0, 0);
    const show = [ease(2.4, 4.4, Z), ease(7, 10, Z), ease(38, 48, Z)];
    near.forEach((m, i) => {
      const a = show[i] * home, b = a * (1 - (show[i + 1] || 0)); if (a < 0.01) return; const s = clamp(m.step * k * 0.78, 1.2, 7); gl.uniform1f(U.uSa, s); gl.uniform1f(U.uSb, s);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
      if (m.inner && b > 0.01) { gl.uniform1f(U.uFade, b); gl.drawArrays(gl.POINTS, 0, m.inner); } gl.uniform1f(U.uFade, a); gl.drawArrays(gl.POINTS, m.inner, m.outer);
    });
  };
  canvas.addEventListener('webglcontextlost', () => document.documentElement.classList.add('nogl'));
  size(); api.ok = true; api.count = N; requestAnimationFrame(frame);
  return api;
})();
