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
