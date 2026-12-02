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
