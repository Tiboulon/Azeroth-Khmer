// Création de personnage en quatre étapes (camp, peuple, classe, voix), arrivée dans Azeroth, et changement de peuple.
// Les peuples, leurs dons et leurs scènes sont dans data/wow/classes.json ; les effets des dons sont dans game.js et main.js.
import { canonBtn } from './canon.js';
import { herLine, D, S, newChar, saveLocal, racesFor, raceName, clsName, useCampaign, money, levelOf, costume } from './game.js';
import { heritage, ngChar, ngArm } from './ng.js';
import { legLines } from './legs.js';
import { playScene, rFace } from './rival.js';
import { $, $$, esc, speak, hasAudio, sfx } from './core.js';
import { kmHTML } from './ex.js';
import { icon, banner } from './icons.js';
import { zoneArt } from './bgart.js';
import { portrait } from './portraits.js';

let UI = {};
export const setCreateUI = o => { UI = o; };
const app = document.getElementById('app');
const ic = (n, color, size = 22) => icon(n, { frame: false, size, color });
const RA = () => D.classes.races, CL = () => D.classes.classes;
const POSE = { human: 'f', dwarf: 'm', nightelf: 'f', gnome: 'f', orc: 'm', tauren: 'm', troll: 'f', undead: 'm' };   // les portraits montrés avant de choisir sa voix
export const face = (c, size) => portrait({ race: c.race, sex: c.sex, fac: c.faction, look: costume(c) ? { acc: costume(c) } : undefined }, `peuple-${c.race}-${c.sex}`, { size });
const look = (r, size, sex) => portrait({ race: r, sex: sex || POSE[r] }, `peuple-${r}-${sex || POSE[r]}`, { size });
const le = n => (/^[AEÉIOUH]/.test(n) ? 'l\'' : 'le ') + n;
const steps = n => `<div class="mksteps">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`;
const giftHTML = r => `<div class="mkgift" style="--g:${r.col}"><div class="sk">${ic(r.ico, r.col, 34)}<div><h3>${esc(r.don)}</h3><span class="small muted">Sa force : ${esc(r.skill.toLowerCase())}</span></div></div><ul>${r.pts.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`;
const heroHTML = (id, sex) => { const r = RA()[id]; return `<div class="mkhero">${zoneArt(r.art)}<div class="face">${look(id, 132, sex)}</div><div class="tx"><b>${esc(sex === 'f' ? r.nameF : r.name)}</b><button class="mksay" data-line><span class="km">${esc(r.km)}</span> ${ic('speaker', '#ffd24a', 18)}</button><small>${esc(r.fr)}</small></div></div>`; };
const railHTML = (L, on) => `<div class="mkrail">${L.map(id => `<button data-race="${id}" class="${id === on ? 'on' : ''}">${look(id, 58)}<span><b>${esc(RA()[id].name)}</b><br>${esc(RA()[id].skill)}</span></button>`).join('')}</div>`;
const FORMS3 = [['e_bear', '#d99a6a', 'Ours', 'les mots et la lecture : tu encaisses et tu te soignes'], ['tiger', '#ffb03a', 'Félin', 'les phrases et la grammaire : tu frappes fort'], ['w_moon', '#9fc8ff', 'Sélénien', 'l\'écoute : tu frappes deux fois']];

// ng : { o: l'ancien héros, trial } pour la Nouvelle Partie+ (camp opposé, l'écriture et les réglages sont repris)
export function create(ng) {
  ng = ng?.o ? ng : null;
  const s = { step: 1, f: ng ? (ng.o.faction === 'A' ? 'H' : 'A') : null, r: null, k: null, sex: null, read: ng ? 'ng' : null, name: '', mode: null };
  const say = () => { const r = RA()[s.r]; if (hasAudio(r.km)) speak(r.km, { voice: (s.sex || POSE[s.r]) === 'm' ? 'm' : 'f' }); };
  const go = n => { s.step = n; draw(); scrollTo(0, 0); };
  const back = () => s.step === 1 ? (ng ? UI.enter() : UI.select()) : go(s.step - 1);
  const page = (title, right, body, btn, ok) => {
    app.innerHTML = `<div class="mk">${steps(s.step)}<div class="mktop"><button class="btn ghost small" data-back>←</button><h2>${title}</h2><span class="small muted">${right}</span></div>${body}</div><div class="bstick"><button class="btn block pgo" data-go ${ok ? '' : 'disabled'}>${btn}</button></div>`;
    $('[data-back]').onclick = back;
  };
  function draw() {
    if (s.f) document.body.dataset.f = s.f;
    if (s.step === 1 && ng) return ngStep(s, ng, page, draw, () => { s.r = s.r || D.classes.factions[s.f].races[0]; go(2); say(); });
    if (s.step === 1) {
      const card = f => { const F = D.classes.factions[f]; return `<button class="mkfac ${s.f === f ? 'on' : ''}" data-fac="${f}">${zoneArt(F.capital)}<span class="emb">${banner(f, { width: 52 })}</span><span class="tx"><b>${F.name}</b><span class="fr4">${F.races.map(r => `<span>${look(r, 48)}<i>${esc(RA()[r].skill)}</i></span>`).join('')}</span><small>${f === 'A' ? 'Royaumes de l\'Est : Mortemines, Prison, Gnomeregan' : 'Kalimdor : Ragefeu, Cavernes des Lamentations, Tranchebauge'}</small></span></button>`; };
      page('Ton camp', '', card('A') + card('H'), s.f ? `Rejoindre ${s.f === 'A' ? 'l\'Alliance' : 'la Horde'}` : 'Choisis un camp', s.f);
      $$('[data-fac]').forEach(b => b.onclick = () => { if (s.f !== b.dataset.fac) { s.f = b.dataset.fac; s.r = s.k = null; } sfx('tap'); const y = scrollY; draw(); scrollTo(0, y); });
      $('[data-go]').onclick = () => { s.r = s.r || D.classes.factions[s.f].races[0]; go(2); say(); };
    }
    if (s.step === 2) {
      const L = D.classes.factions[s.f].races, r = RA()[s.r];
      page('Ton peuple', D.classes.factions[s.f].name, heroHTML(s.r) + railHTML(L, s.r) + giftHTML(r) + `<p class="small muted center">Le don ajoute un plus. Toutes les leçons restent les mêmes pour tous les peuples.</p>`, `Choisir ${esc(le(r.name))}`, true);
      $$('[data-race]').forEach(b => b.onclick = () => { s.r = b.dataset.race; if (!RA()[s.r].classes.includes(s.k)) s.k = null; const y = scrollY; draw(); scrollTo(0, y); say(); });
      $('[data-line]').onclick = say; $('[data-go]').onclick = () => go(3);
    }
    if (s.step === 3) {
      const r = RA()[s.r], C = s.k && CL()[s.k];
      page('Ta classe', esc(r.name), `<div class="mkcls">${r.classes.map(k => { const x = CL()[k]; return `<button data-cls="${k}" style="--c:${x.color}" class="${s.k === k ? 'on' : ''}">${icon(x.gi, { size: 42, color: x.color, bg: x.bg })}<span><b>${esc(x.name)}</b><small>${esc(x.why[0])}</small></span></button>`; }).join('')}</div>
        ${C ? `<div class="mkgift" data-cdesc style="--g:${C.color}"><div class="sk">${ic(C.ability.icon || 'sp_' + C.ability.id, C.color, 34)}<div><h3>${esc(C.name)}</h3><span class="small muted">${esc(C.why[1])}</span></div></div>${s.k === 'druid' ? `<ul class="fm">${FORMS3.map(([i, col, n, t]) => `<li>${ic(i, col, 20)} <span><b>${n}</b> : ${t}.</span></li>`).join('')}</ul>` : ''}<p><b>${esc(C.ability.name)}.</b> ${esc(C.ability.desc)}</p>${s.k === 'druid' ? '' : `<p class="muted">${esc(C.passive)}</p>`}</div>` : ''}
        <p class="small muted center">Au niveau 8, tu choisiras une spécialité parmi deux.</p>`, C ? `Devenir ${esc(C.name.toLowerCase())}` : 'Choisis une classe', C);
      $$('[data-cls]').forEach(b => b.onclick = () => { s.k = b.dataset.cls; sfx('tap'); draw(); $('[data-cdesc]')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
      $('[data-go]').onclick = () => go(4);
    }
    if (s.step === 4) {
      const r = RA()[s.r], C = CL()[s.k], R = [['none', 'Pas du tout', 'L\'app montre la prononciation en lettres latines, et les dictées deviennent des choix.'], ['learn', 'J\'apprends', 'Un chapitre d\'écriture avant chaque unité. La prononciation reste affichée jusqu\'au dernier.'], ['yes', 'Oui', 'Tout en khmer, sans prononciation. La zone d\'écriture reste cachée.']];
      page('Ta voix', `${esc(r.name)} ${esc(C.name.toLowerCase())}`, `<p class="small muted">En khmer, « oui » ne se dit pas de la même façon selon la personne qui parle. Ton héros répondra avec cette voix dans les dialogues.</p>
        <div class="mktwo">${[['m', 'បាទ', 'Je parle comme un homme'], ['f', 'ចាស', 'Je parle comme une femme']].map(([x, km, t]) => `<button class="mkopt ${s.sex === x ? 'on' : ''}" data-sex="${x}">${look(s.r, 72, x)}<span class="km">${km}</span><small>${t}</small></button>`).join('')}</div>
        ${ng ? '' : `<h3>Tu lis le khmer ?</h3><div class="mklst">${R.map(([id, t, d]) => `<button class="mkopt ${s.read === id ? 'on' : ''}" data-read="${id}"><b>${t}</b><small>${d}</small></button>`).join('')}</div>`}
        ${(['none', 'learn'].includes(s.read) || ng?.o.opts?.translit) && s.r === 'dwarf' ? `<p class="mkwarn">${ic('w_quill_ink', '#e8a068', 20)} <span>Tant que la prononciation est affichée, tes dictées deviennent des choix : le don des Nains y marche une fois sur deux.</span></p>` : ''}
        <h3>Ton nom</h3><input class="inp" id="nm" maxlength="16" placeholder="Nom du héros" autocomplete="off" value="${esc(s.name)}">`, 'Entrer dans Azeroth', false);
      const ready = () => { $('[data-go]').disabled = !(s.sex && s.read && s.name.trim().length > 1); }, re = () => { const y = scrollY; draw(); scrollTo(0, y); };
      $$('[data-sex]').forEach(b => b.onclick = () => { s.sex = b.dataset.sex; re(); speak(s.sex === 'm' ? 'បាទ' : 'ចាស', { voice: s.sex }); });
      $$('[data-read]').forEach(b => b.onclick = () => { s.read = b.dataset.read; sfx('tap'); re(); });
      $('#nm').oninput = e => { s.name = e.target.value; ready(); }; ready();
      $('[data-go]').onclick = async () => {
        if (ng) {
          const c = ngChar(ng.o, { name: s.name.trim(), race: s.r, cls: s.k, sex: s.sex, mode: s.mode }, ng.trial);
          S.chars.push(c); S.cur = c.id; useCampaign(c); ngArm(c); saveLocal(); UI.mode(c); await playScene(c, 'ch1'); return UI.enter();
        }
        const c = newChar(s.name.trim(), s.f, s.k, s.r, s.sex);
        c.scriptSkip = s.read !== 'learn'; c.opts.translit = s.read !== 'yes'; if (s.read === 'learn') c.learn = 1; c.arrived = 1;
        S.chars.push(c); S.cur = c.id; saveLocal(); await arrival(c); UI.enter();
      };
    }
  }
  draw();
}

// Nouvelle Partie+, première page : le Rival, ce qu'on emporte, et la langue de l'aventure
function ngStep(s, ng, page, draw, next) {
  const o = ng.o, H = heritage(o), nB = Object.values(H.bastion).reduce((a, v) => a + v, 0), li = (i, col, b, t) => `<li>${ic(i, col, 24)}<span><b>${b}</b><span class="small muted">${t}</span></span></li>`, pl = (n, a) => `${n} ${a}${n > 1 ? 's' : ''}`;
  const L = [li('w_sword', '#6fb0ff', 'Une arme de famille', 'elle grandit avec toi, toujours au niveau d\'un bon objet bleu'),
    H.words && li('sp_glyph', '#e8c36a', `Ta Stèle : ${pl(H.words, 'mot')}`, 'commune aux deux héros'), li('coins', '#ffd24a', `${money(H.copper)}`, 'une prime, selon ta note au DELK'),
    nB && li('lantern', '#ffd24a', 'Ton Bastion, lampes éteintes', `ses ${pl(nB, 'niveau')} sont gardés : une plaque à relire par unité, et tout se rallume sans rien payer`), H.honor && li('pvp', '#ff9a7a', `${H.honor} points d'honneur`, 'la moitié des tiens'),
    (H.titles.length || H.mounts.length) && li('crown', '#c9a0ff', [H.titles.length && pl(H.titles.length, 'titre'), H.mounts.length && pl(H.mounts.length, 'monture')].filter(Boolean).join(' et '), 'tout ce que tu as gagné'), H.her && li('garden', '#6fd08a', `Ton Arbre d'Héritage : ${esc(herLine(H.her.t.l).name)}`, 'adulte, avec +5 % d\'XP. Les lettres de l\'acte 2 y grefferont une seconde lignée'), ...(ng.trial ? [] : legLines(o, li))].filter(Boolean);
  page('Nouvelle Partie+', ng.trial ? 'essai' : '', `<div class="mkhero" style="height:270px">${zoneArt(RA()[o.race].art, { night: true })}<div class="face" style="top:16px"><div class="rvfig"><i class="aura"></i>${rFace(o, 128)}</div></div><div class="tx"><b>${esc(o.name)}</b><small>Niveau ${levelOf(o.xp).level}. ${o.sex === 'f' ? 'Elle était ton héroïne. Elle sera ta Rivale.' : 'Il était ton héros. Il sera ton Rival.'}</small></div></div>
    <p>C'Thun est mort en emportant les mots de ${esc(o.name)}. Dans le camp d'en face, une nuit, un village brule. Tu en es la seule personne vivante.</p><p class="small muted">Acte 1 : dix unités, plus denses, avec des élites et des donjons héroïques. Acte 2 : ses lettres, et les raids. ${esc(o.name)} reste jouable.</p>
    <h3>Ce que tu emportes</h3><ul class="nglist">${L.join('')}</ul>
    <h3>La langue de l'aventure</h3><div class="mklst">${UI.modes().map(m => `<button class="mkopt ${s.mode === m.id ? 'on' : ''}" data-mode="${m.id}" style="text-align:left"><b style="color:${m.c}">${esc(m.name)}</b><small>${{ classic: 'Consignes, histoire et explications en français, sous le khmer.', assist: 'Comme en Classique, mais les consignes et les réponses des exercices sont en khmer.', hard: 'Leçons et histoire en khmer, sans traduction ni prononciation. Règles du jeu en français.' }[m.id]}${m.id === 'classic' ? '' : ` <span class="muted">${m.id === 'assist' ? '+10' : '+25'} % d'XP et d'or.</span>`}</small></button>`).join('')}</div><p class="small muted center">Modifiable à tout moment dans les Options.</p>`, s.mode ? 'Choisir mon peuple' : 'Choisis un mode', s.mode);
  $$('[data-mode]').forEach(b => b.onclick = () => { s.mode = b.dataset.mode; sfx('tap'); const y = scrollY; draw(); scrollTo(0, y); });
  $('[data-go]').onclick = next;
}

// L'arrivée : une grande figure du peuple accueille le héros, trois phrases en khmer, une à la fois
export function arrival(c) {
  const r = RA()[c.race], A = r.scene, ctx = { translit: c.opts.translit };
  return new Promise(ok => {
    let i = -1;
    const say = n => { const [km] = A.lines[n]; if (hasAudio(km, A.npc.sex)) speak(km, { voice: A.npc.sex }); };
    app.innerHTML = `<div class="mkarr">${zoneArt(r.art)}<div class="who">${portrait(A.npc, A.who, { size: 128 })}<b>${esc(A.who)}</b></div><div class="lines"><p class="intro">${esc(A.intro)}</p>${canonBtn('race', c.race, A.who, { label: 'Canon ou inventé ?' })}</div><div class="bstick"><button class="btn block pgo" data-nx>Écouter</button><button class="btn ghost block" data-sk>Passer</button></div></div>`;
    const end = () => ok();
    $('[data-sk]').onclick = end;
    $('[data-nx]').onclick = () => {
      if (++i >= A.lines.length) return end();
      const [km, fr] = A.lines[i], d = document.createElement('div'); d.className = 'ln'; d.innerHTML = `<button class="say sm" data-l="${i}">${ic('speaker', '#ffd24a', 20)}</button><div>${kmHTML(km, ctx)}<small>${esc(fr)}</small></div>`;
      $('.mkarr .lines').append(d); d.querySelector('[data-l]').onclick = e => say(+e.currentTarget.dataset.l); d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); say(i);
      if (i === A.lines.length - 1) { $('[data-nx]').textContent = 'Partir à l\'aventure'; $('[data-sk]').remove(); } else $('[data-nx]').textContent = 'Continuer';
    };
    scrollTo(0, 0);
  });
}

// Changer de peuple (une fois, héros d'avant la v0.97) et de voix (quand on veut)
export function identity(c, free) {
  const L = racesFor(c); let r = c.race;
  const draw = () => {
    app.innerHTML = `<div class="mk"><div class="mktop"><button class="btn ghost small" data-back>←</button><h2>${free ? 'Ton peuple' : 'Ta voix'}</h2><span class="small muted">${esc(clsName(c))}</span></div>${heroHTML(r, c.sex)}
      ${free ? railHTML(L, r) + giftHTML(RA()[r]) + `<p class="small muted center">Seuls les peuples qui ont ta classe sont là, comme dans Classic. Ton niveau, ton sac et tes progrès ne changent pas. Ce choix ne se fait qu'une fois.</p>` : ''}
      <div class="mktwo">${[['m', 'បាទ', 'Je parle comme un homme'], ['f', 'ចាស', 'Je parle comme une femme']].map(([x, km, t]) => `<button class="mkopt ${c.sex === x ? 'on' : ''}" data-sex="${x}"><span class="km">${km}</span><small>${t}</small></button>`).join('')}</div></div>
      <div class="bstick"><button class="btn block pgo" data-go>${free ? (r === c.race ? `Rester ${esc(raceName(c).toLowerCase())}` : `Devenir ${esc((c.sex === 'f' ? RA()[r].nameF : RA()[r].name).toLowerCase())}`) : 'C\'est bien ma voix'}</button></div>`;
    const keep = () => { const y = scrollY; draw(); scrollTo(0, y); }, say = () => speak(RA()[r].km, { voice: c.sex });
    $('[data-back]').onclick = () => UI.enter(true); $('[data-line]').onclick = say;
    $$('[data-race]').forEach(b => b.onclick = () => { r = b.dataset.race; keep(); say(); });
    $$('[data-sex]').forEach(b => b.onclick = () => { c.sex = b.dataset.sex; saveLocal(); keep(); speak(c.sex === 'm' ? 'បាទ' : 'ចាស', { voice: c.sex }); });
    $('[data-go]').onclick = async () => {
      if (!free) return UI.enter(true);
      const moved = r !== c.race;
      if (moved && await UI.modal(`<h2>${esc(RA()[r].name)} ?</h2><p>Tu ne pourras plus changer ensuite.</p>`, [{ t: 'Réfléchir', c: 'ghost' }, { t: 'Oui' }]) !== 1) return;
      c.race = r; delete c.raceFree; saveLocal(); sfx('lvl'); await arrival(c); UI.enter(true);
    };
  };
  draw(); scrollTo(0, 0);
}
