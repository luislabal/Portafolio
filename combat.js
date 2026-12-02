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
