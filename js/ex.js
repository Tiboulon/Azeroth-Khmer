// Moteur d'exercices : chaque type rend son interface et appelle ctx.done(ok, info)
import { $, $$, esc, shuffle, normKm, ansKm, looseKm, typedDiff, isKm, translit, markFinder, LETTER, speak, sayWord, speakSeq, stopSeq, hasAudio } from './core.js';
import { icon } from './icons.js';
import { writePad } from './write.js';
import { portrait } from './portraits.js';
import { canonTag, whoMark, mark } from './canon.js';

// Réponse tapée fausse : le champ laisse place à la réponse du joueur, fautes surlignées, et à la bonne juste dessous
function showFaults(inp, answers) {
  const d = typedDiff(inp.value, answers); if (!d) return;
  const line = (L, c) => L.map(([x, bad]) => bad ? `<mark class="${c}">${esc(x)}</mark>` : esc(x)).join('');
  inp.hidden = true; inp.insertAdjacentHTML('afterend', `<div class="tpd"><small>Toi</small><p class="km" lang="km">${line(d.t, 'tpko')}</p><small>Attendu</small><p class="km" lang="km">${line(d.a, 'tpok')}</p><small class="tpn">Les espaces ne comptent pas.</small></div>`);
  const b = inp.parentElement.querySelector('[data-check]'); if (b) b.hidden = true;
  setTimeout(() => inp.nextElementSibling?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);   // le bandeau du bas ne doit pas le cacher
}

// Le nom de celui qui parle et son signe (livre : personnage de Warcraft ; plume : inventé). La réplique, elle, est toujours à nous
const dlgHead = (it, ctx) => { const n = ctx.fac(it.npc) || '', id = (it.key || '').split('.')[0]; if (!n) return ''; const k = whoMark(n); return `<div class="dlgh"><b>${esc(n)}</b>${canonTag(k, 'quest', id, n)}${k === 'c' ? `<span class="cno r" aria-hidden="true">${mark('o', 15)}</span>` : ''}</div>`; };

const KINDS = {
  card: 'Découverte', gram: 'Point de grammaire',
  c: 'Choisis la bonne réponse', g: 'Complète la phrase', l: 'Écoute', num: 'Nombres', dlg: 'Dialogue',
  p: 'Relie les paires', o: 'Remets les mots dans l\'ordre', t: 'Écris en khmer', d: 'Dictée',
  s: 'Classe les mots', e: 'Trouve le mot fautif', sy: 'Assemble la syllabe', wr: 'Écris au doigt', r: 'Lis le document', f: 'Remplis la fiche', cv: 'Écoute la conversation'
};

// Affiche du texte khmer, avec sa translittération : celle de l'item si elle existe,
// sinon la translittération générale quand l'option est active. Jamais sur une phrase mêlée de français.
export function kmHTML(s, ctx, it, isOpt) {
  if (!isKm(s)) return esc(s);
  let tr = '';
  // Phrase mêlée de français (« On te dit « ឆ្ងាញ់ណាស់ » ») : seul le khmer prend la taille et la police du khmer, avec sa translittération juste après lui
  if (/[A-Za-zÀ-ÿ]/.test(s) && !it?.tr?.[s]) {
    return s.split(/([ក-៿][ក-៿​ ?!.,]*[ក-៿?!]|[ក-៿])/).map((p, k) => {
      if (k % 2 === 0) return esc(p);
      const t = ctx?.translit ? translit(p) : '';
      return `<span class="km mx">${esc(p)}</span>${t ? ` <span class="tr tri">(${esc(t)})</span>` : ''}`;
    }).join('');
  }
  if (!(isOpt && it?.hideOptTr)) tr = it?.tr?.[s] ?? (ctx?.translit ? translit(s) || (it?.key?.startsWith?.('exam.') ? LETTER[s] || '' : '') : '');
  return `<span class="km">${esc(s)}</span>${tr ? `<span class="tr">${esc(tr)}</span>` : ''}`;
}
const spk = icon('speaker', { frame: false, size: 26 });

// Texte à faire entendre après la réponse
export function sayOf(it) {
  if (it.say) return it.say;
  if (it.t === 'dlg') return it.a;
  if (it.t === 'o') return it.words.join('');
  if (it.t === 'sy') return it.target;
  if (it.t === 'e') return it.fix;
  if (['c', 'g', 'num'].includes(it.t) && isKm(it.a)) return it.t === 'g' ? it.q.replace('___', it.a) : it.a;
  return '';
}
// Ce que rejoue le bouton 🔊 après la réponse : [texte, voix]. Un exercice d'écoute ou une dictée rend exactement
// l'audio de la première écoute, avec sa voix ; un dialogue rend la réplique entendue, puis la bonne réponse.
export function replayOf(it) {
  if (it.t === 'dlg') return [[it.line, it.v || 'f'], ...(isKm(it.a) ? [[it.a, it.hv || 'f']] : [])];
  const s = sayOf(it);
  return s ? [[s, it.v || 'f']] : [];
}
export function answerText(it) {
  if (it.t === 'o') return it.words.join(' ');
  if (it.t === 't') return it.a[0];
  if (it.t === 'd') return it.say;
  if (it.t === 'e') return it.fix;
  if (it.t === 'sy') return it.target;
  if (it.t === 'f') return it.fields.map(f => `${f.label} : ${f.a[0]}`).join(' · ');
  if (it.t === 'g') return it.q.replace('___', it.a);
  return it.a ?? '';
}

export function renderItem(el, it, ctx) {
  const api = { elim: () => false, kind: it.t };
  const head = `<div class="kind">${esc(KINDS[it.t] || '')}</div>`;
  const R = renderers[it.t] || renderers.c;
  stopSeq();   // la conversation de la question précédente ne déborde pas sur celle-ci
  el.toggleAttribute('data-notr', !ctx.translit || !!it.hideOptTr || !!it.key?.startsWith?.('script.'));   // le filet (js/trnet.js) se tait quand il faut lire
  R(el, it, ctx, api, head);
  return api;
}

function playBtn(text, voice, big) {
  return `<button class="say ${big ? 'big' : ''}" data-say="${esc(text)}" data-voice="${voice || 'f'}" aria-label="Écouter">${spk}</button>`;
}
const playSm = text => `<button class="say sm" data-say="${esc(text)}" aria-label="Écouter">${spk}</button>`;
// Grande lettre ou syllabe en tête de question
function bigBlock(it) {
  if (!it.big) return it.qsay ? `<div class="center">${playBtn(it.qsay)}</div>` : '';
  return `<div class="bigq"><div class="big-letter km">${esc(it.big)}</div>${it.bigTr ? `<div class="tr big">${esc(it.bigTr)}</div>` : ''}${it.qsay ? playBtn(it.qsay) : ''}</div>`;
}
export function wireSay(el) {
  $$('[data-say]', el).forEach(b => b.addEventListener('click', () => {
    const ok = speak(b.dataset.say, { voice: b.dataset.voice, slow: b.dataset.slow === '1' });
    if (!ok) b.closest('.ex')?.querySelector('.noaudio')?.classList.remove('hidden');
  }));
}
function noAudioNote(text, ctx) {
  if (hasAudio(text)) return '';
  return `<div class="noaudio ctx small">🔇 Audio pas encore généré. Lis à la place : ${kmHTML(text, ctx)}</div>`;
}

// Tuiles d'un groupe de lettres : chaque tuile se touche pour l'entendre, le mot exemple aussi
export function tileHTML(t, ctx, i) {
  const wtr = t.subTr || (t.subSay && ctx?.translit ? translit(t.subSay) : '');
  return `<div class="gl${t.cls ? ' ser-' + t.cls : ''}" data-gi="${i}"><button class="glk" data-say="${esc(t.say)}"><span class="km">${esc(t.k)}</span><span class="tr">${esc(t.tr || '')}</span></button>`
    + (t.chips ? `<div class="glc">${t.chips.map(c => `<button class="chip km" data-say="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : '')
    + (t.sub ? `<button class="glw" data-say="${esc(t.subSay)}"><span class="km">${esc(t.sub)}</span>${wtr ? `<span class="tr">${esc(wtr)}</span>` : ''}${t.subFr ? `<span class="gfr">${esc(t.subFr)}</span>` : ''}</button>` : '') + '</div>';
}
export function playGroup(el, tiles) {
  const seq = [], who = [];
  tiles.forEach((t, i) => [t.say, ...(t.chips || []).filter(c => c !== t.say)].forEach(s => { seq.push(s); who.push(i); }));
  const id = el._gid = (el._gid || 0) + 1;
  return speakSeq(seq, k => { if (el._gid === id) $$('.gl', el).forEach(g => g.classList.toggle('on', k >= 0 && +g.dataset.gi === who[k])); });
}
function groupCard(el, it, ctx) {
  const ser = it.group.some(t => t.cls === 'o') && it.group.some(t => t.cls === 'a');
  el.innerHTML = `<div class="ex disc"><div class="kind">Découverte</div><p class="center" style="color:var(--gold);font-weight:600;margin:4px 0 8px">${esc(it.title || '')}</p>
    <div class="center"><button class="btn ghost small" data-all>▶ Tout réécouter</button></div>
    <div class="glgrid">${it.group.map((t, i) => tileHTML(t, ctx, i)).join('')}</div>
    ${ser ? '<p class="small center"><span class="sdot a"></span> série a (« â ») · <span class="sdot o"></span> série o (« ô »)</p>' : ''}
    ${it.note ? `<p class="small">${esc(it.note)}</p>` : ''}<button class="btn block" data-gotit style="margin-top:12px">J'ai compris</button></div>`;
  wireSay(el);
  let stop = null;
  const all = () => { stop?.(); stop = playGroup(el, it.group); };
  $('[data-all]', el).onclick = all;
  setTimeout(() => { if (el.isConnected && $('[data-all]', el)) all(); }, 350);
  $('[data-gotit]', el).onclick = () => { stop?.(); ctx.done(true, { silent: true, skipped: true }); };
}

// Document écrit type DELF (SMS, courriel, affiche, panneau, carte postale)
export function docHTML(d, ctx) {
  const F = v => (ctx.fac && v && typeof v === 'object' ? ctx.fac(v) : v);   // texte propre à la faction : { A, H }
  return `<div class="doc doc-${esc(d.kind || 'note')}"><div class="doclabel">${esc(F(d.label) || '')}</div>${d.from ? `<div class="docfrom"><span>De :</span> ${kmHTML(F(d.from), ctx)}</div>` : ''}${d.title ? `<div class="doct">${kmHTML(F(d.title), ctx)}</div>` : ''}${(d.lines || []).map(l => `<p>${kmHTML(l, ctx)}</p>`).join('')}</div>`;
}
const docTitle = it => it.docTitle ? `<div class="doctitle">${esc(it.docTitle)}</div>` : '';

// Compréhension orale : toutes les questions d'une même conversation sur une seule page.
// On lit d'abord les questions, on lance l'écoute soi-même (bouton qui reste en haut), on répond à tout, puis « Valider ».
// Chaque question reste un exercice à part pour la séance (étoiles, coups au boss) : les réponses des suivantes sont
// gardées ici, et chacune est corrigée à son tour sur la même page.
const CV_PENDING = new Map();
function cvRender(el, it, ctx, api, head) {
  const same = x => x && x.t === 'cv' && (x.lines === it.lines || x.title === it.title);
  const up = ctx.peek ? ctx.peek() : [it];
  const pend = CV_PENDING.get(it);
  // le groupe : la question en cours et les suivantes de la même conversation (celles déjà répondues en attente de correction aussi)
  const grp = [];
  for (const x of up) { if (!same(x)) break; grp.push(x); }
  if (!grp.length) grp.push(it);
  const prev = pend ? pend.before : [];
  const all = [...prev, ...grp];
  const missing = it.lines.some(l => !hasAudio(l.km));
  const optsOf = x => (x._cvOpts = x._cvOpts || shuffle(x.opts));
  const qHTML = (x, k) => `<div class="cvq ${x === it ? 'cur' : ''}" data-cvq="${k}"><p class="prompt"><span class="cvn">${k + 1}.</span> ${esc(x.q)}</p><div class="opts">${optsOf(x).map(o => `<button class="opt" data-v="${esc(o)}">${kmHTML(o, ctx, x, true)}</button>`).join('')}</div></div>`;
  el.innerHTML = `<div class="ex">${head}<div class="small muted">${esc(it.title || '')}</div>
    <div class="cvbar"><button class="btn block" data-cvplay>🔊 Écouter la conversation</button><button class="btn ghost small" data-cvslow>🐢</button></div>
    ${pend ? '' : `<p class="small muted">${all.length > 1 ? `Lis d'abord les ${all.length} questions, puis lance l'écoute quand tu es prêt. ${it.maxPlays ? `Tu as droit à ${it.maxPlays} écoutes.` : 'Tu peux réécouter autant que tu veux.'} Tu peux faire défiler la page pendant l'écoute.` : `Lis d'abord la question, puis lance l'écoute quand tu es prêt.${it.maxPlays ? ` Tu as droit à ${it.maxPlays} écoutes.` : ''}`}</p>`}
    <div class="cvlines ${missing ? '' : 'hidden'}" data-cvtxt>${missing ? '<div class="small muted">🔇 Audio pas encore généré : lis la conversation.</div>' : ''}${it.lines.map((l, k) => `<div class="cvl" data-cvl="${k}"><b>${esc(/[ក-៿]/.test(it.docTitle || '') && l.whok || l.who)}</b> ${kmHTML(l.km, ctx)}</div>`).join('')}</div>
    <div class="cvqs">${all.map(qHTML).join('')}</div>
    ${pend ? '' : `<button class="btn block" data-cvok disabled>${all.length > 1 ? 'Valider mes réponses' : 'Valider'}</button>`}</div>`;
  const play = slow => speakSeq(it.lines.map(l => [l.km, l.v]), k => $$('[data-cvl]', el).forEach((x, n) => x.classList.toggle('on', n === k)), { slow });
  // examen : un nombre d'écoutes limité, compté par document (les questions d'un même document partagent leurs lignes)
  const lim = it.maxPlays, box = it.lines;
  const cvBtns = () => { if (!lim) return; const n = box._plays || 0, b = $('[data-cvplay]', el); b.textContent = n >= lim ? `Écoutes épuisées (${lim}/${lim})` : `🔊 Écouter la conversation · ${n}/${lim}`; [b, $('[data-cvslow]', el)].forEach(x => x.disabled = n >= lim); };
  const go = slow => { if (lim) { if ((box._plays || 0) >= lim) return; box._plays = (box._plays || 0) + 1; cvBtns(); } play(slow); };
  $('[data-cvplay]', el).onclick = () => go();
  $('[data-cvslow]', el).onclick = () => go(true);
  cvBtns();
  const hud = document.querySelector('.hud'); if (hud) $('.cvbar', el).style.top = hud.offsetHeight + 'px';   // sous l'entête qui suit, pas par-dessus
  const blocks = $$('[data-cvq]', el), chosen = all.map(x => CV_PENDING.get(x)?.v ?? null);
  const mark = (k, v) => { const x = all[k]; $$('.opt', blocks[k]).forEach(b => { b.disabled = true; b.classList.remove('sel'); if (b.dataset.v === x.a) b.classList.add('ok'); else if (b.dataset.v === v) b.classList.add('ko'); }); };
  const kCur = all.indexOf(it);
  if (pend) {
    // correction de la question suivante, avec la réponse déjà choisie sur la page
    CV_PENDING.delete(it);
    prev.forEach((x, k) => mark(k, x._cvV));
    blocks.forEach((b, k) => { if (k > kCur) { const v = chosen[k]; $$('.opt', b).forEach(o => { o.disabled = true; o.classList.toggle('sel', o.dataset.v === v); }); } });
    it._cvV = pend.v; mark(kCur, pend.v);
    blocks[kCur].scrollIntoView({ block: 'center', behavior: 'smooth' });
    setTimeout(() => ctx.done(pend.v === it.a, { answer: it.a }), 350);
    return;
  }
  blocks.forEach((b, k) => $$('.opt', b).forEach(o => o.addEventListener('click', () => {
    if (o.disabled) return;
    chosen[k] = o.dataset.v; $$('.opt', b).forEach(x => x.classList.toggle('sel', x === o));
    $('[data-cvok]', el).disabled = chosen.some(v => v == null);
  })));
  $('[data-cvok]', el).onclick = () => {
    if (chosen.some(v => v == null)) return;
    $('[data-cvok]', el).remove();
    // les questions suivantes attendent leur tour, avec leur réponse
    all.forEach((x, k) => { if (k > kCur) CV_PENDING.set(x, { v: chosen[k], before: all.slice(0, k) }); });
    it._cvV = chosen[kCur]; mark(kCur, chosen[kCur]);
    blocks.forEach((b, k) => { if (k > kCur) $$('.opt', b).forEach(o => o.disabled = true); });
    ctx.done(chosen[kCur] === it.a, { answer: it.a });
  };
  api.elim = n => {
    const box = blocks[kCur], wrong = shuffle($$('.opt:not(.gone)', box).filter(x => x.dataset.v !== it.a && !x.disabled));
    const k2 = Math.min(n, wrong.length - 1);
    if (k2 <= 0) return false;
    wrong.slice(0, k2).forEach(x => x.classList.add('gone'));
    return true;
  };
}

const renderers = {
  cv: cvRender,
  // Choix multiples : c, g, l, num, dlg
  c(el, it, ctx, api, head) {
    let top = '';
    if (it.t === 'l') {
      top = `${docTitle(it)}${playBtn(it.say, it.v, true)}<div class="center slowrow"><button class="btn ghost small" data-say="${esc(it.say)}" data-slow="1" data-voice="${it.v || 'f'}">🐢 Plus lentement</button></div>${noAudioNote(it.say, ctx)}<p class="prompt">${esc(it.q || '')}</p>`;
    } else if (it.t === 'cv') {
      // compréhension orale : une conversation entière, lue d'un bloc ; le texte reste caché (sauf sans audio)
      const missing = it.lines.some(l => !hasAudio(l.km));
      top = `${docTitle(it)}<div class="conv"><button class="btn block" data-cvplay>🔊 Écouter la conversation</button>
        <div class="cvlines ${missing ? '' : 'hidden'}" data-cvtxt>${missing ? '<div class="small muted">🔇 Audio pas encore généré : lis la conversation.</div>' : ''}${it.lines.map((l, k) => `<div class="cvl" data-cvl="${k}"><b>${esc(/[ក-៿]/.test(it.docTitle || '') && l.whok || l.who)}</b> ${kmHTML(l.km, ctx)}</div>`).join('')}</div></div><p class="prompt">${esc(it.q)}</p>`;
    } else if (it.t === 'r') {
      top = `${docTitle(it)}${docHTML(it.doc, ctx)}<p class="prompt">${esc(it.q)}</p>`;
    } else if (it.t === 'dlg') {
      top = `<div class="npc"><div class="portrait">${portrait(it._npc || { race: 'human', sex: it.v === 'm' ? 'm' : 'f' }, it._npc?.name || ctx.fac(it.npc), { size: 54 })}</div><div class="bubble">${dlgHead(it, ctx)}${kmHTML(it.line, ctx)} ${playBtn(it.line, it.v)}${it.fr ? `<div class="trline"><button type="button" class="trbtn" data-tr>${icon('w_help', { frame: false, size: 14 })}<span>Traduire</span></button><span class="trtxt hidden" data-trtxt>${esc(it.fr)}</span></div>` : ''}</div></div><p class="prompt">Que réponds-tu ?</p>`;
    } else if (it.t === 'g') {
      const q = esc(it.q).replace('___', '<wbr><span style="display:inline-block;border-bottom:2px solid var(--gold);width:2.6em;height:1em;vertical-align:baseline"></span><wbr>');
      const trq = ctx.translit ? it.q.split('___').map(p => translit(p) || '').join(' ___ ').replace(/\s+/g, ' ').trim() : '';
      top = `<p class="prompt"><span class="km">${q}</span>${trq ? `<span class="tr">${esc(trq)}</span>` : ''}${it.fr ? `<span class="tr trfr" style="font-style:normal">${esc(it.fr)}</span>` : ''}</p>`;
    } else {
      top = `${it.ctx ? `<div class="ctx">${kmHTML(it.ctx, ctx)}</div>` : ''}${bigBlock(it)}<p class="prompt">${kmHTML(it.q, ctx)}</p>`;
    }
    const opts = shuffle(it.opts);
    // grands caractères : seulement si toutes les réponses sont des lettres, des syllabes ou des chiffres (it.gl, js/script.js) ; jamais une seule au milieu des autres
    const big = !it.label && (it.gl || it.opts.every(o => /^[០-៩]{1,4}$/.test(o)) || it.opts.every(o => /^[ក-ឳ]$/.test(o)));
    const sayOpt = o => it.optSay === true ? o : (it.optSay && it.optSay[o]);
    el.innerHTML = `<div class="ex">${head}${top}<div class="opts">${opts.map(o => {
      const b = `<button class="opt${big ? ' glyph' : ''}" data-v="${esc(o)}">${kmHTML(o, ctx, it, true)}${it.label?.[o] ? `<span class="olabel">${esc(it.label[o])}</span>` : ''}</button>`;
      return sayOpt(o) ? `<div class="optrow">${playSm(sayOpt(o))}${b}</div>` : b;
    }).join('')}</div></div>`;
    if (it.maxPlays && it.t === 'l') {
      const lim = it.maxPlays, bs = () => $$('[data-say]', el).filter(b => !b.closest('.opts'));
      const upd = () => { const n = it._plays || 0; bs().forEach(b => b.disabled = n >= lim); const nt = $('[data-plays]', el); if (nt) nt.textContent = n >= lim ? `Écoutes épuisées (${lim}/${lim}).` : `Écoutes : ${n}/${lim}.`; };
      $('.prompt', el)?.insertAdjacentHTML('beforebegin', `<p class="small muted center" data-plays></p>`);
      el.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (!b || b.closest('.opts')) return; if ((it._plays || 0) >= lim) { e.stopImmediatePropagation(); e.preventDefault(); return; } it._plays = (it._plays || 0) + 1; setTimeout(upd); }, true);
      upd();
    }
    wireSay(el);
    $('[data-tr]', el)?.addEventListener('click', e => { e.preventDefault(); $('[data-trtxt]', el).classList.remove('hidden'); e.currentTarget.remove(); });
    if (it.t === 'cv') {
      const play = () => speakSeq(it.lines.map(l => [l.km, l.v]), k => $$('[data-cvl]', el).forEach((x, n) => x.classList.toggle('on', n === k)));
      $('[data-cvplay]', el).onclick = play;
      if (!it.noAuto) setTimeout(play, 300);
    }
    if ((it.t === 'l' && !it.noAuto) || it.t === 'dlg' || it.qsay) setTimeout(() => speak(it.t === 'l' ? it.say : it.t === 'dlg' ? it.line : it.qsay, { voice: it.v || 'f' }), 250);
    let answered = false;
    $$('.opt', el).forEach(b => b.addEventListener('click', () => {
      if (answered) return; answered = true;
      const ok = b.dataset.v === it.a;
      $$('.opt', el).forEach(x => { x.disabled = true; if (x.dataset.v === it.a) x.classList.add('ok'); else if (x === b) x.classList.add('ko'); });
      ctx.done(ok, { answer: it.a });
    }));
    api.elim = n => {
      const wrong = shuffle($$('.opt:not(.gone)', el).filter(x => x.dataset.v !== it.a));
      const k = Math.min(n, wrong.length - 1);
      if (answered || k <= 0) return false;
      wrong.slice(0, k).forEach(x => { x.classList.add('gone'); x.closest('.optrow')?.classList.add('gone'); });
      return true;
    };
  },

  // Paires
  p(el, it, ctx, api, head) {
    const L = shuffle(it.pairs.map((p, i) => ({ s: p[0], i }))), Rt = shuffle(it.pairs.map((p, i) => ({ s: p[1], i })));
    el.innerHTML = `<div class="ex">${head}<div class="pairs" style="--n:${it.pairs.length}"><div class="col">${L.map(x => `<button class="opt" data-side="L" data-i="${x.i}">${kmHTML(x.s, ctx, it, true)}</button>`).join('')}</div><div class="col">${Rt.map(x => `<button class="opt" data-side="R" data-i="${x.i}">${kmHTML(x.s, ctx, it, true)}</button>`).join('')}</div></div></div>`;
    let sel = null, left = it.pairs.length, miss = 0;
    // chiffre ↔ nombre en lettres : entendre l'un donne l'autre. Le son reste seulement quand on apprend (ctx.learn : une quête la première fois, un chapitre d'écriture)
    const mute = !ctx.learn && it.pairs.every(p => p.some(x => /^[០-៩\d\s]+$/.test(x)));
    $$('.opt', el).forEach(b => b.addEventListener('click', () => {
      if (b.disabled) return;
      if (!sel || sel.dataset.side === b.dataset.side) { $$('.opt', el).forEach(x => x.style.outline = ''); sel = b; b.style.outline = '2px solid var(--gold)'; if (!mute && isKm(it.pairs[b.dataset.i][b.dataset.side === 'L' ? 0 : 1])) sayWord(it.pairs[b.dataset.i][b.dataset.side === 'L' ? 0 : 1]); return; }
      if (sel.dataset.i === b.dataset.i) {
        [sel, b].forEach(x => { x.classList.add('ok'); x.disabled = true; x.style.outline = ''; });
        sel = null; left--;
        if (left === 0) ctx.done(miss === 0, { answer: '', miss, note: miss ? `${miss} erreur(s) d'association` : '' });
      } else {
        miss++; ctx.onMiss?.(); [sel, b].forEach(x => { x.classList.add('ko'); x.style.outline = ''; const y = x; setTimeout(() => y.classList.remove('ko'), 400); }); sel = null;
      }
    }));
  },

  // Ordre des mots
  o(el, it, ctx, api, head) {
    const tiles = shuffle(it.words.map((w, k) => ({ w, k })));
    let ans = [];
    el.innerHTML = `<div class="ex">${head}<p class="prompt">${esc(it.fr)}</p><div class="tiles" data-ans></div><div class="tiles" style="border-style:solid" data-bank>${tiles.map(t => `<button class="tile" data-k="${t.k}">${kmHTML(t.w, ctx)}</button>`).join('')}</div><button class="btn block" data-check disabled>Vérifier</button></div>`;
    wireSay(el);
    const A = $('[data-ans]', el), B = $('[data-bank]', el), chk = $('[data-check]', el);
    const draw = () => {
      A.innerHTML = ans.map(k => `<button class="tile" data-a="${k}">${kmHTML(it.words[k], ctx)}</button>`).join('');
      $$('[data-k]', B).forEach(b => b.classList.toggle('used', ans.includes(+b.dataset.k)));
      chk.disabled = ans.length !== it.words.length;
      $$('[data-a]', A).forEach(b => b.onclick = () => { ans = ans.filter(x => x !== +b.dataset.a); draw(); });
    };
    $$('[data-k]', B).forEach(b => b.onclick = () => { if (!ans.includes(+b.dataset.k)) { ans.push(+b.dataset.k); draw(); } });
    chk.onclick = () => {
      chk.disabled = true; $$('button', el).forEach(b => b.disabled = true);
      const ok = ansKm(ans.map(k => it.words[k]).join('')) === ansKm(it.words.join(''));
      ctx.done(ok, { answer: it.words.join(' ') });
    };
  },

  // Saisie libre
  t(el, it, ctx, api, head) {
    el.innerHTML = `<div class="ex">${head}<p class="prompt">${esc(it.q)}</p><input class="inp" lang="km" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ជាភាសាខ្មែរ…"><p class="small muted">Utilise le clavier khmer de ton iPhone.</p><button class="btn block" data-check disabled>Vérifier</button></div>`;
    const inp = $('.inp', el), chk = $('[data-check]', el);
    inp.addEventListener('input', () => chk.disabled = !inp.value.trim());
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && inp.value.trim()) chk.click(); });
    chk.onclick = () => {
      chk.disabled = true; inp.disabled = true;
      const ok = it.a.some(a => ansKm(a) === ansKm(inp.value) || (/[ឣ-ឳ]/.test(a) && looseKm(a) === looseKm(inp.value)));
      if (!ok) showFaults(inp, it.a);
      ctx.done(ok, { answer: it.a[0], typed: inp.value });
    };
    setTimeout(() => inp.focus(), 50);
  },

  // Dictée
  d(el, it, ctx, api, head) {
    el.innerHTML = `<div class="ex">${head}${playBtn(it.say, it.v, true)}<div class="center slowrow"><button class="btn ghost small" data-say="${esc(it.say)}" data-slow="1" data-voice="${it.v || 'f'}">🐢 Plus lentement</button></div>${noAudioNote(it.say, ctx).replace(/<span class="km">.*<\/span>/, '<i>(texte masqué : dictée impossible sans audio, réponse affichée après)</i>')}<input class="inp" lang="km" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Écris ce que tu entends"><button class="btn block" data-check disabled style="margin-top:10px">Vérifier</button></div>`;
    wireSay(el);
    setTimeout(() => speak(it.say, { voice: it.v || 'f' }), 250);
    const inp = $('.inp', el), chk = $('[data-check]', el);
    inp.addEventListener('input', () => chk.disabled = !inp.value.trim());
    chk.onclick = () => { chk.disabled = true; inp.disabled = true; const ok = ansKm(inp.value) === ansKm(it.say); if (!ok) showFaults(inp, it.say); ctx.done(ok, { answer: it.say, typed: inp.value }); };
    if (!hasAudio(it.say)) { chk.disabled = false; chk.textContent = 'Passer (pas d\'audio)'; chk.onclick = () => ctx.done(true, { answer: it.say, note: 'Exercice passé faute d\'audio : il ne compte pas.', skipped: true }); }
  },

  // Tri en catégories
  s(el, it, ctx, api, head) {
    const items = shuffle(it.items.map((x, i) => ({ w: x[0], c: x[1], i })));
    el.innerHTML = `<div class="ex">${head}<p class="prompt small muted">Touche un mot, puis sa catégorie.</p><div class="tiles" data-bank>${items.map(x => `<button class="tile" data-i="${x.i}">${kmHTML(x.w, ctx, it)}</button>`).join('')}</div><div class="cats">${it.cats.map((c, k) => `<div class="cat" data-c="${k}"><h4>${esc(c)}</h4><div class="row wrap" data-in></div></div>`).join('')}</div></div>`;
    let sel = null, left = items.length, miss = 0;
    $$('[data-i]', el).forEach(b => b.onclick = () => { $$('[data-i]', el).forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); });
    $$('.cat', el).forEach(c => c.onclick = () => {
      if (!sel) return;
      const x = it.items[+sel.dataset.i];
      if (x[1] === +c.dataset.c) {
        const t = sel.cloneNode(true); t.classList.remove('sel'); t.classList.add('ok'); t.disabled = true; t.style.pointerEvents = 'none'; $('[data-in]', c).append(t);
        sel.remove(); sel = null; left--;
        if (left === 0) ctx.done(miss === 0, { miss, note: miss ? `${miss} erreur(s) de classement` : '' });
      } else { miss++; ctx.onMiss?.(); c.classList.add('shake'); setTimeout(() => c.classList.remove('shake'), 350); }
    });
  },

  // Mot fautif
  e(el, it, ctx, api, head) {
    el.innerHTML = `<div class="ex">${head}${it.ctx ? `<div class="ctx">${esc(it.ctx)}</div>` : ''}<p class="prompt neg-q" data-ui>❌ Touche le mot <u>FAUX</u>, celui qui <b>ne va pas</b>.</p><div class="tiles" style="border-style:solid">${it.toks.map((w, k) => `<button class="tile" data-k="${k}">${kmHTML(w, ctx)}</button>`).join('')}</div></div>`;
    let done = false;
    $$('[data-k]', el).forEach(b => b.onclick = () => {
      if (done) return; done = true;
      const ok = +b.dataset.k === it.bad;
      $$('[data-k]', el).forEach(x => { x.disabled = true; if (+x.dataset.k === it.bad) x.classList.add(ok ? 'ok' : 'ko'); });
      if (!ok) b.classList.add('ko');
      ctx.done(ok, { answer: it.fix });
    });
  },

  // Carte de découverte (non notée)
  card(el, it, ctx, api) {
    if (it.group) return groupCard(el, it, ctx);
    el.innerHTML = `<div class="ex disc"><div class="kind">Découverte</div><div class="big-letter km">${esc(it.big)}</div>${it.bigTr ? `<div class="tr big center">${esc(it.bigTr)}</div>` : ''}${it.say ? `<div class="center">${playBtn(it.say)}</div>` : ''}
      <p class="center small" style="color:var(--gold)">${esc(it.title || '')}</p>
      <div class="list">${(it.lines || []).map(l => `<div class="item"><div class="row">${playSm(l.km)}<div>${l.emo ? `<span style="font-size:var(--t9)">${l.emo}</span> ` : ''}<span class="km">${esc(l.km)}</span><span class="tr">${esc(l.tr || '')}</span></div></div><span class="small muted" style="text-align:right">${esc(l.fr || '')}</span></div>`).join('')}</div>
      ${it.note ? `<p class="small">${esc(it.note)}</p>` : ''}<button class="btn block" data-gotit style="margin-top:12px">J'ai compris</button></div>`;
    wireSay(el);
    if (it.say) setTimeout(() => speak(it.say), 250);
    $('[data-gotit]', el).onclick = () => ctx.done(true, { silent: true, skipped: true });
  },

  // Point de grammaire (non noté) : la fiche, puis sa question de vérification juste après
  gram(el, it, ctx) {
    el.innerHTML = `<div class="ex">${gramCardHTML(it.g, ctx)}<div class="row" style="gap:8px;margin-top:14px"><button class="btn ghost grow" data-known>Je connais déjà</button><button class="btn grow" data-gotit>J'ai compris</button></div></div>`;
    wireSay(el);
    $('[data-gotit]', el).onclick = () => ctx.done(true, { silent: true });
    $('[data-known]', el).onclick = () => ctx.done(true, { silent: true, skipNext: !!it.withCheck });
  },

  // Fiche à remplir (examen) : chaque case compte, le score est la part de cases justes
  f(el, it, ctx, api, head) {
    if (ctx.translit) return formBank(el, it, ctx, head);
    el.innerHTML = `<div class="ex">${head}<div class="doc doc-form"><div class="doclabel">${esc(it.title || 'Fiche')}</div><p class="small">${esc(it.persona || '')}</p>${it.fields.map((f, k) => `<label class="ffield"><span class="flabel">${kmHTML(f.label, ctx)}<small>${esc(f.fr || '')}</small></span><input class="inp" data-f="${k}" lang="km" autocomplete="off" autocapitalize="off" spellcheck="false"><span class="fans hidden" data-fa="${k}"></span></label>`).join('')}</div><button class="btn block" data-check disabled>Vérifier</button></div>`;
    const ins = $$('[data-f]', el), chk = $('[data-check]', el);
    ins.forEach((inp, k) => {
      inp.addEventListener('input', () => chk.disabled = !ins.some(x => x.value.trim()));
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); (ins[k + 1] || chk).focus(); } });
    });
    chk.onclick = () => {
      chk.disabled = true; let good = 0;
      ins.forEach((inp, k) => {
        const f = it.fields[k], v = inp.value.trim(), ok = !!v && f.a.some(a => ansKm(a) === ansKm(v) || a.toLowerCase() === v.toLowerCase());
        inp.disabled = true; inp.classList.add(ok ? 'ok' : 'ko'); if (ok) good++;
        if (!ok) { const a = $(`[data-fa="${k}"]`, el); a.innerHTML = '→ ' + kmHTML(f.a[0], ctx); a.classList.remove('hidden'); }
      });
      const score = good / ins.length;
      ctx.done(score === 1, { score, answer: good < ins.length ? answerText(it) : '', note: `${good} case${good > 1 ? 's' : ''} juste${good > 1 ? 's' : ''} sur ${ins.length}` });
    };
    setTimeout(() => ins[0].focus(), 50);
  },

  // Assemblage de syllabe (zone d'écriture)
  sy(el, it, ctx, api, head) {
    const parts = shuffle([...it.parts.map((p, k) => ({ v: p, k })), ...(it.extra || []).map((p, k) => ({ v: p, k: 100 + k }))]);
    const show = v => /^[ា-៓]/.test(v) ? '◌' + v : v;
    let ans = [];
    el.innerHTML = `<div class="ex">${head}<p class="prompt">${it.emoji ? `<span style="font-size:var(--t9)">${it.emoji}</span> ` : ''}${esc(it.fr)} ${it.say ? playSm(it.say) : ''}</p><div class="syl km" data-syl></div><div class="tiles" style="border-style:solid">${parts.map(p => `<button class="tile" data-k="${p.k}" data-v="${esc(p.v)}"><span class="km">${esc(show(p.v))}</span>${it.labels?.[p.v] ? `<span class="tr">${esc(it.labels[p.v])}</span>` : ''}</button>`).join('')}</div><div class="row"><button class="btn ghost" data-undo>Effacer</button><button class="btn grow" data-check disabled>Vérifier</button></div></div>`;
    wireSay(el); if (it.say) setTimeout(() => speak(it.say), 250);
    const syl = $('[data-syl]', el), chk = $('[data-check]', el);
    const draw = () => { syl.textContent = ans.map(a => a.v).join(''); $$('[data-k]', el).forEach(b => b.classList.toggle('used', ans.some(a => a.k === +b.dataset.k))); chk.disabled = !ans.length; };
    $$('[data-k]', el).forEach(b => b.onclick = () => { ans.push({ k: +b.dataset.k, v: b.dataset.v }); draw(); });
    $('[data-undo]', el).onclick = () => { ans.pop(); draw(); };
    chk.onclick = () => { $$('button', el).forEach(b => b.disabled = true); ctx.done(normKm(syl.textContent) === normKm(it.target), { answer: it.target }); };
  }
};
// Fiche à remplir sans clavier (translittération active) : une réponse par case, à choisir dans la réserve
function formBank(el, it, ctx, head) {
  const n = it.fields.length, A = it.fields.map(f => f.a[0]), more = shuffle(['បារាំង', 'គ្រូបង្រៀន', 'សៀមរាប', 'សាមសិប', 'បី']).filter(x => !A.includes(x)).slice(0, 2), W = shuffle([...A, ...more]), put = Array(n).fill(null); let sel = null;
  el.innerHTML = `<div class="ex">${head}<div class="doc doc-form"><div class="doclabel">${esc(it.title || 'Fiche')}</div><p class="small">${esc((it.persona || '').replace(/ ?Remplis la fiche en khmer\.?/, ''))}</p>${it.fields.map((f, k) => `<div class="ffield"><span class="flabel">${kmHTML(f.label, ctx)}<small>${esc(f.fr || '')}</small></span><button class="fslot" data-f="${k}"></button><span class="fans hidden" data-fa="${k}"></span></div>`).join('')}</div>
    <p class="small muted center">Touche une réponse, puis sa case.</p><div class="tiles" data-bank style="border-style:solid">${W.map((w, i) => `<button class="tile" data-w="${i}">${kmHTML(w, ctx)}</button>`).join('')}</div><button class="btn block" data-check disabled>Valider la fiche</button></div>`;
  const chk = $('[data-check]', el), S = $$('[data-f]', el), T = $$('[data-w]', el);
  const draw = () => { S.forEach((b, k) => { b.innerHTML = put[k] == null ? '<i>…</i>' : kmHTML(W[put[k]], ctx); b.classList.toggle('on', put[k] != null); b.classList.toggle('hot', sel != null && put[k] == null); }); T.forEach((b, i) => { b.classList.toggle('used', put.includes(i)); b.classList.toggle('sel', sel === i); }); chk.disabled = put.some(x => x == null); };
  T.forEach((b, i) => b.onclick = () => { if (put.includes(i)) return; sel = sel === i ? null : i; if (sel != null) sayWord(W[i]); draw(); });
  S.forEach((b, k) => b.onclick = () => { if (sel != null) { put[k] = sel; sel = null; } else if (put[k] != null) put[k] = null; draw(); });
  chk.onclick = () => {
    chk.disabled = true; let good = 0; [...S, ...T].forEach(b => { b.disabled = true; });
    S.forEach((b, k) => { const f = it.fields[k], ok = f.a.some(a => ansKm(a) === ansKm(W[put[k]])); b.classList.add(ok ? 'ok' : 'ko'); if (ok) good++; else { const a = $(`[data-fa="${k}"]`, el); a.innerHTML = '→ ' + kmHTML(f.a[0], ctx); a.classList.remove('hidden'); } });
    const score = good / n; ctx.done(score === 1, { score, answer: good < n ? answerText(it) : '', note: `${good} case${good > 1 ? 's' : ''} juste${good > 1 ? 's' : ''} sur ${n}` });
  };
  draw();
}
// Écriture au doigt : jamais notée dans la séance (ni erreur, ni étoile perdue), la médaille va à l'Atelier du scribe
renderers.wr = (el, it, ctx, api, head) => {
  el.innerHTML = `<div class="ex">${head}<div data-wpad></div></div>`;
  writePad($('[data-wpad]', el), { mode: it.mode, target: it.target, label: it.label, say: it.target, onDone: () => ctx.done(true, { silent: true, skipped: true }) });
};
['g', 'l', 'num', 'dlg', 'r'].forEach(k => renderers[k] = renderers.c);

/* ---------- Fiches de grammaire (data/grammar.json) ---------- */
const KM_RUN = /[◌ក-៿​]+/g;
// Texte français où les mots khmers deviennent des boutons à écouter (quand le son existe)
export function kmProse(s, plain) {
  return esc(s).replace(KM_RUN, m => !plain && hasAudio(m) ? `<button class="gkw km" data-say="${m}">${m}</button>` : `<span class="km">${m}</span>`);
}
// Met en or les mots grammaticaux de la fiche dans un exemple, sans couper une syllabe ni un mot (markFinder, js/core.js)
function hlKm(km, marks) {
  const ms = [...(marks || [])].sort((a, b) => b.length - a.length), at = markFinder(km);
  let out = '', i = 0;
  while (i < km.length) {
    const m = ms.find(m => at(m, i));
    if (m) { out += `<b class="gm">${esc(m)}</b>`; i += m.length; } else { out += esc(km[i]); i++; }
  }
  return out;
}
function gramTok(t) {
  if (Array.isArray(t)) return `<span class="galt">${t.map(gramTok).join('<span class="gor">ou</span>')}</span>`;
  if (/^\[.*\]$/.test(t)) return `<span class="gslot">${esc(t.slice(1, -1))}</span>`;
  if (isKm(t)) return `<button class="gkm" ${hasAudio(t) ? `data-say="${esc(t)}"` : 'disabled'}><span class="km">${esc(t)}</span>${translit(t) && !translit(t).includes('…') ? `<span class="tr">${esc(translit(t))}</span>` : ''}</button>`;
  return `<span class="gtxt">${esc(t)}</span>`;
}
export function gramCardHTML(g, ctx, theme) {
  const ex = (g.ex || []).map(([km, fr]) => `<div class="gexl">${hasAudio(km) ? playSm(km) : '<span class="gnos"></span>'}<div class="grow"><div class="km">${hlKm(km, [...(g.marks || []), ...(g.gold || [])])}</div>${ctx?.translit && translit(km) ? `<div class="tr">${esc(translit(km))}</div>` : ''}<div class="small muted trfr">${esc(fr)}</div></div></div>`).join('');
  return `<div class="gcard"><div class="ghead">${icon('w_book', { frame: false, size: 18 })} <span><span>Point de grammaire</span>${theme ? ` · <span>${esc(theme)}</span>` : ''}</span></div>
    <h3 class="gtitle">${kmProse(g.title)}</h3>
    <p class="grule">${kmProse(g.rule)}</p>
    ${(g.formulas || []).map(f => `<div class="gform">${f.cap ? `<div class="gcap">${esc(f.cap)}</div>` : ''}<div class="gblocks">${f.b.map(gramTok).join('<span class="gplus">+</span>')}</div></div>`).join('')}
    <div class="gex">${ex}</div>
    ${g.trap ? `<div class="gnote trap"><b>Piège</b> ${kmProse(g.trap)}</div>` : ''}
    ${g.tip ? `<div class="gnote tip"><b>Astuce</b> ${kmProse(g.tip)}</div>` : ''}</div>`;
}
