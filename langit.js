// Langit lentera di bagian ucapan: satu lentera untuk setiap ucapan tamu.
// Setelah mengubah file ini, buat ulang langit.min.js (gabungan dengan three.js): lihat README.
import * as T from "three";

const rnd = (a, b) => a + Math.random() * (b - a);
const FOV = 45, CAM = 14, BASE = 6, MAX = 40;

function haloTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,205,130,.85)"); r.addColorStop(.25, "rgba(246,170,100,.36)");
  r.addColorStop(.6, "rgba(214,120,110,.09)"); r.addColorStop(1, "rgba(214,120,110,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
}

export function createSky(canvas, still) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(FOV, 1, .1, 60), time = { value: 0 };
  camera.position.z = CAM;
  const small = innerWidth < 700;

  /* Lentera */
  const profile = new T.SplineCurve([[.02, 1], [.36, .96], [.6, .76], [.69, .4], [.65, -.1], [.52, -.7], [.48, -.8]].map(p => new T.Vector2(...p))).getPoints(22);
  const shape = new T.LatheGeometry(profile, 28), halo = haloTexture();
  const makeMaterial = (phase, far, tint) => new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { time, phase: { value: phase }, far: { value: far }, tint: { value: tint } },
    vertexShader: `varying vec3 p; varying vec3 n;
      void main(){ p = position; n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float time, phase, far, tint; varying vec3 p; varying vec3 n;
      void main(){
        float h = clamp((p.y + .8) / 1.8, 0., 1.), face = abs(n.z);
        vec3 low = vec3(1., .87, .52), high = mix(vec3(.95, .5, .22), vec3(.93, .47, .44), tint);
        vec3 c = mix(low, high, smoothstep(.02, .95, h));
        c *= mix(vec3(.86, .6, .5), vec3(1.08, 1.05, 1.), face);
        c *= 1. - .16 * pow(abs(cos(atan(p.z, p.x) * 4.)), 24.);
        c = mix(c, vec3(.9, .69, .36), smoothstep(-.7, -.76, p.y));
        c *= .95 + .05 * sin(time * 2.1 + phase) + .03 * sin(time * 5.3 + phase * 3.);
        gl_FragColor = vec4(mix(c, vec3(.25, .11, .18), far), 1.);
      }`
  });
  const lanterns = [];
  function add(launch) {
    // Lentera dekat berada di tepi, yang di tengah selalu jauh, supaya tulisan tetap terbaca
    const i = lanterns.length, near = i % 3 === 0, z = launch ? 1 : near ? rnd(-3, 1) : rnd(-20, -7);
    const far = Math.min(.5, Math.max(0, -z / 34)), group = new T.Group();
    const glow = new T.Sprite(new T.SpriteMaterial({ map: halo, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 1 - far }));
    glow.scale.setScalar(5.4); glow.position.y = -.25;
    group.add(new T.Mesh(shape, makeMaterial(rnd(0, 6), far, Math.random())), glow);
    group.position.z = z; scene.add(group);
    const side = Math.floor(i / 3) % 2 ? 1 : -1;
    lanterns.push({ group, glow, x: launch ? (small ? .78 : .5) : near ? side * rnd(.72, 1) : small ? side * rnd(.55, 1) : rnd(-.95, .95), u: launch ? .02 : (i * .618 + .3) % 1, v: rnd(.16, .3), s: rnd(0, 6), size: (small ? .62 : .85) * rnd(.85, 1.15), boost: launch ? 1 : 0 });
  }

  /* Kilau emas */
  const N = small ? 340 : 700, pos = new Float32Array(N * 3), seed = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { pos.set([rnd(-22, 22), rnd(-11, 11), rnd(-16, 3)], i * 3); seed.set([Math.random(), Math.random()], i * 2); }
  const dust = new T.BufferGeometry();
  dust.setAttribute("position", new T.BufferAttribute(pos, 3)); dust.setAttribute("seed", new T.BufferAttribute(seed, 2));
  const ratio = { value: 1 };
  const points = new T.Points(dust, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { time, ratio },
    vertexShader: `uniform float time, ratio; attribute vec2 seed; varying float a, big; varying vec3 tone;
      void main(){
        vec3 q = position; q.y = mod(q.y + 11. + time * (.05 + seed.x * .12), 22.) - 11.; q.x += sin(time * .25 + seed.y * 40.) * .35;
        a = pow(.5 + .5 * sin(time * (.5 + seed.x * 1.3) + seed.y * 60.), 3.); big = step(.88, seed.x);
        tone = mix(vec3(.96, .82, .55), vec3(.96, .78, .78), step(.7, seed.y));
        vec4 v = modelViewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * v;
        gl_PointSize = ratio * mix(46. + seed.y * 40., 330. + seed.y * 200., big) / -v.z;
      }`,
    fragmentShader: `varying float a, big; varying vec3 tone;
      void main(){
        vec2 d = gl_PointCoord - .5; float r = length(d), dotp = smoothstep(.5, 0., r);
        float ray = max(0., 1. - abs(d.x * d.y) * 420.) * smoothstep(.5, .04, r) * .75;
        float l = mix(dotp * dotp, ray + exp(-r * 20.), big);
        gl_FragColor = vec4(tone, l * (.12 + a * .88));
      }`
  }));
  scene.add(points);

  /* Gerak */
  let hw = 1, visible = false, frame = 0, last = 0, mx = 0, tx = 0, slow = 0, light = false;
  function place(dt) {
    time.value += dt;
    for (const l of lanterns) {
      const z = l.group.position.z, half = Math.tan(FOV * Math.PI / 360) * (CAM - z), span = half * 2 + 5;
      l.boost = Math.max(0, l.boost - dt * .12);
      l.u += dt * l.v * (1 + l.boost * 7) / span;
      if (l.u > 1) l.u -= 1;
      const t = time.value * .35 + l.s;
      l.group.position.x = l.x * half * hw + Math.sin(t) * .3;
      l.group.position.y = l.u * span - span / 2;
      l.group.rotation.set(Math.sin(t * .8) * .07, time.value * .08 + l.s, Math.cos(t) * .06);
      l.group.scale.setScalar(l.size * (1 + l.boost * .35));
      l.glow.scale.setScalar(5.4 + l.boost * 3);
    }
    tx += (mx - tx) * Math.min(1, dt * 1.5); camera.position.x = tx * .7; camera.lookAt(0, 0, -6);
  }
  function draw(now) {
    frame = 0; if (!visible || document.hidden) return;
    const dt = (now - last) / 1000; last = now;
    // Di HP yang lambat, resolusi langit diturunkan supaya gerakannya tetap halus
    slow = dt > .034 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 45 && !light) { light = true; resize(); }
    place(Math.min(.1, dt));
    renderer.render(scene, camera);
    if (!still && !frame) frame = requestAnimationFrame(draw);
  }
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(draw); } };
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    ratio.value = light ? 1 : Math.min(devicePixelRatio, small ? 1.75 : 1.5);
    renderer.setPixelRatio(ratio.value); renderer.setSize(w, h, false);
    camera.aspect = hw = w / h; camera.updateProjectionMatrix();
  };
  const fit = () => { resize(); wake(); };
  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; if (visible) wake(); }).observe(canvas);
  document.addEventListener("visibilitychange", wake);
  if (!still) addEventListener("pointermove", e => { if (e.pointerType === "mouse") mx = e.clientX / innerWidth * 2 - 1; }, { passive: true });

  return {
    setCount(n) { const goal = Math.min(MAX, BASE + n); while (lanterns.length < goal) add(false); wake(); },
    launch() { add(true); wake(); }
  };
}
