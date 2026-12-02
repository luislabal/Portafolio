const API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";
const ID = "268492";

async function getPublicProjects(itsonId) {
  const res = await fetch(`${API_BASE}/publicProjects/${itsonId}`);
  if (!res.ok) throw new Error("Error al obtener proyectos");
  return res.json();
}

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
const BOSS_MULT = 3;
const KILL_HEAL = 15;
const ORB_CHANCE = .01;
const ORB_HEAL = 20;
const SWORD_DMG = 6;
const MAX_ORBS = 12;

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
