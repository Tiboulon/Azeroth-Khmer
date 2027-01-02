// Ambiance sonore : musique selon le lieu, ambiance de fond, effets, et la voix khmère toujours au-dessus.
// - Musique en mode « moments » (par défaut) : un passage, puis un silence de 1 à 3 min ; les combats de boss,
//   les champs de bataille et le raid jouent en continu. Mode « boucle » : toujours. Mode « coupée ».
// - Quand une voix khmère parle, musique et ambiance baissent ; pendant un exercice d'écoute, la musique se tait.
// Les morceaux sont composés par tools/compose_music.py (synthèse, aucun échantillon extérieur).

let ctx = null, bus = null;
// Réglages natifs : la musique est jouée un peu en dessous du curseur ; les ambiances de fond sont coupées pour l'instant
// (gardées pour plus tard : passer AMB_ON à true les rallume partout, curseur compris)
export const AMB_ON = false;
const MUSIC_K = .7;
// Ambiances coupées… sauf là où elles sont seules (leçons, examen) : elles y restent, en sourdine
const AMB_SOLO = .6;
// Musique seulement dans les menus (Bastion, carte, entrée de donjon). Passer FOCUS à false rend leur musique aux combats.
const FOCUS = true;
const SET = { music: .45, amb: .35, sfx: .8, voice: 1, mode: 'moments' };
const ST = { scene: null, music: null, amb: null, listen: false, voice: false, timer: null, buffers: {} };
if (typeof window !== "undefined") window.__azkAudio = ST;   // test : état du son

// Lieu → morceau et ambiance ; « fight » = joue en continu même en mode moments
const SCENES = {
  bastion: { m: 'bastion', a: 'amb-tavern' }, map: { m: 'quest', a: 'amb-forest' }, lesson: { m: null, a: 'amb-forest', aK: .6, focus: true },
  dungeon: { m: 'dungeon', a: 'amb-crypt' }, elite: { m: 'dungeon', a: 'amb-forest', fight: true, focus: true }, boss: { m: 'boss', a: 'amb-crypt', fight: true, focus: true },
  bg: { m: 'bg', a: null, fight: true, focus: true },
  // champs de bataille : leur propre musique, même en mode concentration (le combat s'y regarde, sans question)
  'bg-wsg': { m: 'bg-wsg', a: null, fight: true }, 'bg-ab': { m: 'bg-ab', a: null, fight: true }, 'bg-angkor': { m: 'bg-angkor', a: null, fight: true }, 'bg-av': { m: 'bg-av', a: null, fight: true }, raid: { m: 'raid', a: 'amb-sea', fight: true, focus: true },
  // raidlore : récit du raid entre les épreuves, la musique joue ; coupée dès que l'épreuve reprend
  raidlore: { m: 'raid', a: 'amb-sea', fight: true }, exam: { m: null, a: 'amb-sea', aK: .5, focus: true }, quiet: { m: null, a: null }, study: { m: null, a: null, focus: true }
};

export function audioCtx() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    const g = () => { const n = ctx.createGain(); n.connect(ctx.destination); return n; };
    bus = { music: g(), amb: g(), sfx: g() };
    // garde-fou des effets : quand plusieurs se superposent, un limiteur les retient au lieu de les laisser saturer (.6 compense le gain ajouté par le compresseur)
    try { const cp = ctx.createDynamicsCompressor(), out = ctx.createGain(); cp.threshold.value = -10; cp.knee.value = 6; cp.ratio.value = 14; cp.attack.value = .003; cp.release.value = .16; out.gain.value = .6; bus.sfx.disconnect(); bus.sfx.connect(cp).connect(out).connect(ctx.destination); } catch { }
    applyGains(0);
    // le son ne démarre qu'après un geste de l'utilisateur (iPhone)
    const unlock = () => { ctx.resume?.(); if (ST.scene && !LIVE.size) setScene(ST.scene, true); };
    ['pointerdown', 'touchend', 'keydown'].forEach(e => addEventListener(e, unlock, { once: true, passive: true }));
    // fermeture ou mise en arrière-plan : on éteint en douceur avant de suspendre, sinon l'iPhone coupe en pleine onde (craquement)
    const hush = () => { if (!bus || ctx.state !== 'running') return; const t = ctx.currentTime; Object.values(bus).forEach(n => { n.gain.cancelScheduledValues(t); n.gain.setValueAtTime(n.gain.value, t); n.gain.linearRampToValueAtTime(0, t + .06); }); clearTimeout(ST.hush); ST.hush = setTimeout(() => ctx.suspend?.(), 90); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); else { clearTimeout(ST.hush); ctx.resume?.().then?.(() => applyGains(.6)); } });
    addEventListener('pagehide', hush);
  }
  return ctx;
}
export const sfxBus = () => (audioCtx(), bus?.sfx || ctx?.destination);

// Réglages (Options) : volumes 0..1 et mode de la musique
export function audioSettings(s) { Object.assign(SET, s || {}); if (ctx) { applyGains(.3); if (SET.mode === 'off') stopMusic(1); else if (ST.scene && !ST.music && !ST.resting && !LIVE.size) setScene(ST.scene, true); } return { ...SET }; }
function applyGains(ramp = .4) {
  if (!ctx || !bus) return;
  const t = ctx.currentTime, duck = ST.voice ? .22 : 1;
  // garde-fou : en leçon, exercice, combat ou examen, le canal musique est fermé, quoi qu'il reste en train de jouer
  const m = SET.mode === 'off' || ST.listen || ST.study || (FOCUS && SCENES[ST.scene]?.focus) ? 0 : SET.music * MUSIC_K * duck, sc = SCENES[ST.scene] || {};
  const a = SET.amb * (AMB_ON ? 1 : AMB_SOLO) * (ST.voice ? .35 : 1) * (ST.listen ? .5 : 1) * (sc.aK || 1);
  [[bus.music, m], [bus.amb, a], [bus.sfx, SET.sfx]].forEach(([n, v]) => { n.gain.cancelScheduledValues(t); n.gain.setTargetAtTime(v, t, Math.max(.01, ramp / 3)); });
}
// La voix khmère (élément <audio> de core.js) : la musique s'efface pendant qu'elle parle
export function voiceState(on) { ST.voice = on; applyGains(on ? .15 : .9); }
export const voiceVolume = () => SET.voice;
// Exercice d'écoute ou compréhension orale : silence musical, ambiance très basse
// Panneau d'apprentissage ouvert par-dessus un menu (alphabet, grimoire, lexique) : la musique se tait le temps qu'il reste ouvert
export function study(on) { ST.study = Math.max(0, (ST.study || 0) + (on ? 1 : -1)); applyGains(on ? .25 : 1.2); }
export function listening(on) { if (ST.listen === on) return; ST.listen = on; applyGains(on ? .25 : 1.2); }

async function buffer(name) {
  if (ST.buffers[name]) return ST.buffers[name];
  const r = await fetch(`audio/music/${name}.mp3`); if (!r.ok) throw new Error(name);
  const b = await ctx.decodeAudioData(await r.arrayBuffer());
  return (ST.buffers[name] = b);
}
// Tous les morceaux de musique encore vivants : on les coupe TOUS en changeant de lieu
// (avant, un morceau « oublié » pouvait continuer sous le suivant, d'où des musiques superposées)
const LIVE = new Set(); if (typeof window !== 'undefined') window.__azkLive = LIVE;   // test
function play(name, out, { loop = true, fade = 1.5, gain = 1, ended = null } = {}) {
  const g = ctx.createGain(); g.gain.value = 0; g.connect(out);
  const src = ctx.createBufferSource(); src.loop = loop; src.connect(g);
  const node = { name, src, g, stop(f = 1.5) { if (node.dead) return; node.dead = true; LIVE.delete(node); const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, f / 3); try { src.stop(t + f + .1); } catch { } setTimeout(() => { try { g.disconnect(); } catch { } }, (f + .5) * 1000); } };
  if (out === bus.music) LIVE.add(node);
  src.onended = () => { LIVE.delete(node); if (!node.dead) { node.dead = true; ended?.(); } };
  buffer(name).then(b => { if (node.dead) return; src.buffer = b; src.start(); g.gain.setTargetAtTime(gain, ctx.currentTime, fade / 3); }).catch(() => { LIVE.delete(node); });
  return node;
}
function stopMusic(f = 1.5) { clearTimeout(ST.timer); ST.timer = null; ST.music = null; [...LIVE].forEach(n => n.stop(f)); }

// Changer de lieu : fondu enchaîné vers le nouveau morceau et la nouvelle ambiance
export function setScene(name, force = false) {
  const prev = ST.scene; ST.scene = name; ST.study = 0;
  // même si l'iPhone a mis le son en pause (changement d'appli, écran verrouillé, voix), on applique le lieu : sinon la musique d'avant reprendrait au retour
  if (!audioCtx()) return;
  // Concentration : en leçon, exercice, combat ou examen, ni musique ni ambiance, seulement les effets sonores
  const sc = (FOCUS && SCENES[name]?.focus ? SCENES.quiet : SCENES[name]) || SCENES.quiet, was = (FOCUS && SCENES[prev]?.focus ? SCENES.quiet : SCENES[prev]) || {};
  if (force || sc.a !== was.a || !ST.amb) { ST.amb?.stop(2); ST.amb = sc.a && (AMB_ON || !sc.m) ? play(sc.a, bus.amb, { fade: 2.5 }) : null; }
  // en pause « moments » sur ce même morceau : on respecte le silence
  const keep = !force && ((ST.music && ST.music.name === sc.m) || (ST.resting && ST.resting === sc.m && !sc.fight && SET.mode === 'moments'));
  if (keep) [...LIVE].forEach(n => { if (n !== ST.music) n.stop(1.5); });   // un seul morceau à la fois
  if (!keep) {
    stopMusic(1.8); ST.resting = null;
    if (sc.m && SET.mode !== 'off') startMusic(sc);
  }
  applyGains(.8);
}
function startMusic(sc) {
  const continuous = SET.mode === 'loop' || sc.fight;
  // moments : un passage, puis une pause de 1 à 3 minutes, et le morceau revient.
  // La fin du passage est donnée par le son lui-même (onended), pas par une minuterie : si l'iPhone met le son en pause,
  // la minuterie continuait et croyait le morceau fini alors qu'il jouait encore, et on en relançait un second par-dessus.
  const node = ST.music = play(sc.m, bus.music, { loop: continuous, fade: 2.5, ended: continuous ? null : () => {
    if (ST.music !== node) return; ST.music = null; ST.resting = sc.m;
    ST.timer = setTimeout(() => { ST.resting = null; if (SCENES[ST.scene]?.m === sc.m && !(FOCUS && SCENES[ST.scene]?.focus) && SET.mode === 'moments' && !LIVE.size) startMusic(sc); }, (60 + Math.random() * 120) * 1000);
  } });
}
// Petite fanfare (victoire, défaite) par-dessus une musique qui s'efface un instant
export function jingle(name) {
  if (!audioCtx() || SET.mode === 'off') return;
  const t = ctx.currentTime; bus.music.gain.setTargetAtTime(SET.music * MUSIC_K * .15, t, .1);
  const n = play(name, bus.sfx, { loop: false, fade: .05, gain: Math.min(1, SET.music * MUSIC_K * 1.6 + .2) });
  setTimeout(() => { n.stop(.5); applyGains(1.5); }, 4300);
}

// iPhone : Safari ignore user-scalable=no dans une page ; on refuse donc le geste de zoom lui-même
['gesturestart', 'gesturechange', 'dblclick'].forEach(e => document.addEventListener(e, x => x.preventDefault(), { passive: false }));
