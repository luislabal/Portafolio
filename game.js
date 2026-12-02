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

const RK = [[0, "D", "#9aa"], [150, "C", "#6cf"], [350, "B", "#7f7"], [650, "A", "#fd3"], [1000, "S", "#f93"], [1500, "SS", "#f55"], [2200, "SSS", "#f3a"], [3000, "ULTRAKILL", "#f00"]];

function updatePlayer(dt) {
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
}

function updateEnemies(dt, t) {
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
}

function updateBolts(dt) {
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
}

function updateWaves(dt) {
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
}

function updateRockets(dt) {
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
}

function updateParticles(dt) {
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
}

function updateTracers(dt) {
  for (let i = tracers.length - 1; i >= 0; i--) {
    tracers[i].t -= dt;
    if (tracers[i].t <= 0) {
      scene.remove(tracers[i].l);
      tracers.splice(i, 1);
    }
  }
}

function updateOrbs(dt, t) {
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
}

function updateStyleHud(dt) {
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

function update(dt, t) {
  updatePlayer(dt);
  updateEnemies(dt, t);
  updateBolts(dt);
  updateWaves(dt);
  updateRockets(dt);
  updateParticles(dt);
  updateTracers(dt);
  updateOrbs(dt, t);
  updateStyleHud(dt);
}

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
loadProjects();
