
const API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";

const ID = "268492";

async function getPublicProjects(itsonId) {
  const res = await fetch(`${API_BASE}/publicProjects/${itsonId}`);
  if (!res.ok) throw new Error("Error al obtener proyectos");
  return res.json();
}

async function loadProjects() {
  const msg = $("#msg");
  const retryBtn = $("#retry");
  retryBtn.style.display = "none";
  $("#lv").innerHTML = "";
  msg.textContent = "Cargando proyectos...";

  try {
    const data = await getPublicProjects(ID);
    projects = (Array.isArray(data) ? data : []).map(p => ({ ...p, itsonId: ID }));
    msg.textContent = projects.length ? "" : "Este ID no tiene proyectos";
    await document.fonts?.ready;
    renderMenu();
  } catch (e) {
    projects = [];
    msg.textContent = "No se pudieron cargar los proyectos";
    retryBtn.style.display = "";
  }
}








// :c
const LOCK_LEVELS = false;
const SK = "ultrafolio-best-" + ID;

const $ = s => document.querySelector(s);
const cv = $("#c");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const hue = s => {
  let h = 0;
  for (const c of s) {
    h = (h * 31 + c.charCodeAt(0)) % 360;
  }
  return h;
};
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);


let ac;
const snd = (a, b, d, t = "square", v = .05) => {
  try {
    ac = ac || new AudioContext();
    const o = ac.createOscillator();
    const g = ac.createGain();
    const n = ac.currentTime;
    o.type = t;
    o.frequency.setValueAtTime(a, n);
    o.frequency.exponentialRampToValueAtTime(b, n + d);
    g.gain.setValueAtTime(v, n);
    g.gain.exponentialRampToValueAtTime(.0001, n + d);
    o.connect(g);
    g.connect(ac.destination);
    o.start();
    o.stop(n + d);
  } catch (e) {
  }
};

const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: false });
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(85, 1, .1, 200);
scene.background = new THREE.Color(0x160000);
scene.fog = new THREE.Fog(0x200000, 14, 85);
scene.add(cam);

function resize() {
  const ds = Math.max(2, Math.round(innerWidth / 560));
  ren.setSize(innerWidth / ds, innerHeight / ds, false);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();
const tex = (fn, rep) => {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  fn(c.getContext("2d"));
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  return t;
};
const gridT = tex(x => {
  x.fillStyle = "#1a0505";
  x.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 220; i++) {
    x.fillStyle = Math.random() < .5 ? "#240909" : "#120303";
    x.fillRect(Math.random() * 64 | 0, Math.random() * 64 | 0, 2, 2);
  }
  x.fillStyle = "#9a1212";
  x.fillRect(0, 0, 64, 2);
  x.fillRect(0, 0, 2, 64);
}, [40, 40]);
const wallT = tex(x => {
  x.fillStyle = "#100404";
  x.fillRect(0, 0, 64, 64);
  x.fillStyle = "#6b0d0d";
  x.fillRect(0, 0, 64, 6);
  x.fillStyle = "#220909";
  x.fillRect(0, 30, 64, 3);
  x.fillStyle = "#ff2a2a";
  x.fillRect(0, 60, 64, 2);
}, [20, 2]);
const pilT = wallT.clone();
pilT.repeat.set(1, 3);
pilT.needsUpdate = true;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshLambertMaterial({ map: gridT }));
floor.rotation.x = -Math.PI / 2;
scene.add(floor);
const wm = new THREE.MeshLambertMaterial({ map: wallT });
[[0, -40.5, 82, 1], [0, 40.5, 82, 1], [-40.5, 0, 1, 82], [40.5, 0, 1, 82]].forEach(([x, z, w, d]) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 12, d), wm);
  m.position.set(x, 6, z);
  scene.add(m);
});
const PIL = [[-14, -10], [14, -10], [-14, 10], [14, 10], [0, -24], [-26, 0], [26, 0]];
const pmesh = [];
PIL.forEach(([x, z]) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(4, 9, 4), new THREE.MeshLambertMaterial({ map: pilT }));
  m.position.set(x, 4.5, z);
  scene.add(m);
  pmesh.push(m);
  const t = new THREE.Mesh(new THREE.BoxGeometry(4.4, .4, 4.4), new THREE.MeshBasicMaterial({ color: 0xff1f1f }));
  t.position.set(x, 9.1, z);
  scene.add(t);
});
scene.add(new THREE.AmbientLight(0x8a4040, 1.1));
const dl = new THREE.DirectionalLight(0xff9977, .7);
dl.position.set(10, 30, 12);
scene.add(dl);
const pl = new THREE.PointLight(0xff2200, 1.4, 80);
pl.position.set(0, 14, 0);
scene.add(pl);
const ring = new THREE.Mesh(new THREE.TorusGeometry(70, 1.6, 6, 40), new THREE.MeshBasicMaterial({ color: 0xff1f1f, fog: false }));
ring.position.y = 55;
ring.rotation.x = Math.PI / 2.3;
scene.add(ring);
const sun = new THREE.Mesh(new THREE.SphereGeometry(14, 8, 6), new THREE.MeshBasicMaterial({ color: 0xaa0000, fog: false }));
sun.position.set(0, 70, -120);
scene.add(sun);

const gun = new THREE.Group();
[[.1, .1, .5, 0, 0, 0, 0xd9a21b], [.09, .22, .1, 0, -.14, .18, 0x3a2412], [.12, .04, .2, 0, .07, -.05, 0x111111]].forEach(([w, h, d, x, y, z, c]) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: c }));
  m.position.set(x, y, z);
  gun.add(m);
});
gun.position.set(.28, -.24, -.55);
cam.add(gun);
const flashL = new THREE.PointLight(0xffaa33, 0, 14);
cam.add(flashL);
const sword = new THREE.Group();
[[.07, 1.1, .03, 0, .6, 0, 0x9ff4ff], [.34, .07, .07, 0, .05, 0, 0xffd426], [.06, .28, .06, 0, -.12, 0, 0x3a2412]].forEach(([w, h, d, x, y, z, c]) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: c }));
  m.position.set(x, y, z);
  sword.add(m);
});
sword.visible = false;
cam.add(sword);

let projects = [];
let enemies = [];
let bolts = [];
let parts = [];
let killed = [];
let tracers = [];
let running = false;
let dead = false;
let cleared = false;
let mouse = false;
let hp = 100;
let style = 0;
let stam = 3;
let dashT = 0;
let fireCd = 0;
let recoil = 0;
let hurtA = 0;
let grounded = true;
let yaw = 0;
let pitch = 0;
let ct;
let rockets = [];
let waves = [];
let wi = 0;
let lastW = -1;
let bossState = 0;
let bt;
let orbs = [];
let swordCd = 0;
let swordT = 0;
let curLevel = 0;
let levelDone = false;
let peak = 0;
let lvRank = 0;
let lvKills = 0;
let lvTotal = 0;
let best = {};
const BOSS_MULT = 3;
const KILL_HEAL = 15;
const ORB_CHANCE = .01;
const ORB_HEAL = 20;
const SWORD_DMG = 6;
const MAX_ORBS = 12;
const pos = V(0, 1.7, 34);
const vel = V();
const dashV = V();
const keys = {};
const ray = new THREE.Raycaster();
const clock = new THREE.Clock();
const pgeo = new THREE.BoxGeometry(.14, .14, .14);
const pm = [new THREE.MeshBasicMaterial({ color: 0xb30000 }), new THREE.MeshBasicMaterial({ color: 0xff2a2a })];

function collide(p, r) {
  p.x = Math.max(-39 + r, Math.min(39 - r, p.x));
  p.z = Math.max(-39 + r, Math.min(39 - r, p.z));
  for (const [x, z] of PIL) {
    const dx = p.x - x;
    const dz = p.z - z;
    const h = 2 + r;
    if (Math.abs(dx) < h && Math.abs(dz) < h) {
      if (h - Math.abs(dx) < h - Math.abs(dz)) {
        p.x = x + Math.sign(dx || 1) * h;
      } else {
        p.z = z + Math.sign(dz || 1) * h;
      }
    }
  }
}

function blood(p, n, big) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(pgeo, pm[i % 2]);
    m.position.copy(p);
    if (big) {
      m.scale.setScalar(1 + Math.random() * 2);
    }
    scene.add(m);
    parts.push({ m, v: V((Math.random() - .5) * (big ? 14 : 7), Math.random() * (big ? 10 : 5), (Math.random() - .5) * (big ? 14 : 7)), life: 1.2 + Math.random() });
  }
}

function label(t) {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 48;
  const x = c.getContext("2d");
  x.fillStyle = "rgba(0,0,0,.78)";
  x.fillRect(0, 0, 320, 48);
  x.strokeStyle = "#ff1f1f";
  x.lineWidth = 4;
  x.strokeRect(2, 2, 316, 44);
  x.fillStyle = "#fff";
  x.font = "30px VT323, monospace";
  x.textAlign = "center";
  x.fillText(t.length > 24 ? t.slice(0, 23) + "…" : t, 160, 33);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), fog: false }));
  s.scale.set(6.4, .96, 1);
  s.position.y = 2.5;
  return s;
}

const GEO = [() => new THREE.IcosahedronGeometry(1.2, 0), () => new THREE.OctahedronGeometry(1.5), () => new THREE.DodecahedronGeometry(1.2), () => new THREE.BoxGeometry(1.8, 1.8, 1.8), () => new THREE.TetrahedronGeometry(1.7)];
const TY = [
  { nm: "SWARMER", hp: 5, sp: 6.5, cd: [.8, 1.3], sz: .85, near: 5, far: 9, atk: "fast" },
  { nm: "SNIPER", hp: 6, sp: 3.2, cd: [2.2, 3], sz: 1, near: 17, far: 26, atk: "snipe" },
  { nm: "BRUTO", hp: 16, sp: 2.6, cd: [3.2, 4.2], sz: 1.55, near: 4, far: 8, atk: "ring" },
  { nm: "EMBESTIDA", hp: 9, sp: 4.5, cd: [2.4, 3.4], sz: 1.1, near: 6, far: 11, atk: "charge" },
  { nm: "TRIPLE", hp: 8, sp: 4.2, cd: [2, 2.8], sz: 1, near: 8, far: 14, atk: "burst" }
];
const COLOSO = { nm: "COLOSO", hp: 20, sp: 2.4, cd: [2.4, 3.4], sz: 2.1, near: 6, far: 12, atk: "ring", g: 3 };
const BOSS = { nm: "JEFE", hp: 1000, sp: 3.2, cd: [2, 2.8], sz: 4, near: 14, far: 24, atk: "boss", boss: 1, g: 2 };

function spawn(p, i, n, TT, at) {
  const h = hue(p.title);
  const k = TT && TT.g !== undefined ? TT.g : (TT && TY.indexOf(TT) >= 0 ? TY.indexOf(TT) : h % 5);
  const T = TT || TY[k];
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: T.boss ? new THREE.Color(0x3a0000) : new THREE.Color().setHSL(h / 360, .5, .32), emissive: 0x330000, flatShading: true });
  const body = new THREE.Mesh(GEO[k](), mat);
  g.add(body);
  [-.45, .45].forEach(x => {
    const e = new THREE.Mesh(new THREE.BoxGeometry(.4, .2, .1), new THREE.MeshBasicMaterial({ color: 0xff2200, fog: false }));
    e.position.set(x, .2, 1.35);
    g.add(e);
  });
  g.add(label(p.title));
  const bar = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xff2200, fog: false }));
  bar.scale.set(4, .2, 1);
  bar.position.y = 1.95;
  g.add(bar);
  const rings = [];
  if (T.boss) {
    [0, 1].forEach(j => {
      const r = new THREE.Mesh(new THREE.TorusGeometry(2.2 + j * .5, .12, 4, 24), new THREE.MeshBasicMaterial({ color: j ? 0xffd426 : 0xff1f1f, fog: false }));
      g.add(r);
      rings.push(r);
    });
  }
  if (at) {
    g.position.copy(at);
  } else {
    const a = i / n * Math.PI * 2;
    const r = 9 + Math.random() * 13;
    g.position.set(Math.cos(a) * r, 2.6, Math.sin(a) * r);
  }
  collide(g.position, 1.5 * T.sz);
  scene.add(g);
  const e = { p, T, g, body, mat, bar, hp: T.hp, max: T.hp, cd: T.cd[0] + Math.random() * 2, fl: 0, sp: T.sp, dir: Math.random() < .5 ? 1 : -1, sw: 2, ph: Math.random() * 6, ch: 0, chT: 0, ld: V(), rings };
  if (T.boss) {
    e.bp = 1;
    e.shield = false;
    e.by = 6;
    e.wave = 0;
    e.gap = 1;
    e.openT = 0;
    const sh = new THREE.Mesh(new THREE.SphereGeometry(1.9, 14, 10), new THREE.MeshBasicMaterial({ color: 0x66ddff, transparent: true, opacity: .28, fog: false, depthWrite: false }));
    sh.visible = false;
    g.add(sh);
    e.sh = sh;
  }
  body.userData.e = e;
  enemies.push(e);
}


const W = [
  { n: "REVÓLVER", cd: .3, dmg: 1, pel: 1, spr: 0, col: 0xd9a21b, sc: [1, 1, 1], f: [900, 90] },
  { n: "ESCOPETA", cd: .8, dmg: 1, pel: 10, spr: .1, col: 0xc96a1b, sc: [1.6, 1.4, 1.5], f: [300, 50] },
  { n: "CLAVOS", cd: .075, dmg: .4, pel: 1, spr: .035, col: 0x7aa0d6, sc: [1.3, 1.1, 1.3], f: [1400, 500] },
  { n: "RIEL", cd: 1.7, dmg: 6, pel: 1, spr: 0, pierce: 1, col: 0x66e0ff, sc: [.8, .8, 2], f: [2000, 60] },
  { n: "COHETES", cd: 1.1, rocket: 1, col: 0x999999, sc: [1.9, 1.9, 1.4], f: [150, 40] }
];

function setW(i, q) {
  wi = i;
  const w = W[i];
  const b = gun.children[0];
  b.material.color.setHex(w.col);
  b.scale.set(...w.sc);
  $("#wp").innerHTML = W.map((x, j) => `<div class="${j === i ? "on" : ""}">${j + 1} ${x.n}</div>`).join("") + '<div style="opacity:.9;color:#7df;font-size:18px">F / CLIC DER ESPADA</div>';
  if (!q) {
    snd(500, 700, .05);
  }
}
setW(0, true);

function tracer(o, end, w) {
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([o, end]), new THREE.LineBasicMaterial({ color: w.col, fog: false }));
  scene.add(l);
  tracers.push({ l, t: w.pierce ? .25 : .07 });
}

function dmgE(e, d, pt, src) {
  if (e.hp <= 0) {
    return;
  }
  if (e.T.boss) {
    if (e.bp === 2 && (src !== "s" || e.shield)) {
      e.fl = .08;
      snd(900, 1300, .05, "square", .03);
      return;
    }
    d *= BOSS_MULT;
  }
  e.hp -= d;
  if (e.T.boss) {
    const th = e.bp === 1 ? e.max * 2 / 3 : e.bp === 2 ? e.max / 3 : 0;
    if (e.bp < 3 && e.hp <= th) {
      e.hp = th;
      bossPhase(e, e.bp + 1);
    }
    $("#bossb").style.width = Math.max(0, e.hp / e.max * 100) + "%";
  }
  if (src === "b" && Math.random() < ORB_CHANCE) {
    dropOrb(pt);
  }
  e.fl = .08;
  style += 12 * d + 4;
  blood(pt, Math.min(10, 3 + d * 3 | 0));
  snd(300, 120, .06, "square", .03);
  e.g.position.add(e.g.position.clone().sub(pos).setY(0).normalize().multiplyScalar(e.T.sz < 1.4 ? .15 : .04));
  if (e.hp <= 0) {
    kill(e);
  }
}

function explode(p) {
  snd(120, 25, .5, "sawtooth", .12);
  blood(p, 40, true);
  flashL.intensity = 6;
  for (const e of [...enemies]) {
    const d = e.g.position.distanceTo(p);
    if (d < 7) {
      dmgE(e, 6 * (1 - d / 9), e.g.position.clone());
    }
  }
  const dp = pos.distanceTo(p);
  if (dp < 6) {
    const k = pos.clone().sub(p).normalize();
    vel.x += k.x * 14 * (1 - dp / 8);
    vel.z += k.z * 14 * (1 - dp / 8);
    vel.y += 14 * (1 - dp / 8) + 4;
    grounded = false;
    hurt(6);
  }
}

function shoot() {
  if (fireCd > 0) {
    return;
  }
  const w = W[wi];
  fireCd = w.cd;
  recoil = (w.pel > 5 || w.rocket) ? .16 : .08;
  flashL.intensity = 4;
  snd(w.f[0], w.f[1], .14, "sawtooth", .06);
  ray.setFromCamera({ x: 0, y: 0 }, cam);
  const o = cam.localToWorld(V(.28, -.22, -.8));
  if (w.rocket) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(.25, .25, .7), new THREE.MeshBasicMaterial({ color: 0xffaa22, fog: false }));
    const d = ray.ray.direction.clone();
    m.position.copy(o);
    m.lookAt(o.clone().add(d));
    scene.add(m);
    rockets.push({ m, v: d.multiplyScalar(42), life: 4 });
    return;
  }
  const objs = [...enemies.map(e => e.body), ...pmesh];
  for (let k = 0; k < w.pel; k++) {
    ray.setFromCamera({ x: (Math.random() - .5) * w.spr * 2, y: (Math.random() - .5) * w.spr * 2 }, cam);
    let end = ray.ray.at(70, V());
    let blocked = false;
    for (const h of ray.intersectObjects(objs)) {
      if (h.object.userData.e) {
        dmgE(h.object.userData.e, w.dmg, h.point, "b");
        end = h.point.clone();
        if (!w.pierce) {
          break;
        }
      } else {
        end = h.point.clone();
        blocked = true;
        break;
      }
    }
    if (w.pierce && !blocked) {
      end = ray.ray.at(70, V());
    }
    tracer(o, end, w);
  }
}
const orbG = new THREE.SphereGeometry(.28, 8, 6);
const orbH = new THREE.SphereGeometry(.5, 8, 6);
const orbM = new THREE.MeshBasicMaterial({ color: 0x44ff88, fog: false });
const orbHM = new THREE.MeshBasicMaterial({ color: 0x44ff88, transparent: true, opacity: .28, fog: false, depthWrite: false });

function dropOrb(pt) {
  if (orbs.length >= MAX_ORBS) {
    scene.remove(orbs.shift().m);
  }
  const m = new THREE.Mesh(orbG, orbM);
  m.add(new THREE.Mesh(orbH, orbHM));
  m.position.copy(pt);
  scene.add(m);
  orbs.push({ m, v: V((Math.random() - .5) * 4, 3 + Math.random() * 2, (Math.random() - .5) * 4), life: 15 });
}

function clearOrbs() {
  orbs.forEach(o => scene.remove(o.m));
  orbs = [];
}


function swing() {
  if (swordCd > 0 || dead) {
    return;
  }
  swordCd = .35;
  swordT = .25;
  snd(600, 200, .12, "sawtooth", .06);
  ray.setFromCamera({ x: 0, y: 0 }, cam);
  const dir = ray.ray.direction.clone();
  let hit = 0;
  for (const e of [...enemies]) {
    const v = e.g.position.clone().sub(pos);
    const dist = v.length();
    const reach = 3.2 + e.T.sz * 1.6;
    if (dist < reach && (v.normalize().dot(dir) > .25 || dist < e.T.sz * 1.8 + 1.5)) {
      dmgE(e, SWORD_DMG, e.g.position.clone(), "s");
      hit++;
    }
  }
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i];
    const v = b.m.position.clone().sub(pos);
    const dd = v.length();
    if (dd < 5.5 && v.normalize().dot(dir) > .2) {
      blood(b.m.position, 3);
      scene.remove(b.m);
      bolts.splice(i, 1);
      hit++;
    }
  }
  if (hit) {
    snd(250, 80, .1, "square", .08);
  }
}


function summonBig(e) {
  const n = e.wave > 0 ? 3 : 2;
  e.wave++;
  for (let i = 0; i < n; i++) {
    let x = 0;
    let z = 0;
    for (let t = 0; t < 8; t++) {
      const a = Math.random() * 6.28;
      const r = 10 + Math.random() * 12;
      x = Math.cos(a) * r;
      z = Math.sin(a) * r;
      if (Math.hypot(x - pos.x, z - pos.z) > 10) {
        break;
      }
    }
    spawn({ title: "COLOSO", m: true, big: 1 }, 0, 1, COLOSO, V(x, 2.7, z));
  }
  feed("¡LOS COLOSOS SE ALZAN!");
  snd(70, 200, .5, "sawtooth", .1);
}

function bossPhase(e, n) {
  e.bp = n;
  e.cd = 1.5;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const x = enemies[i];
    if (x !== e && x.p.m) {
      x.hp = 0;
      scene.remove(x.g);
      blood(x.g.position, 20, true);
      enemies.splice(i, 1);
    }
  }
  bolts.forEach(b => scene.remove(b.m));
  bolts = [];
  waves.forEach(w => scene.remove(w.m));
  waves = [];
  snd(60, 25, 1, "sawtooth", .15);
  if (n === 2) {
    e.shield = true;
    e.wave = 0;
    e.gap = 1;
    feed("¡FASE 2! SOLO LA ESPADA LO HIERE");
    summonBig(e);
  } else {
    e.shield = false;
    feed("¡FASE 3! GITHUB ENLOQUECE");
  }
}

function startBoss() {
  feed("¡ALGO SE ACERCA!");
  snd(60, 30, 1.5, "sawtooth", .15);
  bt = setTimeout(() => {
    spawn({ title: "GITHUB", boss: 1 }, 0, 1, BOSS, V(0, 6, -22));
    $("#boss").style.display = "block";
    $("#bossb").style.width = "100%";
    $("#boss span").textContent = "GITHUB · FASE 1";
    feed("¡GITHUB HA LLEGADO!");
    snd(80, 20, 1, "sawtooth", .15);
  }, 2400);
}

function kill(e) {
  const ix = enemies.indexOf(e);
  if (ix < 0) {
    return;
  }
  scene.remove(e.g);
  enemies.splice(ix, 1);
  if (!e.T.boss) {
    hp = Math.min(100, hp + KILL_HEAL);
  }
  if (e.p.m) {
    blood(e.g.position, 25, true);
    snd(220, 60, .25, "sawtooth", .06);
    style += 30;
    feed("+" + KILL_HEAL + " VIDA");
    return;
  }
  blood(e.g.position, e.T.boss ? 200 : 70, true);
  snd(220, 40, .5, "sawtooth", .1);
  if (e.T.boss) {
    bossState = 2;
    cleared = true;
    peak = Math.max(peak, style);
    lvRank = rankIdx();
    saveBest(levelKey(curLevel), lvRank);
    style += 600;
    hp = 100;
    $("#boss").style.display = "none";
    enemies.forEach(m => scene.remove(m.g));
    enemies = [];
    bolts.forEach(b => scene.remove(b.m));
    bolts = [];
    waves.forEach(w => scene.remove(w.m));
    waves = [];
    const c = e.g.position.clone();
    [0, 1, 2, 3].forEach(i => setTimeout(() => {
      snd(150 - i * 25, 25, .5, "sawtooth", .12);
      blood(c.clone().add(V((Math.random() - .5) * 6, Math.random() * 4, (Math.random() - .5) * 6)), 60, true);
    }, i * 250));
    feed("¡GITHUB HA CAÍDO!");
    setTimeout(() => document.exitPointerLock(), 3200);
    return;
  }
  let b = 100 + (grounded ? 0 : 60);
  if (lastW >= 0 && lastW !== wi) {
    b += 60;
    feed("VARIEDAD +60");
  }
  lastW = wi;
  style += b;
  feed("+" + (grounded ? "ELIMINADO" : "ELIMINADO EN EL AIRE") + " " + e.p.title + " · +" + KILL_HEAL + " VIDA");
  $("#kills").textContent = `ENEMIGOS ${++lvKills}/${lvTotal}`;
  if (!bossState && !levelDone && !enemies.some(x => !x.p.m)) {
    levelClear();
  }
}

function feed(t) {
  const d = document.createElement("div");
  d.textContent = t;
  $("#feed").append(d);
  setTimeout(() => d.remove(), 1800);
}
const techs = p => (p.technologies || []).map(t => `<i>${esc(t)}</i>`).join("");

function codex(p, nm = "") {
  const d = String(p.description || "");
  const c = document.createElement("div");
  const box = $("#codex");
  c.className = "cd";
  c.innerHTML = `<h4>${esc(nm)} ELIMINADO · ID ${esc(p.itsonId)}</h4><h3>${esc(p.title)}</h3><div class="tg">${techs(p)}</div><p>${esc(d.slice(0, 220))}${d.length > 220 ? "…" : ""}</p>${p.repository ? `<small>${esc(p.repository)}</small>` : ""}`;
  box.append(c);
  while (box.children.length > 5) {
    box.firstChild.remove();
  }
  setTimeout(() => c.remove(), 3000);
}

function hurt(d) {
  if (dashT > 0 || dead) {
    return;
  }
  hp -= d;
  hurtA = 1;
  style *= .6;
  snd(120, 50, .25, "sawtooth", .08);
  if (hp <= 0) {
    hp = 0;
    dead = true;
    document.exitPointerLock();
    $("#dead").style.display = "flex";
  }
}

const bG = {};
const bM = {};

function bolt(e, d, sp, dmg, r = .4, y, hm) {
  if (bolts.length > 320) {
    return;
  }
  const gk = r;
  const mk = dmg > 15 ? 1 : 0;
  const m = new THREE.Mesh(bG[gk] || (bG[gk] = new THREE.SphereGeometry(r, 6, 4)), bM[mk] || (bM[mk] = new THREE.MeshBasicMaterial({ color: mk ? 0xffffff : 0xff4400, fog: false })));
  m.position.copy(e.g.position);
  if (y !== undefined) {
    m.position.y = y;
  }
  scene.add(m);
  bolts.push({ m, v: d.clone().normalize().multiplyScalar(sp), life: hm ? 5 : 6, dmg, r: r + .5, hm: hm || 0, sp });
  snd(200, 500, .1, "triangle", .03);
}

function shock(e) {
  const w = new THREE.Mesh(new THREE.TorusGeometry(1, .1, 4, 48), new THREE.MeshBasicMaterial({ color: 0xff7700, fog: false }));
  w.rotation.x = Math.PI / 2;
  w.position.set(e.g.position.x, .3, e.g.position.z);
  scene.add(w);
  waves.push({ m: w, r: 1, x: e.g.position.x, z: e.g.position.z, hit: false });
  snd(70, 30, .6, "sawtooth", .12);
}
const later = (e, ms, f) => setTimeout(() => {
  if (running && !dead && enemies.includes(e)) {
    f();
  }
}, ms);
const aimAt = e => pos.clone().addScaledVector(vel, .5).sub(e.g.position);

function ringB(e, n, off, sp, y, dmg = 10) {
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + off;
    bolt(e, V(Math.cos(a), 0, Math.sin(a)), sp, dmg, .4, y);
  }
}
const clampA = v => Math.max(-38, Math.min(38, v));

function bossFury(e, d, k) {
  const m = k % 6;
  const Y = V(0, 1, 0);
  if (m === 0) {
    shock(e);
    later(e, 500, () => shock(e));
  } else if (m === 1) {
    ringB(e, 20, Math.random(), 12, 1.4);
    ringB(e, 20, Math.random() + .15, 9, 3);
  } else if (m === 2) {
    for (let i = -4; i <= 4; i++) {
      bolt(e, d.clone().applyAxisAngle(Y, i * .1), 22, 9, .4);
    }
    bolt(e, aimAt(e), 36, 18, .45);
    later(e, 300, () => bolt(e, aimAt(e), 36, 18, .45));
  } else if (m === 3) {
    for (let i = 0; i < 12; i++) {
      bolt({ g: { position: V(clampA(pos.x + (Math.random() - .5) * 16), 14, clampA(pos.z + (Math.random() - .5) * 16)) } }, V(0, -1, 0), 15, 10, .4, 14);
    }
    snd(300, 60, .5, "sawtooth", .08);
  } else if (m === 4) {
    for (let j = 0; j < 4; j++) {
      later(e, j * 160, () => ringB(e, 10, j * .35, 13, 1.4));
    }
  } else {
    for (let j = 0; j < 3; j++) {
      later(e, j * 200, () => {
        for (const a of [-.12, 0, .12]) {
          bolt(e, aimAt(e).applyAxisAngle(Y, a), 32, 12, .4);
        }
      });
    }
  }
}

function bossAtk(e, d) {
  const k = e.bi = (e.bi || 0) + 1;
  if (e.bp === 3) {
    return bossFury(e, d, k);
  }
  if (e.bp === 2) {
    if (k % 2) {
      shock(e);
    } else {
      for (const a of [-.3, -.15, 0, .15, .3]) {
        bolt(e, d.clone().applyAxisAngle(V(0, 1, 0), a), 18, 9, .4);
      }
    }
    return;
  }
  const m = k % 4;
  if (m === 1) {
    ringB(e, 18, Math.random(), 11, 1.4);
  } else if (m === 2) {
    for (const a of [-.45, -.3, -.15, 0, .15, .3, .45]) {
      bolt(e, d.clone().applyAxisAngle(V(0, 1, 0), a), 20, 9, .4);
    }
    bolt(e, aimAt(e), 34, 18, .45);
  } else if (m === 3) {
    if (enemies.filter(x => x.p.m).length < 6) {
      for (let i = 0; i < 3; i++) {
        const a = Math.random() * 6.28;
        spawn({ title: "ESBIRRO", m: true }, 0, 1, TY[0], V(e.g.position.x + Math.cos(a) * 6, 2.6, e.g.position.z + Math.sin(a) * 6));
      }
    }
    snd(90, 200, .4, "sawtooth", .08);
  } else {
    shock(e);
  }
}

function attack(e, dist) {
  const T = e.T;
  const d = pos.clone().sub(e.g.position).normalize();
  if (T.atk === "fast") {
    bolt(e, d, 24, 7, .3);
  } else if (T.atk === "snipe") {
    const l = pos.clone().addScaledVector(vel, dist / 34 * .8);
    bolt(e, l.sub(e.g.position), 34, 20, .35);
  } else if (T.atk === "ring") {
    const a0 = Math.random();
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2 + a0;
      bolt(e, V(Math.cos(a), 0, Math.sin(a)), 11, 10, .4, 1.4);
    }
  } else if (T.atk === "burst") {
    for (const a of [-.22, 0, .22]) {
      bolt(e, d.clone().applyAxisAngle(V(0, 1, 0), a), 19, 8, .35);
    }
  } else if (T.atk === "charge") {
    e.ch = 1;
    e.chT = .6;
  } else if (T.atk === "boss") {
    bossAtk(e, d);
  }
}

const RK = [[0, "D", "#9aa"], [150, "C", "#6cf"], [350, "B", "#7f7"], [650, "A", "#fd3"], [1000, "S", "#f93"], [1500, "SS", "#f55"], [2200, "SSS", "#f3a"], [3000, "ULTRAKILL", "#f00"]];

function update(dt, t) {
  fireCd -= dt;
  swordCd -= dt;
  recoil = Math.max(0, recoil - dt * .8);
  flashL.intensity = Math.max(0, flashL.intensity - dt * 40);
  hurtA = Math.max(0, hurtA - dt * 2);
  const f = V(-Math.sin(yaw), 0, -Math.cos(yaw));
  const r = V(Math.cos(yaw), 0, -Math.sin(yaw));
  const ix = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  const iz = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  const w = f.clone().multiplyScalar(iz).add(r.clone().multiplyScalar(ix));
  if (w.lengthSq()) {
    w.normalize();
  }
  stam = Math.min(3, stam + dt / 1.1);
  if (dashT > 0) {
    dashT -= dt;
    pos.addScaledVector(dashV, dt);
  } else {
    const k = Math.min(1, (grounded ? 14 : 4) * dt);
    vel.x += (w.x * 14 - vel.x) * k;
    vel.z += (w.z * 14 - vel.z) * k;
    pos.x += vel.x * dt;
    pos.z += vel.z * dt;
  }
  if (keys.Space && grounded) {
    vel.y = 10;
    grounded = false;
  }
  vel.y -= 32 * dt;
  pos.y += vel.y * dt;
  if (pos.y <= 1.7) {
    pos.y = 1.7;
    vel.y = 0;
    grounded = true;
  }
  collide(pos, .5);
  if (mouse) {
    shoot();
  }
  cam.position.copy(pos);
  cam.rotation.set(pitch, yaw, 0, "YXZ");
  cam.fov += ((dashT > 0 ? 105 : 85) - cam.fov) * Math.min(1, 10 * dt);
  cam.updateProjectionMatrix();
  gun.position.z = -.55 + recoil;
  gun.rotation.x = recoil * 2;
  if (swordT > 0) {
    swordT -= dt;
    const u = 1 - Math.max(0, swordT) / .25;
    sword.visible = true;
    gun.visible = false;
    sword.position.set(.55 - u * 1.1, -.45 + Math.sin(u * Math.PI) * .15, -.75);
    sword.rotation.set(-.3, 0, -1.1 + u * 2.2);
  } else {
    sword.visible = false;
    gun.visible = true;
  }

  for (const e of enemies) {
    const T = e.T;
    const rg = e.hp <= e.max / 2;
    const B2 = T.boss && e.bp === 2;
    const B3 = T.boss && e.bp === 3;
    const d = pos.clone().sub(e.g.position);
    d.y = 0;
    const dist = d.length();
    d.normalize();
    if (B2) {
      if (e.shield) {
        if (!enemies.some(x => x.p.big)) {
          e.gap -= dt;
          if (e.gap <= 0) {
            e.shield = false;
            e.openT = 7;
            feed("¡VENTANA ABIERTA! ¡ESPADA!");
            snd(400, 900, .4, "triangle", .1);
          }
        } else {
          e.gap = 1;
        }
      } else {
        e.openT -= dt;
        if (e.openT <= 0) {
          e.shield = true;
          feed("EL ESCUDO SE RESTAURA");
          summonBig(e);
        }
      }
    }
    if (e.ch === 1) {
      e.chT -= dt;
      e.g.position.x += (Math.random() - .5) * .12;
      if (e.chT <= 0) {
        e.ch = 2;
        e.chT = .55;
        e.ld.copy(d);
      }
    } else if (e.ch === 2) {
      e.g.position.addScaledVector(e.ld, 32 * dt);
      e.chT -= dt;
      if (dist < 2.4) {
        hurt(28);
        e.ch = 0;
      } else if (e.chT <= 0) {
        e.ch = 0;
      }
    } else if (!B2) {
      e.sw -= dt;
      if (e.sw <= 0) {
        e.dir *= -1;
        e.sw = 1.5 + Math.random() * 2;
      }
      const want = dist > T.far ? 1 : dist < T.near ? -.9 : 0;
      const sp = e.sp * (B3 ? 1.7 : rg ? 1.25 : 1);
      e.g.position.x += (d.x * want - d.z * e.dir * .6) * sp * dt;
      e.g.position.z += (d.z * want + d.x * e.dir * .6) * sp * dt;
    }
    collide(e.g.position, 1.5 * T.sz);
    const ty = T.boss ? (B2 ? (e.shield ? 9 : 5) : 6) : 2.7;
    e.by = e.by === undefined ? ty : e.by + (ty - e.by) * Math.min(1, 3 * dt);
    e.g.position.y = e.by + Math.sin(t * 2 + e.ph) * .4;
    if (e.sh) {
      e.sh.visible = !!(B2 && e.shield);
      e.sh.material.opacity = .22 + Math.sin(t * 6) * .08;
    }
    if (T.boss) {
      const bl = "GITHUB · FASE " + e.bp + (B2 ? (e.shield ? " · ESCUDO" : " · ¡ESPADA!") : "");
      const bc = B2 ? (e.shield ? "#44ccff" : "#33ff88") : B3 ? "#ff2020" : "#ff7700";
      if (e.lb !== bl) {
        e.lb = bl;
        $("#boss span").textContent = bl;
        $("#bossb").style.setProperty("background", bc, "important");
      }
    }
    e.g.lookAt(pos.x, e.g.position.y, pos.z);
    e.body.rotation.y += dt * .8;
    if (e.rings) {
      e.rings.forEach((r, j) => r.rotation[j ? "y" : "x"] += dt * (1 + j) * (B3 ? 3 : 1));
    }
    if (!e.ch && !(B2 && !e.shield)) {
      e.cd -= dt * (B3 ? 2 : rg ? 1.5 : 1);
      if (e.cd <= 0) {
        attack(e, dist);
        e.cd = T.cd[0] + Math.random() * (T.cd[1] - T.cd[0]);
      }
    }
    e.fl -= dt;
    e.mat.emissive.setHex(e.fl > 0 ? 0xffffff : (B2 && !e.shield) ? 0x00aa66 : (e.ch === 1 || e.cd < .4) ? 0xff2200 : (rg || B3) ? 0x660000 : 0x330000);
    e.g.scale.setScalar(T.sz * (.85 + .15 * e.hp / e.max));
    e.bar.scale.x = 4 * Math.max(.02, e.hp / e.max);
    if (dist < 1.6 + T.sz && !(B2 && !e.shield)) {
      hurt(30 * dt);
    }
  }
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i];
    if (b.hm) {
      b.v.lerp(pos.clone().sub(b.m.position).normalize().multiplyScalar(b.sp), Math.min(1, b.hm * dt));
    }
    b.m.position.addScaledVector(b.v, dt);
    b.life -= dt;
    if (b.m.position.distanceTo(pos) < b.r) {
      hurt(b.dmg);
      b.life = 0;
    }
    if (b.life <= 0 || Math.abs(b.m.position.x) > 40 || Math.abs(b.m.position.z) > 40 || b.m.position.y < 0) {
      scene.remove(b.m);
      bolts.splice(i, 1);
    }
  }
  for (let i = waves.length - 1; i >= 0; i--) {
    const w = waves[i];
    w.r += 20 * dt;
    w.m.scale.set(w.r, w.r, 4);
    if (!w.hit && Math.abs(Math.hypot(pos.x - w.x, pos.z - w.z) - w.r) < 1.4 && pos.y < 2.6) {
      w.hit = true;
      hurt(25);
    }
    if (w.r > 62) {
      scene.remove(w.m);
      waves.splice(i, 1);
    }
  }
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    const q = r.m.position;
    q.addScaledVector(r.v, dt);
    r.life -= dt;
    if (r.life <= 0 || q.y < .15 || Math.abs(q.x) > 39.5 || Math.abs(q.z) > 39.5 || PIL.some(([x, z]) => Math.abs(q.x - x) < 2.2 && Math.abs(q.z - z) < 2.2 && q.y < 9) || enemies.some(e => e.g.position.distanceTo(q) < 1.6 * e.T.sz)) {
      explode(q.clone());
      scene.remove(r.m);
      rockets.splice(i, 1);
    }
  }
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.v.y -= 24 * dt;
    p.m.position.addScaledVector(p.v, dt);
    if (p.m.position.y < .08) {
      p.m.position.y = .08;
      p.v.set(0, 0, 0);
    }
    p.life -= dt;
    if (p.life <= 0) {
      scene.remove(p.m);
      parts.splice(i, 1);
    }
  }
  for (let i = tracers.length - 1; i >= 0; i--) {
    tracers[i].t -= dt;
    if (tracers[i].t <= 0) {
      scene.remove(tracers[i].l);
      tracers.splice(i, 1);
    }
  }
  for (let i = orbs.length - 1; i >= 0; i--) {
    const o = orbs[i];
    const q = o.m.position;
    o.life -= dt;
    const dx = pos.x - q.x;
    const dy = pos.y - q.y;
    const dz = pos.z - q.z;
    const dd = Math.hypot(dx, dy, dz);
    if (hp < 100 && dd < 7) {
      const k = Math.min(1, 18 * dt / Math.max(dd, .01));
      q.x += dx * k;
      q.y += dy * k;
      q.z += dz * k;
      o.v.set(0, 0, 0);
    } else {
      o.v.y -= 20 * dt;
      q.addScaledVector(o.v, dt);
      if (q.y < .45) {
        q.y = .45;
        o.v.set(0, 0, 0);
      }
      q.x = Math.max(-38, Math.min(38, q.x));
      q.z = Math.max(-38, Math.min(38, q.z));
    }
    if (hp < 100 && dd < 1.4) {
      hp = Math.min(100, hp + ORB_HEAL);
      snd(600, 1200, .15, "sine", .06);
      feed("+" + ORB_HEAL + " VIDA · ORBE");
      scene.remove(o.m);
      orbs.splice(i, 1);
      continue;
    }
    o.m.visible = o.life > 3 || Math.floor(o.life * 6) % 2 === 0;
    o.m.scale.setScalar(1 + Math.sin(t * 6 + i) * .12);
    if (o.life <= 0) {
      scene.remove(o.m);
      orbs.splice(i, 1);
    }
  }

  let ri = 0;
  RK.forEach((q, i) => {
    if (style >= q[0]) {
      ri = i;
    }
  });
  style = Math.max(0, Math.min(3600, style - (8 + ri * 14) * dt));
  peak = Math.max(peak, style);
  const nx = RK[ri + 1] ? RK[ri + 1][0] : 3600;
  const q = RK[ri];
  const rl = $("#rl");
  rl.textContent = q[1];
  $("#rank").style.color = rl.style.color = q[2];
  $("#rb").style.width = ((style - q[0]) / (nx - q[0]) * 100) + "%";
  $("#hpn").textContent = Math.ceil(hp);
  $("#hpb").style.width = hp + "%";
  document.querySelectorAll("#stam u").forEach((u, i) => u.className = stam >= i + 1 ? "f" : "");
  $("#hurt").style.opacity = hurtA;
}

function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, clock.getDelta());
  const t = clock.elapsedTime;
  ring.rotation.z += dt * .15;
  if (running && !dead && document.pointerLockElement === cv) {
    update(dt, t);
  }
  ren.render(scene, cam);
}
loop();

addEventListener("mousemove", e => {
  if (document.pointerLockElement !== cv) {
    return;
  }
  yaw -= e.movementX * .0022;
  pitch = Math.max(-1.5, Math.min(1.5, pitch - e.movementY * .0022));
});
addEventListener("mousedown", e => {
  if (document.pointerLockElement !== cv) {
    return;
  }
  if (e.button === 0) {
    mouse = true;
  } else if (e.button === 2) {
    swing();
  }
});
addEventListener("contextmenu", e => {
  if (document.pointerLockElement === cv) {
    e.preventDefault();
  }
});
addEventListener("mouseup", () => mouse = false);
addEventListener("keydown", e => {
  if (!running) {
    return;
  }
  keys[e.code] = true;
  if (/^Digit[1-5]$/.test(e.code)) {
    setW(+e.code[5] - 1);
  }
  if (e.code === "Space") {
    e.preventDefault();
  }
  if (e.code === "KeyF" && !e.repeat && document.pointerLockElement === cv) {
    swing();
  }
  if ((e.code === "ShiftLeft" || e.code === "ShiftRight") && !e.repeat && stam >= 1 && dashT <= 0 && document.pointerLockElement === cv && !dead) {
    stam -= 1;
    dashT = .18;
    snd(200, 900, .15, "triangle", .05);
    const w = V(-Math.sin(yaw), 0, -Math.cos(yaw)).multiplyScalar((keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0)).add(V(Math.cos(yaw), 0, -Math.sin(yaw)).multiplyScalar((keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0)));
    if (!w.lengthSq()) {
      w.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    }
    dashV.copy(w.normalize().multiplyScalar(38));
    vel.set(0, 0, 0);
  }
});
addEventListener("wheel", e => {
  if (running && document.pointerLockElement === cv) {
    setW((wi + (e.deltaY > 0 ? 1 : 4)) % 5);
  }
});
addEventListener("keyup", e => keys[e.code] = false);
document.addEventListener("pointerlockchange", () => {
  const l = document.pointerLockElement === cv;
  mouse = false;
  if (l) {
    $("#pause").style.display = "none";
  } else if (running && !dead) {
    renderReg();
    $("#pause").style.display = "flex";
  }
});
const lock = () => cv.requestPointerLock();
$("#resume").onclick = () => {
  if (cleared) {
    $("#pause").style.display = "none";
    startLevel(curLevel);
  } else if (levelDone) {
    $("#pause").style.display = "none";
    startLevel(curLevel + 1);
  } else {
    lock();
  }
};
$("#chg").onclick = () => {
  running = false;
  $("#pause").style.display = "none";
  $("#hud").style.display = "none";
  $("#menu").style.display = "flex";
  renderMenu();
};
$("#resp").onclick = () => {
  dead = false;
  hp = 100;
  pos.set(0, 1.7, 34);
  vel.set(0, 0, 0);
  $("#dead").style.display = "none";
  lock();
};

const card = p => {
  const im = (p.images || []).filter(Boolean);
  return `<div class="rc"><h3>${esc(p.title)}</h3><small style="color:#888">ID ${esc(p.itsonId)}</small><div class="tg">${techs(p)}</div><p>${esc(p.description)}</p>${p.repository ? `<a href="${esc(p.repository)}" target="_blank" rel="noopener">${esc(p.repository)}</a>` : ""}${im.length ? `<div class="sh">${im.map(u => `<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="" onerror="this.parentNode.remove()"></a>`).join("")}</div>` : ""}</div>`;
};
const rkL = i => RK[i][1].length > 3 ? "P" : RK[i][1];


function levelKey(i) {
  if (i >= projects.length) {
    return "boss";
  }
  const p = projects[i];
  return String(p._id ?? p.id ?? p.title);
}

function rankIdx() {
  let ri = 0;
  RK.forEach((q, i) => {
    if (peak >= q[0]) {
      ri = i;
    }
  });
  return ri;
}

function saveBest(key, r) {
  if (best[key] === undefined || r > best[key]) {
    best[key] = r;
  }
  try {
    localStorage.setItem(SK, JSON.stringify(best));
  } catch (e) {
  }
}
try {
  best = JSON.parse(localStorage.getItem(SK) || "{}") || {};
} catch (e) {
  best = {};
}

function levelClear() {
  levelDone = true;
  peak = Math.max(peak, style);
  lvRank = rankIdx();
  saveBest(levelKey(curLevel), lvRank);
  bolts.forEach(b => scene.remove(b.m));
  bolts = [];
  feed("¡NIVEL COMPLETADO!");
  snd(300, 900, .6, "triangle", .1);
  style += 300;
  setTimeout(() => {
    if (levelDone && running && !dead) {
      document.exitPointerLock();
    }
  }, 1500);
}

function renderReg() {
  const bossL = curLevel >= projects.length;
  const p = projects[curLevel];
  const R = $("#reg");
  if (cleared) {
    $("#ptitle").textContent = "JEFE ELIMINADO";
    $("#resume").textContent = "JUGAR DE NUEVO";
    R.innerHTML = projects.length ? projects.map(card).join("") : "<p>¡Derrotaste a GitHub!</p>";
  } else if (levelDone) {
    const r = RK[lvRank];
    $("#ptitle").innerHTML = `NIVEL COMPLETADO <span style="color:${r[2]}">${rkL(lvRank)}</span>`;
    $("#resume").textContent = "SIGUIENTE NIVEL";
    R.innerHTML = card(p);
  } else {
    $("#ptitle").textContent = "PAUSA";
    $("#resume").textContent = "CONTINUAR";
    R.innerHTML = bossL ? '<div class="rc lock"><h3>GITHUB</h3><p>Derrota al jefe para terminar.</p></div>' : `<div class="rc lock"><h3>NIVEL 1-${curLevel + 1} · ??? BLOQUEADO</h3><p>Elimina a todos los enemigos para revelar la información del proyecto.</p></div>`;
  }
}

function renderMenu() {
  const n = projects.length + 1;
  let h = "";
  for (let i = 0; i < n; i++) {
    const bossL = i === projects.length;
    const p = projects[i];
    const b = best[levelKey(i)];
    const lock = LOCK_LEVELS && i > 0 && best[levelKey(i - 1)] === undefined;
    const rk = b !== undefined && RK[b] ? `<div class="rk" style="color:${RK[b][2]}">${rkL(b)}</div>` : '<div class="rk" style="color:#555">—</div>';
    const sub = bossL ? "Jefe de 3 fases" : ((p.technologies || []).slice(0, 3).map(esc).join(" · ") || `${Math.min(9, 4 + i)} enemigos`);
    h += `<button class="lc${bossL ? " boss" : ""}${lock ? " lock" : ""}" data-i="${i}"><small>${bossL ? "FINAL" : "NIVEL 1-" + (i + 1)}</small>${rk}<h3>${bossL ? "GITHUB" : esc(p.title)}</h3><p>${sub}</p></button>`;
  }
  $("#lv").innerHTML = h;
}

function startLevel(i) {
  curLevel = i;
  levelDone = false;
  peak = 0;
  lvKills = 0;
  lvTotal = 0;
  clearOrbs();
  swordCd = 0;
  swordT = 0;
  bossState = 0;
  clearTimeout(bt);
  waves.forEach(w => scene.remove(w.m));
  waves = [];
  rockets.forEach(r => scene.remove(r.m));
  rockets = [];
  bolts.forEach(b => scene.remove(b.m));
  bolts = [];
  enemies.forEach(e => scene.remove(e.g));
  enemies = [];
  $("#boss").style.display = "none";
  $("#codex").innerHTML = "";
  $("#dead").style.display = "none";
  $("#pause").style.display = "none";
  setW(0, true);
  lastW = -1;
  cleared = false;
  dead = false;
  hp = 100;
  style = 0;
  dashT = 0;
  stam = 3;
  pos.set(0, 1.7, 34);
  vel.set(0, 0, 0);
  yaw = 0;
  pitch = 0;
  if (i >= projects.length) {
    $("#kills").textContent = "NIVEL FINAL";
    bossState = 1;
    startBoss();
  } else {
    const p = projects[i];
    const n = Math.min(9, 4 + i);
    lvTotal = n;
    for (let j = 0; j < n; j++) {
      spawn(p, j, n, TY[(j + i) % 5]);
    }
    $("#kills").textContent = `ENEMIGOS 0/${n}`;
    feed(`NIVEL 1-${i + 1}: ${p.title}`);
  }
  $("#menu").style.display = "none";
  $("#hud").style.display = "block";
  running = true;
  clock.getDelta();
  lock();
  setTimeout(() => {
    if (document.pointerLockElement !== cv && running && !dead) {
      renderReg();
      $("#pause").style.display = "flex";
    }
  }, 500);
}

$("#lv").onclick = e => {
  const b = e.target.closest(".lc");
  if (b && !b.classList.contains("lock")) {
    startLevel(+b.dataset.i);
  }
};
$("#retry").onclick = loadProjects;
loadProjects();
