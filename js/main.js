// Azeroth Khmer — écrans et déroulement des sessions
import { translit, trSyl, $, $$, esc, shuffle, toast, modal, optBtns, floatText, sfx, speak, sayWord, speakSeq, stopSeq, prefetchAudio, audioOfflineState, downloadAllAudio, moveVoices, loadAudioManifest, setTranslit, setFaux, setRepeat, setCustomAudio, encodeHearth, decodeHearth, isKm, hasAudio, normKm, ansKm, keepScroll, segHTML, headCard, lvlPips, ringHTML } from './core.js';
import { allUnits, dishFx, dishEff, fineN, spent, topped, echoPair, profLootAll, npcInfo, metIn, localNpc, bName, atStable, XPK, xpf, curUnit, fightMult, lvlLocked, xpAt, sideXP, earOnly, honorOver, gearOpen, ranksWaiting, chestNeed, chestFull, chestFill, chestCatchUp, VET_CHESTS, raceOf, raceName, clsName, racesFor, raceGift, taurenHp, RACE_XP, RACE_CAP, ORC_DAY, TAUREN_WORD, TAUREN_CAP, VOCAB, GRAM, consumeCraft, craftMats, craftTier, featOpen, useCampaign, wordUnits, moded, modeOf, OWN, D, S, loadData, loadLocal, saveLocal, me, migrate, newChar, levelOf, xpToNext, addXP, rewardXP, starMult, money, item, giveItem, stats, maxHP, critChance, dodgeChance, regenPV, restMax, intBonus, statFx, statFxWith, mainStat, mastery, masteryTxt, STAT_FX, score, poolAll, poolItems, questDone, unitQuestsDone, eliteDone, bossDone, unitDone, unitUnlocked, fac, rollBossLoot, dungeonOf, herHas, herV, herOwn, craftTmp, herTodo, herOpen, herKit, herPacts, raidById, raidUnit, raidDone, raidReady, raidOpen, setCount, setGain, setBonuses, easyItem, heroize, itemStats, ilvl, giveTokens, rankOf, rankName, titled, giveMats, bLevel, bastionLevel, bastionTitle, bastionOpen, bUnlocked, grantFree, unlocksBetween, canAfford, mountOwned, newBoard, rosterMax, recruitInfo, recruitStats, wearer, recruitTalents, promoteCost, canPromote, promote, gramPts, gramOfQuest, gramOfUnit, gramGot, gramTheme, gramForPool, gramForItem, xpGain, restTick, copperMult, trophyXp, bossKills, legendary, recruitDiscount, MISSIONS, dailyOf, mission, mountXp, examSuffix, statW, loginCheck, LOGIN_DAYS, postMult, bgSpoils, bgHonor, talentFx, talentTree, talentPts, talentFree, talentState, learnTalent, titleOptions, talentsOf, talentBranch, respecCost, resetTalents, abilityOf, sellPrice, sellItem, itemWorn, combatTalentPts, syncVoidwalker , profOpen, profLoot, profLootText, consumeDish, activeDish, dishById, isA1, A2_RANK, a2Cur, a2Bonus, part, setPart, partOfUnit, a2Mode, setA2Run, regear, profOf, tokenOver, claimMission, MISSION_CP } from './game.js';
import { setStartUI, startCard, wireStart, startHints, giveCode, reportView } from './start.js';
import { setPaceUI, paceLine, paceOf, rescueView, wirePace } from './pace.js';
import { calm, clock, fadeIn, paceK } from './clock.js';
import { bgArt, zoneArt, gateArt, nightOf } from './bgart.js';
import { fxCanvas, runFx, setFx } from './fx.js';
import { heroUnit, recruitUnit, squads, honorFor, createBattle, pickScenes, choiceMods, pickComp, roleHolder, KEY_SPELLS, KEY_ROUND, MAXR } from './pvp.js';
import { renderItem, kmHTML, sayOf, replayOf, answerText, gramCardHTML, kmProse, wireSay } from './ex.js';
import { CHAPTERS, lessonsOf, lessonItems, chapterTest, chapterRecap, CONS_ROWS, letterLesson, consInfo, vowInfo, dotted, sylRead, solo } from './script.js';
import { icon, banner , emojiIcons } from './icons.js';
import { setScene, listening, jingle, audioSettings, AMB_ON, study } from './audio.js';
import { portrait } from './portraits.js';
import { setCraftUI, teleport, craftView, fairView, craftCardLine, craftBadge, tenueSVG, shut as shutFrame } from './craft.js';
import { setBastionUI, postOn, postNew, postCard, postView, booksOn, booksCard, booksView, warOn, warReady, warCard, warView, warSettle, revOn, revOf, revCard, powOf, TWIST, wordHunt, huntWords, expedOn, expedAway, expedBack, expedCard, expedView, diceOn, diceView, raceOn, raceView, criesOn, cryCard, cryView, cryMods, cryGold, shoutCry, loadCry, workshopHTML, haggleView } from './bastion.js';
import { mountPic, mountSprite } from './ride.js';
import { marketCard, marketLink, marketOn, marketView, matN } from './market.js';
import { setPathUI, pathBarHTML, wirePathBar, pathNews, coach } from './path.js';
import { setMineUI, mineView, koboldHead } from './mine.js';
import { setSetsUI, setCard, setChips, setDelta, setBlock, wireSets, withSets, setTag, squadSets, squadModal, shopSetId } from './sets.js';
import { setMailUI, mailOn, mailView, TOURS } from './facteur.js';
import { setEffortUI, effortOn, effortView, effortCard, effortNeed, effortFrom, effortPut, effortForget, crateBar, crateBack } from './effort.js';
import { memLost, memShare, setMemUI, memView, memItems, memSync, memDue, memTouch, memTier, memOpen, TIERS } from './mem.js';
import { watchUpdates } from './update.js';
import { openReward, G as LG, coin } from './loot.js';
import { setFeatsUI, featsView, featsCard } from './feats.js';
import { canonBtn, canonTag, whoMark, mark } from './canon.js';
import { setLineUI, heritageView, herSub, doorHTML, wireDoor, readFoe, readDone, bossDown, jokerTick, trackPick, tracksLeft, heirTxt, sureTxt } from './lineage.js';
import { souvBox, wireSouv, souvCard, souvView, souvNew } from './souvenirs.js';
import { setRulesUI, rulesView, rulesOn, rulesDue, rulesGift, rulesNew, rulesCount, rulesNote, cover } from './regles.js';
import { setOubliUI, signLv, signReady, signsDue, signWait, signView, signCard, dimHTML, oubliHTML, oubliInfo, oubliCard, homeOn, homeTile, homeHTML, wireHome, homeOf, partReady, guestReady, nightReady, lamps } from './oubli.js';
import { setLegsUI, ngFishHTML, ngBookHTML, wireNgBook, legCard, legNote, wireLegs, legWarn, legSheet, legCount } from './legs.js';
import { bHeal, setProfUI, profView, wireProf, profAttente, firstAidReview, regionHTML, wireRegion, bandageHTML, wireBandage, dungeonFoodHTML, wireDungeonFood, fishSayTexts } from './prof.js';
import { writePad, writeOverlay, onMedal, GLYPHS, MEDALS } from './write.js';
import { create, identity, face, setCreateUI } from './create.js';
import { ngReady, ngChild, ngChar, ngArm, lateCape, sceneAfter, sceneList, duelMech, duelLines, duel2Mech, allyOf, act2, letterDone, baseExam } from './ng.js';
import { letterView } from './letter.js';
import { peView, peOf, peTitle, peOpen, peSt, peDraft, peWords, peUnits, peCount, peBook, PE_COL } from './pe.js';
import { playScene, journalView, rFace } from './rival.js';
import { rvArt, rvShow } from './rvart.js';
import { setPortUI, voyPoster, discover, act3HTML, wireAct3, portView, portCard, boardLine, voyDue, sail } from './port.js';
import { legN, legNext, voyReady, seaLv, seaOpen, palNext, palOf } from './voyage.js';
import { setKmUI, setKmTable } from './kmui.js';
import { setTrNet } from './trnet.js';
import { allClips, putClip, delClip, startRec, stopRec, exportZip, shareOrDownload } from './studio.js';
const clsIcon = (k, size = 44) => icon(k.gi, { size, color: k.color, bg: k.bg });
const ico = (n, o = {}) => icon(n, { size: 44, ...o });

const app = $('#app');
let tab = 'map', bpane = 'bg'; // onglet, volet du Bastion
const REWARD = { 'a1-00.q3': 'q_belt', 'a1-01.q1': 'q_gloves', 'a1-01.q3': 'q_boots', 'a1-01.q4': 'q_cloak', 'a1-01.q5': 'q_helm', 'a1-02.q1': 'q2_bracers', 'a1-02.q2': 'q2_legs', 'a1-02.q4': 'q2_shoulders', 'a1-03.q1': 'q3_belt', 'a1-03.q3': 'q3_gloves', 'a1-03.q5': 'q3_feet',
  'a1-04.q2': 'q4_boots', 'a1-04.q3': 'q4_cloak', 'a1-04.q5': 'q4_gloves', 'a1-05.q1': 'q5_hat', 'a1-05.q3': 'q5_coat', 'a1-05.q5': 'q5_belt', 'a1-06.q1': 'q6_bracers', 'a1-06.q3': 'q6_legs', 'a1-06.q5': 'q6_shoulders',
  'a1-07.q1': 'q7_boots', 'a1-07.q3': 'q7_gloves', 'a1-07.q5': 'q7_cloak',
  'a1-08.q1': 'q8_wrist', 'a1-08.q3': 'q8_belt', 'a1-08.q5': 'q8_head',
  'a1-09.q1': 'q9_shoulders', 'a1-09.q3': 'q9_legs', 'a1-09.q5': 'q9_chest',
  'a1-10.q1': 'q10_head', 'a1-10.q3': 'q10_gloves', 'a1-10.q5': 'q10_boots',
  'a2-01.q1': 'q11_cloak', 'a2-01.q3': 'q11_belt', 'a2-01.q5': 'q11_wrist',
  'a2-02.q1': 'q12_chest', 'a2-02.q3': 'q12_legs', 'a2-02.q5': 'q12_shoulders',
  'a2-03.q1': 'q13_boots', 'a2-03.q3': 'q13_gloves', 'a2-03.q5': 'q13_head',
  'a2-04.q1': 'q14_cloak', 'a2-04.q3': 'q14_belt', 'a2-04.q5': 'q14_wrist',
  'a2-05.q1': 'q15_chest', 'a2-05.q3': 'q15_legs', 'a2-05.q5': 'q15_shoulders',
  'a2-06.q1': 'q16_head', 'a2-06.q3': 'q16_gloves', 'a2-06.q5': 'q16_boots',
  'a2-07.q1': 'q17_cloak', 'a2-07.q3': 'q17_belt', 'a2-07.q5': 'q17_wrist',
  'a2-08.q1': 'q18_chest', 'a2-08.q3': 'q18_legs', 'a2-08.q5': 'q18_shoulders',
  'a2-09.q1': 'q19_head', 'a2-09.q3': 'q19_hands', 'a2-09.q5': 'q19_feet',
  'a2-10.q1': 'q20_cloak', 'a2-10.q3': 'q20_belt', 'a2-10.q5': 'q20_wrist',
  'a2-11.q1': 'q21_chest', 'a2-11.q3': 'q21_legs', 'a2-11.q5': 'q21_shoulders',
  'a2-12.q1': 'q22_head', 'a2-12.q3': 'q22_hands', 'a2-12.q5': 'q22_feet' };
// Acte 3 : une pièce par quête, propre à chaque escale (jamais de préfixe « n: »)
const SEA_REWARD = { 'b1-02.q1': 'b2_neck', 'b1-02.q2': 'b2_shoulder', 'b1-02.q3': 'b2_legs', 'b1-02.q4': 'b2_wrist', 'b1-02.q5': 'b2_chest', 'b1-01.q1': 'b1_ring', 'b1-01.q2': 'b1_hands', 'b1-01.q3': 'b1_waist', 'b1-01.q4': 'b1_feet', 'b1-01.q5': 'b1_cloak' };
// Nouvelle Partie+ : trois quêtes par unité, et les mêmes pièces en version héroïque
const NG_REWARD = { 'a1-01.q1': 'n:q_gloves', 'a1-01.q2': 'n:q_boots', 'a1-01.q3': 'n:q_helm', 'a1-02.q1': 'n:q2_bracers', 'a1-02.q2': 'n:q2_legs', 'a1-02.q3': 'n:q2_shoulders', 'a1-03.q1': 'n:q3_belt', 'a1-03.q2': 'n:q3_gloves', 'a1-03.q3': 'n:q3_feet',
  'a1-04.q1': 'n:q4_boots', 'a1-04.q2': 'n:q4_cloak', 'a1-04.q3': 'n:q4_gloves', 'a1-05.q1': 'n:q5_hat', 'a1-05.q2': 'n:q5_coat', 'a1-05.q3': 'n:q5_belt', 'a1-06.q1': 'n:q6_bracers', 'a1-06.q2': 'n:q6_legs', 'a1-06.q3': 'n:q6_shoulders', 'a1-07.q1': 'n:q7_boots', 'a1-07.q2': 'n:q7_gloves', 'a1-07.q3': 'n:q7_cloak', 'a1-08.q1': 'n:q8_wrist', 'a1-08.q2': 'n:q8_belt', 'a1-08.q3': 'n:q8_head', 'a1-09.q1': 'n:q9_shoulders', 'a1-09.q2': 'n:q9_legs', 'a1-09.q3': 'n:q9_chest', 'a1-10.q1': 'n:q10_head', 'a1-10.q2': 'n:q10_gloves', 'a1-10.q3': 'n:q10_boots' };
for (let i = 1; i < 13; i++) { const id = `a2-${String(i).padStart(2, '0')}`; NG_REWARD[`${id}.n1`] = 'n:' + REWARD[`${id}.q1`]; }   // acte 2 : une quête par lettre
// Quêtes d'A2 terminées avant que leur équipement n'existe (v0.81.0) : donné une seule fois, à l'ouverture suivante
function questGearCatchUp(c) {
  const got = c.qgear = c.qgear || {}, out = [];
  if (c.ng) return;
  Object.entries(REWARD).forEach(([key, k]) => { if (!key.startsWith('a2') || !c.stars?.[key] || got[key]) return; got[key] = 1; const id = rewardKey(c, k); if (!c.inv.includes(id)) { giveItem(c, id); out.push(item(id).name); } });
  if (!out.length) return;
  saveLocal(); setTimeout(() => toast(`🎁 Équipement de quête reçu : <b>${out.length > 4 ? `${out.length} pièces` : out.map(esc).join(', ')}</b>. À voir dans ton sac.`, 6000), 500);
}
// objets propres à une faction : clé + _A / _H
const rewardKey = (c, k) => (k && !item(k) && item(`${k}_${c.faction}`)) ? `${k}_${c.faction}` : k;
const ELITE_REWARD = { 'b1-02': 'elite_b1_02', 'b1-01': 'elite_b1_01', 'a2-12': 'elite_a2_12', 'a2-11': 'elite_a2_11', 'a2-10': 'elite_a2_10', 'a2-09': 'elite_a2_09', 'a2-08': 'elite_a2_08', 'a2-07': 'elite_a2_07', 'a2-06': 'elite_a2_06', 'a2-05': 'elite_a2_05', 'a2-04': 'elite_a2_04', 'a2-01': 'elite_a2_01', 'a2-02': 'elite_a2_02', 'a2-03': 'elite_a2_03', 'a1-00': 'elite_neck', 'a1-01': 'elite_ring', 'a1-02': 'elite2_trinket', 'a1-03': 'elite3_ring', 'a1-04': 'elite4_ring', 'a1-05': 'elite5_neck', 'a1-06': 'elite6_trinket', 'a1-07': 'elite7_ring', 'a1-08': 'elite8_neck', 'a1-09': 'elite9_ring', 'a1-10': 'elite10_ring' };
const PRAISE = ['Bien joué !', 'Parfait !', 'Excellent !', 'Coup réussi !', 'Pour la gloire !', 'Bravo !'];
const starsHTML = n => `<span class="stars">${'★'.repeat(n)}<span class="off">${'★'.repeat(3 - n)}</span></span>`;
const clsOf = c => D.classes.classes[c.cls];

/* ============ Démarrage ============ */
async function boot() {
  emojiIcons();   // émojis du jeu → icônes (statuts, effets, messages), partout à l'affichage
  setLegsUI({ teleport: c => teleport(c, true) }); setCraftUI({ legNote, hudHTML, tabsHTML, wireTabs, prof: () => { tab = 'prof'; hub(); } });
  setPathUI({ rulesDue, rulesNote, rules: async c => { if (await rulesGift(c)) { tab = 'bastion'; bpane = 'bld'; buildingView('library'); rulesView(c); } }, refresh: () => { if (tab === 'map' && me()?.mapPart === 'a2' && me()?.a2?.mode) a2View(); else hub(); }, go: {
    aid: () => { tab = 'prof'; hub(); $('[data-prof="firstaid"]')?.click(); coach('[data-craft]', 'Touche ici pour fabriquer ton premier bandage. Le tissu est offert.'); },
    fish: () => { tab = 'prof'; hub(); $('[data-prof="fishing"]')?.click(); coach('[data-cast]', 'Lance ta ligne, puis touche chaque poisson pour l\'écouter.'); },
    sea: () => { tab = 'prof'; hub(); $('[data-prof="fishing"]')?.click(); coach('[data-artisan]', 'Nat Pagle t\'emmène en mer.'); },
    legs: () => { tab = 'prof'; hub(); legSheet(me()); },
    lake: () => { tab = 'prof'; hub(); $('[data-prof="fishing"]')?.click(); coach('[data-water="lake"]', 'Le lac est là, à côté de la côte.'); },
    aart: () => { tab = 'prof'; hub(); $('[data-prof="firstaid"]')?.click(); coach('[data-triage]', 'Le docteur t\'attend.'); },
    kart: () => { tab = 'prof'; hub(); $('[data-prof="cooking"]')?.click(); coach('[data-kart]', 'Un cuisinier de passage, et trois carnets.'); },
    cook: () => { tab = 'prof'; hub(); $('[data-prof="cooking"]')?.click(); coach('[data-dsh="goujons"]', 'Commence par les goujons croustillants : le poisson est offert.'); },
    mem: () => { tab = 'map'; memView(); coach('[data-go]', 'Une séance courte : douze mots au plus.'); },
    craft: () => { tab = 'prof'; hub(); fairView(me()); },
    effort: () => { tab = 'prof'; hub(); effortView(me()); },
    talents: () => { tab = 'char'; charTab = 'tal'; hub(); scrollTo(0, 0); },
    bastion: () => { tab = 'bastion'; barTab = 'board'; hub(); buildingView('barracks'); coach('[data-cand]', 'Choisis ta première recrue : elle est offerte.'); },
    building: id => { tab = 'bastion'; bpane = 'bld'; hub(); buildingView(id); coach('.upcard', 'Ce qu\'il faut pour le construire. Le bois et la pierre se gagnent dans les quêtes et contre les élites.'); },
    bg: id => { tab = 'bastion'; bpane = 'bg'; bgSel = id; hub(); coach(`[data-bg="${id}"]`, 'Ton jeton est offert. Au combat !'); },
    a2: () => { me().mapPart = 'a2'; saveLocal(); tab = 'map'; a2View(); }, her: () => heritageView(), raids: () => { me().mapPart = 'a2'; saveLocal(); tab = 'map'; a2View(); coach('[data-raid]', 'Le premier raid t\'attend ici.'); }
  } });
  setCreateUI({ select, modal, modes: () => A2_MODES, mode: c => { document.body.dataset.f = c.faction; goPart('a2', c); }, enter: opt => { tab = opt === true ? 'opt' : 'map'; hub(); } });
  setPortUI({ unit: id => { tab = 'map'; unitView(id); }, me, play: (c, id) => playScene(c, id), home: () => { themeOff(); sceneArt = null; ngAct = 3; tab = 'map'; hub(); scrollTo(0, 0); }, page: h => { setScene('bastion'); app.innerHTML = hudHTML(me()) + h + tabsHTML(); wireTabs(); scrollTo(0, 0); }, from: () => tab === 'map' ? 'Carte' : 'Bastion', back: () => { if (tab !== 'map') { tab = 'bastion'; bpane = 'bld'; } hub(); scrollTo(0, 0); },
    building: id => { tab = 'bastion'; bpane = 'bld'; buildingView(id); }, bname: (c, id) => bName(c, id), results: ({ art, ...o }) => { sceneArt = art; return results(o).then(() => { sceneArt = null; }); } });
  setOubliUI({ after: (c, a) => afterDone(c, a), play: (c, id) => playScene(c, id), need: (c, k) => needHTML(c, k), modal, building: id => { tab = 'bastion'; bpane = 'bld'; buildingView(id); }, rest: (c, k) => { const lv = levelOf(c.xp), a = c.rested || 0; c.rested = Math.max(a, Math.min(Math.round(lv.need * restMax(c)), Math.round(a + lv.need * k))); return Math.round(c.rested - a); } });
  setBastionUI({ building: id => { tab = 'bastion'; bpane = 'bld'; buildingView(id); }, gain: (c, k) => score(c, k) - (score(c, c.eq[item(k)?.slot]) || 0),
    unitOf: (c, did) => revUnit(c, did), bossIcon: (did, b) => bossIcon(did, b), bgOpen: c => bgOpenFor(c),
    role: r => recruitInfo(r).S.role, roleIco: (r, size) => roleIco(r, { size, frame: false }), recruit: () => { barTab = 'board'; tab = 'bastion'; bpane = 'bld'; buildingView('barracks'); }, seq: (L, f) => speakSeq(L, f), stopSeq, mats: giveMats, tokens: (c, n) => { const t = giveTokens(c, n); tokenOver(c); return t; },
    xp: (c, n) => { const g = xpGain(c, n), up = addXP(c, n); if (up) { grantFree(c); toast(`Niveau ${levelOf(c.xp).level} !`); sfx('lvl'); } return g.total; },
    rest: (c, k) => { const lv = levelOf(c.xp); if (topped(c)) return 0; const a = c.rested || 0; c.rested = Math.min(Math.round(lv.need * restMax(c)), Math.round(a + lv.need * k)); return Math.max(0, c.rested - a); },
    findGear: c => findLoot(c) });
  setLineUI({ hudHTML, tabsHTML, wireTabs, enter: () => { themeOff(); goPart('a2'); tab = 'map'; }, back: () => { tab = 'map'; me().ng ? hub() : a2View(); }, pond: () => { tab = 'prof'; hub(); $('[data-prof="fishing"]')?.click(); }, opus: () => opusView() });
  setSetsUI({ ico: k => itemIco(k), q: QHEX, nm: (c, w) => w === 'hero' ? c.name : w.name });
  setFeatsUI({ examOpen, raidsOpen, mineOn, effortOn, ico: k => itemIco(k), tr: c => !!c.opts.translit && modeOf(c) !== 'hard' });
  setRulesUI({ goldK: GOLD_K, between: c => betweenPct(c), callBg: c => callBg(c), words: c => libWords(c).length, child: c => ngChild(c), back: () => { tab = 'bastion'; bpane = 'bld'; buildingView('library'); },
    fight: c => { const p = curUnit(c), u = p && D.unitById[p.id] || D.units.filter(x => x.dungeon).at(-1) || null, hp = maxHP(c), d = u && D.dungeons[dungeonOf(c, u)]; if (!u) return { hp, u: null };
      const K = t => { const k = dmgK(u.levels[1], t), a = assaultDmg(t) * k; return { t, err: Math.round(ERR_DMG * k), hold: holdErrors(c, k), miss: Math.round(a), parry: Math.round(a * ASS_CRIT.parried), crit: Math.round(a * ASS_CRIT.missed) }; }, L = d?.bosses;
      return { hp, u: u.elite || L ? u : null, el: !!u.elite, elite: { ...K(ELITE_TIER), n: (u.elite?.n || 10) + hardN(c) }, ...(L ? { boss: K(bossTier(c, { ...u, noHero: true }, L[0])), last: K(bossTier(c, { ...u, noHero: true }, L[L.length - 1])) } : {}) }; } });
  setStartUI({ hero: c => `${raceName(c)} ${clsName(c)}`.toLowerCase() });
  setPaceUI({ quest: (u, q) => startQuest(u, q), mineOn: c => mineOn(c) && (Object.keys(c.errors).length > 0 || !!c.mine), mine: () => { const c = me(); goPart(revPart(c)); mineView(); }, memDue: c => memOpen(c) && !!c.mem && memDue(c).length > 0, mem: () => memView(),
    words: () => { tab = 'bastion'; bpane = 'bld'; hub(); buildingView('library'); $('[data-words]')?.click(); }, rumor: () => { tab = 'bastion'; bpane = 'bld'; hub(); buildingView('inn'); $('[data-rumor]')?.click(); } });
  setMineUI({ enter: () => { goPart(revPart(me())); return me(); }, errItems: c => errItems(c), oldItems: c => oldItems(c), scene: x => setScene(x), home: () => { tab = 'map'; hub(); }, finish: finishMine, good: c => jokerTick(c),
    token: c => bgOpenFor(c) && c.pvp.revDay !== today(), ctx: c => ({ translit: !!c.opts.translit && a2Mode(c) !== 'hard', fac: v => fac(c, v) }), prep: it => { const c = me(); it = heroize(localNpc(c, it), c.faction, c.sex); return c.opts.translit && a2Mode(c) !== 'hard' ? easyItem(it) : it; } });
  setMailUI({ daily: c => !dailyOf(c).rumor, tours: c => +dailyOf(c).rumor || 0, finish: finishMail, building: () => { tab = 'bastion'; bpane = 'bld'; buildingView('inn'); } });
  setMemUI({ enter: c => goPart(c.ng || c.mapPart === 'a2' && c.a2?.mode ? 'a2' : 'a1'), hudHTML, tabsHTML, wireTabs, modal, review: () => review(), back: () => { tab = 'map'; hub(); }, run: items => { goPart(revPart(me())); runSession({ title: 'La Stèle', mode: 'mem', items, onQuit: () => memView(), onEnd: finishMem }); } });
  setEffortUI({ goldK: GOLD_K, home: () => { tab = 'prof'; hub(); } });
  setProfUI({ ngFish: ngFishHTML, ngBook: ngBookHTML, wireNgBook, legCard, legNote, wireLegs, unit: id => { tab = 'map'; unitView(id); }, effortCard, effortView, effortNeed, effortFrom, effortPut, effortForget, crateBar, crateBack, craftView, fairView, craftCardLine, craftBadge, faire: c => faireHTML(c, 'prof'), hudHTML, tabsHTML, hub: () => hub(), review: u => review(u), nextBoss: (c, live) => nextBoss(c, live), wireTabs, levelUp: (c, from, lv) => { grantFree(c); saveLocal(); sfx('lvl'); return lvModal(c, from, lv); } });   // onglet Métiers
  const audioReady = loadAudioManifest(); // en même temps que les données
  try { await loadData(); } catch (e) { app.innerHTML = `<div class="panel">Impossible de charger les données (${esc(e.message)}). Ouvre l'app depuis son adresse web, pas comme fichier local.</div>`; return; }
  setTranslit(D.translit || {}); setFaux(D.grammar?.faux); setRepeat(D.repeat);
  await audioReady;
  await refreshCustom();
  loadLocal(); if (S.chars.some(x => x.xk !== XPK)) try { localStorage.setItem('azk1-avant', localStorage.getItem('azk1')); } catch { }   // copie des héros avant le changement d'échelle de l'XP (XPK, js/game.js)
  S.chars.forEach(migrate); saveLocal();
  // Feuilles du bas (grimoire, alphabet, équipement) : on fige la page derrière, sinon iOS la fait défiler à la place de la feuille
  // (sans passer le body en position fixe : sur iPhone, ça décalait la feuille sous la barre d'état)
  let locked = false;
  new MutationObserver(() => {
    const open = !!document.querySelector('body > .abc-bg');
    if (open === locked) return;
    locked = open;
    document.documentElement.style.overflow = document.body.style.overflow = open ? 'hidden' : '';
  }).observe(document.body, { childList: true });
  // un glissé hors de la zone qui défile ne doit rien faire défiler derrière
  document.addEventListener('touchmove', e => {
    if (!locked) return;
    const sc = e.target.closest?.('.abbody');
    if (!sc || sc.scrollHeight <= sc.clientHeight) e.preventDefault();
  }, { passive: false });
  if (me()) { restTick(me()); saveLocal(); }
  document.addEventListener('visibilitychange', () => {
    const c = me(); if (!c || document.hidden) return; restTick(c); saveLocal();
    // l'app restée ouverte en arrière-plan d'un jour à l'autre : le courrier arrive au retour
    if (!document.body.classList.contains('in-run') && !document.querySelector('.modal-bg')) loginReward(c);
  });
  booting = true;
  me() ? hub() : select();
  watchUpdates(appVer(), () => !!document.querySelector('.tabs') && !document.body.classList.contains('in-run') && !document.querySelector('.modal-bg,.abc-bg,.cro,.stove,.pond,.coach,.wrapfx'));
  setTimeout(tidyVoices, 4000);
  await whatsNew();
  booting = false;
  if (me() && await payDue(me())) hub();
  if (me()) { questGearCatchUp(me()); loginReward(me()); }
}

/* ---- Nouveautés : journal des mises à jour (data/changelog.json, la version la plus récente en tête) ---- */
const VER_KEY = 'azk-ver';
const appVer = () => D.changelog?.[0]?.v || '';
const fmtDate = d => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const logHTML = list => list.map(e => `<div class="chlog"><h3>Version ${esc(e.v)} <span class="small muted">· ${fmtDate(e.date)}</span></h3><b>${esc(e.title)}</b><ul>${e.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
const showLog = (list, title) => modal(`<h2>${title}</h2>${logHTML(list)}`);
function whatsNew() {
  // une seule fois par mise à jour et par appareil ; rien à la toute première installation
  const L = D.changelog || [], cur = appVer(); if (!cur) return;
  let seen = null; try { seen = localStorage.getItem(VER_KEY); localStorage.setItem(VER_KEY, cur); } catch { return; }
  if (seen === cur || (!seen && !S.chars.length)) return;
  const i = seen ? L.findIndex(e => e.v === seen) : -1;
  return showLog(L.slice(0, i > 0 ? Math.min(i, 3) : 3), 'Nouveautés');
}

/* ---- Courrier du jour et coffre de la semaine (à l'ouverture, automatiques) ---- */
let booting = false, loginBusy = false, dueLive = false;   // dueLive : le relevé d'examen est à l'écran, sa récompense suit normalement
const loginTrack = slot => `<div class="logtrack">${LOGIN_DAYS.map((p, i) => `<div class="lday ${i < slot ? 'got' : i === slot ? 'now' : ''}">${i === 6 ? icon('chest', { frame: false, size: 22, color: i <= slot ? '#ffd24a' : '#8a7a5a' }) : `<b>${i + 1}</b>`}<small>${i === 6 ? '×2' : `J${i + 1}`}</small></div>`).join('')}</div>`;
// Récompenses gagnées mais pas encore reçues (app fermée sur l'écran juste avant) : versées à l'ouverture suivante
async function payDue(c) {
  if (!c?.due || loginBusy) return false;
  loginBusy = true;
  try { await results(c.due); } finally { loginBusy = false; }
  return true;
}
async function loginReward(c) {
  if (booting || loginBusy || !c || !D.bastion) return;
  if (dueLive) return;
  if (c.due) { if (await payDue(c)) hub(); return; }
  if (!c.ng && !c.login && Object.keys(c.stars).length + Object.keys(c.script).length < 2) return;   // un nouveau héros découvre d'abord le jeu
  warSettle(c);   // campagne de la semaine passée, gagnée mais jamais réclamée
  const r = loginCheck(c); if (!r) return;
  loginBusy = true; saveLocal();
  const L = c.login, W = r.week, LW = r.late?.war, KR = D.b4?.reward, day7 = r.day.slot === 6, post = bLevel(c, 'post'), names = m => Object.entries(m).filter(([, v]) => v).map(([k, v]) => `${v} × ${D.bastion.materials[k].name.toLowerCase()}`).join(', ');
  const gifts = (g, last) => [LG.cp(c, g.copper, last), g.rest ? LG.rest(c, g.rest, last) : g.full ? LG.full() : 0, g.tokens ? LG.tok(c, g.tokens) : 0, g.over ? LG.over(g.over) : 0].filter(Boolean);
  const late = [r.late?.n && LG.txt('late', 'w_flag_objective', '#8fb0ff', `+${coin(r.late.copper)}`, r.late.n > 1 ? `${r.late.n} missions d'hier, pas réclamées` : 'Une mission d\'hier, pas réclamée', names(r.late.mats)), LW && LG.txt('war', 'g_battle_axe', '#ff9a6a', LW.won ? 'Campagne gagnée !' : 'Ta solde', `« ${esc(LW.name)} », la semaine dernière`, LW.L.join(', '))].filter(Boolean);
  // demain : ce qui attend le héros, calculé comme loginCheck
  const n = (r.day.slot + 1) % 7, lv = levelOf(c.xp), mx = lv.level >= 60, TF = talentFx(c), cpN = Math.round(lv.level * (4 + n) * (n === 6 ? 2 : 1) * r.mult * (mx ? 3 : 1) * (1 + TF.mailK)), mon = new Date(); mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7);
  const steps = [{ art: 'mail', seal: c.faction === 'H' ? '#b3261e' : '#2b5fb8', title: 'Courrier du jour', part: 'courrier', col: '#ffcf5a', sub: `Jour ${r.day.slot + 1} sur 7 · série de ${L.streak} jour${L.streak > 1 ? 's' : ''}${L.best > L.streak ? ` · record ${L.best}` : ''}`, km: day7 ? KR?.week : KR?.day, gains: [...gifts(r.day, !W), ...late] }];
  if (W) steps.push({ art: 'chest', pal: 'wood', emblem: c.faction === 'H' ? 'horde' : 'alliance', title: 'Coffre de la semaine', part: 'coffre', col: '#ffb52e', sub: `Semaine du ${mon.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`, km: KR?.week, gains: gifts(W, true) });
  await openReward({ steps, foot: `${loginTrack(r.day.slot)}<p>Demain, jour ${n + 1} : ${coin(cpN)}${mx ? '' : ` et ${Math.round(LOGIN_DAYS[n] * r.mult * (1 + TF.restK))} % d'un niveau en repos`}.${post || !bastionOpen(c) ? '' : ` Avec ${c.faction === 'H' ? 'un Relais postal' : 'un Bureau de poste'} : moitié plus.`}</p>` });
  loginBusy = false;
  const hud = $('.hud'); if (hud && !document.body.classList.contains('in-run')) { hud.outerHTML = hudHTML(c); const nav = $('.tabs'); if (nav) { nav.outerHTML = tabsHTML(); wireTabs(); } }
}

/* ============ Sélection et création de personnage ============ */
function select() {
  S.cur = null; useCampaign(null); saveLocal(); delete document.body.dataset.f; setA2Run(false); goPart('a1', null);
  app.innerHTML = `
    <div class="center" style="padding-top:8px"><h1 class="logo"><img src="img/logo.webp" width="340" height="318" alt="Azeroth ខ្មែរ"></h1><p class="muted" style="margin-top:0;text-wrap:balance">Apprendre le khmer, du niveau 1 au niveau 60</p></div>
    ${startCard(S.chars.length)}
    <h3>Tes héros</h3><div class="list" style="margin-bottom:16px">
      ${S.chars.length ? S.chars.map(c => { const k = clsOf(c); return `<button class="pcard2" style="--pc:${k.color}" data-pick="${c.id}">${face(c, 54)}<div class="grow"><b style="color:${k.color};font-size:var(--t6)">${esc(c.name)}</b>${c.ng ? '<span class="ngtag">NP+</span>' : ''}<div class="small muted">Niveau ${levelOf(c.xp).level} · ${esc(raceName(c))} ${esc(clsName(c).toLowerCase())} · ${D.classes.factions[c.faction].name}</div></div></button>`; }).join('') : '<p class="muted center">Aucun héros sur cet appareil.</p>'}
    </div>
    <button class="btn block pgo" data-new>Créer un héros</button>
    <button class="btn ghost block" style="margin-top:10px" data-restore>Restaurer avec un code de pierre de foyer</button>`;
  $$('[data-pick]').forEach(b => b.onclick = () => { S.cur = b.dataset.pick; restTick(me()); saveLocal(); tab = 'map'; hub(); });
  $('[data-new]').onclick = create; wireStart();
  $('[data-restore]').onclick = restore;
}

async function restore() {
  const html = `<h2>Pierre de foyer</h2><p class="small">Colle ici le code copié depuis un autre appareil.</p><textarea class="code" id="rc"></textarea><p class="small" id="rerr" style="color:var(--ko)"></p>`;
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal panel gold">${html}<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn ghost" data-x>Annuler</button><button class="btn" data-ok>Restaurer</button></div></div>`;
  document.body.append(bg);
  $('[data-x]', bg).onclick = () => bg.remove();
  $('[data-ok]', bg).onclick = async () => {
    // code d'essai de la Nouvelle Partie+ : à partir du héros le plus avancé, sans attendre la fin de la partie A2
    if (/^\s*rival\s*$/i.test($('#rc', bg).value)) { const o = S.chars.filter(x => !x.ng).sort((a, b) => b.xp - a.xp)[0]; if (!o) return void ($('#rerr', bg).textContent = 'Il faut d\'abord un héros : c\'est lui qui deviendra ton Rival.'); bg.remove(); return startNG(o, true); }
    // code d'essai de l'acte 3 : un héros d'essai, à la fin de la Nouvelle Partie+
    if (/^\s*amarres\s*$/i.test($('#rc', bg).value)) { const o = S.chars.filter(x => !x.ng).sort((a, b) => b.xp - a.xp)[0]; if (!o) return void ($('#rerr', bg).textContent = 'Il faut d\'abord un héros.'); bg.remove(); return seaTrial(o); }
    try {
      const c = migrate(await decodeHearth($('#rc', bg).value));
      if (!c || !c.id || !c.cls) throw new Error('Code illisible.');
      const i = S.chars.findIndex(x => x.id === c.id);
      if (i >= 0) S.chars[i] = c; else S.chars.push(c);
      S.cur = c.id; saveLocal(); bg.remove(); toast(`${esc(c.name)} est de retour en Azeroth.`); tab = 'map'; hub();
    } catch (e) { $('#rerr', bg).textContent = e.message; }
  };
}

/* ============ Studio d'enregistrement ============ */
async function refreshCustom() {
  try { const clips = await allClips(); setCustomAudio(Object.fromEntries(Object.entries(clips).map(([k, v]) => [k, URL.createObjectURL(v.blob)]))); return clips; }
  catch { return {}; }
}
// Trois séries à enregistrer : les consonnes, puis chaque voyelle avec ក (série a) et avec គ (série o),
// c'est-à-dire exactement les syllabes que la zone d'écriture fait entendre.
let studioTab = 'cons';
function studioSets() {
  const V = Object.entries(D.script.vowelInfo);
  return {
    cons: { label: 'Consonnes', hint: 'Enregistre chaque consonne telle qu\'on la nomme : ក « kâ », គ « kô ».',
      rows: D.script.consonants.map(([l, s, tr]) => ({ k: l, tr, sub: `série ${s}` })) },
    va: { label: 'Voyelles · a', hint: 'Chaque voyelle avec ក, une consonne de la série a : កា « ka », កិ « kè », កើ « kaeu »… (◌េះ, qui ne s\'écrit pas avec ក, avec ច : ចេះ « chéh »)',
      rows: V.map(([v, x]) => ({ k: x[2], tr: sylRead(x[2]), v })) },
    vo: { label: 'Voyelles · o', hint: 'Chaque voyelle avec គ, une consonne de la série o : គា « kea », គិ « ki », គើ « keu »… (◌េះ avec ជ : ជេះ « chih »)',
      rows: V.map(([v, x]) => ({ k: x[3], tr: sylRead(x[3]), v })) },
    ind: { label: 'Indépendantes', hint: 'Les mots des voyelles indépendantes, puis les lettres seules. Certains, comme ឮ « lue » ou ឬ « rue », s\'écrivent avec la seule voyelle : la synthèse les prononce mal.',
      rows: [...D.script.independent.map(([w, fr, emo, tr]) => ({ k: w, tr, sub: `${emo} ${fr}` })), ...D.script.independent.filter(x => x[0] !== x[4] && !D.script.noSolo?.includes(x[4])).map(x => ({ k: x[4], tr: x[5], sub: 'la lettre seule (panneau de l\'alphabet)' }))] }
  };
}
async function studioView(keepScroll) {
  setScene('study'); const y = scrollY;
  const c = me(), clips = await refreshCustom();
  const sets = studioSets(), cur = sets[studioTab] || sets.cons;
  const count = set => set.rows.filter(r => clips[r.k]).length;
  const total = Object.keys(clips).length;
  app.innerHTML = hudHTML(c) + `<button class="btn ghost small" data-back>← Options</button><h2>Studio : la voix des lettres</h2>
    <div class="panel small">La voix de synthèse prononce mal les lettres et les syllabes isolées. Tes enregistrements remplacent aussitôt la synthèse sur cet appareil, sauf pour les sons déjà enregistrés sur ordinateur et publiés : ceux-là passent en priorité. Exporte-les ensuite pour qu'ils servent à tout le monde.</div>
    <div class="row" style="gap:6px;margin:10px 0;flex-wrap:wrap">${Object.entries(sets).map(([id, set]) => `<button class="btn small ${id === studioTab ? '' : 'ghost'}" data-set="${id}">${esc(set.label)} · ${count(set)}/${set.rows.length}</button>`).join('')}</div>
    <p class="small">${esc(cur.hint)}</p>
    <p class="small muted">Touche ● pour commencer, ■ pour arrêter (arrêt automatique après 4 secondes).</p>
    <div class="list">${cur.rows.map(({ k, tr, sub, v }) => `<div class="item" style="align-items:center"><div class="row"><span class="km" style="font-size:var(--t10);min-width:56px;text-align:center">${esc(k)}</span><div><b>${esc(tr)}</b><div class="small muted">${v ? `voyelle <span class="km">${esc(v)}</span>` : esc(sub)}</div></div></div>
      <div class="row"><button class="say sm" data-play="${esc(k)}" title="Écouter">${icon('speaker', { frame: false, size: 20 })}</button><button class="btn small ${clips[k] ? 'ghost' : ''}" data-rec="${esc(k)}" style="min-width:48px">●</button>${clips[k] ? `<button class="btn ghost small" data-del="${esc(k)}" title="Effacer">✕</button>` : ''}</div></div>`).join('')}</div>
    <button class="btn block" data-export style="margin-top:14px" ${total ? '' : 'disabled'}>Exporter mes enregistrements (${total}, .zip)</button>
    ${total ? `<button class="btn ghost block" data-wipe style="margin-top:8px">Effacer les ${total} prises gardées sur ce téléphone</button>` : ''}
    <p class="small muted">Confie le fichier exporté à Medivh, l'archimage qui veille sur cette app : il l'ajoutera au dépôt.</p>
    <div class="panel small">🎙️ Avec un vrai micro, sur ordinateur : lance <b>python tools\\enregistreur.py</b> dans le dossier du dépôt. Tu peux y enregistrer ou importer des MP3, et tout va directement dans le dépôt.</div>` + tabsHTML();
  $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; hub(); });
  $('[data-back]').onclick = () => { tab = 'opt'; hub(); };
  $$('[data-set]').forEach(b => b.onclick = () => { studioTab = b.dataset.set; studioView(); });
  $$('[data-play]').forEach(b => b.onclick = () => { const k = b.dataset.play; if (clips[k]) { const a = new Audio(URL.createObjectURL(clips[k].blob)); a.play().catch(() => {}); return; } if (!speak(k)) toast('Pas encore d\'audio pour ce son.'); });
  $$('[data-del]').forEach(b => b.onclick = async () => { await delClip(b.dataset.del); studioView(true); });
  let busy = null;
  $$('[data-rec]').forEach(b => b.onclick = async () => {
    const l = b.dataset.rec;
    if (busy && busy !== l) return toast('Termine d\'abord l\'enregistrement en cours.');
    if (!busy) {
      try { await startRec(); busy = l; b.textContent = '■'; b.classList.remove('ghost'); b.style.background = '#c0392b'; setTimeout(() => { if (busy === l) b.click(); }, 4000); }
      catch (e) { toast(esc(e.message || 'Micro refusé.')); }
    } else {
      busy = null; const blob = await stopRec();
      if (blob && blob.size > 500) { await putClip(l, blob); await refreshCustom(); speak(l); toast(`${l} enregistré.`); }
      studioView(true);
    }
  });
  $('[data-wipe]')?.addEventListener('click', async () => { if (await modal('<h2>Effacer les prises du téléphone ?</h2><p>Les sons publiés dans l\'app (enregistrés sur ordinateur) prendront le relais. Pense à exporter d\'abord celles que tu veux garder.</p>', [{ t: 'Annuler', c: 'ghost' }, { t: 'Effacer' }]) !== 1) return; for (const k of Object.keys(clips)) await delClip(k); toast('Prises du téléphone effacées.'); studioView(); });
  $('[data-export]').onclick = async () => { try { await shareOrDownload(await exportZip()); } catch (e) { toast(esc(e.message)); } };
  scrollTo(0, keepScroll ? y : 0);
}

/* ============ Écran principal ============ */
const calmC = c => { if (!document.body.classList.contains('in-run')) spent(c); return c; };   // hors séance : plats et élixirs finis s'effacent
function hudHTML(c) {
  calmC(c);
  const lv = levelOf(c.xp), k = clsOf(c);
  return `<div class="hud"><div class="row"><div class="grow hudn"><div><span class="name" style="color:${k.color}">${esc(c.name)}</span> <span class="small muted">${seaLv(c) ? `${xpf(Math.floor(c.voy.mi || 0))}<span class="hmi"> milles</span>` : `niv. ${lv.level}`}</span></div><div class="small muted">${k.name}${talentBranch(c) ? ' ' + esc(talentBranch(c).name) : ''}${rankOf(c) ? ` · ${esc(rankName(c, rankOf(c)))}` : ''}</div></div>${bgOpenFor(c) ? `<button class="tokchip" data-tok title="Jetons de bataille">${icon('token', { frame: false, size: 16, color: '#ffd24a' })} ${c.pvp.tokens}/${D.pvp.tokenCap}</button>` : ''}<div class="small hudm">${money(c.copper >= 10000 ? c.copper - c.copper % 100 : c.copper).replace(c.copper >= 10000 ? / <span class="copper-c">0 pc<\/span>/ : /$^/, '')}</div></div><div class="bar xpbar${seaLv(c) ? ' sea' : ''}" title="${seaLv(c) ? 'Milles' : 'XP'}"><i style="width:${seaLv(c) ? (n => n ? Math.min(100, (c.voy.mi - n.from) / (n.at - n.from) * 100) : 100)(palNext(c)) * !!palOf(c) : lv.level >= 60 ? 100 : lv.into / lv.need * 100}%"></i>${c.rested > 0 && lv.level < 60 ? `<b class="rested" style="left:${lv.into / lv.need * 100}%;width:${Math.min(100 - lv.into / lv.need * 100, c.rested / lv.need * 100)}%"></b>` : ''}</div></div>`;
}
function tabsHTML() {
  const c = me(); const T = [['map', 'map', 'Carte'], ['bastion', 'bastion', 'Bastion'], ['char', 'char', 'Héros'], ['bag', 'bag', 'Sac'], ...(c && profOpen(c) ? [['prof', 'anvil', 'Métiers']] : []), ['opt', 'opt', 'Options']];
  const bd = c ? badges(c) : {};
  return `<nav class="tabs">${T.map(([k, i, n]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}"><b>${icon(i, { frame: false, size: 26, color: tab === k ? 'var(--gold)' : 'var(--muted)' })}</b>${n}${bd[k] ? `<span class="tbadge" aria-label="${bd[k]} à faire">${bd[k]}</span>` : ''}</button>`).join('')}</nav>`;
}
// Le jour, pour tout ce qui revient une fois par jour
const today = () => new Date().toDateString();
// Élite ou donjon rejoué : un jeton de bataille pour la première victoire du jour (une fois le niveau fini, ils se faisaient rares)
const replayTok = c => { if (c.pvp.repTokDay === today()) return 0; const n = giveTokens(c, 1, false); if (n) c.pvp.repTokDay = today(); return n; };
// Gains en pièces relevés de moitié partout (l'or venait trop lentement)
const GOLD_K = 1.5;
function bgOpenFor(c) { return (D.pvp?.bgs || []).some(b => !b.soon && featOpen(c, 'bg_' + b.id)); }
/* ---- Ce qui attend, onglet par onglet ----
   Une seule liste : le chiffre de l'onglet la compte, l'onglet l'écrit en haut, en toutes lettres (« À faire ici »), et chaque ligne mène au bon endroit.
   Rien n'y entre que le joueur ne puisse faire tout de suite. Une ligne = { ic, col, t: quoi, s: pourquoi, b: le geste, go } */
function attente(c) {
  const out = { map: [], bastion: [], char: [], bag: [], prof: [] }, s_ = n => n > 1 ? 's' : '', errs = Object.keys(c.errors).length, L = out.bastion, kn = c.known || {};
  if (errs && bgOpenFor(c) && c.pvp.revDay !== today()) out.map.push({ ic: 'token', t: 'Le jeton du jour à gagner', s: mineOn(c) ? 'Trois étages de la Mine, ou la Stèle à trois étoiles : un jeton de bataille.' : 'Une révision à trois étoiles : un jeton de bataille.', b: mineOn(c) ? 'La Mine' : 'Réviser', go: () => review() });
  if (kn.her && D.heritage && (c.ng || c.a2?.mode)) {                // l'Arbre d'Héritage : un choix, ou une page du carnet de Nixa
    const h = herTodo(c)[0], q = c.her?.chr; if (h) out.map.unshift({ ic: 'garden', col: '#6fd08a', t: { l: 'Ta lignée à choisir', g: 'La greffe de ton arbre à choisir' }[h.k] || 'Un talent d\'Héritage à choisir', s: h.k === 'l' ? 'Essaie les trois gestes, puis scelle une lignée.' : 'Un seul des deux : l\'autre sera perdu.', b: 'Voir', go: () => heritageView() });
    if (q && (q.r || 0) < q.n) out.map.push({ ic: 'w_quill_scroll', col: '#8fb8ff', t: 'Une page du carnet de Nixa à lire', s: 'Un contrat tenu l\'a ouverte.', b: 'Lire', go: () => heritageView() });
  }
  const su = (D.sea || []).find(u => seaOpen(c, u) && !unitDone(c, u)), sq = su?.quests.find(q => !questDone(c, su, q));   // l'escale ouverte et pas finie
  if (su) out.map.push({ ic: 'g_lighthouse', col: '#7fc3d9', t: `Escale ${su.sea} : ${sq ? sq.title : eliteDone(c, su) ? fac(c, D.dungeons[dungeonOf(c, su)].name) : fac(c, su.elite.name)}`, s: sq ? 'La quête suivante t\'attend.' : eliteDone(c, su) ? 'Le donjon de l\'escale est ouvert.' : 'L\'ennemi d\'élite t\'attend.', b: 'Voir', go: () => { ngAct = 3; unitView(su.id); } });
  const nl = !su && c.voy && !c.voy.run && legNext(c); if (nl && legN(c)) out.map.push({ ic: 'g_sailboat', col: '#7fc3d9', t: `Cap sur la croix n° ${nl.id}`, s: 'Le navire est prêt à partir vers une nouvelle escale.', b: 'Voir', go: () => { ngAct = 3; tab = 'map'; hub(); scrollTo(0, 0); } });
  const pu = [su, curUnit(c)].find(u => u?.quests && peOpen(c, u) && !peSt(c, u)); if (pu) out.map.push({ ic: 'w_quill_scroll', col: PE_COL, t: `À écrire : ${peTitle(c, pu)}`, s: peDraft(c, pu) ? 'Ton brouillon t\'attend.' : `Une production écrite, ${pu.code}.`, b: 'Écrire', go: () => openPE(pu) });
  const vd = voyDue(c)[0]; if (vd) out.map.push({ ic: 'g_anchor', col: '#7fc3d9', t: vd, s: c.voy ? 'Sur la carte de l\'acte 3.' : 'Derrière le Bastion, au bord de la mer.', b: 'Voir', go: () => { ngAct = c.voy ? 3 : 2; tab = 'map'; hub(); $(c.voy ? '.vyrank' : '[data-voy0]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); } });
  if (kn.bastion && bastionOpen(c)) {                                // rien sur ce qui n'a pas encore été présenté
    const n = c.pvp.tokens, m = missionsDues(c), up = D.bastion.buildings.filter(b => bldUp(c, b)), nom = b => fac(c, b.name);
    if (n > 0 && bgOpenFor(c) && Object.keys(kn).some(k => k.startsWith('bg_'))) L.push({ ic: 'token', t: `${n} jeton${s_(n)} de bataille à jouer`, s: 'Un jeton ouvre un champ de bataille : choisis lequel.', b: 'Choisir', go: () => { bpane = 'bg'; hub(); $('[data-bg]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); } });
    if (m) L.push({ ic: 'scroll', t: `${m} mission${s_(m)} réussie${s_(m)}`, s: `La récompense t'attend : ${bName(c, 'hall')}.`, b: 'Recevoir', go: () => doTask(c, ['hall']) });
    const sg = signsDue(c); if (sg.length > 2) L.push({ ic: 'lantern', col: '#ffcf6a', t: `${sg.length} plaques à relire`, s: 'Chacune rend tout le niveau d\'un bâtiment, sans rien payer.', b: 'Voir', go: () => { bpane = 'bld'; hub(); $('.oubl')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); } }); else sg.forEach(id => L.push({ ic: 'lantern', col: '#ffcf6a', t: `Une plaque à relire : ${bName(c, id)}`, s: `Le niveau ${signLv(c, id)} revient, sans rien payer.`, b: 'Lire', go: () => { bpane = 'bld'; tab = 'bastion'; signView(c, id); } }));
    if (guestReady(c) || partReady(c)) L.push({ ic: 'w_house', col: '#ffcf6a', t: guestReady(c) ? 'Quelqu\'un est à la porte de la Maison' : 'Une pièce de la Maison à bâtir', s: guestReady(c) ? 'La deuxième chambre n\'est plus vide.' : 'Tu as tous les matériaux.', b: 'Voir', go: () => { bpane = 'bld'; tab = 'bastion'; buildingView('home'); } });
    if (up.length) L.push({ ic: 'hall', t: up.length > 1 ? `${up.length} bâtiments à ta portée` : `${bLevel(c, up[0].id) ? 'À améliorer' : 'À construire'} : ${nom(up[0])}`, s: up.length > 1 ? `Assez de matériaux pour l'un d'eux : ${up.map(nom).join(', ')}.` : 'Tu as tous les matériaux.', b: 'Voir', go: () => { bpane = 'bld'; buildingView(up[0].id); } });
  }
  const free = kn.talents && talentTree(c).length ? talentFree(c) : 0;
  if (free) out.char.push({ ic: 'rank', t: `${free} point${s_(free)} de talent à placer`, s: 'Un talent rend ton héros plus fort au combat.', b: 'Placer', go: () => { charTab = 'tal'; hub(); $('.seg')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); } });
  out.bag = (c.fresh || []).filter(k => item(k)).map(k => ({ k }));
  out.prof = profAttente(c);
  return out;
}
const badges = c => Object.fromEntries(Object.entries(attente(c)).filter(([, L]) => L.length).map(([k, L]) => [k, L.length > 9 ? '9+' : L.length]));
const missionsDues = c => bLevel(c, 'hall') >= 3 ? (d => d.picks.filter(id => !d.claimed[id] && (d.prog[id] || 0) >= MISSIONS.find(m => m.id === id).n).length)(dailyOf(c)) : 0;
// Le bloc « À faire ici ». Les trois premières fois qu'on le voit (un jour chacune), une phrase relie le chiffre de l'onglet à la liste
let AF = [];
const ONGLET = { map: 'Carte', bastion: 'Bastion', char: 'Héros', prof: 'Métiers' };
const dit1 = c => { const v = c.opts.af || [], d = today(); if (v.includes(d)) return true; if (v.length > 2) return false; c.opts.af = [...v, d]; saveLocal(); return true; };
function faireHTML(c, k) {
  AF = attente(c)[k]; if (!AF.length) return '';
  return `<section class="faire"><h3><i>${AF.length}</i>À faire ici</h3>${dit1(c) ? `<p>Le chiffre rouge sur l'onglet ${ONGLET[k]}, c'est cette liste.</p>` : ''}${AF.map((x, i) => `<button data-af="${i}">${icon(x.ic, { frame: false, size: 30, color: x.col || '#ffd24a' })}<span class="grow"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span><em>${esc(x.b)}</em></button>`).join('')}</section>`;
}
document.addEventListener('click', e => { const b = e.target.closest?.('[data-af]'); if (b) { sfx('tap'); AF[b.dataset.af]?.go(); } });
const toBG = () => { tab = 'bastion'; bpane = 'bg'; hub(); scrollTo(0, 0); };
/* ============ Ambiances des donjons et des élites ============ */
const dungTheme = did => D.themes?.dungeons?.[did];
const eliteTheme = (c, u) => D.themes?.elites?.[u.id]?.[c.faction] || D.themes?.elites?.[u.id]?.A;
// t : couleurs et type d'effet ; did : donjon, qui a son propre effet (js/fx.js)
function themeOn(t, did = '') {
  if (!t) return themeOff();
  const b = document.body, key = did || t.fx || 'dust';
  b.classList.add('themed'); b.style.setProperty('--tc', t.c); b.style.setProperty('--tbg', t.bg);
  const old = document.getElementById('fx');
  if (old?.dataset.k !== key || old?.dataset.c !== t.c) { old?.remove(); b.insertAdjacentHTML('afterbegin', fxCanvas(did, t, 'pagefx')); const x = document.querySelector('.pagefx'); if (x) { x.id = 'fx'; delete x.dataset.fx; } }
  runFx();
}
function themeOff() {
  const b = document.body;
  b.classList.remove('themed'); b.style.removeProperty('--tc'); b.style.removeProperty('--tbg');
  document.getElementById('fx')?.remove();
}

let hubFor = null;
function hub() {
  stopSeq();
  themeOff(); sceneArt = null;
  const c = me(); if (!c) return select(); calmC(c);
  if (useCampaign(c), hubFor !== c.id) { hubFor = c.id; memShare(c); saveLocal(); lateCape(c); }   // changement de héros : sa campagne, et la Stèle commune
  booting ? setTimeout(() => bgAudio(me()), 3000) : bgAudio(c);   // au lancement, l'écran d'abord
  document.body.dataset.f = c.faction;
  if (tab === 'map' && c.mapPart === 'a2' && c.a2?.mode) return a2View();   // la carte de la partie A2
  if (tab === 'map' && c.ng) return ngView(c);
  setA2Run(false); goPart(c.ng ? 'a2' : tab === 'map' ? 'a1' : part()); trSoftOn(c);
  setFx(c.opts.fx !== false);
  audioSettings(c.opts.snd); listening(false); setScene(tab === 'map' ? 'map' : 'bastion');
  if (tab === 'city') tab = 'bastion';
  if (tab === 'prof' && !profOpen(c)) tab = 'map'; if (tab !== 'bag') bagVus = [];
  const body = { map: mapView, bastion: bastionTab, char: charView, bag: bagView, prof: profView, opt: optView }[tab](c);
  app.innerHTML = hudHTML(c) + body + tabsHTML();
  $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; hub(); scrollTo(0, 0); });
  wire[tab]?.(c); if (tab === 'map') { floatGlyph(c); wirePathBar(c); } if (tab === 'char') $('[data-her]')?.addEventListener('click', heritageView);
  if (!booting) questGearCatchUp(c);
  if (!booting) loginReward(c); // changement de personnage, ou nouveau jour
  if (!booting) pathNews(c).then(() => bagOffer(c));   // une nouveauté à présenter ? sinon, le marchand
}
const wire = { prof: c => wireProf(c) };
const wireTabs = () => $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; hub(); scrollTo(0, 0); });
// Icône de sort de classe : pastille aux couleurs de la classe, qui brille quand le sort est prêt
const spellIco = (k, size = 20) => `<span class="spico" style="--sc:${k.color}">${icon(k.ability.icon || 'sp_' + k.ability.id, { frame: false, size, color: '#fff8e8' })}</span>`;
// Translittération douce : floutée tant qu'on ne la touche pas (le toucher ne déclenche pas la réponse en dessous)
const trOnly = earOnly;
const trSoftOn = c => { const on = !!c?.opts.translit && a2Mode(c) !== 'hard'; setTrNet(on); document.body.classList.toggle('trsoft', on && !!c.opts.trSoft); };
document.addEventListener('click', e => {
  const t = e.target.closest?.('.tr'); if (!t || !document.body.classList.contains('trsoft') || t.classList.contains('peek') || t.classList.contains('trfr') || t.closest('.gl, .abc, .ab')) return;
  e.preventDefault(); e.stopPropagation(); t.classList.add('peek');
}, true);
document.addEventListener('click', e => { if (e.target.closest('[data-tok]') && !document.body.classList.contains('in-run')) toBG(); });

/* ---- Carte ---- */
// Sélecteur de partie, en haut de la Carte : A1 (carte du monde) ou A2 (zone des 12 unités). Le choix est retenu :
// l'onglet Carte rouvre la partie où l'on était. Affiché dès que l'examen A1 est ouvert.
function partSwitch(c, cur) {
  const a2ok = !!c.exam?.a1?.passed || !!c.a2?.mode;
  if (!a2ok && !examOpen(c)) return '';
  return `<div class="partsw"><button class="${cur === 'a1' ? 'on' : ''}" data-gopart="a1"><b>Acte 1</b><span>${esc(fac(c, { A: 'Royaumes de l\'Est', H: 'Kalimdor' }))}</span></button><button class="${cur === 'a2' ? 'on' : ''} ${a2ok ? '' : 'locked'}" data-gopart="a2"><b>Acte 2</b><span>${a2ok ? 'niv. 38 à 60' : 'après le DELK A1'}</span></button></div>`;
}
function wirePartSwitch(c) {
  $$('[data-gopart]').forEach(b => b.onclick = () => {
    const p = b.dataset.gopart;
    if (p === 'a2' && !(c.exam?.a1?.passed || c.a2?.mode)) return toast('Réussis le DELK A1 pour ouvrir l\'acte 2.');
    c.mapPart = p; saveLocal(); tab = 'map';
    if (p === 'a2') a2View(); else hub();
  });
}
// Prochaine étape du parcours : quête, élite ou donjon de la première unité pas encore terminée
function nextStep(c) {
  if (c.ng) { const s = ngScene(c); if (s) return { kind: 'scene', id: s.id, label: sceneLabel(c, s) }; if (!c.ng.duel) { const a = unitStep(c, isA1); return a !== undefined ? a : { kind: 'duel', label: `Le premier duel · ${c.ng.rival.name}` }; }
    const st = unitStep(c, () => true); if (st !== undefined) return st;
    const r = (D.raids || []).find(x => raidOpen(c, x) && !raidDone(c, x.id)); if (r) return { kind: 'raid', r, label: `${r.code} · ${r.name}` };
    if (!c.ng.duel2) return { kind: 'duel2', label: `Le dernier duel · ${c.ng.rival.name}` };
    return raidDone(c, 'aq40') ? null : { kind: 'cthun', label: 'C\'Thun, à deux' }; }
  const ls = scriptStep(c); if (ls) return ls;
  const st = unitStep(c, isA1); if (st !== undefined) return st;
  if (examOpen(c) && !c.exam?.a1?.passed) return { kind: 'exam', label: 'DELK A1 · la Voile sanglante' };
  if (!c.exam?.a1?.passed && !c.a2?.mode) return null;
  if (!c.a2?.mode) return { kind: 'a2', label: 'Acte 2 · le choix de Medivh' };
  const s2 = unitStep(c, u => !isA1(u)); if (s2 !== undefined) return s2;
  const r = (D.raids || []).find(x => raidOpen(c, x) && !raidDone(c, x.id));
  if (r) return { kind: 'raid', r, label: `${r.code} · ${r.name}${raidReady(c, r.id) ? '' : ' · quête d\'accès'}` };
  if (D.exam2 && raidsAll(c) && !c.exam?.a2?.passed) return { kind: 'exam2', label: `DELK A2 · ${D.exam2.title}` };
  if (D.exam2 && c.exam?.a2?.passed && !raidDone(c, 'aq40') && D.dungeons.aq40) return { kind: 'cthun', label: 'C\'Thun, l\'œil d\'Ahn\'Qiraj' };
  return null;
}
// « J'apprends » : un chapitre d'écriture est proposé avant chaque unité, tant qu'il en reste ; on peut toujours passer à la quête
function scriptStep(c) {
  if (c.learn !== 1) return null;
  const ui = D.units.filter(isA1).findIndex(u => !unitDone(c, u)), ci = CHAPTERS.findIndex(ch => !chapterDone(c, ch.id));
  if (ci < 0 || ui < 0 || ci > ui || (c.scrSkip ?? -1) >= ci) return null;
  const ch = CHAPTERS[ci], L = lessonsOf(ch.id), n = L.filter(x => c.script[x.id]).length;
  return { kind: 'script', ch, ci, label: `Chapitre ${ci + 1} · ${ch.title}${n ? ` · ${n}/${L.length}` : ''}` };
}
// prochaine étape parmi les unités choisies ; undefined si elles sont toutes terminées
function unitStep(c, keep) {
  for (let i = 0; i < D.units.length; i++) {
    const u = D.units[i];
    if (!keep(u)) continue;
    if (!unitUnlocked(c, i)) return lvlLocked(c, i) ? { u, kind: 'lvl', label: `Il te manque ${(paceOf(c)?.miss || 0).toLocaleString('fr-FR')} XP pour le niveau ${u.levels[0]}` } : null;
    if (unitDone(c, u)) continue;
    const q = u.quests.find(q => !questDone(c, u, q));
    if (q) return { u, kind: 'quest', q, label: `Quête ${u.quests.indexOf(q) + 1} · ${q.title}` };
    const did = dungeonOf(c, u), d = D.dungeons[did], bs = d.bosses.find(x => !bossDone(c, did, x));
    if (u.letter && !bs) return { u, kind: 'letter', label: `Lettre ${+u.id.slice(-2)} · rends-lui ses mots` };
    if (!u.letter && !eliteDone(c, u)) return { u, kind: 'elite', label: `Élite · ${fac(c, u.elite.name)}` };
    return { u, kind: 'dung', label: `Donjon · ${d.name}${bs ? ` · ${bs.name}` : ''}` };
  }
  return undefined;
}
// Prochain boss de donjon à battre (ardoise de la Cuisine) ; live : seulement si le donjon est déjà ouvert (mission du docteur)
function nextBoss(c, live) {
  const st = nextStep(c), u = st?.u; if (!u || (live && st.kind !== 'dung')) return null;
  const did = dungeonOf(c, u); return D.dungeons[did]?.bosses.find(x => !bossDone(c, did, x)) || null;
}
// ---- Le voyage : affiche de la prochaine étape, vignettes illustrées des unités
const artOf = (c, u, tint) => zoneArt(fac(c, u.zone), { night: nightOf(u.id), tint });
// Décor de l'écran de fin et des fenêtres : celui de la dernière quête, de l'élite ou du boss
let sceneArt = null;
const headArt = (art, title, sub = '', right = '') => `<div class="mtop">${art}<div class="pshade"></div>${right}<div class="mtt"><h2>${title}</h2>${sub ? `<p class="small">${sub}</p>` : ''}</div></div>`;
// étapes d'une unité : un point par quête, puis l'élite et le donjon
function unitPips(c, u) {
  const did = dungeonOf(c, u), d = D.dungeons[did], bd = d && d.bosses.every(b => bossDone(c, did, b));
  return `<span class="upips">${u.quests.map(q => `<i class="${questDone(c, u, q) ? 'on' : ''}"></i>`).join('')}${u.letter ? '' : `<i class="el ${eliteDone(c, u) ? 'on' : ''}">${icon('elite', { frame: false, size: 13, color: eliteDone(c, u) ? '#ff9a7a' : '#8d8371' })}</i>`}${d ? `<i class="el ${bd ? 'on' : ''}">${icon(relicGot(c, did) ? relicOf(did)?.icon || 'dungeon' : 'dungeon', { frame: false, size: relicGot(c, did) ? 15 : 13, color: relicGot(c, did) ? '#ffcf5a' : bd ? '#c9a0ff' : '#8d8371' })}</i>` : ''}${u.letter ? `<i class="el ${eliteDone(c, u) ? 'on' : ''}">${icon('g_envelope', { frame: false, size: 14, color: eliteDone(c, u) ? '#e9d49a' : '#8d8371' })}</i>` : ''}</span>`;
}
const unitStars = (c, u) => u.quests.reduce((a, q) => a + (c.stars[`${u.id}.${q.id}`] || 0), 0);
function stepPoster(c, nx) {
  if (!nx) return '';
  const rid = nx.kind === 'raid' ? nx.r.id : nx.kind === 'exam2' || nx.kind === 'cthun' ? 'aq40' : null, big = nx.kind === 'duel2' || nx.kind === 'scene' && /^(ch5|fin)/.test(nx.id);
  const u = nx.u, art = big ? `<svg class="rvart" viewBox="0 ${nx.kind === 'duel2' ? -44 : 40} 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${rvArt(nx.kind === 'duel2' ? 'hall' : 'gate', 'p')}</svg>` : nx.kind === 'scene' || nx.kind === 'duel' ? zoneArt(raceOf(c).art, { night: true }) : u ? artOf(c, u) : rid ? gateArt(dungTheme(rid), rid) : nx.kind === 'script' ? zoneArt(fac(c, { A: 'Comté du Nord', H: 'Vallée des Épreuves' })) : zoneArt(nx.kind === 'exam' ? 'Baie-du-Butin' : 'Marais des Chagrins');
  return `<div class="poster lone jp">${art}<div class="pshade"></div>${u ? `<div class="jtop"><span>${esc(u.code)} · ${esc(fac(c, u.zone))}</span>${nx.kind === 'lvl' ? '' : `<button data-unit="${u.id}">${icon('quest', { frame: false, size: 14, color: '#ffd24a' })} Voir l'unité</button>`}</div>` : nx.kind === 'script' ? `<div class="jtop"><span>L'écriture</span><button data-scrskip="${nx.ci}">${icon('quest', { frame: false, size: 14, color: '#ffd24a' })} Plutôt la quête</button></div>` : ''}
    <div class="pbody">${u ? `<h3>${esc(u.title)}</h3>` : nx.kind === 'script' ? '<h3>Apprends à lire</h3>' : ''}<p class="jnext">${esc(nx.label)}</p>${u ? unitPips(c, u) : ''}<button class="btn block pgo" data-nextstep>${nx.kind === 'lvl' ? 'Comment les gagner ?' : 'Continuer'}</button></div></div>`;
}
// vignette d'une unité (p : unité ou entrée du plan de la partie A2)
function unitTile(c, p, seal = '') {
  const u = D.unitById[p.id], open = u && unitUnlocked(c, D.units.indexOf(u)), done = u && unitDone(c, u), st = !u ? 'soon' : done ? 'done' : open ? 'cur' : lvlLocked(c, D.units.indexOf(u)) ? 'lvl lock' : 'lock', n = done && unitStars(c, u);
  return `<button class="u3 ${st}" ${open ? `data-unit="${p.id}"` : `data-shut="${st}"`} aria-label="${esc(p.code)} · ${esc(p.title)}">${artOf(c, p)}<span class="u3s">${st === 'done' ? `<em>★ ${n}/${u.quests.length * 3}</em>` : st === 'cur' ? '<em class="go">En cours</em>' : `<em class="lk">${icon('lock', { frame: false, size: 11, color: '#cfc4ae' })} niv. ${p.levels[0]}</em>`}</span><span class="u3t"><i>${esc(p.code)}</i><b>${esc(p.title).replace(/ ([!?:;…])/g, '\u00a0$1')}</b></span>${seal}</button>`;
}
// Le haut de la Carte tient sur un écran : l'affiche, UNE rangée de quatre raccourcis, puis les unités.
// Toute nouvelle fonction s'ajoute à cette liste, dans l'ordre d'importance : au-delà de quatre, elle va sous « Plus ».
const mineOn = c => !!D.mine && !!c.mem && Object.keys(c.mem).length >= 12;
function dockList(c) {
  const errs = Object.keys(c.errors).length, G = gramPts(), gn = G.filter(g => gramGot(c, g)).length, S = abcState(c), sd = CHAPTERS.filter(ch => chapterDone(c, ch.id)).length, L = [];
  const ic = (n, color) => icon(n, { frame: false, size: 28, color }), add = (k, i, name, sub, badge = 0) => L.push({ k, i, name, sub, badge }), pl = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
  const jeton = errs && bgOpenFor(c) && c.pvp.revDay !== today();
  if (memOpen(c) && c.mem && Object.keys(c.mem).length) { const n = memDue(c).length; add('mem', ic('sp_glyph', '#e8c36a'), 'La Stèle', n ? `${Math.min(12, n)} à raviver` : 'tout tient', Math.min(12, n)); }
  if (mineOn(c) && (errs || c.mine)) add('mine', koboldHead(), 'La Mine', errs ? pl(errs, 'bougie') : 'de l\'or en bas');
  else if (errs) add('mine', ic('review', '#8fd0ff'), 'Révision', jeton ? '+1 jeton' : pl(errs, 'point'));
  if (c.ng) { const n = sceneList(c).filter(s => s.ch && c.ng.story[s.id]).length; if (n) add('rival', rFace(c.ng.rival, 30), 'Journal', `chap. ${n}/5`); }
  const abc = [], done = [];
  if (!c.scriptSkip || sd) { (sd < CHAPTERS.length ? abc : done).push(['script', ic('script', '#c9a8ff'), 'Écriture', `${sd}/${CHAPTERS.length}`]); (S.have.length < S.all.length ? abc : done).push(['abc', '<span class="km qk">ក</span>', 'Alphabet', S.fresh.length ? `${S.fresh.length} nouvelle${S.fresh.length > 1 ? 's' : ''}` : `${S.have.length}/${S.all.length}`, S.fresh.length]); }
  abc.forEach(x => add(...x));
  if (D.heritage && (c.ng || c.a2?.mode)) add('her', '<span class="qe">🌳</span>', 'Héritage', herTodo(c).length ? 'à choisir' : herSub(c).split(' et ')[0], herTodo(c).length);
  if (gn) add('grim', ic('w_book', '#e0b34a'), 'Grimoire', pl(gn, 'fiche'));
  if (peUnits(c).length) { const [n, t] = peCount(c); add('pe', ic('w_quill_scroll', PE_COL), 'Carnet', `${n}/${t} texte${t > 1 ? 's' : ''}`); }
  done.forEach(x => add(...x));
  return L;
}
const bdg = n => n ? `<em class="bnew">${n > 9 && n !== 12 ? '9+' : n}</em>` : '';
function dockHTML(c) {
  const L = dockList(c), more = L.length > 4 ? L.slice(3) : [], top = more.length ? L.slice(0, 3) : L; if (!L.length) return faireHTML(c, 'map') + rareHTML(c);
  const t = o => `<button class="mqt" data-dock="${o.k}"><span class="qi">${o.i}</span><b>${o.name}</b><span class="small muted">${o.sub}</span>${bdg(o.badge)}</button>`;
  return `<div class="qtools mq${top.length + !!more.length}">${top.map(t).join('')}${more.length ? t({ k: 'more', i: '<span class="qdots"><i></i><i></i><i></i><i></i></span>', name: 'Plus', sub: more.some(o => o.badge) ? more.filter(o => o.badge).map(o => o.name).join(', ') : `${more.length} autres`, badge: more.reduce((a, o) => a + (o.badge || 0), 0) }) : ''}</div>${faireHTML(c, 'map')}${rareHTML(c)}`;
}
const DOCK = { mem: () => memView(), mine: () => review(), rival: c => journalView(c, modal), her: () => heritageView(), script: () => scriptView(), abc: c => openAlphabet(c).then(() => hub()), grim: c => openGrimoire(c), pe: c => peBook(c, u => openPE(u, true), () => hub()) };
function wireDock(c) {
  $$('[data-dock]').forEach(b => b.onclick = () => b.dataset.dock === 'more' ? dockMore(c) : DOCK[b.dataset.dock](c));
  $$('[data-track]').forEach(b => b.onclick = async () => { const u = await trackPick(c); if (u) startRare(c, u); });
  $$('[data-rare]').forEach(b => b.onclick = () => startRare(c)); $$('[data-a2mode]').forEach(b => b.onclick = () => a2Choice());
}
function dockMore(c) {
  modal(`<h2>Plus</h2><div class="plist">${dockList(c).slice(3).map(o => `<button class="prow on dkr" data-dkr="${o.k}"><span class="dki">${o.i}</span><span class="grow"><b>${o.name}</b><span class="small muted">${o.sub}</span></span>${bdg(o.badge) || '<i class="chev">›</i>'}</button>`).join('')}</div>`, [{ t: 'Fermer' }]);
  $$('[data-dkr]').forEach(b => b.onclick = () => { b.closest('.modal-bg').remove(); DOCK[b.dataset.dkr](c); });
}
// le mode de la partie : une pastille dans le titre des unités
const modeChip = M => M ? `<button class="mchip" data-a2mode style="--mc:${M.c}" aria-label="Changer de mode"><i>◆</i>${esc(M.name)}</button>` : '';
const wideBan = (attr, art, title, sub, off, c = '') => `<button class="wban ${off ? 'off' : ''}" ${attr} ${off ? 'disabled' : ''} style="--wc:${c}">${art}<span class="pshade"></span><span class="grow"><b class="ut">${title}</b><span class="small">${sub}</span></span>${off ? icon('lock', { frame: false, size: 20, color: '#b9ad95' }) : '<i>›</i>'}</button>`;
function mapView(c) {
  if (grantFree(c)) saveLocal(); memSync(c);
  const L = D.units.filter(isA1), nd = L.filter(u => unitDone(c, u)).length;
  let h = `${partSwitch(c, 'a1')}${stepPoster(c, nextStep(c))}${dockHTML(c)}
    <div class="mhead"><h2>${esc(fac(c, { A: 'Royaumes de l\'Est', H: 'Kalimdor' }))}</h2><span class="small muted">${nd}/${L.length} unités</span></div>
    <div class="u3g">${L.map(u => unitTile(c, u)).join('')}</div>${pathBarHTML(c)}`;
  if (D.exam) {
    const X = c.exam?.a1, open = examOpen(c);
    h += wideBan('data-exam', zoneArt('Baie-du-Butin'), 'DELK A1 · la Voile sanglante', `${!open ? 'Termine les unités A1-00 à A1-10 pour l\'ouvrir' : X?.best != null ? `Meilleure note : ${fmtPts(X.best)} / 100${X.passed ? ' · Admis' : ''}` : 'Quatre épreuves, 100 points'}${open && X?.date === today() ? ' · prochaine tentative demain' : ''}`, !open, RAID.c);
  }
  const a2ok = !!c.exam?.a1?.passed || !!c.a2?.mode, M = A2_MODES.find(m => m.id === c.a2?.mode);
  return h + wideBan('data-a2', zoneArt('Marais des Chagrins'), 'Acte 2 · niveaux 38 à 60', !a2ok ? 'Réussis le DELK A1 pour l\'ouvrir' : M ? `12 unités · mode ${esc(M.name)}` : 'Medivh t\'attend : choisis ton mode', !a2ok, '#7fc8ff');
}
// prochaine étape : l'ouvrir directement
function goNext(c) {
  const nx = nextStep(c); if (!nx) return;
  if (nx.kind === 'scene') return playScene(c, nx.id).then(() => afterScene(c, nx.id));
  if (nx.kind === 'duel') return startDuel(c); if (nx.kind === 'duel2') return startDuel(c, 2);
  if (nx.kind === 'letter') return openLetter(nx.u);
  if (nx.kind === 'lvl') return rescueView(c);
  if (nx.kind === 'script') return chapterView(nx.ch.id);
  if (nx.kind === 'raid') raidView(nx.r.id); else if (nx.kind === 'exam2') examView('a2'); else if (nx.kind === 'cthun') cthunView(); else if (nx.kind === 'exam') examView(); else if (nx.kind === 'a2') { c.mapPart = 'a2'; saveLocal(); a2View(); } else if (nx.kind === 'quest') startQuest(nx.u, nx.q); else if (nx.kind === 'elite') startElite(nx.u); else dungeonView(nx.u);
}
function wireJourney(c) {
  $('[data-nextstep]')?.addEventListener('click', () => goNext(c));
  $('[data-scrskip]')?.addEventListener('click', e => { c.scrSkip = +e.currentTarget.dataset.scrskip; saveLocal(); toast('Le chapitre t\'attend dans « Écriture ».'); hub(); });
  $$('[data-unit]').forEach(b => b.onclick = () => unitView(b.dataset.unit));
  $$('[data-shut]').forEach(b => b.onclick = () => b.dataset.shut.startsWith('lvl') ? rescueView(c) : toast(b.dataset.shut === 'soon' ? 'Cette unité arrive bientôt.' : 'Termine d\'abord l\'unité d\'avant.'));
}
wire.map = c => {
  wireDock(c);
  $('[data-exam]')?.addEventListener('click', () => examView());
  $('[data-a2]')?.addEventListener('click', () => { c.mapPart = 'a2'; saveLocal(); a2View(); });
  wirePartSwitch(c);
  wireJourney(c);
  fitTitles();
};
// Un titre d'unité trop long rapetisse un peu pour tenir sur une ligne (jamais sous 13 px)
function fitTitles() {
  const r = document.createRange(), wide = el => { r.selectNodeContents(el); return r.getBoundingClientRect().width > el.clientWidth - .5; };
  $$('.ut').forEach(el => { el.style.fontSize = ''; let f = parseFloat(getComputedStyle(el).fontSize); while (wide(el) && f > 13) { f -= .5; el.style.fontSize = f + 'px'; } });
}
addEventListener('resize', () => { if ($('.ut')) fitTitles(); });
document.fonts?.ready.then(() => { if ($('.ut')) fitTitles(); });

/* ---- Caractéristiques : ce que chacune fait, ici et dans WoW ---- */
const pct = x => `${(Math.round(x * 1000) / 10).toString().replace('.', ',')} %`;
const STAT_WOW = {
  sta: ['Dans WoW, l\'Endurance donne de la vie.', 'Ici aussi : 5 points de vie par point. Plus tu en as, plus tu peux te tromper face à un boss avant de tomber.'],
  str: ['Dans WoW, la Force rend les coups des guerriers et des paladins plus puissants.', 'Ici, c\'est la stat principale du guerrier et du paladin : elle donne des coups critiques. Pour les autres classes, elle ne sert à rien.'],
  agi: ['Dans WoW, l\'Agilité fait esquiver, et c\'est la stat principale du voleur.', 'Ici, pour toutes les classes, elle donne une chance d\'esquiver le coup d\'une erreur ou d\'un assaut du boss (jamais le poison ou le gaz). Pour le voleur, elle donne aussi les coups critiques.'],
  int: ['Dans WoW, l\'Intelligence nourrit le mana des lanceurs de sorts.', 'Ici, pour toutes les classes, elle fait apprendre plus vite : un bonus d\'XP, et deux fois plus en pièces. Au niveau 60, il reste les pièces. Pour le mage, le prêtre, le démoniste et le chaman, elle donne aussi les coups critiques.'],
  spi: ['Dans WoW, l\'Esprit fait récupérer de la vie et du mana entre les combats.', 'Ici, chaque bonne réponse en combat te rend quelques points de vie. Entre deux boss d\'un donjon, tu ne repars pas avec tous tes points de vie : tu récupères 15 % de ta vie, plus 1 % par point d\'Esprit. En champ de bataille, tu récupères un peu à chaque tour.'],
  res: ['Dans WoW, la Résilience ne sert que contre d\'autres joueurs.', 'Ici aussi : seulement en champ de bataille. Elle réduit les chances que l\'ennemi te porte un coup critique, et la force de ces critiques. Au-delà de 25 points, elle réduit aussi tous les dégâts reçus, jusqu\'à 15 %.']
};
function statEffects(c, s, f) {
  const main = mainStat(c), K = dmgK(levelOf(c.xp).level, 1.15), out = [];
  if (s === 'sta') out.push(`${f.hp} points de vie · environ ${holdErrors(c, K)} erreurs face à un boss de ton niveau`);
  if (s === main) out.push(`${pct(f.crit)} de coups critiques : la bonne réponse porte 2 coups${c.cls === 'rogue' ? ' (dont +10 % de voleur)' : ''}`);
  if (s === main) { const M = mastery(c); out.push(`${M.name} : ${masteryTxt(M)} (${M.what})`); }
  if (s === 'agi') out.push(`${pct(f.dodge)} d'esquive face aux erreurs et aux assauts`);
  if (s === 'int') out.push(`+${pct(f.xp)} d'XP et +${pct(f.gold)} de pièces sur tout ce que tu gagnes`);
  if (s === 'spi') out.push(`+${f.regen} PV à chaque bonne réponse en combat`);
  if (s === 'res') out.push(f.res ? `Champs de bataille : −${f.res} % de critiques subis, ${f.res * 2} % moins forts` : 'Champs de bataille seulement : rien pour l\'instant');
  if (!out.length) out.push(`Aucun effet pour ta classe : ce n'est pas ta stat principale`);
  return out;
}
/* ---- Personnage : tenue, caractéristiques, talents, carnet ---- */
let charTab = 'gear';
const STAT_ICO = { sta: ['heart', '#ff7a6a'], str: ['w_fist', '#e0a25a'], agi: ['w_walking_boot', '#8fdc7a'], int: ['w_brain', '#7fb8ff'], spi: ['sun', '#ffd98a'], res: ['e_shield', '#c9a0ff'] };
function charView(c) {
  const k = { ...clsOf(c), ability: abilityOf(c) }, lv = levelOf(c.xp), F = D.classes.factions[c.faction], free = talentFree(c), full = lv.level >= 60;
  const mt = c.mount && D.bastion ? D.bastion.mounts.find(x => x.id === c.mount) : null, nt = titleOptions(c).length, tips = raceTips(c);
  const body = { gear: heroGearHTML, stats: statsPanelHTML, tal: talentsHTML, book: carnetHTML }[charTab](c, k);
  return `<div class="hcard" style="--fc:${F.bg};--cc:${k.color}"><div class="row" style="gap:12px"><span class="hface">${face(c, 68)}<i>${clsIcon(k, 28)}</i></span><div class="grow"><h2 style="color:${k.color}">${esc(titled(c))}</h2><div class="small muted">${esc(raceName(c))} ${esc(clsName(c).toLowerCase())}${talentBranch(c) ? ` ${esc(talentBranch(c).name)}` : ''} · niveau ${lv.level}</div></div></div>
    <div class="bar xpbar"><i style="width:${full ? 100 : lv.into / lv.need * 100}%"></i></div><div class="hsub small muted"><span>${full ? 'Niveau maximum' : `${xpf(lv.into)} / ${xpf(lv.need)} XP`}</span><span>${icon('heart', { frame: false, size: 14, color: '#ff6a5a' })} ${maxHP(c)} PV</span></div>
    <div class="hchips">${nt ? `<button data-titlepick>${icon('rank', { frame: false, size: 15, color: '#ffd24a' })} ${examSuffixSel(c) ? 'Changer de titre' : 'Porter un titre'}</button>` : ''}${mt ? `<button data-gomount>${icon(fac(c, mt.icon), { frame: false, size: 15, color: '#ffd24a' })} ${esc(fac(c, mt.name))}</button>` : ''}</div></div>
    ${faireHTML(c, 'char')}${featsCard(c)}
    ${segHTML('data-ctab', charTab, [['gear', 'Tenue'], ['stats', 'Stats'], ['tal', 'Talents', free], ['book', 'Carnet', 0]])}${body}`;
}
const heroGearHTML = (c, k) => `<div class="panel">${dollHTML(c, 'hero')}</div>
  <button class="powr" data-power style="--cc:${k.color}">${spellIco(k, 30)}<span class="grow"><i>Ton pouvoir</i><b>${esc(k.ability.name)}</b><span class="small muted">${esc(k.ability.desc)}</span></span>${c.cls === 'warlock' ? `<b class="small">💜 ${c.shards || 0}</b>` : ''}</button>
  ${(r => r ? `<button class="powr" data-gift style="--cc:${r.col}">${icon(r.ico, { frame: false, size: 30, color: r.col })}<span class="grow"><i>Don de ton peuple</i><b>${esc(r.don)}</b><span class="small muted">${esc(r.pts[0])}</span></span></button>` : '')(raceOf(c))}
  ${c.raceFree ? `<button class="powr" data-ident2 style="--cc:#ffd24a">${icon('human', { frame: false, size: 30, color: '#ffd24a' })}<span class="grow"><i>Une seule fois</i><b>Choisis ton peuple</b><span class="small muted">Huit peuples, huit dons. Ton niveau et ton sac ne changent pas.</span></span></button>` : ''}`;
function statsPanelHTML(c) {
  const f = statFx(c), main = mainStat(c);
  return `<div class="stiles">${['sta', main, ...['str', 'agi', 'int', 'spi', 'res'].filter(s => s !== main)].map(s => { const fx = statEffects(c, s, f), none = fx[0].startsWith('Aucun') || (s === 'res' && !f.res), [ic_, col] = STAT_ICO[s];
    return `<button class="stile ${s === main ? 'main' : ''} ${none ? 'none' : ''}" data-stat="${s}"><span class="sth">${icon(ic_, { frame: false, size: 22, color: col })}<b>${f.s[s] || 0}</b></span><span class="stn">${D.classes.stats[s]}${s === main ? ' ★' : ''}</span><span class="small muted">${s === 'res' ? (f.res ? `−${f.res} % de critiques subis` : 'champs de bataille') : s === main && s !== 'int' ? `${pct(f.crit)} de critiques` : { sta: `${f.hp} PV`, agi: `${pct(f.dodge)} d'esquive`, int: `+${pct(f.xp)} d'XP${main === 'int' ? ` · ${pct(f.crit)} de critiques` : ''}`, spi: `+${f.regen} PV par réponse`, str: 'sans effet pour toi' }[s]}</span></button>`; }).join('')}</div>${(M => M.name ? `<div class="mast" style="--cc:${clsOf(c).color}"><span class="small muted">Ta maitrise, portée par ${esc(D.classes.stats[main])}</span><b>${esc(M.name)} : ${masteryTxt(M)}</b><span class="small">${esc(M.what[0].toUpperCase() + M.what.slice(1))}.</span></div>` : '')(mastery(c))}<p class="small muted center">★ : ta caractéristique principale. Touche une carte pour savoir ce qu'elle fait.</p>`;
}
const raceTips = c => { const tips = []; D.units.forEach(u => u.quests.forEach(q => { if (c.tips?.[`${u.id}.${q.id}`] && q.race?.[c.faction]) tips.push(q.race[c.faction]); })); return tips; };
function carnetHTML(c) {
  const tips = raceTips(c), A = c.faction === 'A';
  return `<div class="panel"><h3 class="row">${icon(A ? 'alliance' : 'horde', { frame: false, size: 26, ...(A ? {} : { color: '#d8453a' }) })} ${A ? 'Carnet de l\'Alliance' : 'Carnet de la Horde'}</h3>${tips.length ? `<div class="btiles">${tips.map((t, i) => `<button class="btl tipc" data-tip="${i}">${icon('w_quill_scroll', { frame: false, size: 26, color: '#e8d3a0' })}<b>${esc(t.title)}</b></button>`).join('')}</div>` : '<p class="small muted">Accepte des quêtes pour découvrir les encadrés de ta race.</p>'}</div>`;
}
wire.char = c => {
  wireSpeak(); wireDoll(c, 'hero', hub);
  $('[data-feats]')?.addEventListener('click', () => featsView(c, () => keepScroll(hub)));
  $$('[data-ctab]').forEach(b => b.onclick = () => { charTab = b.dataset.ctab; keepScroll(hub); });
  $('[data-gift]')?.addEventListener('click', () => { const r = raceOf(c), tn = c.race === 'tauren' ? `<p class="small">En ce moment : <b>+${Math.round(taurenHp(c) * 100)} % de points de vie</b>${c.vigil ? ` et <b>+${Math.round(c.vigil * 100)} % d'XP</b> sur ta prochaine leçon` : ''}.</p>` : c.race === 'orc' ? `<p class="small">${c.orcDay === new Date().toDateString() ? 'Le bonus d\'aujourd\'hui est déjà pris. Reviens demain.' : 'Le bonus d\'aujourd\'hui t\'attend : ta prochaine leçon rapporte 12 % d\'XP en plus.'}</p>` : ''; modal(`<div class="center">${face(c, 84)}</div><h2 class="center">${esc(r.don)}</h2><p class="center"><span class="km">${esc(r.km)}</span><br><span class="small muted">${esc(r.fr)}</span></p><ul>${r.pts.map(t => `<li>${esc(t)}</li>`).join('')}</ul>${tn}`, [{ t: 'Fermer' }]); });
  $('[data-ident2]')?.addEventListener('click', () => identity(c, true));
  $('[data-power]')?.addEventListener('click', () => { const k = { ...clsOf(c), ability: abilityOf(c) }, br = talentBranch(c); modal(`<div class="center">${spellIco(k, 54)}</div><h2>${esc(k.ability.name)}</h2><p>${esc(k.ability.desc)}</p>${k.ability.spec ? `<p class="small" style="color:${br.color}">${k.ability.spec === 'buff' ? `${esc(k.ability.baseName)}, renforcé par ta spécialisation ${esc(br.name)}.` : `Sort de ta spécialisation ${esc(br.name)} : il remplace ${esc(k.ability.baseName)}.`}</p>` : ''}<p class="small muted">Passif de classe : ${esc(k.passive)}</p>${c.cls === 'warlock' ? `<p class="small">💜 Fragments d'âme : <b>${c.shards || 0}</b></p>` : ''}`, [{ t: 'Compris' }]); });
  $$('[data-stat]').forEach(b => b.onclick = () => { const s = b.dataset.stat, f = statFx(c); modal(`<h2>${D.classes.stats[s]} · ${f.s[s] || 0}${s === mainStat(c) ? ' ★' : ''}</h2><p>${statEffects(c, s, f).map(esc).join('<br>')}</p><p class="small muted">${esc(STAT_WOW[s][0])}</p><p class="small muted">${esc(STAT_WOW[s][1])}</p>`, [{ t: 'Compris' }]); });
  $$('[data-tip]').forEach(b => b.onclick = () => { const t = raceTips(c)[+b.dataset.tip]; modal(raceBox(c, t), [{ t: 'Fermer' }]); wireSpeak(); });
  $('[data-gomount]')?.addEventListener('click', () => { tab = 'bastion'; bpane = 'bld'; buildingView('stable'); });
  $('[data-titlepick]')?.addEventListener('click', async () => {
    const o = titleOptions(c), cur = examSuffixSel(c), r = await modal(`<h2>Titre porté</h2><p class="small muted">Il s'affiche après ton nom.</p>`, [...o.map(x => ({ t: x.replace(/^, /, ''), c: x === cur ? '' : 'ghost' })), { t: 'Aucun titre', c: cur ? 'ghost' : '' }]);
    c.titleSel = o[r] || ''; saveLocal(); keepScroll(hub);
  });
  $$('[data-tal]').forEach(b => b.onclick = async () => {
    const t = talentTree(c).flatMap(x => [...x.core, ...x.forks.flatMap(f => f.talents)]).find(x => x.id === b.dataset.tal), st = talentState(c, t.id);
    const br = talentTree(c).find(x => [...x.core, ...x.forks.flatMap(f => f.talents)].includes(t)), fk = br.forks.find(f => f.talents.includes(t));
    if (st === 'open') {
      const first = !(c.talents || []).length, fork1 = fk && fk.talents[0] === t;
      const sm = D.classes.classes[c.cls].specMain?.[br.id], warn = first ? `<p class="small" style="color:var(--gold)">Ce premier talent te fait choisir la branche <b>${esc(br.name)}</b> : l'autre branche se ferme.${sm && sm !== D.classes.classes[c.cls].main ? ` Ta caractéristique principale devient <b>${D.classes.stats[sm]}</b> (comme dans WoW).` : ''}</p>` : fork1 ? `<p class="small" style="color:var(--gold)">Tu choisis la spécialisation <b>${esc(fk.name)}</b> : l'autre se ferme.</p>` : '';
      const ok = await modal(`<h2>${esc(t.name)}</h2><p>${esc(t.desc)}</p>${warn}<p class="small muted">Il te reste ${talentFree(c)} point(s). Changer d'avis reste possible : réinitialiser coûte ${money(respecCost(c)).replace(/<[^>]+>/g, '')}.</p>`, [{ t: 'Apprendre' }, { t: 'Plus tard', c: 'ghost' }]);
      const m0 = mainStat(c);
      if (ok === 0 && learnTalent(c, t.id)) {
        syncVoidwalker(c);
        if (mainStat(c) !== m0) { const n = regear(c); setTimeout(() => toast(`Caractéristique principale : <b>${D.classes.stats[mainStat(c)]}</b>${n ? ` · ${n} pièce${n > 1 ? 's' : ''} d'équipement changée${n > 1 ? 's' : ''}` : ''}`, 4500), 600); }
        saveLocal();
        if (fork1) await specReveal(c, br, `${br.name} · ${fk.name}`, `${t.name} : ${t.desc}`);
        else if (fk) await specReveal(c, br, t.name, t.desc);     // l'ultime aussi mérite son éclat
        else { sfx('lvl'); toast(`Talent appris : ${t.name}`); }
        hub();
      }
    } else {
      const why = { on: 'Déjà appris.', locked: 'Apprends d\'abord les talents au-dessus.', other: 'Tu as choisi un autre chemin. Réinitialise tes talents pour le prendre.', nopts: 'Plus de point libre : un point toutes les 2 unités de l\'acte 1.' }[st] || '';
      modal(`<h2>${esc(t.name)}</h2><p>${esc(t.desc)}</p>${why ? `<p class="small muted">${why}</p>` : ''}`, [{ t: 'OK' }]);
    }
  });
  $$('[data-spec]').forEach(bt => bt.onclick = async () => {
    const b = talentTree(c).find(x => x.id === bt.dataset.spec), k = clsOf(c);
    const ok = await modal(`<div class="center">${icon(b.icon, { frame: false, size: 72, color: b.color })}<h2 style="color:${b.color}">${esc(k.name)} ${esc(b.name)}</h2><p><i>${esc(b.tag)}</i></p></div><p><b>Bonus de spécialisation</b> (tout de suite) : ${esc(b.bonus.desc)}</p><p><b>${b.ability.mode === 'buff' ? `${esc(k.ability.name)} devient ${esc(b.ability.name)}` : `Nouveau sort : ${esc(b.ability.name)}`}</b> : ${esc(b.ability.desc)}</p><p><b>1er talent</b> : ${esc(b.core[0].name)}. ${esc(b.core[0].desc)}</p><p class="small muted">L'autre branche se ferme. Réinitialiser coûtera ${money(respecCost(c)).replace(/<[^>]+>/g, '')}.</p>`, [{ t: 'Choisir cette voie' }, { t: 'Revenir', c: 'ghost' }]);
    if (ok !== 0 || !learnTalent(c, b.core[0].id)) return;
    saveLocal(); await specReveal(c, b, `${k.name} ${b.name}`, `${b.bonus.desc} ${b.ability.mode === 'buff' ? 'Pouvoir renforcé' : 'Nouveau sort'} : ${b.ability.name}.`); hub();
  });
  $('[data-respec]')?.addEventListener('click', async () => {
    const cost = respecCost(c);
    if (c.copper < cost) return toast(`Il faut ${money(cost).replace(/<[^>]+>/g, '')} pour réinitialiser.`);
    if (await modal(`<h2>Réinitialiser les talents ?</h2><p>Tu récupères tous tes points et tu peux choisir une autre branche ou une autre spécialisation.</p><p>Coût : ${money(cost)}</p>`, [{ t: 'Réinitialiser' }, { t: 'Annuler', c: 'ghost' }]) === 0 && resetTalents(c)) { syncVoidwalker(c); const n = regear(c); saveLocal(); toast(`Talents réinitialisés${n ? ` · ${n} pièce${n > 1 ? 's' : ''} d'équipement changée${n > 1 ? 's' : ''}` : ''}`); hub(); }
  });
};
// Le grand choix : deux cartes de spécialisation, chacune avec son bonus de combat et ses 4 ultimes possibles
function specPickHTML(c, tree, free) {
  const k = clsOf(c);
  return `<div class="specpick"><div class="sptitle">Choisis ta voie</div><p class="small muted center">${free ? `Un choix qui change ta façon de combattre. Tu pourras le réinitialiser contre des pièces.` : 'Ton premier point de talent arrive avec ta 2e unité.'}</p>
    <div class="spcards">${tree.map(b => `<button class="spcard" data-spec="${b.id}" style="--sc:${b.color}" ${free ? '' : 'disabled'}>
      <span class="spimg">${icon(b.icon, { frame: false, size: 54, color: b.color })}</span>
      <b class="spname">${esc(k.name)} ${esc(b.name)}</b><span class="sptag">${esc(b.tag)}</span>
      <span class="spbonus">${esc(b.bonus.desc)}</span>
      <span class="spabil">${icon(b.ability.icon || 'sp_' + k.ability.id, { frame: false, size: 18, color: b.color })} <b>${esc(b.ability.name)}</b> ${b.ability.mode === 'buff' ? '(pouvoir renforcé)' : '(nouveau sort)'}</span>
      <span class="spult">Ultimes : ${b.forks.map(f => esc(f.talents[1].name)).join(' · ')}</span></button>`).join('')}</div></div>`;
}
// Révélation plein écran : la voie choisie éclate à la couleur de la spécialisation
function specReveal(c, b, sub, line) {
  const k = clsOf(c);
  return new Promise(res => {
    const o = document.createElement('div'); o.className = 'specfx'; o.style.setProperty('--sc', b.color);
    o.innerHTML = `<div class="sfring"></div><div class="sfring r2"></div><div class="sfrays"></div><div class="sfcore">${icon(b.icon, { frame: false, size: 120, color: b.color })}<div class="sfname">${esc(sub)}</div><div class="sfline">${esc(line)}</div><div class="small muted" style="margin-top:14px">Touche pour continuer</div></div>`;
    document.body.append(o); sfx('lvl'); navigator.vibrate?.([60, 40, 120]);
    setTimeout(() => o.addEventListener('click', () => { o.classList.add('out'); setTimeout(() => { o.remove(); res(); }, 300); }), 700);
  });
}
// Arbre de talents de classe : choisir une branche, ses 3 talents de base, puis une spécialisation (talent + ultime)
function talentsHTML(c) {
  const tree = talentTree(c); if (!tree.length) return '';
  const free = talentFree(c), got = (c.talents || []).length, earned = talentPts(c), mine = talentBranch(c);
  const tal = (t, cls, rk) => `<button class="tal ${talentState(c, t.id)} ${cls}" data-tal="${t.id}"><span class="trk">${rk}</span><b>${esc(t.name)}</b><span class="small">${esc(t.desc)}</span>${t.soon ? '<span class="tsoon">Effet actif à la prochaine mise à jour</span>' : ''}</button>`;
  const branch = b => `<div class="tbranch ${mine && mine !== b ? 'closed' : ''}"><h4>${esc(b.name)}<small>${esc(b.stats)}</small></h4>
    ${b.core.map((t, i) => tal(t, 'core', i + 1)).join('')}
    <div class="tfork">${b.forks.map(f => `<div class="tcol"><div class="tfname">${esc(f.name)}</div>${tal(f.talents[0], '', 4)}${tal(f.talents[1], 'ult', 'Ultime')}</div>`).join('')}</div></div>`;
  return `${(c.a2?.mode || c.ng) && D.heritage ? `<button class="tokline small her" data-her>🌳 <span><b>Arbre d'Héritage</b> : ${herSub(c)}</span></button>` : ''}<div class="panel"><h3>Talents ${free ? `<span class="tbadge">${free}</span>` : ''}</h3>
    <p class="small muted">${got} / 5 appris · un point toutes les 2 unités de l'acte 1.${earned ? ` <span style="color:#e8796c">Les ennemis s'adaptent : +${Math.round((hardK(c) - 1) * 100)} % de dégâts${hardN(c) ? `, ${hardN(c)} coup${hardN(c) > 1 ? 's' : ''} de plus à porter` : ''}.</span>` : ''}</p>
    ${mine ? branch(mine) + tree.filter(b => b !== mine).map(b => `<details class="obr"><summary>L'autre voie : ${esc(b.name)}</summary>${branch(b)}</details>`).join('') : specPickHTML(c, tree, free)}
    ${got ? `<button class="btn ghost small block" data-respec style="margin-top:8px">Réinitialiser les talents (${money(respecCost(c))})</button>` : ''}</div>`;
}
const examSuffixSel = c => titled(c).slice(titled(c).indexOf(c.name) + c.name.length);

/* ---- Sac ---- */
// Différence d'effets si l'on portait cet objet à la place de celui de son emplacement
function fxDiff(c, k, skip) {
  const a = statFx(c), b = statFxWith(c, k), out = [];
  const add = (d, txt, good = d > 0) => { if (Math.abs(d) > 5e-4) out.push(`<span class="${good ? 'up' : 'down'}">${txt}</span>`); };
  const sgn = x => (x > 0 ? '+' : '−');
  add(b.hp - a.hp, `${sgn(b.hp - a.hp)}${Math.abs(b.hp - a.hp)} PV`);
  add(b.crit - a.crit, `${sgn(b.crit - a.crit)}${pct(Math.abs(b.crit - a.crit))} critique`);
  add(b.dodge - a.dodge, `${sgn(b.dodge - a.dodge)}${pct(Math.abs(b.dodge - a.dodge))} esquive`);
  if (c.cls !== 'rogue' && Math.abs(b.mv - a.mv) >= .0005) { const M = mastery(c), up = b.mv > a.mv; add(b.mv - a.mv, `${esc(M.name)} ${masteryTxt(M, Math.abs(b.mv - a.mv), up ? '+' : '−').split(' %')[0]} %`); }
  add(b.xp - a.xp, `${sgn(b.xp - a.xp)}${pct(Math.abs(b.xp - a.xp))} XP`);
  add(b.regen - a.regen, `${sgn(b.regen - a.regen)}${Math.abs(b.regen - a.regen)} PV par bonne réponse`);
  add(b.res - a.res, `${sgn(b.res - a.res)}${Math.abs(b.res - a.res)} Résilience (champs de bataille)`);
  const sd = setDelta(c, 'hero', k, skip);
  return (out.length ? `<div class="fxd small">Pour toi : ${out.join(' · ')}</div>` : sd ? '' : '<div class="fxd small muted">Pour toi : aucun changement</div>') + sd;
}
const echoTxt = (c, k, main) => { const it = item(k), O = it?.echo && D.echo.old[it.echo]; return O ? ` · dont +${it.echoN} ${D.classes.stats[O.s === 'main' ? main || mainStat(c) : O.s]}, réminiscence ${O.of}` : ''; };
const statLine = (c, k) => Object.entries(itemStats(c, k)).map(([s, v]) => `+${v} ${D.classes.stats[s]}`).join(', ') + echoTxt(c, k) + sureTxt(k) + heirTxt(c, k) || 'aucune caractéristique';
// Sac : l'équipement du héros en grille, les recrues, ce qui est à vendre, le marchand
let bagTab = 'hero', bagNew = new Set(), bagVus = [];   // bagVus : arrivé depuis la dernière visite, montré tant qu'on reste dans le Sac
// ce qui ne sert à personne : ni porté, ni meilleur que ce que portent le héros ou une recrue à cet emplacement
// Forgeron : chaque coup critique fait jaillir des étincelles d'enclume
function forgeSparks() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const d = document.createElement('div'); d.className = 'fsparks';
  d.innerHTML = Array.from({ length: 22 }, () => { const a = Math.random() * Math.PI * 2, r = 60 + Math.random() * 130; return `<i style="--x:${Math.cos(a) * r | 0}px;--y:${Math.sin(a) * r * .8 - 30 | 0}px;--d:${(.45 + Math.random() * .5).toFixed(2)}s"></i>`; }).join('');
  document.body.append(d); setTimeout(() => d.remove(), 1100);
}
function bagJunk(c, k) {
  const S = D.sets?.[item(k).set];   // un set de raid se garde toujours ; une pièce de l'intendant, tant que quelqu'un porte le même set
  if (itemWorn(c, k) || OWN.includes(k) || (S && (!S.pvp || [c, ...(c.recruits || [])].some(w => setCount(w, item(k).set))))) return false;   // l'arme, la chemise et la cape du métier ne se vendent pas
  const sl = item(k).slot;
  if (worth(c, 'hero', k) > worth(c, 'hero', c.eq[sl])) return false;
  // une recrue compte si l'objet améliore ce qu'elle porte déjà (ses emplacements vides se gèrent à la Caserne)
  return !(c.recruits || []).some(r => r.eq?.[sl] && worth(c, r, k) > worth(c, r, r.eq[sl]));
}
const gearIc = (k, size = 30) => icon(itemIco(k), { frame: false, size, color: QHEX[item(k).q] });
const byQ = (a, b) => item(b).q - item(a).q || ilvl(b) - ilvl(a) || item(a).name.localeCompare(item(b).name, 'fr');
// provisions : tout ce qui se consomme, avec son mode d'emploi
function provisions(c) {
  const L = [];
  (D.pvp?.shop || []).forEach(x => L.push({ id: x.id, name: x.name, ic: x.icon, col: x.id === 'elixir' ? '#7fb8ff' : x.id === 'whet' ? '#c9d1d9' : '#ff6a5a', desc: x.desc }));
  if (D.prof) {
    D.prof.bandages.forEach(b => L.push({ id: b.id, name: b.name, ic: 'p_firstaid', col: '#ff7a6a', desc: `Rend ${Math.round(bHeal(c, b) * 100)} % des points de vie, sur l'écran d'un donjon, entre deux boss.` }));
    L.push({ id: 'bait', name: 'Appât', ic: 'f_lure', col: '#ffd24a', desc: 'À la pêche : plus de chances de sortir un poisson rare.' });
    D.prof.dishes.forEach(d => L.push({ id: 'dish_' + d.id, name: d.name, ic: d.icon, col: '#ffb03a', desc: `${d.eff}. Se mange dans Métiers, Cuisine${d.bg ? ', ou avant une bataille' : ''}.` }));
  }
  const cm = c.craft && D.crafts?.crafts[c.craft.id];
  if (cm) { cm.rec.forEach(x => x.bag && !L.some(y => y.id === x.bag) && L.push({ id: x.bag, name: x.name, ic: x.icon, col: x.col, desc: x.eff + '.' })); cm.mat.forEach(([n, i, col], j) => L.push({ id: 'cr' + (j + 1), name: n, ic: i, col, desc: `Matériau de ton métier (${cm.nm.toLowerCase()}). Il se gagne en apprenant : quêtes, révisions, élites, boss.` })); }
  return L.filter(x => c.bag[x.id] > 0);
}
// Le sac déborde : le marchand propose de vendre, au plus tous les trois jours, au retour sur la carte. Rien ne part sans un oui.
let bagAsking = false;
async function bagOffer(c) {
  const now = Math.floor(Date.now() / 864e5); if (bagAsking || (c.bagAsk && now - c.bagAsk < 3)) return;
  const ks = [...new Set(c.inv)].filter(k => item(k) && bagJunk(c, k)); if (ks.length < 20) return;
  bagAsking = true; await new Promise(r => setTimeout(r, 900));
  try {
    if (me() !== c || tab !== 'map' || document.querySelector('.modal-bg,.clash,.cro,.coach') || document.body.classList.contains('in-run')) return;
    c.bagAsk = now; saveLocal(); const tot = ks.reduce((a, k) => a + sellPrice(c, k), 0);
    const i = await modal(`<div class="center">${icon('bag', { size: 64 })}</div><h2 class="center">Ton sac déborde</h2><p class="center">Le marchand te fait signe : <b>${ks.length} objets</b> ne servent plus, ni à toi ni à tes recrues. Il t'en donne ${money(tot)}.</p><div class="row wrap" style="justify-content:center;gap:6px">${[...ks].sort(byQ).slice(0, 8).map(k => gearIc(k, 34)).join('')}</div>${c.craft?.id === 'ench' && craftTier(c) >= 1 ? '<p class="small muted center">Enchanteur, tu peux aussi les briser à l\'atelier.</p>' : ''}`, [{ t: 'Voir la liste', c: 'ghost' }, { t: 'Tout vendre' }, { t: 'Plus tard', c: 'ghost' }]);
    if (i === 0) { tab = 'bag'; bagTab = 'junk'; hub(); scrollTo(0, 0); }
    if (i === 1) { let got = 0; ks.forEach(k => { got += sellItem(c, k) || 0; }); c.fresh = (c.fresh || []).filter(k => c.inv.includes(k)); sfx('coin'); saveLocal(); toast(`Vendu : ${money(got)}.`); hub(); }
  } finally { bagAsking = false; }
}
function bagView(c) {
  const inv = [...new Set(c.inv)].filter(k => item(k));
  if (c.fresh?.length) { c.fresh.forEach(k => bagNew.add(k)); bagVus = [...new Set([...c.fresh.filter(k => item(k)), ...bagVus])]; c.fresh = []; saveLocal(); }   // vus : la pastille s'efface
  const junk = inv.filter(k => bagJunk(c, k)).sort(byQ), useful = inv.filter(k => !junk.includes(k));
  const slots = [...D.classes.slots, ...new Set(inv.map(k => item(k).slot).filter(s => !D.classes.slots.includes(s)))], cap = s => s[0].toUpperCase() + s.slice(1);
  let body = '';
  if (bagTab === 'hero') {
    const prov = provisions(c);
    const cell = sl => { const k = c.eq[sl], alt = useful.filter(x => item(x).slot === sl && x !== k), nw = [k, ...alt].some(x => bagNew.has(x)), up = betterFree(c, 'hero', sl);
      return `<button class="bagcell ${k ? '' : 'empty'}" data-bslot="${esc(sl)}" style="--qc:${k ? QHEX[item(k).q] : 'var(--line)'}">${k ? gearIc(k, 34) : icon(SLOT_ICO[sl] || 's_chest', { frame: false, size: 34, color: '#5a5040' })}<span class="bsl">${esc(cap(sl))}</span>${up ? '<i class="bup">▲</i>' : alt.length ? `<span class="bcount ${nw ? 'new' : ''}">${alt.length}</span>` : ''}</button>`; };
    body = `<div class="panel"><h3>Équipement</h3><div class="baggrid">${slots.map(cell).join('')}</div><p class="small muted center" style="margin:8px 0 0">Touche un emplacement pour changer d'objet. <span style="color:#8fe39e">▲</span> : tu as mieux.</p>${setChips(c, 'hero')}</div>
      ${prov.length ? `<div class="panel"><h3>Provisions</h3><div class="pgrid">${prov.map(x => `<button class="pcell" data-prov="${x.id}" aria-label="${esc(x.name)}">${icon(x.ic, { frame: false, size: 32, color: x.col })}<em>${c.bag[x.id]}</em></button>`).join('')}</div></div>` : ''}`;
  } else if (bagTab === 'rec') {
    body = (c.recruits || []).length ? `<div class="list">${c.recruits.map(r => { const ks = Object.values(r.eq || {}).filter(k => item(k)), up = recUp(c, r); return `<button class="card" data-rview="${r.id}"><div class="ico">${roleIco(r)}</div><div class="grow"><b style="color:${QCOL[r.q]}">${esc(r.name)}</b> <span class="small muted">${esc(recruitInfo(r).S.name)}</span><div class="minis">${ks.map(k => gearIc(k, 22)).join('') || '<span class="small muted">Rien sur le dos</span>'}</div></div>${up ? `<span class="upb">▲ ${up}</span>` : ''}</button>`; }).join('')}</div><p class="small muted center">▲ : emplacements où un objet libre ferait mieux.</p>`
      : `<div class="panel center"><p class="muted">Pas encore de recrue.</p><button class="btn" data-gobar>Aller à la Caserne</button></div>`;
  } else if (bagTab === 'junk') {
    const tot = junk.reduce((a, k) => a + sellPrice(c, k), 0);
    body = junk.length ? `<button class="btn block" data-sellall>${icon('coins', { frame: false, size: 20, color: '#ffd24a' })} Tout vendre · ${money(tot)}</button><p class="small muted center">Moins bon que ce que vous portez, toi et tes recrues.</p><div class="bshop">${junk.map(k => `<button class="bsi" data-junk="${k}">${gearIc(k, 40)}<b class="q${item(k).q}">${esc(item(k).name)}</b><span class="small">${money(sellPrice(c, k))}</span></button>`).join('')}</div>`
      : '<div class="panel"><p class="muted center">Rien à vendre : tout ce que tu as sert à quelqu\'un.</p></div>';
  } else body = `<div class="list">${D.pvp.shop.map(x => provCard(c, x)).join('')}</div>`;
  return `${headCard(icon('bag', { size: 44 }), 'Sac', `${inv.length} objet${inv.length > 1 ? 's' : ''} · ${money(c.copper)}`)}
    ${bagNeufHTML(c)}${segHTML('data-btab', bagTab, [['hero', 'Héros'], ['rec', 'Recrues'], ['junk', 'À vendre', junk.length], ...(D.pvp ? [['shop', 'Marchand']] : [])])}${body}`;
}
// Le chiffre de l'onglet Sac : les objets eux-mêmes. Les toucher ouvre leur emplacement
const bagNeufHTML = c => { const L = bagVus.filter(k => item(k)), up = k => [c.eq[item(k).slot], k].includes(k) && c.eq[item(k).slot] !== k && score(c, k) + setGain(c, c, k) > (score(c, c.eq[item(k).slot]) || 0); return L.length ? `<section class="faire neufs"><h3><i>${L.length > 9 ? '9+' : L.length}</i>${L.length > 1 ? 'Nouveaux objets' : 'Nouvel objet'}</h3>${L.slice(0, 6).map(k => `<button data-neuf="${k}">${gearIc(k, 34)}<span class="grow"><b class="q${item(k).q}">${esc(item(k).name)}</b><small>${esc(item(k).slot)}${c.eq[item(k).slot] === k ? ' · déjà sur toi' : up(k) ? ' · mieux que le tien' : ''}</small></span><em>Voir</em></button>`).join('')}${L.length > 6 ? `<p>Et ${L.length - 6} autre${L.length > 7 ? 's' : ''}, plus bas.</p>` : ''}</section>` : ''; };
const provCard = (c, x) => `<div class="card provc">${icon(x.icon, { size: 46, color: x.id === 'elixir' ? '#7fb8ff' : x.id === 'whet' ? '#c9d1d9' : '#ff6a5a' })}<div class="grow"><b>${esc(x.name)}</b> <span class="small muted">× ${c.bag[x.id] || 0}</span><div class="small muted">${esc(x.desc)}</div></div><button class="btn small" data-buy="${x.id}" ${c.copper >= x.price ? '' : 'disabled'}>${x.price % 100 ? money(x.price) : x.price / 100 + ' pa'}</button></div>`;
const wireBuy = (c, re) => $$('[data-buy]').forEach(b => b.onclick = () => { const x = D.pvp.shop.find(s => s.id === b.dataset.buy); if (c.copper < x.price) return; c.copper -= x.price; c.bag[x.id] = (c.bag[x.id] || 0) + 1; saveLocal(); sfx('loot'); toast(`Ajouté au sac : ${x.name}.`); re(); });
const recUp = (c, r) => [...DOLL.L, ...DOLL.R, ...DOLL.B].filter(sl => sl !== 'tabard' && betterFree(c, r, sl)).length;
wire.bag = c => {
  const re = () => keepScroll(hub);
  $$('[data-btab]').forEach(b => b.onclick = () => { bagTab = b.dataset.btab; re(); }); $$('[data-neuf]').forEach(b => b.onclick = async () => { if (await slotSheet(c, 'hero', item(b.dataset.neuf).slot)) re(); });
  $$('[data-bslot]').forEach(b => b.onclick = async () => { if (await slotSheet(c, 'hero', b.dataset.bslot)) re(); });
  wireSets(c, 'hero'); $$('[data-rview]').forEach(b => b.onclick = () => recruitView(b.dataset.rview, 'bag'));
  $('[data-gobar]')?.addEventListener('click', () => { tab = 'bastion'; bpane = 'bld'; buildingView('barracks'); });
  $$('[data-prov]').forEach(b => b.onclick = () => { const x = provisions(c).find(y => y.id === b.dataset.prov); if (x) modal(`<div class="center">${icon(x.ic, { size: 64, color: x.col })}</div><h2>${esc(x.name)} <span class="small muted">× ${c.bag[x.id]}</span></h2><p>${esc(x.desc)}</p>`, [{ t: 'Fermer' }]); });
  $$('[data-junk]').forEach(b => b.onclick = async () => {
    const k = b.dataset.junk, it = item(k);
    const r = await modal(`<div class="center">${gearIc(k, 60)}</div><h2 class="q${it.q}">${esc(it.name)}</h2><p class="small muted">${esc(it.slot)} · niv. d'objet ${ilvl(k)} · ${statLine(c, k)}</p>${fxDiff(c, k)}`, [{ html: `Vendre · ${money(sellPrice(c, k))}` }, { t: 'Équiper', c: 'ghost' }, { t: 'Garder', c: 'ghost' }]);
    if (r === 0 && sellItem(c, k)) { sfx('coin'); saveLocal(); toast(`Vendu : ${it.name}.`); } else if (r === 1) { if (!withSets(c, 'hero', () => { c.eq[it.slot] = k; })) sfx('loot'); saveLocal(); }
    re();
  });
  $('[data-sellall]')?.addEventListener('click', async () => {
    const ks = [...new Set(c.inv)].filter(k => item(k) && bagJunk(c, k)), tot = ks.reduce((a, k) => a + sellPrice(c, k), 0);
    if (await modal(`<h2>Tout vendre ?</h2><p>${ks.length} objet${ks.length > 1 ? 's' : ''} qui ne servent à personne. Le marchand t'en donne ${money(tot)}.</p>`, [{ t: 'Tout vendre' }, { t: 'Garder', c: 'ghost' }]) !== 0) return;
    let got = 0; ks.forEach(k => { got += sellItem(c, k) || 0; }); sfx('coin'); saveLocal(); toast(`Vendu : ${money(got)}.`); re();
  });
  wireBuy(c, re);
};

/* ---- Options ---- */
let optTab = 'game';
const swRow = (attr, on, title, sub) => `<button class="swr" ${attr} role="switch" aria-checked="${!!on}"><span class="grow"><b>${title}</b><span class="small muted">${sub}</span></span><i class="sw ${on ? 'on' : ''}"></i></button>`;
function optView(c) {
  const k = clsOf(c), M = A2_MODES.find(m => m.id === modeOf(c)), body = {
    game: () => `<div class="panel swl">${swRow('data-tr', c.opts.translit, 'Translittération', 'Affiche la prononciation sous le khmer. Les exercices où il faut taper en khmer deviennent des choix.')}
      ${c.opts.translit ? swRow('data-trsoft', c.opts.trSoft, 'Translittération douce', 'La prononciation est floutée : touche-la pour la voir. Lis d\'abord, vérifie ensuite.') : ''}
      ${swRow('data-sk', !c.scriptSkip, 'Zone d\'écriture', c.scriptSkip ? 'Masquée' : 'Visible sur la carte')}
      ${swRow('data-fxsw', c.opts.fx !== false, 'Effets d\'ambiance', 'Braises, bulles, brume, chauves-souris… dans les donjons. Coupe-les pour économiser la batterie.')}</div>
      ${modeOf(c) || c.exam?.a1?.passed ? `<button class="a2m" data-a2mode style="--mc:${M?.c || '#7fc8ff'}"><span class="grow"><b>${c.ng ? 'Mode de la Nouvelle Partie+' : 'Mode de l\'acte 2'}</b><span class="small muted">${esc(M?.name || 'pas encore choisi')}</span></span><i>Changer</i></button>` : ''}
      ${M?.id === 'hard' ? `<div class="panel swl">${swRow('data-kmall', c.opts.kmAll, 'Tout en khmer', 'Éteint : leçons, examens, révisions et histoires en khmer ; sorts, talents, stats et menus en français. Allumé : tout passe en khmer.')}</div>` : ''}`,
    snd: () => sndPanel(c),
    voice: () => `<div class="panel"><h3>Voix hors ligne</h3><p class="small">Sans réseau, seules les voix déjà téléchargées sur ce téléphone peuvent jouer. Télécharge-les toutes une fois, en Wi-Fi.</p><p class="small muted" data-offst>Vérification…</p><div class="bar hidden" data-offbar style="margin:6px 0"><i style="width:0%"></i></div><button class="btn block" data-offdl disabled>Télécharger toutes les voix</button></div>
      <div class="panel"><h3>Studio</h3><p class="small">Enregistre la prononciation des consonnes et des voyelles pour remplacer la voix de synthèse.</p><button class="btn ghost block" data-studio>Ouvrir le studio</button></div>`,
    acc: () => `<div class="panel gold"><h3 class="row">${icon('w_orb', { frame: false, size: 24, color: '#9fd0ff' })} Pierre de foyer</h3><p class="small">Le code contient tout ton héros : niveau, équipement, progrès. Garde-le dans tes Notes : il permet de le retrouver sur un autre appareil.</p><button class="btn block" data-code>Créer mon code</button><p class="small muted center" style="margin:8px 0 0">Dernier code : ${c.lastBackup || 'jamais'}</p><textarea class="code hidden" id="cd" readonly></textarea></div>
      <div class="btiles"><button class="btl act" data-ident>${face(c, 40)}<b>${c.raceFree ? 'Changer de peuple' : 'Changer de voix'}</b>${c.raceFree ? '<span class="small muted">une seule fois</span>' : ''}</button><button class="btl act" data-sw>${icon('human', { frame: false, size: 34, color: 'var(--gold)' })}<b>Changer de héros</b></button><button class="btl act" data-del>${icon('e_skullx', { frame: false, size: 34, color: '#ff7a6a' })}<b style="color:#ffb0a4">Supprimer ce héros</b></button></div>`
  };
  return `${headCard(clsIcon(k, 48), 'Options', `Version ${esc(appVer())} : ${esc(D.changelog?.[0]?.title || '')}`, { right: '<button class="btn ghost small" data-news>Nouveautés</button>' })}
  ${segHTML('data-otab', optTab, [['game', 'Lecture'], ['snd', 'Son'], ['voice', 'Voix'], ['acc', 'Compte']])}${body[optTab]()}
  <button class="btn ghost block small" data-report style="margin-top:12px">${icon('w_quill_ink', { frame: false, size: 18, color: '#e8a068' })} Signaler un problème</button>
  <p class="small muted center">Azeroth Khmer · version ${esc(appVer())}<br>Icônes : <a href="https://game-icons.net" style="color:var(--muted)">game-icons.net</a> (Lorc, Delapouite et contributeurs), licence CC BY 3.0<br>World of Warcraft © Blizzard Entertainment. Projet de fan gratuit, sans lien avec Blizzard.<br>Prononciations : lexique khmer de Google (CC BY 4.0), adapté</p>`;
}
// Son : quatre volumes et le mode de la musique
const SND0 = { music: .45, amb: .35, sfx: .8, voice: 1, mode: 'moments' };
function sndPanel(c) {
  const v = { ...SND0, ...(c.opts.snd || {}) };
  const sl = (k, name, sub) => `<label class="sndrow"><span><b>${name}</b><span class="small muted">${sub}</span></span><input type="range" min="0" max="100" value="${Math.round(v[k] * 100)}" data-snd="${k}"></label>`;
  const md = [['moments', 'Par moments', 'des pauses entre les morceaux ; en continu pendant les combats'], ['loop', 'En boucle', 'toujours'], ['off', 'Coupée', 'pas de musique']];
  return `<div class="panel"><h3>Son</h3>
    ${sl('music', 'Musique', 'roneat, gongs, tambours skor')}${AMB_ON ? sl('amb', 'Ambiance', 'taverne, forêt, crypte, ressac') : ''}${sl('sfx', 'Effets', 'réponses, coups, sorts')}${sl('voice', 'Voix khmère', 'toujours au-dessus du reste')}
    <div style="margin:12px 0 6px"><b>Musique</b></div>${segHTML('data-sndmode', v.mode, md.map(m => [m[0], m[1]]))}
    <p class="small muted" style="margin-top:6px">${md.find(m => m[0] === v.mode)[2]}. La musique s'efface quand une voix khmère parle et se tait pendant les exercices d'écoute.</p></div>`;
}
wire.opt = c => {
  const on = (sel, f) => $(sel)?.addEventListener('click', f), re = () => keepScroll(hub);
  $$('[data-otab]').forEach(b => b.onclick = () => { optTab = b.dataset.otab; re(); });
  const snd = () => (c.opts.snd = { ...SND0, ...(c.opts.snd || {}) });
  $$('[data-snd]').forEach(r => { r.oninput = () => { snd()[r.dataset.snd] = r.value / 100; audioSettings(c.opts.snd); }; r.onchange = () => { saveLocal(); if (r.dataset.snd === 'sfx') sfx('ok'); if (r.dataset.snd === 'voice') speak('សួស្តី'); }; });
  $$('[data-sndmode]').forEach(b => b.onclick = () => { snd().mode = b.dataset.sndmode; audioSettings(c.opts.snd); saveLocal(); re(); });
  $('[data-news]').onclick = () => showLog(D.changelog || [], 'Journal des mises à jour');
  wireOffline();
  on('[data-tr]', () => { if (a2Mode(c) === 'hard') return toast('Mode Hardcore : la translittération reste coupée.'); c.opts.translit = !c.opts.translit; saveLocal(); re(); });
  $('[data-trsoft]')?.addEventListener('click', () => { c.opts.trSoft = !c.opts.trSoft; saveLocal(); re(); });
  on('[data-kmall]', () => { c.opts.kmAll = !c.opts.kmAll; saveLocal(); kmUI(c); re(); });
  on('[data-fxsw]', () => { c.opts.fx = c.opts.fx === false; saveLocal(); re(); });
  on('[data-sk]', () => { c.scriptSkip = !c.scriptSkip; saveLocal(); re(); });
  on('[data-code]', async () => {
    c.lastBackup = new Date().toLocaleDateString('fr-FR'); c.bkLv = levelOf(c.xp).level; saveLocal();
    const code = await encodeHearth(c); const t = $('#cd'); t.value = code; t.classList.remove('hidden'); t.select();
    try { await navigator.clipboard.writeText(code); toast('Code copié dans le presse-papiers.'); } catch { toast('Sélectionne le code et copie-le.'); }
  });
  on('[data-report]', () => reportView(`Options · ${optTab}`));
  on('[data-sw]', select);
  on('[data-ident]', () => identity(c, !!c.raceFree));
  on('[data-studio]', studioView);
  $('[data-a2mode]')?.addEventListener('click', () => a2Choice('opts'));
  on('[data-del]', async () => { if (await modal(`<h2>Supprimer ${esc(c.name)} ?</h2><p>Sans code de pierre de foyer, il sera perdu.</p>`, [{ t: 'Annuler', c: 'ghost' }, { t: 'Supprimer' }]) === 1) { S.chars = S.chars.filter(x => x.id !== c.id); saveLocal(); select(); } });
};

// Voix hors ligne : état, téléchargement de toutes les voix (avec arrêt), estimation de la place
const AVG_KB = 17;   // taille moyenne d'une voix
let offRun = null;
function wireOffline() {
  const st = $('[data-offst]'), btn = $('[data-offdl]'), bar = $('[data-offbar]');
  if (!st || !btn) return;
  const mo = n => Math.max(1, Math.round(n * AVG_KB / 1024));
  const show = (have, total, fail = 0) => {
    if (!document.body.contains(st)) return;
    const left = total - have;
    st.innerHTML = !total ? 'Liste des voix introuvable : reconnecte-toi puis reviens ici.'
      : `<b>${have}</b> / ${total} voix sur ce téléphone${left ? ` · il en manque ${left} (environ ${mo(left)} Mo)` : ' · tout joue hors ligne'}${fail ? ` · ${fail} échec(s) : relance plus tard` : ''}`;
    bar.classList.toggle('hidden', !offRun);
    $('i', bar).style.width = (total ? have / total * 100 : 0) + '%';
    btn.disabled = !total || (!left && !offRun);
    btn.textContent = offRun ? 'Arrêter' : left ? 'Télécharger toutes les voix' : 'Toutes les voix sont là';
  };
  audioOfflineState().then(r => show(r.have, r.total)).catch(() => { st.textContent = 'Ce navigateur ne permet pas de garder les voix hors ligne.'; });
  btn.onclick = async () => {
    if (offRun) { offRun.stop = true; return; }
    if (navigator.onLine === false) return toast('Pas de réseau : connecte-toi (de préférence en Wi-Fi) pour télécharger les voix.');
    offRun = { stop: false };
    show(...Object.values(await audioOfflineState()));
    const r = await downloadAllAudio((h, t, f) => show(h, t, f), () => offRun.stop);
    offRun = null; show(r.have, r.total, r.fail);
    toast(r.have === r.total ? 'Toutes les voix sont sur ce téléphone : elles joueront hors ligne.' : navigator.onLine === false ? 'Réseau coupé : téléchargement interrompu, relance-le plus tard.' : 'Téléchargement arrêté. Il reprendra là où il s\'est arrêté.', 4000);
  };
}
// Une seule fois : les voix des anciennes versions rejoignent la base (js/voix.js). On peut jouer pendant ce temps.
function tidyVoices() {
  let b = null; moveVoices((i, n) => {
    if (n < 400) return; if (!b) { b = document.createElement('div'); b.className = 'upbar mv'; b.setAttribute('role', 'status'); b.innerHTML = '<span class="grow"><span data-mv></span><small>Une seule fois, pour ouvrir l\'appli plus vite. Tu peux jouer.</small></span>'; document.body.append(b); }
    b.querySelector('[data-mv]').textContent = `Rangement des voix : ${Math.floor(i / n * 100)} %`; if (i >= n) { b.remove(); toast('Voix rangées : l\'appli s\'ouvrira plus vite.', 4000); }
  }).catch(() => b?.remove());
}
// En fond, quand on est en ligne : les voix des unités en cours, de la pêche et de l'alphabet, pour jouer hors ligne ensuite
let bgAudioFor = null;
const kmStrings = (x, out = []) => { if (typeof x === 'string') { if (/[\u1780-\u17ff]/.test(x)) out.push(x); } else if (Array.isArray(x)) x.forEach(y => kmStrings(y, out)); else if (x && typeof x === 'object') Object.values(x).forEach(y => kmStrings(y, out)); return out; };
function bgAudio(c) {
  if (!c || bgAudioFor === c.id || navigator.onLine === false) return;
  bgAudioFor = c.id;
  const units = D.units.filter((u, i) => unitUnlocked(c, i) && !unitDone(c, u));
  prefetchAudio([...units.flatMap(u => kmStrings(u)), ...fishSayTexts(c), ...kmStrings(D.script)], { bg: true });
}
addEventListener('online', () => { bgAudioFor = null; bgAudio(me()); });

/* ---- Caserne : recrues, escouade et équipement des recrues ---- */
// Peuples et nouvelles classes : valeurs réglées par mesure (tests t_race.py), les mêmes que dans data/wow/classes.json
const HUMAN_HEAL = .1, ELF_DODGE = .25, GNOME_RAGE = 50, GNOME_ENERGY = 30, GNOME_EVERY = 2, ORC_EVERY = 3, UNDEAD_HEAL = .1;
const FORMS = { bear: { name: 'Ours', icon: 'e_bear', color: '#d99a6a', emo: '🐻' }, cat: { name: 'Félin', icon: 'tiger', color: '#ffb03a', emo: '🐱' }, moon: { name: 'Sélénien', icon: 'w_moon', color: '#9fc8ff', emo: '🌙' } };
const BEAR_HEAL = .05, BEAR_IN = .25, CAT_CRIT = .35, MOON_P = .5;
const formOf = it => !it ? 'bear' : ['l', 'd', 'dlg', 'cv'].includes(it.t) ? 'moon' : ['g', 'e', 'o', 't', 'w'].includes(it.t) ? 'cat' : 'bear';   // mots et lecture : Ours ; phrases : Félin ; oreille : Sélénien
const CLS_COLOR = { voidwalker: '#7b5cd6', warrior: '#c79c6e', rogue: '#fff569', mage: '#69ccf0', warlock: '#9482c9', hunter: '#abd473', shaman: '#0070de', paladin: '#f58cba', priest: '#ffffff', druid: '#ff7d0a' };
const QCOL = { 2: 'var(--q2)', 3: 'var(--q3)', 4: 'var(--q4)', 5: 'var(--q5)' };
function recruitLine(r) {
  const { K, S, RA } = recruitInfo(r), R = D.recruits;
  return `<b style="color:${QCOL[r.q]}">${esc(r.name)}</b> <span class="small muted">${esc(R.quality[r.q].name)}</span><div class="small"><span style="color:${CLS_COLOR[r.cls]}">${esc(K.name)} · ${esc(S.name)}</span> <span class="muted">· ${esc(R.roles[S.role])} · ${esc(r.sex === 'f' ? RA.nameF || RA.name : RA.name)}</span></div>`;
}
const roleIco = (r, o = {}) => { const { S } = recruitInfo(r); return ico({ tank: 'tank', heal: 'heal', dps: 'dps', control: 'control', support: 'support' }[S.role], { color: CLS_COLOR[r.cls], ...o }); };
let barTab = 'team';
const recPrice = (c, r) => c.freeRec && r.q <= 3 ? 0 : Math.round(D.recruits.quality[r.q].price * recruitDiscount(c));   // la toute première est offerte (annonce du Bastion)
function barracksRecruitsHTML(c) {
  const R = D.recruits, max = rosterMax(c);
  if (!c.board || c.board.lvl < levelOf(c.xp).level) { newBoard(c); saveLocal(); } // nouveau tirage gratuit à chaque niveau gagné
  const seg = segHTML('data-bartab', barTab, [['team', `Recrues ${c.recruits.length}/${max}`], ['board', 'Recruter', c.board.items.length]]);
  if (barTab === 'board') return `${seg}<div class="btiles">${c.board.items.map((r, i) => { const { K, S } = recruitInfo(r); return `<button class="btl rtile" data-cand="${i}">${roleIco(r, { size: 52 })}<b style="color:${QCOL[r.q]}">${esc(r.name)}</b><span class="small" style="color:${CLS_COLOR[r.cls]}">${esc(K.name)} · ${esc(S.name)}</span><span class="small muted">${esc(R.roles[S.role])} · ${esc(R.quality[r.q].name)}</span><span class="small">${recPrice(c, r) ? money(recPrice(c, r)) : '<b class="ok">Offerte</b>'}</span></button>`; }).join('') || '<p class="muted small">Plus de candidat pour l\'instant.</p>'}</div>
    <button class="btn ghost block" data-reroll style="margin-top:10px" ${(c.mats.scroll || 0) >= R.refresh.scroll ? '' : 'disabled'}>${icon('scroll', { frame: false, size: 18, color: '#e8d3a0' })} Nouveaux candidats (${R.refresh.scroll} parchemin)</button><p class="small muted center">Nouveau tirage gratuit à chaque niveau gagné.</p>`;
  const alli = D.pvp.bgs[0].allies[c.faction], n = c.party.filter(id => c.recruits.some(r => r.id === id)).length, sorted = [...c.recruits].sort((a, b) => c.party.includes(b.id) - c.party.includes(a.id));
  return `${expedCard(c)}${cryCard(c)}${seg}<div class="insg">${icon('honor', { frame: false, size: 20, color: '#c97bff' })} <b>${c.insignia}</b> insigne${c.insignia > 1 ? 's' : ''} de vaillance <button data-insinfo aria-label="Explications">?</button></div>
    ${c.recruits.length ? `<div class="btiles">${sorted.map(r => { const { K, S } = recruitInfo(r), on = c.party.includes(r.id), up = recUp(c, r); return `<div class="btl rtile ${on ? 'onb' : ''}"><button class="rmain" data-rview="${r.id}">${roleIco(r, { size: 52 })}<b style="color:${QCOL[r.q]}">${esc(r.name)}</b><span class="small" style="color:${CLS_COLOR[r.cls]}">${esc(K.name)} · ${esc(S.name)}</span><span class="small muted">${esc(R.roles[S.role])}${canPromote(c, r) ? ' · <b style="color:var(--q4)">promotion</b>' : ''}</span></button>${up ? `<em class="bnew upn">▲${up}</em>` : ''}<button class="btn small ${on ? '' : 'ghost'}" data-party="${r.id}">${on ? '✓ Escouade' : 'Prendre'}</button></div>`; }).join('')}</div>` : '<div class="panel center"><p class="muted">Aucune recrue pour l\'instant.</p></div>'}
    ${n < 2 ? `<p class="small muted center">Place${n ? '' : 's'} libre${n ? '' : 's'} dans l'escouade : ${alli.slice(0, 2 - n).map(a => esc(a[0])).join(' et ')} ${n ? 'combat' : 'combattent'} avec toi en attendant.</p>` : ''}`;
}
function wireRecruits(c) {
  $('[data-exp]')?.addEventListener('click', () => expedView(c));
  $('[data-cry]')?.addEventListener('click', () => cryView(c));
  $$('[data-bartab]').forEach(b => b.onclick = () => { barTab = b.dataset.bartab; rerender(); });
  $('[data-insinfo]')?.addEventListener('click', () => modal('<h2>Insignes de vaillance</h2><p>Ils font progresser tes recrues : ouvre une recrue, puis « Talents », pour la promouvoir.</p><p class="small muted">Tu en gagnes sur les élites, les boss et les quêtes finies à 3 étoiles.</p>', [{ t: 'Compris' }]));
  $$('[data-party]').forEach(b => b.onclick = () => {
    const id = b.dataset.party; if (expedAway(c, id) && !c.party.includes(id)) return toast('Cette recrue est en expédition. Elle revient bientôt.');
    if (c.party.includes(id)) c.party = c.party.filter(x => x !== id);
    else { c.party.push(id); if (c.party.length > 2) c.party.shift(); }
    saveLocal(); sfx('tap'); rerender();
  });
  $$('[data-rview]').forEach(b => b.onclick = () => recruitView(b.dataset.rview));
  $$('[data-cand]').forEach(b => b.onclick = async () => {
    const r = c.board.items[+b.dataset.cand], { K, S } = recruitInfo(r), price = recPrice(c, r), full = c.recruits.length >= rosterMax(c), ok = c.copper >= price && !full;
    const pick = await modal(`<div class="center">${roleIco(r, { size: 72 })}</div><div class="center" style="margin-top:6px">${recruitLine(r)}</div><p>${esc(S.desc)}</p><p class="small muted">Origine : ${esc(r.origin)}</p><p>${price ? money(price) : '<b class="ok">Ta première recrue est offerte.</b>'}</p>${ok ? '' : `<p class="small" style="color:#ffb27a">${full ? 'Ta Caserne est pleine : améliore-la ou renvoie une recrue.' : 'Il te manque des pièces.'}</p>`}`, ok ? [{ t: 'Recruter' }, { t: 'Plus tard', c: 'ghost' }] : [{ t: 'Fermer' }]);
    if (!ok || pick !== 0) return;
    c.copper -= price; if (!price) delete c.freeRec; c.recruits.push(r); c.board.items.splice(+b.dataset.cand, 1);
    if (c.party.length < 2) c.party.push(r.id);
    saveLocal(); sfx('loot');
    await modal(`<div class="center">${roleIco(r, { size: 72 })}<h2>${esc(r.name)} te rejoint !</h2><p>${esc(K.name)} · ${esc(S.name)}</p></div>`, [{ t: 'Bienvenue !' }]);
    barTab = 'team'; rerender();
  });
  $('[data-reroll]')?.addEventListener('click', () => { if ((c.mats.scroll || 0) < D.recruits.refresh.scroll) return; c.mats.scroll -= D.recruits.refresh.scroll; newBoard(c); saveLocal(); rerender(); });
  function rerender() { keepScroll(() => buildingView('barracks')); }
}

/* ---- Panneau d'équipement façon WoW (héros et recrues) ---- */
const DOLL = { L: ['tête', 'cou', 'épaules', 'dos', 'torse', 'chemise', 'tabard', 'poignets'], R: ['mains', 'taille', 'jambes', 'pieds', 'doigt'], B: ['arme', 'main gauche', 'distance'] };
const SLOT_ICO = { chemise: 's_shirt', 'tête': 's_head', cou: 's_neck', 'épaules': 's_shoulder', dos: 's_back', torse: 's_chest', poignets: 's_wrist', mains: 's_hands', taille: 's_waist', jambes: 's_legs', pieds: 's_feet', doigt: 's_ring', arme: 'w_sword', 'main gauche': 'w_shield', distance: 'w_bow', tabard: 's_tabard' };
const KIND_ICO = [
  [/arbalète|crossbow/i, 'w_crossbow'], [/baguette|wand|touiller|stirring/i, 'w_wand'], [/perce-c|\barc\b|\bbow\b/i, 'w_bow'], [/fusil|\bgun\b|mousquet/i, 'w_gun'],
  [/bâton|cane|canne|staff|stick|échine de prophète/i, 'w_staff'], [/dague|dagger|poignard|fleur d'épines|cruauté|vipère/i, 'w_dagger'],
  [/hache|\baxe\b|reaver|démembreur|ravageuse/i, 'w_axe'], [/fendoir|hachoir|cleaver|attendrisseur|tisonnier/i, 'w_cleaver'],
  [/marteau|hammer|roueur|collecteuse/i, 'w_hammer'], [/sceptre|scepter|masse|\bmace\b/i, 'w_scepter'], [/poing|knuckles/i, 'w_fist'],
  [/orbe|\borb\b|c(oe|œ)ur|noyau/i, 'w_orb'], [/crâne|skull/i, 'w_skull'], [/targe|bouclier|shield|râtelier/i, 'w_shield'], [/livre|tome|grimoire/i, 'w_book']
];
function itemIco(k) {
  const it = item(k); if (!it) return 's_chest';
  const n = `${it.name} ${it.en || ''}`;
  if (['arme', 'main gauche', 'distance'].includes(it.slot)) return (KIND_ICO.find(([re]) => re.test(n)) || [0, SLOT_ICO[it.slot]])[1];
  if (it.slot === 'torse') return /robe/i.test(n) ? 's_robe' : /chemise|veste|casaque|pourpoint|tablier|shirt/i.test(n) ? 's_shirt' : 's_chest';
  if (it.slot === 'mains') return /gants|doigts|gloves/i.test(n) ? 's_gloves' : 's_hands';
  return SLOT_ICO[it.slot] || 's_chest';
}
const QHEX = ['#9d9d9d', '#e8e0d0', '#1eff00', '#4a9bff', '#c07aff', '#ff8000'];
// ce que vaut un objet pour ce porteur : héros (ses vrais effets) ou recrue (sa stat principale)
const worth = (c, who, k) => !k ? -1 : who === 'hero' ? score(c, k) : Object.entries(itemStats(c, k, recruitInfo(who).K.main)).reduce((a, [s, v]) => a + v * statW(s, recruitInfo(who).K.main), 0) + item(k).q;
const eqOf = (c, who) => who === 'hero' ? c.eq : who.eq;
// objets qui peuvent aller dans cet emplacement (les recrues ne portent pas de tabard)
const slotCands = (c, who, sl) => [...new Set(c.inv)].filter(k => item(k)?.slot === sl && eqOf(c, who)[sl] !== k && (who === 'hero' || !OWN.includes(k)));
const sgain = (c, who, k) => setGain(c, who === 'hero' ? c : who, k);   // bonus de set gagnés ou perdus en portant cette pièce
const betterFree = (c, who, sl) => slotCands(c, who, sl).some(k => !wearer(c, k) && worth(c, who, k) + sgain(c, who, k) > worth(c, who, eqOf(c, who)[sl]));
function dollTile(c, who, sl) {
  const k = eqOf(c, who)[sl], it = item(k), lk = who === 'hero' && item(c.craft?.look?.[sl]) ? c.craft.look[sl] : null, off = who !== 'hero' && sl === 'tabard';
  return `<button class="ps ${it ? '' : 'empty'}" ${off ? 'disabled title="Les recrues portent les couleurs de leur escouade"' : `data-ps="${sl}"`} style="--qc:${it ? QHEX[it.q] : 'var(--line)'}" aria-label="${esc(sl)}${it ? ' : ' + esc(it.name) : ''}">${sl === 'chemise' && c.craft?.shirt ? tenueSVG(c.craft.shirt, 34) : icon(it ? itemIco(lk || k) : SLOT_ICO[sl], { frame: false, size: 30, color: it ? QHEX[item(lk || k).q] : '#5a452680' })}${!off && betterFree(c, who, sl) ? '<i class="up" title="Un objet libre ferait mieux">▲</i>' : ''}</button>`;
}
// Le métier se voit : brume, étincelles, lueur de rune, boulons ; et un poulet, de temps en temps
const henOn = c => Math.max(c.craft?.hen || 0, c.ng?.tpx?.hen || 0) > Date.now();   // poulet : un voyage raté du Téléporteur
const craftAura = c => c.craft && D.crafts ? `caura au-${c.craft.id} ${henOn(c) ? 'hen' : ''}` : '';
function dollHTML(c, who) {
  const hero = who === 'hero', k = clsOf(c);
  let mid;
  if (hero) {
    const f = statFx(c), main = mainStat(c), n = D.classes.stats;
    mid = `<div class="dmodel" style="--fc:${D.classes.factions[c.faction].bg}">${henOn(c) ? icon('w_chicken', { frame: false, size: 86, color: '#fff3d6' }) : clsIcon(k, 86)}${c.craft?.id === 'cout' && c.craft.shirt ? `<span class="dten">${tenueSVG(c.craft.shirt, 44)}</span>` : ''}${c.craft?.id === 'inge' && craftTier(c) >= 3 ? `<span class="dten">${icon('wolf', { frame: false, size: 34, color: '#ff8a3a' })}</span>` : ''}</div><div class="dname" style="color:${k.color}">${esc(c.name)}</div><div class="small muted center">Niveau ${levelOf(c.xp).level} · ${esc(k.name)}</div>
      <div class="dstats"><div>${['sta', 'str', 'agi', 'int', 'spi', 'res'].map(s => `<div class="${s === main ? 'main' : ''}"><span>${n[s]}</span><b>${f.s[s] || 0}</b></div>`).join('')}</div>
      <div><div><span>PV</span><b>${f.hp}</b></div><div><span>Critique</span><b>${pct(f.crit)}</b></div><div><span>Esquive</span><b>${pct(f.dodge)}</b></div><div><span>XP</span><b>+${pct(f.xp)}</b></div><div><span>Soin</span><b>+${f.regen}</b></div></div></div>`;
  } else {
    const r = who, { K, S } = recruitInfo(r), st = recruitStats(c, r), u = recruitUnit(c, r), n = D.classes.stats;
    mid = `<div class="dmodel" style="--fc:${CLS_COLOR[r.cls]}55">${roleIco(r, { size: 86 })}</div><div class="dname" style="color:${QCOL[r.q] || 'var(--text)'}">${esc(r.name)}</div><div class="small center" style="color:${CLS_COLOR[r.cls]}">${esc(K.name)} · ${esc(S.name)}</div>
      <div class="dstats"><div>${['sta', 'str', 'agi', 'int', 'spi', 'res'].map(s => `<div class="${s === K.main ? 'main' : ''}"><span>${n[s]}</span><b>${st[s] || 0}</b></div>`).join('')}</div>
      <div><div><span>PV</span><b>${u.max}</b></div><div><span>Attaque</span><b>${Math.round(u.atk)}</b></div><div><span>Critique</span><b>${pct(u.crit)}</b></div><div><span>Esquive</span><b>${pct(u.dodge || 0)}</b></div><div><span>Soin</span><b>+${u.regen || 0}</b></div></div></div>`;
  }
  return `<div class="doll ${hero ? craftAura(c) : ''}" ${hero && c.craft ? `style="--cg:${c.craft.glow || D.crafts?.crafts[c.craft.id].b}"` : ''}><div class="dcol">${DOLL.L.filter(sl => sl !== 'chemise' || (hero && c.craft?.shirt)).map(sl => dollTile(c, who, sl)).join('')}</div><div class="dmid">${mid}</div><div class="dcol">${DOLL.R.map(sl => dollTile(c, who, sl)).join('')}</div>
    <div class="drow">${DOLL.B.map(sl => dollTile(c, who, sl)).join('')}</div></div>
    ${setChips(c, who)}<p class="small muted center" style="margin:6px 0 0">Touche un emplacement pour changer d'objet${hero ? '' : ' (en champ de bataille, ses caractéristiques comptent)'}. <span style="color:#8fe39e">▲</span> : un objet libre ferait mieux.</p>`;
}
// Différence d'effets pour une recrue si elle portait l'objet k
function recruitDiff(c, r, k, skip) {
  const a = recruitUnit(c, r), sl = item(k).slot, old = r.eq[sl]; r.eq[sl] = k;
  let b; try { b = recruitUnit(c, r); } finally { if (old) r.eq[sl] = old; else delete r.eq[sl]; }
  const out = [], add = (d, txt) => { if (Math.abs(d) > 1e-9) out.push(`<span class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : '−'}${txt}</span>`); };
  add(b.max - a.max, `${Math.abs(b.max - a.max)} PV`); add(b.atk - a.atk, `${Math.abs(Math.round((b.atk - a.atk) * 10) / 10).toString().replace('.', ',')} attaque`);
  add(b.crit - a.crit, `${pct(Math.abs(b.crit - a.crit))} critique`); add((b.dodge || 0) - (a.dodge || 0), `${pct(Math.abs((b.dodge || 0) - (a.dodge || 0)))} esquive`); add((b.regen || 0) - (a.regen || 0), `${Math.abs((b.regen || 0) - (a.regen || 0))} de soin`);
  const sd = setDelta(c, r, k, skip);
  return (out.length ? `<div class="fxd small">Pour ${esc(r.name)} : ${out.join(' · ')}</div>` : sd ? '' : `<div class="fxd small muted">Pour ${esc(r.name)} : aucun changement</div>`) + sd;
}
// Volet d'un emplacement : l'objet porté, puis ce qu'on peut mettre à la place (meilleurs d'abord)
function slotSheet(c, who, sl) {
  return new Promise(done => {
    const hero = who === 'hero', eq = eqOf(c, who), main = hero ? null : recruitInfo(who).K.main;
    const line = k => hero ? statLine(c, k) : statLineFor(c, k, main);
    const cur = eq[sl];
    const cands = slotCands(c, who, sl).sort((a, b) => !!wearer(c, a) - !!wearer(c, b) || worth(c, who, b) - worth(c, who, a));
    const whoName = k => { const w = wearer(c, k); return !w ? '' : w === 'hero' ? 'ton héros' : c.recruits.find(x => x.id === w)?.name || ''; };
    const bg = document.createElement('div'); bg.className = 'abc-bg';
    bg.innerHTML = `<div class="abc sheet"><div class="row abhead">${icon(SLOT_ICO[sl], { frame: false, size: 26, color: 'var(--gold)' })}<b class="grow">${esc(sl[0].toUpperCase() + sl.slice(1))}${hero ? '' : ` · ${esc(who.name)}`}</b><button class="btn ghost small" data-x aria-label="Fermer">✕</button></div>
      <div class="abbody">
        ${cur ? `<div class="item ps-cur"><span class="row" style="gap:10px">${icon(itemIco(cur), { size: 40, color: QHEX[item(cur).q], bg: '#120e0a' })}<span><b class="q${item(cur).q}">${esc(item(cur).name)}</b><div class="small muted">Porté · niv. d'objet ${ilvl(cur)} · ${line(cur)}</div></span></span><button class="btn ghost small" data-off>Retirer</button></div>${setBlock(c, who, cur)}` : '<p class="small muted">Rien n\'est porté ici.</p>'}
        <h4>${cands.length ? 'À mettre à la place' : 'Aucun autre objet pour cet emplacement'}</h4>
        <div class="list">${cands.map(k => { const it = item(k), w = whoName(k); return `<div class="pcand"><button class="card" data-put="${k}">${icon(itemIco(k), { size: 40, color: QHEX[it.q], bg: '#120e0a' })}<div class="grow"><b class="q${it.q}">${esc(it.name)}</b>${bagNew.has(k) ? ' <span class="newtag">Nouveau</span>' : ''}<div class="small muted">Niv. d'objet ${ilvl(k)} · ${line(k)}</div>${hero ? fxDiff(c, k) : recruitDiff(c, who, k)}${w ? `<div class="small" style="color:var(--gold)">Porté par ${esc(w)} : il lui sera repris</div>` : ''}</div><span class="small">Équiper</span></button>${w || OWN.includes(k) ? '' : `<button class="psell" data-sellk="${k}">Vendre · ${money(sellPrice(c, k))}</button>`}</div>`; }).join('')}</div>
        ${cands.length ? '' : '<p class="small muted">Les quêtes, les élites et les donjons en rapportent.</p>'}
      </div></div>`;
    let sold = false; const close = changed => { bg.remove(); done(changed || sold); };
    // vendre : un premier toucher demande confirmation, le second vend
    $$('[data-sellk]', bg).forEach(b => b.onclick = () => { const k = b.dataset.sellk; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Toucher encore pour vendre'; return; } if (sellItem(c, k)) { sfx('coin'); saveLocal(); sold = true; toast(`Vendu : ${item(k)?.name || ''}`); b.closest('.pcand').remove(); } });
    $('[data-x]', bg).onclick = () => close(false);
    bg.addEventListener('click', e => { if (e.target === bg) close(false); });
    $('[data-off]', bg)?.addEventListener('click', () => { delete eq[sl]; saveLocal(); close(true); });
    $$('[data-put]', bg).forEach(b => b.onclick = () => {
      const k = b.dataset.put;
      // un objet n'est porté que par un seul personnage : on le reprend à son porteur
      const cheer = withSets(c, who, () => {
        Object.keys(c.eq).forEach(s => { if (c.eq[s] === k) delete c.eq[s]; });
        c.recruits.forEach(r => Object.keys(r.eq).forEach(s => { if (r.eq[s] === k) delete r.eq[s]; }));
        eq[sl] = k;
      });
      saveLocal(); if (!cheer) sfx('loot'); close(true);
    });
    document.body.append(bg);
  });
}
const wireDoll = (c, who, redraw) => { wireSets(c, who); $$('[data-ps]').forEach(b => b.onclick = async () => { if (await slotSheet(c, who, b.dataset.ps)) keepScroll(redraw); }); };

let recTab = 'gear', recFrom = null;
function recruitView(id, from) {
  if (from !== undefined) recFrom = from; else if (!$('[data-rtab]')) recFrom = null;
  const c = me(), r = c.recruits.find(x => x.id === id); if (!r) return buildingView('barracks');
  const { K, S } = recruitInfo(r), on = c.party.includes(id), p = promoteCost(c, r), can = canPromote(c, r);
  let body = '';
  if (recTab === 'gear') body = `<div class="panel">${dollHTML(c, r)}</div><button class="btn ghost block" data-recshop>${icon('honor', { frame: false, size: 18, color: '#ffd24a' })} L'équiper chez l'intendant</button>`;
  else if (recTab === 'tal') body = `<div class="list">${recruitTalents(r).map((t, i) => `<div class="card tline ${t.on ? 'on' : ''}">${icon(t.on ? 'e_star' : 'lock', { frame: false, size: 26, color: t.on ? QCOL[3 + i] : 'var(--muted)' })}<div class="grow"><b style="color:${t.on ? QCOL[3 + i] : 'inherit'}">${esc(t.name)}</b><div class="small muted">${esc(t.desc)}</div></div><span class="small muted">${t.on ? 'actif' : (i ? 'Champion' : 'Vétéran')}</span></div>`).join('')}</div>
    ${!p ? '<p class="small muted center">Rang maximal atteint.</p>' : (() => { const Q = D.recruits.quality[r.q + 1]; return `<div class="panel"><h3>Promotion : <span style="color:${QCOL[r.q + 1]}">${esc(Q.name)}</span></h3><p class="small">${r.q + 1 <= 4 ? `Débloque le talent « ${esc(recruitTalents(r)[r.q - 2].name)} » et +5 % de puissance.` : 'Apparence de héros et +5 % de puissance.'}</p><p class="small muted">${p.shards ? `💜 ${p.shards} fragments d'âme (tu en as ${c.shards || 0})` : `${icon('honor', { frame: false, size: 16, color: '#c97bff' })} ${p.insignia} insignes (tu en as ${c.insignia}) · ${money(p.copper)}${p.lvl ? ` · niveau ${p.lvl}` : ''}`}</p><button class="btn block" data-promote ${can ? '' : 'disabled'}>Promouvoir ${esc(r.name)}</button></div>`; })()}`;
  else body = `<div class="panel"><p>${esc(S.desc)}</p><p class="small muted">Origine : ${esc(r.origin)}</p><p class="small muted">Caractéristique principale : ${D.classes.stats[K.main]}.</p></div>${r.cls === 'voidwalker' ? '<p class="small muted center">Ton démon reste lié à toi tant que tu gardes le talent Marcheur du Vide.</p>' : `<button class="btn ghost block" data-dismiss>Renvoyer ${esc(r.name)}</button>`}`;
  app.innerHTML = hudHTML(c) + `<button class="btn ghost small" data-back>← ${recFrom === 'bag' ? 'Sac' : 'Caserne'}</button>
    ${headCard(roleIco(r, { size: 54 }), `<span style="color:${QCOL[r.q]}">${esc(r.name)}</span>`, `<span style="color:${CLS_COLOR[r.cls]}">${esc(K.name)} · ${esc(S.name)}</span> · ${esc(D.recruits.roles[S.role])} · ${esc(D.recruits.quality[r.q].name)}`, { right: `<button class="btn small ${on ? '' : 'ghost'}" data-party1>${on ? '✓ Escouade' : 'Prendre'}</button>` })}
    ${segHTML('data-rtab', recTab, [['gear', 'Tenue', recUp(c, r)], ['tal', 'Talents', can ? '!' : 0], ['info', 'Fiche']])}${body}` + tabsHTML();
  const re = () => keepScroll(() => recruitView(id));
  $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; hub(); });
  $('[data-back]').onclick = () => { if (recFrom === 'bag') { tab = 'bag'; hub(); } else buildingView('barracks'); };
  $$('[data-rtab]').forEach(b => b.onclick = () => { recTab = b.dataset.rtab; re(); });
  $('[data-party1]').onclick = () => { if (!on && expedAway(c, id)) return toast('Cette recrue est en expédition. Elle revient bientôt.'); if (on) c.party = c.party.filter(x => x !== id); else { c.party.push(id); if (c.party.length > 2) c.party.shift(); } saveLocal(); sfx('tap'); re(); };
  $('[data-recshop]')?.addEventListener('click', () => { shopWho = id; shopSet = null; bgShop(() => recruitView(id)); });
  wireDoll(c, r, () => recruitView(id));
  $('[data-promote]')?.addEventListener('click', async () => {
    if (!promote(c, r)) return; saveLocal(); sfx('lvl');
    await modal(`<div class="center">${roleIco(r, { size: 72 })}<h2 style="color:${QCOL[r.q]}">${esc(r.name)} : ${esc(D.recruits.quality[r.q].name)} !</h2>${r.q <= 4 ? `<p>Nouveau talent : <b>${esc(recruitTalents(r)[r.q - 3].name)}</b>. ${esc(recruitTalents(r)[r.q - 3].desc)}</p>` : '<p>Une légende vivante rejoint tes rangs.</p>'}</div>`, [{ t: 'En avant !' }]);
    recruitView(id);
  });
  $('[data-dismiss]')?.addEventListener('click', async () => {
    if (r.id === 'rival') return modal(`<h2>${esc(r.name)} reste</h2><p>« ${r.sex === 'f' ? 'Je suis rentrée' : 'Je suis rentré'}. Je ne repars plus. »</p>`, [{ t: 'Tant mieux' }]);
    if (await modal(`<p>Renvoyer <b>${esc(r.name)}</b> ? Ses objets retournent dans ton sac.</p>`, [{ t: 'Annuler' }, { t: 'Renvoyer' }]) !== 1) return;
    c.recruits = c.recruits.filter(x => x.id !== id); c.party = c.party.filter(x => x !== id); recTab = 'gear'; saveLocal(); buildingView('barracks');
  });
  scrollTo(0, 0);
}
const statLineFor = (c, k, main) => Object.entries(itemStats(c, k, main)).map(([s, v]) => `+${v} ${D.classes.stats[s]}`).join(', ') + echoTxt(c, k, main) + sureTxt(k) || 'aucune caractéristique';

/* ---- Bastion : bâtiments cosmétiques, trophées, révision ---- */
const TIER = ['#6b6157', '#b07a3c', '#c9d1d9', '#ffd24a']; // ruine, bronze, argent, or
// Ce qu'il faut, ce qu'on a, ce qui manque : une ligne par ressource
const needHTML = (c, cost) => `<div class="need">${Object.entries(cost).map(([k, v]) => {
  const M = D.bastion.materials[k], cu = k === 'copper', h = cu ? c.copper : c.mats[k] || 0, ok = h >= v, f = x => cu ? money(x).replace(/ <span class="(silver|copper)-c">0 p[ac]<\/span>/g, '') : x;
  return `<div class="${ok ? 'ok' : 'ko'}">${cu ? icon('coins', { frame: false, size: 20, color: '#ffd24a' }) : icon(M.icon, { frame: false, size: 20, color: M.color })}<span>${cu ? 'Pièces' : esc(M.name)}${ok ? '' : `<small>Il te manque ${f(v - h)}${cu ? '' : ` · ${esc(M.how.split(' (')[0])}, champs de bataille`}</small>`}</span><span class="nh"><b>${f(h)}</b> / ${f(v)}</span></div>`;
}).join('')}</div>`;

/* ---- Onglet Bastion : champs de bataille et bâtiments ---- */
function bastionTab(c) {
  if (grantFree(c)) saveLocal();
  const B = D.bastion, L = levelOf(c.xp).level;
  if (!B || !bastionOpen(c)) {
    // avant le niveau 11 : ce qui attend le joueur, et le chemin qu'il lui reste
    const need = B?.unlockLevel || 11; let tot = 0; for (let l = 1; l < need; l++) tot += xpToNext(l);
    const pct = Math.min(100, c.xp / tot * 100);
    return `<div class="btab"><div class="bban off"><div class="row">${icon('bastion', { size: 44, frame: false, color: '#c9d1d9' })}<div class="grow"><h2>Bastion</h2><div class="small">S'ouvre au niveau ${need} · tu es niveau ${L}</div></div></div><div class="bar" style="margin-top:10px"><i style="width:${pct}%"></i></div></div>
      <div class="panel"><p>${esc(fac(c, { A: 'Gryan Stoutmantle prépare un avant-poste pour toi au pied de la Colline des Sentinelles.', H: 'Thork, le chef de la Croisée, garde pour toi un campement aux portes des Tarides.' }))} Au niveau ${need}, il sera à toi :</p>
      <div class="list small">
        <div class="item"><span class="row" style="gap:8px">${icon('barracks', { frame: false, size: 20, color: '#ffd24a' })}<b>Caserne</b></span><span class="muted">2 recrues à engager</span></div>
        <div class="item"><span class="row" style="gap:8px">${icon('hall', { frame: false, size: 20, color: '#ffd24a' })}<b>Bâtiments</b></span><span class="muted">${esc(bName(c, 'library').toLowerCase())}, ${esc(bName(c, 'inn').toLowerCase())}…</span></div>
        <div class="item"><span class="row" style="gap:8px">${icon('flag', { frame: false, size: 20, color: '#8d8371' })}<b>Champs de bataille</b></span><span class="muted" style="white-space:nowrap">au niveau 13</span></div>
      </div><p class="small muted">Les jetons de bataille se gagneront en apprenant : un élite vaincu, un donjon nettoyé, une belle descente dans la Mine aux erreurs.</p></div></div>`;
  }
  const r = rankOf(c);
  return `<div class="btab"><div class="bban"><div class="row">${icon('bastion', { size: 44, frame: false, color: '#fff3d6' })}<div class="grow"><h2>${lamps(c)[0] < lamps(c)[1] ? 'Le Bastion oublié' : esc(fac(c, B.name))}</h2><div class="small">${esc(bastionTitle(c))} · niveau ${bastionLevel(c)}${r ? ` · ${esc(rankName(c, r))}` : ''}</div></div></div></div>
    ${faireHTML(c, 'bastion')}${bgOpenFor(c) ? '' : `<div class="plock2">${icon('lock', { frame: false, size: 16, color: '#ffd24a' })} Les champs de bataille s'ouvrent au niveau 13.</div>${(bpane = 'bld', '')}`}<div class="seg" role="tablist" ${bgOpenFor(c) ? '' : 'hidden'}><button data-pane="bg" class="${bpane === 'bg' ? 'on' : ''}">${icon('pvp', { frame: false, size: 18 })} Champs de bataille</button><button data-pane="bld" class="${bpane === 'bld' ? 'on' : ''}">${icon('hall', { frame: false, size: 18 })} Bâtiments</button></div>
    ${bpane === 'bg' ? bgPaneHTML(c) : bldPaneHTML(c)}</div>`;
}
// Ce qui attend aujourd'hui dans les bâtiments : [bâtiment, texte, icône, action directe]
function bldTasks(c) {
  const out = [], d = dailyOf(c);
  if (nightReady(c)) out.push(['home', 'Dormir à la Maison', 'w_moon', 'night']);
  { const n = missionsDues(c); if (n) out.push(['hall', `${n} mission${n > 1 ? 's' : ''} à recevoir`, 'scroll']); }
  if (bLevel(c, 'library') >= 2 && !d.words) out.push(['library', 'Mots du jour', 'wordsearch', 'words']);
  if (bLevel(c, 'library') && learnedCons(c).length && c.write?.day !== new Date().toDateString()) out.push(['library', 'Glyphe du jour', 'w_quill_scroll', 'scribe']);
  if (bLevel(c, 'library')) { const n = souvNew(c).length; if (n) out.push(['library', n > 1 ? `${n} souvenirs à écouter` : 'Un souvenir à écouter', 'g_hourglass', 'souv']); }
  if (bLevel(c, 'inn') >= 3 && !d.rumor) out.push(['inn', 'Les lettres perdues', 'g_envelope', 'rumor']);
  if (expedOn(c) && (c.exp ? expedBack(c) : c.expd !== new Date().toDateString() && c.recruits.length > c.party.length)) out.push(['barracks', c.exp ? 'Rapport d\'expédition' : 'Expédition à lancer', 'g_compass', 'exp']);
  if (diceOn(c) && c.dice4?.d !== new Date().toDateString()) out.push(['inn', 'Dés menteurs', 'g_dice_six_faces_five', 'dice']);
  if (warReady(c)) out.unshift(['hall', warReady(c), 'g_battle_axe', 'war']);
  if (postOn(c) && postNew(c)) out.push(['post', c.post4?.cur ? 'Une lettre est arrivée' : 'Des inconnus t\'écrivent', 'g_envelope', 'post4']);
  if (revOn(c) && revOf(c) && !c.rev.done) out.push(['trophies', 'Revanche de la semaine', 'trophyhall', 'rev']);
  if (raceOn(c) && c.race4?.d !== new Date().toDateString()) out.push(['stable', 'Course du jour', 'g_horseshoe', 'race']);
  return out;
}
// Niveau 4 des bâtiments : chacun attend un donjon de la partie A2
const bldNeed = (c, b) => { const n = b.levels[bLevel(c, b.id)]?.need, u = n && D.units.find(x => x.id === n); if (n && !u && c.ng) return 'acte 2'; if (!u) return ''; const did = dungeonOf(c, u), d = D.dungeons[did]; return d?.bosses.every(x => bossDone(c, did, x)) ? '' : fac(c, d?.name) || u.title; };
const bldReq = (c, b) => { const B = D.bastion; return signLv(c, b.id) ? signWait(c, b.id) : b.closed ? 'Indisponible pour le moment : il ouvrira avec les métiers.' : !bUnlocked(c, b) ? `S'ouvre au niveau ${b.lvl} : continue l'aventure !` : b.req && !bLevel(c, b.req) ? `Construis d'abord : ${fac(c, B.buildings.find(x => x.id === b.req).name)}.` : bldNeed(c, b) ? `Le niveau ${bLevel(c, b.id) + 1} s'ouvre avec le donjon « ${bldNeed(c, b)} ».` : b.rank && rankOf(c) < b.rank ? `Réservé au rang ${b.rank} : ${D.pvp.ranks[b.rank - 1][c.faction]}.` : ''; };
const bldUp = (c, b) => { const next = b.levels[bLevel(c, b.id)]; return next && !bldReq(c, b) && canAfford(c, next.cost); };
function bldPaneHTML(c) {
  const B = D.bastion, T = bldTasks(c);
  const tile = b => {
    if (!bLevel(c, b.id) && signLv(c, b.id)) { const ok = signReady(c, b.id); return `<button class="bt2 dim ${ok ? 'due' : ''}" data-bld="${b.id}">${icon(fac(c, b.icon), { size: 40, color: ok ? '#a99a78' : '#565368', frame: false })}<span class="grow"><b>${esc(fac(c, b.name))}</b>${lvlPips(0, signLv(c, b.id))}<span class="small ${ok ? 'todo' : 'muted'}">${ok ? 'À relire' : 'Éteint'}</span></span></button>`; }
    const L = bLevel(c, b.id), max = b.levels.length, req = bldReq(c, b), soon = !bUnlocked(c, b), t = L && T.find(x => x[0] === b.id), up = bldUp(c, b);
    return `<button class="bt2 ${L ? 'l' + Math.min(L, 3) : 'ruin'} ${!L && req ? 'locked' : ''}" data-bld="${b.id}">${icon(fac(c, b.icon), { size: 40, color: TIER[Math.min(L, 3)], frame: false })}<span class="grow"><b>${esc(fac(c, b.name))}</b>${L ? lvlPips(L, max) : ''}<span class="small ${t || up ? 'todo' : 'muted'}">${t ? esc(t[1]) : up ? (L ? 'À améliorer' : 'À construire') : L ? '' : b.closed ? 'Avec les métiers' : soon ? `Niveau ${b.lvl}` : req ? 'Verrouillé' : 'En ruine'}</span></span>${up ? '<em class="bnew upn">▲</em>' : ''}</button>`;
  };
  return `<div class="mats4">${Object.entries(B.materials).map(([k, M]) => `<button data-mat="${k}">${icon(M.icon, { frame: false, size: 22, color: M.color })}<b>${c.mats[k] || 0}</b></button>`).join('')}<button data-bldinfo aria-label="Explications">?</button></div>
    ${marketCard(c)}${T.some(t => t[2] !== 'scroll') ? `<div class="todos"><b>Aujourd'hui, si tu veux</b>${T.map((t, i) => t[2] === 'scroll' ? '' : `<button data-task="${i}">${icon(t[2], { frame: false, size: 20, color: 'var(--gold)' })} ${esc(t[1])}</button>`).join('')}</div>` : ''}
    ${oubliHTML(c)}<div class="bgrid2">${B.buildings.map(tile).join('')}</div>${homeTile(c)}${portCard(c)}`;
}
// L'Hôtel des ventes s'ouvre du Bastion ou de la fiche d'un bâtiment, et y ramène
const openMarket = from => marketView(me(), () => from ? keepScroll(() => buildingView(from)) : keepScroll(() => hub()));
document.addEventListener('click', e => { const b = e.target.closest?.('[data-market]'); if (b) openMarket(b.dataset.market); });
const doTask = (c, t) => { buildingView(t[0]); if (t[3]) $(`[data-${t[3]}]`)?.click(); };
wire.bastion = c => {
  $$('[data-pane]').forEach(b => b.onclick = () => { bpane = b.dataset.pane; hub(); });
  $$('[data-bld]').forEach(b => b.onclick = () => buildingView(b.dataset.bld));
  $$('[data-bg]').forEach(b => b.onclick = () => bgView(b.dataset.bg));
  $$('[data-task]').forEach(b => b.onclick = () => doTask(c, bldTasks(c)[+b.dataset.task]));
  $$('[data-mat]').forEach(b => b.onclick = () => { const M = D.bastion.materials[b.dataset.mat]; modal(`<div class="center">${icon(M.icon, { size: 60, color: M.color })}</div><h2>${M.name} <span class="small muted">× ${c.mats[b.dataset.mat] || 0}</span></h2><p>D'où il vient : ${esc(M.how)}.</p>`, marketOn(c) ? [{ t: 'Échanger', c: 'ghost' }, { t: 'Compris' }] : [{ t: 'Compris' }]).then(i => { if (i === 0 && marketOn(c)) openMarket(''); }); });
  $('[data-bldinfo]')?.addEventListener('click', () => modal(`${lamps(c)[1] ? oubliInfo(c) : `<h2>${esc(fac(c, D.bastion.name))}</h2><p>${esc(fac(c, D.bastion.story))}</p>`}<p class="small muted">Le Bastion ne rend pas ton héros plus fort au combat : chaque niveau de bâtiment t'aide à apprendre et à progresser (missions, mots du jour, repos, recrues…).</p>${canonLore('bastion')}`, [{ t: 'Compris' }]));
  $('[data-squad]')?.addEventListener('click', () => buildingView('barracks')); $('[data-port]')?.addEventListener('click', () => portView());
  if (bpane === 'bg') wireBgPane(c);
};

const rulesCard = c => rulesOn(c) ? `<button class="crybar rgcard" data-rules style="--c:#d9a441">${cover(44)}<span class="grow"><b>Le Livre des règles</b><span class="small muted">${(n => n ? `${n} nouvelle${n > 1 ? 's' : ''} page${n > 1 ? 's' : ''} à lire` : `${rulesCount(c)[0]} pages, avec tes propres chiffres`)(rulesNew(c).length)}</span></span>${rulesNew(c).length ? `<em class="bnew">${rulesNew(c).length}</em>` : '<i class="chev">›</i>'}</button>` : '';   // le livre passe avant les travaux
// La Maison (Nouvelle Partie+) : même page qu'un bâtiment, avec ses pièces
function homeView() {
  const c = me(); setScene('bastion'); app.innerHTML = hudHTML(c) + `<div class="btab"><button class="btn ghost small" data-back>← Bastion</button>${homeHTML(c)}</div>` + tabsHTML(); wireTabs();
  $('[data-back]').onclick = () => { tab = 'bastion'; bpane = 'bld'; hub(); scrollTo(0, 0); }; wireHome(c, () => { tab = 'bastion'; keepScroll(homeView); }); scrollTo(0, 0);
}
function buildingView(id) {
  if (id === 'home') return homeView();
  setScene(id === 'library' ? 'study' : 'bastion');
  const c = me(), B = D.bastion, b = B.buildings.find(x => x.id === id), L = bLevel(c, id), max = b.levels.length, next = b.levels[L], req = bldReq(c, b);
  let h = hudHTML(c) + `<div class="btab"><button class="btn ghost small" data-back>← Bastion</button>
    ${headCard(icon(fac(c, b.icon), { size: 56, color: TIER[Math.min(L, 3)] }), esc(fac(c, b.name)), L ? lvlPips(L, max) + ` niveau ${L}` : signLv(c, id) ? 'Éteint' : b.closed ? 'Indisponible' : 'En ruine', { help: 'data-binfo' })}${b.feature === 'library' ? rulesCard(c) : ''}`;
  if (L) h += signCard(c, id);
  if (!L && signLv(c, id)) h += dimHTML(c, id);
  else if (next && !b.closed) h += `<div class="panel upcard"><div class="row" style="gap:10px;justify-content:space-between"><div class="grow"><span class="small muted">${L ? `Niveau ${L + 1}` : 'À construire'}</span><br><b>${esc(b.perks?.[L] || fac(c, next.look))}</b></div></div>${needHTML(c, next.cost)}${marketLink(c, next.cost, id)}<div><button class="btn block" data-build ${!req && canAfford(c, next.cost) ? '' : 'disabled'}>${L ? 'Améliorer' : 'Construire'}</button></div>${req ? `<p class="small" style="color:var(--gold);margin:8px 0 0">${esc(req)}</p>` : ''}</div>`;
  h += boardLine(c, id);
  if (L) h += featureHTML(c, b); else h += `<div class="panel"><p>${esc(b.desc)}</p></div>`;
  app.innerHTML = h + '</div>' + tabsHTML(); $('[data-sign]')?.addEventListener('click', () => { sfx('tap'); signView(c, id); });
  $$('[data-tab]').forEach(x => x.onclick = () => { tab = x.dataset.tab; hub(); });
  $('[data-back]').onclick = () => { tab = 'bastion'; bpane = 'bld'; hub(); scrollTo(0, 0); };
  $('[data-binfo]').onclick = () => modal(`<h2>${esc(fac(c, b.name))}</h2><p>${esc(b.desc)}</p>${L ? `<p class="small" style="color:var(--gold)">${esc(fac(c, b.levels[L - 1].look))}</p>` : ''}${b.perks ? `<div class="list small">${b.perks.map((t, i) => `<div class="item perk ${L > i ? 'on' : ''}"><span><b>${L > i ? '✓' : `Niv. ${i + 1}`}</b> ${esc(t)}</span></div>`).join('')}</div>` : ''}`, [{ t: 'Compris' }]);
  $('[data-build]')?.addEventListener('click', async () => {
    if (!canAfford(c, next.cost)) return;
    Object.entries(next.cost).forEach(([k, v]) => { if (k === 'copper') c.copper -= v; else c.mats[k] -= v; });
    c.bastion[id] = L + 1; saveLocal(); sfx('build');
    await modal(`<div class="center">${icon(fac(c, b.icon), { size: 72, color: TIER[Math.min(L + 1, 3)] })}<h2>${esc(fac(c, b.name))} · niveau ${L + 1}</h2><p>${esc(fac(c, next.look))}</p></div>${rulesNote(c)}`, [{ t: 'Magnifique !' }]);
    keepScroll(() => buildingView(id));
  });
  if (L) wireFeature(c, b);
  scrollTo(0, 0);
}
// grande tuile d'action : icône, titre, une ligne ; éteinte quand c'est déjà fait
const actTile = (attr, ic_, t, sub, { off = false, done = false, col = 'var(--gold)' } = {}) => `<button class="btl act ${done ? 'dn' : ''}" ${attr} ${off || done ? 'disabled' : ''}>${icon(ic_, { frame: false, size: 36, color: done ? '#5fbf70' : col })}<b>${t}</b><span class="small muted">${done ? 'Fait · à demain' : sub}</span></button>`;

function featureHTML(c, b) {
  const f = b.feature, L = bLevel(c, b.id);
  if (f === 'craft') return D.crafts ? workshopHTML(c, L) : '';
  if (f === 'hall') {
    let h = `${warCard(c)}<div class="facts"><span>${icon('bastion', { frame: false, size: 18, color: 'var(--gold)' })} ${esc(bastionTitle(c))} · niveau ${bastionLevel(c)}</span>${L >= 2 ? `<span>${icon('coins', { frame: false, size: 18, color: '#ffd24a' })} +${L >= 4 ? 15 : 10} % de pièces</span>` : ''}</div>`;
    if (L >= 3) {
      const d = dailyOf(c), M = D.bastion.materials;
      h += `<div class="panel"><h3>Missions du jour</h3><div class="list">${d.picks.map(id => {
        const m = MISSIONS.find(x => x.id === id), n = Math.min(m.n, d.prog[id] || 0), done = n >= m.n, got = d.claimed[id];
        const gift = Object.entries(m.gift).map(([k, v]) => M[k] ? `${icon(M[k].icon, { frame: false, size: 15, color: M[k].color })} ${v}` : `${v} ${k}`).join(' ') + ` ${icon('coins', { frame: false, size: 15, color: '#ffd24a' })} ${money(MISSION_CP)}`;
        return `<div class="card mis ${got ? 'dn' : ''}">${ringHTML(n / m.n, got ? '✓' : `${n}/${m.n}`, done ? '#5fbf70' : 'var(--gold)')}<div class="grow"><b>${esc(m.txt)}</b><div class="small muted mgift">${got ? 'Reçu' : gift}</div></div>${!got && done ? `<button class="btn small" data-claim="${id}">Recevoir</button>` : ''}</div>`;
      }).join('')}</div><p class="small muted center" style="margin:8px 0 0">Trois nouvelles missions chaque jour.</p></div>`;
    }
    return h;
  }
  if (f === 'inn') {
    const d = dailyOf(c), lv = levelOf(c.xp), r = Math.round(c.rested || 0), q = topped(c) ? 0 : r / lv.need;
    return (L >= 2 ? `<button class="brank" data-restinfo>${ringHTML(Math.min(1, q / 1.5), `${Math.round(q * 100)} %`, '#5fa8ff')}<span class="grow"><b>${xpf(r)} XP de repos</b><span class="small muted">Double l'XP que tu gagnes, tant qu'il en reste</span></span><span class="q">?</span></button>` : '')
      + `<div class="btiles">${mailOn(c) ? actTile('data-rumor', 'g_envelope', 'Les lettres perdues', d.rumor >= TOURS ? 'Le sac est vide jusqu\'à demain' : d.rumor ? `Encore ${TOURS - d.rumor} tournée${TOURS - d.rumor > 1 ? 's' : ''} aujourd\'hui` : 'À qui sont-elles ? Écoute les rumeurs', { col: '#f0c46a' }) : ''}${actTile('data-inn', 'inn', 'Tendre l\'oreille', 'Une conversation au hasard')}${diceOn(c) ? actTile('data-dice', 'g_dice_six_faces_five', 'Les Dés menteurs', c.dice4?.d === new Date().toDateString() ? 'Une partie pour le plaisir' : 'Un jeton à gagner aujourd\'hui', { col: '#ff9d5a' }) : ''}</div><div class="panel hidden" data-innbox></div>`;
  }
  if (f === 'library') {
    const d = dailyOf(c), n = learnedCons(c).length, gl = c.write?.day === new Date().toDateString();
    return `${souvCard(c)}${booksCard(c)}<div class="btiles">${L >= 2 ? actTile('data-words', 'wordsearch', 'Mots mêlés du jour', 'Six mots cachés, d\'abord ceux qui s\'effacent', { done: !!d.words }) : ''}${trOnly(c) ? '' : actTile('data-scribe', 'w_quill_scroll', 'Atelier du scribe', n ? (gl ? `${n} consonnes à écrire · glyphe fait` : 'Glyphe du jour à écrire') : 'Apprends d\'abord des consonnes', { off: !n, col: '#e8d3a0' })}
      ${actTile('data-grim', 'w_book', 'Grimoire', 'Toutes tes fiches de grammaire', { col: '#c9a0ff' })}${actTile('data-lex', 'w_bookshelf', 'Lexique', `${libWords(c).length} mots à écouter`, { col: '#7fb8ff' })}</div>${L >= 3 ? '<p class="small muted center">✨ Traités de métier : +5 % d\'Inspiration dans tous les métiers.</p>' : ''}`;
  }
  if (f === 'trophies') {
    const all = trophyDungs(c), G = troGroups(c), cur = G.some(g => g[0] === troTab) ? troTab : G[0][0], [, , dungs, elites] = G.find(g => g[0] === cur);
    const nk = did => D.dungeons[did].bosses.filter(bs => c.kills[`${did}.${bs.id}`]).length, n = D.units.filter(u => c.kills[`${u.id}.elite`]).length + all.reduce((a, [did]) => a + nk(did), 0), nr = Object.keys(c.relics || {}).length;
    const tile = ([did, d]) => { const k = nk(did), full = k === d.bosses.length, fl = c.flawless?.[did], rl = relicGot(c, did) && relicOf(did); return `<button class="trh ${rl ? 'win' : fl ? 'fl' : full ? 'full' : k ? '' : 'none'}" data-tro="${did}">${rl ? `<i class="lau">${icon('g_laurel_crown', { frame: false, size: 66, color: '#fff3c0' })}</i>` : ''}${icon(rl ? rl.icon : k ? D.relics[did]?.bosses?.[d.bosses.at(-1).id] || 'dungeon' : 'lock', { frame: false, size: 28, color: rl ? '#fff3c0' : full ? '#ffd24a' : k ? '#c9a57a' : '#6a5c48' })}<b>${esc(TRS[did] || d.name)}</b><span class="small">${rl ? 'Conquis' : k ? `${k}/${d.bosses.length}${fl ? ' · intouchable' : ''}` : ''}</span></button>`; };
    const ng = Object.keys(c.gold || {}).length;
    return `${revCard(c)}<div class="facts"><span>${icon('trophy', { frame: false, size: 18, color: '#ffd24a' })} ${n}</span>${ng ? `<span>${icon('trophy', { frame: false, size: 18, color: '#ff9a2a' })} ${ng} en or</span>` : ''}${L >= 2 ? `<span>${icon('w_chart', { frame: false, size: 18, color: '#7fe08a' })} +${(trophyXp(c) * 100).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} % d'XP</span>` : ''}${L >= 3 ? `<span>${icon('recruit', { frame: false, size: 18, color: '#ffb03a' })} recrues −25 %</span>` : ''}<span>${icon('g_laurel_crown', { frame: false, size: 18, color: '#ffcf5a' })} ${nr} donjon${nr > 1 ? 's' : ''} conquis</span></div>
      ${G.length > 1 ? segHTML('data-trotab', cur, G.map(g => [g[0], `${g[1]} ${g[2].filter(([did]) => relicGot(c, did)).length}/${g[2].length}`])) : ''}<div class="trhs">${dungs.map(tile).join('')}</div>${elites.length ? `<button class="brank" data-tro="elites:${cur}">${icon('elite', { frame: false, size: 30, color: '#ffd24a' })}<span class="grow"><b>Élites</b> <span class="small muted">${elites.filter(u => c.kills[`${u.id}.elite`]).length} sur ${elites.length} vaincus</span></span><i class="chev">›</i></button>` : ''}
      <p class="small muted center trleg"><i class="full"></i> nettoyé <i class="fl"></i> sans mourir <i class="win"></i> conquis au Gantelet</p>${featsCard(c)}`;
  }
  if (f === 'barracks') return barracksRecruitsHTML(c);
  if (f === 'stable') {
    const M = D.bastion.mounts, own = M.filter(m => mountOwned(c, m)).sort((a, b) => b.xp - a.xp), no = M.filter(m => !own.includes(m)), on = own.find(m => m.id === c.mount);
    const SL = bLevel(c, 'stable'), today_ = new Date().toDateString(), bag = c.saddle === today_, H = c.faction === 'H', perk = (on, ic, t, d) => `<div class="stpk ${on ? 'on' : ''}">${icon(on ? ic : 'lock', { frame: false, size: 26, color: on ? '#ffd98a' : '#8d8371' })}<div><b>${t}</b><small>${d}</small></div></div>`;
    return `${on ? `<div class="sthero"><span>${mountPic(on.id, c.faction, 132)}</span><div><span class="small muted">En selle</span><b>${esc(fac(c, on.name))}</b><span class="small okc">+${on.xp} % d'XP sur les quêtes</span></div></div>` : `<div class="sthero off"><span>${icon(fac(c, { A: 'stable', H: 'wolf' }), { frame: false, size: 72, color: '#8a7a60' })}</span><div><b>Tu vas à pied</b><span class="small muted">Touche une monture pour partir avec elle.</span></div></div>`}
      <p class="small muted center">Une seule monture à la fois : seul le bonus de celle que tu montes compte.</p>
      ${raceOn(c) ? `<button class="crybar" data-race style="--c:#8fd06a">${icon('g_mountain_road', { frame: false, size: 38, color: '#8fd06a' })}<span class="grow"><b>La Course</b><span class="small muted">${c.race4?.best ? `Record : ${c.race4.best.toFixed(1).replace('.', ',')} s · ` : ''}${c.race4?.d === today_ ? 'cours pour le record' : 'des matériaux à gagner aujourd\'hui'}</span></span><i class="chev">›</i></button>` : ''}
      <div class="stpks">${perk(SL >= 2, 'bag', 'Les sacoches', SL < 2 ? 'Au niveau 2' : !on ? 'Monte en selle pour t\'en servir' : bag ? 'Déjà vidées aujourd\'hui' : 'Ta prochaine quête rapporte des matériaux en plus')}${perk(SL >= 3, 'pvp', 'La cavalerie', SL < 3 ? 'Au niveau 3' : 'Tes alliés en champ de bataille : +5 % de vie et d\'attaque')}</div>
      ${own.length ? `<h3 class="stt">${H ? 'Ton chenil' : 'Ton écurie'} <small class="muted">${own.length} sur ${M.length}</small></h3><div class="trhs">${own.map(m => `<button class="trh mtc ${m === on ? 'win' : 'full'}" data-mount="${m.id}" aria-pressed="${m === on}">${mountPic(m.id, c.faction, 76)}<b>${esc(fac(c, m.name))}</b><span class="small">${m === on ? 'En selle' : `Monter · +${m.xp} %`}</span></button>`).join('')}</div>` : ''}
      ${no.length ? `<h3 class="stt">À gagner</h3><div class="trhs four">${no.map(m => `<button class="trh mtc none" data-mhow="${m.id}">${mountPic(m.id, c.faction, 62, 'no')}<b>${esc(fac(c, m.name))}</b></button>`).join('')}</div>` : ''}`;
  }
  if (f === 'post') {
    const Lg = c.login || { streak: 0, best: 0 }, slot = Lg.streak % 7, k = postMult(c);
    return `${postCard(c)}<div class="panel center"><div class="bigday">${icon('letter', { frame: false, size: 34, color: '#ffd24a' })}<b>${Lg.streak}</b><span>jour${Lg.streak > 1 ? 's' : ''} d'affilée</span></div><p class="small muted" style="margin:2px 0 10px">Record : ${Lg.best || 0}</p>${loginTrack(slot)}
      <p class="small">Demain : jour ${slot + 1}${levelOf(c.xp).level < 60 ? `, ${Math.round(LOGIN_DAYS[slot] * k)} % d'un niveau en repos` : ''}${slot === 6 ? ', et les pièces doublées' : ''}.</p><p class="small muted" style="margin-bottom:0">Courrier à la première ouverture du jour, coffre à celle de la semaine. ${L >= 2 ? 'Un jour manqué ne casse pas ta série.' : 'Un jour manqué remet la série à zéro.'}</p></div>`;
  }
  if (f === 'statue') return `<div class="panel center">${icon('statue', { frame: false, size: 80, color: '#ffd24a' })}<h3>Gloire éternelle</h3><p>${esc(titled(c))}</p><p class="small muted">Les recrues viennent de tout ${c.faction === 'H' ? 'Kalimdor' : 'Azeroth'} pour voir ta statue.</p></div>`;
  return `<div class="panel"><p class="muted">Ce bâtiment servira bientôt : ${esc(b.desc.replace('Bientôt : ', ''))}</p></div>`;
}
// Salle des trophées : acte 1, acte 2, raids. Chaque groupe : [clé, titre, donjons, unités des élites]
let troTab = 'a1';
const TRS = { rfc: 'Ragefeu', wc: 'Lamentations', dm: 'Mortemines', rfk: 'Kraal', smgy: 'Cimetière écarlate', bfd: 'Brassenoire', sfk: 'Ombrecroc', echo: 'Antre de Zalazane', rfd: 'Souilles', smcath: 'Monastère écarlate', mara1: 'Maraudon, grottes', mara2: 'Maraudon, chutes', st1: 'Atal\'Hakkar, galeries', st2: 'Atal\'Hakkar, sanctuaire', brd1: 'Rochenoire, prison', brd2: 'Rochenoire, cité', lbrs: 'Pic inférieur', ubrs: 'Pic supérieur', strat: 'Stratholme', ony: 'Onyxia', bwl: 'Aile noire', aq40: 'Ahn\'Qiraj' };
function troGroups(c) {
  const all = trophyDungs(c), sea = (D.sea || []).filter(u => seaOpen(c, u)), did3 = sea.map(u => dungeonOf(c, u)), did1 = D.units.filter(isA1).map(u => dungeonOf(c, u)), did2 = D.units.filter(u => !isA1(u)).map(u => dungeonOf(c, u)), is = L => all.filter(([d]) => L.includes(d));
  const raid = all.filter(([d]) => !did1.includes(d) && !did2.includes(d) && !did3.includes(d));
  return [['a1', 'Acte 1', is(did1), D.units.filter(u => isA1(u) && u.elite)], ['a2', 'Acte 2', is(did2), D.units.filter(u => !isA1(u) && u.elite)], ['a3', 'Acte 3', is(did3), sea], ['raid', 'Raids', raid, []]].filter(g => g[2].length);
}
// tous les donjons du parcours du héros (sa faction), même pas encore commencés
const trophyDungs = c => [...new Set([...D.units.map(u => dungeonOf(c, u)), ...(D.sea || []).filter(u => seaOpen(c, u)).map(u => dungeonOf(c, u)), ...['mc', 'ony', 'zg', 'bwl', 'aq40'].filter(id => D.dungeons[id]?.bosses.some(b => bossDone(c, id, b)))].filter(Boolean))].map(did => [did, D.dungeons[did]]).filter(([, d]) => d);
function trophySheet(c, did) {
  const li = (on, k, t, r = '', col = '#ffd24a') => `<div class="item ${on ? '' : 'muted'}"><span class="row" style="gap:8px">${icon(k, { frame: false, size: 22, color: on ? col : 'var(--muted)' })} ${t}</span>${r}</div>`;
  if (did.startsWith('elites')) return modal(`<h2>Élites</h2><div class="list small ranks">${troGroups(c).find(g => did.endsWith(':' + g[0]))[3].map(u => { const on = !!c.kills[`${u.id}.elite`]; return li(on, 'elite', on ? esc(fac(c, u.elite.name)) : '???', `<span class="muted">${esc(u.code)}</span>`); }).join('')}</div>`, [{ t: 'Fermer' }]);
  const d = D.dungeons[did], fl = !!c.flawless?.[did], rl = relicOf(did), rg = rl && relicGot(c, did);
  modal(`<h2>${esc(d.name)}</h2><p class="small muted">${esc(d.where || '')}</p><div class="list small">${d.bosses.map(bs => { const on = !!c.kills[`${did}.${bs.id}`]; return li(on, on ? bossIcon(did, bs) : 'boss', on ? esc(bs.name) : '???', c.gold?.[`${did}.${bs.id}`] ? `<span class="todo">${icon('trophy', { frame: false, size: 18, color: '#ff9a2a' })} en or</span>` : on ? '✓' : '', '#e0584a'); }).join('')}${li(fl, 'e_shield', 'Traversée sans mourir', fl ? '✓' : '<span class="todo">récompense à gagner</span>')}${rl ? li(rg, rg ? rl.icon : 'lock', 'Le Gantelet', rg ? '✓' : `<span class="todo">${fl ? 'relique à gagner' : 'fermé'}</span>`) : ''}</div>${rg ? relicBody(rl) : ''}`, [{ t: 'Fermer' }]);
}
// Lexique complet : une page à lui, avec la recherche en haut
const libUnits = c => [...(c.ng ? D.base.units.filter(u => c.ng.known.includes(u.id)) : []), ...D.units.filter((u, i) => unitUnlocked(c, i)), ...(D.sea || []).filter(u => seaOpen(c, u))];
const libWords = c => { const w = []; libUnits(c).forEach(u => { u.lexicon.forEach(([km, fr]) => w.push([km, fr, u.code])); }); return w; };
function lexView() {
  const c = me(), words = libWords(c), codes = [...new Set(words.map(w => w[2]))]; let q = '', code = '';
  app.innerHTML = hudHTML(c) + `<div class="btab"><button class="btn ghost small" data-back>← ${esc(bName(c, 'library'))}</button><div class="lexbar"><input class="inp" data-libq placeholder="Chercher en français ou en khmer…"><div class="codes"><button class="on" data-code="">Tout</button>${codes.map(x => `<button data-code="${esc(x)}">${esc(x)}</button>`).join('')}</div></div><div data-libbox></div></div>` + tabsHTML();
  $$('[data-tab]').forEach(x => x.onclick = () => { tab = x.dataset.tab; hub(); });
  $('[data-back]').onclick = () => buildingView('library');
  let max = 60;
  const draw = () => {
    const all = words.filter(([km, fr, cd]) => (!code || cd === code) && (!q || fr.toLowerCase().includes(q) || km.includes(q))), list = all.slice(0, max);
    $('[data-libbox]').innerHTML = `<p class="small muted">${all.length} mot${all.length > 1 ? 's' : ''}</p><div class="lexl">${list.map(([km, fr, cd]) => `<button data-sp="${esc(km)}">${icon('speaker', { frame: false, size: 18, color: 'var(--gold)' })}<span class="grow">${kmHTML(km, { translit: c.opts.translit })}<span class="small muted">${esc(fr)}</span></span><i>${esc(cd)}</i></button>`).join('')}</div>${all.length > max ? '<button class="btn ghost block" data-more style="margin-top:10px">Afficher la suite</button>' : ''}`;
    $$('[data-sp]').forEach(x => x.onclick = () => { if (!sayWord(x.dataset.sp)) toast('Audio pas encore généré.'); });
    $('[data-more]')?.addEventListener('click', () => { max += 120; keepScroll(draw); });
  };
  $('[data-libq]').oninput = e => { q = e.target.value.trim().toLowerCase(); max = 60; draw(); };
  $$('[data-code]').forEach(b => b.onclick = () => { code = b.dataset.code; max = 60; $$('[data-code]').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  draw(); scrollTo(0, 0);
}
// Mots du jour (Bibliothèque niv. 2) : dix mots des unités ouvertes, d'abord ceux qu'on trouve dans les questions ratées
function wordsOfDay(c) {
  if (c.mem && Object.keys(c.mem).length >= 12) return memItems(c, 10, true);   // la Stèle choisit : d'abord les mots qui s'effacent
  const words = []; libUnits(c).forEach(u => { u.lexicon.forEach(([km, fr]) => { if (!words.some(w => w[0] === km)) words.push([km, fr]); }); });
  if (words.length < 4) return [];
  const blob = []; D.units.forEach(u => u.quests.forEach(q => { q.items.forEach((it, i) => { if (c.errors[`${u.id}.${q.id}.${i}`]) blob.push(JSON.stringify(it)); }); (q.exam || []).forEach((it, i) => { if (c.errors[`${u.id}.${q.id}.x${i}`]) blob.push(JSON.stringify(it)); }); }));
  const B = blob.join(' '), weak = shuffle(words.filter(([km]) => [...km].length > 1 && B.includes(km))), rest = shuffle(words.filter(w => !weak.includes(w)));
  const kms = [...new Set(words.map(w => w[0]))], frs = [...new Set(words.map(w => w[1]))], others = (arr, a) => shuffle(arr.filter(x => x !== a)).slice(0, 3);
  return [...weak, ...rest].slice(0, 10).map(([km, fr], i) => {
    const key = `script.mots.${i}`;
    if (i % 3 === 0) return { t: 'c', q: `« ${fr} »`, opts: shuffle([km, ...others(kms, km)]), a: km, key };
    if (i % 3 === 2 && hasAudio(km)) return { t: 'l', say: km, q: 'Qu\'entends-tu ?', opts: shuffle([fr, ...others(frs, fr)]), a: fr, key };
    return { t: 'c', q: km, opts: shuffle([fr, ...others(frs, fr)]), a: fr, key };
  });
}
async function finishWords(res) {
  const c = me(), lv = levelOf(c.xp); dailyOf(c).words = 1;
  const mats = giveMats(c, { scroll: 1 });
  const tkw = res.stars >= 3 ? giveTokens(c, 1) : 0;   // 3 étoiles aux mots du jour : un jeton
  await results({ title: 'Mots du jour', stars: res.stars, xp: Math.round(lv.need * .04 * [0, .5, .75, 1][res.stars]), copper: 20 * res.stars, msg: 'Une autre grille t\'attend demain.' + tokMsg(tkw, mats) });
  tab = 'bastion'; buildingView('library');
}
// Les lettres perdues (Auberge niv. 3, js/facteur.js) : la tournée du jour donne l'XP, un jeton à ★★ ou plus ; les suivantes, presque rien
function finishMail(c, r) {
  const d = dailyOf(c), first = r.daily; if (r.letters) { d.rumor = (+d.rumor || 0) + 1; mission(c, 'review'); }   // aucune lettre livrée : la tournée ne compte pas
  const tk = first && r.stars >= 2 ? giveTokens(c, 1) : 0;
  const base = r.stars ? Math.round(sideXP(c, 'rumor', .04 * r.stars / 3, 15 * r.stars) * classBonus(c, { hasDlg: true, listen: 3 * r.letters, write: 0 }, 'review')) : 0, g = xpGain(c, base), up = addXP(c, base);
  if (up) { grantFree(c); setTimeout(() => { sfx('lvl'); toast(`Niveau ${levelOf(c.xp).level} !`); }, 900); }
  return { gain: seaLv(c) ? `+${xpf(g.total / 15)} milles` : `+${xpf(g.total)} XP`, html: `<div class="small">${takeRaceMsg()}${tokMsg(tk, {})}${first && r.stars < 2 ? '<br>Pas de jeton cette fois : il en faut deux étoiles.' : ''}</div>` };
}

function wireFeature(c, b) {
  $$('[data-claim]').forEach(x => x.onclick = () => {
    dailyOf(c); const m = claimMission(c, x.dataset.claim); if (!m) return keepScroll(() => buildingView('hall'));
    saveLocal(); openReward({ quick: true, done: 'Continuer', steps: [{ art: 'chest', pal: 'duty', emblem: 'w_flag_objective', title: 'Mission accomplie', sub: esc(m.txt), col: '#8fb0ff', gains: [...LG.mats(c, m.gift), LG.cp(c, MISSION_CP)] }] }).then(() => keepScroll(() => buildingView('hall')));
  });
  $('[data-words]')?.addEventListener('click', () => { if (wordHunt(c, huntWords(c), finishWords)) return; const items = wordsOfDay(c); if (!items.length) return toast('Ouvre d\'abord une unité.'); runSession({ title: 'Mots du jour', mode: 'quest', items, onEnd: finishWords }); });
  $('[data-rumor]')?.addEventListener('click', () => mailView(c));
  $('[data-post4]')?.addEventListener('click', () => postView(c)); $('[data-books]')?.addEventListener('click', () => booksView(c)); $('[data-war]')?.addEventListener('click', () => warView(c)); $('[data-rev]')?.addEventListener('click', () => startRevenge());
  $('[data-dice]')?.addEventListener('click', () => diceView(c)); $('[data-race]')?.addEventListener('click', () => raceView(c));
  $('[data-restinfo]')?.addEventListener('click', () => modal('<h2>Le repos</h2><p>Tant qu\'il en reste, la réserve double l\'XP que tu gagnes. Elle se voit en bleu sur ta barre d\'XP.</p><p class="small muted">Quand tu es en avance sur ton chemin, elle attend : elle servira le jour où il te faudra de l\'XP.</p><p class="small muted">Elle se remplit quand tu t\'absentes : 3 % d\'un niveau par tranche de 8 heures, jusqu\'à ' + (restMax(me()) === 2 ? '2 niveaux' : '1,5 niveau') + '.</p>', [{ t: 'Compris' }]));
  $$('[data-trotab]').forEach(x => x.onclick = () => { troTab = x.dataset.trotab; keepScroll(() => buildingView('trophies')); });
  $$('[data-tro]').forEach(x => x.onclick = () => trophySheet(c, x.dataset.tro));
  if (b.id === 'trophies') $('[data-feats]')?.addEventListener('click', () => featsView(c, () => keepScroll(() => buildingView('trophies'))));
  if (b.feature === 'craft') { $('[data-gocraft]').onclick = () => { tab = 'prof'; hub(); craftView(c, 'rec'); }; $('[data-hag]')?.addEventListener('click', () => haggleView(c)); }
  if (b.feature === 'inn') $('[data-inn]').onclick = () => {
    const lines = [];
    wordUnits(c).forEach(u => u.quests.forEach(q => { if (!(c.ng && !u.ng) && !questDone(c, u, q)) return; q.items.map(it => heroize(it, c.faction)).forEach(it => { if (it.t === 'dlg') lines.push([fac(c, it.npc), it.line, it.fr, it.v || 'f', it._npc]); }); if (q.say) { const s = fac(c, q.say); lines.push([fac(c, q.giver), s.km, s.fr, s.v, npcInfo(q.giver, c.faction, s.v)]); } }));
    const box = $('[data-innbox]'); box.classList.remove('hidden');
    if (!lines.length) { box.innerHTML = `<p class="muted">${c.faction === 'H' ? 'La taverne' : 'L\'auberge'} est encore vide : termine des quêtes pour la remplir.</p>`; return; }
    const [who, km, fr, v, npc] = lines[Math.floor(Math.random() * lines.length)];
    box.innerHTML = `<div class="item" style="margin:8px 0">${npc ? `<div style="flex:0 0 auto;line-height:0">${portrait(npc, who, { size: 44 })}</div>` : ''}<div><div class="small muted">${esc(who)} :</div>${kmHTML(km, { translit: c.opts.translit })}<div class="small hidden" data-fr>${esc(fr)}</div></div><button class="say sm" data-say>${icon('speaker', { frame: false, size: 20 })}</button></div><button class="btn ghost small" data-showfr>Traduction</button>`;
    speak(km, { voice: v });
    $('[data-say]', box).onclick = () => speak(km, { voice: v });
    $('[data-showfr]', box).onclick = () => $('[data-fr]', box).classList.remove('hidden');
  };
  if (b.feature === 'library') {
    $('[data-scribe]')?.addEventListener('click', () => scribeView(() => buildingView('library')));
    $('[data-grim]')?.addEventListener('click', () => openGrimoire(c));
    $('[data-souv]')?.addEventListener('click', () => { sfx('tap'); souvView(c, () => { shutFrame(); keepScroll(() => buildingView('library')); }); });
    $('[data-lex]').onclick = lexView; $('[data-rules]')?.addEventListener('click', () => { sfx('tap'); rulesView(c); });
    if (rulesDue(c)) rulesGift(c).then(go => { keepScroll(() => buildingView('library')); if (go) rulesView(c); });   // le premier livre, à la construction
  }
  if (b.feature === 'barracks') wireRecruits(c);
  if (b.feature === 'stable') new Image().src = mountSprite(c.mount || 'base', c.faction);
  if (b.feature === 'stable') $$('[data-mount]').forEach(x => x.onclick = () => { c.mount = c.mount === x.dataset.mount ? null : x.dataset.mount; saveLocal(); sfx('tap'); keepScroll(() => buildingView('stable')); });
  $$('[data-mhow]').forEach(x => x.onclick = () => { const m = D.bastion.mounts.find(y => y.id === x.dataset.mhow); modal(`<div class="center">${mountPic(m.id, c.faction, 172)}</div><h2>${esc(fac(c, m.name))}</h2><p>Pour la gagner : ${esc(fac(c, m.how))}.</p>${m.xp ? `<p class="small muted">+${m.xp} % d'XP sur les quêtes.</p>` : ''}`, [{ t: 'Compris' }]); });
}

/* ---- Volet « Champs de bataille » du Bastion : affiches, rang, escouade, intendant ---- */
const bgIc = (k, size = 30) => icon(itemIco(k), { frame: false, size, color: QHEX[item(k).q] });
let bgSel = null;   // affiche regardée en dernier
const facName = f => f === 'H' ? 'la Horde' : 'l\'Alliance';
const bgOpen = (c, b) => !b.soon && featOpen(c, 'bg_' + b.id);
// Appel aux armes : chaque jour, un champ ouvert est à l'honneur ; la première victoire du jour y rapporte moitié plus d'honneur
const CALL_K = 1.5;
function callBg(c) {
  const open = D.pvp.bgs.filter(b => bgOpen(c, b)); if (!open.length) return null;
  const d = new Date(), n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); return open[n % open.length];
}
const callOn = (c, b) => callBg(c)?.id === b.id && c.pvp.callDay !== new Date().toDateString();
const tokPips = (c, cls = '') => `<span class="tpips ${cls}" aria-label="${c.pvp.tokens} jetons sur ${D.pvp.tokenCap}">${Array.from({ length: D.pvp.tokenCap }, (_, i) => `<i class="${i < c.pvp.tokens ? 'on' : ''}"></i>`).join('')}</span>`;
const kTxt = k => `×${String(k).replace('.', ',')}`;
const banners = (c, b) => { const me_ = c.faction === 'H' ? 'horde' : 'alliance', foe = c.faction === 'H' ? 'alliance' : 'horde'; return `<span class="pban l ${me_}">${icon(me_, { frame: false, size: 34, color: '#fff3d6' })}</span><span class="pban r ${foe}">${icon(foe, { frame: false, size: 34, color: '#fff3d6' })}</span>`; };
// Une pièce déjà vue dans le butin des donjons vaincus, parmi les plus utiles au héros (expéditions, coffres de guerre)
const findLoot = c => { const L = [...new Set(Object.entries(D.dungeons).filter(([did, d]) => d.bosses.some(b => c.kills[`${did}.${b.id}`])).slice(-8).flatMap(([, d]) => d.bosses.flatMap(b => b.loot || [])))].filter(k => item(k) && !c.inv.includes(k) && item(k).q >= 3), up = k => score(c, k) - (score(c, c.eq[item(k).slot]) || 0); return shuffle(L).slice(0, 5).sort((a, b) => up(b) - up(a))[0] || null; };
// Coffre de guerre du champ : l'honneur gagné quand le rang suivant est fermé par le niveau
function chestBar(c, b) {
  if (!b.chest || !(honorOver(c) || c.pvp.fill?.[b.id])) return '';
  const v = c.pvp.fill?.[b.id] || 0, n = chestNeed(b), full = v >= n;
  return `<button class="wchest ${full ? 'full' : ''}" data-chest="${b.id}">${icon(full ? 'g_open_treasure_chest' : 'g_locked_chest', { frame: false, size: 24, color: full ? '#ffd24a' : '#e0b070' })}<span class="grow"><b>${full ? 'Coffre à ouvrir !' : esc(b.chest.name)}</b><span class="bar"><i style="width:${Math.min(100, v / n * 100)}%"></i></span></span><small>${full ? '' : `${v} / ${n}`}</small></button>`;
}
const chestGive = (c, x) => { const o = []; if (x.cp) { const v = Math.round(x.cp * levelOf(c.xp).level * copperMult(c)); c.copper += v; o.push(money(v)); } return o; };
const chestDesc = (c, x) => x.cp ? money(Math.round(x.cp * levelOf(c.xp).level * copperMult(c))) : x.cr ? (c.craft ? `${x.cr} × ${D.crafts.crafts[c.craft.id].mat[modeOf(c) && c.craft.sk >= 120 ? 1 : 0][0]}` : `${x.cr} × lin`) : x.gear ? 'choisie parmi le butin de tes donjons, la plus utile pour toi' : x.mats ? Object.entries(x.mats).map(([k, v]) => matN(k, v)).join(', ') : '';
async function chestOpen(c, b) {
  const C = b.chest, n = chestNeed(b), own = c.pvp.chests?.[b.id] || 0;
  if (!chestFull(c, b)) return modal(`<div class="center">${icon('g_locked_chest', { size: 76, color: '#e0b070' })}<h2>${esc(C.name)}</h2><p>Ton rang suivant attend le bon niveau. En attendant, chaque point d'honneur gagné ici compte deux fois : il est <b>gardé pour tes prochains rangs</b>, et il <b>remplit ce coffre</b>.</p><p><b>${c.pvp.fill?.[b.id] || 0} / ${n}</b></p></div><div class="wcl"><div>${Object.entries(C.base).map(([k, v]) => `${icon(D.bastion.materials[k].icon, { frame: false, size: 22, color: D.bastion.materials[k].color })} ${v} ${esc(D.bastion.materials[k].name.toLowerCase())}`).join('')}, et une récompense au choix :</div>${C.pick.map(x => `<div>${icon(x.ic, { frame: false, size: 22, color: x.col })} ${esc(x.name)}${x.mats ? ` : ${Object.entries(x.mats).map(([k, v]) => matN(k, v)).join(', ')}` : ''}</div>`).join('')}</div><p class="small muted center">${own >= VET_CHESTS ? `Coffres ouverts : ${own}` : `Titre « ${esc(C.vet.slice(2))} » au ${VET_CHESTS}e coffre (${own} / ${VET_CHESTS})`}</p>`, [{ t: 'Fermer' }]);
  sfx('loot');
  const L = C.pick.filter(x => !x.gear || findLoot(c)), k = await modal(`<div class="center chopen">${icon('g_open_treasure_chest', { size: 84, color: '#ffd24a' })}<h2>${esc(C.name)}</h2><p>${Object.entries(C.base).map(([k, v]) => `<b>+${v} ${esc(D.bastion.materials[k].name.toLowerCase())}</b>`).join(', ')}, et une récompense au choix :</p></div>`, L.map((x, i) => ({ html: `<span class="wcp">${icon(x.ic, { frame: false, size: 34, color: x.col })}<span><b>${esc(x.name)}</b>${chestDesc(c, x) ? `<small>${chestDesc(c, x)}</small>` : ''}</span></span>`, c: 'ghost', v: i })));
  if (k == null || k < 0) return;
  const x = L[k], G = chestGive(c, x); c.pvp.fill[b.id] -= n; c.pvp.chests = c.pvp.chests || {}; const m = c.pvp.chests[b.id] = own + 1;
  giveMats(c, C.base); Object.entries(x.bag || {}).forEach(([y, v]) => { c.bag[y] = (c.bag[y] || 0) + v; }); if (x.ins) c.insignia += x.ins; if (x.mats) giveMats(c, x.mats);   // jamais de jetons ici : un coffre toutes les deux victoires, les batailles se paieraient toutes seules
  if (x.cr) { const y = c.craft ? (modeOf(c) && c.craft.sk >= 120 ? 'cr2' : 'cr1') : 'linen'; c.bag[y] = (c.bag[y] || 0) + x.cr; }
  if (x.gear) { const g = findLoot(c); if (g) { giveItem(c, g); G.push(`<b class="q${item(g).q}">${esc(item(g).name)}</b>${c.eq[item(g).slot] === g ? ', porté tout de suite' : ', rangé dans ton sac'}`); } }
  saveLocal(); sfx('loot'); toast(`${G.length ? G.join('') : esc(x.name)} : à toi !`);
  if (m === VET_CHESTS) await modal(`<div class="center">${icon('rank', { size: 72, color: '#ffd24a' })}<h2>${esc(C.vet.slice(2))}</h2><p>Cinq coffres de guerre gagnés ici : un nouveau titre t'attend sur la fiche de ton héros.</p></div>`, [{ t: 'Pour la gloire !' }]);
  if (chestFull(c, b)) return chestOpen(c, b);
}
function posterHTML(c, b) {
  const open = bgOpen(c, b), w = c.pvp.wins[b.id] || 0, M = D.bastion.materials[b.res], call = open && callOn(c, b), other = c.faction === 'H' ? 'A' : 'H';
  return `<article class="poster ${open ? '' : 'shut'} bg-${b.id}" data-poster="${b.id}">${bgArt(b.id)}${open ? banners(c, b) : ''}<div class="pshade"></div>
    ${call ? '<span class="pcall">Appel aux armes · honneur +50 %</span>' : ''}
    <div class="pbody"><h3>${esc(b.name)}</h3>${b.side ? `<p class="pvs"><b>${esc(b.side[c.faction])}</b><i>contre</i><b class="foe">${esc(b.side[other])}</b></p>` : `<p class="pvs"><i>${b.id === 'angkor' ? 'Les temples attendent leurs défenseurs.' : 'La neige se tait… pour l\'instant.'}</i></p>`}
    <div class="pchips"><span>${icon('honor', { frame: false, size: 15, color: '#ffd24a' })} ${kTxt(b.honorK)}</span>${M ? `<span>${icon(M.icon, { frame: false, size: 15, color: M.color })} ${esc(M.name)}</span>` : ''}${open ? `<span>${icon('trophy', { frame: false, size: 15, color: '#ffd24a' })} ${w} victoire${w > 1 ? 's' : ''}</span>` : ''}</div>
    ${open ? chestBar(c, b) + `<button class="btn block pgo" data-bg="${b.id}">${icon('pvp', { frame: false, size: 20 })} Au combat !</button>` : `<div class="plock">${icon('lock', { frame: false, size: 18, color: '#ffd24a' })} ${b.soon ? `Bientôt · niveau ${b.lvl}` : `S'ouvre au niveau ${b.lvl}`}</div>`}</div></article>`;
}
function bgPaneHTML(c) {
  chestCatchUp(c);
  const P = D.pvp, r = rankOf(c), next = P.ranks[r], prev = r ? P.ranks[r - 1].honor : 0, party = partyOf(c), ws = c.pvp.streak || 0;
  if (!bgSel || !P.bgs.some(b => b.id === bgSel)) bgSel = callBg(c)?.id || P.bgs[0].id;
  const pct = next ? Math.max(0, Math.min(100, (c.pvp.honor - prev) / (next.honor - prev) * 100)) : 100, left = next ? next.honor - c.pvp.honor : 0;
  const wait = ranksWaiting(c), over = honorOver(c);
  const goal = !next ? 'Rang suprême atteint : ton honneur remplit les coffres' : over && !next.allBg ? `${wait > 1 ? `<b>${wait} rangs</b> t'attendent` : `<b>${esc(next[c.faction])}</b> t'attend`} au niveau ${next.lvl} : honneur gardé, coffres en plus` : left > 0 ? `${left} d'honneur avant <b>${esc(next[c.faction])}</b>` : next.allBg ? `<b>${esc(next[c.faction])}</b> : une victoire dans chaque champ` : `<b>${esc(next[c.faction])}</b> s'ouvre au niveau ${next.lvl}`;
  const own = g => c.inv.includes(`${g.item}_${c.faction}`), can = shopUps(c), got = P.gear.filter(own).length;
  return `<div class="posters" data-posters>${P.bgs.map(b => posterHTML(c, b)).join('')}</div><div class="pdots">${P.bgs.map(b => `<button data-dot="${b.id}" class="${b.id === bgSel ? 'on' : ''}" aria-label="${esc(b.name)}"></button>`).join('')}</div>
    <button class="btoks" data-tokinfo>${icon('token', { frame: false, size: 20, color: '#ffd24a' })}<span class="grow">${c.pvp.tokens ? `${c.pvp.tokens} bataille${c.pvp.tokens > 1 ? 's' : ''} en réserve` : 'Plus de jetons : gagne-les en apprenant'}</span>${tokPips(c)}<span class="q">?</span></button>
    <button class="brank" data-ranks>${icon('rank', { frame: false, size: 44, color: '#ffd24a' })}<span class="grow"><b>${r ? esc(rankName(c, r)) : 'Sans rang'}</b>${r ? `<span class="small muted"> · rang ${r}</span>` : ''}<span class="bar"><i style="width:${pct}%"></i></span><span class="small muted">${goal}</span></span></button>
    <div class="btiles"><button class="btl" data-squad><span class="faces">${heroFace(c)}${[0, 1].map(i => party[i] ? roleIco(party[i], { size: 34 }) : ico('char', { size: 34, color: 'var(--muted)' })).join('')}</span><b>Ton escouade</b><span class="small muted">${party.length ? party.map(x => esc(x.name)).join(' et ') : 'Choisis tes recrues'}</span></button>
      <button class="btl" data-shop>${can ? `<em class="bnew">${can > 9 ? '9+' : can}</em>` : ''}<span class="faces">${P.gear.slice(2, 5).map(g => bgIc(`${g.item}_${c.faction}`, 34)).join('')}</span><b>Intendant</b><span class="small muted">${got === P.gear.length ? 'Tout est à toi' : can ? `${can} pièce${can > 1 ? 's' : ''} utile${can > 1 ? 's' : ''} à ta portée` : `${got}/${P.gear.length} pièces`}</span></button></div>
    <p class="brec small muted">${c.pvp.played ? `${c.pvp.won} victoire${c.pvp.won > 1 ? 's' : ''} en ${c.pvp.played} bataille${c.pvp.played > 1 ? 's' : ''}${ws >= 2 ? ` · <b style="color:#ff9a4a">série de ${ws}</b>` : ''}${(c.pvp.best || 0) >= 3 ? ` · record : ${c.pvp.best}` : ''}` : 'Ta première bataille t\'attend.'}</p>`;
}
const partyOf = c => c.party.map(id => c.recruits.find(x => x.id === id)).filter(Boolean).slice(0, 2);
const heroFace = (c, size = 34) => ico(c.cls, { size, color: CLS_COLOR[c.cls] || 'var(--gold)' });
function wireBgPane(c) {
  const box = $('[data-posters]'); if (!box) return;
  const cards = $$('[data-poster]', box), go = (id, smooth) => { const p = cards.find(x => x.dataset.poster === id); if (p) box.scrollTo({ left: p.offsetLeft - (box.clientWidth - p.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'instant' }); };
  go(bgSel); let t = 0, ready = false; requestAnimationFrame(() => { go(bgSel); setTimeout(() => { ready = true; }, 120); });   // l'affiche du jour, une fois la page posée
  box.addEventListener('scroll', () => { cancelAnimationFrame(t); t = requestAnimationFrame(() => { if (!ready) return; const m = box.scrollLeft + box.clientWidth / 2, p = cards.reduce((a, x) => Math.abs(x.offsetLeft + x.offsetWidth / 2 - m) < Math.abs(a.offsetLeft + a.offsetWidth / 2 - m) ? x : a); bgSel = p.dataset.poster; $$('[data-dot]').forEach(d => d.classList.toggle('on', d.dataset.dot === bgSel)); }); }, { passive: true });
  $$('[data-dot]').forEach(d => d.onclick = () => go(d.dataset.dot, true));
  $('[data-tokinfo]').onclick = () => modal(`<h2>${icon('token', { frame: false, size: 24, color: '#ffd24a' })} Jetons de bataille</h2><p>Une bataille coûte un jeton. Tu en gardes ${D.pvp.tokenCap} au plus ; au-delà, ils deviennent des pièces.</p><p class="small"><b>Pour en gagner :</b></p><ul class="how small"><li>un élite ou un donjon vaincu pour la première fois, puis le premier rejoué du jour</li><li>trois étages remontés de la Mine aux erreurs (une fois par jour)</li><li>les mots du jour à 3 étoiles</li>${trOnly(c) ? '' : '<li>l\'or au glyphe du jour</li>'}</ul><p class="small muted">Les batailles ne donnent pas d'XP : de l'honneur, des matériaux et des pièces.</p>`, [{ t: 'Compris' }]);
  $('[data-ranks]').onclick = () => { const r = rankOf(c); modal(`<h2>Les 14 rangs</h2><p class="small muted">${c.pvp.honor} points d'honneur</p><div class="list small ranks">${D.pvp.ranks.map((R, i) => `<div class="item ${i + 1 === r ? 'cur' : i < r ? '' : 'muted'}"><span>${i < r ? '✓' : i + 1 + '.'} ${esc(R[c.faction])}</span><span>${R.honor} · niv. ${R.lvl}</span></div>`).join('')}</div>`, [{ t: 'Fermer' }]); $('.ranks .cur')?.scrollIntoView({ block: 'center' }); };
  $('[data-shop]').onclick = () => { shopSet = null; shopTier = 0; bgShop(); };
  $$('[data-chest]', box).forEach(b => b.onclick = async () => { await chestOpen(c, D.pvp.bgs.find(x => x.id === b.dataset.chest)); keepScroll(() => hub()); });
}
// Intendant : on choisit pour qui on achète, puis une collection ; chaque tuile dit si c'est mieux que ce qu'il porte
let shopWho = 'hero', shopSet = null, shopTier = 0;
// ce que le héros et son escouade gagneraient à porter, ouvert et dans leurs moyens : un emplacement compte une fois
const shopUps = c => ['hero', ...partyOf(c)].reduce((n, who) => { const set = setOf(c, who), eq = eqOf(c, who); return n + new Set(D.pvp.gear.filter(g => g.set === set && gearOpen(c, g) && c.copper >= g.price && !c.inv.includes(gKey(c, g))).filter(g => { const k = gKey(c, g), sl = item(k).slot; return sl !== 'tabard' && bgWorth(c, who, k) + sgain(c, who, k) > bgWorth(c, who, eq[sl]); }).map(g => item(gKey(c, g)).slot)).size; }, 0);
const tierOf = c => shopTier || Math.max(1, ...D.pvp.gear.filter(g => g.t && gearOpen(c, g)).map(g => g.t));
const gKey = (c, g) => `${g.item}_${c.faction}`;
const setOf = (c, who) => who === 'hero' ? 'off' : ({ tank: 'tank', heal: 'heal', support: 'heal' })[recruitInfo(who).S.role] || 'dps';
// valeur en champ de bataille : la Résilience y compte, un peu moins que le reste
const bgWorth = (c, who, k) => { if (!k) return 0; const main = who === 'hero' ? mainStat(c) : recruitInfo(who).K.main; return Object.entries(itemStats(c, k, main)).reduce((a, [s, v]) => a + v * (s === main ? 1.6 : s === 'str' ? .2 : s === 'res' ? .6 : 1), 0); };
function bgShop(back) {
  const c = me(), P = D.pvp, r = rankOf(c); let who = shopWho === 'hero' ? 'hero' : c.recruits.find(x => x.id === shopWho); if (!who) { who = 'hero'; shopWho = 'hero'; }
  const set = shopSet || setOf(c, who), S = P.gearSets.find(x => x.id === set), eq = eqOf(c, who), re = () => keepScroll(() => bgShop(back)), nm = who === 'hero' ? c.name : who.name;
  const team = [...c.recruits].sort((a, b) => c.party.includes(b.id) - c.party.includes(a.id));
  const lv = levelOf(c.xp).level, tr = tierOf(c), T = P.arsenal.tiers.find(x => x.t === tr), tabs = [[1, 'Dès 10'], ...P.arsenal.tiers.map(x => [x.t, x.tab])];
  const L = set === 'prov' ? [] : P.gear.filter(g => g.set === set && g.t === tr && (who === 'hero' || item(gKey(c, g)).slot !== 'tabard'));
  const tile = g => { const k = gKey(c, g), it = item(k), own = c.inv.includes(k), w = own && wearer(c, k), ok = gearOpen(c, g), d = Math.round(bgWorth(c, who, k) + sgain(c, who, k) - bgWorth(c, who, eq[it.slot])), mine = eq[it.slot] === k;
    return `<button class="bsi ${mine ? 'own' : ok || own ? '' : 'locked'}" data-gi="${g.item}">${!mine && it.slot !== 'tabard' && d > 0 ? `<em class="bnew upn">▲${d}</em>` : ''}${gearIc(k, 44)}<b class="q${it.q}">${esc(it.name)}</b><span class="small ${!own && ok && c.copper < g.price ? 'miss' : 'muted'}">${mine ? '✓ Porté' : own ? (w === 'hero' ? `Sur ${esc(c.name)}` : w ? `Sur ${esc(c.recruits.find(x => x.id === w)?.name || '')}` : 'Dans ton sac') : ok ? money(g.price) : `${icon('lock', { frame: false, size: 13, color: 'var(--muted)' })} ${r >= g.rank ? `Niveau ${g.lvl}` : esc(P.ranks[g.rank - 1][c.faction])}`}</span></button>`; };
  app.innerHTML = hudHTML(c) + `<div class="btab"><button class="btn ghost small" data-back>← ${back ? 'Retour' : 'Champs de bataille'}</button>
    ${headCard(icon('honor', { size: 50, color: '#ffd24a' }), `Intendant ${c.faction === 'H' ? 'de la Horde' : 'de l\'Alliance'}`, `${r ? esc(rankName(c, r)) : 'Sans rang'} · ${money(c.copper)}`, { help: 'data-shinfo' })}
    <div class="whos"><button class="${who === 'hero' ? 'on' : ''}" data-who="hero">${heroFace(c, 46)}<span>${esc(c.name)}</span></button>${team.map(x => `<button class="${who === x ? 'on' : ''}" data-who="${x.id}">${roleIco(x, { size: 46 })}<span>${esc(x.name)}</span></button>`).join('')}${team.length ? '' : `<button data-gobar>${ico('recruit', { size: 46, color: 'var(--muted)' })}<span>Recruter</span></button>`}</div>
    <div class="seg s5">${[...P.gearSets.map(x => [x.id, x.name[c.faction]]), ['prov', 'Potions']].map(([id, t]) => `<button class="${set === id ? 'on' : ''}" data-set="${id}">${esc(t)}</button>`).join('')}</div>
    ${set === 'prov' ? `<div class="list">${P.shop.map(x => provCard(c, x)).join('')}</div>` : `<div class="seg s4">${tabs.map(([t, n]) => `<button class="${t === tr ? 'on' : ''}" data-tier="${t}">${n}</button>`).join('')}</div>${setCard(c, who, shopSetId(c, set, tr))}<p class="small muted center" style="margin:0 0 10px">${esc(T ? T.desc : S.desc)}</p><div class="bshop">${L.map(tile).join('')}</div>`}</div>`;
  $('[data-back]').onclick = back || toBG;
  $('[data-shinfo]').onclick = () => modal('<h2>L\'intendant</h2><p>Choisis pour qui tu achètes, toi ou une recrue, puis une collection. <b style="color:#8fe39e">▲</b> : ce serait mieux que ce qu\'il porte, en champ de bataille.</p><p class="small">Chaque pièce existe en un seul exemplaire, et suit la caractéristique principale de celui qui la porte. La Résilience réduit les coups critiques adverses. Au-delà de 25, elle réduit aussi tous les dégâts, jusqu\'à 15 %. Elle ne sert qu\'en champ de bataille.</p><p class="small"><b>Les sets.</b> Plusieurs pièces du même set ajoutent des bonus, pour toi comme pour une recrue. Touche la fiche du set pour voir ce qui manque. <b style="color:#8fe39e">▲</b> tient compte des bonus gagnés ou perdus.</p><p class="small muted">Les pièces s\'ouvrent avec ton rang d\'honneur, puis au niveau 40, 45, 50 et 60. L\'escouade d\'en face suit en partie l\'équipement de ton héros, jamais celui de tes recrues.</p>', [{ t: 'Compris' }]);
  $$('[data-who]').forEach(b => b.onclick = () => { shopWho = b.dataset.who; if (shopSet !== 'prov') shopSet = null; re(); });
  $('[data-gobar]')?.addEventListener('click', () => { barTab = 'board'; buildingView('barracks'); });
  $$('[data-set]').forEach(b => b.onclick = () => { shopSet = b.dataset.set; re(); });
  $$('[data-tier]').forEach(b => b.onclick = () => { shopTier = +b.dataset.tier; re(); });
  $('.whos .on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  wireSets(c, who); wireBuy(c, re);
  $$('[data-gi]').forEach(b => b.onclick = async () => {
    const g = P.gear.find(x => x.item === b.dataset.gi), k = gKey(c, g), it = item(k), own = c.inv.includes(k), rk = gearOpen(c, g), can = !own && rk && c.copper >= g.price, mine = eq[it.slot] === k, w = own && wearer(c, k), wn = w === 'hero' ? c.name : c.recruits.find(x => x.id === w)?.name;
    let fete = false; const B = [], A = [], put = () => { fete = withSets(c, who, () => { Object.keys(c.eq).forEach(s => { if (c.eq[s] === k) delete c.eq[s]; }); c.recruits.forEach(x => Object.keys(x.eq).forEach(s => { if (x.eq[s] === k) delete x.eq[s]; })); eq[it.slot] = k; }); if (!fete) toast(`${esc(nm)} porte : <b>${esc(it.name)}</b>`); };
    const buy = () => { c.copper -= g.price; giveItem(c, k, false, true); };
    if (can) { B.push({ t: `Acheter pour ${nm}` }); A.push(() => { buy(); put(); }); B.push({ t: 'Mettre au sac', c: 'ghost' }); A.push(() => { buy(); toast(`Dans ton sac : <b>${esc(it.name)}</b>`); }); }
    else if (own && !mine) { B.push({ t: `Équiper ${nm}` }); A.push(put); }
    B.push({ t: can ? 'Plus tard' : 'Fermer', c: 'ghost' });
    const main = who === 'hero' ? null : recruitInfo(who).K.main;
    const res = await modal(`<div class="center">${gearIc(k, 64)}</div><h2 class="q${it.q} center">${esc(it.name)}</h2><p class="small muted center">${esc(it.slot)} · ${esc(P.ranks[g.rank - 1][c.faction])} (rang ${g.rank})${g.lvl > 10 ? ` · niveau ${g.lvl}` : ''}${own ? '' : ` · ${money(g.price)}`}</p><p>${who === 'hero' ? statLine(c, k) : statLineFor(c, k, main)}</p>${mine ? `<p class="small" style="color:#7fe08a">✓ ${esc(nm)} le porte.</p>` : who === 'hero' ? fxDiff(c, k, true) : recruitDiff(c, who, k, true)}${wn && !mine ? `<p class="small" style="color:var(--gold)">Porté par ${esc(wn)} : il lui sera repris.</p>` : ''}${own || can ? '' : `<p class="small" style="color:#ffb27a">${rk ? `Il te manque ${money(g.price - c.copper)}.` : rankOf(c) >= g.rank ? `Reviens au niveau ${g.lvl}.` : 'Ton rang est encore trop bas.'}</p>`}${setBlock(c, who, k, mine ? 'near' : 'diff')}`, B);
    if (!A[res]) return;
    A[res](); saveLocal(); if (!fete) sfx('loot'); re();
  });
  if (!$('[data-kept]')) scrollTo(0, 0);
}
/* ---- Préparation : l'affiche, l'escouade, les atouts, et un gros bouton toujours visible ---- */
function bgView(id) {
  const c = me(), P = D.pvp, b = P.bgs.find(x => x.id === id), r = rankOf(c), M = D.bastion.materials[b.res]; bgSel = id;
  const sp = P.spells[c.cls], spOn = r >= P.spellRank, ks = KEY_SPELLS[c.cls], has = k => (c.bag[k] || 0) > 0, party = partyOf(c), other = c.faction === 'H' ? 'A' : 'H';
  const RI = { tank: 'tank', heal: 'heal', dps: 'dps', control: 'control', support: 'support' };
  const mate = (ic_, nm, sub, cls = '', tag = '') => `<div class="mate ${cls}">${ic_}<b>${esc(nm)}</b><span class="small muted">${esc(sub)}</span>${tag}</div>`;
  const mates = [mate(heroFace(c, 46), c.name, clsOf(c).name, 'me', setTag(c, 'hero')), ...party.map(x => { const { K, S } = recruitInfo(x); return mate(roleIco(x, { size: 46 }), x.name, `${K.name} · ${ROLE_FR[S.role] || S.role}`, '', setTag(c, x)); }),
    ...b.allies[c.faction].slice(0, 2 - party.length).map(([n, role]) => mate(ico(RI[role] || 'dps', { size: 46, color: '#a9a08e' }), n, ROLE_FR[role] || role))];
  const buff = (k, ic_, nm, col) => `<label class="buff ${has(k) ? '' : 'none'}"><input type="checkbox" data-use="${k}" ${has(k) ? 'checked' : 'disabled'}><span>${icon(ic_, { frame: false, size: 26, color: col })}<b>${nm}</b><em>× ${c.bag[k] || 0}</em></span></label>`;
  app.innerHTML = hudHTML(c) + `<div class="btab bprep"><div class="row" style="justify-content:space-between"><button class="btn ghost small" data-back>← Champs de bataille</button><button class="btn ghost small bq" data-bginfo aria-label="Récit, gains et conseils">?</button></div>
    <div class="poster lone bg-${b.id}">${bgArt(b.id)}${banners(c, b)}<div class="pshade"></div>${callOn(c, b) ? '<span class="pcall">Appel aux armes · honneur +50 %</span>' : ''}<div class="pbody"><h2>${esc(b.name)}</h2><p class="pvs"><b>${esc(b.side[c.faction])}</b><i>contre</i><b class="foe">${esc(b.side[other])}</b></p></div></div>
    <div class="pchips row2"><span>${icon('honor', { frame: false, size: 15, color: '#ffd24a' })} Honneur ${kTxt(b.honorK)}</span><span>${icon(M.icon, { frame: false, size: 15, color: M.color })} ${esc(M.name)}</span><span>${icon('flag', { frame: false, size: 15, color: '#ffd24a' })} 2 scènes sur 3</span></div>
    <div class="mhead"><b>Ton escouade</b>${bLevel(c, 'stable') >= 3 ? '<span class="small okc">à cheval : +5 %</span>' : ''}${bastionOpen(c) ? '<button data-editsquad>Changer</button>' : ''}</div><div class="mates">${mates.join('')}</div>${squadSets(c, ['hero', ...party])}
    <div class="aces"><button data-ace="key">${icon(ks.icon, { frame: false, size: 28, color: 'var(--gold)' })}<span><i>Moment clé</i><b>${esc(ks.name)}</b></span></button><button data-ace="spell" class="${spOn ? '' : 'off'}">${icon(spOn ? sp.icon : 'lock', { frame: false, size: 28, color: spOn ? '#b9a6ff' : 'var(--muted)' })}<span><i>${spOn ? 'Sort de rang' : `Rang ${P.spellRank}`}</i><b>${esc(sp.name)}</b></span></button></div>
    ${cryCard(c)}
    <div class="buffs">${buff('elixir', 'potion', 'Élixir', '#7fb8ff')}${buff('whet', 'whet', 'Pierre', '#c9d1d9')}${has('dish_banquet') ? buff('dish_banquet', 'd_royal', 'Banquet', '#ffb03a') : ''}<div class="buff info ${has('potion') ? '' : 'none'}"><span>${icon('potion', { frame: false, size: 26, color: '#ff6a5a' })}<b>Potion</b><em>× ${c.bag.potion || 0}</em></span></div></div>
    <div class="bstick"><button class="btn block pgo" data-go ${c.pvp.tokens > 0 ? '' : 'disabled'}>${icon('pvp', { frame: false, size: 22 })} ${c.pvp.tokens > 0 ? 'Lancer la bataille' : 'Plus de jetons'}</button><div class="center">${tokPips(c)}${c.pvp.tokens > 0 ? '' : '<span class="small" style="color:var(--gold)"> Vaincs un élite, un donjon, ou fais 3 étoiles en révision.</span>'}</div></div></div>`;
  $('[data-cry]')?.addEventListener('click', () => cryView(c, () => bgView(id)));
  $('[data-back]').onclick = toBG;
  $('[data-editsquad]')?.addEventListener('click', () => buildingView('barracks')); $('[data-squadsets]')?.addEventListener('click', () => squadModal(c, ['hero', ...party]));
  $('[data-bginfo]').onclick = () => modal(`<h2>${esc(b.name)}</h2><p>${esc(fac(c, b.story))}</p><p class="small"><b>Gains.</b> ${esc(b.resNote || '')} Victoire : +${b.winRes} d'office, plus ce que rapportent les scènes gagnées, et des pièces.</p><p class="small"><b>Lire l'ennemi.</b> Pas de soigneur en face : attaque fort. Un soigneur : neutralise-le. Plusieurs attaquants : protège-toi. Un contrôleur : frappe en premier.</p><p class="small"><b>Ton escouade.</b> Le rôle de chacun ouvre des bonus dans les choix de scène.</p><p class="small"><b>Provisions.</b> Élixir : +15 % de points de vie. Pierre : +5 % de critique.${has('dish_banquet') ? ' Banquet : +6 % de points de vie et d\'attaque pour tous.' : ''} Ils servent pour tout le match. La potion se boit au moment clé, une fois par match.</p>`, [{ t: 'Compris' }]);
  $$('[data-ace]').forEach(x => x.onclick = () => x.dataset.ace === 'key' ? modal(`<div class="center">${ico(ks.icon, { size: 60 })}</div><h2>${esc(ks.name)}</h2><p>${esc(ks.desc)}</p><p class="small muted">À utiliser au moment clé de chaque scène.</p>`, [{ t: 'Compris' }]) : modal(`<div class="center">${ico(sp.icon, { size: 60, color: '#b9a6ff' })}</div><h2>${esc(sp.name)}</h2><p>${esc(sp.desc)}</p><p class="small muted">${spOn ? 'Se déclenche tout seul.' : `Tu l'apprendras au rang ${P.spellRank}.`}</p>`, [{ t: 'Compris' }]));
  $('[data-go]').onclick = () => {
    const use = k => !!$(`[data-use="${k}"]`)?.checked && has(k);
    if (matchOn || me().pvp.tokens <= 0) return; matchOn = true; setTimeout(() => { matchOn = false; }, 1500);   // un double appui ne lance qu'une bataille
    playMatch(b, { elixir: use('elixir'), whet: use('whet'), banquet: use('dish_banquet') });
  };
  scrollTo(0, 0);
}
// Entrée en bataille : les deux camps se heurtent à l'écran (un toucher passe)
function clash(c, b) {
  return new Promise(ok => {
    const other = c.faction === 'H' ? 'A' : 'H', E = f => f === 'H' ? 'horde' : 'alliance', d = document.createElement('div'); let done = false;
    d.className = `clash bg-${b.id}`;
    d.innerHTML = `${bgArt(b.id)}<div class="cs l ${E(c.faction)}">${icon(E(c.faction), { frame: false, size: 84, color: '#fff3d6' })}<b>${esc(b.side[c.faction])}</b></div><div class="cs r ${E(other)}">${icon(E(other), { frame: false, size: 84, color: '#fff3d6' })}<b>${esc(b.side[other])}</b></div><div class="cx">${icon('pvp', { frame: false, size: 92, color: '#ffd24a' })}</div><div class="ct">${esc(b.name)}</div>`;
    const end = () => { if (done) return; done = true; d.classList.add('out'); setTimeout(() => d.remove(), 260); ok(); };
    document.body.append(d); d.onclick = end; setTimeout(() => sfx('bash'), 420); setTimeout(end, 2100);
  });
}

const pipsHTML = (res, n = 3) => `<span class="pips">${Array.from({ length: n }, (_, i) => `<i class="${res[i] === true ? 'w' : res[i] === false ? 'l' : ''}"></i>`).join('')}</span>`;
const ROLE_FR = { tank: 'tank', heal: 'soigneur', dps: 'combattant', control: 'contrôleur', support: 'soutien' };
const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
let bgFast = false;

// Angkor et Alterac : un messager apporte un ordre en khmer (mots des unités A2) ; bien compris, +8 % de dégâts
const a1Name = team => team.find(u => !u.hero)?.name || 'Un éclaireur';
async function bgOrder(c, who) {
  const pool = wordUnits(c).filter(moded).flatMap(u => u.lexicon).filter(([k, f]) => k && f && k.length < 16 && f.length < 34);
  if (pool.length < 8) return false;
  const L = shuffle(pool).filter((x, i, a) => a.findIndex(y => y[1] === x[1]) === i).slice(0, 4), t = L[0], opts = shuffle(L);
  window.__azkOrder = opts.indexOf(t); setTimeout(() => sayWord(t[0]), 350);
  const p = modal(`<h2>Un mot de passe !</h2><p>${esc(who)} arrive en courant, le souffle court, avec un mot de passe à comprendre :</p><p class="kmname" style="display:flex"><button class="rsay" data-kmsay="${esc(t[0])}" aria-label="Écouter">${icon('speaker', { frame: false, size: 22 })}</button> <span class="km" style="font-size:var(--t10)">${esc(t[0])}</span></p>`, optBtns(opts.map(o => o[1])));
  const ok = opts[await p] === t; sfx(ok ? 'ok' : 'ko');
  await modal(ok ? `<h2>Bien reçu !</h2><p><span class="km">${esc(t[0])}</span> : <b>${esc(t[1])}</b>. Ton escouade frappe au bon moment : <b>+8 % de dégâts</b> dans cette scène.</p>` : `<h2>Malentendu…</h2><p><span class="km">${esc(t[0])}</span>, c'était <b>${esc(t[1])}</b>. Tant pis, on se débrouille sans le bonus.</p>`, [{ t: 'Au combat !' }]);
  return ok;
}

let matchOn = false;
async function playMatch(b, use) {
  setScene(`bg-${b.id}`); sfx('hornfar');   // le cor ne sonne qu'ici
  loadCry(me()); const c = me(), P = D.pvp, sp = rankOf(c) >= P.spellRank ? P.spells[c.cls].id : null;
  c.pvp.tokens--; c.pvp.played++; consumeCraft(c);
  if (use.elixir) c.bag.elixir--;
  if (use.whet) c.bag.whet--;
  if (use.banquet) c.bag.dish_banquet--;
  saveLocal();
  document.body.classList.add('in-run');
  const rk = `${b.id}.${c.faction}`, recent = (c.pvp.recent ||= {})[rk] || [];
  const scenes = pickScenes(b, c.faction, recent), res = [];
  let mom = 0, potion = (c.bag.potion || 0) > 0, end = null; const called = callOn(c, b);
  await clash(c, b);
  const settle = () => {
    const won = res.filter(Boolean).length, win = won >= 2, beforeRank = rankOf(c);
    const call = win && called;   // appel aux armes : première victoire du jour sur le champ à l'honneur
    const honor = Math.round(bgHonor(b, honorFor(win, won)) * (1 + (talentFx(c).bgGlad || 0) * won) * (call ? CALL_K : 1));   // Gladiateur : +50 % par scène gagnée
    if (call) c.pvp.callDay = new Date().toDateString();
    c.pvp.streak = win ? (c.pvp.streak || 0) + 1 : 0; c.pvp.best = Math.max(c.pvp.best || 0, c.pvp.streak);
    c.pvp.honor += honor; const chest = chestFill(c, b, honor);
    if (win) { mission(c, 'bg'); c.pvp.won++; c.pvp.wins[b.id] = (c.pvp.wins[b.id] || 0) + 1; }
    // butin de la victoire : une prime (pièces + ressource du champ), plus ce que rapporte chaque scène gagnée
    const loot = [];
    if (win) {
      const L = bgSpoils(c, b, scenes, res), mt = m => Object.entries(m).map(([k, v]) => `+${v} ${D.bastion.materials[k].name.toLowerCase()}`);
      const cg = Math.round(L.copper * cryGold(c)); c.copper += L.copper + cg; giveMats(c, L.mats);
      loot.push(`<b>Prime de victoire</b> : ${[money(L.prime.copper), ...mt(L.prime.mats)].join(', ')}`);
      L.lines.forEach(l => loot.push(`<b>${esc(l.title)}</b> : ${[l.copper && money(l.copper), ...mt(l.mats)].filter(Boolean).join(', ')}`));
      if (cg) loot.push(`<b>Ton cri de ralliement</b> : ${money(cg)} pour le repas de l'escouade`); L.copper += cg;
      const tot = mt(L.mats);
      loot.push(`<span class="muted">Total : ${[money(L.copper), ...tot].join(', ')} — à retrouver dans ta bourse et au Bastion.</span>`);
    }
    end = { won, win, beforeRank, honor, loot, call, chest }; saveLocal();
  };
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    const { allies, foes } = squads(c, b, pickComp());
    const hero = heroUnit(c, use), team = [hero, ...allies];
    if (bLevel(c, 'stable') >= 3) allies.forEach(u => { u.max = u.hp = Math.round(u.max * 1.05); u.atk *= 1.05; });   // Écurie niveau 3 : la cavalerie
    if (use.banquet) team.forEach(u => { u.max = u.hp = Math.round(u.max * 1.06); u.atk *= 1.06; });   // Banquet d'Azeroth : toute l'escouade rassasiée
    const won = res.filter(Boolean).length, lost = res.length - won;
    const stake = i === 2 ? b.stakes.tie : i === 1 ? (won ? 'Une scène d\'avance : gagne celle-ci et la bataille est à toi.' : 'Tu es mené : gagne cette scène pour rester en vie.') : '';
    const pick = await sceneIntro(b, s, i, res, team, stake, foes);
    const { mods, who, reads } = choiceMods(pick, team, mom, foes);
    if (b.order && await bgOrder(c, a1Name(team))) mods.out = (mods.out || 1) * 1.08;   // l'ordre en khmer a été compris
    cryMods(c, mods, team); if (!i && criesOn(c)) await shoutCry(c, allies.map(a => a.name));
    const TLb = talentFx(c); if (TLb.bgIn) mods.inn = (mods.inn || 1) * (1 - TLb.bgIn);
    mods.tal = TLb; mods.scene = i;
    const bt = createBattle({ hero, allies, foes, mods, spell: sp, potion });
    const r = await sceneFight(b, s, i, res, bt, pick, who, reads);
    if (r.potionUsed) { potion = false; c.bag.potion = Math.max(0, (c.bag.potion || 0) - 1); saveLocal(); }
    res.push(r.win); mom = r.win ? 1 : 0;
    c.pvp.recent[rk] = [...recent.filter(x => x !== s.id), s.id].slice(-6); recent.splice(0, recent.length, ...c.pvp.recent[rk]); saveLocal();
    sfx(r.win ? 'cheer' : 'ko');
    const w2 = res.filter(Boolean).length, l2 = res.length - w2, over = w2 === 2 || l2 === 2 || i === scenes.length - 1;
    if (over) settle();   // l'issue est connue : honneur et butin versés tout de suite, même si l'app se ferme avant l'écran de fin
    await sceneOutcome(b, s, i, res, r.win, over);
    if (over) break;
  }
  const { won, win, beforeRank, honor, loot, call, chest } = end;
  document.body.classList.remove('in-run');
  const afterRank = rankOf(c);
  sfx(win ? 'loot' : 'ko');
  const nx = P.ranks[afterRank], pv = afterRank ? P.ranks[afterRank - 1].honor : 0, pc = h => nx ? Math.max(0, Math.min(100, (h - pv) / (nx.honor - pv) * 100)) : 100, ws = c.pvp.streak || 0;
  app.innerHTML = hudHTML(c) + `<div class="btab bend ${win ? 'win' : 'lost'}"><div class="poster lone bg-${b.id}">${bgArt(b.id)}<div class="pshade"></div><div class="pbody"><span class="bverd">${win ? 'Victoire !' : 'Défaite…'}</span><div class="score"><b>${won}</b><i>—</i><b>${res.length - won}</b></div>${pipsHTML(res)}</div></div>
    <p class="center">${esc(b.finale[c.faction][win ? 'win' : 'lose'])}</p>
    <div class="panel bhon"><div class="row" style="justify-content:space-between"><span class="row" style="gap:8px">${icon('honor', { frame: false, size: 28, color: '#ffd24a' })}<b>Honneur</b></span><b class="hup" data-hup="${honor}">+0</b></div>${call ? '<p class="small" style="color:#ffb27a;margin:4px 0 0">Appel aux armes : +50 % sur cette victoire.</p>' : ''}<div class="bar" style="margin-top:8px"><i data-hbar="${pc(c.pvp.honor)}" style="width:${afterRank > beforeRank ? 0 : pc(c.pvp.honor - honor)}%"></i></div><p class="small muted" style="margin:6px 0 0">${afterRank ? esc(rankName(c, afterRank)) : 'Sans rang'}${nx ? ` · ${Math.max(0, nx.honor - c.pvp.honor) ? `${nx.honor - c.pvp.honor} avant ${esc(nx[c.faction])}` : `${esc(nx[c.faction])} : niveau ${nx.lvl}`}` : ''}${ws >= 2 ? ` · <b style="color:#ff9a4a">série de ${ws} victoires !</b>` : ''}</p>${honorOver(c) ? `<p class="small muted" style="margin:6px 0 0">${nx ? `Gardé pour ton prochain rang, au niveau ${nx.lvl}.` : 'Tu es au sommet.'}${chest ? ` Il remplit aussi ton coffre : <b>+${chest}</b>.` : ''}</p>${chestBar(c, b)}` : ''}</div>
    ${loot.length ? `<div class="panel small bloot"><h3>Butin</h3>${loot.map((l, i) => `<p style="--i:${i}">${l}</p>`).join('')}</div>` : '<p class="small muted center">Même dans la défaite, chaque scène gagnée rapporte de l\'honneur.</p>'}
    <button class="btn block" data-ok>Continuer</button></div>`;
  { const h = $('[data-hup]'), t0 = performance.now(), up = t => { if (!h.isConnected) return; const k = Math.min(1, (t - t0) / 900); h.textContent = '+' + Math.round(honor * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(up); }; requestAnimationFrame(up); setTimeout(() => { const i = $('[data-hbar]'); if (i) i.style.width = i.dataset.hbar + '%'; }, 250); }
  scrollTo(0, 0);
  $('.bhon [data-chest]')?.addEventListener('click', async e => { const b2 = e.currentTarget; await chestOpen(c, b); if (b2.isConnected) { b2.outerHTML = chestBar(c, b); } });
  await new Promise(ok => $('[data-ok]').onclick = ok);
  if (chestFull(c, b)) await chestOpen(c, b);
  if (afterRank > beforeRank) {
    sfx('lvl');
    const R = P.ranks[afterRank - 1];
    const sp2 = afterRank === P.spellRank ? `<p>Nouveau sort : <b>${esc(P.spells[c.cls].name)}</b>. ${esc(P.spells[c.cls].desc)}</p>` : '';
    const gear = P.gear.filter(g => g.rank === afterRank).map(g => item(`${g.item}_${c.faction}`).name);
    await modal(`<div class="center">${icon('rank', { size: 72, color: '#ffd24a' })}<h2>Rang ${afterRank} : ${esc(R[c.faction])} !</h2><p>On t'appellera désormais <b>${esc(titled(c))}</b>.</p>${sp2}${gear.length ? `<p class="small">Nouveau chez l'intendant : ${gear.length > 6 ? `${gear.length} pièces d'équipement` : gear.map(esc).join(', ')}.</p>` : ''}</div>`, [{ t: 'Pour la gloire !' }]);
  }
  bgView(b.id);
}

// Scène : le récit, puis trois choix
const ROLE_ICO = { tank: 'tank', heal: 'heal', dps: 'dps', control: 'control' };
function foesHTML(foes) {
  return `<div class="foecomp small"><span class="muted">En face :</span>${foes.map(f => { const cl = (f.name.split(' (')[1] || '').replace(')', ''); return `<span class="fc">${icon(ROLE_ICO[f.role] || 'dps', { frame: false, size: 15, color: '#e0584a' })}${esc(ROLE_FR[f.role] || f.role)}${cl ? `<i>${esc(cl)}</i>` : ''}</span>`; }).join('')}</div>`;
}
function sceneIntro(b, s, i, res, team, stake, foes) {
  const c = me(), a1 = team.find(u => !u.hero);
  app.innerHTML = hudHTML(c) + `<div class="bscene"><div class="poster lone bg-${b.id}">${bgArt(b.id)}<div class="pshade"></div><div class="jtop"><span>${esc(b.name)} · scène ${i + 1} / 3</span>${pipsHTML(res)}</div><div class="pbody"><h2>${esc(s.title)}</h2></div></div>
    ${stake ? `<p class="stake">${esc(stake)}</p>` : ''}
    <p class="story">${esc(fill(s.text, { hero: c.name, a1: a1?.name || 'Ta recrue' }))}</p>
    ${foes ? foesHTML(foes) : ''}
    <h3>Que fais-tu ?</h3><div class="list">${s.choices.map((ch, ci) => {
      const who = ch.role ? roleHolder(team, ch.role) : null;
      const noHeal = foes && ch.mods?.stun === 'heal' && !foes.some(f => f.role === 'heal');
      return `<button class="card choice ${who ? 'bon' : ''}" data-ch="${ch.id}"><span class="nd">${ch.role ? icon(ch.role, { frame: false, size: 22, color: who ? '#ffd24a' : '#8d8371' }) : ci + 1}</span><div class="grow"><b>${esc(ch.label)}</b><div class="small muted">${esc(ch.desc)}${noHeal ? ' <i>(Pas de soigneur en face : c\'est leur meilleur combattant qui est surpris.)</i>' : ''}</div>
        ${ch.role ? (who ? `<div class="small bonus">${esc(fill(ch.roleTxt, { r: who.hero ? 'Toi-même, tu' : who.name }))}</div>` : `<div class="small muted">Bonus si ton escouade a un ${ROLE_FR[ch.role]}.</div>`) : ''}</div></button>`;
    }).join('')}</div></div>`;
  scrollTo(0, 0);
  return new Promise(ok => $$('[data-ch]').forEach(x => x.onclick = () => ok(s.choices.find(ch => ch.id === x.dataset.ch))));
}

// Bruitage d'un temps fort de champ de bataille : selon ce qui arrive (sort, soin, chute, esquive…)
function bgEvSfx(x) {
  const pan = x.side ? .35 : -.35, s = x.t || '';
  if (x.k === 'down') return sfx('cry', 0, -pan);
  if (x.k === 'crit') return sfx('crit', 0, pan);
  if (x.k === 'heal') return sfx(/Réincarnation/.test(s) ? 'totem' : 'heal', 0, pan);
  if (x.k === 'dodge') return sfx('whoosh', 0, pan);
  if (x.k === 'set') return sfx(/bouclier/.test(s) ? 'shield' : /étourdi/.test(s) ? 'bash' : /critique/.test(s) ? 'crit' : /vengeance/.test(s) ? 'roar' : 'heal', 0, pan);
  if (x.k === 'key') return sfx(/potion/i.test(s) ? 'drink' : /^«/.test(s) ? 'order' : `k_${me().cls}`);   // chaque sort du moment clé a son bruit
  if (x.k !== 'spell') return;
  sfx(/mouton/.test(s) ? 'sheep' : /gèle|givre|glace|Nova/.test(s) ? 'frost' : /Souffle|brûle|Consécration/.test(s) ? 'fire'
    : /Bouclier|Bénédiction|bouclier/.test(s) ? 'shield' : /ombre|Peur|fuit|fuir|Malédiction|Contrôle mental|esprits/.test(s) ? 'shadow'
    : /Charge|Coup bas|sonné|étourdi|vacille/.test(s) ? 'bash' : 'spell', 0, pan);
}

// Combat : portraits, quelques temps forts en gros, et le moment clé
const rnd2 = (a, b) => a + Math.random() * (b - a);
const unitIcon = u => u.cls ? u.cls : u.role === 'heal' ? 'heal' : u.role === 'tank' ? 'tank' : 'dps';
function sceneFight(b, s, i, res, bt, pick, who, reads = []) {
  const c = me();
  const card = u => { const [nm, cl] = u.name.split(' ('); return `<div class="bu ${u.hero ? 'me' : ''} ${u.set ? 'seku' : ''}" data-u="${u.id}">${icon(unitIcon(u), { frame: false, size: 26, color: u.side ? '#e0584a' : 'var(--gold)' })}<div class="grow"><div class="nm">${esc(nm)}</div>${cl ? `<div class="cl">${esc(cl.replace(')', ''))}</div>` : ''}<div class="bar hp"><i style="width:100%"></i></div></div><span class="fl"></span></div>`; };
  app.innerHTML = hudHTML(c) + `<div class="stage bg-${b.id}">${bgArt(b.id)}<div class="pshade"></div><div class="jtop"><span>${esc(s.title)} · scène ${i + 1} / 3</span>${pipsHTML(res)}</div>
    <div class="arena"><div class="side">${bt.units.filter(u => u.side === 0).map(card).join('')}</div><div class="vs">VS</div><div class="side foe">${bt.units.filter(u => u.side === 1).map(card).join('')}</div></div></div>
    <div class="beat" id="beat">${esc(pick.label)}${who ? ` · ${esc(who.hero ? 'toi' : who.name)} en tête` : ''}</div>
    ${reads.length ? `<div class="readok small">${icon('lantern', { frame: false, size: 14, color: 'var(--gold)' })} Bonne lecture : ${reads.map(esc).join(' ')}</div>` : ''}
    <div id="keybox"></div>
    <button class="btn ghost block small" data-fast>${bgFast ? 'Vitesse normale' : 'Accélérer'}</button>`;
  scrollTo(0, 0);
  $('[data-fast]').onclick = e => { bgFast = !bgFast; e.target.textContent = bgFast ? 'Vitesse normale' : 'Accélérer'; };
  const max = Object.fromEntries(bt.units.map(u => [u.id, u.max]));
  let shown = 0, prev = null;
  const wait = ms => new Promise(r => setTimeout(r, bgFast ? ms * .3 : ms));
  const PRIO = { key: 5, down: 4, set: 3.5, spell: 3, heal: 2, dodge: 1.5, crit: 1 };
  const beat = (t, k, side) => { const el = $('#beat'); if (!el) return; el.className = `beat k-${k} s${side ?? 0}`; el.textContent = t; void el.offsetWidth; el.classList.add('pop'); };
  async function play() {
    let hl = [];
    while (shown < bt.log.length) {
      const e = bt.log[shown++];
      if (e.k === 'set') { const el = $(`[data-u="${CSS.escape(e.who)}"]`); if (el) { el.classList.remove('sekgo'); void el.offsetWidth; el.classList.add('sekgo'); } }   // le porteur du set brille
      if (e.k !== 'round') { hl.push(e); continue; }
      // fin d'un tour : barres de vie, chiffres flottants, puis 1 ou 2 temps forts
      const dealt = [0, 0];
      bt.units.forEach(u => {
        const el = $(`[data-u="${CSS.escape(u.id)}"]`); if (!el) return;
        const hp = e.hp[u.id], before = prev ? prev[u.id] : u.max, d = hp - before;
        el.querySelector('.bar i').style.width = Math.max(0, hp / max[u.id] * 100) + '%';
        el.classList.toggle('down', hp <= 0);
        if (d < 0) dealt[1 - u.side] -= d;
        if (d && prev) { const f = document.createElement('b'); f.className = d < 0 ? 'dmg' : 'hl'; f.textContent = (d < 0 ? '−' : '+') + Math.abs(d); el.querySelector('.fl').append(f); setTimeout(() => f.remove(), 1200); }
      });
      prev = e.hp;
      hl = hl.sort((x, y) => PRIO[y.k] - PRIO[x.k]).slice(0, 2);
      if (!hl.length && e.r > 0) beat(`Tour ${e.r} : tu infliges ${dealt[0]}, tu encaisses ${dealt[1]}.`, 'round');
      // mêlée : des lames qui s'entrechoquent, plus ou moins selon les dégâts du tour
      const blows = Math.min(3, Math.ceil((dealt[0] + dealt[1]) / 60)), sp = bgFast ? .3 : 1;
      for (let j = 0; j < blows; j++) sfx('clash', j * rnd2(.12, .3) * sp, rnd2(-.7, .7));
      for (const x of hl) { beat(x.t, x.k, x.side); bgEvSfx(x); await wait(Math.max(1100, 500 + String(x.t).length * 26)); }
      if (!hl.length) await wait(e.r > 0 ? 800 : 400);
      hl = [];
    }
  }
  return (async () => {
    sfx('roar'); await wait(900);
    await play();
    bt.run(KEY_ROUND); await play();
    const acts = bt.over() ? [] : bt.actions();
    if (acts.length) {
      sfx('keytime');
      beat('Moment clé ! Que fais-tu ?', 'key');
      const box = $('#keybox');
      box.innerHTML = `<div class="keym btiles">${acts.map(a => `<button class="btl act" data-act="${a.id}">${icon(a.icon, { size: 48 })}<b>${esc(a.name)}</b><span class="small muted">${esc(a.desc)}</span></button>`).join('')}</div>`;
      const id = await new Promise(ok => $$('[data-act]', box).forEach(x => x.onclick = () => ok(x.dataset.act)));
      box.innerHTML = '';
      bt.act(id); await play();
    }
    bt.run(MAXR); await play();
    await wait(500);
    return bt.result();
  })();
}

function sceneOutcome(b, s, i, res, win, last) {
  const won = res.filter(Boolean).length, lost = res.length - won;
  return modal(`<div class="mtop sout ${win ? 'win' : 'lost'}">${bgArt(b.id)}<div class="pshade"></div><div class="mtt"><span class="bverd">${win ? 'Scène gagnée !' : 'Scène perdue'}</span></div></div><div class="center"><div class="score"><b>${won}</b><i>—</i><b>${lost}</b></div><p>${esc(win ? s.win : s.lose)}</p>${pipsHTML(res)}</div>`, [{ t: last ? 'Le dénouement' : 'Scène suivante' }]);
}

/* ============ Unité ============ */
// Étape d'un parcours (quête, élite, donjon, boss, leçon) : pastille reliée à la suivante
const stepHTML = (attr, { nd, title, sub, st = '', right = '', col = '', dis, tag = '' }) => `<button class="stp ${st}" ${attr} ${dis ? 'disabled' : ''} ${col ? `style="--sc:${col}"` : ''}><span class="nd">${nd}</span><span class="grow">${tag ? `<span class="tagx">${tag}</span>` : ''}<b>${title}</b><span class="small muted">${sub}</span></span>${right}</button>`;
const lockNd = () => icon('lock', { frame: false, size: 18, color: 'var(--muted)' });
const okNd = () => icon('done', { frame: false, size: 20, color: '#8fe39e' });
// Récit replié à deux lignes : toucher pour le lire en entier
const loreHTML = (t, open) => `<button class="lore ${open ? 'open' : ''}" data-lore>${t}</button>`;
// près d'un nom : canon ou inventé ; le récit d'une quête ou d'un élite, lui, est toujours à nous
const nameTag = (what, id, n, km) => canonTag(whoMark(n), what, id, n, km ? '' : whoMark(n) === 'o' ? 'Inventé' : 'Canon', 'cnh'), ours = '<span class="cno" aria-hidden="true">' + mark('o', 17) + '</span>', canonLore = (what, id) => canonBtn(what, id, '', { label: 'Canon ou inventé ?' });
const wireLore = () => $$('[data-lore]').forEach(b => b.onclick = () => b.classList.toggle('open'));
// La production écrite : facultative, elle s'ouvre avec la dernière quête et n'arrête jamais le chemin
function peStep(c, u) {
  if (!peOf(u)) return ''; const on = peOpen(c, u), st = peSt(c, u), n = peWords(u).length;
  return stepHTML('data-pe', { nd: st ? okNd() : icon('w_quill_scroll', { frame: false, size: 22, color: PE_COL }), st: st ? 'ok' : on ? 'now' : 'off', col: PE_COL, dis: !on, tag: 'Production écrite', title: esc(peTitle(c, u)), sub: st ? 'Écrite · à relire et à réécouter' : peDraft(c, u) ? 'Ton brouillon t\'attend' : on ? `${esc(peOf(u).g)} · ${n} mots à placer` : u.letter ? 'Rends-lui d\'abord ses mots' : 'Termine toutes les quêtes', right: st ? starsHTML(st) : on ? '' : lockNd() });
}
function unitView(id) {
  if (id.startsWith('r-')) return raidView(id.slice(2));
  themeOff(); setA2Run(false); goPart(partOfUnit(D.unitById[id]));
  const c = calmC(me()), u = D.unitById[id], did = dungeonOf(c, u), dung = did && D.dungeons[did];
  const te = eliteTheme(c, u) || {}, td = (did && dungTheme(did)) || {};
  const qAll = unitQuestsDone(c, u), eDone = eliteDone(c, u), nq = u.quests.find(q => !questDone(c, u, q)), gp = gramOfUnit(u), dn = dung ? dung.bosses.filter(b => bossDone(c, did, b)).length : 0, dOpen = u.letter ? qAll : eDone;
  app.innerHTML = hudHTML(c) + `<div class="poster lone up">${artOf(c, u)}<div class="pshade"></div><button class="pback" data-back>← Carte</button><div class="pbody"><h2>${esc(u.title)}</h2><p class="pvs">${esc(u.code)} · ${esc(fac(c, u.zone))}${u.sea ? '' : ` · niveaux ${u.levels[0]}–${u.levels[1]}`}</p>${unitPips(c, u)}</div></div>
    ${paceLine(c, u)}${loreHTML(esc(fac(c, u.intro)), !unitStars(c, u))}${canonLore('unit', u.id)}
    <div class="btiles"><button class="btl hz" data-lex>${icon('w_bookshelf', { frame: false, size: 28, color: '#8fd0ff' })}<span><b>Lexique</b><span class="small muted">${u.lexicon.length} mots</span></span></button>${gp.length ? `<button class="btl hz" data-gram>${icon('w_book', { frame: false, size: 28, color: 'var(--gold)' })}<span><b>Grammaire</b><span class="small muted">${gp.filter(g => gramGot(c, g)).length}/${gp.length}</span></span></button>` : ''}</div>
    ${regionHTML(c, u)}<div data-lexbox class="panel hidden"></div><div data-grambox class="hidden">${gramUnitHTML(c, u)}</div>
    <div class="steps">${u.quests.map((q, i) => { const st = c.stars[`${u.id}.${q.id}`] || 0; return stepHTML(`data-q="${q.id}"`, { nd: st ? okNd() : i + 1, st: st ? 'ok' : q === nq ? 'now' : '', title: esc(q.title), sub: `${esc(fac(c, q.giver))} · ${q.items.length} questions`, right: starsHTML(st) }); }).join('')}${u.letter ? '' : peStep(c, u)}
    ${u.letter ? '' : `${stepHTML('data-elite', { nd: icon('elite', { frame: false, size: 22, color: te.c || '#e05b4b' }), st: `big ${eDone ? 'ok' : qAll ? 'now' : 'off'}`, col: te.c || '#e05b4b', dis: !qAll, tag: 'Élite', title: esc(fac(c, u.elite.name)), sub: qAll ? (eDone ? 'Vaincu · rejouable' : 'Combat d\'évaluation') : 'Termine toutes les quêtes', right: eDone ? okNd() : qAll ? '' : lockNd() })}`}
    ${dung ? stepHTML('data-dung', { nd: icon('dungeon', { frame: false, size: 22, color: td.c }), st: `big ${dn === dung.bosses.length ? 'ok' : dOpen ? 'now' : 'off'}`, col: td.c || 'var(--gold)', dis: !dOpen, tag: 'Donjon', title: esc(dung.name), sub: relicGot(c, did) ? '★ Conquis à 100 %' : dOpen ? `${dn}/${dung.bosses.length} boss vaincus${c.flawless?.[did] ? ' · Gantelet ouvert' : ''}` : u.letter ? 'Termine la quête pour entrer' : 'Vaincs l\'élite pour entrer', right: dn === dung.bosses.length ? okNd() : dOpen ? '' : lockNd() }) : ''}
    ${u.letter ? stepHTML('data-letter', { nd: icon('g_envelope', { frame: false, size: 22, color: '#e9d49a' }), st: `big ${eDone ? 'ok' : dn === dung.bosses.length ? 'now' : 'off'}`, col: '#e9d49a', dis: dn < dung.bosses.length, tag: 'La lettre', title: 'Rends-lui ses mots', sub: eDone ? 'Complète · à relire et à réécouter' : dn === dung.bosses.length ? `${letterHoles(u)} mot${letterHoles(u) > 1 ? 's' : ''} à remettre à sa place` : 'Elle t\'attend au fond du donjon', right: eDone ? okNd() : dn === dung.bosses.length ? '' : lockNd() }) : ''}${u.letter ? peStep(c, u) : ''}</div>` + tabsHTML();
  wireLore(); wirePace(c); wireRegion(c);
  $('[data-gram]')?.addEventListener('click', () => $('[data-grambox]').classList.toggle('hidden'));
  $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; hub(); });
  $('[data-back]').onclick = () => { if (!isA1(u) && !c.ng) return a2View(); tab = 'map'; hub(); };
  $$('[data-gp]').forEach(b => b.onclick = () => openGrimoire(c, { focus: b.dataset.gp }));
  $('[data-lex]').onclick = () => {
    const box = $('[data-lexbox]'); box.classList.toggle('hidden'); study(!box.classList.contains('hidden'));
    // 1re ouverture du lexique de l'unité : français flouté (à deviner) ; après la 1re fermeture, il s'affiche
    if (box.classList.contains('hidden')) { if (!c.lexSeen?.[u.id]) { c.lexSeen = { ...c.lexSeen, [u.id]: 1 }; saveLocal(); } return; }
    // Phonétique et français se cachent d'un geste pour s'entraîner à deviner ; toucher un mot le révèle
    const o = c.opts, showTr = () => o.lexTr ?? o.translit, showFr = () => o.lexFr ?? !!c.lexSeen?.[u.id];
    const ctl = () => `<button class="btn ghost small" data-ltr>${showTr() ? 'Cacher' : 'Montrer'} la phonétique</button><button class="btn ghost small" data-lfr>${showFr() ? 'Cacher' : 'Montrer'} le français</button>`;
    const sync = () => { box.classList.toggle('lex-notr', !showTr()); box.classList.toggle('lex-nofr', !showFr()); $('[data-lexctl]', box).innerHTML = ctl(); $('[data-lexhint]', box).classList.toggle('hidden', showTr() && showFr());
      $('[data-ltr]', box).onclick = () => { o.lexTr = !showTr(); saveLocal(); $$('.lexi.peek', box).forEach(r => r.classList.remove('peek')); sync(); };
      $('[data-lfr]', box).onclick = () => { o.lexFr = !showFr(); saveLocal(); $$('.lexi.peek', box).forEach(r => r.classList.remove('peek')); sync(); }; };
    box.innerHTML = `<div class="row wrap lexctl" data-lexctl></div><p class="small muted hidden" data-lexhint style="margin:6px 0 0">Devine, puis touche un mot pour vérifier.</p>
      <div class="list" style="margin-top:10px">${u.lexicon.map(([km, fr]) => `<div class="item lexi"><span>${kmHTML(km, { translit: true })}</span><span class="row" style="gap:8px"><span class="small muted lfr" style="text-align:right">${esc(fr)}</span><button class="btn ghost small" data-sp="${esc(km)}">🔊</button></span></div>`).join('')}</div>`;
    sync();
    $$('.lexi', box).forEach(r => r.onclick = e => { if (!e.target.closest('[data-sp]')) r.classList.toggle('peek'); });
    $$('[data-sp]', box).forEach(b => b.onclick = () => { if (!sayWord(b.dataset.sp)) toast('Audio pas encore généré.'); });
  };
  $$('[data-q]').forEach(b => b.onclick = () => startQuest(u, u.quests.find(q => q.id === b.dataset.q)));
  $('[data-elite]')?.addEventListener('click', () => startElite(u)); $('[data-letter]')?.addEventListener('click', () => openLetter(u)); $('[data-pe]')?.addEventListener('click', () => openPE(u));
  $('[data-dung]')?.addEventListener('click', () => dungeonView(u));
  scrollTo(0, 0);
}

// Le Gantelet sur la page du donjon : fermé, ouvert, ou conquis avec sa relique
function gauntHTML(c, did, d) {
  const r = relicOf(did); if (!r) return ''; const got = relicGot(c, did), open = !!c.flawless?.[did];
  return `<div class="gtcard ${got ? 'got' : open ? 'open' : 'off'}"><div class="gchead"><span class="gtst">Dernier défi</span><h3>Le Gantelet</h3></div><div class="gline">${d.bosses.map(b => `<span>${icon(bossIcon(did, b), { frame: false, size: 30, color: got ? '#ffcf5a' : open ? 'var(--tc, #e05b4b)' : '#5a4d3a' })}</span>`).join('<i></i>')}</div>
    ${got ? `<button class="relbox got" data-relic>${relicMini(r)}</button>` : `<p class="small">${open ? `Les ${d.bosses.length} boss d'affilée, dans un seul combat. À la clé : la relique du donjon.` : 'S\'ouvre quand tu as traversé le donjon sans mourir.'}</p>`}${open || got ? `<button class="btn block ${got ? 'ghost small' : ''}" data-gaunt>${got ? 'Rejouer le Gantelet' : 'Relever le défi'}</button>` : ''}</div>`;
}
function dungeonView(u) {
  if (u.raid) return raidView(u.raid.id);
  setScene('dungeon'); setA2Run(false); goPart(partOfUnit(u));
  const c = calmC(me()), did = dungeonOf(c, u), d = D.dungeons[did], t = dungTheme(did) || {}, fl = c.flawless?.[did], run = flawOpen(c, u, did) && c.drun?.did === did && c.drun.beat.length ? c.drun : null;
  themeOn(dungTheme(did), did);
  let prevDone = true;
  const nb = d.bosses.find(b => !bossDone(c, did, b));
  const flTxt = run ? (run.died ? '🛡️ Traversée sans mourir perdue : recommence au premier boss pour la retenter.' : `🛡️ Traversée sans mourir en cours : ${run.beat.length}/${d.bosses.length} boss.`) : fl ? (relicGot(c, did) ? 'Le donjon est conquis à 100 %.' : 'Le Gantelet est ouvert : c\'est le dernier défi de ce donjon.') : `🛡️ Bats tous les boss d'affilée sans mourir pour une récompense spéciale (objet en plus, XP ×1,5, or ×2, jeton, insigne).`;
  app.innerHTML = hudHTML(c) + `<div class="poster lone up ${relicGot(c, did) ? 'conq' : ''}">${gateArt(t, did)}${fxCanvas(did, t)}<div class="pshade"></div>${relicGot(c, did) ? '<span class="conqtag">★ 100 %</span>' : ''}<button class="pback" data-back>← ${esc(u.code)}</button><div class="pbody"><h2 style="color:${t.c || ''}">${esc(d.name)}</h2><p class="pvs">${esc(d.where)}</p>${pipsHTML(d.bosses.map(b => bossDone(c, did, b) ? true : null), d.bosses.length)}</div></div>
  ${loreHTML(esc(d.story), !d.bosses.some(b => bossDone(c, did, b)))}${canonLore('dung', did)}
  <div class="flawl small ${fl ? 'got' : ''}">${fl ? `<b class="flawtag">🛡️ Traversé sans mourir${fl > 1 ? ` (×${fl})` : ''}</b>` : ''}<span class="muted">${flTxt}</span></div>
  ${talentFx(c).portal && c.dhp?.did === did && c.dhp.hp < maxHP(c) && !c.dflags?.portal ? `<button class="btn small block" data-portal style="margin-bottom:10px">🌀 Portail : repartir avec tous tes points de vie (${c.dhp.hp} / ${maxHP(c)})</button>` : ''}
  ${herDoorHTML(c, did, u)}${bandageHTML(c, did, maxHP(c))}${dungeonFoodHTML(c)}<div class="steps">${d.bosses.map((b, i) => { const done = bossDone(c, did, b), open = prevDone; prevDone = done;
    return stepHTML(`data-b="${i}"`, { nd: done ? bossNd(did, b, '#ffd24a') : bossNd(did, b, open ? t.c || '#e05b4b' : 'var(--muted)'), st: `big ${done ? 'ok' : open ? 'now' : 'off'}`, col: t.c || '#e05b4b', dis: !open, title: esc(b.name), sub: `${esc(b.skill)} · ${b.n} coups${b.mechanic ? ` · ${esc(b.mechanic.name)}` : ''}`, right: done ? okNd() : open ? '' : lockNd() }); }).join('')}</div>${gauntHTML(c, did, d)}` + tabsHTML();
  wireLore();
  $('[data-gaunt]')?.addEventListener('click', () => startGauntlet(u)); $('[data-relic]')?.addEventListener('click', () => relicView(relicOf(did)));
  $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; hub(); });
  $('[data-back]').onclick = () => unitView(u.id);
  $$('[data-b]').forEach(b => b.onclick = () => startBoss(u, d.bosses[+b.dataset.b]));
  wireHerDoor(c, did, () => keepScroll(() => dungeonView(u)));
  wireBandage(c, maxHP(c), () => keepScroll(() => dungeonView(u))); wireDungeonFood(c, () => keepScroll(() => dungeonView(u)));
  $('[data-portal]')?.addEventListener('click', () => { c.dhp.hp = maxHP(c); c.dhp.t = Date.now(); dflags(c, did).portal = 1; saveLocal(); sfx('lvl'); toast('🌀 Portail : tu reviens avec tous tes points de vie.'); keepScroll(() => dungeonView(u)); });
  scrollTo(0, 0);
}

/* ============ Zone d'écriture ============ */
const chapterDone = (c, chId) => lessonsOf(chId).every(L => c.script[L.id]);
const glyphBox = (g, size = 44) => `<span class="gi" data-notr style="width:${size}px;height:${size}px"><span class="km" style="color:var(--gold);font-size:${size * .5}px;line-height:1">${esc(g)}</span></span>`;
/* ---- Tutoriel de jeu intégré à la zone d'écriture ---- */
function mentorOf(c, chId) {
  const m = D.tutorial?.chapters[chId]?.mentor; if (!m) return '';
  if (m.class) return m.class[c.cls]?.[c.faction] || Object.values(m.class[c.cls] || {})[0] || '';
  return fac(c, m);
}
function tutGameText(c, s) {
  const k = clsOf(c);
  return s.replace('{ability}', `${k.ability.name} : ${k.ability.desc}`).replace('{passive}', k.passive);
}
function tutShow(c, kind) {
  if (kind === 'stats') return statsPanelHTML(c);
  if (kind === 'quality') return `<div class="row wrap" style="gap:6px;margin-top:8px">${D.classes.quality.map((q, i) => `<span class="item q${i}" style="flex:1 0 28%;justify-content:center"><b>${q}</b></span>`).join('')}</div>`;
  if (kind === 'hearth') return `<button class="btn ghost small" data-gohearth style="margin-top:8px">Aller à la pierre de foyer</button>`;
  return '';
}
function mentorPanel(c, chId) {
  const T = D.tutorial?.chapters[chId]; if (!T) return '';
  const k = clsOf(c), done = c.tut?.[chId];
  return `<div class="panel gold mentor"><div class="row" style="gap:12px">${icon(chId === 'ch2' ? k.gi : c.faction === 'A' ? 'human' : 'orc', { size: 52, color: chId === 'ch2' ? k.color : 'var(--gold)', bg: chId === 'ch2' ? k.bg : (c.faction === 'A' ? '#1b2f5a' : '#5a1b1b') })}<div><div class="small muted">${esc(mentorOf(c, chId))}</div><h3 style="margin:0">${esc(T.title)}</h3></div></div>
    <p style="font-style:italic">${esc(fac(c, T.lore))}</p>
    <div class="row" style="gap:10px;margin:6px 0 10px"><button class="say sm" data-sp="${esc(T.km[0])}">${icon('speaker', { frame: false, size: 20 })}</button><div><span class="km">${esc(T.km[0])}</span><span class="tr">${esc(T.km[1])}</span></div><span class="small muted">· ${esc(T.km[2])}</span></div>
    <details ${done ? '' : 'open'}><summary class="small" style="color:var(--gold)">Leçon de jeu</summary>${T.game.map(([h, t]) => `<p class="small" style="margin:.5em 0"><b>${esc(h)}</b> : ${esc(tutGameText(c, t))}</p>`).join('')}${T.show ? tutShow(c, T.show) : ''}</details>
    <p class="small muted" style="margin-bottom:0">${done ? 'Récompense obtenue.' : `Récompense en terminant le chapitre : ${esc(T.reward.text.split(/[.:!]/)[0])}.`}</p></div>`;
}
async function grantTutorial(c, chId) {
  const T = D.tutorial?.chapters[chId]; c.tut = c.tut || {};
  if (!T || c.tut[chId] || !chapterDone(c, chId)) return false;
  c.tut[chId] = 1; const R = T.reward;
  if (R.copper) c.copper += R.copper;
  const lvFrom = levelOf(c.xp).level;
  let lv = 0; if (R.xp) lv = addXP(c, R.xp);
  if (lv) grantFree(c);
  if (R.item) giveItem(c, R.item, !!R.equip, R.equip === false);
  saveLocal(); sfx('loot');
  const it = R.item && item(R.item);
  await modal(`<div class="center">${icon('trophy', { size: 64 })}</div><h2>${esc(mentorOf(c, chId))}</h2><p>« Beau travail. »</p>${it ? `<div class="item loot" style="margin:8px 0"><span class="slot">${it.slot}</span><b class="q${it.q}">${esc(it.name)}</b></div>` : ''}<p class="small">${esc(R.text)}</p>`, [{ t: 'Merci !' }]);
  if (lv) { sfx('lvl'); await lvModal(c, lvFrom, lv); }
  return true;
}

function scriptView() {
  goPart('a1');
  const c = me(); setScene('study');
  app.innerHTML = hudHTML(c) + `<div class="poster lone up">${zoneArt(fac(c, { A: 'Comté du Nord', H: 'Vallée des Épreuves' }))}<div class="pshade"></div><button class="pback" data-back>← Carte</button><button class="pback r" data-shelp aria-label="Explications">?</button><div class="pbody"><h2>L'écriture</h2><p class="pvs">${esc(fac(c, { A: 'Bibliothèque de l\'abbaye de Comté-du-Nord', H: 'Caverne des scribes, Vallée des Épreuves' }))}</p>${pipsHTML(CHAPTERS.map(ch => chapterDone(c, ch.id) ? true : null), CHAPTERS.length)}</div></div>
  ${D.tutorial ? loreHTML(`<i>${esc(fac(c, D.tutorial.zone))}</i>`, !CHAPTERS.some(ch => chapterDone(c, ch.id))) : ''}
  ${scriptTiles(c)}
  <div class="steps">${CHAPTERS.map((ch, i) => { const Ls = lessonsOf(ch.id), n = Ls.filter(L => c.script[L.id]).length, ok = n === Ls.length; return stepHTML(`data-ch="${ch.id}"`, { nd: `<span class="km" data-notr>${esc(ch.glyph)}</span>`, st: `${ok ? 'ok' : CHAPTERS.findIndex(x => !chapterDone(c, x.id)) === i ? 'now' : ''}`, title: `${i + 1}. ${esc(ch.title)}`, sub: `${D.tutorial ? `${esc(D.tutorial.chapters[ch.id].title)} · ` : ''}${n}/${Ls.length} leçon${Ls.length > 1 ? 's' : ''}`, right: ok ? okNd() : '' }); }).join('')}</div>` + tabsHTML();
  $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; hub(); });
  $('[data-back]').onclick = () => { tab = 'map'; hub(); };
  $$('[data-ch]').forEach(b => b.onclick = () => chapterView(b.dataset.ch));
  wireLore();
  $('[data-shelp]').onclick = () => modal(`<h2>L'écriture</h2><p>Tu pars de zéro : chaque leçon te montre d'abord les nouvelles lettres, avec leur son et leur prononciation en lettres latines, puis te les fait pratiquer.</p><p>Si tu connais déjà un chapitre, passe son épreuve pour le valider d'un coup.</p>`, [{ t: 'Fermer' }]);
  $('[data-abc]').onclick = () => openAlphabet(c).then(scriptView);
  $('[data-scribe]')?.addEventListener('click', () => scribeView(scriptView));
  scrollTo(0, 0);
  // chapitres terminés avant l'arrivée du tutoriel : on remet leurs récompenses
  (async () => { let any = false; for (const ch of CHAPTERS) any = (await grantTutorial(c, ch.id)) || any; if (any) scriptView(); })();
}
function chapterView(chId) {
  goPart('a1'); setScene('study');
  const c = me(), ch = CHAPTERS.find(x => x.id === chId), Ls = lessonsOf(chId);
  let prev = true;
  app.innerHTML = hudHTML(c) + `<div class="row" style="margin-top:10px"><button class="btn ghost small" data-back>← Écriture</button><span class="grow"></span>${abcButton(c, true)}</div>
    ${headCard(glyphBox(ch.glyph, 56), esc(ch.title), `${Ls.filter(L => c.script[L.id]).length}/${Ls.length} leçon${Ls.length > 1 ? 's' : ''}`, { bar: Ls.filter(L => c.script[L.id]).length / Ls.length * 100, col: '#5fbf70' })}
    ${loreHTML(esc(ch.intro), !Ls.some(L => c.script[L.id]))}
    <div class="steps">${Ls.map((L, i) => { const st = c.script[L.id] || 0, open = prev || st; prev = !!st; return stepHTML(`data-l="${L.id}"`, { nd: st ? okNd() : open ? i + 1 : lockNd(), st: st ? 'ok' : open ? 'now' : 'off', dis: !open, title: `<span class="km-inline">${esc(L.title)}</span>`, sub: 'Découverte puis exercices', right: starsHTML(st) }); }).join('')}
    ${D.tutorial?.chapters[chId]?.dummy ? stepHTML('data-dummy', { nd: icon('elite', { frame: false, size: 22, color: '#e0b34a' }), st: `big ${c.tut?.dummy ? 'ok' : ''}`, col: '#e0b34a', title: 'Combat d\'entraînement', sub: `Le mannequin de l'abbaye · ${c.tut?.dummy ? 'vaincu · rejouable' : 'ton premier combat'}` }) : ''}</div>
    ${mentorPanel(c, chId)}
    ${Ls.length > 1 ? `<button class="btn ghost block" data-test style="margin-top:14px">Je connais déjà : passer l'épreuve du chapitre</button>` : ''}` + tabsHTML();
  $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; hub(); });
  wireLore();
  $('[data-back]').onclick = scriptView;
  $('[data-abc]').onclick = () => openAlphabet(c).then(() => chapterView(chId));
  wireSpeak(app);
  $('[data-gohearth]')?.addEventListener('click', () => { tab = 'opt'; optTab = 'acc'; hub(); });
  $('[data-dummy]')?.addEventListener('click', async () => {
    if (await modal(`<div class="center">${icon('elite', { size: 64, color: '#e0b34a', bg: '#3a2a12' })}</div><h2>Mannequin d'entraînement</h2><p>Un vrai combat, sans risque : 6 bonnes réponses pour l'abattre. Essaie ta capacité de classe en haut de l'écran !</p>`, [{ t: 'Plus tard', c: 'ghost' }, { t: 'Attaquer' }]) !== 1) return;
    runSession({ title: 'Mannequin d\'entraînement', mode: 'combat', translit: true, boss: { name: 'Mannequin d\'entraînement', mechanic: null }, items: (() => { const seen = new Set(); return shuffle(Object.keys(D.script.lessons).slice(0, Object.keys(D.script.lessons).indexOf(chId) + 1).flatMap(id => chapterTest(id))).filter(it => { if (it.t === 'wr') return false; const k = String(it.say || it.a || it.big || it.q); return !seen.has(k) && seen.add(k); }).slice(0, 6); })(), onEnd: async res => {
      const first = !c.tut?.dummy; c.tut = c.tut || {}; c.tut.dummy = 1;
      await results({ title: 'Le mannequin est en pièces !', stars: res.stars, xp: (first ? 12 : 2) * XPK, copper: first ? 30 : 0, msg: first ? 'Ton premier combat : tu sais maintenant comment se déroulent les élites et les donjons.' : '' });
      chapterView(chId);
    } });
  });
  $$('[data-l]').forEach(b => b.onclick = () => { const L = Ls.find(x => x.id === b.dataset.l); runSession({ title: `${ch.title} · ${L.title}`, mode: 'script', abcNow: L.set || [], onQuit: () => chapterView(chId), items: lessonItems(chId, L.id), onEnd: res => finishScript(chId, [L.id], res, false) }); });
  $('[data-test]')?.addEventListener('click', async () => {
    if (await modal(`<h3>Épreuve : ${esc(ch.title)}</h3><p>D'abord un rappel à écouter de tout le chapitre, puis 12 questions. Avec au moins 2 étoiles, toutes les leçons du chapitre sont validées.</p>`, [{ t: 'Retour', c: 'ghost' }, { t: 'Commencer' }]) !== 1) return;
    runSession({ title: `Épreuve · ${ch.title}`, mode: 'script', onQuit: () => chapterView(chId), items: [...chapterRecap(chId), ...chapterTest(chId)], onEnd: res => finishScript(chId, res.stars >= 2 ? Ls.map(L => L.id) : [], res, true) });
  });
  scrollTo(0, 0);
}

/* ============ Panneau de l'alphabet ============ */
// Les lettres se découvrent quand la leçon qui les présente est validée
function abcState(c) {
  const at = letterLesson(), got = l => (c.script[at[l]] || 0) > 0;
  const cons = D.script.consonants.map(x => x[0]), vows = Object.keys(D.script.vowelInfo), ind = D.script.independent.map(x => x[4]);
  const all = [...cons, ...vows, ...ind], have = all.filter(got);
  return { at, got, cons, vows, ind, all, have, fresh: have.filter(l => !(c.abcSeen || []).includes(l)) };
}
const lessonName = id => { for (const ch of CHAPTERS) { const Ls = lessonsOf(ch.id), i = Ls.findIndex(L => L.id === id); if (i >= 0) return `${ch.title}${Ls.length > 1 ? `, leçon ${i + 1}` : ''}`; } return ''; };
const vowTr = x => x[0] === x[1] ? x[0] : `${x[0]} · ${x[1]}`;
// ce qu'affiche et fait entendre une lettre du panneau
function abcLetter(l) {
  const ind = D.script.independent.find(x => x[4] === l);
  if (ind) return { kind: 'i', k: l, tr: ind[5] || '', say: [solo(l, ind[0])], ind };
  const v = vowInfo(l);
  if (v) return { kind: 'v', k: dotted(l), tr: vowTr(v), say: [v[2], v[3]], v };
  const ci = consInfo(l);
  return { kind: 'c', k: l, tr: ci.tr, ser: ci.ser, say: [l], ci };
}
/* ============ Atelier du scribe : écrire les consonnes au doigt ============ */
// Médailles gardées par lettre et par exercice (c.write.best['ក|memory'] = 1 bronze, 2 argent, 3 or)
onMedal((t, mode, m) => { const c = me(); if (!c || !m) return; c.write = c.write || { best: {} }; const k = `${t}|${mode}`; if (m > (c.write.best[k] || 0)) { c.write.best[k] = m; saveLocal(); } });
const SCRIBE_GOLD = 20;   // consonnes écrites en or de mémoire pour le titre « le Scribe »
const scribeGold = c => Object.entries(c.write?.best || {}).filter(([k, v]) => k.endsWith('|memory') && v === 3).length;
const learnedCons = c => { const A = abcState(c); return A.cons.filter(A.got); };
function scriptTiles(c) {
  const n = learnedCons(c).length, done = c.write?.day === new Date().toDateString(), A = abcState(c);
  return `<div class="btiles"><button class="btl hz" data-abc><span class="km qk">ក</span><span><b>Alphabet</b><span class="small muted">${A.have.length}/${A.all.length} lettres</span></span>${A.fresh.length ? `<em class="bnew">${A.fresh.length > 9 ? '9+' : A.fresh.length}</em>` : ''}</button><button class="btl hz ${n ? '' : 'none'}" data-scribe ${n ? '' : 'disabled'}>${icon('w_quill_scroll', { frame: false, size: 28 })}<span><b>Atelier du scribe</b><span class="small muted">${!n ? 'après ta 1re leçon' : done ? 'glyphe du jour fait' : 'glyphe du jour à écrire'}</span></span></button></div>`;
}
const medalIco = m => ['', '🥉', '🥈', '🥇'][m || 0];
// Glyphe du jour : aucune lettre ne revient avant que toutes les autres soient passées. D'abord celles sans médaille de mémoire, puis bronze, argent, or.
// c.write.dl = [jour, lettre du jour] · c.write.dr = lettres déjà écrites dans ce tour
function dayGlyph(c, L, day) {
  const w = c.write; if (w.dl?.[0] === day && L.includes(w.dl[1])) return w.dl[1];
  let P = L.filter(l => !w.dr?.includes(l)); if (!P.length) { w.dr = []; P = L; }
  if (P.length > 1) P = P.filter(l => l !== w.dl?.[1]);
  const med = l => w.best[`${l}|memory`] || 0, m = Math.min(...P.map(med)), K = P.filter(l => med(l) === m);
  w.dl = [day, K[Math.floor(Math.random() * K.length)]]; saveLocal(); return w.dl[1];
}
async function scribeView(back, keepY = 0) {   // keepY : position à retrouver quand on redessine après un essai
  goPart('a1');
  const c = me(); setScene('study'); c.write = c.write || { best: {} };
  const L = learnedCons(c), day = new Date().toDateString(), done = c.write.day === day;
  c.write.dr = c.write.dr || L.filter(l => c.write.best[`${l}|memory`]);   // héros d'avant : les lettres déjà écrites de mémoire comptent dans le tour
  const daily = !done && L.length ? dayGlyph(c, L, day) : null, seen = L.filter(l => c.write.dr?.includes(l)).length, gold = scribeGold(c), mageArc = c.cls === 'mage' && k_glyph(c);
  app.innerHTML = hudHTML(c) + `<button class="btn ghost small" data-back>← Retour</button>
    ${headCard(icon('w_quill_scroll', { size: 48 }), 'Atelier du scribe', gold >= SCRIBE_GOLD ? 'Titre « le Scribe » obtenu' : `${gold}/${SCRIBE_GOLD} consonnes en or de mémoire · titre « le Scribe »`, { bar: gold / SCRIBE_GOLD * 100, col: '#ffd24a' })}
    <div class="panel gold"><h3>Glyphe du jour</h3>${done ? `<p class="small">Fait aujourd'hui ${medalIco(c.write.dayM)} · reviens demain.</p>` : `<p class="small">Écris de mémoire la consonne du jour. Bronze ou mieux : de l'XP et des pièces ; en or, un parchemin en plus.</p><button class="btn block" data-daily>Écrire le glyphe du jour</button>`}${L.length > 1 ? `<p class="small muted" style="margin:8px 0 0">${seen === L.length ? 'Toutes tes lettres sont passées : un nouveau tour commence demain.' : `Une lettre différente chaque jour : ${seen} sur ${L.length} dans ce tour.`}</p>` : ''}</div>
    <div class="panel"><h3>Tes consonnes</h3><p class="small muted">Touche une lettre pour l'écrire : repasser, recopier ou de mémoire. La médaille affichée est ta meilleure de mémoire.</p>
      <div class="scribe-grid">${CONS_ROWS.flat().map(l => { const on = L.includes(l); return `<button ${on ? `data-sl="${l}"` : 'class="locked" disabled'}>${l}<i>${on ? medalIco(c.write.best[`${l}|memory`]) : ''}</i></button>`; }).join('')}</div></div>
    ${mageArc ? `<div class="panel"><h3>${icon('sp_glyph', { frame: false, size: 22, color: '#b98cff' })} Entraînement aux glyphes</h3><p class="small muted">Les glyphes de ton Glyphe arcanique, sans enjeu : le modèle s'affiche 4 secondes, puis tu l'écris.</p><div class="row">${Object.entries(GLYPHS).map(([id, g]) => `<button class="btn ghost grow" data-gt="${id}">${icon(g.icon, { frame: false, size: 18, color: g.color })} ${g.name}</button>`).join('')}</div></div>` : ''}` + tabsHTML();
  $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; hub(); });
  $('[data-back]').onclick = back;
  const tr = l => consInfo(l).tr;
  $('[data-daily]')?.addEventListener('click', async () => {
    const r = await writeOverlay({ mode: 'memory', target: daily, label: tr(daily), title: 'Glyphe du jour' });
    if (r.skipped) return scribeView(back, scrollY);
    if (!r.m) { toast('Pas encore : réessaie quand tu veux.'); return scribeView(back, scrollY); }
    c.write.day = day; c.write.dayM = r.m; c.write.dr = [...new Set([...(c.write.dr || []), daily])];
    const mats = r.m === 3 ? giveMats(c, { scroll: 1 }) : null, lv = levelOf(c.xp);
    const tkg = r.m >= 3 ? giveTokens(c, 1) : 0;   // médaille d'or au glyphe du jour : un jeton
    await results({ title: 'Glyphe du jour', stars: r.m, xp: Math.round(lv.need * .03 * [0, .5, .75, 1][r.m]), copper: 15 * r.m, msg: `${medalIco(r.m)} ${MEDALS[r.m]}.` + tokMsg(tkg, mats || {}) });
    scribeView(back, scrollY);
  });
  $$('[data-sl]').forEach(b => b.onclick = async () => {
    const l = b.dataset.sl, best = m => medalIco(c.write.best[`${l}|${m}`]);
    const i = await modal(`<div class="center"><div class="wp-km" style="font-size:var(--g2)">${l}</div><p>${esc(tr(l))}</p></div>`, [{ t: `Repasser ${best('trace')}` }, { t: `Recopier ${best('copy')}` }, { t: `De mémoire ${best('memory')}` }, { t: 'Fermer', c: 'ghost' }]);
    const mode = ['trace', 'copy', 'memory'][i]; if (!mode) return;
    await writeOverlay({ mode, target: l, label: tr(l), title: 'Atelier du scribe', skipLabel: 'Fermer' });
    scribeView(back, scrollY);
  });
  $$('[data-gt]').forEach(b => b.onclick = async () => { const g = GLYPHS[b.dataset.gt], [t, lab] = g.items[Math.floor(Math.random() * g.items.length)]; await writeOverlay({ mode: 'glyph', tier: b.dataset.gt, target: t, label: lab, title: `Glyphe de ${g.name}`, skipLabel: 'Fermer', resultNote: m => m >= 2 ? `✨ En combat : ${g.spell} (${m === 3 ? g.gold : g.silver}).` : 'En combat : Projectile mineur.' }); scribeView(back, scrollY); });
  scrollTo(0, keepY);
}
const k_glyph = c => abilityOf(c).id === 'glyph';

/* ============ Grimoire de grammaire ============ */
const gramKey = g => `${g.unit}.${g.quest}.g-${g.id}`;
const gramU = g => (g.ng ? allUnits().find(u => u.ng && u.id === g.unit) : D.base.byId[g.unit]);
const gramWhere = g => { const u = gramU(g), q = u?.quests.find(x => x.id === g.quest); return `${u ? u.code : ''} · « ${q ? q.title : ''} »`; };
function gramRow(c, g) {
  return gramGot(c, g)
    ? `<button class="card" data-gp="${g.id}"><div class="grow"><b>${kmProse(g.title, true)}</b><div class="small muted">${esc(gramWhere(g))}</div></div></button>`
    : `<div class="card locked"><div class="ico">${ico('lock', { color: 'var(--muted)' })}</div><div class="grow"><b>Fiche à découvrir</b><div class="small muted">${esc(gramWhere(g))}</div></div></div>`;
}
// Apprentissage = silence musical : grimoire et alphabet coupent la musique tant qu'ils sont ouverts
function openGrimoire(c, o) { study(true); return openGrimoire0(c, o).finally(() => study(false)); }
function openAlphabet(c, o) { study(true); return openAlphabet0(c, o).finally(() => study(false)); }
function openGrimoire0(c, { focus = null, ids = null, title = 'Grimoire de grammaire' } = {}) {
  return new Promise(done => {
    const all = gramPts(), list = ids ? all.filter(g => ids.includes(g.id)) : all;
    let cur = focus;
    const bg = document.createElement('div'); bg.className = 'abc-bg';
    const draw = () => {
      const g = cur && all.find(x => x.id === cur);
      const body = g
        ? `${list.length > 1 || !ids ? '<button class="btn ghost small" data-gback>← Toutes les fiches</button>' : ''}${gramCardHTML(g, { translit: c.opts.translit }, gramTheme(g.theme))}<p class="small muted center">Vue dans ${esc(gramWhere(g))}</p>`
        : (D.grammar?.themes || []).map(([tid, tn]) => { const ps = list.filter(x => x.theme === tid); return ps.length ? `<h4>${esc(tn)}</h4><div class="list">${ps.map(x => gramRow(c, x)).join('')}</div>` : ''; }).join('')
          + (ids ? '' : '<p class="small muted center">Les fiches se débloquent en acceptant les quêtes. D\'autres unités arrivent.</p>');
      bg.innerHTML = `<div class="abc grim"><div class="row abhead">${icon('w_book', { frame: false, size: 24, color: 'var(--gold)' })}<b class="grow">${esc(title)}</b><span class="small muted">${list.filter(x => gramGot(c, x)).length}/${list.length}</span><button class="btn ghost small" data-x aria-label="Fermer">✕</button></div><div class="abbody">${body}</div></div>`;
      wireSay(bg);
      $$('[data-gp]', bg).forEach(b => b.onclick = () => { cur = b.dataset.gp; draw(); $('.abbody', bg).scrollTop = 0; });
      $('[data-gback]', bg)?.addEventListener('click', () => { cur = null; draw(); });
      $('[data-x]', bg).onclick = () => { bg.remove(); done(); };
    };
    bg.addEventListener('click', e => { if (e.target === bg) { bg.remove(); done(); } });
    draw(); document.body.append(bg);
  });
}
function gramUnitHTML(c, u) {
  const ps = gramOfUnit(u); if (!ps.length) return '';
  return `<div class="panel"><h3 class="row" style="gap:8px">${icon('w_book', { frame: false, size: 22, color: 'var(--gold)' })} Grammaire de l'unité</h3><div class="gpills">${ps.map(g => gramGot(c, g)
    ? `<button class="gpill" data-gp="${g.id}"><span>${kmProse(g.title, true)}</span></button>`
    : `<span class="gpill off">${icon('lock', { frame: false, size: 14, color: 'var(--muted)' })} à découvrir dans « ${esc(gramU(g).quests.find(q => q.id === g.quest).title)} »</span>`).join('')}</div></div>`;
}
// Bouton « Réviser la grammaire » avant un élite ou un boss : les fiches des quêtes sur lesquelles il interroge
const revBtn = rv => rv.length ? [{ t: `Réviser la grammaire (${rv.length})`, c: 'ghost' }] : [];

function abcButton(c, small) {
  const S = abcState(c);
  return `<button class="${small ? 'btn ghost small' : 'card abcbtn'}" data-abc aria-label="Alphabet"><span class="km">ក ខ</span>${small ? ' Alphabet' : `<span class="small muted">${S.have.length}/${S.all.length}</span>`}${S.fresh.length ? `<span class="tbadge">${S.fresh.length > 9 ? '9+' : S.fresh.length}</span>` : ''}</button>`;
}
function openAlphabet0(c, { current = [], focus = [] } = {}) {
  return new Promise(done => {
    const S = abcState(c), cur = new Set(current || []), fresh = new Set(S.fresh);
    const first = focus[0] || current?.[0];
    let pane = first && !S.cons.includes(first) ? 'v' : 'c', stop = null;
    const st = l => S.got(l) ? 'got' : cur.has(l) ? 'cur' : 'lock';
    const cell = l => {
      const s = st(l), L = abcLetter(l);
      if (s === 'lock') return `<button class="ab lock" data-l="${esc(l)}" aria-label="Lettre à découvrir"><span class="q">?</span></button>`;
      return `<button class="ab ${L.ser ? 'ser-' + L.ser : ''} ${s}${fresh.has(l) || focus.includes(l) ? ' new' : ''}" data-l="${esc(l)}"><span class="km">${esc(L.k)}</span><span class="tr">${esc(L.tr)}</span></button>`;
    };
    const cnt = list => `${list.filter(S.got).length}/${list.length}`;
    const body = () => pane === 'c'
      ? `<p class="small center ableg"><span class="sdot a"></span> série a (« â ») · <span class="sdot o"></span> série o (« ô »)</p>${CONS_ROWS.map(r => `<div class="abrow">${r.map(cell).join('')}</div>`).join('')}`
      : `<h4>Voyelles</h4><div class="abgrid">${S.vows.map(cell).join('')}</div><h4>Voyelles indépendantes</h4><div class="abgrid">${S.ind.map(cell).join('')}</div>`;
    const bg = document.createElement('div'); bg.className = 'abc-bg';
    const draw = () => {
      bg.innerHTML = `<div class="abc"><div class="row abhead"><b class="grow">Alphabet khmer</b><span class="small muted">${S.have.length}/${S.all.length}</span><button class="btn ghost small" data-x aria-label="Fermer">✕</button></div>
        <div class="seg"><button class="${pane === 'c' ? 'on' : ''}" data-pane="c">Consonnes ${cnt(S.cons)}</button><button class="${pane === 'v' ? 'on' : ''}" data-pane="v">Voyelles ${cnt([...S.vows, ...S.ind])}</button></div>
        <div class="abbody">${body()}</div>
        <div class="abdet" data-det><div class="small muted">${S.have.length || cur.size ? 'Touche une lettre pour l\'entendre.' : 'Ton panneau est encore vide : chaque leçon validée y révèle ses lettres.'}</div></div>
        <button class="btn ghost block small" data-all ${S.have.length || cur.size ? '' : 'disabled'}>▶ Écouter toutes les lettres découvertes</button></div>`;
      $('[data-x]', bg).onclick = close;
      $$('[data-pane]', bg).forEach(b => b.onclick = () => { stop?.(); pane = b.dataset.pane; draw(); });
      $$('[data-l]', bg).forEach(b => b.onclick = () => tap(b.dataset.l, b));
      $('[data-all]', bg).onclick = () => {
        const list = (pane === 'c' ? S.cons : [...S.vows, ...S.ind]).filter(l => st(l) !== 'lock');
        const seq = [], who = [];
        list.forEach(l => { const L = abcLetter(l); L.say.forEach(x => { seq.push(x); who.push(l); }); });
        stop?.(); stop = speakSeq(seq, k => $$('.ab', bg).forEach(b => b.classList.toggle('on', k >= 0 && b.dataset.l === who[k])));
      };
    };
    const spk = t => `<button class="say sm" data-sp="${esc(t)}" aria-label="Écouter">${icon('speaker', { frame: false, size: 20 })}</button>`;
    const wordLine = (km, tr, fr, emo, lead) => `<div class="row abw">${spk(km)}<div class="grow small">${lead} <span style="font-size:var(--t6)">${emo}</span> <span class="km">${esc(km)}</span> <i style="color:var(--gold)">${esc(tr)}</i> · ${esc(fr)}</div></div>`;
    const tap = (l, b) => {
      stop?.(); stop = null;
      $$('.ab', bg).forEach(x => x.classList.toggle('sel', x === b));
      const det = $('[data-det]', bg);
      if (st(l) === 'lock') { det.innerHTML = `<div class="row">${icon('lock', { frame: false, size: 22, color: 'var(--muted)' })}<div class="small">Lettre à découvrir dans : <b>${esc(lessonName(S.at[l]))}</b></div></div>`; return; }
      const L = abcLetter(l), tag = st(l) === 'cur' ? ' <span class="small muted">· en cours de découverte</span>' : '';
      if (L.say.length > 1) stop = speakSeq(L.say); else speak(L.say[0]);
      let h = '';
      if (L.kind === 'c') {
        const w = L.ci.word;
        h = `<div class="row"><span class="abbig km ser-${L.ser}">${esc(l)}</span><div class="grow"><b>Série ${L.ser}</b> · se lit « ${esc(L.tr)} »${tag}${D.script.rare.includes(l) ? '<div class="small muted">Lettre rare</div>' : ''}</div>${spk(l)}</div>`
          + (w ? wordLine(w[0], w[3], w[1], w[2], L.ci.initial ? 'Comme dans' : 'On la trouve dans') : '');
      } else if (L.kind === 'v') {
        const x = L.v;
        h = `<div class="row"><span class="abbig km">${esc(L.k)}</span><div class="grow"><b>Voyelle</b> · ${x[0] === x[1] ? `« ${esc(x[0])} » dans les deux séries` : `« ${esc(x[0])} » en série a, « ${esc(x[1])} » en série o`}${tag}${x[2][0] !== 'ក' ? `<div class="small muted">Ne s'écrit pas avec ក ni គ : ici avec ${esc(x[2][0])} et ${esc(x[3][0])}.</div>` : ''}</div></div>
          <div class="row abw">${spk(x[2])}<span class="km">${esc(x[2])}</span><span class="small muted">${esc(sylRead(x[2]))}</span><span class="grow"></span>${spk(x[3])}<span class="km">${esc(x[3])}</span><span class="small muted">${esc(sylRead(x[3]))}</span></div>
          ${x[4] ? wordLine(x[4], x[7], x[5], x[6], 'Comme dans') : ''}`;
      } else {
        const x = L.ind;
        h = `<div class="row"><span class="abbig km">${esc(l)}</span><div class="grow"><b>Voyelle indépendante</b>${tag}<div class="small muted">${D.script.noSolo?.includes(l) ? 'Elle ne se lit pas seule : on l\'entend dans son mot.' : 'Elle s\'écrit seule, sans consonne.'}</div></div>${D.script.noSolo?.includes(l) ? '' : spk(l)}</div>
          ${wordLine(x[0], x[3], x[1], x[2], 'Comme dans')}`;
      }
      det.innerHTML = h;
      wireSpeak(det);
    };
    function close() {
      stop?.(); bg.remove();
      c.abcSeen = [...new Set([...(c.abcSeen || []), ...S.have])]; saveLocal();
      done();
    }
    draw();
    document.body.append(bg);
    if (focus.length) { const b = $(`[data-l="${focus[0]}"]`, bg); b?.scrollIntoView({ block: 'center' }); }
  });
}
// Après une leçon validée : ses lettres se retournent et rejoignent le panneau
async function revealLetters(c, lessonIds) {
  const S = abcState(c), news = S.all.filter(l => lessonIds.includes(S.at[l]) && S.got(l));
  if (!news.length) return;
  const tiles = news.map((l, i) => { const L = abcLetter(l); return `<button class="ab reveal ${L.ser ? 'ser-' + L.ser : ''}" style="animation-delay:${200 + i * 160}ms" data-l="${esc(l)}" data-sp="${esc(L.say[0])}"><span class="km">${esc(L.k)}</span><span class="tr">${esc(L.tr)}</span></button>`; }).join('');
  sfx('loot');
  const p = modal(`<div class="center"><span class="km" style="font-size:var(--t10);color:var(--gold)">ក ខ គ</span></div><h2 class="center">Nouvelle${news.length > 1 ? 's' : ''} lettre${news.length > 1 ? 's' : ''} !</h2><p class="center small">${news.length > 1 ? 'Elles rejoignent' : 'Elle rejoint'} ton panneau de l'alphabet.</p><div class="revgrid">${tiles}</div>`, [{ t: 'Continuer', c: 'ghost' }, { t: 'Voir le panneau' }]);
  const bgm = $('.modal-bg'); wireSpeak(bgm);
  const seq = news.map(l => abcLetter(l).say[0]);
  const stop = (() => { let s = null; const t = setTimeout(() => { s = speakSeq(seq, k => $$('.ab', bgm).forEach((b, i) => b.classList.toggle('on', i === k))); }, 300 + news.length * 160); return () => { clearTimeout(t); s?.(); }; })();
  const r = await p; stop();
  if (r === 1) await openAlphabet(c, { focus: news });
}

/* ============ Encadrés de race ============ */
const RACE_HEAD = { A: icon('human', { frame: false, size: 18, color: '#8fb0ff' }) + ' Conseil de Hurlevent · registre poli', H: icon('orc', { frame: false, size: 18, color: '#ff8f8f' }) + ' Parler d\'Orgrimmar · registre familier' };
function raceBox(c, tip) {
  if (!tip) return '';
  return `<div class="race-box ${c.faction}"><div class="race-head">${RACE_HEAD[c.faction]}</div><b>${esc(tip.title)}</b>
    <div class="list" style="margin:8px 0">${tip.lines.map(([km, fr]) => `<div class="row"><button class="say" style="width:36px;height:36px;font-size:var(--t5)" data-sp="${esc(km)}">🔊</button><div class="grow">${kmHTML(km, { translit: c.opts.translit })}<div class="small muted">${esc(fr)}</div></div></div>`).join('')}</div>
    <div class="small">${esc(tip.note)}</div></div>`;
}
function wireSpeak(root = document) { $$('[data-sp]', root).forEach(b => b.onclick = () => { if (!speak(b.dataset.sp)) toast('Audio pas encore généré.'); }); }
const raceItem = (c, u, q) => { const tip = q.race?.[c.faction]; return tip?.item ? { ...tip.item, key: `${u.id}.${q.id}.r${c.faction}` } : null; };

// Bouton 🔊 sous la correction : rejoue ce qu'on a entendu dans l'exercice, avec la même voix (voir replayOf dans ex.js)
function replay(it) {
  const seq = replayOf(it).filter(([s]) => hasAudio(s));
  if (!seq.length) return toast('Audio pas encore généré.');
  if (seq.length > 1) speakSeq(seq); else speak(seq[0][0], { voice: seq[0][1] });
}
// Le personnage qui donne la quête se présente en une réplique (say) ; déjà croisé dans une autre région : on le dit
function giverSay(c, u, q, who, kmOnly) {
  const s = q.say && fac(c, q.say); if (!s) return '';
  const old = metIn(c, u, who), same = old && fac(c, old.zone).split(' (')[0] === fac(c, u.zone).split(' (')[0];
  return `<div class="gsay">${old && !same ? `<small class="met">${kmOnly ? `ធ្លាប់ជួបគ្នា៖ ${esc(fac(c, old.zone))}` : `On s'est déjà croisés : ${esc(fac(c, old.zone))}`}</small>` : ''}${kmHTML(s.km, { translit: c.opts.translit && !kmOnly })}${hasAudio(s.km, s.v) ? `<button type="button" class="say sm" data-gsay aria-label="Écouter">${icon('speaker', { frame: false, size: 18 })}</button>` : ''}${kmOnly ? '' : `<span class="gfr">${esc(s.fr.replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'))}</span>`}${canonTag('o', 'quest', u.id, who, kmOnly ? '' : 'Réplique inventée')}</div>`;
}
/* ============ Lancement des sessions ============ */
function startQuest(u, q) {
  goPart(partOfUnit(u));   // la fenêtre de la quête parle déjà la langue de sa partie
  const c = me();
  const tip = q.race?.[c.faction];
  if (tip) { c.tips = c.tips || {}; c.tips[`${u.id}.${q.id}`] = 1; saveLocal(); }
  const gp = gramOfQuest(u, q);
  const gline = gp.map(g => `<p class="small gq">${icon('w_book', { frame: false, size: 18, color: 'var(--gold)' })} <span><b>Point de grammaire :</b> ${kmProse(g.title, true)}</span></p>`).join('');
  const who = fac(c, q.giver), inf = npcInfo(q.giver, c.faction), kmOnly = moded(u) && a2Mode(c) === 'hard';
  const p = modal(`${headArt(sceneArt = artOf(c, u), esc(q.title.replace(/ ([!?:;»])/g, '\u00a0$1')), esc(inf.role && !kmOnly && !metIn(c, u, who) ? `${who}, ${inf.role}` : who), `<span class="mico qface">${portrait(inf, who, { size: 72 })}</span>${nameTag('quest', u.id, who, kmOnly)}`)}${giverSay(c, u, q, who, kmOnly)}<p>${ours}${esc(fac(c, q.story))}</p>${gline}${raceBox(c, tip)}<i data-lesson hidden></i>`, [{ t: 'Plus tard', c: 'ghost' }, { t: 'Accepter la quête' }]);
  wireSpeak($('.modal-bg')); $('[data-gsay]')?.addEventListener('click', () => { const s = fac(c, q.say); speak(s.km, { voice: s.v }); });
  p.then(r => {
    if (r !== 1) return;
    const items = q.items.map((it, i) => ({ ...it, key: `${u.id}.${q.id}.${i}` }));
    const ri = raceItem(c, u, q); if (ri) items.splice(Math.min(items.length, 3 + (Math.random() * 5 | 0)), 0, ri);
    // fiche de grammaire juste après les paires de vocabulaire, puis sa question de vérification
    if (gp.length) {
      c.gram = c.gram || {}; gp.forEach(g => c.gram[g.id] = 1); saveLocal();
      let at = items.findIndex(x => x.t !== 'p'); if (at < 0) at = 0;
      items.splice(at, 0, ...gp.flatMap(g => [{ t: 'gram', g, withCheck: !!g.check, key: `gram.${g.id}` }, ...(g.check ? [{ ...g.check, key: gramKey(g) }] : [])]));
    }
    runSession({ title: q.title, mode: 'quest', redo: questDone(c, u, q), a2: moded(u), items, onEnd: res => finishQuest(u, q, res) });
  });
}
// Avant un combat : si le sac n'a plus de potion, on peut en acheter une sans passer par le Sac
function potBtn(c) { const x = D.pvp?.shop.find(s => s.id === 'potion'); return x && !(c.bag.potion > 0) && c.copper >= x.price ? [{ t: `Acheter une potion (${x.price % 100 ? money(x.price).replace(/<[^>]+>/g, '') : x.price / 100 + ' pa'})`, c: 'ghost potbuy' }] : []; }
function buyPotion(c) { const x = D.pvp.shop.find(s => s.id === 'potion'); c.copper -= x.price; c.bag.potion = (c.bag.potion || 0) + 1; saveLocal(); sfx('loot'); toast(`${x.name} achetée.`); }
function startElite(u) {
  goPart(partOfUnit(u));
  const c = me(), e = u.elite, t = eliteTheme(c, u) || {};
  const rv = gramForPool(c, u, e.pool), sg = e.sig ? fac(c, e.sig) : null;
  themeOn(eliteTheme(c, u));
  const K = dmgK(u.levels[1], ELITE_TIER);
  modal(`${headArt(sceneArt = artOf(c, u, { c: t.c || '#e05b4b', bg: t.bg || '#3a1410' }) + fxCanvas('', t), esc(fac(c, e.name)), `<span>${e.n + hardN(c)} bonnes réponses pour l'abattre.</span>`, `<span class="mico">${icon('elite', { size: 52, color: t.c || '#e05b4b', bg: t.bg || '#3a1410' })}</span>${nameTag('elite', u.id, fac(c, e.name))}`)}<p>${ours}${esc(fac(c, e.story))}</p>${fightFacts(c, maxHP(c), Math.round(ERR_DMG * K), holdErrors(c, K))}${sg ? `<div class="mech elite" data-ui><b>✦ ${esc(sg.name)}</b> : deux fois dans le combat, une barre dorée se remplit. Réponds juste avant qu'elle soit pleine et ${esc(sg.win)}. Sinon, ${esc(scaleDesc(sg.lose, dmgK(u.levels[1], ELITE_TIER)))}.</div>` : ''}${howHits(holdTxt(Math.round(ERR_DMG * K), maxHP(c), holdErrors(c, K)), assaultTxt(3, { tier: ELITE_TIER, K }))}${atoutsHTML(c)}`, [{ t: 'Fuir', c: 'ghost' }, { t: 'Attaquer' }, ...potBtn(c), ...revBtn(rv)]).then(async r => {
    if (rv.length && r === 2 + potBtn(c).length) { await openGrimoire(c, { ids: rv.map(g => g.id), title: 'Avant le combat' }); return startElite(u); }
    if (r === 2) { buyPotion(c); return startElite(u); }
    if (r !== 1) return themeOff();
    runSession({ title: fac(c, e.name), here: u, mode: 'combat', a2: moded(u), lvl: u.levels[1], tier: ELITE_TIER, boss: { name: fac(c, e.name), mechanic: e.mechanic, elite: true }, sig: sg, ...drawFight(u, e.pool, e.n + hardN(c)), onEnd: res => finishElite(u, res) });
  });
}
// Combat : n questions = n crans de vie du boss ; le reste du stock attend en réserve
// Mémoire des questions vraiment posées en combat (les 900 dernières, toutes unités confondues) : élite, donjon, reprise après une
// mort et Gantelet se partagent le même stock, et une question ne revient qu'une fois tout le reste épuisé.
const ASKED = /^(script\.old\.)?([ab]\d-\d\d|r-\w+)\./;
const seenOf = c => { if (!Array.isArray(c.seenF?.k)) c.seenF = { k: [] }; delete c.seenF.u; return c.seenF; };
const askedNow = (c, key) => { if (!ASKED.test(key || '')) return; const S = seenOf(c); S.k = S.k.filter(k => k !== key); S.k.push(key); if (S.k.length > 900) S.k = S.k.slice(-900); };
// Une écoute dont la voix n'est pas encore prête (juste après une mise à jour) attend son tour
const spoken = L => hasAudio('ទេ') ? L.filter(x => !['l', 'd'].includes(x.t) || hasAudio(x.say)) : L;
// Range une liste : jamais posées d'abord (dans l'ordre reçu), puis les plus anciennes
const unseenFirst = (c, L) => { const at = new Map(seenOf(c).k.map((k, i) => [k, i])); return [L.filter(x => !at.has(x.key)), L.filter(x => at.has(x.key)).sort((a, b) => at.get(a.key) - at.get(b.key))]; };
const askOf = (x, pre = '') => x.quests.flatMap(q => (q.exam || []).map((it, i) => ({ ...it, key: `${pre}${x.id}.${q.id}.x${i}` }))).filter(it => it.t !== 'p' && it.t !== 't');
// Déjà appris ailleurs : les évaluations des unités précédentes, les plus proches d'abord
function learnedBefore(c, u) {
  if (u.raid) return [];
  const before = allUnits().filter(x => x.id < u.id).reverse(), old = before.flatMap(x => shuffle([...askOf(x), ...(act2(x) ? baseExam(x) : [])]));
  // Nouvelle Partie+, acte 1 : la même unité et les précédentes de la première partie. En Hardcore, seulement les questions sans consigne en français
  const cl = modeOf(c) === 'classic', base = u.ng && isA1(u) ? (D.base?.units || []).filter(x => x.id <= u.id).reverse().flatMap(x => shuffle(askOf(x, 'script.old.').filter(it => cl || ['d', 'dlg', 'g'].includes(it.t)))) : [];
  return [...old, ...base];
}
// Les n questions d'un combat, puis sa réserve. Ordre : le thème du boss, le reste de l'unité, les évaluations des unités
// précédentes ; et seulement quand tout a été posé, les plus anciennes. Jamais les questions des leçons, dictées à part. taken : questions déjà promises à un autre boss du Gantelet.
const drawFight = (u, pool, n, prefer, taken = null) => {
  const c = me(), free = L => spoken(taken ? L.filter(x => !taken.has(x.key)) : L);
  const all = poolAll(u, pool, prefer), has = new Set(all.map(x => x.key)), rest = poolAll(u, [...u.quests.map(q => q.id), ...(act2(u) ? ['+a2'] : [])], prefer).filter(x => !has.has(x.key));
  const [f1, o1] = unseenFirst(c, free(all)), [f2, o2] = unseenFirst(c, free(rest)), [f3, o3] = unseenFirst(c, free(learnedBefore(c, u)));
  const order = [...f1, ...f2, ...f3, ...unseenFirst(c, [...o1, ...o2])[1], ...o3], items = order.slice(0, n);
  items.forEach(x => taken?.add(x.key));
  return { items: shuffle(items), reserve: order.slice(n) };
};
// accès direct pour les tests automatiques : window.__azkBoss('a1-03', 2)
window.__azkRevenge = () => startRevenge();
window.__azkRaid = id => raidView(id);
window.__azkBoss = (uid, i) => { const u = [...allUnits(), ...D.raidUnits].find(x => x.id === uid); startBoss(u, D.dungeons[dungeonOf(me(), u)].bosses[i]); };
window.__azkUnit = uid => unitView(uid);
window.__azkElite = uid => startElite(allUnits().find(x => x.id === uid));
window.__azkBG = id => bgView(id);
window.__azkDraw = { drawFight, askedNow };
// Puissance des coups d'un combat, et description de capacité aux chiffres de ce combat
// coût de base d'une erreur (avant la puissance du combat) ; l'Esprit et l'Agilité aident à tenir
const ERR_DMG = 23;
// Assaut raté : coup lourd (le joueur a eu le temps de le voir venir)
const ASS_DMG = 28, assaultDmg = tier => tier > 1.2 ? ASS_DMG * 9 / 7 : ASS_DMG;
// Assaut critique (v0.78) : un assaut sur six, jamais le premier du combat, annoncé en doré. Paré, il blesse quand même
// (40 % du coup) ; raté, il frappe plus fort (×1,25). Réglé au simulateur (tools/sim_combats.mjs : CRITA, CRITP, CRITU).
const ASS_CRIT = { p: 1 / 6, parried: .4, missed: 1.25 };
const assaultTxt = (n, k) => `<span data-ui>Toutes les ${n} questions, il prépare un <b>assaut</b>, annoncé en rouge : réponds juste pour le <b>parer</b>, sans te presser. Raté, il frappe fort (−${Math.round(assaultDmg(k.tier) * k.K)} PV).</span> <span>Un assaut sur six est critique, annoncé en doré : même paré, il te blesse (−${Math.round(assaultDmg(k.tier) * k.K * ASS_CRIT.parried)} PV).</span>`;
const holdTxt = (cost, hp, h) => `<span>Chaque erreur coûte ${cost} PV : avec tes ${hp} PV, tu tiens ${h > 1 ? `environ ${h} erreurs` : h === 1 ? 'une seule erreur' : 'à peine une erreur'}.</span>`;
// Description d'une mécanique à l'échelle du combat
const mechDesc = (M, K) => scaleDesc(M.noTranslit && trOnly(me()) && M.descTr || M.desc, K);
const NOFIGHT = new Set(['bossGold', 'dungeonGoldK', 'dungeonStone', 'extraLoot', 'mailK', 'restK', 'sellK', 'shardK', 'questRes', 'recruitHp', 'recruitStats', 'resDouble', 'slot', 'title', 'weaponDrop', 'xpDlg', 'xpReview', 'xpWrite', 'voidwalker', 'portal', 'grammarK']);
// Rappel des atouts du joueur avant un combat : pouvoir de classe et talents de combat
function atoutsHTML(c) {
  const ab = abilityOf(c), tl = talentsOf(c).filter(t => !t.fx?.oc && Object.keys(t.fx || {}).some(k => !NOFIGHT.has(k) && !k.startsWith('bg'))), br = talentBranch(c);
  const li = (n, d) => `<li><b>${esc(n)}</b> : ${esc(d)}</li>`;
  const ad = activeDish(c), dd = ad && dishById(ad.id);
  return `<details class="atouts small"><summary>🎒 Tes atouts (${1 + tl.length + (br?.bonus ? 1 : 0) + (dd ? 1 : 0)})</summary><ul>${li(ab.name, ab.desc)}${br?.bonus ? li(br.name, br.bonus.desc) : ''}${dd ? li(`🍲 ${dd.name}${ad.fin ? ', mitonné' : ''}`, dishEff(dd, ad.fin)) : ''}${tl.map(t => li(t.name, t.desc)).join('')}</ul></details>`;
}
// Avant un combat : les chiffres utiles d'un coup d'œil ; le détail des coups se déplie
const fightFacts = (c, hp, cost, errs, H, noPot) => `<div class="ffacts"><span>${icon('heart', { frame: false, size: 18, color: '#ff6a5a' })}<b>${hp}${H && !H.full && hp < H.max ? `<small>/${H.max}</small>` : ''}</b><i>PV</i></span><span>${icon('e_boom', { frame: false, size: 18, color: '#ffb35a' })}<b>−${cost}</b><i>par erreur</i></span><span>${icon('e_shield', { frame: false, size: 18, color: '#9fd0ff' })}<b>≈ ${errs}</b><i>erreur${errs > 1 ? 's' : ''} max</i></span>${noPot ? '' : `<span>${icon('potion', { frame: false, size: 18, color: '#e0584a' })}<b>${c.bag.potion || 0}</b><i>potions</i></span>`}</div>`;
const howHits = (hold, ass, first = '') => `<details class="atouts small"><summary>⚔️ Comment il frappe</summary>${first}<p>${hold}</p><p>${ass}</p></details>`;
const holdErrors = (c, K, hp = maxHP(c)) => Math.max(1, Math.floor(hp / Math.round(ERR_DMG * K)));
// Les ennemis s'adaptent aux talents : chaque point de talent gagné (dépensé ou non) et le choix d'une
// spécialisation rendent leurs coups plus forts, et les boss et élites demandent quelques bonnes réponses de plus.
// v0.45 : seuls les talents de combat comptent (un talent de butin ou d'XP ne rend pas les ennemis plus forts)
const hardK = (c = me()) => c ? 1 + .05 * combatTalentPts(c) + (talentBranch(c) ? .06 : 0) : 1;
const hardN = (c = me()) => c ? Math.floor(combatTalentPts(c) / 2) : 0;
// Courbe réglée par simulation (v0.44) : +10 % par niveau, +3 % de plus par niveau au-delà du 12
// v0.46 : ×0,88 pour compenser la baisse du critique (même difficulté qu'avant, simulation à l'appui)
const dmgK = (lvl, tier) => (1 + .1 * Math.max(0, (lvl || 1) - 1) + .03 * Math.max(0, (lvl || 1) - 12)) * (tier || 1) * hardK() * .88;
const ELITE_TIER = 1.15;
const heroicOn = (c, u) => !isA1(u) && !u.raid && !u.ng && herOpen(c, 'hero') && c.her?.hero === dungeonOf(c, u);
const NGK = window.__ngk = { act2: .3, step: .025, raid: .35, bwl: .5, aq40: 2, duel: 3.4 };   // Nouvelle Partie+ : coups plus forts (réglé au simulateur avec de vrais héros, mage et guerrier)
const bossTier = (c, u, b) => { if (!u.noHero && heroicOn(c, u)) return b === D.dungeons[dungeonOf(c, u)].bosses.slice(-1)[0] ? 1.6 : 1.4; if (u.raid) { const L = D.dungeons[u.raid.id].bosses; return (b === L[L.length - 1] ? u.raid.last : u.raid.tier) + (me()?.ng ? NGK[u.raid.id] || NGK.raid : 0); } const bs = D.dungeons[dungeonOf(c, u)].bosses; return (b === bs[bs.length - 1] ? 1.3 : 1.15) + (u.sea ? NGK.act2 + NGK.step * 11 : act2(u) ? NGK.act2 + NGK.step * (+u.id.slice(3) - 1) : u.ng ? .15 : 0); };   // donjons héroïques de la Nouvelle Partie+ : coups plus forts
const scaleDesc = (t, K) => K === 1 ? t : t.replace(/(\d+)((?:, \d+)*(?:,? puis \d+)?(?:…)?\s*(?:PV|points de vie))/g, (m, ...a) => { const k = t.slice(a[a.length - 2] + m.length).match(/^ (par seconde|toutes les 2 secondes|រាល់វិនាទី|រៀងរាល់ ២ វិនាទី)/) ? Math.sqrt(K) : K; return m.replace(/\d+/g, d => Math.round(+d * k)); });
// PV d'un boss de donjon à l'autre : on garde ceux de la fin du combat précédent, plus ce que l'Esprit fait récupérer.
// Après l'élite, après le dernier boss, après une mort ou une heure de repos : tous les points de vie.
const BETWEEN = { base: .15, spi: .01 };
const betweenPct = c => Math.min(1, BETWEEN.base + BETWEEN.spi * (stats(c).spi || 0) + talentFx(c).between);
// drapeaux d'un passage dans un donjon (« une fois par donjon ») : effacés avec les points de vie portés
function dflags(c, did) { if (!c.dflags || c.dflags.did !== did) c.dflags = { did }; return c.dflags; }
function bossStartHP(c, did) {
  const max = maxHP(c), d = c.dhp;
  if (!d || d.did !== did || (Date.now() - d.t > 36e5 && !talentFx(c).portal)) { if (c.dflags?.did === did && d && Date.now() - d.t > 36e5) delete c.dflags; return { hp: max, max, gain: 0, full: true }; }
  const gain = Math.min(max - d.hp, Math.round(max * betweenPct(c)));
  const hp = Math.min(max, d.hp + Math.max(0, gain)); return { hp, max, gain: Math.max(0, gain), full: hp === max && gain <= 0 };   // PV max en baisse (changement d'équipement) : jamais de gain négatif
}
// Questions des unités d'A2 déjà faites (mécanique « exam »)
const hasMech = (b, id) => b.mechanic?.id === id || !!b.mechanic?.list?.some(m => m.id === id);
const oldA2 = u => unseenFirst(me(), shuffle(spoken((u.ng ? D.base.units : D.units).filter(x => !isA1(x) && x.id < u.id).flatMap(x => x.quests.flatMap(q => (q.exam || []).map((it, i) => ({ ...it, key: `${x.id}.${q.id}.x${i}`, code: x.code })))).filter(it => ['c', 'g', 'l', 'dlg'].includes(it.t))))).flat();
function startBoss(u, b) {
  goPart(partOfUnit(u));
  const c = me(), t = dungTheme(dungeonOf(c, u)) || {}, did = dungeonOf(c, u), H = bossStartHP(c, did);
  themeOn(dungTheme(did), did);
  const rv = gramForPool(c, u, b.pool), pb = b.mechanic?.noPotion || herPacts(c, did).includes('dry') ? [] : potBtn(c);
  const tier = bossTier(c, u, b), PC = herPacts(c, did), PK = PC.includes('skin') ? 1.2 : 1, K = dmgK(u.levels[1], tier) * PK, ally = did === 'aq40' && c.ng ? allyOf(c) : null, noPot = b.mechanic?.noPotion || PC.includes('dry'), tough = PC.includes('tough') ? 2 : 0;
  modal(`${headArt(sceneArt = gateArt(t, did) + fxCanvas(did, t), esc(b.name), `<b>Épreuve :</b> ${esc(b.skill)}`, `<span class="mico">${icon(bossIcon(did, b), { size: 52, color: t.c || '#e05b4b', bg: t.bg || '#3a1410' })}</span>`)}<p>${esc(b.story)}</p>${fightFacts(c, H.hp, Math.round(ERR_DMG * K), holdErrors(c, K, H.hp), H, noPot)}${PC.length ? `<div class="mech"><b>${PC.length > 1 ? 'Tes contrats' : 'Ton contrat'}</b> : <span data-ui>${PC.map(x => esc(D.heritage.pacts.find(y => y.id === x).eff)).join(', ')}.</span></div>` : ''}
    ${b.mechanic ? `<div class="mech"><b>${esc(b.mechanic.name)}</b> : <span>${esc(mechDesc(b.mechanic, K))}</span></div>` : ''}${ally ? `<div class="mech allybox">${rFace(c.ng.rival, 40)}<span><b>${esc(ally.name)}</b> : trois fois dans le combat, appelle ${esc(c.ng.rival.name)}. ${esc(ally.desc)}</span></div>` : ''}${howHits(holdTxt(Math.round(ERR_DMG * K), H.hp, holdErrors(c, K, H.hp)), assaultTxt(3, { tier, K }), `<p data-ui>❤️ Tu entres avec <b>${H.hp} / ${H.max} PV</b>${H.full ? '' : ` (+${H.gain} récupérés grâce à l'Esprit)`}</p>`)}${atoutsHTML(c)}`, [{ t: 'Fuir', c: 'ghost' }, { t: 'Engager le combat' }, ...pb, ...revBtn(rv)]).then(async r => {
    if (rv.length && r === 2 + pb.length) { await openGrimoire(c, { ids: rv.map(g => g.id), title: 'Avant le combat' }); return startBoss(u, b); }
    if (r === 2) { buyPotion(c); return startBoss(u, b); }
    if (r !== 1) return;
    const read = herHas(c, 'read') ? await readFoe(c, { name: b.name }) : false; if (read) readDone(c, did);   // Érudit : lire l'ennemi
    // Traversée sans mourir : elle commence au premier boss et se perd à la première mort
    if (!flawOpen(c, u, did)) delete c.drun; else if (b === D.dungeons[did].bosses[0] || c.drun?.did !== did) c.drun = { did, beat: [], died: 0 };
    runSession({ title: b.name, here: u.raid ? null : u, mode: 'combat', a2: moded(u), lvl: u.levels[1], tier: bossTier(c, u, b), read, boss: { name: b.name, mechanic: b.mechanic, icon: bossIcon(did, b) }, hp0: H.hp, did, onDeath: () => { delete c.dhp; delete c.dflags; if (c.drun?.did === did) c.drun.died = 1; }, sortT: b === D.dungeons[did].bosses[D.dungeons[did].bosses.length - 1] ? 0 : 35, old: hasMech(b, 'exam') ? oldA2(u) : null, ...(ally ? { ally } : {}), ...(heroicOn(c, u) ? drawRaid({ id: u.id, raid: { units: D.units.filter(x => !isA1(x) && unitDone(c, x)).map(x => x.id), new: [] } }, { pool: [{ 'Lexique': 'mots', 'Compréhension orale': 'oral' }[b._fr?.skill || b.skill] || 'tout'] }, b.n + 3 + hardN(c) + tough) : u.raid ? drawRaid(u, b, b.n + hardN(c) + tough) : drawFight(u, b.pool, b.n + (b.mechanic?.extra || 0) + hardN(c) + tough, b.prefer)), onEnd: res => finishBoss(u, b, res) });
  });
}
/* ============ La Revanche (Salle des trophées, niveau 4) : js/bastion.js choisit le boss, son pouvoir emprunté et la contrainte ============ */
const revUnit = (c, did) => allUnits().find(u => dungeonOf(c, u) === did) || (D.raidUnits || []).find(u => u.raid.id === did && u.quests[1]?.exam?.length);
const REV = window.__rev = { k: 1.6, n: 4 };   // réglé au simulateur : coups plus forts et vie plus longue que dans le donjon
function startRevenge() {
  const c = me(), r = revOf(c); if (!r) return; const u = revUnit(c, r.did), d = D.dungeons[r.did], b = d.bosses.find(x => x.id === r.bid), pb0 = D.dungeons[r.pow[0]].bosses.find(x => x.id === r.pow[1]), T = TWIST[r.tw];
  goPart(partOfUnit(u)); const t = dungTheme(r.did) || {}; themeOn(t, r.did);
  const max = maxHP(c), hp = r.tw === 'half' ? Math.round(max * .6) : max, PO = powOf(r), mech = { ...pb0.mechanic, ...(PO[3] ? { desc: PO[3] } : {}), noPotion: r.tw === 'dry' || pb0.mechanic.noPotion }, tier = bossTier(c, { ...u, noHero: true }, b) * REV.k * (r.tw === 'fury' ? 1.25 : 1), lvl = Math.max(u.levels[1], levelOf(c.xp).level - 2), K = dmgK(lvl, tier), pb = mech.noPotion ? [] : potBtn(c), ic = bossIcon(r.did, b), L = D.b4.rev.line, n = (b.n || 10) + REV.n + hardN(c) + (r.tw === 'giant' ? 4 : 0);
  if (r.done) return modal(`<h2>${esc(b.name)}</h2><p>Sa revanche est réglée pour cette semaine. Un autre boss reviendra lundi.</p>`, [{ t: 'Compris' }]);
  setTimeout(() => speak(L.km, { voice: 'm' }), 400);
  modal(`${headArt(sceneArt = gateArt(t, r.did) + fxCanvas(r.did, t), esc(b.name), 'La Revanche', `<span class="mico">${icon(ic, { size: 52, color: '#ffcf5a', bg: t.bg || '#3a1410' })}</span>`)}<p class="hagsay"><span class="km">${L.km}</span><small>${esc(L.fr)}</small></p>
    <div class="mech"><b>Première règle : le pouvoir ${esc(PO[2] || 'd\'un autre')}</b> : <span>${esc(mech.name)}. ${esc(mechDesc(mech, K))}</span></div><div class="mech"><b>Deuxième règle : ${esc(T[0])}</b> : <span>${esc(T[1])}</span></div>
    ${fightFacts(c, hp, Math.round(ERR_DMG * K), holdErrors(c, K, hp), null, mech.noPotion)}<p class="small muted">À gagner : un trophée en or, 5 insignes, un jeton et deux objets.${r.n ? ` Essais : ${r.n}.` : ''}</p>${atoutsHTML(c)}`, [{ t: 'Fuir', c: 'ghost' }, { t: 'Relever le défi' }, ...pb]).then(x => {
    if (x === 2) { buyPotion(c); return startRevenge(); } if (x !== 1) return; r.n++; saveLocal();
    const ears = r.tw === 'ears', src = ears || u.raid ? drawRaid({ id: u.id, raid: { units: u.raid ? u.raid.units : [u.id], new: u.raid ? u.raid.new : [] } }, { pool: [ears ? 'oral' : 'tout'] }, n) : drawFight(u, b.pool, n, b.prefer), back = () => { tab = 'bastion'; bpane = 'bld'; buildingView('trophies'); };
    runSession({ title: 'La Revanche', mode: 'combat', a2: moded(u), lvl, tier, boss: { name: b.name, mechanic: mech, icon: ic }, hp0: hp, did: r.did, onDeath: () => { delete c.dhp; delete c.dflags; }, sortT: 0, old: null, ...src, onQuit: back, onEnd: async res => {
      const key = `${r.did}.${b.id}`; r.done = 1; c.gold = c.gold || {}; c.gold[key] = (c.gold[key] || 0) + 1; c.insignia += 5; delete c.dhp; mission(c, 'kill'); const tk = giveTokens(c, 1), drops = [...new Set([rollBossLoot(b), rollBossLoot(b)])]; saveLocal();
      await results({ title: `${b.name} : revanche gagnée`, stars: res.stars, xp: Math.round(rewardXP(u, 'boss', c) * .6), copper: 600, loot: drops, msg: `<div class="flawless gtwin">🏆 <b>Trophée en or</b> pour ta salle.${Object.keys(c.gold).length === 5 ? ' Cinq trophées en or : tu gagnes le titre <b>le Revanchard</b>.' : ''}</div>` + tokMsg(tk, {}, 5), tk }); back();
    } });
  });
}
/* ============ Le Gantelet : tous les boss d'un donjon dans un seul combat ============ */
// Dernier défi de chaque donjon, ouvert par la traversée sans mourir. À la clé : la relique du donjon (data/wow/relics.json).
const SOUL = window.__soul = { heal: .4, shield: 2 };
const RUSH = window.__rush = { n: 6, last: 9, breath: [.25, .1], k: .85, fin: .5 };   // breath : soin mérité (aucune erreur, une seule) ; k : coups plus forts que dans le donjon normal
// Les âmes (data/wow/souls.json) : chaque boss vaincu laisse la sienne. À la moitié de la vie du dernier boss, le combat s'arrête et on en appelle une, une seule fois.
const soulFam = (did, bid) => { const f = D.souls?.by?.[did]?.[bid]; return f ? { id: f, ...D.souls.fam[f] } : null; };
// état propre à la capacité d'un boss : remis à zéro à chaque nouveau boss
const MECH0 = () => ({ errs: 0, chain: 0, stacks: 0, shrink: 0, flag: '', heat: 0, dogs: null, packAt: null, zombies: 0, bubble: 0, bubbled: false, joined: false, rezzed: false, adds: 0, addsN: 0, pyl: null, cry: 0, awake: 0,
  cleave: 0, stolen: 0, taunt: false, charge: 0, streak: 0, wound: false, small: null, iced: null, para: false, paraQ: null, ed: null, phase: null, gazeOff: false, fbGone: false, noHit: false });
const relicOf = did => D.relics?.[did] || null;
const relicGot = (c, did) => !!c.relics?.[did];
// La traversée sans mourir a-t-elle encore quelque chose à donner ? En donjon, une seule fois ; en raid, à chaque fois
const flawOpen = (c, u, did) => !!u.raid || !relicOf(did) || !c.flawless?.[did];
const bossIcon = (did, b) => b.icon || relicOf(did)?.bosses?.[b.id] || 'boss';   // un dessin par boss : data/wow/relics.json pour les donjons, champ icon pour les raids
const bossNd = (did, b, color) => icon(bossIcon(did, b), { frame: false, size: 26, color });
const FXTXT = { hp: v => `+${pc1(v)} % de points de vie`, crit: v => `+${pc1(v)} % de coups critiques`, dodge: v => `+${pc1(v)} % d'esquive`, dmgIn: v => `−${pc1(v)} % de dégâts subis`, regen: v => `+${pc1(v)} % de points de vie rendus par bonne réponse`, xp: v => `+${pc1(v)} % d'XP`, between: v => `+${pc1(v)} % de points de vie récupérés entre deux boss`, potion: v => `+${pc1(v)} % de soins des potions` };
const pc1 = v => (v * 100).toLocaleString('fr-FR', { maximumFractionDigits: 1 });
const relicFxTxt = r => Object.entries(r.fx).map(([k, v]) => FXTXT[k](v)).join(' · ');
// Transition : le boss vaincu se brise, le suivant surgit. Trois mises en scène (fendu, aspiré, dernier boss).
function gauntletFx({ prev, next, n, total, heal, errs, did, desc, souls = [] }) {
  const t = dungTheme(did) || {}, last = n === total - 1, v = last ? 'vf' : n === 0 ? 'v0' : n % 2 ? 'v1' : 'v2', col = last ? '#ffcf5a' : t.c || '#e05b4b';
  return new Promise(res => {
    const o = document.createElement('div'); o.className = `gaunt ${v}`; o.style.cssText = `--sc:${col};--gb:${t.bg || '#1a0d0a'}`;
    const em = (b, s, c2) => icon(b.icon || 'boss', { frame: false, size: s, color: c2 });
    o.innerHTML = `<div class="gbg">${gateArt(t, did)}${fxCanvas(did, t)}</div><div class="gvig"></div>
      ${prev ? `<div class="gtko"><div class="ghalf a">${em(prev, 132, '#d8c7a8')}</div><div class="ghalf b">${em(prev, 132, '#d8c7a8')}</div><i class="gslash"></i><div class="gkn"><s>${esc(prev.name)}</s><b>Vaincu</b></div></div>` : ''}
      <div class="gfx"><i class="gflash"></i><i class="gring"></i><i class="gring r2"></i><div class="grays"></div></div><div class="gin"><div class="gem">${em(next, 150, col)}</div>
        <div class="gtst">${last ? 'Dernier boss' : `Boss ${n + 1} sur ${total}`}</div><h2>${esc(next.name)}</h2>
        <div class="gpips">${Array.from({ length: total }, (_, i) => souls[i] && i < n ? `<em class="${i === n - 1 ? 'new' : ''}" style="--fc:${souls[i].color}">${icon(souls[i].icon, { frame: false, size: 20, color: souls[i].color })}</em>` : `<i class="${i < n ? 'ko' : i === n ? 'on' : ''}"></i>`).join('')}</div>
        ${next.mechanic ? `<p class="gmec"><b>${esc(next.mechanic.name)}</b><span>${esc(desc)}</span></p>` : ''}${last && prev ? `<p class="gmec gcall">À la moitié de sa vie, tu appelleras une de ces âmes.</p>` : ''}${errs == null ? '' : errs > 1 ? `<p class="gheal no">${errs} erreurs : pas de soin cette fois</p>` : `<p class="gheal">${errs ? 'Une seule erreur' : 'Aucune erreur'} : ${heal > 0 ? `+${heal} PV` : 'tes points de vie sont déjà pleins'}</p>`}
        <button class="btn gnext" data-gnext>${n ? 'Enchaîner' : 'Entrer'}</button></div>`;
    document.body.append(o); runFx(); if (prev) { sfx('crit'); setTimeout(() => sfx('gong'), 1050); } else sfx('gong'); navigator.vibrate?.(prev ? [70, 500, 120] : 90);
    let done = false; $('[data-gnext]', o).onclick = () => { if (done) return; done = true; sfx(last ? 'epic' : 'tap'); o.classList.add('out'); setTimeout(() => { o.remove(); res(); }, 320); };
  });
}
// Le choix de l'âme : le combat et son chrono sont arrêtés. Un toucher suffit ; les autres âmes s'en vont.
function soulChoice({ did, boss, souls }) {
  const t = dungTheme(did) || {}, A = D.souls.ask, two = !(me().opts.kmAll && a2Mode(me()) === 'hard');   // interface tout en khmer : pas deux fois le même mot
  return new Promise(res => {
    const o = document.createElement('div'); o.className = 'gaunt vs'; o.style.cssText = `--sc:#ffcf5a;--gb:${t.bg || '#1a0d0a'}`;
    o.innerHTML = `<div class="gbg">${gateArt(t, did)}</div><div class="gvig"></div><div class="gfx"><i class="gflash"></i><i class="gring"></i></div><div class="gin">
      <div class="shalf"><span>${icon(boss.icon || 'boss', { frame: false, size: 34, color: '#ffcf5a' })}</span><div><b>${esc(boss.name)}</b><div class="bar boss"><i style="width:50%"></i></div></div></div>
      <h2>${esc(A.fr)}</h2>${two ? `<p class="sask">${kmHTML(A.km)}</p>` : ''}
      <div class="souls">${souls.map((x, i) => `<button class="soul" data-soul="${x.id}" style="--fc:${x.color};--i:${i}"><span class="sico">${icon(x.icon, { frame: false, size: 38, color: x.color })}</span><span class="stx"><b>${esc(x.name)}${two ? ` ${kmHTML(x.km)}` : ''}</b><span>${esc(x.desc)}</span><small>${icon(x.bi || 'boss', { frame: false, size: 14, color: '#b9a58a' })} Âme ${/^[AEIOUYÉÈÊÂ]/i.test(x.from) ? 'd\'' : 'de '}${esc(x.from)}</small></span></button>`).join('')}</div></div>`;
    document.body.append(o); sfx('gong'); navigator.vibrate?.([60, 60, 60]); const t0 = Date.now(); let done = false;
    $$('[data-soul]', o).forEach(b => b.onclick = () => {
      if (done || Date.now() - t0 < 450) return; done = true;   // le toucher de la question d'avant ne choisit pas à ta place
      const f = souls.find(x => x.id === b.dataset.soul); sfx('spell'); if (f.km) speak(f.km); navigator.vibrate?.(90);
      $$('[data-soul]', o).forEach(x => x.classList.add(x === b ? 'pick' : 'gone')); setTimeout(() => o.classList.add('out'), 1050); setTimeout(() => { o.remove(); res(f); }, 1350);
    });
  });
}
function startGauntlet(u) {
  goPart(partOfUnit(u));
  const c = me(), did = dungeonOf(c, u), d = D.dungeons[did], t = dungTheme(did) || {}, r = relicOf(did), got = relicGot(c, did), L = d.bosses.length;
  themeOn(t, did); const pb = potBtn(c), hp = maxHP(c), tier = b => bossTier(c, { ...u, noHero: true }, b) + RUSH.k + (b === d.bosses[L - 1] ? RUSH.fin : 0), K = dmgK(u.levels[1], tier(d.bosses[L - 1]));
  modal(`${headArt(sceneArt = gateArt(t, did) + fxCanvas(did, t), 'Le Gantelet', esc(d.name), `<span class="mico">${icon('g_battle_axe', { size: 52, color: '#ffcf5a', bg: t.bg || '#3a1410' })}</span>`)}
    <div class="gline">${d.bosses.map(b => `<span>${icon(bossIcon(did, b), { frame: false, size: 34, color: t.c || '#e05b4b' })}<small>${esc(b.name)}</small></span>`).join('')}</div>
    <p data-ui>Les ${L} boss du donjon, l'un après l'autre, dans <b>un seul combat</b>. Quand l'un tombe, le suivant arrive avec sa propre capacité.</p>
    <ul class="small gul"><li>Tu pars avec tous tes points de vie (${hp}).</li><li>Le soin se mérite : un boss battu sans erreur te rend ${pc1(RUSH.breath[0])} % de tes points de vie, avec une seule erreur ${pc1(RUSH.breath[1])} %, au-delà rien.</li><li>Chaque boss vaincu te laisse son âme. Au milieu du dernier combat, tu en appelles une, une seule.</li><li>Si tu meurs, tu repars du premier.</li>${herPacts(c, did).length ? '<li><b>Ton contrat ne vaut rien ici</b> : il sera perdu, et ce donjon repartira de zéro.</li>' : ''}</ul>
    ${r ? (got ? `<div class="relbox got">${relicMini(r)}</div>` : `<div class="relbox">${icon(r.icon, { frame: false, size: 40, color: '#0c0805' })}<span><b>Relique inconnue</b><small>Une seule par donjon. Elle donne un petit bonus permanent.</small></span></div>`) : ''}${atoutsHTML(c)}`, [{ t: 'Fuir', c: 'ghost' }, { t: 'Lancer le Gantelet' }, ...pb]).then(async x => {
    if (x === 2) { buyPotion(c); return startGauntlet(u); }
    if (x !== 1) return;
    const taken = new Set(), rush = d.bosses.map((b, i) => ({ boss: { id: b.id, name: b.name, mechanic: b.mechanic, icon: bossIcon(did, b) }, tier: tier(b), old: hasMech(b, 'exam') ? oldA2(u) : null, sortT: i === L - 1 ? 0 : 35, soul: i < L - 1 ? soulFam(did, b.id) : null, ...drawFight(u, b.pool, (i === L - 1 ? RUSH.last + hardN(c) : RUSH.n) + (b.mechanic?.extra ? 1 : 0), b.prefer, taken) }));
    await gauntletFx({ next: rush[0].boss, n: 0, total: L, heal: 0, did, desc: b0desc(rush[0], u) });
    const { boss, ...one } = rush[0];
    runSession({ title: 'Le Gantelet', mode: 'combat', a2: moded(u), lvl: u.levels[1], hp0: hp, did, rush, breath: RUSH.breath, ...one, boss, onDeath: () => { delete c.dflags; }, onQuit: () => dungeonView(u), onEnd: res => finishGauntlet(u, res) });
  });
}
const b0desc = (B, u) => B.boss.mechanic ? mechDesc(B.boss.mechanic, dmgK(u.levels[1], B.tier)) : '';
const relicMini = r => `${icon(r.icon, { frame: false, size: 40, color: '#ffcf5a' })}<span><b class="km">${esc(r.km)}</b>${a2Mode(me()) === 'hard' ? '' : `<small>${esc(r.name)}</small>`}<small class="relfx">${relicFxTxt(r)}</small></span>`;
const relicBody = r => `<div class="relhead">${icon(r.icon, { frame: false, size: 96, color: '#ffcf5a' })}</div><h2 class="center km">${esc(r.km)}</h2>${a2Mode(me()) === 'hard' ? '' : `<p class="center muted relfr">${esc(r.name)}</p>`}
  <div class="relline"><button class="say" data-rsay="${esc(r.line)}" aria-label="Écouter">🔊</button><span><span class="km">${esc(r.line)}</span>${a2Mode(me()) === 'hard' ? '' : `<small class="muted">${esc(r.fr)}</small>`}</span></div><p class="center relbon">${relicFxTxt(r)}, pour toujours</p>`;
document.addEventListener('click', e => { const b = e.target.closest?.('[data-rsay]'); if (b) speak(b.dataset.rsay); });
const relicView = r => modal(relicBody(r), [{ t: 'Fermer' }]);
// La relique sort de l'ombre : plein écran, puis sa phrase
function relicReveal(r) {
  return new Promise(res => {
    const o = document.createElement('div'); o.className = 'specfx relfx1'; o.style.setProperty('--sc', '#ffcf5a');
    o.innerHTML = `<div class="sfring"></div><div class="sfring r2"></div><div class="sfrays"></div><div class="sfcore"><p class="gtst">Relique du donjon</p>${relicBody(r)}<button class="btn" data-relok>Prendre la relique</button></div>`;
    document.body.append(o); sfx('epic'); navigator.vibrate?.([60, 40, 160]); setTimeout(() => o.isConnected && speak(r.line), 900);
    $('[data-relok]', o).onclick = () => { stopSeq(); o.classList.add('out'); setTimeout(() => { o.remove(); res(); }, 300); };
  });
}
async function finishGauntlet(u, res) {
  const c = me(), did = dungeonOf(c, u), d = D.dungeons[did], r = relicOf(did), lastB = d.bosses[d.bosses.length - 1], first = !relicGot(c, did);
  delete c.dflags; c.relics = c.relics || {}; c.relics[did] = (c.relics[did] || 0) + 1; mission(c, 'kill');
  const drops = [rollBossLoot(lastB)]; if (first) { const o2 = lastB.loot.filter(x => !drops.includes(x) && !(c.inv || []).includes(x) && !Object.values(c.eq || {}).includes(x)); if (o2.length) drops.push(o2[Math.floor(Math.random() * o2.length)]); }
  const tk = first ? giveTokens(c, 2) : replayTok(c), ins = first ? 2 : 0; c.insignia += ins; const mats = giveMats(c, first ? { iron: 3 } : {});
  const comp = profLootText(profLootAll(c, u, d.bosses.length)), nr = Object.keys(c.relics).length; saveLocal();
  if (first && r) { listening(false); await relicReveal(r); }
  const msg = first ? `<div class="flawless gtwin">🔥 <b>${esc(d.name)} : conquis à 100 %.</b> Quêtes, élite, boss, traversée sans mourir et Gantelet : il n'y a plus rien à prouver ici.${nr === 5 ? '<br>🏅 Cinq reliques : tu gagnes le titre <b>Gardien des reliques</b>.' : ''}</div>` : '';
  if (await results({ title: 'Gantelet réussi !', stars: res.stars, xp: Math.round(rewardXP(u, 'boss', c) * (first ? 2 : .3)), copper: first ? 700 : 150, loot: [...new Set(drops)], msg: msg + tokMsg(tk, mats, ins) + comp, tk }) === 'bg') return toBG();
  dungeonView(u);
}
window.__azkGauntlet = uid => startGauntlet(D.unitById[uid]);
// partie d'où l'on révise (erreurs, Stèle) : le mode choisi s'applique en partie A2 et en Nouvelle Partie+
const revPart = c => (c.ng || c.mapPart === 'a2' && c.a2?.mode ? 'a2' : 'a1');
// Toutes les questions ratées, avec leur clé
function errItems(c) {
  const all = [];
  [...allUnits(), ...(D.raidUnits || [])].forEach(u => u.quests.forEach(q => { q.items.forEach((it, i) => { const k = `${u.id}.${q.id}.${i}`; if (c.errors[k]) all.push({ ...it, key: k }); }); (q.exam || []).forEach((it, i) => { const k = `${u.id}.${q.id}.x${i}`; if (c.errors[k]) all.push({ ...it, key: k }); }); const ri = raceItem(c, u, q); if (ri && c.errors[ri.key]) all.push(ri); gramOfQuest(u, q).forEach(g => { if (g.check && c.errors[gramKey(g)]) all.push({ ...g.check, key: gramKey(g) }); }); }));
  if (c.ng) D.units.filter(act2).forEach(u => all.push(...baseExam(u).filter(it => c.errors[it.key])));   // acte 2 : questions de la première partie revues en donjon
  return all;
}
// D'anciennes questions réussies, quand les erreurs ne suffisent pas à remplir la mine
function oldItems(c) {
  const all = []; [...allUnits(), ...(D.raidUnits || [])].forEach(u => u.quests.forEach(q => { if (c.stars[`${u.id}.${q.id}`]) q.items.forEach((it, i) => { if (['c', 'g', 'l', 'dlg', 'o', 'e'].includes(it.t)) all.push({ ...it, key: `${u.id}.${q.id}.${i}` }); }); }));
  return shuffle(all).slice(0, 80);
}
function review(only) {   // only : unité demandée par la mission du docteur, ses erreurs passent en premier
  const c = me(); goPart(revPart(c));   // en Hardcore, la révision parle khmer elle aussi
  memSync(c); const all = errItems(c);
  // la Mine aux erreurs (js/mine.js) ; au tout début, faute de matière, une simple série de questions
  if (D.mine && c.mem && Object.keys(c.mem).length >= 12) return mineView(only);
  if (!all.length) { toast('Rien à réviser pour le moment.'); return; }
  runSession({ title: 'Révision', mode: 'review', items: (only ? [...shuffle(all.filter(x => x.key.startsWith(only + '.'))), ...shuffle(all.filter(x => !x.key.startsWith(only + '.')))] : shuffle(all)).slice(0, 12), onEnd: res => finishReview(res) });
}

/* ============ Session : quête ou combat ============ */
function runSession(cfg) {
  setA2Run(cfg.a2 === true);
  setScene(cfg.mode !== 'combat' ? 'lesson' : cfg.boss?.elite ? 'elite' : 'boss'); if (cfg.mode === 'combat' && !cfg.boss?.elite) setTimeout(() => sfx('gong'), 400);
  const c = me(), k = { ...clsOf(c), ability: abilityOf(c) }, combat = cfg.mode === 'combat';
  // capacité signature du boss (voir data/wow/dungeons.json) : chaque boss a ses propres règles
  let M0 = combat ? cfg.boss.mechanic || null : null, bn = cfg.boss?.name || '';   // « let » : dans le Gantelet, un boss en remplace un autre
  // « phases » : le boss change de mécanique selon sa vie (from) ou toutes les M0.every questions
  let M = M0?.id === 'phases' ? M0.list[0] : M0, MID = M?.id;
  let mid = MID;   // Silence (Prêtre), Comète de givre (Mage) : la mécanique se tait quelques questions
  const trNow = () => { const veil = M?.noTranslit && trOnly(c), on = c.opts.translit && (!M?.noTranslit || veil) && a2Mode(c) !== 'hard'; trSoftOn(c); if (veil) document.body.classList.add('trsoft'); return on; };
  let trOn = trNow();   // Hardcore : translittération verrouillée
  // coup de signature d'un élite : annoncé par une barre dorée, contrable (riposte)
  // questions 2 et 5 (indices 1 et 4) : jamais sur une question d'assaut (3e, 6e…), sinon les deux annonces se mélangent
  const S = combat ? cfg.sig || null : null, sid = S?.id, sigAt = S ? [1, 4] : [];
  // puissance des coups : grandit avec le niveau du contenu (élite < boss < dernier boss du donjon)
  const PA = combat && cfg.did && !cfg.rush ? herPacts(c, cfg.did) : [], paK = PA.includes('skin') ? 1.2 : 1;   // contrats de l'Aventurier
  let K = combat ? dmgK(cfg.lvl, cfg.tier) * paK : 1; const sc = n => Math.round(n * K);
  const asK = PA.includes('wrath') ? 1.4 : 1, assEv = cfg.tier > 1 ? 3 : 4, atk0 = () => (M?.every || M?.bomb?.every || 1) % assEv === 0 ? 1 : 0, charges0 = () => (k.ability.charges || 0) + (k.ability.charges ? TL.extraCharge : 0), assNow = () => combat && cfg.lvl && !R.skipAssault && !R.prahok && !(R.noAss > 0) && (R.atk || 0) % assEv === assEv - 1;
  const here = cfg.here || (cfg.did && allUnits().find(u => dungeonOf(c, u) === cfg.did)) || null, prep = it => { it = heroize(cfg.mode === 'quest' ? it : localNpc(c, it, here), c.faction, c.sex); return trOn ? easyItem(it) : it; };
  // talents de classe : effets en combat (le reste, PV, critique, esquive, XP, passe par game.js)
  consumeDish(c);   // chaque séance (leçon, révision, combat, boss) use le plat d'une séance
  consumeCraft(c, cfg.did);   // et l'élixir ou l'huile du métier
  c._healed = 0; c._rev = [];   // un plat de Cuisine sert pour cette séance puis s'use ; erreurs soignées (Secourisme)
  const TL = talentFx(c), dungeonRun = cfg.hp0 != null, MA = combat ? mastery(c) : { v: 0 };
  // trousse de l'Artisan et trophées, le temps d'une traversée ; l'Herboriste les renforce avec le plat et l'huile quand l'ennemi a été bien lu
  const KIT = combat && cfg.did ? herKit(c, cfg.did) : [], addTL = (f, m = 1) => ['time', 'crit', 'healLow', 'dmgIn', 'okHeal', 'potion', 'critHeal', 'double', 'assaultIn', 'between', 'critVocab', 'critWrite', 'critListen'].forEach(x => { if (typeof f?.[x] === 'number') TL[x] = (TL[x] || 0) + f[x] * m; }), crit0 = TL.crit;
  let hpUp = 0; KIT.forEach(f => addTL(f)); if (combat && cfg.read && herHas(c, 'herbo')) [...KIT, activeDish(c) && dishFx(activeDish(c)), craftTmp(c)].forEach(f => { addTL(f, herV(c, 'herbo')); hpUp += Math.round(maxHP(c) * (f?.hp || 0) * herV(c, 'herbo')); });
  const KCRIT = TL.crit - crit0; if (combat && cfg.read) TL.readBtn = herV(c, 'read');
  if (MA.fx === 'dmgIn') TL.dmgIn += MA.v; if (MA.fx === 'grace') { TL.potion += MA.v; TL.grace = MA.v; }   // maitrise : second effet de la caractéristique principale
  // plat en cours ; « Surprise de tubercule » : un bonus tiré au sort à chaque combat, annoncé à l'écran
  const DISH = combat && activeDish(c) ? dishById(activeDish(c).id) : null, SUR = combat && TL.surprise ? shuffle([['time', 5, '+5 s à chaque chrono'], ['dmgIn', .1, '10 % de dégâts subis en moins'], ['double', .12, '12 % de chances que ton coup porte deux fois'], ['opener', 3, 'tes 3 premières bonnes réponses sont critiques'], ['elim', 3, '3 questions à choix allégées']])[0] : null;
  if (SUR) { TL[SUR[0]] = (TL[SUR[0]] || 0) + SUR[1]; window.__azkSur = SUR[0]; setTimeout(() => toast(`🍠 Surprise ! ${SUR[2][0].toUpperCase() + SUR[2].slice(1)}.`, 2800), 600); }
  const DF = cfg.rush ? {} : dungeonRun ? dflags(c, cfg.did) : {};
  const R = {
    // assaut décalé d'une question quand le boss a déjà une question spéciale toutes les 3 (fusion, carapace, bombe) : jamais les deux à la fois
    // peuples et nouvelles classes : don de race, familier du Chasseur, formes du Druide
    rx: 0, back: new Set(), alert: false, orcN: 0, gramN: 0, vocN: 0, aim: false, wrath: 0, form: null, bites: 0, shifts: 0,
    atk: atk0(), i0: 0, bossN: 0,   // i0 : première question du boss en cours
    prahok: combat && !!TL.prahok,   // Prahok de Tanaris : le premier assaut n'a pas lieu
    q: cfg.items.map(prep), i: 0, total: cfg.items.length, first: 0, missed: new Set(), requeued: new Set(), skipped: 0, combo: 0, bestCombo: 0,
    hp: (cfg.hp0 != null ? Math.max(1, Math.min(maxHP(c), cfg.hp0)) : maxHP(c)) + hpUp, hpMax: maxHP(c) + hpUp, bossHP: cfg.items.length, bossMax: cfg.items.length,
    seen: new Set(), skipAudio: 0, rage: combat ? TL.rage : 0, energy: combat ? TL.energy : 0, charges: charges0(), shield: combat && !!TL.shieldStart,
    tElim: combat ? TL.elim : 0, tHeal: combat && (TL.heal25 ? .25 : 0) + (TL.healLow || 0), tCheat: combat && !!TL.cheatDeath, tOpen: combat ? TL.opener : 0, tOk: 0,
    tIgn: combat && !!TL.ignoreErr && !(TL.ignoreErr === 'dungeon' && dungeonRun && DF.ign),
    tb: {}, mad: 0, madReady: false, judge: 0, invuln: 0, mute: 0, noAss: 0, guard: 0, demon: 0, adren: 0, poisonT: 0, swp: [], forceCrit: false, storm: false,
    fc: false, infuse: false, iceB: combat && TL.iceBarrier ? 1 : 0, crusUsed: false, streakSaved: false, lastErr: null, spirit: 0, wall: false, rgn: 0, revived: false, timer: null, api: null,
    errs: 0, chain: 0, stacks: 0, last: [], shrink: 0, flag: '', tm: [],
    ally: cfg.ally ? cfg.ally.n : 0, mems: 0, cast: false, countered: false, fx: {}, imp: false, venom: 0, bleedTo: 0, warcry: false, skipAssault: false, bonusCopper: 0, assN: 0, assCrit: false, critAt: -1
  }; window.__azkR = R; window.__azkTL = TL;   // test : état du combat en cours
  const race = raceGift(c), forms = combat && k.ability.id === 'forms';
  if (forms) R.form = formOf(R.q[0]);
  if (combat && c.burnt) { delete c.burnt; document.body.classList.add('smoky'); setTimeout(() => floatText('💨 Ta tête fume encore (plat calciné)'), 900); setTimeout(() => document.body.classList.remove('smoky'), 15000); }
  // effet d'un coup de signature encore actif : posé à la question `fx[n]`, il couvre les `len` questions suivantes
  const fxOn = (n, len) => R.fx[n] != null && R.i > R.fx[n] && R.i <= R.fx[n] + len;
  // armure (M.extra) : les questions supplémentaires sont déjà dans cfg.items, tirées en plus du lot
  const fctx = { translit: trOn || cfg.mode === 'script' || !!cfg.translit, learn: cfg.mode === 'script' || (cfg.mode === 'quest' && !cfg.redo), fac: v => fac(c, v) };
  const later = (f, ms) => R.tm.push(setTimeout(f, ms));
  const healK = () => mid === 'plague' ? M.heal : 1;
  const every = (f, ms) => R.tm.push(setInterval(f, ms));
  const stopAll = () => { clearTimeout(R.timer); R.tm.forEach(t => { clearTimeout(t); clearInterval(t); }); R.tm = []; };
  // dégâts subis pendant la question (poison, gaz, noyade…) : la mort peut tomber avant la réponse
  const bleed = (n, label) => { if (R.dead || R.q[R.i]?._lb) return; const was = R.hp; const r = hurt(n, true, label === 'sec'); if (label && label !== 'sec') floatText(label.replace(/ ?−\d+$/, r === 'dodge' ? '' : ` −${R.hitN}`));
    // dégât qui coule : seuls les points de vie bougent. Refaire toute la bande à chaque seconde remettait le chrono à zéro et pouvait avaler un clic
    const t = label === 'sec' && was < R.hpMax && $('[data-hp]'); if (t) t.textContent = `${R.hp} / ${R.hpMax}`; else rehud();
    if (R.hp <= 0) { R.dead = true; stopAll(); $$('#ex button, #ex input').forEach(b => b.disabled = true); death(); } };
  // minuteur dans la bande du haut : T secondes pour répondre, puis onEnd (venin, racines, brume)
  const barAt = ico => { const h = $('.hud'); let b = h && $('.stonet', h); if (h && !b) { h.classList.add('hasbar'); h.insertAdjacentHTML('afterbegin', `<div class="stonet"><span>${ico}</span><div class="stbar"><i style="width:100%"></i></div><b></b></div>`); b = $('.stonet', h); } return b; };
  const clockBar = (it, T, ico, late, onEnd) => {
    const t0 = Date.now(); let over = false;
    const tick = () => {
      if (R.dead || R.q[R.i] !== it || $('.foot')) { $('.stonet')?.remove(); $('.hud')?.classList.remove('hasbar'); return; }
      const b = barAt(ico); if (!b) return later(tick, 120);
      const left = Math.max(0, T * 1000 - (Date.now() - t0));
      $('i', b).style.width = (left / T / 10) + '%'; $('b', b).textContent = left > 0 ? `${Math.ceil(left / 1000)} s` : late; b.classList.toggle('late', left <= 0);
      if (left > 0) return later(tick, 100);
      if (!over) { over = true; if (onEnd?.() === false) return; }
      later(tick, 200);
    };
    tick();
  };
  // temps laissé pour répondre, selon l'exercice (écrire, lire un document : plus long), et jamais moins que le temps de tout lire une fois (js/clock.js)
  const clockSec = (it, n) => Math.max(calm(it), Math.round(n * writeK(it) * (it.t === 'cv' || it.t === 'r' ? 2.5 : it.t === 's' ? 2 : 1))) + tAdd(it) + (TL.mechTime || 0);
  const mechStatus = () => {
    if (mid === 'root' && !M.dmg && R.stacks) return ` · 🐍 venin ×${R.stacks} (−${sc(R.stacks * (M.n || 4))} PV par question)`;
    if (mid === 'deathword') return ` · 💀 ${R.errs} / ${M.max}`;
    if (mid === 'stackpoison' && R.stacks) return ` · ${M.ic || '🐍'} ×${R.stacks} (−${sc(R.stacks * M.n)} PV par question)`;
    if (mid === 'chain' && R.chain) return ` · ⚡ prochaine erreur : −${sc(M.steps[Math.min(R.chain, M.steps.length - 1)])}`;
    if (mid === 'frenzy') return ` · 🐺 prochaine morsure : −${sc(20 + M.step * R.errs)}`;
    if (mid === 'enrage' && R.bossHP <= R.bossMax / 2) return ' · 😡 ENRAGÉ';
    if (mid === 'nova' && M.half && R.bossHP <= R.bossMax / 2) return ' · ⏳ un tiers de temps en moins';
    if (mid === 'nova' && M.freeze) return ` · ❄️ gel : ${Math.min(M.freezeMax || 6, M.freeze + (M.freezeStep || 0) * R.errs)} s`;
    if (mid === 'plague') return ' · 🤢 soins ÷ 2';
    if (mid === 'bubble' && R.bubble > 0) return ` · 🔮 bulle : ${M.hits - R.bubble} / ${M.hits}`;
    if (mid === 'nova' && M.rez) return R.rezzed ? ' · ✨ Mograine est relevé' : ' · ✨ Whitemane veille';
    if (mid === 'net' && M.tapsStep && R.errs) return ` · 🕸️ filet : ${Math.min(M.tapsMax || 6, M.taps + M.tapsStep * R.errs)} coups`;
    if (mid === 'crush' && R.hpMax < maxHP(c)) return ` · 🔨 PV max −${maxHP(c) - R.hpMax}`;
    if (mid === 'cleaver') return ` · 🔪 prochaine erreur : −${sc(M.base + M.step * (R.cleave || 0))}`;
    if (mid === 'taunt' && R.taunt) return ` · 😤 ${bn} ricane : ta prochaine réponse ne le blessera pas`;
    if (mid === 'static' && R.charge) return ` · ⚡ charges : ${R.charge} / ${M.max}`;
    if (mid === 'stoneskin') return R.bossHP > R.bossMax * 2 / 3 ? ' · 🪨 peau de pierre : réponds vite' : ' · 🪨 la pierre est brisée';
    if (mid === 'bleed' && R.wound) return ' · 🩸 plaie ouverte : réponds juste pour la refermer';
    if (mid === 'shrink' && R.small === R.i) return ' · 🔍 rapetissé : erreur ×2';
    if (mid === 'steal') return R.stolen ? ` · 📜 ${R.stolen} mot${R.stolen > 1 ? 's' : ''} volé${R.stolen > 1 ? 's' : ''} (−${sc(M.dmg * R.stolen)} PV par question)` : ' · 📜 aucun mot volé';
    if (mid === 'zombies' && R.zombies) return ` · 🧟 ${R.zombies} zombie${R.zombies > 1 ? 's' : ''} (−${sc(M.dmg * R.zombies)} PV par question)`;
    if (mid === 'pack') { const n = R.dogs ?? M.dogs; return n ? ` · 🐕 ${n} molosse${n > 1 ? 's' : ''} : une erreur coûte ${sc(M.dmg * n)} PV de plus` : ' · 🐕 la meute est loin'; }
    if (mid === 'pylons') return R.pyl > 0 ? ` · 🗿 ${R.pyl} ${M.what || 'pylône'}${R.pyl > 1 ? 's' : ''} à ${M.what ? 'briser' : 'éteindre'}` : M.what ? ` · 🗿 ${M.what}s en morceaux` : ' · 🗿 pylônes éteints';
    if (mid === 'adds' && R.adds > 0) return ` · ⚔️ ${R.adds} renfort${R.adds > 1 ? 's' : ''} : −${sc(M.dmg * R.adds)} PV par question`;
    if (mid === 'crystal') return R.cry > 0 ? ' · 💎 vulnérable' : ' · 🛡️ intouchable : vise le cristal';
    if (mid === 'nova' && M.awaken && R.awake) return ` · 🗿 ${R.awake} gardien${R.awake > 1 ? 's' : ''} (−${sc(M.awaken * R.awake)} PV par question)`;
    if (mid === 'nova' && M.join) return R.joined ? ' · 🪓 Ruuzlu est là : erreurs ×1,5' : ' · 🪓 Ruuzlu attend son heure';
    return '';
  };
  const sigStatus = () => [R.imp && '😈 diablotin', R.hexTotem > 0 && `🗿 totem vaudou (${R.hexTotem})`, R.venom && `🐍 venin ×${R.venom}`, Date.now() < R.bleedTo && '🩸 saignement',
    fxOn('curse', 2) && '💀 capacité maudite', fxOn('cleave', 3) && '🔪 tes réponses ne te soignent plus', fxOn('stomp', 2) && '💫 étourdi : pas de critique', R.warcry && '📯 prochain assaut ×2']
    .filter(Boolean).map(x => ' · ' + x).join('');
  prefetchAudio(R.q.flatMap(it => [sayOf(it), it.say, it.line, ...(it.t === 'c' || it.t === 'dlg' ? (it.opts || []) : [])]).filter(Boolean));
  document.body.classList.add('in-run');

  const hud = () => {
    if (!combat) return `<div class="hud"><div class="row"><button class="btn ghost small" data-quit>✕</button><div class="grow small"><b>${esc(cfg.title)}</b></div>${cfg.mode === 'script' ? '<button class="btn ghost small abchud" data-abc aria-label="Alphabet"><span class="km">ក ខ</span></button>' : ''}<div class="small">${R.combo >= 2 ? '🔥' + R.combo : ''}</div></div><div class="bar"><i style="width:${R.i / R.q.length * 100}%"></i></div></div>`;
    const ab = k.ability;
    let abBtn = '';
    if (PA.includes('bare')) abBtn = `<span class="small muted">✒️ Pouvoir interdit par ton contrat</span>`;
    else if (mid === 'silence' || (mid === 'edict' && R.ed === 2)) abBtn = `<span class="small muted">🔇 Pouvoir réduit au silence</span>`;
    else if (fxOn('curse', 2)) abBtn = `<span class="small muted">💀 Pouvoir maudit</span>`;
    else if (ab.kind === 'rage') abBtn = `<button class="abil" data-ab ${R.rage >= (ab.cost || 100) ? '' : 'disabled'}>${spellIco(k)} ${esc(ab.short || ab.name)}</button><div class="bar rage" style="width:70px"><i style="width:${R.rage}%"></i></div>`;
    else if (ab.kind === 'energy') abBtn = `<button class="abil" data-ab ${R.energy >= (ab.cost || 60) ? '' : 'disabled'}>${spellIco(k)} ${esc(ab.short || ab.name)}</button><div class="bar energy" style="width:70px"><i style="width:${R.energy}%"></i></div>`;
    else if (ab.id === 'glyph') { const g = R.glyph?.tier && GLYPHS[R.glyph.tier]; abBtn = `<button class="abil" data-ab ${R.charges > 0 ? '' : 'disabled'}><span class="spico" style="--sc:${g ? g.color : k.color}">${icon(g ? g.icon : 'g_minor', { frame: false, size: 20, color: '#fff8e8' })}</span> ${esc(g ? g.spell : R.glyph ? 'Projectile mineur' : ab.short)} <b class="chg">${R.charges}</b></button>`; }
    else if (ab.kind === 'charges') abBtn = `<button class="abil" data-ab ${R.charges > 0 ? '' : 'disabled'}>${spellIco(k)} ${esc(ab.short || ab.name)} <b class="chg">${R.charges}</b></button>`;
    else abBtn = `<span class="abil abpass ${R.revived ? 'used' : ''}">${spellIco(k)} ${R.revived ? `${esc(ab.short || ab.name)} utilisée` : `${esc(ab.short || ab.name)} prête`}</span>`;
    if (ab.id === 'forms' && abBtn.startsWith('<button')) abBtn = '';
    let tbs = ''; if (R.tElim > 0) tbs += `<button class="abil" data-telim title="${esc(talentName('elim'))}">🔍 ${R.tElim}</button>`;
    TB.filter(tbOn).forEach(([key, ico]) => { tbs += `<button class="abil tb" data-tb="${key}" title="${esc(key === 'ally' ? cfg.ally.name : talentName(key))}">${key === 'ally' ? `${rFace(c.ng.rival, 26)}<b class="chg">${R.ally}</b>` : ico}${key === 'jokerBtn' ? `<b class="chg">${c.her.jk.n}</b>` : (key === 'sageBtn' || key === 'redeemBtn') && TL[key] > 1 ? `<b class="chg">${TL[key] - (dungeonRun ? +DF[key] || 0 : R.tb[key] || 0)}</b>` : ''}</button>`; });
    const two = tbs.split('<button').length > 2; if (!two) abBtn += tbs;   // plusieurs pouvoirs : ils passent sur leur propre ligne
    if (TL.madness) abBtn += `<span class="small" title="Folie">🌀 ${R.madReady ? '!' : `${R.mad}/${TL.madness - (TL.madnessFast || 0)}`}</span>`;
    const live = [R.invuln && `✨${R.invuln}`, R.judge && `⚖️${R.judge}`, R.demon && `😈${R.demon}`, R.guard && `🛡️${R.guard}`, R.mute && `🔇${R.mute}`, R.adren && `⚡${R.adren}`, R.aim && '🎯', R.wrath && `🐺${R.wrath}`, race === 'nightelf' && R.alert && '👂', R.poisonT && `🧪${R.poisonT}`, R.spirit && `👼${R.spirit}`, (n => n > 0 && `<em class="sch" style="--fc:${R.soul.color}">${icon(R.soul.icon, { frame: false, size: 16, color: R.soul.color })}${n}</em>`)(R.soul?.id === 'bouclier' ? +R.shield : R.soulN)].filter(Boolean);
    if (live.length) abBtn += `<span class="small">${live.join(' ')}</span>`;
    { const pn = (c.bag?.potion || 0) + (c.bag?.potion2 || 0); if (pn > 0 && !R.potUsed && !M?.noPotion && !PA.includes('dry')) abBtn += `<button class="abil" data-pot title="Potion de soins">${icon('potion', { frame: false, size: 16, color: c.bag.potion2 > 0 ? '#ff5a7a' : '#e0584a' })} ${pn}</button>`; }
    return `<div class="hud"><div class="row"><button class="btn ghost small" data-quit>✕</button><div class="grow"><div class="small row ${cfg.boss.elite ? 'elitename' : ''}" style="gap:6px">${cfg.boss.duel ? rFace(c.ng.rival, 26) : icon(cfg.boss.icon || (cfg.boss.elite ? 'elite' : 'boss'), { frame: false, size: 18, color: cfg.boss.elite ? '#ffd24a' : 'var(--tc, #e05b4b)' })}<b>${esc(cfg.boss.name)}</b>${cfg.boss.elite ? '<span class="eltag">Élite</span>' : ''}${cfg.rush ? `<span class="gdots">${cfg.rush.map((_, i) => `<i class="${i < R.bossN ? 'ko' : i === R.bossN ? 'on' : ''}"></i>`).join('')}</span>${finale() ? '' : `<span class="gsoin ${R.errs ? R.errs > 1 ? 'no' : 'mi' : ''}">${cfg.breath[R.errs] ? `soin +${Math.round(cfg.breath[R.errs] * 100)} %` : 'pas de soin'}</span>`}` : ''}${cfg.boss.bar ? `<span class="eltag">${esc(cfg.boss.bar)}</span>` : ''}</div><div class="bar boss ${cfg.boss.bar ? 'oubli' : ''}"><i style="width:${Math.max(0, R.bossHP) / R.bossMax * 100}%"></i></div></div></div>
      <div class="row" style="margin-top:6px"><div class="grow hpcol"><div class="small">❤️ <span data-hp>${R.hp} / ${R.hpMax}</span></div><div class="bar hp"><i style="width:${R.hp / R.hpMax * 100}%"></i></div></div><div class="row">${abBtn}</div></div>${two ? `<div class="tbrow">${tbs}</div>` : ''}${forms ? formBar() : ''}${R.nextCrit ? '<div class="small ncrit">💥 Ton prochain coup sera critique</div>' : ''}
      ${M && R.mute > 0 && MID ? `<div class="mech small muet"><b>${esc(M.name)}</b> : <span>${R.mute > 1 ? `se tait encore ${R.mute} questions` : 'se tait encore une question'}</span></div>` : M ? `<div class="mech small"><b>${esc(M.name)}</b> : <span>${esc(mechDesc(M, K))}</span><b>${esc(mechStatus())}</b></div>` : ''}${S ? `<div class="mech small elite"><b>✦ ${esc(S.name)}</b> : réponds juste avant la fin de la barre dorée pour riposter<b>${esc(sigStatus())}</b></div>` : ''}${R.q[R.i]?._lb ? '<div class="assault small now">🌬️ <b>Dernier souffle</b> <span>Réponds juste pour te relever.</span></div>' : cfg.lvl ? (() => { const left = assEv - ((R.atk || 0) % assEv); return left === 1 ? (R.assCrit ? `<div class="assault small now crit">💥 <b>Assaut critique !</b> <span>Même paré, il te blesse (−${sc(assaultDmg(cfg.tier) * ASS_CRIT.parried * asK * (1 - (TL.assaultIn || 0)))} PV). Réponds juste pour limiter le coup.</span></div>` : `<div class="assault small now">⚔️ <b>Assaut !</b> Réponds juste pour le parer. Prends ton temps.</div>`) : `<div class="assault small">⚔️ Assaut dans ${left} questions · une bonne réponse le pare</div>`; })() : ''}${mid === 'nova' ? '<div class="timer"><i data-timer></i></div>' : ''}</div>`;
  };

  // Druide : les trois formes, les changements qui restent, et le genre des prochaines questions
  function formBar() {
    const off = PA.includes('bare') || mid === 'silence' || (mid === 'edict' && R.ed === 2) || fxOn('curse', 2), next = R.q.slice(R.i, R.i + 4);
    return `<div class="formbar">${Object.entries(FORMS).map(([id, F]) => `<button data-form="${id}" class="${R.form === id ? 'on' : ''} ${formOf(R.q[R.i]) === id ? 'fit' : ''}" style="--sc:${F.color}" ${off || (R.form !== id && R.charges <= 0) ? 'disabled' : ''}>${icon(F.icon, { frame: false, size: 20, color: F.color })}<span>${F.name}</span></button>`).join('')}
      <span class="fnext"><b>${R.charges}</b><i>${next.map((x, i) => `<em class="${i ? '' : 'now'}">${icon(FORMS[formOf(x)].icon, { frame: false, size: 15, color: FORMS[formOf(x)].color })}</em>`).join('')}</i></span></div>`;
  }
  function shiftTo(id) {
    if (!forms || PA.includes('bare') || R.form === id || R.charges <= 0 || $('.foot')) return;
    R.charges--; R.form = id; R.shifts++; sfx('spell'); floatText(`${FORMS[id].emo} ${FORMS[id].name}`);
    if (k.ability.heal && R.hp < R.hpMax) { const g = Math.min(R.hpMax - R.hp, Math.round(R.hpMax * k.ability.heal * healK())); R.hp += g; setTimeout(() => floatText(`🌿 +${g} PV`, 'heal'), 250); }
    rehud();
  }

  const show = () => {
    stopAll();
    if (R.dead) return;
    { const b = $('.rvsay'); if (b && b.dataset.q !== String(R.i)) b.remove(); }   // la bulle du Rival ne cache pas la question suivante
    { const it0 = R.q[R.i]; listening(!!it0 && (['l', 'dlg', 'cv', 'd'].includes(it0.t) || (it0.t === 'cv'))); }
    if (cfg.rush && soulStep()) return;
    if (M0?.id === 'phases') {
      const L = M0.list, f = R.bossHP / R.bossMax, n = M0.every ? Math.floor(R.i / M0.every) % L.length : L.reduce((a, x, j) => f <= (x.from ?? 1) ? j : a, 0);
      if (n !== R.phase) { if (R.phase != null) { const nm = L[n].name; R.heat = 0; R.dogs = null; sfx('gong'); setTimeout(() => floatText(`🌀 ${nm} !`), 200); later(() => rsay('p' + n), 500); } else if (cfg.lines) later(() => rsay('start'), 700); R.phase = n; M = L[n]; MID = M.id; }
    }
    mid = R.mute > 0 ? null : MID;
    if (R.critAt !== R.i) { R.critAt = R.i; R.assCrit = assNow() && R.assN > 0 && Math.random() < ASS_CRIT.p; }
    // sous un coup de signature (ou un rugissement), pas de question à écrire au clavier khmer : on l'échange avec la suivante à choix
    if (S && (sigAt.includes(R.i) && !R.fx['cast' + R.i] || R.fx.roar === R.i - 1) && ['d', 't'].includes(R.q[R.i]?.t)) {
      const j = R.q.findIndex((x, n) => n > R.i && !['d', 't'].includes(x.t));
      if (j > 0) [R.q[R.i], R.q[j]] = [R.q[j], R.q[R.i]];
    }
    // Réminiscence (A2-02) : toutes les M.every questions, une question ratée plus tôt dans ce combat revient tout de suite
    if (mid === 'recall' && R.i > 0 && R.i % M.every === 0 && !R.q[R.i]?._recall) {
      R.recalled = R.recalled || new Set();
      const miss = R.q.slice(0, R.i).filter(x => R.missed.has(x.key) && x.t !== 'cv' && !R.recalled.has(x.key));
      if (miss.length) {
        const x = miss[Math.floor(Math.random() * miss.length)];
        R.recalled.add(x.key); R.requeued.add(x.key);   // ni « premier essai », ni rappelée deux fois
        R.q.splice(R.i, 0, { ...x, _recall: true });
      }
    }
    // Salle de classe (Gandling) : toutes les M.every questions, une question d'une unité précédente de l'A2
    if (mid === 'exam' && R.i > 0 && R.i % M.every === 0 && !R.q[R.i]?._ex && cfg.old?.length) {
      const j = Math.max(0, cfg.old.findIndex(notYet)), x = cfg.old.splice(j, 1)[0];
      R.requeued.add(x.key); R.q.splice(R.i, 0, { ...prep(x), key: x.key, _ex: x.code });
    }
    // Farces : une fausse réponse de plus, prise dans une autre question du même genre
    if (mid === 'decoy' && ['c', 'l', 'r'].includes(R.q[R.i]?.t) && !R.q[R.i]._dec) {
      const x0 = R.q[R.i], km = isKm(x0.a), ex2 = shuffle(R.q.filter(y => y !== x0 && y.t === x0.t && y.a && isKm(y.a) === km && y.a !== x0.a && !x0.opts.includes(y.a) && y.q !== x0.q)).slice(0, M.n || 1).map(y => y.a);
      if (ex2.length) R.q[R.i] = { ...x0, opts: [...x0.opts, ...ex2], _dec: 1 };
    }
    const it = R.q[R.i]; window.__azkItem = it; window.__azkAnswer = ok => answer(ok, {});
    if (R.i > R.i0) {
      if (mid === 'poison') { R.hp = Math.max(0, R.hp - sc(M.n)); if (R.hp <= 0) return death(); }
      if (mid === 'stackpoison' && R.stacks) { R.hp = Math.max(0, R.hp - sc(M.n * R.stacks)); if (R.hp <= 0) return death(); }
      if (mid === 'root' && !M.dmg && R.stacks) { const n = sc((M.n || 4) * R.stacks); R.hp = Math.max(0, R.hp - n); setTimeout(() => floatText(`🐍 Venin −${n}`), 50); if (R.hp <= 0) return death(); }
      if (mid === 'zombies' && R.zombies) { R.hp = Math.max(0, R.hp - sc(M.dmg * R.zombies)); setTimeout(() => floatText(`🧟 −${sc(M.dmg * R.zombies)}`), 50); if (R.hp <= 0) return death(); }
      if (mid === 'nova' && M.awaken && R.awake) { R.hp = Math.max(0, R.hp - sc(M.awaken * R.awake)); setTimeout(() => floatText(`🗿 −${sc(M.awaken * R.awake)}`), 50); if (R.hp <= 0) return death(); }
      if (mid === 'totem' && R.i % M.every === 0 && R.last.slice(-M.every).some(x => !x) && R.bossHP < R.bossMax) { R.bossHP++; setTimeout(() => floatText(M.say || '🌿 Le totem soigne Aggem (+1 cran)'), 50); }
      if (mid === 'surge' && R.i % M.every === 0 && R.last.slice(-M.every).some(x => !x)) { R.hp = Math.max(0, R.hp - sc(M.dmg)); setTimeout(() => floatText(`⚡ ${M.say || 'Surcharge !'} −${sc(M.dmg)}`), 50); if (R.hp <= 0) return death(); }
    }
    if (R.i > R.i0 && mid === 'steal' && R.stolen > 0) { const n = sc(M.dmg * R.stolen); R.hp = Math.max(0, R.hp - n); setTimeout(() => floatText(`📜 −${n}`), 50); if (R.hp <= 0) return death(); }
    if (R.i > R.i0 && mid === 'adds' && R.adds > 0) { R.hp = Math.max(0, R.hp - sc(M.dmg * R.adds)); setTimeout(() => floatText(`⚔️ Renforts −${sc(M.dmg * R.adds)}`), 50); if (R.hp <= 0) return death(); }
    if (mid === 'pylons' && R.pyl == null) R.pyl = M.n;
    R.flag = mid === 'crystal' && R.i % M.every === M.every - 1 ? 'crystal' : mid === 'livebomb' && R.i % M.every === M.every - 1 ? 'livebomb' : mid === 'gaze' && R.i % M.every === M.every - 1 ? 'gaze' : mid === 'shell' && R.i % M.every === M.every - 1 ? 'shell' : mid === 'molten' && R.i % M.every === M.every - 1 ? 'molten' : mid === 'nova' && M.bomb && R.i % M.bomb.every === M.bomb.every - 1 ? 'bomb' : '';
    app.innerHTML = hud() + '<div id="ex"></div><div style="height:120px"></div>';
    R.qt = Date.now();
    R.api = renderItem($('#ex'), it, { ...fctx, peek: () => R.q.slice(R.i), done: (ok, info) => answer(ok, info), onMiss: () => { if (combat) hurt(10, true); } });
    if (R.soulN > 0 && R.soul.id === 'ruse' && R.api?.elim(1)) { if (R.soulN-- < 3) setTimeout(() => floatText('🔍 Ruse'), 200); }
    $('[data-quit]').onclick = quit;
    $('[data-abc]')?.addEventListener('click', () => openAlphabet(me(), { current: cfg.abcNow }));
    $('[data-ab]')?.addEventListener('click', useAbility);
    $$('[data-form]').forEach(b => b.onclick = () => shiftTo(b.dataset.form));
    $('[data-pot]')?.addEventListener('click', drink);
    $('[data-telim]')?.addEventListener('click', tElim);
    $$('[data-tb]').forEach(b => b.onclick = () => tbUse(b.dataset.tb));
    const ex = $('#ex');
    if (assNow()) {
      ex.classList.add('assaultq'); ex.classList.toggle('critq', !!R.assCrit); sfx(R.assCrit ? 'crit' : 'tap');
      if (!c.tut?.parry) { c.tut = c.tut || {}; c.tut.parry = true; saveLocal(); later(() => toast('⚔️ Nouveau : la parade. Le cadre rouge annonce l\'assaut du boss : une bonne réponse le pare, une erreur le laisse frapper fort. La vitesse ne compte pas.'), 400); }
    }
    if (R.flag === 'molten') { ex.classList.add('molten'); ex.insertAdjacentHTML('afterbegin', `<div class="mflag">🔥 Question en fusion : une erreur coûte ${sc(M.dmg)} PV</div>`); }
    if (R.flag === 'bomb') { ex.classList.add('bombq'); ex.insertAdjacentHTML('afterbegin', `<div class="mflag">💣 Bombe ! Un tiers de temps en moins, et ${sc(M.bomb.dmg)} PV si tu te trompes</div>`); }
    if (R.flag === 'shell') ex.insertAdjacentHTML('afterbegin', `<div class="mflag shellflag"><b>🐢 ${esc(M.name || 'Carapace')}</b><span>Ta bonne réponse rebondira sans blesser le boss… mais une erreur te coûte quand même.</span></div>`);
    const choices = !['d', 't'].includes(it.t);
    if (mid === 'fog' && choices) { ex.classList.add('fogged'); ex.insertAdjacentHTML('afterbegin', `<div class="mflag" data-fog>🌫️ Brume : les réponses apparaissent dans ${M.sec} s. Cherche le mot dans ta tête !</div>`); barAt('🌫️'); later(() => { $('#ex')?.classList.remove('fogged'); const f = $('[data-fog]'); if (f) f.textContent = '🌫️ Réponds avant d\'étouffer !'; clockBar(it, clockSec(it, M.within || 6), '🌫️', 'tu étouffes', () => every(() => { if (!$('.foot')) bleed(M.perSec || 2, 'sec'); }, 1000)); }, M.sec * 1000); }
    if (mid === 'paralyze' && R.para) { R.para = false; R.paraQ = R.i; ex.classList.add('rooted'); ex.insertAdjacentHTML('afterbegin', `<div class="mflag" data-para>${M.icon || '🕷️'} ${esc(M.name || 'Venin paralysant')} : ${M.sec} s</div>`); every(() => { if ($('[data-para]')) bleed(M.perSec || 4, 'sec'); }, 1000); later(() => { $('#ex')?.classList.remove('rooted'); $('[data-para]')?.remove(); }, M.sec * 1000 + 60); }
    if (mid === 'hounds') clockBar(it, clockSec(it, M.after), '🐕', 'trop tard', () => { floatText('🐕 Les molosses arrivent !'); every(() => { if (!$('.foot')) bleed(M.dmg, `🐕 −${sc(M.dmg)}`); }, M.step * 1000); });
    if (mid === 'stoneskin' && (R.bossHP > R.bossMax * 2 / 3)) {
      // minuteur dans la bande du haut : répondre avant la fin pour entamer la pierre
      const T = (R.limit = clockSec(it, M.sec || 8)) * 1000, t0 = Date.now();
      const tick = () => {
        if (R.dead || R.q[R.i] !== it || $('.foot')) { $('.stonet')?.remove(); $('.hud')?.classList.remove('hasbar'); return; }
        const h = $('.hud'); if (!h) return later(tick, 120);
        let b = $('.stonet', h); if (!b) { h.classList.add('hasbar'); h.insertAdjacentHTML('afterbegin', '<div class="stonet"><span>🪨</span><div class="stbar"><i></i></div><b></b></div>'); b = $('.stonet', h); }
        const left = Math.max(0, T - (Date.now() - t0));
        $('i', b).style.width = (left / T * 100) + '%'; $('b', b).textContent = left > 0 ? `${Math.ceil(left / 1000)} s` : 'trop tard'; b.classList.toggle('late', left <= 0);
        if (left > 0) later(tick, 100);
      };
      tick();
    }
    // Fournaise (Seigneur Roccor) : une jauge qui monte avec le temps, d'une question à l'autre ; une bonne réponse la fait retomber
    if (mid === 'heat') {
      R.heat = R.heat || 0;
      const slow = paceK(it, ['r', 'cv', 's'].includes(it.t) ? 2 : writeK(it)), from = Date.now() + ((TL.mechTime || 0) + tAdd(it)) * 1000;
      const paint = () => {
        if (R.dead || R.q[R.i] !== it) return;
        const h = $('.hud'); if (!h) return;
        let b = $('.stonet', h); if (!b) { h.classList.add('hasbar'); h.insertAdjacentHTML('afterbegin', '<div class="stonet heatbar"><span>🔥</span><div class="stbar"><i></i></div><b></b></div>'); b = $('.stonet', h); }
        $('i', b).style.width = Math.min(100, R.heat / M.max * 100) + '%'; $('b', b).textContent = `${Math.floor(R.heat)} / ${M.max}`; b.classList.toggle('late', R.heat > M.max * .7);
      };
      paint();
      every(() => {
        if (R.dead || $('.foot') || R.q[R.i] !== it) return;
        if (Date.now() > from) R.heat += .2 / slow;
        if (R.heat >= M.max) { R.heat = 0; sfx('fire'); bleed(M.dmg, `🔥 La jauge déborde ! −${sc(M.dmg)}`); }
        paint();
      }, 200);
    }
    if (it._back) ex.insertAdjacentHTML('afterbegin', `<div class="mflag" data-back2>${race === 'undead' ? '💀 Volonté des Réprouvés' : `✨ ${esc(talentName('atone'))}`} : tu as raté cette question. Voici ta deuxième chance.</div>`);
    if (it._st) ex.insertAdjacentHTML('afterbegin', `<div class="mflag">📜 Mot volé : réponds juste, et tu le reprends d'un coup critique</div>`);
    if (it._ex) ex.insertAdjacentHTML('afterbegin', `<div class="mflag" data-ex>🎓 ${esc(M.name)} : une question de l'unité ${esc(it._ex)}. Réussis-la, et ton coup sera critique.</div>`);
    if (it._dec) ex.insertAdjacentHTML('afterbegin', `<div class="mflag">🃏 ${esc(M.name)} : une réponse de trop s'est glissée ici</div>`);
    if (mid === 'drunk') ex.classList.add('drunk');
    if (R.flag === 'crystal') ex.insertAdjacentHTML('afterbegin', '<div class="mflag cryst">💎 Cristal : réponds juste, et le boss devient vulnérable</div>');
    // Flammes : une réponse à la fois est en feu ; la toucher à ce moment-là brûle (la réponse compte quand même)
    if (mid === 'flames' && choices) {
      const o = $$('.opts .opt', ex);
      if (o.length > 1) {
        ex.insertAdjacentHTML('afterbegin', `<div class="mflag" data-fl>🔥 ${esc(M.name)} : attends que ta réponse ne brûle plus pour la toucher</div>`);
        let n = Math.floor(Math.random() * o.length); const lit = () => { o.forEach((b, i) => b.classList.toggle('burning', i === n)); n = (n + 1) % o.length; };
        later(() => { lit(); every(lit, M.step * 1000); }, 700);
        ex.addEventListener('click', e => { const b = e.target.closest('.opt.burning'); if (!b || b.disabled || $('.foot')) return; bleed(M.dmg, `🔥 Brûlé ! −${sc(M.dmg)}`); if (R.dead) { e.stopPropagation(); e.preventDefault(); } }, true);
      }
    }
    // Décrets : la règle change toutes les M.every questions
    if (mid === 'edict') {
      R.ed = Math.floor(R.i / M.every) % 3; if (R.ed === 2 || (R.ed === 0 && R.i)) rehud();
      ex.insertAdjacentHTML('afterbegin', `<div class="mflag" data-ed>📜 ${esc(M.name)} : ${['réponds avant la fin du chrono', 'une erreur coûte le double', 'ton pouvoir de classe est interdit'][R.ed]}</div>`);
      if (!R.ed) clockBar(it, R.limit = clockSec(it, 12), '📜', 'trop tard');
    }
    // Maléfice : une réponse changée en grenouille pendant M.sec secondes
    if (cfg.rl && !R.rl && choices && cfg.rl !== 'art' && R.i >= 5 && !(mid === 'steal' && R.q[R.i]._st)) {
      R.rl = 1; later(() => rsay('rl'), 350);
      if (cfg.rl === 'eru') { const o = $$('.opt', ex); if (o.length > 1) { const b = o[Math.random() * o.length | 0]; b.classList.add('veiled'); ex.insertAdjacentHTML('afterbegin', '<div class="mflag" data-veil>✋ Il te lit : une réponse est couverte pendant 5 s</div>'); later(() => { b.classList.remove('veiled'); $('[data-veil]')?.remove(); }, 5000); } }
      else { R.bet = R.i; ex.insertAdjacentHTML('afterbegin', '<div class="mflag">🎲 Son pari : cette réponse compte double, juste ou fausse</div>'); }
    }
    if (mid === 'frog' && choices) {
      const o = $$('.opts .opt', ex);
      if (o.length > 1) { const b = o[Math.floor(Math.random() * o.length)]; b.classList.add('frogged'); ex.insertAdjacentHTML('afterbegin', `<div class="mflag" data-frog>🐸 ${esc(M.name)} : une réponse est changée en grenouille pendant ${M.sec} s</div>`); every(() => { if ($('[data-frog]') && !$('.foot')) bleed(M.perSec || 2, 'sec'); }, 1000); later(() => { b.classList.remove('frogged'); $('[data-frog]')?.remove(); }, M.sec * 1000); }
    }
    // Bombe à retardement, souffle : il faut répondre avant la fin du compte à rebours, sinon le coup part (la question reste à faire)
    if (R.flag === 'livebomb' || R.flag === 'gaze') {
      const gz = R.flag === 'gaze', T = gz ? M.sec : clockSec(it, M.sec), t0 = Date.now(); R.gazeOff = !gz;
      ex.insertAdjacentHTML('afterbegin', `<div class="mflag" data-lb></div>`);
      const paint = () => { const l = Math.ceil(T - (Date.now() - t0) / 1000), f = $('[data-lb]'); if (f) f.textContent = l > 0 ? (gz ? `👁️ ${M.name} : ne réponds pas avant ${l} s` : `💣 ${M.name} : réponds dans les ${l} s`) : (gz ? `👁️ ${M.name} : tu peux répondre` : `💥 ${M.name} : trop tard`); return l; };
      let done = false; paint();
      every(() => { if ($('.foot') || done) return; if (paint() <= 0) { done = true; if (gz) R.gazeOff = true; else { sfx('fire'); bleed(M.dmg, `💥 ${M.name} −${sc(M.dmg)}`); } } }, 250);
    }
    // Montée d'adrénaline : la vie fond, mais chaque bonne réponse frappe deux fois
    if (mid === 'adrenaline') every(() => { if (!$('.foot')) bleed(M.perSec, 'sec'); }, 1000 * paceK(it, writeK(it)));
    // La meute (Grebmar) : toutes les M.every questions, un coup de sifflet ramène les molosses chassés
    if (mid === 'pack') {
      if (R.dogs == null) R.dogs = M.dogs;
      else if (R.i % M.every === 0 && R.dogs < M.dogs && R.packAt !== R.i) { R.dogs = M.dogs; rehud(); setTimeout(() => floatText('🐕 Grebmar siffle : la meute revient !'), 250); }
      R.packAt = R.i;
    }
    // Sous les verrous (Gerstahn) : les réponses sont derrière des barreaux ; un premier appui ouvre, un second choisit
    if (mid === 'bars' && R.i % M.every === M.every - 1 && ['c', 'g', 'l', 'dlg', 'r'].includes(it.t)) {
      const cells = $$('.opts .opt', ex);
      if (cells.length > 1) {
        ex.insertAdjacentHTML('afterbegin', `<div class="mflag" data-bars>🔒 ${esc(M.name)} : touche une cellule pour regarder dedans, puis encore pour choisir</div>`);
        const lock = b => { b.classList.add('caged'); b.setAttribute('aria-label', '🔒'); }; let opens = 0;
        cells.forEach(lock);
        ex.addEventListener('click', e => {
          const b = e.target.closest('.opt.caged'); if (!b || b.disabled) return;
          e.stopPropagation(); e.preventDefault();
          cells.forEach(x => x !== b && !x.disabled && lock(x)); b.classList.remove('caged'); b.removeAttribute('aria-label'); sfx('creak'); if (++opens > cells.length + 1) bleed(M.dmg || 8, `🗝️ Le geôlier t'a entendu −${sc(M.dmg || 8)}`);
        }, true);
      }
    }
    // File d'attente (Silixiz) : les réponses arrivent l'une après l'autre ; choisir avant la dernière, c'est couper la file (la réponse compte quand même)
    if (mid === 'queue' && R.i % M.every === M.every - 1) {
      const o = $$('.opts .opt', ex);
      if (o.length > 1) {
        let n = 0, cut = false; o.forEach(b => b.classList.add('waitq'));
        ex.insertAdjacentHTML('afterbegin', `<div class="mflag" data-qu>🚶 ${esc(M.name)} Attends que toutes les réponses soient là</div>`);
        const next = () => { if (!$('#ex')) return; o[n]?.classList.remove('waitq'); n++; if (n < o.length) later(next, M.step * 1000); else { const f = $('[data-qu]'); if (f) f.textContent = '🚶 C\'est ton tour !'; } };
        later(next, 500);
        ex.addEventListener('click', e => { const b = e.target.closest('.opts .opt'); if (!b || b.disabled || cut || n >= o.length || $('.foot')) return; cut = true; o.forEach(x => x.classList.remove('waitq')); { const f = $('[data-qu]'); if (f) f.textContent = '🚶 Tu as coupé la file'; } bleed(M.dmg, `🚶 Tu coupes la file −${sc(M.dmg)}`); if (R.dead) { e.stopPropagation(); e.preventDefault(); } }, true);
      }
    }
    // Marée noire (Bête de vase) : des taches couvrent la question, on les nettoie du doigt
    if (mid === 'slick') {
      let left = Math.min(M.max || 6, (M.n || 3) + R.errs); const H = Math.max(150, Math.min(ex.offsetHeight, 430)), W = ex.offsetWidth, z = 92, rows = Math.ceil(left / 3), slots = shuffle(Array.from({ length: rows * 3 }, (_, i) => i)).slice(0, left);
      ex.style.position = 'relative'; ex.insertAdjacentHTML('afterbegin', `<div class="mflag" data-sk>🛢️ ${esc(M.name)} : touche-les pour nettoyer</div>`);
      ex.insertAdjacentHTML('beforeend', `<div class="slicks">${slots.map(i => { const x = (i % 3 + .5) / 3 * W - z / 2 + (Math.random() - .5) * 26, y = 34 + (Math.floor(i / 3) + .5) / rows * (H - 34) - z / 2 + (Math.random() - .5) * 30; return `<button class="slick" aria-label="Nettoyer la tache" style="left:${Math.max(-6, Math.min(W - z + 6, x)).toFixed(0)}px;top:${Math.max(24, y).toFixed(0)}px;--rot:${Math.random() * 360 | 0}deg"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 5C66 3 71 17 82 21C96 27 93 41 95 52C97 66 85 70 80 81C74 94 60 91 49 95C36 99 30 87 20 81C7 74 11 61 6 50C1 37 14 31 20 21C27 9 37 7 50 5Z"/><path class="hi" d="M30 30C36 21 47 18 56 20C48 23 38 28 34 38C31 43 26 37 30 30Z"/><circle class="hi" cx="68" cy="62" r="4"/></svg></button>`; }).join('')}</div>`);
      $$('.slick', ex).forEach(b => b.onclick = e => { e.stopPropagation(); if (b.classList.contains('gone')) return; b.classList.add('gone'); sfx('splash'); left--; setTimeout(() => b.remove(), 260); if (!left) $('[data-sk]')?.remove(); });
      every(() => { if (left > 0 && !$('.foot')) bleed(M.perSec || 2, 'sec'); }, 1000);
    }
    // Venin (Cobrahn) : bloqué, puis un temps pour répondre ; trop tard ou faux, une dose de venin reste dans le sang. Racines (Tendris) : trop tard, elles se resserrent.
    if (mid === 'root') {
      const ico = M.dmg ? '🌿' : '🐍'; R.late = false;
      const hold = () => {
        const e2 = $('#ex'); if (!e2) return; e2.classList.add('rooted');
        if (!$('[data-root]', e2)) e2.insertAdjacentHTML('afterbegin', '<div class="mflag" data-root></div>');
        const say = t => { const f = $('[data-root]'); if (f) f.textContent = `${ico} ${M.name} : ${t}`; };
        say(`réponses bloquées ${M.sec} s`); barAt(ico);
        later(() => {
          $('#ex')?.classList.remove('rooted'); say('réponds avant la fin !');
          clockBar(it, clockSec(it, M.within || 8), ico, 'trop tard', () => {
            if (M.dmg) { sfx('hit'); bleed(M.dmg, `🌿 Les racines se resserrent −${sc(M.dmg)}`); if (!R.dead) hold(); return false; }
            R.late = true; floatText('🐍 Le venin entre dans ton sang');
          });
        }, M.sec * 1000);
      };
      hold();
    }
    if (mid === 'shrink' && R.small === R.i) {
      ex.classList.add('shrunk'); ex.insertAdjacentHTML('afterbegin', '<div class="mflag">🔍 Rapetissé ! Une erreur ici coûte le double.</div>');
      // réponses minuscules : des gros boutons numérotés en bas pour choisir sans viser
      later(() => { const o = $$('#ex .opts .opt'); if (o.length < 2 || $('.shrinkpad')) return;
        ex.insertAdjacentHTML('beforeend', `<div class="shrinkpad">${o.map((_, k) => `<button class="btn" data-pick="${k}">${k + 1}</button>`).join('')}</div>`);
        $$('[data-pick]').forEach(b => b.onclick = () => { const x = $$('#ex .opts .opt')[+b.dataset.pick]; if (x && !x.disabled) { x.click(); $('.shrinkpad')?.remove(); } }); }, 50);
    }
    // Sables mouvants : les réponses disparaissent une à une, en partant du bas (il en reste toujours une)
    if (mid === 'sands' && $('#ex .opts')) clockBar(it, clockSec(it, M.after), '⏳', 'trop tard', () => { const box = $('#ex .opts'); if (!box) return; const sink = () => { const live = [...box.children].filter(b => !b.classList.contains('sunk')); if (live.length < 2) return; live[live.length - 1].classList.add('sunk'); floatText('⏳ Le sable avale une réponse'); }; sink(); every(sink, M.step * 1000); });
    if (mid === 'ice' && R.iced === R.i) {
      let taps = M.taps || 4; ex.style.position = 'relative';
      ex.insertAdjacentHTML('beforeend', `<button class="netov iceov" data-ice>🧊 Gelé sur place !<br><small>Tape ${taps} fois pour briser la glace</small></button>`);
      const nb = $('[data-ice]', ex);
      every(() => { if ($('[data-ice]')) bleed(M.perSec || 3, 'sec'); }, 1000);   // tant qu'on est pris, la vie fond
      nb.onclick = () => { taps--; sfx('hit'); nb.classList.remove('tug'); void nb.offsetWidth; nb.classList.add('tug'); if (taps <= 0) nb.remove(); else nb.querySelector('small').textContent = `Encore ${taps} fois`; };
    }
    if (mid === 'net') {
      let taps = Math.min(M.tapsMax || 6, (M.taps || 3) + (M.tapsStep || 0) * R.errs); ex.style.position = 'relative';
      ex.insertAdjacentHTML('beforeend', `<button class="netov" data-net>🕸️ ${esc(M.label || "Filet naga !")}<br><small>Tape ${taps} fois pour te dégager</small></button>`);
      const nb = $('[data-net]', ex);
      // tant que le filet tient, il serre : des dégâts à chaque seconde
      if (M.perSec) every(() => { if ($('[data-net]')) bleed(M.perSec, 'sec'); }, 1000);
      nb.onclick = () => { taps--; sfx('hit'); nb.classList.remove('tug'); void nb.offsetWidth; nb.classList.add('tug'); if (taps <= 0) nb.remove(); else nb.querySelector('small').textContent = `Encore ${taps} fois`; };
    }
    // Nausée : les réponses changent de place, seulement s'il y a des choix (pas en dictée ni en saisie)
    if (mid === 'shuffle' && !['d', 't'].includes(it.t)) later(() => { if (!$('#ex')) return; let moved = false; ['.opts', '.pairs .col:last-child', '[data-bank]'].forEach(sel => { const box = $(`#ex ${sel}`); if (!box) return; const kids = [...box.children]; if (kids.length < 2) return; let n = shuffle(kids); if (n.every((x, i) => x === kids[i])) n = [...kids.slice(1), kids[0]]; n.forEach(x => box.append(x)); moved = true; }); if (!moved) return; ex.classList.add('shake'); floatText('🤢 Nausée !'); }, M.after * 1000);
    if (mid === 'bleed' && R.wound) every(() => { if (!$('.foot')) bleed(M.dps, 'sec'); }, 2000 * paceK(it, writeK(it)));
    if (mid === 'gas') every(() => bleed(M.perSec, 'sec'), 1000 * paceK(it, writeK(it)));   // en écrivant, ou devant une longue question, le gaz pique moins souvent
    // Tourbillon (Herod) : une question sur deux, les réponses tournent d'une place à intervalle régulier
    if (mid === 'whirl' && R.i % M.every === M.every - 1 && !['d', 't'].includes(it.t)) {
      const boxes = ['.opts', '.pairs .col:last-child', '[data-bank]'].map(sel => $(`#ex ${sel}`)).filter(b => b && b.children.length > 1);
      if (boxes.length) {
        ex.insertAdjacentHTML('afterbegin', `<div class="mflag">🌀 ${esc(M.name || 'Tourbillon')} : les réponses tournent toutes les ${M.step} s !</div>`);
        every(() => { if (!$('#ex')) return; boxes.forEach(b => b.append(b.firstElementChild)); ex.classList.remove('spin'); void ex.offsetWidth; ex.classList.add('spin'); }, M.step * 1000);
      }
    }
    if (mid === 'fireball') {
      R.fbGone = false;
      const fast = clockSec(it, M.fast);   // écrire prend plus de temps
      ex.insertAdjacentHTML('afterbegin', `<div class="mflag" data-fb>🔥 Boule de feu : réponds en moins de ${fast} s pour la renvoyer !</div>`);
      later(() => { R.fbGone = true; const f = $('[data-fb]'); if (f) f.textContent = '🔥 Trop tard : la boule de feu t\'a touché.'; bleed(M.dmg, `🔥 −${sc(M.dmg)}`); }, fast * 1000);
    }
    if (mid === 'sleep') clockBar(it, clockSec(it, M.after), '💤', 'trop tard', () => { floatText('💤 Tu t\'endors…'); bleed(M.dmg); });
    if (mid === 'slowpain') clockBar(it, R.limit = clockSec(it, M.sec), '🔍', 'trop tard');
    if (mid === 'whisper' && (it.t === 'l' || it.t === 'dlg')) {
      ex.classList.add('whisper');
      $$('[data-slow]', ex).forEach(b => b.remove()); $('[data-tr]', ex)?.parentElement.remove();
      if (hasAudio(it.t === 'l' ? it.say : it.line)) $$('.bubble .km, .bubble .tr', ex).forEach(x => x.remove());
      let rep = M.replays; $$('[data-say]', ex).forEach(b => b.addEventListener('click', () => { if (--rep < 0) { b.disabled = true; toast('Le murmure s\'est tu : plus de réécoute.'); } }, true));
    }
    sortTimer(it, ex);
    if (it._recall) ex.insertAdjacentHTML('afterbegin', `<div class="mflag" data-recall>🌀 ${esc(M.name)} : tu as raté cette question tout à l'heure. Réussis-la, et ton coup sera critique.</div>`);
    // Cauchemar (A2-02) : passé M.sec secondes, l'énoncé s'efface ; on répond de mémoire (pas pour un document à lire)
    if (mid === 'fade' && ['c', 'g', 'dlg', 'e', 'o'].includes(it.t)) {
      const fs = fadeIn(it, M.sec) + tAdd(it) + (TL.mechTime || 0);   // le temps de lire la question en entier
      ex.insertAdjacentHTML('afterbegin', `<div class="mflag" data-fade>🌫️ ${esc(M.name)} : l'énoncé s'efface dans ${Math.round(fs)} s</div>`);
      later(() => { const e2 = $('#ex'); if (!e2 || $('.foot')) return; $$('.prompt, .bubble .km, .bubble .tr, .trline, .ctx, .bigq', e2).forEach(x => x.classList.add('faded')); floatText('🌫️ L\'énoncé s\'efface…'); }, fs * 1000);
    }
    if (S) sigShow(it, ex);
    if (mid === 'nova' && (!M.every || R.i % M.every === M.every - 1)) {
      if (M.every) ex.insertAdjacentHTML('afterbegin', `<div class="mflag">🐗 ${esc(M.name)} !</div>`);
      // chrono réglé sur ce qu'il y a à lire ; les variantes le raccourcissent, jamais sous le temps d'une lecture complète
      let pace = M.pace || 1;
      if (M.alt && R.i % 2 === 1) pace = M.alt;
      if (M.half && R.bossHP <= R.bossMax / 2) pace = M.half;
      if (R.flag === 'bomb') pace = M.bomb.pace;
      let sec = clock(it, pace);
      if (R.shrink) { sec = Math.max(calm(it), sec - R.shrink); R.shrink = 0; }
      const fz = M.freeze ? Math.min(M.freezeMax || 6, M.freeze + (M.freezeStep || 0) * R.errs) : 0;   // le temps gelé est rendu
      sec += fz + tAdd(it) + (TL.mechTime || 0);
      const T = sec * 1000, t0 = Date.now();
      ex.insertAdjacentHTML('afterbegin', `<div class="small muted center">⏱️ <span data-left>${Math.round(sec)} s</span></div>`);
      if (M.fade && ['c', 'g', 'dlg', 'e', 'o'].includes(it.t)) {
        const fs = fadeIn(it, M.fade) + tAdd(it);
        ex.insertAdjacentHTML('afterbegin', `<div class="mflag" data-fade>🌫️ ${esc(M.name)} : l'énoncé s'efface dans ${Math.round(fs)} s</div>`);
        later(() => $('#ex')?.classList.add('faded'), fs * 1000);
      }
      if (fz) {
        ex.classList.add('rooted', 'frozen'); ex.insertAdjacentHTML('afterbegin', `<div class="mflag" data-fz>❄️ Réponses gelées : ${fz} s</div>`);
        later(() => { $('#ex')?.classList.remove('rooted', 'frozen'); $('[data-fz]')?.remove(); }, fz * 1000);
      }
      if (M.drown) every(() => { if (!$('.foot')) bleed(M.drown, 'sec'); }, 1000 * paceK(it, writeK(it)));
      const tick = () => { if (R.dead) return; const ms = T - (Date.now() - t0), left = ms / T, bar = $('[data-timer]'), n = $('[data-left]'); if (bar) bar.style.width = Math.max(0, left * 100) + '%'; const tx = `${Math.max(0, Math.ceil(ms / 1000))} s`; if (n && n.textContent !== tx) n.textContent = tx; if (left <= 0) { $$('#ex button, #ex input').forEach(b => b.disabled = true); answer(false, { answer: answerText(it), note: `Temps écoulé : ${M.name} t'a touché.` }); } else R.timer = setTimeout(tick, 100); };
      tick();
    }
    scrollTo(0, 0);
  };

  // Le Rival parle pendant le duel : une bulle qui passe, sans bloquer la réponse ; la voix se tait si la question s'écoute
  function rsay(k) {
    const b = cfg.lines?.[k]; if (!b || R.said?.[k] && k !== 'back') return; (R.said ||= {})[k] = 1; $('.rvsay')?.remove();
    const hard = a2Mode(c) === 'hard' || c.ng?.mode === 'hard', v = c.ng.rival.sex, it = R.q[R.i];
    document.body.insertAdjacentHTML('beforeend', `<div class="rvsay" data-q="${R.i}" aria-live="polite">${rFace(c.ng.rival, 44)}<span>${kmHTML(b.km, { translit: trOn })}${hard ? '' : `<small>${esc(b.fr)}</small>`}</span></div>`);
    if (!(it && ['l', 'dlg', 'cv', 'd'].includes(it.t)) && !$('.foot') && hasAudio(b.km, v)) speak(b.km, { voice: v });
    const el = $('.rvsay'), f = () => { el.style.bottom = `calc(${($('.foot')?.offsetHeight || 0) + 14}px + var(--safe-b))`; }; f(); setTimeout(f, 60); setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 350); }, 3200);
  }
  /* ---- Coups de signature des élites ---- */
  const writeK = it => ['d', 't'].includes(it.t) ? 2 : ['o', 'w', 'e', 'sy'].includes(it.t) ? 1.5 : 1;
  // un coup qui tombe : pendant la question (inAns = false) la mort peut arriver tout de suite
  const strike = (n, label, inAns, hard) => {
    const r = hurt(n, !hard);
    if (r !== 'dodge') hitText(label, 120);
    if (!inAns) { rehud(); if (R.hp <= 0 && !R.dead && !(R.spirit > 0)) { R.dead = true; stopAll(); $$('#ex button, #ex input').forEach(b => b.disabled = true); death(); } }
  };
  const dots = () => R.dotsAt === R.i ? null : (R.dotsAt = R.i, every(() => {
    if (R.imp) bleed(2, 'sec');
    if (R.venom) bleed(2 * R.venom, 'sec');
    if (Date.now() < R.bleedTo) bleed(3, 'sec');
  }, 1000));
  function shuffleBoxes() {
    let moved = false;
    ['.opts', '.pairs .col:last-child', '[data-bank]'].forEach(sel => { const box = $(`#ex ${sel}`); if (!box) return; const kids = [...box.children]; if (kids.length < 2) return; let n = shuffle(kids); if (n.every((x, i) => x === kids[i])) n = [...kids.slice(1), kids[0]]; n.forEach(x => box.append(x)); moved = true; });
    if (moved) { const ex = $('#ex'); ex.classList.remove('shake'); void ex.offsetWidth; ex.classList.add('shake'); }
    return moved;
  }
  // Camouflage : une phrase à remettre en ordre, consigne brouillée sauf un petit fragment
  function camo(ex, it) {
    const p = $('.prompt', ex); if (!p) return;
    $$('[data-say]', p).forEach(b => b.remove());
    const words = (it.fr || '').split(/\s+/).filter(Boolean), keep = words.length <= 4 ? 1 : 2, from = Math.floor(Math.random() * (words.length - keep + 1));
    p.innerHTML = words.map((w, i) => i >= from && i < from + keep ? `<span class="camok">${esc(w)}</span>` : `<span class="camo">${esc(w)}</span>`).join(' ');
    ex.insertAdjacentHTML('afterbegin', '<div class="mflag">🌫️ Camouflage : la consigne est brouillée. Devine l\'ordre des mots !</div>');
  }
  function sortTimer(it, ex) {
    // Classe les mots, tiré contre un boss de donjon (sauf le dernier, qui a déjà son chrono) : à faire en temps limité
    if (cfg.sortT && it.t === 's') {
      const sec = Math.max(cfg.sortT, clock(it)) + tAdd(it), T = sec * 1000, t0 = Date.now();
      ex.insertAdjacentHTML('afterbegin', `<div class="mflag">⏳ Classe-les en ${Math.round(sec)} secondes !</div><div class="timer"><i data-stimer></i></div>`);
      const tick = () => { if (R.dead || R.q[R.i] !== it || $('.foot')) return; const left = 1 - (Date.now() - t0) / T, bar = $('[data-stimer]'); if (bar) bar.style.width = Math.max(0, left * 100) + '%'; if (left <= 0) { $$('#ex button').forEach(b => b.disabled = true); answer(false, { answer: '', note: 'Temps écoulé : le classement n\'est pas fini.' }); } else R.tm.push(setTimeout(tick, 100)); };
      tick();
    }
  }
  function sigShow(it, ex) {
    if (R.imp || R.venom || Date.now() < R.bleedTo) dots();
    if (it.camo) camo(ex, it);
    const choices = !['d', 't'].includes(it.t);
    if (R.fx.quake === R.i - 1 && choices && !TL.quakeImmune) {
      ex.insertAdjacentHTML('afterbegin', '<div class="mflag">💥 Fracas : le sol tremble, les réponses vont bouger !</div>');
      [3000, 6500].forEach(ms => later(() => { if ($('#ex') && shuffleBoxes()) floatText('💥 Fracas !'); }, ms));
    }
    if (R.fx.blind === R.i - 1 && choices) {
      ex.insertAdjacentHTML('afterbegin', '<div class="mflag">🔥 Ébloui : les réponses se voilent dans 3 secondes. Retiens-les !</div>');
      later(() => $('#ex')?.classList.add('veiled'), 3000);
    }
    if (R.fx.roar === R.i - 1) {
      const sec = Math.max(calm(it), Math.round(8 * writeK(it))) + tAdd(it), T = sec * 1000, t0 = Date.now();
      ex.insertAdjacentHTML('afterbegin', `<div class="mflag">🐻 Rugissement : ${Math.round(sec)} secondes !</div><div class="timer"><i data-rtimer></i></div>`);
      const tick = () => { if (R.dead) return; const left = 1 - (Date.now() - t0) / T, bar = $('[data-rtimer]'); if (bar) bar.style.width = Math.max(0, left * 100) + '%'; if (left <= 0) { $$('#ex button, #ex input').forEach(b => b.disabled = true); answer(false, { answer: answerText(it), note: 'Temps écoulé : la peur t\'a figé.' }); } else R.tm.push(setTimeout(tick, 100)); };
      tick();
    }
    if (!sigAt.includes(R.i) || R.fx['cast' + R.i]) return;
    R.fx['cast' + R.i] = true; R.cast = true; sfx('hit');
    const T = (Math.max(calm(it), 10 * writeK(it)) + tAdd(it)) * 1000, t0 = Date.now();
    ex.insertAdjacentHTML('afterbegin', `<div class="castbox"><div class="small" data-ui><b>${esc(cfg.boss.name)}</b> prépare <b>${esc(S.name)}</b>… <span class="muted">réponds juste avant la fin pour riposter !</span></div><div class="bar cast"><i data-cast></i></div></div>`);
    const tick = () => {
      if (R.dead || !R.cast) return;
      const p = (Date.now() - t0) / T, b = $('[data-cast]'); if (b) b.style.width = Math.min(100, p * 100) + '%';
      if (p >= 1) {
        // trop tard : le coup tombe et la question est perdue (plus de réponse possible, donc pas de dégâts sur l'élite)
        R.cast = false; $('.castbox')?.classList.add('landed'); $$('#ex button, #ex input').forEach(b => b.disabled = true);
        sigLand(true); answer(false, { answer: answerText(it), note: `Trop tard : ${S.name} est tombé avant ta réponse.`, landed: true });
      } else R.tm.push(setTimeout(tick, 100));
    };
    tick();
  }
  // le coup n'a pas été contré : il tombe
  function sigLand(inAns) {
    const nm = S.name;
    floatText(`✦ ${nm} !`);
    switch (sid) {
      case 'demo': setTimeout(() => floatText('Ce n\'était qu\'une démonstration'), 300); break;
      case 'smash': strike(40, '🔨', inAns); break;
      case 'bomb': strike(35, '☢️', inAns); break;
      case 'broadside': strike(46, '💥', inAns); break;
      case 'imp': R.imp = true; if (!inAns) dots(); break;
      case 'venom': R.venom = Math.max(1, R.venom); R.fx.venomAt = R.i; if (!inAns) dots(); break;
      case 'quills': R.bleedTo = Date.now() + 5000; if (!inAns) dots(); break;
      case 'volley': [0, 350, 700].forEach(ms => later(() => !R.dead && strike(8, '🏹', inAns, true), ms)); break;
      case 'reap':
        if ((c.bag.potion || 0) > 0) { c.bag.potion--; saveLocal(); setTimeout(() => floatText('🌾 Le golem fauche une potion !'), 200); if (!inAns) rehud(); }
        else strike(23, '🌾', inAns);
        break;
      case 'ritual': R.bossHP = Math.min(R.bossMax, R.bossHP + 2); setTimeout(() => floatText('🔥 Rituel achevé : +2 crans'), 200); if (!inAns) rehud(); break;
      case 'howl': R.bossHP++; R.bossMax++; setTimeout(() => floatText('🐺 Un loup rejoint la meute : +1 cran'), 200); if (!inAns) rehud(); break;
      case 'board': { const v = Math.min(c.copper, Math.max(20, Math.round(c.copper * .05))); c.copper -= v; saveLocal(); setTimeout(() => floatText(`🏴‍☠️ Il te vole ${money(v).replace(/<[^>]+>/g, '')}`), 200); break; }
      case 'warcry': R.warcry = true; if (!inAns) rehud(); break;
      case 'hex': R.hexTotem = 2; setTimeout(() => floatText('🗿 Un totem vaudou se dresse'), 200); if (!inAns) rehud(); break;
      case 'vanish': {
        // la question suivante devient une phrase à remettre en ordre, prise dans la réserve (sinon plus loin dans la file)
        const res = cfg.reserve || [];
        let o = null, ri = res.findIndex(x => x.t === 'o' && notYet(x));
        if (ri >= 0) o = prep(res.splice(ri, 1)[0]);
        else { const qi = R.q.findIndex((x, i) => i > R.i + 1 && x.t === 'o'); if (qi >= 0) o = R.q.splice(qi, 1)[0]; }
        if (o) R.q.splice(R.i + 1, 0, { ...o, camo: true }); else strike(23, '🗡️ Attaque surprise', inAns);
        break;
      }
      default: R.fx[sid] = R.i; if (!inAns) rehud();   // curse, cleave, stomp, quake, roar, blind : effet sur les questions suivantes
    }
  }
  function sigCounter() {
    const extra = ['bomb', 'broadside'].includes(sid) ? 2 : 1;
    R.bossHP = Math.max(0, R.bossHP - extra);
    setTimeout(() => floatText(`✦ Riposte ! −${extra}`), 300);
    if (sid === 'smash') R.skipAssault = true;
    if (sid === 'board') R.bonusCopper += 150;
    if (sid === 'curse') { const ab = k.ability; if (ab.kind === 'rage') R.rage = Math.min(100, R.rage + 50); else if (ab.kind === 'energy') R.energy = Math.min(100, R.energy + 30); else if (ab.kind === 'charges') R.charges++; }
    if (sid === 'demo' && !c.tut?.riposte) { c.tut = c.tut || {}; c.tut.riposte = true; later(() => toast('Riposte ! Les élites préparent un coup annoncé par une barre dorée : réponds juste avant la fin et ta réponse compte double.'), 700); }
  }

  // perSec : dégâts à la seconde (gaz, noyade), qui grandissent moins vite que les coups
  // Bouclier vengeur : une protection qui absorbe une erreur coûte un cran au boss
  // temps en plus : talents, totem du Vent, question gelée par la Métamorphose glaciale
  function tAdd(it) { return (TL.time || 0) + (it?.frozen ? 60 : 0) + (['dlg', 'l', 'cv'].includes(it?.t) ? (TL.timeDlg || 0) : 0); }
  // assaut esquivé (Agilité, Bouclier divin, Mur protecteur…) : Revanche donne sa rage, comme pour une parade
  function avoided() { if (TL.assaultAvoidRage) R.rage = Math.min(100, R.rage + TL.assaultAvoidRage); }
  function avenge() { if (TL.avenger && R.bossHP > 1) { R.bossHP--; setTimeout(() => floatText('⚔️ Bouclier vengeur −1'), 200); } }
  function hurt(n, soft, perSec) {
    if (R.q[R.i]?._lb) return 'dodge';   // Dernier souffle : la question décide seule
    if (combat && R.spirit > 0) return 'dodge';
    if (combat && R.invuln > 0) { floatText('✨ Bouclier divin'); avenge(); return 'dodge'; }
    if (combat && soft && !R.assaulting && R.guard > 0) { floatText('🛡️ Garde du Vide'); return 'dodge'; }
    if (combat && R.assaulting && R.wall) { floatText(`🧱 ${talentName('wallBtn')}`); return 'dodge'; }
    if (R.shield && !soft) { sfx('shield'); R.shield = Math.max(0, +R.shield - 1); floatText(R.shield ? `🛡️ Protégé (encore ${R.shield})` : '🛡️ Protégé'); avenge(); return 'dodge'; }
    if (R.assaulting && TL.assaultIn) n = n * (1 - TL.assaultIn);
    if (R.hcov > R.i && !perSec && (!soft || R.assaulting)) n *= .5;   // Appel des héros : il encaisse la moitié
    // Agilité : chance d'esquiver un coup (erreur ou assaut), jamais les dégâts qui coulent (poison, gaz…)
    if (combat && !perSec && (!soft || R.assaulting) && Math.random() < dodgeChance(c)) { setTimeout(() => floatText('💨 Esquive (Agilité)'), 120); return 'dodge'; }
    // Oreille fine (Elfe de la nuit) : en alerte depuis la dernière écoute réussie, jusqu'au prochain coup
    if (combat && !perSec && (!soft || R.assaulting) && R.alert && race === 'nightelf') { R.alert = false; if (Math.random() < ELF_DODGE) { R.elfOk = (R.elfOk || 0) + 1; setTimeout(() => floatText('👂 Oreille fine : tu l\'as entendu venir'), 120); return 'dodge'; } rehudSoon(); }
    if (forms && R.form === 'bear' && !perSec) n *= 1 - Math.min(.6, (BEAR_IN + (TL.bearIn || 0)) * (1 + MA.v));
    R.hitN = Math.round((perSec ? Math.round(n * Math.sqrt(K)) : sc(n)) * (1 - Math.min(.5, TL.dmgIn))); R.hp = Math.max(0, R.hp - R.hitN); sfx('hit');   // hitN : le chiffre affiché est le vrai
    if (combat && !soft) { document.body.classList.remove('hit'); void document.body.offsetWidth; document.body.classList.add('hit'); }
    const hb = $('.bar.hp i'); if (hb) hb.style.width = R.hp / R.hpMax * 100 + '%';
  }

  const hitText = (t, ms) => { const v = R.hitN; setTimeout(() => floatText(`${t} −${v}`.trim()), ms); };
  function rehudSoon() { setTimeout(() => { if (!R.dead) rehud(); }, 0); }
  function useAbility() {
    if (PA.includes('bare') || mid === 'silence' || (mid === 'edict' && R.ed === 2) || fxOn('curse', 2)) return;
    const ab = k.ability;
    // le son du pouvoir, joué seulement s'il peut partir
    const ready = ab.kind === 'rage' ? R.rage >= (ab.cost || 100) : ab.kind === 'energy' ? R.energy >= (ab.cost || 60) : R.charges > 0;
    if (ready) sfx(ab.icon === 'fire' ? 'fire' : ab.id === 'polymorph' ? 'frost' : ab.id === 'layhands' ? 'shield' : ab.id === 'imp' || ab.icon === 'fear' || ab.icon === 'w_skull' ? 'shadow' : ab.heal && !ab.dmg || ab.id === 'flashheal' ? 'heal' : ab.kind === 'rage' || ab.kind === 'energy' ? 'crit' : 'spell');
    const shieldUp = () => { if (ab.shield && ab.id !== 'layhands') R.shield = (+R.shield || 0) + ab.shield; };
    if (ab.id === 'aimed' && R.charges > 0) { if (R.aim) return toast('Ta flèche est déjà encochée : réponds !'); R.charges--; R.aim = true; floatText('🎯 Tu vises…'); }
    else if (ab.id === 'heroic' && R.rage >= (ab.cost || 100)) { if (R.api.elim(ab.elim || 2)) { R.rage -= ab.cost || 100; shieldUp(); floatText(`${ab.name} !`); } else toast('Pas de mauvaise réponse à éliminer ici.'); }
    else if (ab.id === 'imp' && R.charges > 0) { if (R.api.elim(ab.elim || 1)) { R.charges--; floatText('😈 Diablotin !'); } else toast('Ton diablotin ne peut rien faire ici.'); }
    else if (ab.id === 'flashheal' && R.charges > 0) { if (R.hp >= R.hpMax) return toast('Tes points de vie sont déjà au maximum.'); R.charges--; R.hp = Math.min(R.hpMax, R.hp + Math.round(R.hpMax * (ab.heal || .35) * healK())); sfx('lvl'); floatText(`✨ ${ab.name}`); }
    else if (ab.id === 'eviscerate' && R.energy >= (ab.cost || 60)) { R.energy -= ab.cost || 60; R.bossHP = Math.max(0, R.bossHP - 3); sfx('hit'); floatText(`${ab.name} ! −3`); if (R.bossHP <= 0) { rehud(); return setTimeout(() => end(true), 500); } }
    else if (ab.id === 'layhands' && R.charges > 0) { R.charges--; R.shield = (+R.shield || 0) + (ab.shield || 1); if (ab.heal) R.hp = Math.min(R.hpMax, R.hp + Math.round(R.hpMax * ab.heal)); floatText(`🛡️ ${ab.name}`); }
    else if (ab.id === 'glyph' && R.charges > 0) {
      // sort forgé par le glyphe du début de combat (Mage Arcanes) : Feu, Givre, Arcane, ou Projectile mineur
      R.charges--; const g = R.glyph || {}, gold = g.m === 3, bits = [];
      const dmg = !g.tier ? 1 : g.tier === 'frost' ? 2 : gold ? 3 : 2;
      R.bossHP = Math.max(0, R.bossHP - dmg); bits.push(`−${dmg}`); sfx(g.tier === 'fire' ? 'fire' : g.tier === 'frost' ? 'frost' : 'hit');
      if (g.tier === 'frost') { R.noAss = Math.max(R.noAss, assEv * (gold ? 2 : 1)); bits.push(gold ? 'gelé 2 cycles' : 'gelé'); }
      if (g.tier === 'arcane' && R.api?.elim(1)) bits.push('une réponse effacée');
      floatText(`${g.tier ? GLYPHS[g.tier].spell : 'Projectile mineur'} ! ${bits.join(' · ')}`);
      if (R.bossHP <= 0) { rehud(); return setTimeout(() => end(true), 500); }
    }
    else if (ab.id === 'polymorph' && R.charges > 0) { R.charges--; shieldUp(); floatText(`🐑 ${ab.name} !`); if (ab.noClock) R.q[R.i].frozen = true; R.q.push(R.q[R.i]); R.q.splice(R.i, 1); return show(); }
    else if (ab.id === 'spell') {
      // sort de spécialisation : dégâts, soins, étourdissement, élimination selon la fiche
      const pay = ab.kind === 'rage' ? R.rage >= (ab.cost || 100) : ab.kind === 'energy' ? R.energy >= (ab.cost || 60) : R.charges > 0;
      if (!pay) return;
      if (!ab.dmg && ab.heal && R.hp >= R.hpMax) return toast('Tes points de vie sont déjà au maximum.');
      if (ab.kind === 'rage') R.rage -= ab.cost || 100; else if (ab.kind === 'energy') R.energy -= ab.cost || 60; else R.charges--;
      const bits = [];
      if (ab.dmg) { R.bossHP = Math.max(0, R.bossHP - ab.dmg); bits.push(`−${ab.dmg}`); sfx('hit'); }
      if (ab.heal) { const g = Math.min(R.hpMax - R.hp, Math.round(R.hpMax * ab.heal * healK())); R.hp += g; if (g) bits.push(`+${g} PV`); sfx('lvl'); }
      if (ab.stun) { R.skipAssault = true; bits.push('sonné'); }
      if (ab.later) R.swp.push(3);
      if (ab.elim) R.api?.elim(ab.elim);
      shieldUp();
      floatText(`${ab.name} ! ${bits.join(' · ')}`);
      if (R.bossHP <= 0) { rehud(); return setTimeout(() => end(true), 500); }
    }
    rehud();
  }
  // Refaire la bande du haut sans que rien ne saute : le chrono et le minuteur gardent leur avancée, les barres de vie glissent jusqu'à leur nouvelle valeur
  function rehud() {
    const h = $('.hud'); if (!h) return; if (cfg.rush) hold();
    const keep = $('[data-timer]', h)?.style.width, net = !$('.foot') && $('.stonet', h), BB = ['.bar.boss>i', '.bar.hp>i'], w = BB.map(x => { const i = $(x, h); return i && i.getBoundingClientRect().width / i.parentNode.getBoundingClientRect().width * 100; });
    h.outerHTML = hud(); const n = $('.hud'), tb = $('[data-timer]', n);
    if (keep && tb) tb.style.width = keep;
    if (net) { n.classList.add('hasbar'); n.prepend(net); }
    BB.forEach((x, j) => { const i = $(x, n), to = i?.style.width; if (!i || !(w[j] >= 0)) return; i.style.width = w[j] + '%'; i.getBoundingClientRect(); i.style.width = to; });
    $('[data-abc]')?.addEventListener('click', () => openAlphabet(me(), { current: cfg.abcNow })); $('[data-ab]')?.addEventListener('click', useAbility); $('[data-pot]')?.addEventListener('click', drink); $('[data-telim]')?.addEventListener('click', tElim); $$('[data-tb]').forEach(b => b.onclick = () => tbUse(b.dataset.tb)); $$('[data-form]').forEach(b => b.onclick = () => shiftTo(b.dataset.form)); $('[data-quit]').onclick = quit; }
  // Boutons de talents : [clé, icône, portée (combat ou donjon), effet, condition d'affichage]
  const pct = f => Math.round(R.hpMax * f);
  const TB = [
    ['ally', '⚔️', 'fight', () => { R.shield = (+R.shield || 0) + 1; R.bossHP = Math.max(0, R.bossHP - cfg.ally.hits); const l = cfg.ally.say[cfg.ally.n - R.ally] || cfg.ally.say[0]; R.ally--; sfx('crit'); allySay(l); return R.bossHP > 0 ? 0 : 'end'; }, () => R.ally > 0],
    ['sageBtn', '🔮', 'dungeon', () => { const it = R.q[R.i], h = (a2Mode(c) || 'classic') !== 'classic' ? '' : it.km?.q || it.km?.fr || it.km?.ctx || ''; if (!R.api?.elim(1) && !h) toast('Medivh ne voit rien à écarter ici.'); if (h && $('#ex')) $('#ex').insertAdjacentHTML('afterbegin', `<div class="mflag sage">🔮 Medivh : <span class="km">${esc(h)}</span></div>`); }],
    ['redeemBtn', '🕊️', 'dungeon', () => { const L = R.lastErr, x = R.q[L.i]; R.q.splice(R.i, 0, { ...x, _rd: Math.ceil(L.lost / 2), _recall: 0, _ex: 0, _back: 0, _st: 0 }); R.requeued.add(x.key); R.lastErr = null; return 'show'; }, () => R.lastErr?.lost > 0 && !R.q[R.i]?._rd],
    ['readBtn', '👁️', 'fight', () => { R.mute = Math.max(R.mute, TL.readBtn); mid = null; }, () => !!MID],
    ['jokerBtn', '🃏', 'stock', () => { if (!R.api?.elim(1)) { toast('Rien à écarter sur cette question.'); return; } c.her.jk.n--; R.jkB = R.bossN; }, () => (c.her?.jk?.n || 0) > 0 && R.jkB !== R.bossN],
    ['heroCall', '📯', 'dungeon', () => { R.mute = TL.heroCall; R.hcov = R.i + TL.heroCall; mid = null; R.bossHP = Math.max(0, R.bossHP - herV(c, 'call') / 2); floatText(`📯 ${c.faction === 'H' ? 'Thrall' : 'Bolvar'} : « ខ្ញុំមកជួយហើយ! »`); }, () => !!MID],
    ['c_antid', '🧪', 'fight', () => { c.bag.c_antid--; R.mute = 4; mid = null; floatText('🧪 Antidote : sa capacité se tait'); }, () => !!MID && c.bag.c_antid > 0],
    ['c_gren', '💣', 'fight', () => { c.bag.c_gren--; R.mute = 3; R.noAss = 3; mid = null; if (TL.school === 'gnome') R.api?.elim(1); if (TL.school === 'gobelin') R.bossHP = Math.max(0, R.bossHP - 1); sfx('bash'); }, () => c.bag.c_gren > 0],
    ['c_decoy', '🗿', 'fight', () => { c.bag.c_decoy--; R.shield = (+R.shield || 0) + 2; }, () => c.bag.c_decoy > 0],
    ['c_sheep', '🐑', 'fight', () => { c.bag.c_sheep--; R.bossHP = Math.max(0, R.bossHP - (TL.school === 'gobelin' ? 3 : 2)); sfx('bash'); }, () => c.bag.c_sheep > 0],
    ['wallBtn', '🧱', 'dungeon', () => { R.wall = true; }],
    ['divineBtn', '✨', 'dungeon', () => { R.invuln = 3; }],
    ['healthstone', '💚', 'dungeon', () => { R.hp = Math.min(R.hpMax, R.hp + pct(.4)); sfx('lvl'); }, () => R.hp < R.hpMax],
    ['judgeBtn', '⚖️', 'fight', () => { R.judge = 3; }],
    ['cometBtn', '☄️', 'fight', () => { R.mute = 3; R.noAss = 3; mid = null; }],
    ['rewindBtn', '⏪', 'fight', () => { const L = R.lastErr; R.hp = Math.max(R.hp, L.hp); R.errs = L.errs; R.q.splice(R.i, 0, R.q[L.i]); R.lastErr = null; return 'show'; }, () => !!R.lastErr],
    ['tapBtn', '🩸', 'fight', () => { R.hp = Math.max(1, R.hp - pct(.15)); R.charges++; }],
    ['conflagBtn', '🔥', 'fight', () => { R.hp = Math.max(1, R.hp - pct(.3)); R.bossHP = Math.max(0, R.bossHP - 3); sfx('hit'); }],
    ['guardBtn', '🛡️', 'fight', () => { R.guard = 3; }],
    ['demonBtn', '😈', 'fight', () => { R.demon = 4; }],
    ['silenceBtn', '🔇', 'fight', () => { R.mute = 3; mid = null; }, () => !!MID],
    ['infuseBtn', '💪', 'fight', () => { R.infuse = true; }],
    ['hymnBtn', '🎶', 'fight', () => { R.hp = Math.min(R.hpMax, R.hp + pct(.5)); R.bossHP = Math.min(R.bossMax, R.bossHP + 2); sfx('lvl'); }, () => R.hp < R.hpMax],
    ['adrenBtn', '⚡', 'fight', () => { R.adren = 5; }],
    ['wrathBtn', '🐺', 'fight', () => { R.wrath = 4; }],
    ['bashBtn', '🛡️', 'fight', () => { R.cast = false; $('.castbox')?.remove(); }, () => R.cast]];
  function tbOn([key, , scope, , cond]) { if (key === 'ally') return combat && !!cfg.ally && cond(); const lim = key === 'sageBtn' || key === 'redeemBtn' ? TL[key] : 1, used = scope === 'dungeon' && dungeonRun ? +DF[key] || 0 : R.tb[key] || 0; return combat && TL[key] && (scope === 'stock' || used < lim) && (!cond || cond()); }
  function allySay([km, fr]) { cfg.lines = { ...cfg.lines, ally: { km, fr } }; delete R.said?.ally; rsay('ally'); }
  function tbUse(key) {
    const t = TB.find(x => x[0] === key); if (!t || !tbOn(t)) return;
    if (key === 'ally') { t[3](); floatText(`⚔️ ${c.ng.rival.name} −${cfg.ally.hits}`); if (R.bossHP <= 0) { rehud(); return setTimeout(() => end(true), 500); } return rehud(); }
    if (t[2] === 'dungeon' && dungeonRun) DF[key] = (+DF[key] || 0) + 1; else R.tb[key] = (R.tb[key] || 0) + 1;
    const r = t[3](); if (key.startsWith('c_')) echoGad(key); sfx({ conflagBtn: 'fire', cometBtn: 'frost', silenceBtn: 'shadow', demonBtn: 'shadow', tapBtn: 'shadow', guardBtn: 'shadow', divineBtn: 'shield', wallBtn: 'shield', hymnBtn: 'heal', healthstone: 'heal' }[key] || 'spell'); floatText(`${t[1]} ${talentName(key)}`); saveLocal();
    if (R.bossHP <= 0) { rehud(); return setTimeout(() => end(true), 500); }
    if (r === 'show') return show();
    rehud();
  }
  // réminiscences de l'ingénieur : chaque gadget utilisé soigne, prépare un critique, ou ne s'use pas
  function echoGad(key) {
    if (TL.gadHeal && R.hp < R.hpMax) { const g = Math.min(R.hpMax - R.hp, pct(TL.gadHeal)); R.hp += g; setTimeout(() => floatText(`💨 ${echoPair(c).name} : +${g} PV`, 'heal'), 420); }
    if (TL.gadCrit) { R.nextCrit = true; if (TL.gadCrit > 1) R.bossHP = Math.max(0, R.bossHP - 1); setTimeout(() => floatText(`💥 ${echoPair(c).name} : prochain coup critique`), 420); }
    if (TL.gadKeep && Math.random() < TL.gadKeep) { c.bag[key]++; setTimeout(() => floatText(`✨ ${echoPair(c).name} : il resservira`), 420); }
  }
  function tElim() { if (R.tElim <= 0) return; if (R.api?.elim(1)) { R.tElim--; floatText(`🔍 ${talentName('elim')}`); rehud(); } else toast('Rien à éliminer sur cette question.'); }
  const HERK = { sage: 'sageBtn', redeem: 'redeemBtn', read: 'readBtn', joker: 'jokerBtn', call: 'heroCall' }, HERT = Object.fromEntries(combat ? herOwn(c).filter(t => HERK[t.id]).map(t => [HERK[t.id], t.id === 'read' ? 'Sa faiblesse' : t.name]) : []);
  function talentName(key) { return (talentsOf(c).find(t => t.fx[key]) || HERT[key] && { name: HERT[key] } || (DISH && (DISH.fx[key] || SUR?.[0] === key) ? DISH : null) || { name: { c_antid: 'Antidote', c_gren: 'Grenade', c_decoy: 'Leurre', c_sheep: 'Mouton explosif', elim: c.craft?.id === 'ench' ? 'Rune de clairvoyance' : 'Dragonnet', healLow: KIT.some(f => f.healLow) ? 'Baume camphré' : c.craft?.id === 'inge' ? 'Cœur de secours' : c.craft?.id === 'cout' ? 'Étoffe baumée' : 'Huile du phénix', double: echoPair(c)?.fx === 'double' ? echoPair(c).name : '' }[key] }).name || 'Talent'; }
  // effets qui durent quelques questions ; poison et Mot de l'ombre qui frappent plus tard
  function tick() {
    if (TL.glyphRecharge && R.glyph && !R.glyphRe && R.charges === 0 && R.bossHP > 0 && R.bossHP <= R.bossMax / 2) { R.glyphRe = true; R.charges = 1; setTimeout(() => floatText(`🔮 ${talentName('glyphRecharge')} : ton sort est de nouveau prêt`), 700); }
    ['invuln', 'mute', 'noAss', 'guard', 'demon', 'adren', 'wrath'].forEach(x => { if (R[x] > 0) R[x]--; });
    if (R.poisonT > 0 && --R.poisonT === 0 && R.bossHP > 1) { R.bossHP--; setTimeout(() => floatText(`🧪 ${talentName('poison')} −1`), 450); }
    R.swp = R.swp.map(n => n - 1); if (R.swp.includes(0) && R.bossHP > 1) { R.bossHP--; setTimeout(() => floatText("🌑 Mot de l'ombre −1"), 500); } R.swp = R.swp.filter(n => n > 0);
    if (R.spirit > 0 && --R.spirit === 0 && R.hp <= 0) { R.hp = 0; later(() => death(), 600); }
  }
  function drink() {
    const big = c.bag.potion2 > 0; if (PA.includes('dry') || R.potUsed || !(big || c.bag.potion > 0)) return;
    if (R.hp >= R.hpMax) return toast('Tes points de vie sont déjà au maximum.');
    R.pots = (R.pots || 0) + 1; R.potUsed = R.pots >= (c.craft?.id === 'alch' && craftTier(c) >= 1 ? 2 : 1); c.bag[big ? 'potion2' : 'potion']--; R.hp = Math.min(R.hpMax, R.hp + Math.round(R.hpMax * (big ? .65 : .4) * (1 + TL.potion) * healK())); if (TL.wellLight && dungeonRun) DF.well = .2; sfx('lvl'); floatText('🧪 Potion de soins');
    if (combat && TL.potHit) { R.bossHP = Math.max(0, R.bossHP - TL.potHit); setTimeout(() => floatText(`🧪 ${echoPair(c).name} −${TL.potHit}`), 420); saveLocal(); rehud(); if (R.bossHP <= 0) setTimeout(() => end(true), 500); return; }
    saveLocal(); rehud();
  }
  async function quit() { if (await modal('<h2>Abandonner ?</h2><p>La progression de cette session sera perdue.</p>', [{ t: 'Continuer', c: 'ghost' }, { t: 'Abandonner' }, { t: 'Signaler un problème', c: 'ghost' }]).then(async r => { if (r === 2) await reportView(cfg.title); return r; }) === 1) leave(); }

  function answer(ok, info) {
    stopAll();
    if (R.dead) return; R.ansAt = R.i;
    $('#ex')?.classList.remove('faded', 'rooted', 'frozen', 'fogged', 'assaultq', 'critq');
    const it = R.q[R.i];
    R.last.push(ok || !!info.silent);
    if (R.cast) { R.cast = false; if (ok && !info.silent) R.countered = true; else { $('.castbox')?.classList.add('landed'); sigLand(true); } }
    // Assaut du boss : toutes les `ev` questions, la question est annoncée en rouge. Juste = assaut paré, faux = il frappe.
    // La vitesse n'entre jamais en jeu : on prend le temps de réfléchir.
    if (combat && cfg.lvl && !info.silent && !it._lb) {
      R.atk = (R.atk || 0) + 1;
      if (R.atk % assEv === 0) {
        if (R.prahok) { R.prahok = false; setTimeout(() => floatText('🤢 Haleine redoutable : le boss recule'), 260); }
        else if (R.skipAssault) { R.skipAssault = false; setTimeout(() => floatText('💫 Encore sonné : pas d\'assaut'), 260); }
        else if (R.noAss > 0) setTimeout(() => floatText('☄️ Gelé : pas d\'assaut'), 260);
        else if (ok) {
          R.assN++; R.warcry = false; sfx('shield');
          if (R.assCrit) {
            // assaut critique : la parade n'en arrête qu'une partie (les protections et l'esquive jouent comme pour un assaut)
            const n = assaultDmg(cfg.tier) * ASS_CRIT.parried * asK; R.assaulting = true; const r = hurt(n, true); R.assaulting = false;
            if (r === 'dodge') setTimeout(() => floatText('🛡️ Assaut critique paré !'), 260); else hitText('💥 Assaut critique paré à moitié', 260);
          } else setTimeout(() => floatText('🛡️ Assaut paré !'), 260);
          if (TL.parryGold) { c.copper += TL.parryGold; setTimeout(() => floatText(`💰 +${TL.parryGold} pc`), 700); }   // Amok royal d'Angkor
          if (TL.assaultAvoidRage) R.rage = Math.min(100, R.rage + TL.assaultAvoidRage);
          if (TL.riposte && R.bossHP > 1) { R.bossHP--; setTimeout(() => floatText(`⚔️ ${talentName('riposte')} −1`), 600); }
        }
        else if (TL.shadowStep && !R.stepUsed) { R.assN++; R.stepUsed = true; R.warcry = false; if (TL.assaultAvoidRage) R.rage = Math.min(100, R.rage + TL.assaultAvoidRage); setTimeout(() => floatText(`👤 ${talentName('shadowStep')} : assaut esquivé`), 260); }
        else if (R.iceB > 0) { R.assN++; R.iceB--; setTimeout(() => floatText('🧊 Barrière de glace : assaut absorbé'), 260); }
        else { R.assN++; const n = assaultDmg(cfg.tier) * (R.assCrit ? ASS_CRIT.missed : 1) * asK, hits = R.warcry ? 2 : 1; R.warcry = false; let landed = false; for (let h = 0; h < hits; h++) { R.assaulting = true; const r = hurt(n, true); R.assaulting = false; if (r !== 'dodge') { landed = true; hitText(`${R.assCrit ? '💥 Assaut critique' : '⚔️ Assaut'}${hits > 1 ? ' (cri de guerre)' : ''}`, 260 + h * 300); } else avoided(false); }
          if (landed) sfx('assault');
          if (landed && TL.assaultRage) R.rage = Math.min(100, R.rage + TL.assaultRage);
          if (landed && TL.frostArmor) { R.skipAssault = true; setTimeout(() => floatText(`🛡️ ${talentName('frostArmor')} : pas d'assaut au cycle suivant`), 600); } }
      }
    }
    if (combat && mid === 'slowpain' && !info.silent && (Date.now() - R.qt) / 1000 > R.limit) { hurt(M.dmg, true); hitText('🔍 Trop lent !', 200); }
    if (combat && mid === 'edict' && R.ed === 0 && !info.silent && (Date.now() - R.qt) / 1000 > R.limit) { hurt(12, true); hitText('📜 Trop lent !', 200); }
    if (combat && mid === 'root' && !M.dmg && !info.silent) {
      const was = R.stacks || 0; R.stacks = ok && !R.late ? Math.max(0, was - 1) : Math.min(M.max || 4, was + 1);
      if (R.stacks !== was) setTimeout(() => floatText(R.stacks > was ? `🐍 Venin ×${R.stacks}` : R.stacks ? `🐍 Le venin recule : ×${R.stacks}` : '🐍 Plus de venin'), 520);
    }
    if (combat && R.flag === 'gaze' && !R.gazeOff && !info.silent) { hurt(M.dmg, true); hitText('👁️ Trop tôt !', 200); }
    if (info.silent) { R.skipped++; R.i += info.skipNext ? 2 : 1; return R.i >= R.q.length ? (combat && R.bossHP > 0 ? refill() : end(true)) : show(); }
    R.seen.add(it.key); if (combat) askedNow(c, it.key);
    if (info.skipped) { R.skipped++; R.skipAudio++; }
    let crit = false, crus = false;   // crus : la Rune du Croisé vient de se charger, pour le coup d'après
    const dt = (Date.now() - R.qt) / 1000, firstTry = !R.requeued.has(it.key) && !info.skipped, wasMissed = R.missed.has(it.key);
    const ty = it.was || it.t, isVoc = VOCAB.includes(it.t), isWrite = ['t', 'd', 'o', 'w'].includes(ty), isListen = ['l', 'dlg', 'cv'].includes(it.t) || (it.t === 'd');
    if (ok && !info.skipped && ['mem', 'review'].includes(cfg.mode)) jokerTick(c);
    if (firstTry) { const m = memTouch(c, it, ok); if (m) R[m > 0 ? 'memUp' : 'memDown'] = (R[m > 0 ? 'memUp' : 'memDown'] || 0) + 1; }
    if (!info.skipped) { const X = RACE_XP[race]; if (ok && X && (X.fixed ? wasMissed || (cfg.mode === 'review' && !it.mem) : firstTry && X.types.includes(ty))) R.rx++; }
    const low = R.hp < R.hpMax * .75;   // Tête brûlée : la vie compte avant les soins de cette réponse
    if (ok) {
      if (!R.requeued.has(it.key) && !info.skipped) R.first++;
      R.missed.delete(it.key); // une question ratée puis réussie ne revient plus
      R.combo++; R.bestCombo = Math.max(R.bestCombo, R.combo); sfx('ok');
      if (combat && TL.crusRune && R.combo % 5 === 0) { R.hp = Math.min(R.hpMax, R.hp + Math.round(R.hpMax * .12)); crus = true; setTimeout(() => floatText('✨ Croisé : +12 % de points de vie, prochain coup critique'), 350); }
      if (!info.skipped) { mission(c, 'ok', { t: ty }); mission(c, 'combo', { combo: R.combo }); if (it.key?.includes('.g-')) mission(c, 'gram'); }
      if (R.imp) { R.imp = false; setTimeout(() => floatText('😈 Diablotin banni'), 500); }
      if (R.venom) { R.venom = 0; setTimeout(() => floatText('🐍 Le venin se dissipe'), 500); }
      if (it._lb) { R.hp = Math.round(R.hpMax * TL.lastBreath); setTimeout(() => floatText(`🌬️ Dernier souffle : +${R.hp} PV`, 'heal'), 300); }
      if (it._rd) { const g = Math.min(R.hpMax - R.hp, it._rd); if (g > 0) { R.hp += g; setTimeout(() => floatText(`🕊️ Parole rachetée +${g} PV`, 'heal'), 320); } }
      if (combat && R.hp < R.hpMax && !fxOn('cleave', 3) && !PA.includes('cold') && !it._lb) { const g = Math.min(R.hpMax - R.hp, Math.round((regenPV(c) * (TL.lowRegen && R.hp < R.hpMax / 2 ? 2 : 1) * (1 + (TL.grace || 0)) + R.rgn + (MA.fx === 'okHeal' ? R.hpMax * MA.v : 0) + R.hpMax * (TL.okHeal || 0)) * healK())); if (g > 0) { R.hp += g; setTimeout(() => floatText(`+${g} PV`, 'heal'), 420); } }
      if (combat && R.spirit > 0) { const g = Math.round(R.hpMax * .1); R.hp = Math.min(R.hpMax, R.hp + g); setTimeout(() => floatText(`👼 Esprit : +${g} PV`, 'heal'), 300); }
      if (combat) {
        // dons de race en combat
        if (race === 'human' && it.t === 'dlg') { if (R.hp < R.hpMax) { const g = Math.min(R.hpMax - R.hp, Math.round(R.hpMax * HUMAN_HEAL * healK())); R.hp += g; R.rg = (R.rg || 0) + g; setTimeout(() => floatText(`🤝 Diplomatie +${g} PV`, 'heal'), 340); } else if (!R.shield) { R.shield = 1; R.rsh = (R.rsh || 0) + 1; setTimeout(() => floatText('🤝 Diplomatie : bouclier'), 340); } }
        if (race === 'nightelf' && isListen) R.alert = true;
        if (race === 'gnome' && GRAM.includes(it.t)) {
          if (k.ability.kind === 'rage') R.rage = Math.min(100, R.rage + GNOME_RAGE); else if (k.ability.kind === 'energy') R.energy = Math.min(100, R.energy + GNOME_ENERGY);
          else if (k.ability.kind === 'charges' && (c.gears = (c.gears || 0) + 1) >= GNOME_EVERY) { c.gears = 0; R.gear = 1; R.charges++; R.rch = (R.rch || 0) + 1; }
          if (['rage', 'energy'].includes(k.ability.kind) || R.gear) setTimeout(() => floatText('⚙️ Esprit d\'ingénieur : pouvoir rechargé'), 340);
          R.gear = 0;
        }
        if (race === 'undead' && it._back && R.hp < R.hpMax) { const g = Math.min(R.hpMax - R.hp, Math.round(R.hpMax * UNDEAD_HEAL * healK())); R.hp += g; R.rg = (R.rg || 0) + g; setTimeout(() => floatText(`💀 Volonté des Réprouvés +${g} PV`, 'heal'), 340); }
        // Druide, forme d'Ours : une bonne réponse sur les mots soigne
        if (forms && R.form === 'bear' && formOf(it) === 'bear' && R.hp < R.hpMax) { const g = Math.min(R.hpMax - R.hp, Math.round(R.hpMax * BEAR_HEAL * (1 + MA.v) * healK())); R.hp += g; setTimeout(() => floatText(`🐻 +${g} PV`, 'heal'), 300); }
      }
      if (combat && TL.atone && wasMissed && R.hp < R.hpMax) { const g = Math.round(R.hpMax * TL.atone); R.hp = Math.min(R.hpMax, R.hp + g); setTimeout(() => floatText(`✨ Expiation +${g} PV`, 'heal'), 350); }
      if (combat && TL.crusader && !R.crusUsed && ['dlg', 'cv'].includes(it.t) && firstTry) { R.crusUsed = true; R.shield = (+R.shield || 0) + 1; setTimeout(() => floatText('🛡️ Bouclier du croisé'), 300); }
      if (mid === 'chain') R.chain = 0;
      if (R.wound) { R.wound = false; setTimeout(() => floatText('🩹 La plaie se referme'), 420); }
      if (mid === 'heat') R.heat = Math.max(0, (R.heat || 0) - M.cool);
      if (it._ex) R.forceCrit = true;
      if (R.flag === 'crystal') { R.cry = M.every; R.forceCrit = true; setTimeout(() => floatText('💎 Le bouclier tombe !'), 380); }
      if (mid === 'pack' && R.dogs > 0) { R.dogs--; setTimeout(() => floatText('🐕 Un molosse s\'enfuit'), 420); }
      if (mid === 'thorns') { hurt(M.n, true); hitText('🌵', 80); }
      if (combat) {
        if (it._st) { R.stolen = Math.max(0, (R.stolen || 0) - 1); R.forceCrit = true; setTimeout(() => floatText('📜 Mot repris !'), 380); rsay('back'); }
        if (it._recall) R.forceCrit = true;   // Réminiscence réussie : coup critique
        const critP = KCRIT + (TL.brash && low ? TL.brash : 0) + critChance(c) * (isWrite ? 1 + (TL.critWrite || 0) : 1) * (isListen ? 1 + (TL.critListen || 0) : 1) * (isVoc ? 1 + (TL.critVocab || 0) : 1) + (R.totem?.force || 0)
          + (race === 'dwarf' && isWrite ? (it.was ? .5 : 1) : race === 'troll' && isVoc && R.hp < R.hpMax ? 1 : 0)
          + (forms && R.form === 'cat' && formOf(it) === 'cat' ? (CAT_CRIT + (TL.catCrit || 0)) * (1 + MA.v) : 0);
        crit = !fxOn('stomp', 2) && R.bossHP > 1 && (Math.random() < critP || R.tOpen > 0 || R.forceCrit || R.nextCrit || (TL.execute && R.bossHP <= R.bossMax / 4) || (TL.quickCrit && dt < TL.quickCrit && !info.skipped));
        if (R.tOpen > 0) R.tOpen--;
        R.forceCrit = false;
        if (crit) setTimeout(() => sfx('crit'), 60);
        const back = mid === 'fireball' && !R.fbGone ? 1 : 0;
        R.noHit = false;
        if (mid === 'cleaver') R.cleave = (R.cleave || 0) + 1;
        const slow = (Date.now() - R.qt) / 1000 > R.limit;
        if (mid === 'stoneskin' && (R.bossHP > R.bossMax * 2 / 3) && slow) {
          R.noHit = true; crit = false; setTimeout(() => floatText('🪨 Trop lent : ça rebondit sur la pierre'), 120);
        } else if (R.hexTotem > 0) {
          R.hexTotem--; R.noHit = true; crit = false; setTimeout(() => floatText(R.hexTotem ? '🗿 Le totem encaisse' : '🗿 Totem brisé !'), 120);
        } else if (R.flag === 'shell' || (mid === 'taunt' && R.taunt)) {
          // la carapace (ou le ricanement de Targorr) encaisse le coup
          R.noHit = true; crit = false; const tw = R.flag === 'shell' ? '🐢 Ton coup rebondit' : `😤 ${bn} encaisse en ricanant`; R.taunt = false;
          setTimeout(() => floatText(tw), 120);
        } else if (mid === 'pylons' && R.pyl > 0) {
          R.pyl--; R.noHit = true; crit = false; setTimeout(() => floatText(M.what ? `🗿 Une ${M.what} se brise` : R.pyl ? '🗿 Un pylône s\'éteint' : '🗿 Tous les pylônes sont éteints !'), 120);
        } else if (mid === 'adds' && R.adds > 0) {
          R.adds--; R.noHit = true; crit = false; setTimeout(() => floatText('⚔️ Un renfort tombe'), 120);
        } else if (mid === 'crystal' && !(R.cry > 0)) {
          R.noHit = true; crit = false; setTimeout(() => floatText('🛡️ Intouchable : ton coup rebondit'), 120);
        } else if (mid === 'bubble' && R.bubble > 0) {
          // la bulle encaisse le coup ; elle éclate après M.hits bonnes réponses d'affilée
          R.bubble--; R.noHit = true; crit = false;
          setTimeout(() => floatText(R.bubble ? '🔮 La bulle se fissure' : '🔮 Bulle crevée !'), 120);
        } else R.bossHP = Math.max(0, R.bossHP - (crit ? 2 : 1) - back - (mid === 'adrenaline' ? 1 : 0));
        if (crit) R.nextCrit = false;   // critique promis (Rune du Croisé, Pyroclasme) : il attend un coup qui touche vraiment, jamais perdu contre une carapace ou étourdi
        if (crus) R.nextCrit = true;
        if (mid === 'crystal' && R.cry > 0) R.cry--;
        if (cfg.memories) { const n = Math.min(cfg.memories, Math.floor((1 - R.bossHP / R.bossMax) * (cfg.memories + 1))); if (n > R.mems) { R.mems = n; setTimeout(() => { if (!R.dead) rsay('m' + n); }, 420); } }
        if (mid === 'adds' && R.bossHP > 0) { const f = R.bossHP / R.bossMax, n = M.at.filter(a => f <= a).length; if (n > (R.addsN || 0)) { R.addsN = n; R.adds = M.n; setTimeout(() => floatText(`⚔️ ${M.say || 'Des renforts arrivent !'}`), 420); } }
        if (cfg.rl === 'art' && !R.rl && R.bossHP > 0 && R.bossHP <= R.bossMax / 2) { R.rl = 1; R.bossHP = Math.min(R.bossMax, R.bossHP + 2); rsay('rl'); setTimeout(() => floatText('🏺 Il se soigne : +2'), 420); }
        if (R.countered) { R.countered = false; sigCounter(); }
        if (mid === 'bubble' && !R.bubbled && R.bossHP > 0 && R.bossHP <= R.bossMax / 2) { R.bubbled = true; R.bubble = M.hits; setTimeout(() => floatText(`🔮 ${M.say || 'Doan s\'enferme dans une bulle !'}`), 400); }
        if (mid === 'nova' && M.join && !R.joined && R.bossHP > 0 && R.bossHP <= R.bossMax / 2) { R.joined = true; R.bossHP += M.join; R.bossMax += M.join; setTimeout(() => floatText(`🪓 Ruuzlu rejoint son chef ! +${M.join}`), 400); }
        if (mid === 'static') { R.streak = (R.streak || 0) + 1; if (R.charge && R.streak >= M.clear) { R.charge = 0; setTimeout(() => floatText('⚡ Charges dissipées'), 400); } }
        if (mid === 'zombies' && R.zombies) { R.zombies--; setTimeout(() => floatText('🧟 Un zombie s\'effondre'), 400); }
        if (mid === 'nova' && M.rez && !R.rezzed && R.bossHP > 0 && R.bossHP <= R.bossMax / 2) { R.rezzed = true; R.bossHP = Math.min(R.bossMax, R.bossHP + M.rez); setTimeout(() => floatText(`✨ Whitemane relève Mograine ! +${M.rez}`), 400); }
        if (back) setTimeout(() => floatText('🔥 Renvoyée ! −1'), 120);
        if (!R.noHit && R.bossHP > 0) {
          R.tOk++;
          // coups en plus des talents, chacun avec son nom à l'écran
          const bonus = [];
          if (TL.double && Math.random() < TL.double) bonus.push(['🌪️ ' + talentName('double'), 1]);
          if (MA.fx === 'echo' && Math.random() < MA.v) bonus.push(['⚡ ' + MA.name, 1]);
          if (crit && MA.fx === 'critBig' && Math.random() < MA.v) bonus.push(['🔥 ' + MA.name, 1]);
          if (TL.burp && Math.random() < TL.burp) { bonus.push(['🔥 Rot de feu !', 1]); sfx('burp', .22); R.burped = true; }   // Chili haleine-de-dragon
          if (TL.dot && R.tOk % TL.dot === 0) bonus.push(['💀 ' + talentName('dot'), 1]);
          // Orc : toutes les 3 bonnes réponses d'affilée ; Chasseur : familier et Tir visé ; Druide : forme de Sélénien
          if (race === 'orc' && ++R.orcN % ORC_EVERY === 0) { bonus.push(['🩸 Fureur sanguinaire', 1]); R.rhit = (R.rhit || 0) + 1; }
          if (c.cls === 'hunter') {
            const bite = [isVoc && ++R.vocN % (TL.petFast ? 2 : 3) === 0, MA.fx === 'bite' && Math.random() < MA.v, TL.petCrit && crit, R.wrath > 0].filter(Boolean).length;
            if (bite) { bonus.push(['🐺 ' + (R.wrath > 0 ? talentName('wrathBtn') : 'Morsure du familier'), bite]); R.bites += bite; if (TL.petHeal && R.hp < R.hpMax) { const g = Math.min(R.hpMax - R.hp, Math.round(R.hpMax * TL.petHeal * bite * healK())); R.hp += g; setTimeout(() => floatText(`🐺 +${g} PV`, 'heal'), 520); } }
            if (R.aim) { R.aim = false; bonus.push(['🎯 Tir visé', 2]); if (TL.aimBack && Math.random() < TL.aimBack) { R.charges++; setTimeout(() => floatText(`🏹 ${talentName('aimBack')} : charge rendue`), 640); } }
          }
          if (forms && R.form === 'moon' && formOf(it) === 'moon' && Math.random() < (MOON_P + (TL.moonK || 0)) * (1 + MA.v)) { bonus.push(['🌙 Colère de la lune', 1]); R.moonHit = (R.moonHit || 0) + 1; }
          // âme appelée dans le Gantelet : Poison (3 coups à +1), Rage (un coup triple)
          if (R.soulN > 0 && R.soul.id === 'poison') { R.soulN--; bonus.push(['🧪 Poison', 1]); }
          if (R.soulN > 0 && R.soul.id === 'rage') { R.soulN--; bonus.push(['🔥 Rage', 2]); }
          if (R.storm) { R.storm = false; bonus.push(['⚡ Frappe-tempête', 1]); }
          if (TL.seal && R.combo % TL.seal === 0) bonus.push(['⚖️ Sceau de justice', 1]);
          if (R.bet === R.i) bonus.push(['🎲 Pari gagné', 1]);
          if (R.judge > 0) { R.judge--; bonus.push(['⚖️ Jugement', 1]); }
          if (R.infuse) { R.infuse = false; bonus.push(['✨ Infusion de puissance', 2]); }
          if (R.demon > 0) bonus.push(['😈 Forme démoniaque', 1]);
          if (R.madReady) { R.madReady = false; bonus.push(['🌀 Folie', 1 + (TL.madnessDmg || 0)]); }
          if (crit && TL.firstCritX && !R.fc) { R.fc = true; bonus.push(['🗡️ Froide détermination', 1]); }
          const extra = bonus.reduce((a, b) => a + b[1], 0);
          if (extra) { R.bossHP = Math.max(0, R.bossHP - extra); bonus.forEach(([t, n], i) => setTimeout(() => floatText(`${t} −${n}`), 200 + i * 220)); }
          if (crit) {
            if (TL.critRage) R.rage = Math.min(100, R.rage + TL.critRage);
            const cH = (TL.critHeal || 0) + (TL.brash && low ? .05 : 0);   // Tête brûlée : sous la moitié, un critique soigne aussi
            if (cH && R.hp < R.hpMax) { const g = Math.round(R.hpMax * cH); R.hp = Math.min(R.hpMax, R.hp + g); setTimeout(() => floatText(`🩸 +${g} PV`, 'heal'), 260); }
            if (MA.fx === 'siphon' && R.hp < R.hpMax) { const g = Math.round(R.hpMax * MA.v * healK()); R.hp = Math.min(R.hpMax, R.hp + g); if (g) setTimeout(() => floatText(`💜 ${MA.name} +${g} PV`, 'heal'), 480); }
            if (TL.poison && !(R.poisonT > 0)) { R.poisonT = TL.poison; setTimeout(() => floatText('🧪 Empoisonné'), 300); }
          }
          if (TL.comboRage && R.combo % 3 === 0) R.rage = Math.min(100, R.rage + TL.comboRage);
          if (TL.pyro && ty === 'd' && firstTry) R.nextCrit = true;
          if (TL.stormStrike && isListen && firstTry) R.storm = true;
        }
        if (R.tHeal && R.hp < R.hpMax / 2) { const g = Math.round(R.hpMax * R.tHeal); R.tHeal = 0; R.hp = Math.min(R.hpMax, R.hp + g); setTimeout(() => floatText(`✨ ${talentName(TL.heal25 ? 'heal25' : 'healLow')} +${g} PV`, 'heal'), 300); }
        if (k.ability.kind === 'rage') R.rage = Math.min(100, R.rage + 25);
        if (k.ability.kind === 'energy') R.energy = Math.min(100, R.energy + 20 * (R.adren > 0 ? 2 : 1));
      }
      if (cfg.mode === 'review' && c.errors[it.key]) {
        c.errors[it.key]--; (c._rev = c._rev || []).push(it.key);
        if (c.errors[it.key] <= 0) {
          delete c.errors[it.key]; c._healed = (c._healed || 0) + 1;
          if (c.cls === 'warlock') { const n = 1 + (TL.shardK || 0); c.shards = (c.shards || 0) + n; setTimeout(() => floatText(`💜 +${n} fragment${n > 1 ? 's' : ''} d'âme`), 300); }   // passif du Démoniste
        }
      }
    } else {
      if (!combat && TL.streakSave && !R.streakSaved && R.combo > 0) { R.streakSaved = true; setTimeout(() => floatText('🔥 Ferveur : ta série tient'), 200); } else R.combo = 0;
      R.missed.add(it.key); sfx('ko'); R.orcN = 0;
      if (R.aim) { R.aim = false; setTimeout(() => floatText('🎯 La flèche se perd'), 520); }
      // Mort-vivant : la question ratée revient plus loin, une seule fois (jamais un document à relire en entier)
      if (mid !== 'steal' && !it._st && (race === 'undead' || combat && TL.atone) && it.key && !R.back.has(it.key) && !info.skipped && !['cv', 'r'].includes(it.t) && !it.mem && cfg.mode !== 'exam') { R.back.add(it.key); R.requeued.add(it.key); R.q.splice(combat ? Math.min(R.i + 4, R.q.length) : R.q.length, 0, { ...it, _back: 1, _recall: 0, _ex: 0, camo: 0 }); }
      if (it.key && !it.key.startsWith('script.')) c.errors[it.key] = 2;
      // pas de seconde chance dans la même série : la question ratée part dans la révision
      if (combat) {
        R.errs++;
        let dmg = ERR_DMG, tag = '';
        if (mid === 'weakness' || mid === 'drunk') dmg *= M.mult || (mid === 'drunk' ? 1.5 : 2);
        if (it._recall) { dmg += M.dmg; tag = '🌀 Trou de mémoire'; }
        if (mid === 'plague') { dmg = M.dmg; tag = '🤢'; }
        if (mid === 'enrage' && (R.bossHP <= R.bossMax / 2)) { dmg *= 2; tag = '😡'; }
        if (mid === 'chain') { dmg = M.steps[Math.min(R.chain, M.steps.length - 1)]; R.chain++; tag = '⚡'; }
        if (mid === 'frenzy') { dmg = 20 + M.step * (R.errs - 1); tag = '🐺'; }
        if (mid === 'stackpoison') { R.stacks++; tag = M.ic || '🐍'; }
        if (R.venom && R.fx.venomAt !== R.i) R.venom++;
        if (mid === 'cleaver') { dmg = M.base + M.step * (R.cleave || 0); R.cleave = 0; tag = '🔪'; }
        if (mid === 'crush') { const floor = Math.round(maxHP(c) * .5); R.hpMax = Math.max(floor, R.hpMax - sc(M.n)); R.hp = Math.min(R.hp, R.hpMax); tag = '🔨 Écrasé'; }
        if (mid === 'devour' && R.bossHP < R.bossMax) { R.bossHP = Math.min(R.bossMax, R.bossHP + (M.n || 1)); tag = M.say || '🟢 La flaque se régénère (+1 cran)'; }
        if (it._ex) { dmg += M.dmg; tag = '🎓 Recalé'; }
        if (mid === 'edict' && R.ed === 1) { dmg *= 2; tag = '📜'; }
        if (mid === 'taunt') R.taunt = true;
        // Mots volés (le Rival) : le mot raté lui appartient, jusqu'à ce qu'on le reprenne trois questions plus loin
        if (mid === 'steal' && !it._st) { R.stolen = (R.stolen || 0) + 1; tag = '📜 Mot volé'; R.requeued.add(it.key); R.q.splice(Math.min(R.i + 4, R.q.length), 0, { ...it, _st: 1, _back: 0, _recall: 0 }); }
        else if (it._st) { R.q.splice(Math.min(R.i + 4, R.q.length), 0, { ...it }); }
        if (cfg.lines && !R.said?.err) rsay('err');
        if (mid === 'pack' && R.dogs > 0) { dmg += M.dmg * R.dogs; tag = '🐕 Les molosses te mordent'; }
        if (mid === 'shrink') { if (R.small === R.i) { dmg *= 2; tag = '🔍'; } R.small = R.i + 1; }
        if (mid === 'ice') R.iced = R.i + 1;
        if (mid === 'bleed') { R.wound = true; tag = '🩸 Plaie ouverte'; }
        if (mid === 'zombies') { R.zombies = (R.zombies || 0) + 1; tag = '🧟 Un zombie sort de terre'; }
        if (mid === 'nova' && M.awaken) { R.awake = (R.awake || 0) + 1; tag = '🗿 Un gardien s\'éveille'; }
        if (mid === 'nova' && M.join && R.joined) { dmg *= 1.5; tag = '🪓'; }
        if (mid === 'static') { R.streak = 0; R.charge = (R.charge || 0) + 1; if (R.charge >= M.max) { R.charge = 0; dmg += M.dmg; tag = '⚡ Chaîne d\'éclairs !'; } }
        if (mid === 'paralyze') R.para = true;
        if (R.flag === 'molten') { dmg = M.dmg; tag = '🔥'; }
        if (R.flag === 'bomb') { dmg = M.bomb.dmg; tag = '💣'; }
        if (mid === 'nova' && M.critEvery && R.errs % M.critEvery === 0) { dmg *= 3; tag = '🗡️ Critique !'; }
        if (mid === 'nova' && M.healOnErr) { R.bossHP = Math.min(R.bossMax, R.bossHP + M.healOnErr); tag = '🩸 Le boss se soigne'; }
        if (mid === 'nova' && M.shrink) R.shrink = M.shrink;
        if (mid === 'bubble' && R.bubble > 0 && R.bubble < M.hits) { R.bubble = M.hits; tag = '🔮 Bulle réparée'; }
        if (R.errs === 1) dmg *= (TL.firstErr ? .5 : 1) * (1 - Math.min(.9, TL.firstCut || 0));
        if (R.demon > 0) { dmg *= 2; tag = '😈'; }
        if (R.bet === R.i) { dmg *= 2; tag = '🎲 Pari perdu'; }
        if (TL.madness) { R.mad++; if (R.mad >= TL.madness - (TL.madnessFast || 0)) { R.mad = 0; R.madReady = true; setTimeout(() => floatText('🌀 Folie chargée : frappe !'), 500); } }
        R.lastErr = { hp: R.hp, i: R.i, errs: R.errs - 1 };
        if (TL.dishFirstErr && R.errs === 1 && !info.landed) { dmg *= 1 - TL.dishFirstErr; setTimeout(() => floatText('🍲 Moustache de sage : dégâts réduits de moitié'), 400); }
        const wh = !cfg.rush && cfg.did && c.dflags?.did === cfg.did && c.dflags.ward > 0 && !info.landed && !it._lb;   // Déchiffreur : la stèle lue à la porte
        if (it._lb) { R.hp = 0; }
        else if (wh) { const wn = --c.dflags.ward; dmg = 0; setTimeout(() => floatText(`🪨 La stèle te protège (encore ${wn})`), 80); }
        else if (R.tIgn && !info.landed) { R.tIgn = false; if (TL.ignoreErr === 'dungeon' && dungeonRun) DF.ign = true; dmg = 0; setTimeout(() => floatText(`🛡️ ${talentName('ignoreErr')} : aucun dégât`), 80); }
        else if (!info.landed && hurt(dmg) !== 'dodge') hitText(tag, 80);   // un coup de signature tombé a déjà frappé
        if (R.lastErr) R.lastErr.lost = Math.max(0, R.lastErr.hp - R.hp);
        if (mid === 'deathword' && R.errs >= M.max && !wh) { R.hp = 0; setTimeout(() => floatText('💀 Parole de mort'), 80); }
      }
      $('#ex .ex')?.classList.add('shake');
    }
    if (combat) tick();
    const say = sayOf(it);
    const echo = () => speak(say, { voice: it.t === 'dlg' ? it.hv || 'f' : it.v || 'f' }), wait1 = R.burped; R.burped = false;
    if (say && ok && it.t !== 'cv' && !it.noEcho) wait1 ? setTimeout(() => { if ($('.foot.good')?.dataset.q === String(R.i)) echo(); }, 1150) : echo();   // rot de feu : la phrase attend la fin du rot.   // CO : l'écoute se relance seulement au bouton
    const ans = !ok ? answerText(it) : '';
    const foot = document.createElement('div');
    foot.className = 'foot ' + (ok ? 'good' : 'bad'); foot.dataset.q = R.i;
    const gr = !ok ? gramForItem(c, it) : null;
    // le sens en français : toujours après un dialogue ; en Hardcore assisté, aussi après une phrase dont la question était tout en khmer
    const mean = it.t === 'dlg' ? it.fr : a2Mode(c) !== 'assist' ? '' : it.t === 'g' ? it.fr : it.t === 'o' ? it._fr?.fr : '';
    foot.innerHTML = `<div class="inner"><div class="fb"><h3>${ok ? (crit ? `Coup critique ! <span class="small muted">(${D.classes.stats[mainStat(c)]})</span>` : PRAISE[Math.random() * PRAISE.length | 0]) : 'Raté…'}</h3>${ans ? `<div>Réponse : ${kmHTML(ans, fctx, it)}</div>` : ''}${info.note ? `<div class="small">${esc(info.note)}</div>` : ''}${mean ? `<div class="small muted trfr">« ${esc(mean)} »</div>` : ''}</div>${say ? `<button class="say" data-sayf>🔊</button>` : ''}<button class="btn" data-next>Continuer</button></div>`;
    document.body.append(foot);
    if (gr) foot.insertAdjacentHTML('beforeend', `<div class="inner"><button class="gramchip" data-gramf="${gr.id}">${icon('w_book', { frame: false, size: 16, color: 'var(--gold)' })} Rappel : ${kmProse(gr.title, true)}</button></div>`);
    $('[data-sayf]', foot)?.addEventListener('click', () => replay(it));
    $('[data-gramf]', foot)?.addEventListener('click', e => { e.stopPropagation(); openGrimoire(c, { focus: gr.id }); });
    if (combat) { rehud(); if (ok && !R.noHit) floatText(crit ? '−2 💥' : '−1'); if (ok && crit && !R.noHit && TL.sparks) forgeSparks(); }
    $('[data-next]', foot).onclick = () => {
      foot.remove();
      if (combat && R.hp <= 0 && !(R.spirit > 0)) return death();
      if (combat && R.bossHP <= 0) { R.i++; return end(true); }
      R.i++;
      if (R.i >= R.q.length) return combat ? (R.bossHP <= 0 ? end(true) : refill()) : end(true);
      show();
    };
  }

  // En combat, s'il reste des points de vie au boss mais plus de questions : d'abord des questions neuves de la réserve,
  // et seulement quand la réserve est vide, les questions ratées (puis tout le lot).
  // ni déjà répondue, ni dans la file, ni promise à un boss suivant du Gantelet
  function notYet(x) { return !R.seen.has(x.key) && !R.q.some(y => y.key === x.key) && !(cfg.rush || []).slice(R.bossN + 1).some(b => b.items.some(y => y.key === x.key)); }
  function refill() {
    const res = cfg.reserve || [], add0 = []; while (res.length && add0.length < R.bossHP) { const x = res.shift(); if (notYet(x)) add0.push(x); }
    let add = add0;
    if (!add.length) { const missed = cfg.items.filter(x => R.missed.has(x.key)); add = (missed.length ? missed : cfg.items).slice(0, R.bossHP); }
    R.q.push(...add.map(prep)); show();
  }

  async function death() {
    if (R.spirit > 0) { R.dead = false; return show(); }
    if (TL.spirit && dungeonRun && !DF.spirit) {
      DF.spirit = 1; R.dead = false; R.hp = 0; R.spirit = 3; sfx('lvl');
      await modal(`<h2>👼 ${esc(talentName('spirit'))}</h2><p>Tu continues en esprit : pendant 3 questions, rien ne te blesse, et chaque bonne réponse te ranime de 10 %. S'il ne te reste aucun point de vie ensuite, tu tombes pour de bon.</p>`, [{ t: 'Continuer en esprit' }]);
      return show();
    }
    if (TL.vanish && dungeonRun && !DF.van) {
      DF.van = 1; sfx('lvl');
      if (cfg.rush) { R.dead = false; R.hp = Math.round(R.hpMax * .25); await modal(`<h2>👤 ${esc(talentName('vanish'))}</h2><p>${c.cls === 'hunter' ? 'Tu tombes et tu ne bouges plus : le boss te croit mort.' : 'Tu t\'éclipses dans l\'ombre au dernier moment.'} Tu reviens au combat avec un quart de tes points de vie.</p>`, [{ t: 'Reprendre le combat' }]); return show(); }
      await modal(`<h2>👤 ${esc(talentName('vanish'))}</h2><p>${c.cls === 'hunter' ? 'Au dernier moment, tu tombes et tu ne bouges plus : le boss te croit mort.' : 'Au dernier moment, tu t\'éclipses dans l\'ombre : pas de mort.'} Le combat s'arrête ; tu le recommences quand tu veux, avec les points de vie que tu avais en y entrant.</p>`, [{ t: c.cls === 'hunter' ? 'Faire le mort' : 'Disparaître' }]);
      c.dhp = { did: cfg.did, hp: Math.max(1, cfg.hp0), t: Date.now() }; saveLocal(); return leave();
    }
    if (TL.phoenix && !(dungeonRun ? DF.phx : R.phx)) { if (dungeonRun) DF.phx = 1; R.phx = 1; R.dead = false; R.hp = Math.round(R.hpMax / 2); sfx('lvl'); saveLocal(); await modal(`<div class="center">${icon('e_orb', { size: 72, color: '#ff8000' })}</div><h2>Pierre philosophale</h2><p>La pierre s'illumine dans ta poche. Tu te relèves avec la moitié de tes points de vie.</p>`, [{ t: 'Reprendre le combat' }]); return show(); }
    if (R.tCheat) { R.tCheat = false; R.dead = false; R.hp = 1; sfx('lvl'); await modal(`<h2>❄️ ${esc(talentName('cheatDeath'))}</h2><p>Le coup aurait dû t'achever : tu restes debout avec 1 point de vie.</p>`, [{ t: 'Reprendre le combat' }]); return show(); }
    if (c.cls === 'shaman' && !PA.includes('bare') && (k.ability.id === 'reincarnation' || TL.reincarn) && !R.revived && !(dungeonRun && DF.rev)) { R.revived = true; if (dungeonRun) DF.rev = 1; R.dead = false; R.hp = Math.round(R.hpMax * (k.ability.revive || .3)); R.spirit = 0; sfx('lvl'); await modal(`<h2>🌩️ ${esc(k.ability.name)}</h2><p>Les esprits te ramènent au combat avec ${Math.round((k.ability.revive || .3) * 100)} % de tes points de vie.</p>`, [{ t: 'Reprendre le combat' }]); return show(); }
    if (TL.lastBreath && !(dungeonRun ? DF.lb : R.lb) && !R.q[R.i]?._lb) {
      const pool = [...(cfg.reserve || []), ...cfg.items].filter(x => ['c', 'g', 'l'].includes(x.t) && x.opts?.length > 1), x = pool.find(y => !R.seen.has(y.key)) || pool[0];
      if (x) { if (dungeonRun) DF.lb = 1; R.lb = 1; R.dead = false; R.hp = 0; R.mute = Math.max(R.mute, 2); R.noAss = Math.max(R.noAss, 2); sfx('gong'); saveLocal();
        await modal(`<h2>🌬️ Dernier souffle</h2><p>Tu tombes à genoux. Une seule question : juste, tu te relèves avec ${Math.round(TL.lastBreath * 100)} % de ta vie. Fausse, c'est fini.</p>`, [{ t: 'Répondre' }]);
        if (R.ansAt === R.i) R.i++; const y = prep(x); R.q.splice(R.i, 0, { ...y, _lb: 1 }); R.requeued.add(y.key); return show(); }
    }
    sfx('ko');
    listening(false); jingle('defeat');
    await modal(cfg.deathHTML ? cfg.deathHTML(R) : `<h2>Tu es mort…</h2><p>${esc(cfg.boss.name)} t'a vaincu. Ton esprit retourne au cimetière le plus proche. Révise un peu et retente ta chance !</p>${cfg.rush ? `<p class="small">🔥 Le Gantelet s'arrête au boss ${R.bossN + 1} sur ${cfg.rush.length}. Il faudra repartir du premier.</p>` : ''}${!cfg.rush && cfg.did && c.drun?.did === cfg.did && !c.drun.shown ? (c.drun.shown = 1, '<p class="small">🛡️ La traversée sans mourir est perdue pour cette fois : recommence au premier boss pour la retenter.</p>') : ''}${cfg.hp0 != null && !cfg.rush ? '<p class="small muted">Le gardien des âmes te rend tous tes points de vie.</p>' : ''}`, [{ t: 'Libérer l\'esprit' }]);
    cfg.onDeath?.(); saveLocal(); leave(false);
  }

  // Le Gantelet : le boss tombe, le suivant entre dans le même combat. PV, rage, énergie, combo et objets utilisés restent ;
  // tout ce qui appartenait à la capacité du boss vaincu s'efface.
  async function nextBoss() {
    if (R.trans) return; R.trans = true; stopAll(); listening(false); $$('.foot').forEach(f => f.remove());
    const prev = cfg.boss, n = ++R.bossN, B = cfg.rush[n];
    cfg.boss = B.boss; cfg.tier = B.tier; cfg.items = B.items; cfg.reserve = B.reserve; cfg.old = B.old; cfg.sortT = B.sortT;
    M0 = B.boss.mechanic || null; bn = B.boss.name; M = M0?.id === 'phases' ? M0.list[0] : M0; MID = M?.id; mid = MID;
    K = dmgK(cfg.lvl, cfg.tier) * paK; trOn = trNow(); fctx.translit = trOn;
    const ne = R.errs, soin = cfg.breath[ne] ? cfg.breath[ne] + TL.between : 0;   // le soin se mérite : 0 ou 1 erreur contre ce boss
    Object.assign(R, MECH0(), { lastErr: null, poisonT: 0, swp: [], glyphRe: false });
    R.hpMax = maxHP(c); const heal = Math.min(R.hpMax - R.hp, Math.round(R.hpMax * soin)); R.hp += heal;
    R.charges = Math.max(R.charges, charges0(), k.ability.id === 'glyph' ? 1 : 0); R.atk = atk0(); R.i0 = R.i;
    R.q = [...R.q.slice(0, R.i), ...B.items.map(prep)]; R.bossHP = R.bossMax = B.items.length;
    prefetchAudio(R.q.slice(R.i).flatMap(it => [sayOf(it), it.say, it.line]).filter(Boolean));
    await gauntletFx({ prev, next: B.boss, n, total: cfg.rush.length, souls: cfg.rush.map(x => x.soul), heal, errs: ne, did: cfg.did, desc: M0 ? mechDesc(M0, K) : '' });
    R.trans = false; if (!R.dead) show();
  }
  // Combat final du Gantelet : à la moitié de la vie du dernier boss, on appelle une âme. Il ne descend pas plus bas avant ce choix.
  const finale = () => cfg.rush && R.bossN === cfg.rush.length - 1, soulLeft = () => finale() && !R.soul && cfg.rush.some(x => x.soul), halfHP = () => Math.max(1, Math.ceil(R.bossMax / 2) - 1);
  const hold = () => { if (soulLeft() && R.bossHP < halfHP()) R.bossHP = halfHP(); };
  function soulStep() {
    if (!soulLeft() || R.bossHP > R.bossMax / 2) return false;
    hold(); soulCall(); return true;
  }
  async function soulCall() {
    R.trans = true; stopAll(); listening(false); $$('.foot').forEach(f => f.remove());
    const f = R.soul = await soulChoice({ did: cfg.did, boss: cfg.boss, souls: cfg.rush.filter(x => x.soul).map(x => ({ ...x.soul, from: x.boss.name, bi: x.boss.icon })) }); R.soulN = 0;
    if (f.id === 'silence') { R.mute = Math.max(R.mute, 3); R.noAss = Math.max(R.noAss, 3); }
    if (f.id === 'soin') { const g = Math.min(R.hpMax - R.hp, Math.round(R.hpMax * SOUL.heal)); R.hp += g; sfx('lvl'); setTimeout(() => floatText(`+${g} PV`, 'heal'), 500); }
    if (f.id === 'bouclier') { R.shield = (+R.shield || 0) + SOUL.shield; }
    if (f.id === 'poison' || f.id === 'ruse') R.soulN = 3; if (f.id === 'rage') R.soulN = 1;
    setTimeout(() => floatText(f.done), 300); R.trans = false; if (R.dead) return; if (R.i >= R.q.length) refill(); else show();
  }
  function end(win) {
    if (win && cfg.rush && R.bossHP > 0) return;   // un pouvoir et une réponse ont fini le même boss : une seule fin
    if (win && cfg.rush && R.bossN < cfg.rush.length - 1) return nextBoss();
    if (win && soulLeft()) { if (R.trans) return; hold(); soulStep(); return; }
    stopAll();
    const counted = R.seen.size - R.skipAudio;
    const pct = counted > 0 ? Math.min(1, (R.first + (TL.starGrace || 0)) / counted) : 1;
    if (win && combat && TL.impPact && k.ability.id === 'imp' && R.charges > 0) { R.hp = Math.min(R.hpMax, R.hp + Math.round(R.hpMax * TL.impPact * R.charges)); }
    const st = pct >= .9 ? 3 : pct >= .7 ? 2 : 1;
    saveLocal();
    document.body.classList.remove('in-run');
    cfg.onEnd({ win, hp: R.hp, stars: st, pct, combo: R.bestCombo, memUp: R.memUp, memDown: R.memDown, bonusCopper: R.bonusCopper, hasDlg: cfg.items.some(x => x.t === 'dlg'), listen: cfg.items.filter(x => ['l', 'd'].includes(x.t)).length, write: cfg.items.filter(x => ['t', 'd', 'o', 'w'].includes(x.t)).length, gram: cfg.items.filter(x => x.t === 'gram' || x.key?.includes('.g-')).length, errs: R.errs || 0, rx: R.rx, backN: R.back.size });
  }
  function leave() { stopAll(); R.dead = true; $$('.foot').forEach(f => f.remove()); document.body.classList.remove('in-run'); saveLocal(); if (cfg.onQuit) return cfg.onQuit(); tab = 'map'; hub(); }

  // début de combat : Corruption et Puits de lumière (donjon), puis les totems du Chaman
  if (combat && dungeonRun) {
    if (DF.corr) { DF.corr = 0; R.bossHP = Math.max(1, R.bossHP - 1); setTimeout(() => floatText('🦠 Corruption : le boss commence affaibli −1'), 600); }
    if (DF.well) { const g = Math.round(R.hpMax * DF.well); DF.well = 0; R.hp = Math.min(R.hpMax, R.hp + g); setTimeout(() => floatText(`✨ Puits de lumière +${g} PV`, 'heal'), 900); }
  }
  if (combat && k.ability.id === 'glyph') glyphStart().then(() => { if (!R.dead) show(); });
  else if (combat && TL.totems) pickTotems().then(show); else show();
  // Glyphe arcanique (Mage Arcanes) : tracer un glyphe au doigt forge le sort du combat. Facultatif, sans chrono.
  async function glyphStart() {
    R.charges = 1; R.glyph = { tier: null, m: 0 };
    if (TL.glyphRune && dungeonRun && DF.rune) { R.glyph = { tier: DF.rune, m: 3 }; DF.rune = 0; saveLocal(); setTimeout(() => floatText(`🔮 Rune gravée : ${GLYPHS[R.glyph.tier].spell} prête`), 600); return; }
    const ids = Object.keys(GLYPHS);
    app.innerHTML = hud() + '<div id="ex"></div>';
    const tier = await glyphPick(ids); if (!tier) return;
    const g = GLYPHS[tier], [target, label] = g.items[Math.floor(Math.random() * g.items.length)];
    const res = trOnly(c) ? await earOverlay(tier, g) : await writeOverlay({ mode: 'glyph', tier, target, label, retry: false, skipLabel: 'Renoncer (Projectile mineur)',
      title: `${icon(g.icon, { frame: false, size: 24, color: g.color })} Glyphe de ${g.name}`,
      resultNote: m => m >= 2 ? `✨ <b>${g.spell}</b> forgée : ${m === 3 ? g.gold : g.silver}.` : 'Le glyphe se dissipe : <b>Projectile mineur</b> (le boss perd 1 cran).' });
    if (!res.skipped && res.m >= 2) { R.glyph = { tier, m: res.m }; sfx('lvl'); if (res.m === 3 && TL.glyphRune && dungeonRun) { DF.rune = tier; saveLocal(); } }
  }
  // Le même glyphe pour qui n'écrit pas le khmer : trois mots à l'oreille, sans faute pour l'or, une faute pour l'argent
  function earOverlay(tier, g) {
    const n = { fire: [1, 1], frost: [2, 2], arcane: [3, 5] }[tier], sy = k => trSyl(translit(k)).length, all = [...new Set(wordUnits(c).flatMap(u => u.lexicon.map(l => l[0])))].filter(k => /^[ក-៓]+$/.test(k) && hasAudio(k)), L = all.filter(k => sy(k) >= n[0] && sy(k) <= n[1]), W = shuffle(L.length > 7 ? L : all).slice(0, 3);
    return new Promise(res => {
      const bg = document.createElement('div'); bg.className = 'glyphpick'; let k = 0, err = 0, wrong = false;
      const draw = () => {
        const w = W[k], t = translit(w), O = shuffle([t, ...shuffle((L.length > 7 ? L : all).map(translit).filter((x, i, a) => x !== t && a.indexOf(x) === i)).sort((a, b) => lev(a, t) - lev(b, t)).slice(0, 3)]); window.__azkEar = O.indexOf(t);
        bg.innerHTML = `<div class="gp-sheet"><div class="gp-head"><span class="gp-rune">${icon(g.icon, { frame: false, size: 38, color: g.color })}</span><h2>Glyphe de ${g.name}</h2><p>Mot ${k + 1} sur 3. Quel mot entends-tu ?</p></div><div class="center"><button class="say big" data-re aria-label="Réécouter">${icon('speaker', { frame: false, size: 34 })}</button></div><div class="gp-ear">${O.map((o, i) => `<button class="btn ghost" data-o="${i}">${esc(o)}</button>`).join('')}</div><div class="gp-foot"><p>${err ? `${err} erreur${err > 1 ? 's' : ''}` : 'Aucune erreur'}</p><button class="btn ghost small" data-skip>Renoncer (Projectile mineur)</button></div></div>`;
        $('[data-re]', bg).onclick = () => speak(w); $('[data-skip]', bg).onclick = () => { bg.remove(); res({ skipped: true }); }; setTimeout(() => speak(w), 250);
        $$('[data-o]', bg).forEach(b => b.onclick = async () => {
          if (O[+b.dataset.o] !== t) { if (!wrong) err++; wrong = true; b.disabled = true; sfx('ko'); return; }
          b.classList.add('ok'); sfx('spell'); wrong = false; $$('[data-o]', bg).forEach(x => { x.disabled = true; }); await new Promise(r => setTimeout(r, 450));
          if (++k < W.length) return draw(); bg.remove(); const m = Math.max(1, 3 - err); setTimeout(() => floatText(m >= 2 ? `✨ ${g.spell} (${m === 3 ? 'or' : 'argent'})` : 'Projectile mineur'), 400); res({ m });
        });
      };
      document.body.append(bg); draw();
    });
  }
  // Fenêtre des glyphes : trois cartes à toucher (une par école), chacune avec son médaillon et ce qu'elle rapporte
  function glyphPick(ids) {
    return new Promise(res => {
      const bg = document.createElement('div'); bg.className = 'glyphpick';
      const up = s => s[0].toUpperCase() + s.slice(1);
      bg.innerHTML = `<div class="gp-sheet"><div class="gp-head"><span class="gp-rune">${icon('sp_glyph', { frame: false, size: 38, color: '#e3d2ff' })}</span><h2>Glyphe arcanique</h2><p>${trOnly(c) ? 'Choisis une école, écoute trois mots, et retrouve chacun à sa prononciation.' : 'Choisis une école, mémorise le modèle 4 secondes, puis trace-le de mémoire.'}</p></div>
        <div class="gp-cards">${ids.map(id => { const g = GLYPHS[id]; return `<button class="gp-card" data-glyph="${id}" style="--gc:${g.color}"><span class="gp-ico">${icon(g.icon, { frame: false, size: 34, color: g.color })}</span><span><span class="gp-name"><b>${g.name}</b><span>${trOnly(c) ? { fire: 'des mots courts', frost: 'des mots de deux syllabes', arcane: 'des mots plus longs' }[id] : g.what}</span></span><div class="gp-spell">${g.spell}</div><div class="gp-fx"><div class="ag"><i>Argent</i> ${up(g.silver)}</div><div class="or"><i>Or</i> ${up(g.gold)}</div></div></span></button>`; }).join('')}</div>
        <div class="gp-foot"><p>Bronze, ou si tu passes : Projectile mineur (1 cran).</p><button class="btn ghost small" data-glyph="">Passer</button></div></div>`;
      bg.addEventListener('click', e => { const b = e.target.closest('[data-glyph]'); if (!b) return; if (b.dataset.glyph) sfx('spell'); bg.remove(); res(b.dataset.glyph || null); });
      document.body.append(bg);
    });
  }
  async function pickTotems() {
    const pw = 1 + (TL.totemK || 0), n = Math.min(2, TL.totems), T = [
      { id: 'force', name: 'Totem de Force', d: `+${5 * pw} % de critique` }, { id: 'stone', name: 'Totem de Peau de pierre', d: `−${6 * pw} % de dégâts subis` },
      { id: 'wind', name: 'Totem du Vent', d: `+${3 * pw} secondes aux chronos` }, ...(TL.healTotem ? [{ id: 'heal', name: 'Totem guérisseur', d: `+${4 * pw} PV par bonne réponse` }] : [])];
    R.totem = {};
    for (let i = 0; i < n; i++) {
      const left = T.filter(t => !R.totem[t.id]);
      const pick = await modal(`<h2>${icon('totem', { frame: false, size: 28, color: '#3fb58a' })} Pose ${n > 1 ? `ton ${i ? 'second' : 'premier'} totem` : 'un totem'}</h2><p class="small muted">Il reste planté tout le combat.</p>`, left.map(t => ({ t: `${t.name} : ${t.d}` })));
      const t = left[pick] || left[0]; R.totem[t.id] = 1; sfx('totem');
      if (t.id === 'force') R.totem.force = .05 * pw; if (t.id === 'stone') TL.dmgIn = (TL.dmgIn || 0) + .06 * pw; if (t.id === 'wind') TL.time = (TL.time || 0) + 3 * pw; if (t.id === 'heal') R.rgn = 4 * pw;
    }
  }
}

/* ============ Examen final A1 : le Repaire de la Voile sanglante ============ */
// Quatre épreuves notées sur 25 comme au DELF A1, une par boss (data/exam/a1.json).
// Une tentative par jour, la meilleure note est gardée. Pas de mort : à chaque 3e erreur dans une épreuve,
// le boss lance sa capacité (−1 point, et la question suivante devient plus dure).
const examOf = (c, id = 'a1') => { c.exam = c.exam || {}; return c.exam[id] = c.exam[id] || { best: null, bestRooms: null, date: null, tries: 0, passed: false, tiers: [] }; };
const examOpen = c => !!D.exam && D.units.filter(isA1).every(u => unitDone(c, u));
const half = x => Math.round(x * 2) / 2;
const fmtPts = x => String(half(x)).replace('.', ',');
const RAID = { c: '#e05b4b', bg: '#3a1410', fx: 'mist' };
// l'examen A1 (la Voile sanglante) et l'examen A2 (Ahn'Qiraj) partagent les mêmes règles ; seuls changent les données et le décor
const EX = id => id === 'a2' ? D.exam2 : D.exam;
const exTheme = id => isPrep(id) ? PREP_T : id === 'a2' ? dungTheme('aq40') : RAID, exArt = id => isPrep(id) ? zoneArt('Marais des Chagrins', { tint: PREP_T }) : id === 'a2' ? gateArt(dungTheme('aq40'), 'aq40') : zoneArt('Baie-du-Butin');
const PREP_T = { c: '#a8b8ff', bg: '#181c3a', fx: 'rays' }, isPrep = id => /^p\d/.test(id);
const exTxt = id => isPrep(id) ? { room: 'Commencer', quit: 'Quitter la préparation ?', lose: 'Tu pourras la recommencer quand tu veux.' } : id === 'a2' ? { go: 'Franchir le mur du Scarabée', room: 'Entrer', quit: 'Quitter la cité ?', name: 'Ahn\'Qiraj, la cité aux visages · DELK A2', head: 'DELK A2 · Ahn\'Qiraj, la cité aux visages', icon: 'temple' }
  : { go: 'Monter à l\'abordage', room: 'À l\'abordage !', quit: 'Quitter le repaire ?', name: 'La Voile sanglante · DELK A1', head: 'DELK A1 · Repaire de la Voile sanglante', icon: 'pirateflag' };
let examForce = false;
// accès direct pour les tests : window.__azkExam(true) ignore la limite d'une tentative par jour
window.__azkExam = (force, id) => { examForce = !!force; examView(id); };
// distance d'édition, pour noter une dictée presque juste
function lev(a, b) {
  const m = [...a], n = [...b]; let p = Array.from({ length: n.length + 1 }, (_, j) => j);
  for (let i = 1; i <= m.length; i++) { const q = [i]; for (let j = 1; j <= n.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (m[i - 1] === n[j - 1] ? 0 : 1)); p = q; }
  return p[n.length];
}
// Part des points d'une question : 1 si juste ; une fiche compte case par case, une dictée presque juste rapporte une partie
function examScore(it, ok, info) {
  if (it.t === 'msg') return info.score || 0;
  if (ok) return 1;
  if (it.t === 'f') return info.score || 0;
  if (it.t === 'd' && info.typed) { const e = lev(ansKm(info.typed), ansKm(it.say)); return e <= 2 ? 2 / 3 : e <= 5 ? 1 / 3 : 0; }
  if ((it.t === 's' || it.t === 'p') && info.miss === 1) return .5;
  return 0;
}
function examSays(E = D.exam) {
  const out = new Set();
  Object.values(E.sujets).forEach(S => { S.co.forEach(d => d.lines ? d.lines.forEach(l => out.add(JSON.stringify([l.km, l.v]))) : (d.multi || [d]).forEach(x => out.add(JSON.stringify([x.say, d.v])))); S.pe.forEach(it => it.say && out.add(JSON.stringify([it.say, it.v || 'f']))); });
  return [...out].map(x => JSON.parse(x));
}
const examAudioMissing = E => examSays(E).filter(([s, v]) => !hasAudio(s, v)).length;
// Les questions d'une tentative : sujets A et B en alternance, structures tirées dans la réserve
function examItems(c, sj, E) {
  const S = E.sujets[sj], kmOn = a2Mode(c) && a2Mode(c) !== 'classic', QN = kmOn ? 'សំណួរ' : 'question', DN = kmOn ? 'ឯកសារ' : 'Document';
  const co = S.co.flatMap(d => d.multi
    ? d.multi.map((m, i) => ({ t: 'l', say: m.say, v: d.v, q: m.q, opts: m.opts, a: m.a, pts: m.pts, noAuto: true, noEcho: true, maxPlays: E.maxPlays || 3, docTitle: `${d.title} · ${kmOn ? QN : 'scène'} ${i + 1}/${d.multi.length}` }))
    // un document, plusieurs questions : toutes sur une page, lues avant l'écoute (comme la compréhension orale des leçons)
    : (() => { const lines = d.lines || [{ who: '', km: d.say, v: d.v }]; return d.qs.map(q => ({ t: 'cv', title: d.title, lines, say: d.say || d.lines.map(l => l.km).join(' '), v: d.v, q: q.q, opts: q.opts, a: q.a, pts: q.pts, noEcho: true, maxPlays: E.maxPlays || 3 })); })());
  const ce = S.ce.flatMap((d, n) => d.qs.map((q, i) => ({ t: 'r', doc: d.doc, q: q.q, opts: q.opts, a: q.a, pts: q.pts, docTitle: `${DN} ${n + 1} · ${d.doc.label} · ${QN} ${i + 1}/${d.qs.length}` })));
  const pe = S.pe.map(it => ({ ...it }));
  const pool = shuffle(E.sl.map(x => ({ ...x })));
  const sl = shuffle(Object.entries(E.slPick).flatMap(([t, n]) => pool.filter(x => x.t === t).slice(0, n))).map(x => ({ ...x, pts: E.slPts }));
  const all = { co, ce, pe, sl };
  Object.entries(all).forEach(([k, L]) => L.forEach((it, i) => { it.key = `exam.${E.id}.${k}.${i}`; L[i] = heroize(it, c.faction, c.sex); }));
  return all;
}

function examView(id = 'a1') {
  goPart(id);
  const c = me(), E = EX(id), X = examOf(c, id), T = exTxt(id);
  themeOn(exTheme(id), id === 'a2' ? 'aq40' : undefined); listening(false); setScene('raidlore');   // la présentation du raid a déjà sa musique
  const ready = X.date !== today() || examForce, miss = examAudioMissing(E);
  app.innerHTML = hudHTML(c) + `<div class="bprep"><div class="poster lone up">${exArt(id)}<div class="pshade"></div><button class="pback" data-back>‹ ${id === 'a2' ? 'Raids' : 'Carte'}</button><button class="pback r" data-xhelp aria-label="Règles">?</button><div class="pbody">${E.short ? `<b style="color:var(--gold);letter-spacing:.06em">${esc(E.short)}</b>` : ''}<h2>${esc(E.title)}</h2><p class="pvs">${esc(E.place || '')}</p></div></div>
    ${loreHTML(esc(E.intro), X.best == null)}${canonLore('exam-' + id)}
    ${X.best != null ? `<div class="panel cookhead"><div class="row" style="gap:14px">${ringHTML(X.best / 100, fmtPts(X.best), X.passed ? '#5fbf70' : '#ffb35a', 58)}<div class="grow"><b class="ctitle">Meilleure note : ${fmtPts(X.best)} / 100</b><div class="small muted">${X.tries} tentative${X.tries > 1 ? 's' : ''}${X.passed ? ' · <span class="ok">Admis</span>' : ''}</div></div></div></div>` : ''}
    <div class="btiles xrooms">${E.rooms.map((r, k) => `<div class="btl" style="--sc:${r.c}">${icon(r.icon, { size: 44, color: r.c, bg: r.bg })}<b>${esc(r.epreuve)}</b><span class="small muted">${esc(r.boss)}</span><em class="xpt">${X.bestRooms ? `<b>${fmtPts(X.bestRooms[k])}</b>` : '–'} / 25</em></div>`).join('')}</div>
    <h3>Récompenses</h3><div class="steps">${E.tiers.map(t => `<div class="stp ${X.tiers.includes(t.id) ? 'ok' : ''}"><span class="nd">${X.tiers.includes(t.id) ? okNd() : `${t.min}+`}</span><span class="grow"><b>${esc(t.mention)}</b><span class="small muted">${esc(t.reward)}</span></span></div>`).join('')}</div>
    ${miss ? `<p class="small" style="color:#ffb38a">🔇 ${miss} enregistrement${miss > 1 ? 's' : ''} de l'examen ne ${miss > 1 ? 'sont' : 'est'} pas encore généré${miss > 1 ? 's' : ''} : lance tools/gen_audio.py avant de passer l'épreuve.</p>` : ''}
    <div class="bstick"><button class="btn block pgo" data-go ${ready ? '' : 'disabled'}>${ready ? T.go : 'Reviens demain pour une nouvelle tentative'}</button></div></div>`;
  wireLore();
  $('[data-xhelp]').onclick = () => modal(`<h2>Règles</h2><ul class="how"><li>Une tentative par jour ; ta meilleure note est gardée.</li><li>Pas de mort, pas de potion, pas de pouvoir de classe : seulement ton khmer.</li><li>À la 3e erreur dans une épreuve, le boss lance sa capacité : −1 point, et la question suivante devient plus dure. Puis de nouveau à la 6e…</li><li>Après chaque réponse, tu vois si elle est juste ; les notes ne tombent qu'à la fin.</li><li>Quitter en cours de route compte comme la tentative du jour.</li><li>Chaque palier de récompense ne se gagne qu'une fois. Comme au DELF, une épreuve sous 5 points sur 25 est éliminatoire.</li></ul>`, [{ t: 'Fermer' }]);
  $('[data-back]').onclick = () => { themeOff(); if (id === 'a2') return a2View(); tab = 'map'; hub(); scrollTo(0, 0); };
  $('[data-go]').onclick = () => { examForce = false; runExam(c, id); };
  scrollTo(0, 0);
}

async function runExam(c, id = 'a1') {
  goPart(id); setA2Run(false); setScene('raidlore');
  const E = EX(id), X = examOf(c, id), sj = X.tries % 2 ? 'B' : 'A';
  X.date = today(); X.tries++; saveLocal(); // la tentative compte dès l'entrée
  const items = examItems(c, sj, E), rooms = {};
  for (const [ri, room] of E.rooms.entries()) {
    const r = await examRoom(c, E, room, ri, items[room.id]);
    if (!r) { document.body.classList.remove('in-run'); saveLocal(); return examView(id); }
    rooms[room.id] = r;
  }
  document.body.classList.remove('in-run');
  examEnd(c, E, sj, rooms);
}

function examRoom(c, E, room, ri, list) {
  const T = exTxt(E.id), nR = E.rooms.length, A = room.abil;
  const trX = !!c.opts.translit && a2Mode(c) !== 'hard', fctx = { translit: trX, fac: v => fac(c, v) };
  if (trX) list = list.map(it => (it.t === 'd' ? { ...easyItem(it), pts: it.pts } : it));   // avec la translittération, aucune épreuve ne demande de taper en khmer
  trSoftOn(c);
  const R = { i: 0, pts: 0, errs: 0, lost: 0, timed: false, answered: false, tm: [] };
  const stop = () => { R.tm.forEach(t => { clearTimeout(t); clearInterval(t); }); R.tm = []; };
  const typing = it => ['t', 'd', 'f'].includes(it.t);
  return new Promise(async done => {
    themeOn(room); listening(false); setScene('raidlore');   // le récit de la salle : musique de raid
    await modal(`${headArt(exArt(E.id), esc(room.boss), nR > 1 ? `Épreuve ${ri + 1} / ${nR} · ${esc(room.place)}` : esc(room.place), `<span class="mico">${icon(room.icon, { size: 52, color: room.c, bg: room.bg })}</span>`)}<p>${esc(room.story)}</p><div class="mech"><b>${esc(room.epreuve)}</b> · 25 points · ${list.length} questions<br><span class="small">${esc(room.rule)}</span></div><div class="mech"><b>${esc(A.name)}</b> : ${esc(A.desc)}</div>`, [{ t: T.room }]);
    setScene(room.id === 'co' ? 'exam' : 'raid'); listening(room.id === 'co');   // l'épreuve commence : silence
    document.body.classList.add('in-run');
    prefetchAudio(list.map(it => it.say).filter(Boolean));
    // temps laissé après la 3e erreur : même règle que les boss (js/clock.js), jamais moins que le temps de tout lire
    const secOf = it => {
      let w = it;   // une conversation : toutes ses questions sont sur la même page, on les compte ensemble
      if (it.t === 'cv') { const g = list.slice(R.i).filter(x => x.t === 'cv' && x.say === it.say); w = { ...it, q: g.map(x => x.q).join(' '), opts: g.flatMap(x => x.opts) }; }
      if (A.id === 'spray') return Math.max(A.sec, fadeIn(w));
      if (A.id === 'stone') return Math.max(it.t === 'f' ? A.sec : Math.round(A.sec * .75), calm(w));
      return Math.max(A.sec, clock(w));
    };
    const hud = it => `<div class="hud exhud"><div class="row"><button class="btn ghost small" data-quit>✕</button><div class="grow"><div class="small row" style="gap:6px">${icon(room.icon, { frame: false, size: 18, color: room.c })}<b>${esc(room.boss)}</b></div><div class="bar exbar"><i style="width:${R.i / list.length * 100}%"></i></div></div></div>
      <div class="row small exline"><span>${E.rooms.map((x, k) => `<i class="rdot ${k < ri ? 'done' : k === ri ? 'on' : ''}"></i>`).join('')} ${esc(room.epreuve)} · ${R.i + 1}/${list.length}</span><span class="grow"></span><span class="rage">${esc(A.name)} <b>${R.errs % 3}</b>/3</span></div>${R.timed && A.id !== 'spray' && A.id !== 'stone' ? `<div class="timer"><i data-timer></i></div>` : ''}</div>`;
    const show = () => {
      stop();
      const it = list[R.i]; window.__azkItem = it; window.__azkAnswer = ok => answer(it, ok); R.answered = false;
      app.innerHTML = hud(it) + '<div id="ex"></div><div style="height:140px"></div>';
      scrollTo(0, 0);
      $('[data-quit]').onclick = quit;
      if (it.t === 'msg') return (trX ? msgBuild : msgItem)(c, $('#ex'), it, E.id, (ok, info) => answer(it, ok, info));   // production écrite : pas de chrono
      renderItem($('#ex'), it, { ...fctx, peek: () => list.slice(R.i), done: (ok, info) => answer(it, ok, info) });
      if (!R.timed) return;
      const ex = $('#ex'), sec = secOf(it);
      const fail = info => { if (R.answered) return; $$('#ex button, #ex input').forEach(b => b.disabled = true); answer(it, false, info); };
      if (A.id === 'spray') {
        ex.insertAdjacentHTML('afterbegin', `<div class="mflag">${A.ico || '🌊'} ${esc(A.name)} : le document se brouille dans ${sec} s</div>`);
        R.tm.push(setTimeout(() => { if (R.answered) return; $('#ex')?.classList.add('docfade'); floatText(A.hit || '🌊 Les embruns brouillent le document'); }, sec * 1000));
        return;
      }
      // Regard de pierre : la pierre monte sur l'exercice ; chaque lettre tapée ou mot placé la fait reculer
      if (A.id === 'stone') {
        ex.insertAdjacentHTML('afterbegin', `<div class="mflag">🪨 ${esc(A.name)} : la pierre monte ! Écris pour la repousser.</div>`);
        const card = $('#ex .ex'); card.classList.add('stoned'); card.insertAdjacentHTML('beforeend', '<div class="stoneov" aria-hidden="true"></div>');
        const st = $('.stoneov', card); let left = sec;
        const draw = () => { st.style.height = `${Math.max(0, Math.min(100, (1 - left / sec) * 100))}%`; };
        const push = () => { if (R.answered) return; left = Math.min(sec, left + 1.5); draw(); st.classList.remove('crack'); void st.offsetWidth; st.classList.add('crack'); };
        card.addEventListener('input', push);
        card.addEventListener('click', e => { if (e.target.closest('.tile')) push(); });
        R.tm.push(setInterval(() => { if (R.answered) return; left -= .2; draw(); if (left <= 0) fail({ timeout: true, petrified: true }); }, 200));
        draw(); return;
      }
      const extra = A.id === 'broadside' ? `, et ${A.extra || 'la fumée cache les réponses'}` : A.id === 'check' ? A.extra || ' · ♞ gare au cavalier' : '';
      ex.insertAdjacentHTML('afterbegin', `<div class="mflag">⏳ ${esc(A.name)} : ${sec} secondes pour répondre${extra}</div>`);
      const bar = $('[data-timer]'); bar.style.transition = `width ${sec}s linear`;
      requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = '0%'; }));
      R.tm.push(setTimeout(() => fail({ timeout: true }), sec * 1000));
      // Bordée : le navire tangue, la fumée de canon cache les réponses ; trois tapes la chassent
      if (A.id === 'broadside') {
        sfx('hit'); floatText(A.hit || '💥 Bordée !');
        ex.classList.add('rock'); R.tm.push(setTimeout(() => $('#ex')?.classList.remove('rock'), 2400));
        const box = $('#ex .opts');
        if (box) {
          let taps = 3;
          box.insertAdjacentHTML('beforeend', `<button class="smokeov" data-smoke>${A.cover || '💨 Fumée de canon !'}<small>Tape 3 fois pour la chasser</small></button>`);
          const sb = $('[data-smoke]', box);
          sb.onclick = () => { taps--; sfx('hit'); sb.style.opacity = .4 + taps * .2; if (taps <= 0) sb.remove(); else sb.querySelector('small').textContent = `Encore ${taps} fois`; };
        }
      }
      // Échec au roi : au bout de 5 s, le cavalier de l'amiral saute et deux réponses changent de place
      if (A.id === 'check') R.tm.push(setTimeout(() => {
        if (R.answered) return;
        const box = ['.opts', '[data-bank]'].map(q => $(`#ex ${q}`)).find(b => b && b.children.length > 1);
        if (!box) return;
        const [a, b] = shuffle([...box.children]).slice(0, 2), ph = document.createElement('span');
        box.replaceChild(ph, a); box.replaceChild(a, b); box.replaceChild(b, ph);
        [a, b].forEach(x => { x.classList.remove('knight'); void x.offsetWidth; x.classList.add('knight'); });
        sfx('hit'); floatText(A.hit || '♞ Le cavalier saute !');
      }, 5000));
    };
    const answer = (it, ok, info = {}) => {
      if (R.answered) return; R.answered = true; stop();
      const part = examScore(it, ok, info);
      R.pts += it.pts * part;
      let trig = false;
      if (it.t === 'msg' ? part < .5 : part < 1) { R.errs++; if (R.errs % 3 === 0) { trig = true; R.lost++; } }
      R.timed = trig;
      sfx(ok ? 'ok' : 'ko');
      if (!ok) $('#ex .ex')?.classList.add('shake');
      const say = it.t === 'msg' || (it.t === 'cv' && it.lines?.length > 1) ? '' : sayOf(it);
      if (say && ok) speak(say, { voice: it.v || 'f' });
      const ans = !ok && it.t !== 'f' && it.t !== 'msg' ? answerText(it) : '';
      const head = ok ? PRAISE[Math.random() * PRAISE.length | 0] : info.petrified ? 'Pétrifié…' : info.timeout ? 'Trop tard…' : part > 0 ? 'Presque !' : 'Raté…';
      const foot = document.createElement('div');
      foot.className = 'foot ' + (ok ? 'good' : 'bad');
      foot.innerHTML = `<div class="inner"><div class="fb"><h3>${head}</h3>${ans ? `<div>Réponse : ${kmHTML(ans, fctx, it)}</div>` : ''}${info.note ? `<div class="small">${esc(info.note)}</div>` : ''}${trig ? `<div class="small abilhit">💥 ${esc(A.name)} ! −1 point${R.i + 1 < list.length ? `, et ${esc(A.next || 'la prochaine question sera chronométrée')}` : ''}.</div>` : ''}</div>${say ? `<button class="say" data-sayf>🔊</button>` : ''}<button class="btn" data-next>Continuer</button></div>`;
      document.body.append(foot);
      if (trig) { sfx('hit'); setTimeout(() => floatText(`💥 ${A.name}`), 60); }
      $('[data-sayf]', foot)?.addEventListener('click', () => replay(it));
      $('[data-next]', foot).onclick = () => { foot.remove(); R.i++; if (R.i >= list.length) finish(); else show(); };
    };
    const later = (f, ms) => setTimeout(f, ms);
    const finish = async () => {
      stop();
      await modal(`<div class="center">${icon(room.icon, { size: 56, color: room.c, bg: room.bg })}<h2>${esc(room.win || room.boss)}</h2><p class="small muted">${esc(room.epreuve)} : épreuve terminée. ${nR > 1 ? 'Les notes tomberont à la fin de l\'examen.' : ''}</p></div>`, [{ t: ri < nR - 1 ? 'Épreuve suivante' : 'Voir mes résultats' }]);
      done({ pts: Math.max(0, half(R.pts - R.lost)), errs: R.errs, lost: R.lost });
    };
    const quit = async () => {
      const r = await modal(`<h2>${T.quit}</h2><p>${T.lose || 'Ta tentative du jour sera perdue : tu pourras revenir demain.'}</p>`, [{ t: 'Rester', c: 'ghost' }, { t: 'Quitter' }]);
      if (r !== 1) return;
      stop(); $$('.foot').forEach(f => f.remove()); done(null);
    };
    show();
  });
}

async function examEnd(c, E, sj, res) {
  const id = E.id, T = exTxt(id), X = examOf(c, id);
  const rooms = E.rooms.map(r => res[r.id].pts), total = half(rooms.reduce((a, b) => a + b, 0));
  const passed = total >= 50 && rooms.every(p => p >= 5);
  // la meilleure note : une réussite passe avant un échec, même mieux noté (épreuve éliminatoire)
  const prev = X.best, better = prev == null || (passed && !X.bestPass) || (passed === !!X.bestPass && total > prev), first = X.tries === 1;
  if (better) { X.best = total; X.bestRooms = rooms; X.bestPass = passed; }
  X.last = { total, rooms, date: today(), sj };
  if (passed) X.passed = true;
  const hadTitle = examSuffix(c);
  const fresh = passed ? E.tiers.filter(t => total >= t.min && !X.tiers.includes(t.id)) : [];
  fresh.forEach(t => X.tiers.push(t.id));
  const mount = fresh.find(t => t.mount);
  if (mount) c.mount = mount.mount;
  const mention = passed ? [...E.tiers].reverse().find(t => total >= t.min).mention : '';
  // XP, pièces et objets sont mis de côté avant d'afficher le relevé : si l'app se ferme ici, ils arrivent à la prochaine ouverture
  const xp = Math.round(levelOf(c.xp).need * total / 100 * (first ? .8 : better ? .4 : .1));
  const loot = fresh.filter(t => t.item).map(t => t.item);
  const msg = [mount && `<span class="center" style="display:block">${mountPic(mount.mount, c.faction, 140)}</span>Nouvelle monture : <b>${esc(fac(c, D.bastion.mounts.find(m => m.id === mount.mount).name))}</b>. Tu la montes déjà (+${D.bastion.mounts.find(m => m.id === mount.mount).xp} % d'XP sur les quêtes).`,
    examSuffix(c) !== hadTitle && `On t'appelle désormais <b>${esc(titled(c))}</b>.`].filter(Boolean).join('<br>');
  X.itemsOk = 1; dueLive = true;
  c.due = { title: T.name, stars: !passed ? 1 : total >= 80 ? 3 : total >= 65 ? 2 : 1, xp, copper: Math.round(total * (better ? 20 : 5)), loot, msg };
  const why = total < 50 ? 'Il faut 50 points sur 100.' : 'Une épreuve sous 5 points sur 25 est éliminatoire, comme au DELF.';
  saveLocal();
  themeOn(exTheme(id), id === 'a2' ? 'aq40' : undefined); sfx(passed ? 'win' : 'ko');
  app.innerHTML = hudHTML(c) + `<div class="panel gold releve">${headArt(sceneArt = exArt(id), 'Relevé de notes', '', `<span class="mico">${icon(T.icon, { size: 52, color: exTheme(id).c, bg: exTheme(id).bg })}</span>`)}<p class="center small muted">${T.head} · sujet ${sj} · ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
    <table class="notes">${E.rooms.map((r, k) => `<tr class="${rooms[k] < 5 ? 'elim' : ''}"><td><b>${esc(r.epreuve)}</b><div class="small muted">${esc(r.boss)}${res[r.id].lost ? ` · ${esc(r.abil.name)} ×${res[r.id].lost}` : ''}</div></td><td class="n">${fmtPts(rooms[k])}<span class="muted"> / 25</span></td></tr>`).join('')}
    <tr class="tot"><td>Total</td><td class="n">${fmtPts(total)}<span class="muted"> / 100</span></td></tr></table>
    <div class="verdict ${passed ? 'ok' : 'ko'}">${passed ? 'Admis' : 'Non admis'}</div>
    ${passed ? `<p class="center">Mention <b>${esc(mention)}</b></p>` : `<p class="center small">${why}</p>`}
    ${!first && better ? `<p class="center small ok">Nouveau record ! (avant : ${fmtPts(prev)} / 100)</p>` : !better ? `<p class="center small muted">Ta meilleure note reste ${fmtPts(X.best)} / 100.</p>` : ''}
    ${fresh.length ? `<div class="list">${fresh.map(t => `<div class="tier got"><b>${t.min}+</b><div class="grow small">${esc(t.reward)}</div></div>`).join('')}</div>` : ''}
    <button class="btn block" data-ok style="margin-top:12px">${fresh.length ? 'Recevoir les récompenses' : 'Continuer'}</button></div>`;
  scrollTo(0, 0);
  await new Promise(r => $('[data-ok]').onclick = r);
  dueLive = false;
  await results(c.due);
  if (id === 'a2' && passed && !raidDone(c, 'aq40')) return cthunView();
  examView(id);
}

/* ============ Raids de niveau 60 (partie A2) ============ */
// data/raids.json : quête d'accès et questions inédites ; les boss sont dans data/wow/dungeons.json (raid: true).
const letterHoles = u => u.letter.lines.reduce((a, l) => a + l.split('[[').length - 1, 0);
const raidsAll = c => (D.raids || []).every(r => raidDone(c, r.id));
const raidsOpen = c => !!D.unitById['a2-12'] && unitDone(c, D.unitById['a2-12']);
const RAID_TYPES = { mots: ['c', 't', 's', 'e'], oral: ['l', 'dlg', 'd'], gram: ['g', 'o', 'e'], dire: ['dlg', 'o', 'c', 't'], tout: ['c', 'g', 'l', 'dlg', 'o', 'e', 's', 't', 'd'] };
// Questions d'un boss de raid : un tiers inédites (« + » : toutes les inédites d'abord), le reste tiré des évaluations des unités révisées.
// On ne revoit une question du raid qu'une fois le stock épuisé, et un combat ne demande pas trop d'écriture au clavier.
function drawRaid(u, b, n) {
  const c = me(), r = u.raid, plus = b.pool[0].endsWith('+'), T = RAID_TYPES[b.pool[0].replace('+', '')] || RAID_TYPES.tout;
  const order = L => unseenFirst(c, shuffle(spoken(L))).flat();
  const fresh = order(r.new.map((it, i) => ({ ...it, key: `${u.id}.n.x${i}` })).filter(it => T.includes(it.t)));
  const old = order(r.units.flatMap(id => [...(D.unitById[id]?.quests.flatMap(q => (q.exam || []).map((it, i) => ({ ...it, key: `${id}.${q.id}.x${i}` }))) || []), ...(act2(D.unitById[id]) ? baseExam(D.unitById[id]) : [])]).filter(it => T.includes(it.t)));
  const k = Math.min(fresh.length, plus ? n : Math.ceil(n / 3)), maxW = Math.ceil(n / 4);
  let w = 0; const items = [], rest = [];
  for (const it of [...fresh.slice(0, k), ...old, ...fresh.slice(k)]) { const wr = ['t', 'd'].includes(it.t); if (items.length < n && (!wr || w < maxW)) { items.push(it); if (wr) w++; } else rest.push(it); }
  return { items: shuffle(items), reserve: rest };
}
const setIdOf = (c, r) => r.set ? `${r.set}_${c.cls}` : null;
const fragsOf = c => c.tf = c.tf || { f: {} };
// première victoire sur un boss : la pièce du set de ta classe, et un fragment de la légendaire
function raidLoot(c, r, b, drops) {
  let m = '';
  const give = (sid, sl) => { const S = D.sets?.[sid], k = S?.items.find(x => item(x)?.slot === sl); if (k) { drops.unshift((c.ng ? 'n:' : '') + k); m += `<p>🛡️ <b class="q4">${esc(item(k).name)}</b> : une pièce du ${esc(S.name.replace('Set', 'set'))}.</p>`; } };
  if (b.set) give(setIdOf(c, r), b.set);
  if (b.set2) give(`t2_${c.cls}`, b.set2);
  if (b.frag) { const F = fragsOf(c), f = D.frags.find(x => x[0] === b.frag); if (f && !F.f[b.frag]) { F.f[b.frag] = 1; const n = Object.keys(F.f).length; m += `<p style="color:#ffb35a">⚡ Fragment de légende : <b>${esc(f[1])}</b> (${n}/${D.frags.length}).${n === D.frags.length ? ' Tout est réuni : va déchiffrer les inscriptions, dans la page des raids.' : ''}</p>`; } }
  return m;
}
const raidNext = (c, r) => { if (r.id === 'aq40') return ''; if (c.ng) return ' Un souvenir est revenu.'; const nx = (D.raids || []).find(x => raidOpen(c, x) && !raidDone(c, x.id)); return nx ? ` ${esc(nx.name)} t'attend.` : raidsAll(c) ? ' Le gong de Silithus peut sonner : Ahn\'Qiraj est ouvert.' : ''; };
// vignettes des raids, sous les unités de la partie A2
function raidsHTML(c) {
  if (!D.raids?.length) return '';
  const on = raidsOpen(c), nd = D.raids.filter(r => raidDone(c, r.id)).length + (raidDone(c, 'aq40') ? 1 : 0);
  const tile = (attr, id, code, name, st, tag) => `<button class="u3 rd ${st}" ${attr}>${gateArt(dungTheme(id), id)}<span class="u3s">${tag}</span><span class="u3t"><i>${esc(code)}</i><b>${esc(name)}</b></span></button>`;
  const lk = t => `<em class="lk">${icon('lock', { frame: false, size: 11, color: '#cfc4ae' })} ${t}</em>`;
  const T = D.raids.map(r => { const o = raidOpen(c, r), d = raidDone(c, r.id), bs = D.dungeons[r.id].bosses, k = bs.filter(b => bossDone(c, r.id, b)).length;
    return tile(o ? `data-raid="${r.id}"` : `data-rlock="${r.need === 'a2-12' ? (c.ng ? 'Rends d\'abord la douzième lettre.' : 'Termine d\'abord l\'unité A2-12.') : 'Termine d\'abord le Cœur du Magma et le Repaire d\'Onyxia.'}"`, r.id, r.code, r.name, d ? 'done' : o ? 'cur' : 'lock', d ? '<em>✓</em>' : o ? `<em class="go">${k}/${bs.length}</em>` : lk('niv. 60')); });
  const X = c.exam?.a2, xo = raidsAll(c), xd = raidDone(c, 'aq40');
  if (c.ng) { const o = raidReady(c, 'aq40'); T.push(tile(o ? 'data-raid="aq40"' : 'data-rlock="Le dernier duel d\'abord : on ne descend pas là-dessous tout seul."', 'aq40', 'Raid 5 · à deux', 'C\'Thun', xd ? 'done' : o ? 'cur' : 'lock', xd ? '<em>✓</em>' : o ? '<em class="go">Ouvert</em>' : lk('après le duel'))); }
  else if (D.exam2) T.push(tile(xo ? 'data-exam2' : 'data-rlock="Termine d\'abord les quatre raids : le gong ne sonnera qu\'après Nefarian."', 'aq40', 'Raid 5 · DELK A2', D.exam2.title, xd ? 'done' : xo ? 'cur' : 'lock', X?.best != null ? `<em>${fmtPts(X.best)}/100</em>` : xo ? '<em class="go">Ouvert</em>' : lk('examen')));
  const F = fragsOf(c), nf = Object.keys(F.f).length;
  return `<div class="mhead"><h2>Raids · niveau 60</h2><span class="small muted">${nd}/5</span></div><div class="u3g rdg">${T.join('')}</div>
    ${on || nf ? `<button class="tokline small tfl ${F.done ? 'ok' : ''}" data-tf>⚡ <span><b class="q5">Lame-tonnerre</b> : ${F.done ? 'forgée' : `${nf}/${D.frags.length} fragments`}</span></button>` : ''}
    ${c.ng ? (on ? '' : '<p class="small muted center">Les raids s\'ouvrent après la douzième lettre.</p>') : on ? wideBan('data-naxx', gateArt({ c: '#7ad8c8', bg: '#10201f' }, 'scholo'), 'Naxxramas', X?.passed && xd ? 'La nécropole descend du ciel… La Nouvelle Partie+ arrive.' : 'Fermé : la porte de la Nouvelle Partie+', false, '#7ad8c8') : '<p class="small muted center">Les raids s\'ouvrent une fois A2-12 terminée, au niveau 60.</p>'}`;
}
function wireRaids(c) {
  $$('[data-raid]').forEach(b => b.onclick = () => raidView(b.dataset.raid));
  $$('[data-rlock]').forEach(b => b.onclick = () => toast(b.dataset.rlock));
  $('[data-exam2]')?.addEventListener('click', () => examView('a2'));
  $('[data-tf]')?.addEventListener('click', () => legendView());
  $('[data-naxx]')?.addEventListener('click', () => modal(`<h2>Naxxramas</h2><p>La citadelle volante de Kel'Thuzad flotte au-dessus des Maleterres. Ses portes ne s'ouvrent qu'aux héros qui ont vaincu C'Thun… et qui acceptent de tout recommencer, en plus difficile.</p><p class="small muted">C'est l'entrée de la Nouvelle Partie+, qui sera la prochaine étape de l'aventure.</p>`, [{ t: 'Fermer' }]));
}
function raidView(id) {
  const u = raidUnit(id), r = u.raid, d = D.dungeons[id], t = dungTheme(id) || {}, c = calmC(me());
  setScene('dungeon'); setA2Run(false); goPart('a2'); themeOn(t, id);
  if (c.ng && !raidReady(c, id)) { tab = 'map'; return hub(); }
  if (!r.quest && !raidReady(c, id)) return examView('a2');
  const ok = raidReady(c, id), st = c.stars[`${u.id}.acc`] || 0, k = d.bosses.filter(b => bossDone(c, id, b)).length; let prev = true;
  app.innerHTML = hudHTML(c) + `<div class="poster lone up">${gateArt(t, id)}${fxCanvas(id, t)}<div class="pshade"></div><button class="pback" data-back>← Raids</button><div class="pbody"><h2 style="color:${t.c || ''}">${esc(d.name)}</h2><p class="pvs">${esc(d.where)} · ${esc(c.ng ? r.revise.replace(/Unités A2-0?(\d+) à A2-0?(\d+)/, 'Lettres $1 à $2').replace(/មេរៀន A2-0?(\d+) ដល់ A2-0?(\d+)/, 'សំបុត្រ $1 ដល់ $2') : r.revise)}</p>${pipsHTML(d.bosses.map(b => bossDone(c, id, b) ? true : null), d.bosses.length)}</div></div>
    ${loreHTML(esc(d.story), !k)}${canonLore('dung', id)}
    ${r.set ? setCard(c, 'hero', setIdOf(c, r)) : ''}
    ${ok ? herDoorHTML(c, id, u) + bandageHTML(c, id, maxHP(c)) + dungeonFoodHTML(c) : ''}
    ${ok ? regionHTML(c, u) : ''}
    <div class="steps">${!r.quest || c.ng ? '' : stepHTML('data-acc', { nd: st ? okNd() : icon('quest', { frame: false, size: 22, color: '#ffd24a' }), st: `big ${st ? 'ok' : 'now'}`, col: '#ffd24a', tag: 'Quête d\'accès', title: esc(r.quest.title), sub: `${esc(fac(c, r.quest.giver))} · ${r.quest.items.length} questions`, right: st ? starsHTML(st) : '' })}
    ${d.bosses.map((b, i) => { const done = bossDone(c, id, b), open = ok && prev; prev = done;
      return stepHTML(`data-b="${i}"`, { nd: done ? bossNd(id, b, '#ffd24a') : bossNd(id, b, open ? t.c || '#e05b4b' : 'var(--muted)'), st: `big ${done ? 'ok' : open ? 'now' : 'off'}`, col: t.c || '#e05b4b', dis: !open, title: esc(b.name), sub: `${esc(b.skill)} · ${b.n} coups · ${esc(b.mechanic.name)}`, right: done ? okNd() : open ? '' : lockNd() }); }).join('')}</div>` + tabsHTML();
  wireLore(); wireRegion(c);
  $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; hub(); });
  $('[data-back]').onclick = () => { if (!c.ng) return a2View(); tab = 'map'; hub(); };
  $('[data-acc]')?.addEventListener('click', () => startQuest(u, r.quest));
  $$('[data-b]').forEach(b => b.onclick = () => startBoss(u, d.bosses[+b.dataset.b]));
  wireSets(c, 'hero');
  if (ok) { wireHerDoor(c, id, () => keepScroll(() => raidView(id))); wireBandage(c, maxHP(c), () => keepScroll(() => raidView(id))); wireDungeonFood(c, () => keepScroll(() => raidView(id))); }
  scrollTo(0, 0);
}
/* ---- Lame-tonnerre : six fragments, puis des inscriptions en vieux khmer à rapprocher du khmer d'aujourd'hui (décor et défi, jamais noté) ---- */
const STELES = [
  ['វ្នំ', 'vnaṃ', 'ភ្នំ', ['ភ្នំ', 'វាំង', 'ផ្នំ'], 'la montagne'], ['វ្រះ', 'vraḥ', 'ព្រះ', ['ព្រះ', 'ប្រាំ', 'ព្រឹក'], 'le dieu, le roi'],
  ['វ្រៃ', 'vrai', 'ព្រៃ', ['ព្រៃ', 'ប្រៃ', 'រៃ'], 'la forêt'], ['ត្ងៃ', 'tṅai', 'ថ្ងៃ', ['ថ្ងៃ', 'ដៃ', 'ថ្លៃ'], 'le jour, le soleil'],
  ['ត្រវាង', 'travāṅ', 'ត្រពាំង', ['ត្រពាំង', 'ត្រង់', 'ត្រជាក់'], 'l\'étang, le bassin'], ['រង្កោ', 'raṅko', 'អង្ករ', ['អង្ករ', 'អង្គរ', 'រូងភ្នំ'], 'le riz décortiqué']];
async function legendView() {
  const c = me(), F = fragsOf(c), nf = Object.keys(F.f).length, all = nf === D.frags.length;
  const r = await modal(`<div class="center">${icon('w_sword', { size: 64, color: QHEX[5], bg: '#2a1606' })}<h2 class="q5">Lame-tonnerre</h2><p class="small muted">Épée bénie du Cherchevent, légendaire de l'acte 2</p></div>
    <div class="list small">${D.frags.map(([id, n, w]) => `<div class="item ${F.f[id] ? '' : 'muted'}"><span>${F.f[id] ? '⚡' : '·'} <b>${esc(n)}</b></span><span class="small muted">${esc(w)}</span></div>`).join('')}</div>
    <p class="small">${F.done ? 'Le prince Thunderaan est libre, et sa lame est à toi.' : all ? 'Les six fragments vibrent. Sur la lame, des signes gravés il y a mille ans : du vieux khmer. Déchiffre-les pour réveiller le prince Thunderaan.' : 'Chaque fragment tombe à la première victoire sur le boss indiqué.'}</p>`,
    all ? [{ t: F.done ? 'Relire les inscriptions' : 'Déchiffrer les inscriptions' }, { t: 'Fermer', c: 'ghost' }] : [{ t: 'Fermer' }]);
  if (!all || r !== 0) return;
  await modal(`<h2>Lire la pierre</h2><p>Le khmer d'Angkor s'écrivait avec les mêmes lettres, mais les sons ont changé en mille ans. Un indice : beaucoup de <b class="km">វ</b> d'autrefois sont devenus des <b class="km">ព</b>.</p><p class="small muted">Ces formes viennent des inscriptions anciennes : elles servent de décor et de défi, pas de vocabulaire à apprendre.</p>`, [{ t: 'Commencer' }]);
  const items = shuffle(STELES).map(([old, tr, a, opts, fr], i) => ({ t: 'c', q: `Sur la pierre : « ${old} » (${tr}), ${fr}. Quel mot d'aujourd'hui ?`, opts: shuffle(opts), a, key: `script.stele.${i}` }));
  runSession({ title: 'Les inscriptions de la lame', mode: 'stele', items, onEnd: async res => {
    const good = res.pct >= .8;
    if (good && !F.done) { F.done = 1; giveItem(c, 'thunderfury'); saveLocal(); sfx('win'); await modal(`<div class="center">${icon('w_sword', { size: 72, color: QHEX[5], bg: '#2a1606' })}<h2 class="q5">Lame-tonnerre, épée bénie du Cherchevent</h2><p>Le tonnerre gronde, la lame s'allume. « Je suis libre ! » dit une voix dans le vent. « Porte-la bien, mortel. »</p><p class="small">+46 à ta caractéristique principale, +34 Endurance, +16 Esprit</p></div>`, [{ t: 'Brandir la lame' }]); }
    else if (!good) await modal('<h2>Les signes se brouillent</h2><p>Deux erreurs ou plus : la lame se rendort. Relis l\'indice, et recommence quand tu veux.</p>', [{ t: 'D\'accord' }]);
    a2View();
  } });
}

/* ---- Production écrite de l'examen A2 : un message d'environ 60 mots, au clavier khmer ----
   Le jeu ne « comprend » pas un texte : il vérifie ce qui se compte (points de la consigne, longueur, mots de liaison, lexique du A2).
   La note est donc indicative ; le texte est gardé et se copie, pour le faire relire par quelqu'un qui parle khmer. */
const LINKS_A2 = ['ដោយសារ', 'ព្រោះ', 'ដូច្នេះ', 'ទើប', 'ទោះបី', 'ប្រសិនបើ', 'បើ', 'ដើម្បី', 'ដំបូង', 'បន្ទាប់មក', 'ចុងក្រោយ', 'ប៉ុន្តែ', 'ហើយ', 'កាន់តែ', 'គិតថា', 'យល់ថា', 'សង្ឃឹមថា', 'ប្រាប់ថា', 'គេថា', 'ក្រោយមក', 'មុនពេល', 'ពេល', 'ឲ្យតែ', 'គ្រោង'];
function kmWords(t) {
  t = (t || '').replace(/[^\u1780-\u17d3\u17dd\u17e0-\u17e9A-Za-zÀ-ÿ\u200b\s]/g, ' ');
  try { return [...new Intl.Segmenter('km', { granularity: 'word' }).segment(t)].filter(x => x.isWordLike !== false && /[\u1780-\u17b3\u17e0-\u17e9A-Za-z]/.test(x.segment)).map(x => x.segment); }
  catch { return (t.match(/[\u1780-\u17b3](?:\u17d2[\u1780-\u17b3]|[\u17b6-\u17d1\u17d3\u17dd])*/g) || []).filter((_, i) => i % 2 === 0); }   // vieux téléphones : deux syllabes ≈ un mot
}
function msgScore(it, txt) {
  const w = kmWords(txt), uniq = new Set(w), n = uniq.size / Math.max(1, w.length) < .35 ? Math.round(w.length / 3) : w.length;   // un mot recopié dix fois ne compte pas dix fois
  const pts = it.points.map(([, , any]) => n >= 8 && any.some(k => txt.includes(k)));
  const links = LINKS_A2.filter(k => txt.includes(k)), lex = new Set(D.units.filter(u => !isA1(u)).flatMap(u => u.lexicon.map(l => l[0])).filter(k => k.length > 2 && txt.includes(k)));
  const g = it.target || 60, L = n >= g * .83 ? 3 : n >= g * .58 ? 2 : n >= g * .3 ? 1 : 0, K = links.length >= 5 ? 3 : links.length >= 3 ? 2 : links.length ? 1 : 0, X = lex.size >= 7 ? 3 : lex.size >= 4 ? 2 : lex.size >= 2 ? 1 : 0;
  return { n, pts, L, K, X, links, lex: [...lex], total: pts.filter(Boolean).length * 1.5 + L + K + X };
}
// Production écrite sans clavier (translittération active) : composer le message en choisissant ses phrases et leur ordre.
// Des phrases d'un autre message se glissent dans la réserve ; la note compte le choix (9), l'ordre (4) et le message complet (2).
const msgPhr = t => (t.match(/[^។!?]+[។!?]?/g) || []).map(x => x.trim()).filter(x => /[ក-៿]/.test(x));
function msgBuild(c, el, it, exId, done) {
  const G = msgPhr(it.model), pool = [...Object.values(D.exam2?.sujets || {}).flatMap(x => x.pe), ...(D.preps || []).map(p => p.msg)].filter(x => x?.t === 'msg' && x.title !== it.title).flatMap(x => msgPhr(x.model)).filter(x => !G.includes(x) && x.length > 14 && x.length < 90 && !/^សួស្តី|^បង!?$/.test(x));
  const W = shuffle([...G, ...shuffle(pool).slice(0, 3)]), F = { translit: true }; let put = [];
  el.innerHTML = `<div class="ex"><div class="kind">Production écrite · ${it.pts} points</div><p class="prompt">${esc(it.prompt)}</p><ul class="small msgp">${it.points.map(([fr, km]) => `<li>${esc(fr)}<br><span class="km muted">${esc(km)}</span></li>`).join('')}</ul>
    <p class="small muted">Compose ton message : touche les phrases qui répondent à la consigne, dans le bon ordre. Trois phrases viennent d'une autre lettre.</p><div class="doc doc-note msgl" data-let></div><div class="msgb" data-bank>${W.map((w, i) => `<div class="row"><button class="say sm" data-sp="${i}" aria-label="Écouter">${icon('speaker', { frame: false, size: 20 })}</button><button class="opt grow" data-w="${i}">${kmHTML(w, F)}</button></div>`).join('')}</div><button class="btn block" data-send disabled>Envoyer mon message</button></div>`;
  const draw = () => {
    $('[data-let]', el).innerHTML = put.length ? put.map((i, k) => `<button data-out="${k}">${kmHTML(W[i], F)}</button>`).join('') : '<p class="small">Ta lettre est encore vide.</p>';
    $$('[data-w]', el).forEach(b => b.closest('.row').classList.toggle('used', put.includes(+b.dataset.w))); $$('[data-out]', el).forEach(b => b.onclick = () => { put.splice(+b.dataset.out, 1); draw(); }); $('[data-send]', el).disabled = put.length < 2;
  };
  $$('[data-w]', el).forEach(b => b.onclick = () => { put.push(+b.dataset.w); sfx('tap'); draw(); }); $$('[data-sp]', el).forEach(b => b.onclick = () => speakLong(W[+b.dataset.sp])); draw();
  window.__azkMsg = () => G.map(x => W.indexOf(x));
  $('[data-send]', el).onclick = () => {
    const P = put.map(i => G.indexOf(W[i])), good = P.filter(x => x >= 0), bad = P.length - good.length, ch = Math.max(0, good.length - bad) / G.length * 9; let ok = 0, all = 0; good.forEach((a, i) => good.slice(i + 1).forEach(b => { all++; if (a < b) ok++; }));
    const or = all ? ok / all * 4 : 0, full = good.length === G.length && !bad ? 2 : 0, tot = Math.round((ch + or + full) * 2) / 2, row = (t, v, max, d = '') => `<tr><td>${t}${d ? `<div class="small muted">${d}</div>` : ''}</td><td class="n">${fmtPts(Math.round(v * 2) / 2)}<span class="muted"> / ${max}</span></td></tr>`;
    $('[data-bank]', el).remove(); $('[data-send]', el).remove(); $$('[data-out]', el).forEach((b, k) => { b.disabled = true; b.classList.add(P[k] >= 0 ? 'ok' : 'ko'); });
    el.insertAdjacentHTML('beforeend', `<div class="panel msgr"><table class="notes">${row('Phrases choisies', ch, 9, `${good.length} sur ${G.length}${bad ? `, ${bad} de trop` : ''}`)}${row('Ordre du message', or, 4)}${row('Message complet', full, 2)}</table><details class="small" ${tot >= 14 ? '' : 'open'}><summary>Le message attendu</summary><p>${G.map(x => kmHTML(x, F)).join('<br>')}</p></details></div>`);
    done(tot >= 9, { score: tot / 15, note: `${fmtPts(Math.round(tot / 15 * it.pts * 2) / 2)} / ${it.pts}` });
  };
}
// une phrase sans enregistrement propre : on lit ses mots
const speakLong = t => { if (hasAudio(t)) speak(t); else toast('Pas encore de voix pour cette phrase.'); };
function msgItem(c, el, it, exId, done) {
  const X = examOf(c, exId), dr = X.draft?.t === it.title ? X.draft.x : '';
  el.innerHTML = `<div class="ex"><div class="kind">Production écrite · ${it.pts} points</div><p class="prompt">${esc(it.prompt)}</p><ul class="small msgp">${it.points.map(([fr, km]) => `<li>${esc(fr)}<br><span class="km muted">${esc(km)}</span></li>`).join('')}</ul>
    <textarea class="msgta km" data-msg rows="9" lang="km" spellcheck="false" autocapitalize="off" placeholder="សរសេរនៅទីនេះ…">${esc(dr)}</textarea><div class="row small muted"><span class="grow" data-cnt></span></div><button class="btn block" data-send disabled>Envoyer mon message</button></div>`;
  const ta = $('[data-msg]', el), upd = () => { const n = kmWords(ta.value).length; $('[data-cnt]', el).textContent = `≈ ${n} mot${n > 1 ? 's' : ''} sur ${it.target || 60}`; $('[data-send]', el).disabled = n < 5; X.draft = { t: it.title, x: ta.value }; };
  ta.addEventListener('input', upd); ta.addEventListener('blur', () => saveLocal()); upd();
  $('[data-send]', el).onclick = async () => {
    const txt = ta.value.trim(), r = msgScore(it, txt); if (r.n < (it.target || 60) * .58 && await modal(`<h2>C'est court</h2><p>Ton message fait environ ${r.n} mots, l'épreuve en demande ${it.target || 60}. Tu peux encore le compléter.</p>`, [{ t: 'Continuer d\'écrire' }, { t: 'Envoyer quand même', c: 'ghost' }]) !== 1) return;
    X.texts = [{ d: today(), t: it.title, x: txt, p: r.total }, ...(X.texts || [])].slice(0, 6); delete X.draft; saveLocal();
    const row = (t, v, max, d = '') => `<tr><td>${t}${d ? `<div class="small muted">${d}</div>` : ''}</td><td class="n">${fmtPts(v)}<span class="muted"> / ${max}</span></td></tr>`;
    ta.readOnly = true; $('[data-send]', el).remove();
    el.insertAdjacentHTML('beforeend', `<div class="panel msgr"><table class="notes">${row('Consigne', r.pts.filter(Boolean).length * 1.5, 6, it.points.map(([fr], i) => `${r.pts[i] ? '✓' : '✗'} ${esc(fr)}`).join('<br>'))}${row('Longueur', r.L, 3, `≈ ${r.n} mots`)}${row('Mots de liaison', r.K, 3, r.links.length ? esc(r.links.join(', ')) : 'aucun')}${row('Lexique du A2', r.X, 3, r.lex.length ? esc(r.lex.slice(0, 12).join(', ')) : 'aucun')}</table>
      <p class="small muted">Le jeu compte, il ne corrige pas l'orthographe ni le sens : fais relire ton texte par quelqu'un qui parle khmer.</p><button class="btn ghost small" data-copy>Copier mon texte</button>
      <details class="small"><summary>Un exemple de message</summary><p class="km">${esc(it.model)}</p></details></div>`);
    $('[data-copy]', el).onclick = () => navigator.clipboard?.writeText(txt).then(() => toast('Texte copié.'), () => toast('Copie impossible sur ce téléphone.'));
    done(r.total >= 9, { score: r.total / 15, note: `${fmtPts(r.total / 15 * it.pts)} / ${it.pts} · note indicative` });
  };
}
function cthunView() { raidView('aq40'); }
function kmExam(ex, lo) {
  const E = D.exam2;
  lo(E); E.rooms.forEach(r => { lo(r); lo(r.abil); });
  Object.values(E.sujets).forEach(S => { S.co.forEach(d => { ex(d); (d.multi || d.qs).forEach(ex); }); S.ce.forEach(d => { ex(d.doc); d.qs.forEach(ex); }); S.pe.forEach(ex); });
  E.sl.forEach(ex);
}
// un récit : en khmer dans le mode Hardcore
const lore = (fr, km) => esc(a2Mode(me()) === 'hard' ? km : fr);
// Fin de la partie A2 : l'œil se ferme, et une citadelle apparait dans le ciel
async function a2Ending(c) {
  themeOn(dungTheme('aq40'), 'aq40'); sfx('win'); c.a2 = c.a2 || {}; c.a2.end = c.a2.end || today(); saveLocal();
  const st = D.units.filter(u => !isA1(u)), words = st.reduce((a, u) => a + u.lexicon.length, 0);
  await modal(`${headArt(gateArt(dungTheme('aq40'), 'aq40'), 'L\'œil se referme')}<p>${lore('Le murmure s\'arrête. Une à une, les tours se taisent, et les visages de pierre ferment enfin les paupières. Medivh t\'attend au sommet des marches.', 'សំឡេងខ្សឹបបានឈប់។ ប្រាសាទស្ងាត់ម្ដងមួយៗ ហើយមុខថ្មទាំងអស់បិទភ្នែក។ Medivh រង់ចាំអ្នកនៅលើជណ្ដើរខាងលើ។')}</p><p>${lore('« Tu es arrivé ici en lisant des enseignes. Tu repars en sachant raconter ta vie, rapporter une rumeur, contredire un empereur et consoler un ami. »', '« ពេលអ្នកមកដល់ អ្នកអានបានតែផ្លាកហាង។ ឥឡូវនេះ អ្នកចេះនិយាយពីជីវិតខ្លួនឯង ប្រាប់ដំណឹងដែលគេនិយាយ ជំទាស់នឹងស្ដេច និងលួងលោមមិត្តភក្ដិ។ »')} ${kmHTML('អ្នកធ្វើបានហើយ!')}</p>
    <div class="facts"><span>12 unités</span><span>${words} mots</span><span>36 fiches de grammaire</span>${c.exam?.a2?.best != null ? `<span>${fmtPts(c.exam.a2.best)} / 100 à l'examen</span>` : ''}</div>`, [{ t: 'Continuer' }]);
  await modal(`<h2>Un froid soudain</h2><p>${lore('Au-dessus des Maleterres, une ombre glisse entre les nuages : une citadelle entière, suspendue dans le ciel. Naxxramas.', 'នៅលើមេឃ Maleterres មានស្រមោលមួយឆ្លងកាត់ពពក៖ បន្ទាយមួយទាំងមូល អណ្ដែតលើអាកាស។ Naxxramas។')}</p><p>${lore('« Celle-là, dit Medivh, ne s\'ouvrira qu\'à ceux qui acceptent de tout recommencer, plus fort. Repose-toi. Je te ferai signe. »', 'Medivh និយាយថា៖ « បន្ទាយនេះបើកសម្រាប់តែអ្នកដែលហ៊ានចាប់ផ្ដើមម្ដងទៀតពីដំបូង ឲ្យខ្លាំងជាងមុន។ សម្រាកសិន។ ខ្ញុំនឹងហៅអ្នក។ »')}</p><p class="small muted">La Nouvelle Partie+ s'ouvre sur la carte de l'acte 2 dès que le DELK A2 est réussi et C'Thun vaincu.</p>`, [{ t: 'Rentrer au camp' }]);
}

/* ============ Arbre d'Héritage ============ */
const HER = c => { c.her = c.her || { own: [] }; c.her.own = c.her.own || []; return c.her; };
// le monstre rare du jour (talent d'Héritage) : une ligne, seulement les jours où il rôde
function rareHTML(c) {
  const H = c.her || {}, rare = D.heritage && (c.ng || c.a2?.mode) && herOpen(c, 'rare') && H.rd !== today() ? rareOfDay(c) : null, tr = D.heritage && herOpen(c, 'rare') ? tracksLeft(c) : 0;
  return (rare ? `<button class="tokline small her rarel" data-rare="${rare.u.id}">💀 <span><b>${esc(rare.name)}</b> rôde près d'ici : ${esc(rare.u.code)}, 4 questions</span></button>` : '') + (tr ? `<button class="tokline small her rarel" data-track>🐾 <span><b>Tes pistes</b> : ${tr} à suivre aujourd'hui</span></button>` : '');
}
/* Grand œuvre : lire un plan en khmer, puis répondre sur ses étapes, le plan sous les yeux */
async function opusView() {
  const c = me(), H = HER(c); H.opus = H.opus || {};
  const L = D.heritage.opus, r = await modal(`<h2>🏺 Grand œuvre</h2><p>Trois plans anciens, écrits en khmer. Lis chaque étape, réponds sans te tromper plus d'une fois, et l'objet prend forme.</p>`, [...L.map(o => ({ t: `${o.ic} ${o.name} (${o.prof})${H.opus[o.id] ? ' ✓' : ''}`, c: H.opus[o.id] ? 'ghost' : '' })), { t: 'Fermer', c: 'ghost' }]);
  const o = L[r]; if (!o) return;
  const doc = { kind: 'note', label: `Plan ancien · ${o.prof}`, title: null, lines: o.lines };
  runSession({ title: o.name, mode: 'opus', items: o.qs.map(([q, opts], i) => { const op = opts.split('|'); return { t: 'r', doc, q, opts: op, a: op[0], docTitle: `Étape ${i + 1}/${o.qs.length}`, key: `script.opus.${o.id}${i}` }; }), onEnd: async res => {
    if (res.pct >= .8) { const first = !H.opus[o.id]; H.opus[o.id] = 1; if (first) giveItem(c, o.item); saveLocal(); sfx('win');
      await modal(`<div class="center" style="font-size:var(--g1)">${o.ic}</div><h2 class="q5">${esc(item(o.item).name)}</h2><p>${first ? 'La dernière étape s\'achève, et l\'objet brille : une pièce légendaire rejoint ton sac.' : 'Plan relu sans faute, ou presque.'}</p>${first && Object.keys(H.opus).length === 3 ? '<p>Trois plans, trois chefs-d\'œuvre : on t\'appellera <b>« Grand maître artisan »</b>.</p>' : ''}`, [{ t: 'Superbe' }]); }
    else await modal('<h2>L\'objet se brise</h2><p>Deux étapes mal lues : le plan ne pardonne pas. Relis-le tranquillement, et recommence.</p>', [{ t: 'D\'accord' }]);
    heritageView();
  } });
}
/* Glyphe errant : un mot appris traverse la carte, une fois par jour */
function floatGlyph(c) {
  $('.gfloat')?.remove(); if (!herOpen(c, 'glyph')) return; const h = c.her = c.her || {}, g = h.gl?.d === today() ? h.gl : { d: today(), n: h.gl === today() ? 1 : 0 }, max = herV(c, 'hunt') || 1; if (g.n >= max) return;
  const W = (c.ng ? wordUnits(c) : D.units.filter(u => unitDone(c, u))).flatMap(u => u.lexicon).filter(([k, f]) => k.length < 14 && f && f.length < 40); if (W.length < 4) return;
  const w = W[Math.floor(Math.random() * W.length)], el = document.createElement('button');
  el.className = 'gfloat km'; el.textContent = w[0]; el.setAttribute('aria-label', 'Glyphe du jour'); app.append(el);
  el.onclick = async () => {
    el.remove(); sfx('tap'); const opts = shuffle([w, ...shuffle(W.filter(x => x[1] !== w[1])).slice(0, 2)]), more = g.n > 0;
    const r = await modal(`<div class="center"><div class="km" style="font-size:var(--t10);color:var(--gold)">${esc(w[0])}</div><p>Que veut dire ce mot ?</p></div>`, optBtns(opts.map(o => o[1])));
    g.n++; h.gl = g; const ok = opts[r] === w; memTouch(c, { t: 't', a: [w[0]] }, ok);
    if (ok) { if (more) giveMats(c, { scroll: 2 }); else h.glx = today(); sfx('win'); toast(more ? '🔤 Glyphe attrapé : 2 parchemins.' : '🔤 Glyphe attrapé : +5 % d\'XP jusqu\'à minuit.'); } else { sfx('ko'); toast(`Le glyphe s'échappe… C'était « ${esc(w[1])} ». Un autre passera ${g.n < max ? 'bientôt' : 'demain'}.`, 4000); }
    saveLocal();
  };
}
/* À l'entrée d'un donjon ou d'un raid : sac de l'aventurier, stèle, version héroïque */
function herDoorHTML(c, did, u) {
  if (!moded(u) || !D.heritage) return '';
  const H = c.her || {}, out = [], done = D.dungeons[did].bosses.every(b => bossDone(c, did, b));
  if (herHas(c, 'bag') && H.bagd !== today()) out.push('<button class="btn ghost small" data-hbag>🎴 Sac de l\'aventurier</button>');
  if (herOpen(c, 'stele') && H.st?.[did] !== today()) out.push('<button class="btn ghost small" data-hst>🪨 Une stèle</button>');
  if (herOpen(c, 'hero') && !u.raid && !u.ng && done) out.push(`<button class="btn small ${H.hero === did ? '' : 'ghost'}" data-hero>⚔️ Héroïque : ${H.hero === did ? 'oui' : 'non'}</button>`);
  return doorHTML(c, did, c.dhp?.did !== did) + (out.length ? `<div class="row wrap herdoor">${out.join('')}</div>${H.hero === did ? '<p class="small muted center">Mode héroïque : boss plus coriaces, questions de toutes tes unités A2, butin épique.</p>' : ''}` : '');
}
function wireHerDoor(c, did, again) {
  wireDoor(c, did, again);
  $('[data-hero]')?.addEventListener('click', () => { c.her = c.her || {}; c.her.hero = c.her.hero === did ? null : did; delete c.dhp; delete c.dflags; saveLocal(); sfx('gong'); again(); });
  $('[data-hbag]')?.addEventListener('click', async () => {
    const bands = D.prof?.bandages || [], fa = c.prof?.firstaid?.rec || [], bb = [...bands].reverse().find(b => fa.includes(b.id)) || bands[0], ck = c.prof?.cooking?.rec || [], dish = shuffle(ck.map(id => dishById(id)).filter(d => d && !d.bg))[0];
    const G = shuffle([['Potion de soins', '🧪', () => { c.bag.potion = (c.bag.potion || 0) + 1; }], bb && [bb.name, '🩹', () => { c.bag[bb.id] = (c.bag[bb.id] || 0) + 1; }], dish && [dish.name, '🍲', () => { c.bag['dish_' + dish.id] = (c.bag['dish_' + dish.id] || 0) + 1; }], ['Parchemin de rapidité : +2 s aux chronos jusqu\'à minuit', '📜', () => { c.her.swift = today(); }], ['Bourse : 30 pièces d\'argent', '💰', () => { c.copper += 3000; }]].filter(Boolean)).slice(0, 4);
    const V = Math.min(G.length, herV(c, 'bag')), got = []; c.her.bagd = today(); saveLocal();
    while (got.length < V) { const r = await modal(`<h2>🎴 Sac de l'aventurier</h2><p>Quatre cartes, face cachée. ${V > 1 ? `Tu en gardes ${V}, il t'en reste ${V - got.length}.` : 'Tu en gardes une.'}</p>${got.length ? `<p class="small">${got.map(x => `${x[1]} ${esc(x[0])}`).join(' · ')}</p>` : ''}<div class="hcards">${G.map((x, i) => got.includes(x) ? `<span>${x[1]}</span>` : `<button data-i="${i}" aria-label="Carte ${i + 1}">🂠</button>`).join('')}</div>`, []); const x = G[r]; if (!x || got.includes(x)) continue; x[2](); got.push(x); saveLocal(); sfx('loot'); }
    const g = got[0];
    await modal(`<div class="center"><div style="font-size:var(--g1)">${got.map(x => x[1]).join(' ')}</div><h2>${got.map(x => esc(x[0])).join('<br>')}</h2><p class="small muted">Les autres cartes : ${G.filter(x => !got.includes(x)).map(x => `${x[1]} ${esc(x[0])}`).join(' · ')}</p></div>`, [{ t: 'Au sac' }]); again();
  });
  $('[data-hst]')?.addEventListener('click', async () => {
    const H = c.her = c.her || {}, old = Math.random() < .5; let q, opts, a, note;
    if (old) { const s = STELES[Math.floor(Math.random() * STELES.length)]; q = `<div class="km" style="font-size:var(--t10);color:var(--gold)">${s[0]}</div><p>« ${esc(s[1])} », en vieux khmer : ${esc(s[4])}. Quel mot d'aujourd'hui ?</p>`; opts = shuffle(s[3]); a = s[2]; note = `${s[0]} est devenu ${s[2]}.`; }
    else { const L = D.heritage.stones, s = L[Math.floor(Math.random() * L.length)]; q = `<div class="km" style="font-size:var(--t10);color:var(--gold)">${s[0]}</div><p>Une date gravée. En quelle année ?</p>`; opts = shuffle([s[1], ...shuffle(L.filter(x => x !== s)).slice(0, 2).map(x => x[1])]); a = s[1]; note = `En ${s[1]}, ${s[2]}.`; }
    const r = await modal(`<div class="center"><h2>🪨 La stèle</h2>${q}</div>`, optBtns(opts));
    H.st = H.st || {}; H.st[did] = today(); const ok = opts[r] === a; const wd = ok ? herV(c, 'ward') : 0; if (ok) { c.copper += 2500; giveMats(c, { scroll: 2 }); if (wd) dflags(c, did).ward = wd; } saveLocal(); sfx(ok ? 'win' : 'ko');
    await modal(`<div class="center"><h2>${ok ? 'Coffre d\'archives' : 'La pierre se tait'}</h2><p>${esc(note)}</p>${ok ? `<p><b>+25 pièces d'argent et 2 parchemins</b></p>${wd ? `<p>La pierre veille : ${wd} erreur${wd > 1 ? 's' : ''} sans dégâts jusqu'au dernier boss.</p>` : ''}` : '<p class="small muted">Une autre stèle t\'attendra demain.</p>'}</div>`, [{ t: 'Continuer' }]); again();
  });
}
/* Rares d'Azeroth : une créature par jour, parmi les unités terminées, d'abord celles que tu n'as pas encore vaincues */
function rareOfDay(c) {
  const L = D.units.filter(u => !isA1(u) && unitDone(c, u)); if (!L.length) return null;
  const left = L.filter(u => !c.her.rare?.[u.id]), P = left.length ? left : L, d = Math.floor(Date.now() / 864e5), u = P[d % P.length], n = D.heritage.rares[u.id];
  return { u, name: n[0] };
}
function startRare(c, tr = null) {   // tr : une piste du Traqueur, avec son butin
  const x = tr ? { u: D.unitById[tr.id] || tr, name: D.heritage.rares[tr.id][0] } : rareOfDay(c); if (!x) return; const t = eliteTheme(c, x.u) || {}; themeOn(t);
  modal(`${headArt(sceneArt = artOf(c, x.u, { c: '#d8dde4', bg: '#20262e' }) + fxCanvas('', t), esc(x.name), '<span>Créature rare · 4 bonnes réponses</span>', `<span class="mico">${icon('elite', { size: 52, color: '#d8dde4', bg: '#20262e' })}</span>`)}<p>Un éclat d'argent entre les arbres : <b>${esc(x.name)}</b>, que presque personne n'a vu deux fois. Révise l'unité ${esc(x.u.code)} à ses dépens avant qu'il ne disparaisse.</p>`, [{ t: 'Laisser filer', c: 'ghost' }, { t: 'Attaquer' }]).then(r => {
    if (r !== 1) { if (tr) { c.her.tk.n--; saveLocal(); } return; }
    runSession({ title: x.name, mode: 'combat', a2: true, lvl: x.u.levels[1], tier: 1.1, boss: { name: x.name, mechanic: null, elite: true }, ...drawFight(x.u, x.u.ng ? ['n1', '+a2'] : ['q1', 'q2', 'q3', 'q4', 'q5'], 4 + hardN(c)), onEnd: async res => {
      const H = HER(c), first = !H.rare?.[x.u.id]; H.rare = H.rare || {}; H.rare[x.u.id] = 1; if (!tr) H.rd = today(); const DB = tr && D.dungeons[dungeonOf(c, x.u)]?.bosses, lootT = DB ? [rollBossLoot(DB[Math.random() * DB.length | 0])] : []; const n = Object.keys(H.rare).length, tk = first ? giveTokens(c, 1) : 0;
      saveLocal(); if (await results({ title: `${x.name} est vaincu !`, stars: res.stars, xp: Math.round(rewardXP(x.u, 'elite') * .15), copper: first ? 1500 : 300, loot: lootT, tk, msg: `<p>💀 Créatures rares : <b>${n}/12</b>.${first && n === 6 ? ' Nouveau titre : <b>« Traqueur de rares »</b>.' : ''}${first && n === 12 ? ` Nouvelle monture ${atStable(c)} : le <b>Raptor d'ivoire</b>.` : ''}</p>` + tokMsg(tk, {}, 0) }) === 'bg') return toBG();
      a2View();
    } });
  });
}
// Œil du pêcheur : le remous doré, posé sur l'étang quand on ouvre la Pêche
function goldenRipple() {
  const c = me(), p = $('[data-pond]'), V = c && p ? herV(c, 'eye') : 0; if (!V || $('.gripple')) return; const E = c.her.eye?.d === today() ? c.her.eye : { d: today(), n: 0 }; if (E.n >= V) return;
  const el = document.createElement('button'); el.className = 'gripple'; el.setAttribute('aria-label', 'Remous doré'); p.append(el);
  el.onclick = e => { e.stopPropagation(); E.n++; c.her.eye = E; const f = c.prof.fishing; f.golden = (f.golden || 0) + 1; saveLocal(); el.remove(); sfx('win'); toast('🎣 Remous doré : ton prochain lancer du matin ramènera un poisson rare ou mieux.'); };
  setTimeout(() => { el.remove(); if (E.n < V && $('[data-pond]')) setTimeout(goldenRipple, 1500); }, 9000);
}
new MutationObserver(() => { if ($('[data-pond]')) goldenRipple(); }).observe(document.getElementById('app') || document.body, { childList: true });

/* ---- Préparations DELK : une épreuve courte de 25 points toutes les deux unités A2 (quête de Medivh) ---- */
const prepOpen = (c, p) => !!D.unitById[p.after] && unitDone(c, D.unitById[p.after]);
function prepsHTML(c) {
  if (!D.preps?.length) return '';
  const X = c.exam?.preps || {}, n = D.preps.filter(p => X[p.id]?.ok).length;
  return `<div class="mhead"><h2>Préparations DELK</h2><span class="small muted">${n}/6</span></div><div class="prepg">${D.preps.map(p => { const o = prepOpen(c, p), b = X[p.id]; return `<button class="prepb ${b?.ok ? 'ok' : o ? 'on' : 'off'}" ${o ? `data-prep="${p.id}"` : `data-rlock="Termine d'abord l'unité ${esc(p.after.toUpperCase())}."`} aria-label="Préparation ${p.n} : ${esc(p.title)}"><b>${p.n}</b><span>${b ? `${fmtPts(b.best)}/25` : o ? 'à faire' : icon('lock', { frame: false, size: 12, color: '#8d8371' })}</span></button>`; }).join('')}</div>`;
}
const wirePreps = c => $$('[data-prep]').forEach(b => b.onclick = () => startPrep(c, D.preps.find(p => p.id === b.dataset.prep)));
window.__azkPrep = id => { startPrep(me(), D.preps.find(p => p.id === id)); };
async function startPrep(c, p) {
  goPart('a2'); setA2Run(true);
  const us = p.units.map(id => D.unitById[id]), old = shuffle(us.flatMap(u => u.quests.flatMap(q => (q.exam || []).filter(it => ['g', 'e', 'c'].includes(it.t))))).slice(0, 4).map(it => ({ ...it, pts: 1 }));
  const E = { id: p.id, sujets: { A: { co: [p.co], ce: [p.ce], pe: [p.msg] } }, sl: [], slPick: {}, slPts: 1,
    rooms: [{ id: 'sl', epreuve: `Préparation DELK ${p.n}`, boss: p.title, place: `Medivh · unités ${us.map(u => u.code).join(' et ')}`, icon: 'e_hourglass', c: PREP_T.c, bg: PREP_T.bg, fx: 'rays',
      story: '« Deux unités derrière toi, dit Medivh en retournant son sablier. Voyons ce qu\'il en reste : une écoute, une lecture, quatre questions de langue et un message. Rien de grave si tu trébuches : c\'est un entrainement. »', rule: 'Une écoute (6 points), un document à lire (6), langue (4) et un message d\'environ 40 mots (9). Tu peux recommencer quand tu veux.', win: 'Le sablier est vide.',
      abil: { id: 'glass', name: 'Sablier de Medivh', desc: 'à la 3e erreur, le sablier se renverse : −1 point, et la question suivante a un chrono : 40 secondes au moins, plus si elle est longue.', next: 'la prochaine question sera chronométrée', sec: 40 } }] };
  const it = examItems(c, 'A', E), r = await examRoom(c, E, E.rooms[0], 0, [...it.co, ...it.ce, ...old.map((x, i) => ({ ...x, key: `exam.${p.id}.o${i}` })), ...it.pe]);
  document.body.classList.remove('in-run'); if (!r) return a2View();
  const X = c.exam = c.exam || {}; X.preps = X.preps || {}; const b = X.preps[p.id] || { best: 0 }, ok = r.pts >= 12.5, first = ok && !b.ok, rec = r.pts > b.best;
  b.best = Math.max(b.best, r.pts); if (ok) b.ok = 1; b.d = today(); X.preps[p.id] = b;
  const tk = first ? giveTokens(c, 1) : 0; if (first) c.insignia += 1; saveLocal();
  const all = D.preps.every(x => X.preps[x.id]?.ok);
  if (await results({ title: `Préparation DELK ${p.n} · ${p.title}`, stars: r.pts >= 20 ? 3 : r.pts >= 15 ? 2 : 1, xp: Math.round(rewardXP(us[1], 'quest') * (first ? .5 : .08)), copper: first ? 7500 : rec ? 1500 : 300, loot: [], tk,
    msg: `<p class="center" style="font-size:var(--t8)"><b>${fmtPts(r.pts)} / 25</b></p><p>${ok ? 'Le niveau est là. Au DELK, il faut la moyenne : tu l\'as.' : 'Sous la moyenne pour cette fois : relis les fiches de ces deux unités et recommence.'}</p>${first && all ? '<p style="color:#ffd24a">Six préparations réussies : Medivh te juge prêt pour le DELK A2.</p>' : ''}` + tokMsg(tk, {}, first ? 1 : 0) }) === 'bg') return toBG();
  a2View();
}

/* ============ Récompenses ============ */
function classBonus(c, res, mode) {
  let b = 1;
  if (c.cls === 'paladin' && res.hasDlg) b += .05;
  if (c.cls === 'shaman' && res.listen >= 2) b += .05;
  if (c.cls === 'mage' && (mode === 'script' || res.write >= 2)) b += mode === 'script' ? .15 : .05;
  if (c.cls === 'priest' && mode === 'review') b += .15;
  const T = talentFx(c);   // talents d'XP par type d'exercice
  if (T.xpDlg && res.hasDlg) b += T.xpDlg;
  if (T.xpWrite && (res.write >= 2 || mode === 'script')) b += T.xpWrite;
  if (T.xpReview && mode === 'review') b += T.xpReview;
  if (T.grammarK && res.gram) b += .10;
  const g = racePart(c, res, mode); if (g.v) { b += g.v; g.use(); } raceMsg = g.v ? `<br>${icon(raceOf(c).ico, { frame: false, size: 16, color: raceOf(c).col })} ${esc(raceOf(c).don)} : +${Math.round(g.v * 100)} % d'XP${g.why ? ` (${g.why})` : ''}` : '';
  return b;
}
// Part d'XP du don de race : par bonne réponse du bon genre (plafonnée) ; Orc : première leçon du jour ; Tauren : mots consolidés à la Stèle, versés à la leçon suivante
let raceMsg = '';
const takeRaceMsg = () => { const m = raceMsg; raceMsg = ''; return m; };
function racePart(c, res, mode) {
  const none = { v: 0, use() { } }, race = raceGift(c), X = RACE_XP[race], n = res.rx || 0, s = n > 1 ? 's' : '', day = new Date().toDateString(), lesson = mode === 'quest' || mode === 'script';
  if (race === 'orc') return lesson && c.orcDay !== day ? { v: ORC_DAY, why: 'première leçon du jour', use() { c.orcDay = day; } } : none;
  if (race === 'tauren') return lesson && c.vigil > 0 ? { v: c.vigil, why: 'veillée à la Stèle', use() { c.vigil = 0; } } : none;
  if (!X || !n || (mode === 'review' && !X.fixed)) return none;
  return { v: Math.min(RACE_CAP, X.per * n), why: `${n} ${X.fixed ? `erreur${s} corrigée${s}` : { human: `dialogue${s}`, dwarf: `réponse${s} écrite${s}`, nightelf: `écoute${s}`, gnome: `réponse${s} de grammaire`, troll: `question${s} de vocabulaire` }[race]}`, use() { } };
}
// tk = jetons gagnés ; mats = matériaux du Bastion gagnés
const tokMsg = (n, mats = {}, ins = 0) => (ins ? `<br>${icon('honor', { frame: false, size: 16, color: '#c07aff' })} +${ins} insigne${ins > 1 ? 's' : ''} de vaillance` : '') + (n ? `<br>${icon('token', { frame: false, size: 16, color: '#ffd24a' })} +${n} jeton${n > 1 ? 's' : ''} de bataille` : '')
  + (v => v ? `<br>${icon('token', { frame: false, size: 16, color: '#8a7a5a' })} Réserve de jetons pleine : ${money(v)} à la place` : '')(me() ? tokenOver(me()) : 0)
  + (D.bastion ? Object.entries(mats).map(([k, v]) => { const M = D.bastion.materials[k]; return `<br>${icon(M.icon, { frame: false, size: 16, color: M.color })} +${v} ${v < 2 ? M.name.toLowerCase().replace('parchemins', 'parchemin') : M.name.toLowerCase()}`; }).join('') : '');
// Ce qui s'ouvre à la montée de niveau : champs de bataille, Bastion, nouveaux bâtiments
function unlockHTML(c, from, to) {
  const U = unlocksBetween(c, from, to); if (!U.length) return '';
  const ic = (n, col = '#ffd24a') => icon(n, { frame: false, size: 18, color: col });
  return `<div class="panel small" style="text-align:left;margin-top:10px">${U.map(u => u.kind === 'path' ? `<p>${ic(u.icon, u.color)} <b>Nouveau :</b> ${esc(u.name)}. À découvrir en revenant sur la carte.</p>` : u.kind === 'bg' ? `<p>${ic(u.icon)} <b>Nouveau champ de bataille :</b> ${esc(u.name)}, dans l'onglet Bastion.</p>`
    : u.kind === 'bastion' ? `<p>${ic('bastion')} <b>${esc(u.name)} s'ouvre !</b> Nouvel onglet Bastion : ${esc(u.free.join(' et '))} sont déjà debout, recrute ton escouade avant ton premier combat.</p>`
    : `<p>${ic(u.icon, '#c9d1d9')} <b>Nouveau bâtiment :</b> ${esc(u.name)}, à construire dans ton Bastion.</p>`).join('')}</div>`;
}
// dernier boss d'un donjon : l'unité suivante s'ouvre, ou dit ce qui manque
const unitAfter = (c, u) => { if (u?.sea) return ` L'escale est terminée${legNext(c) ? ', et la croix suivante est ouverte' : ''}.`; const p = paceOf(c); return p?.lock ? ` ${p.code} s'ouvre au niveau ${p.lv}.` : ' L\'unité suivante est débloquée.'; };
function lvGainHTML(c, from, lv) {
  const d = lv - from, main = mainStat(c), dSpi = Math.floor(lv / 5) - Math.floor(from / 5), n = D.classes.stats;
  const rows = [`${n.sta} +${d} : +${Math.round(5 * d * (c.cls === 'warrior' ? 1.2 : 1))} PV`];
  const mfx = [`+${pct(STAT_FX.crit(d))} critique`];
  if (main === 'int') { const s = stats(c).int; mfx.push(`+${pct(STAT_FX.xp(s) - STAT_FX.xp(s - d))} d'XP`); }
  if (main === 'agi') mfx.push(`+${pct(d / 250)} esquive`);
  rows.push(`${n[main]} +${d} : ${mfx.join(', ')}`);
  if (dSpi > 0) rows.push(`${n.spi} +${dSpi} : +${STAT_FX.regen(dSpi)} PV par bonne réponse`);
  return `<div class="lvgain small">${rows.map(r => `<div>${esc(r)}</div>`).join('')}</div>`;
}
const lvModal = (c, from, lv, extra = '') => modal(`<div class="center">${icon('crown', { size: 72, color: '#ffd24a' })}<h2>Niveau ${lv} !</h2>${extra}${lvGainHTML(c, from, lv)}</div>${unlockHTML(c, from, lv)}`, [{ t: 'En avant !' }]);
// Butin de fin de combat : nom, caractéristiques, et ce qui change par rapport à l'objet porté
function lootHTML({ k, prev, on }) {
  const c = me(), it = item(k); if (!it) return '';
  const a = itemStats(c, k), b = prev ? itemStats(c, prev) : {}, n = D.classes.stats;
  const diff = [...new Set([...Object.keys(a), ...Object.keys(b)])].map(s => [s, (a[s] || 0) - (b[s] || 0)]).filter(([, v]) => v).map(([s, v]) => `<span class="${v > 0 ? 'ok' : 'ko'}">${v > 0 ? '+' : '−'}${Math.abs(v)} ${n[s]}</span>`).join(' · ');
  const note = on ? (prev ? `Équipé : remplace ${esc(item(prev).name)}${diff ? `<br>${diff}` : ''}` : 'Équipé : l\'emplacement était vide.')
    : prev ? `Rangé dans ton sac : ${esc(item(prev).name)} ${score(c, k) > score(c, prev) ? 'garde ton bonus de set.' : 'reste meilleur pour toi.'}` : 'Rangé dans ton sac.', S = D.sets?.[it.set], sn = S && setCount(c, it.set);
  return `<div class="item loot lootd" style="margin:8px 0"><div class="row" style="justify-content:space-between;gap:8px"><span class="slot">${esc(it.slot)}</span><b class="q${it.q}">${esc(it.name)}</b></div><div class="small">${esc(statLine(c, k))}</div><div class="small ${on ? '' : 'muted'}" style="margin-top:4px">${on ? '✔ ' : ''}${note}</div>${S ? `<div class="small" style="color:var(--lilas)">Set ${esc(S.name.split(' : ').pop())} : ${sn} pièce${sn > 1 ? 's' : ''} sur ${S.items.length}</div>` : ''}</div>`;
}
async function results({ title, stars, xp, copper, loot = [], msg = '', tk = 0, mount = 0, mem = '' }) {
  const c = me(); listening(false); jingle('victory'); delete c.due;
  const lvFrom = levelOf(c.xp).level;
  copper = Math.round(copper * GOLD_K * copperMult(c));                  // gains relevés, puis Hôtel niv. 2
  const g = xpGain(c, xp), xpAll = g.total;
  const xpu = v => xpf(seaLv(c) ? v / 15 : v);
  const extra = [mount && `+${xpu(mount)} monture`, g.int && `+${xpu(g.int)} Intelligence`, g.trophy && `+${xpu(g.trophy)} trophées`, g.tal && `+${xpu(g.tal)} talents`, g.mode && `+${xpu(g.mode)} mode choisi`, g.rest && `+${xpu(g.rest)} repos`, g.help && `+${xpu(g.help)} coup de pouce`].filter(x => x && !/^\+0 /.test(x)).join(' · ');
  const lvUp = addXP(c, xp); c.copper += copper;
  if (c.capCp) { msg += `${msg ? '<br>' : ''}Tu es en avance sur ton chemin : une part de l'XP devient ${money(c.capCp)}.`; c.capCp = 0; }
  if (lvUp) grantFree(c);
  // pour chaque objet : ce qu'il donne, et s'il a remplacé l'objet porté (équipé d'office quand il est meilleur)
  const lootInfo = loot.map(k => { const it = item(k), prev = it ? c.eq[it.slot] : null; giveItem(c, k); return { k, prev: prev !== k ? prev : null, on: it && c.eq[it.slot] === k }; });
  saveLocal(); sfx(loot.length ? 'loot' : 'win');
  const lvN = levelOf(c.xp), pc = Math.min(100, lvN.into / lvN.need * 100);
  app.innerHTML = hudHTML(c) + `<div class="rend"><div class="poster lone">${sceneArt || zoneArt(fac(c, { A: 'Comté du Nord', H: 'Durotar' }))}<div class="pshade"></div><div class="pbody"><span class="bverd">${stars === 3 ? 'Parfait !' : stars === 2 ? 'Victoire !' : 'C\'est fait !'}</span><div class="bigstars">${[1, 2, 3].map(i => `<i class="${i <= stars ? 'on' : ''}" style="--i:${i}">★</i>`).join('')}</div><p class="pvs">${esc(title)}</p></div></div>
    <div class="panel rgain"><div class="row"><b class="xpg">${seaLv(c) ? `+${xpf(xpAll / 15)} milles` : `+${xpf(xpAll)} XP`}</b><span class="grow"></span><b>${money(copper)}</b></div>${lvN.level < 60 ? `<div class="bar xpbar"><i data-xpb="${pc}" style="width:${lvUp ? 0 : Math.max(0, pc - xpAll / lvN.need * 100)}%"></i></div>` : ''}${extra ? `<p class="small muted">dont ${extra}</p>` : ''}${msg ? `<div class="small rmsg">${msg}</div>` : ''}</div>
    ${mem}${lootInfo.map(lootHTML).join('')}</div><div class="bstick"><button class="btn block pgo" data-ok>Continuer</button>${tk > 0 && bgOpenFor(c) ? `<button class="btn ghost block" data-gobg style="margin-top:8px">${icon('pvp', { frame: false, size: 18 })} Aller aux champs de bataille</button>` : ''}</div>`;
  scrollTo(0, 0); if (mem) wireSouv(c);
  setTimeout(() => { const i = $('[data-xpb]'); if (i) i.style.width = i.dataset.xpb + '%'; }, 300);
  return new Promise(res => {
    const go = async v => { if (lvUp) { sfx('lvl'); await lvModal(c, lvFrom, lvUp, `<p>Tu te sens plus fort : tu as maintenant ${maxHP(c)} points de vie.</p>`); } res(v); };
    $('[data-ok]').onclick = () => go();
    $('[data-gobg]')?.addEventListener('click', () => go('bg'));
  });
}

// Recette de Cuisine offerte par une quête (champ recipe) : une seule fois, dès que les métiers sont ouverts
function recipeGift(c, q) {
  const d = q.recipe && dishById(q.recipe); if (!d || !profOpen(c)) return '';
  const ck = profOf(c).cooking; if (ck.rec.includes(d.id)) return '';
  ck.rec.push(d.id); saveLocal();
  return `<p>📜 ${esc(fac(c, q.recipeLine) || 'Nouvelle recette')} : <b>${esc(d.name)}</b>. Tu la trouveras dans Métiers → Cuisine.</p>`;
}
async function finishQuest(u, q, res) {
  const c = me(), key = `${u.id}.${q.id}`, old = c.stars[key] || 0, base = rewardXP(u, 'quest');
  let xp = old ? Math.max(Math.round(base * .1), Math.round(base * (starMult(res.stars) - starMult(old)))) : Math.round(base * starMult(res.stars));
  xp = Math.round(xp * classBonus(c, res, 'quest'));
  const mxp = Math.round(xp * mountXp(c)); xp += mxp;   // Voyageur : la monture
  const copper = Math.round((old ? 10 : 40 * res.stars * (u.raid ? 26 : u.sea ? D.units.length + D.sea.indexOf(u) + 1 : D.units.indexOf(u) + 1)) * (talentFx(c).grammarK && res.gram ? 2 : 1));
  c.stars[key] = Math.max(old, res.stars); mission(c, 'quest'); memSync(c);
  const RW = u.sea ? SEA_REWARD[key] : u.ng ? NG_REWARD[key] : REWARD[key], loot = !old && RW ? [rewardKey(c, RW)] : [];
  if (loot.length) (c.qgear = c.qgear || {})[key] = 1;
  const tk = 0; // les quêtes ne donnent plus de jetons : ils sont rares (élite, donjon, révision parfaite)
  const sad = saddle(c), mats = giveMats(c, { wood: (!old ? 3 : res.stars >= 2 ? 1 : 0) + (talentFx(c).questRes ? 1 : 0) }); Object.entries(giveMats(c, sad || {})).forEach(([k, n]) => { mats[k] = (mats[k] || 0) + n; });
  const ins = old < 3 && res.stars >= 3 ? 1 : 0; c.insignia += ins; // première fois à 3 étoiles
  if (await results({ title: q.title, stars: res.stars, xp, copper, loot, mount: mxp, msg: (!old ? `Quête terminée auprès de ${esc(fac(c, q.giver))}.` : 'Quête rejouée.') + takeRaceMsg() + (sad ? ` Tes sacoches : ${Object.entries(sad).map(([k, n]) => `${n} × ${D.bastion.materials[k].name.toLowerCase()}`).join(', ')} trouvé${Object.values(sad)[0] > 1 ? 's' : ''} en chemin.` : '') + tokMsg(tk, mats, ins) + profLootText(profLoot(c, 'quest', u)) + recipeGift(c, q), tk, mem: old ? '' : souvBox(c, u, q) }) === 'bg') return toBG();
  unitView(u.id); startHints(c);
}
// Écurie niveau 2, les sacoches : la première quête du jour en selle rapporte des matériaux
function saddle(c) { const d = new Date().toDateString(); if (bLevel(c, 'stable') < 2 || !c.mount || c.saddle === d) return null; c.saddle = d; return [{ wood: 4 }, { stone: 3 }, { iron: 3 }, { scroll: 2 }][Math.random() * 4 | 0]; }
async function finishElite(u, res) {
  const c = me(), key = `${u.id}.elite`, first = !c.kills[key];
  delete c.dhp; delete c.dflags; // l'élite vaincu, on entre dans le donjon avec tous ses points de vie
  c.kills[key] = (c.kills[key] || 0) + 1; mission(c, 'kill');
  const xp = Math.round(rewardXP(u, 'elite') * (first ? fightMult(res.stars) : .15));
  const tk = first ? giveTokens(c, 1) : replayTok(c);   // rejoué : un jeton, la première victoire du jour
  const mats = giveMats(c, { stone: (first ? 4 : 0) + (talentFx(c).questRes ? 2 : 0) });
  const ins = first ? 1 : 0; c.insignia += ins;
  if (await results({ title: `${fac(c, u.elite.name)} est vaincu !`, stars: res.stars, xp, copper: (first ? 300 : 50) + (res.bonusCopper || 0), loot: first && ELITE_REWARD[u.id] ? [rewardKey(c, (u.ng && !u.sea ? 'n:' : '') + ELITE_REWARD[u.id])] : [], msg: (first && dungeonOf(c, u) ? 'Le donjon de l\'unité est maintenant ouvert.' : '') + tokMsg(tk, mats, ins) + profLootText(profLoot(c, 'elite', u)), tk }) === 'bg') return toBG();
  unitView(u.id);
}
async function finishBoss(u, b, res) {
  const c = me(), did = dungeonOf(c, u), key = `${did}.${b.id}`, first = !c.kills[key];
  c.kills[key] = (c.kills[key] || 0) + 1; mission(c, 'kill');
  let xp = Math.round(rewardXP(u, 'boss', c) * (first ? fightMult(res.stars) : .15));
  const drops = [rollBossLoot(b)], TFb = talentFx(c);
  if (res.stars === 3 && Math.random() < .35) drops.push(rollBossLoot(b));
  if (TFb.extraLoot && Math.random() < TFb.extraLoot) drops.push(rollBossLoot(b));                                   // Fouille
  const weap = b.loot.filter(x => item(x)?.slot === 'arme'); if (TFb.weaponDrop && weap.length && Math.random() < TFb.weaponDrop) drops.push(weap[Math.floor(Math.random() * weap.length)]);   // Armes de prédilection
  if (heroicOn(c, u)) { drops.splice(0, drops.length, ...drops.map(k => 'h:' + k)); c.her.hk = c.her.hk || {}; c.her.hk[key] = 1; xp = Math.round(xp * 3); }
  const raidMsg = u.raid && first ? raidLoot(c, u.raid, b, drops) : '';
  const d = D.dungeons[did];
  const cleared = d.bosses.every(x => bossDone(c, did, x));
  // dernier boss vaincu : le donjon est fini, on repart plein ; sinon on garde les points de vie pour le suivant
  const lastB = b === d.bosses[d.bosses.length - 1], TF = talentFx(c);
  // Traversée sans mourir : tous les boss du donjon battus d'affilée, sans une seule mort
  if (c.drun?.did === did && !c.drun.died && !c.drun.beat.includes(b.id)) c.drun.beat.push(b.id);
  const flaw = lastB && c.drun?.did === did && !c.drun.died && flawOpen(c, u, did) && d.bosses.every(x => c.drun.beat.includes(x.id)), flawFirst = flaw && !c.flawless?.[did];
  if (lastB) delete c.drun;
  let flawMsg = '', flawTk = 0, flawIns = 0;
  if (flaw) {
    c.flawless = c.flawless || {}; c.flawless[did] = (c.flawless[did] || 0) + 1;
    const owned = new Set([...(c.inv || []), ...Object.values(c.eq || {})]), fresh = b.loot.filter(x => !owned.has(x) && !drops.includes(x));
    const pool = fresh.length ? fresh : b.loot.filter(x => !drops.includes(x));   // un objet en plus, de préférence un que tu n'as pas, jamais un doublon du butin
    if (pool.length) drops.push(pool[Math.floor(Math.random() * pool.length)]);
    if (flawFirst) { xp = Math.round(xp * 1.5); flawTk = giveTokens(c, 1); flawIns = 1; c.insignia += 1; }
    const nf = Object.keys(c.flawless).length;
    flawMsg = `<div class="flawless">🛡️ <b>Sans une égratignure !</b> Tout le ${u.raid ? 'raid' : 'donjon'} sans mourir : un objet de plus${flawFirst ? ', XP ×1,5, or ×2, un jeton et un insigne' : ', or ×1,5'}.${flawFirst && nf === 3 ? '<br>🏅 Trois donjons sans mourir : tu gagnes le titre <b>l\'Intouchable</b>.' : ''}${!u.raid && relicOf(did) ? '<br>🔥 Le dernier défi du donjon s\'ouvre : <b>le Gantelet</b>.' : ''}</div>`;
  }
  const HD = bossDown(c, did, { last: lastB, nb: d.bosses.length, loot: () => rollBossLoot(d.bosses[Math.random() * d.bosses.length | 0]) }); drops.push(...HD.loot);   // Héritage : contrats tenus, pièce de lignée
  if (lastB) { delete c.dhp; delete c.dflags; } else c.dhp = { did, hp: Math.min(maxHP(c), res.hp + (TF.drainSoul ? Math.round(maxHP(c) * TF.drainSoul) : 0)), t: Date.now() };
  if (!lastB && TF.corruption && res.errs === 0) dflags(c, did).corr = 1;   // Corruption : boss sans erreur, le suivant commence affaibli
  if (cleared && first) c.dungeonsDone++;
  const tk = !cleared ? 0 : first ? giveTokens(c, 1) : replayTok(c); // un jeton pour le donjon entier, pas par boss ; rejoué : le premier du jour
  const rm = TFb.resDouble ? 2 : 1, stoneN = (lastB && TFb.dungeonStone ? 1 : 0) * rm;   // Récolte élémentaire, Terre-mère
  const mats = giveMats(c, { iron: first ? 2 : 0, stone: stoneN });
  const ins = first ? 1 : 0; c.insignia += ins;
  const bcop = Math.round(((first ? 250 : 60) + (TFb.bossGold ? levelOf(c.xp).level * TFb.bossGold : 0)) * (1 + (TFb.dungeonGoldK || 0)) * (flaw ? (flawFirst ? 2 : 1.5) : 1));   // Vol à la tire, Maître voleur
  if (await results({ title: `${b.name} est ${b.f ? 'vaincue' : 'vaincu'} !`, stars: res.stars, xp, copper: bcop + HD.copper, loot: [...new Set(drops)], msg: (cleared && first ? `🏆 ${u.raid ? 'Raid' : 'Donjon'} terminé : ${esc(d.name)}.${u.raid ? raidNext(c, u.raid) : u.letter ? ' Au fond, une enveloppe.' : unitAfter(c, u)}` : '') + raidMsg + flawMsg + HD.msg + tokMsg(tk + flawTk, mats, ins + flawIns) + profLootText(profLoot(c, 'boss', u)), tk: tk + flawTk }) === 'bg') return toBG();
  if (u.raid && c.ng) { if (did === 'aq40' && first) return ngEnding(c); if (cleared && first) { const sc = ngScene(c); if (sc) { themeOff(); await playScene(c, sc.id); return afterScene(c, sc.id); } } }
  else if (u.raid && did === 'aq40' && first) await a2Ending(c);
  if (u.letter && cleared && !letterDone(c, u)) { themeOff(); return openLetter(u); }   // la lettre était au fond du donjon
  if (u.sea && cleared && first) { const s = `vy${u.sea}w${c.faction}${c.ng.story.pick?.fin === 1 ? 'B' : 'A'}`; themeOff(); if (!c.ng.story[s]) await playScene(c, s); ngAct = 3; tab = 'map'; return hub(); }   // la promesse de l'escale est tenue
  if (u.ng && !u.letter && cleared && first) { const s = sceneAfter(u.id); if (s && !c.ng.story[s]) { themeOff(); await playScene(c, s); return afterScene(c, s); } }
  dungeonView(u);
}
// Le dernier chapitre d'écriture est fini : la prononciation peut s'effacer
async function readNow(c) {
  if (c.learn !== 1 || !CHAPTERS.every(ch => chapterDone(c, ch.id))) return; c.learn = 2; saveLocal(); sfx('epic');
  const r = await modal(`<div class="center">${icon('sp_glyph', { size: 72, color: '#ffdc6e', bg: '#1c1712' })}</div><h2 class="center">Tu sais lire le khmer !</h2><p>La prononciation peut maintenant s'effacer. Le plus formateur est de la flouter : tu lis d'abord, et tu la touches pour vérifier.</p><p class="small muted">Ce choix se change à tout moment dans les Options.</p>`, [{ t: 'La flouter' }, { t: 'La cacher', c: 'ghost' }, { t: 'La garder', c: 'ghost' }]);
  if (r === 0) c.opts.trSoft = true; if (r === 1) c.opts.translit = false; saveLocal();
}
async function finishScript(chId, lessonIds, res, isTest) {
  const c = me();
  const fresh = lessonIds.filter(id => !c.script[id]);
  lessonIds.forEach(id => c.script[id] = Math.max(c.script[id] || 0, res.stars));
  const xp = Math.round((fresh.length ? 6 * fresh.length + 4 : 3) * XPK * classBonus(c, res, 'script'));
  const msg = isTest ? (lessonIds.length ? 'Chapitre validé !' : 'Il faut au moins 2 étoiles pour valider le chapitre. Suis les leçons une par une.') : (fresh.length ? 'Leçon validée.' : '');
  const tk = 0;
  const mats = giveMats(c, { scroll: fresh.length ? 2 : 0 });
  await results({ title: isTest ? 'Épreuve du chapitre' : 'Leçon terminée', stars: res.stars, xp, copper: fresh.length ? 10 * res.stars * fresh.length : 3, msg: msg + takeRaceMsg() + tokMsg(tk, mats) });
  await revealLetters(c, fresh);
  await grantTutorial(c, chId);
  await readNow(c);
  chapterView(chId);
}
// Séance de la Stèle : les mots réussis tiennent plus longtemps
async function finishMem(res) {
  const c = me(), up = res.memUp || 0, down = res.memDown || 0, s = n => n > 1 ? 's' : ''; mission(c, 'review');
  const mats = up ? giveMats(c, { scroll: 1 }) : {}, T = memTier(c);
  const msg = [up && `<b>${up}</b> mot${s(up)} tien${up > 1 ? 'nent' : 't'} plus longtemps.`, down && `<b>${down}</b> revien${down > 1 ? 'nent' : 't'} demain.`, !up && !down && 'Aucun mot ne s\'effaçait : bon entraînement.'].filter(Boolean).join(' ')
    + (raceGift(c) === 'tauren' && up ? (c.vigil = Math.min(TAUREN_CAP, (c.vigil || 0) + TAUREN_WORD * up), `<br>${icon('totem', { frame: false, size: 16, color: '#e0b070' })} Mémoire des anciens : <b>+${Math.round(c.vigil * 100)} % d'XP</b> sur ta prochaine leçon.`) : '');
  const day = new Date().toDateString(), tk = res.stars >= 3 && c.pvp.revDay !== day ? giveTokens(c, 1, false) : 0; if (tk) c.pvp.revDay = day;   // le jeton du jour, comme la révision
  if (await results({ title: 'La Stèle', stars: res.stars, xp: Math.round(sideXP(c, 'mem', .05 * res.stars / 3 * Math.min(1, (4 + up) / 12), (4 + up) * res.stars) * classBonus(c, res, 'review')), copper: 12 * res.stars + 4 * up, tk, msg: msg + tokMsg(tk, mats) + craftMats(c, up >= 5 ? 1 : 0, !!modeOf(c)) }) === 'bg') return toBG();
  if (T) { sfx('epic'); await modal(`<div class="center">${icon('sp_glyph', { size: 76, color: '#ffdc6e', bg: '#1c1712' })}</div><h2 class="center">${esc(T[1])}</h2><p class="center"><b>${T[0]} mots solides.</b><br>+2 % d'XP et de pièces, pour toujours.</p><p class="small center">Nouveau titre : « ${esc(T[1])} » (onglet Héros).</p>`, [{ t: 'Magnifique' }]); }
  memView();
}
// Fin d'une descente dans la mine : XP, jeton du jour (trois étages remontés), Secourisme, missions
function finishMine(c, r) {
  const stars = Math.min(3, r.floors), day = today(); mission(c, 'review');
  const tk = stars >= 3 && c.pvp.revDay !== day ? giveTokens(c, 1, false) : 0; if (tk) c.pvp.revDay = day;
  const res = { rx: RACE_XP[raceGift(c)]?.fixed ? r.healed : 0, hasDlg: r.types.includes('dlg'), listen: r.types.filter(t => ['l', 'cv', 'd'].includes(t)).length, write: 0 };
  const base = Math.round(sideXP(c, 'mine', .05 * stars / 3 + .001 * Math.min(10, r.healed), 4 * stars + 2 + Math.min(10, r.healed / 2)) * classBonus(c, res, 'review')), g = xpGain(c, base), up = addXP(c, base); if (up) { grantFree(c); setTimeout(() => { sfx('lvl'); toast(`Niveau ${levelOf(c.xp).level} !`); }, 900); }
  const html = `<div class="small">${takeRaceMsg()}${tokMsg(tk, {})}</div>${firstAidReview(c, r.healed)}`; return { xp: g.total, html };
}
async function finishReview(res) {
  // une révision parfaite (3 étoiles) donne un jeton, une fois par jour
  const day = new Date().toDateString(), pv = me().pvp; mission(me(), 'review');
  const tk = res.stars >= 3 && pv.revDay !== day ? giveTokens(me(), 1, false) : 0;
  if (tk) pv.revDay = day;
  const mats = giveMats(me(), { scroll: 1 });
  if (await results({ title: 'Révision', stars: res.stars, xp: Math.round(sideXP(me(), 'rev', .04 * res.stars / 3, 8 * res.stars) * classBonus(me(), res, 'review')), copper: 15 * res.stars, msg: 'Les points réussis deux fois sortent de la révision.' + takeRaceMsg() + tokMsg(tk, mats) + firstAidReview(me(), me()._healed || 0), tk }) === 'bg') return toBG();
  tab = 'map'; hub();
}

boot();

/* ============ Partie A2 : choix du mode et zone des 12 unités ============ */
// Document de conception, onglet « Programme A2 ». Version minimale : le mode est retenu et donne son bonus,
// la langue de l'interface ne change pas encore.
const A2_MODES = [
  { id: 'classic', name: 'Classique', km: 'ធម្មតា', desc: 'Comme à l\'acte 1 : consignes, menus et explications en français.', bonus: 'Aucun bonus.', c: '#c9b48a' },
  { id: 'assist', name: 'Hardcore assisté', km: 'ពិបាក មានជំនួយ', desc: 'Comme le Classique, mais dans les exercices et les épreuves, les consignes et les réponses proposées sont en khmer.', bonus: '+4 % d\'XP, +10 % d\'or · titre « l\'Obstiné »', c: '#c0c8d0' },
  { id: 'hard', name: 'Hardcore', km: 'ពិបាក', desc: 'Leçons, examens, révisions et histoires en khmer, sans traduction ni translittération ; les règles du jeu en français. Pas de mort définitive : seulement l\'immersion.', bonus: '+10 % d\'XP, +25 % d\'or · titre « Hardcore », Raptor rouge', c: '#ffd24a' }
];
const a2Started = (c, id) => { const u = D.unitById[id]; return !!u && u.quests.some(q => questDone(c, u, q)); };
// sceau du mode d'une unité : le mode le plus bas joué pendant l'unité
function ngCur(c) { return D.units.find(u => !unitDone(c, u)) || null; }
function a2Seal(c) {
  if (c.ng) { const u = ngCur(c), r = A2_RANK[c.ng.mode]; if (u && a2Started(c, u.id)) c.ng.seal[u.id] = Math.min(c.ng.seal[u.id] ?? r, r); return; }
  const p = a2Cur(c), r = A2_RANK[c.a2.mode]; c.a2.seal = c.a2.seal || {};
  if (p && a2Started(c, p.id)) c.a2.seal[p.id] = Math.min(c.a2.seal[p.id] ?? r, r);
}
function a2SetMode(c, id) {
  if (c.ng) { a2Seal(c); if (id === 'hard') c.opts.translit = false; c.ng.mode = id; a2Seal(c); saveLocal(); return kmUI(c); }
  c.a2 = c.a2 || {}; c.a2.seal = c.a2.seal || {}; c.a2.sv = 1;
  const p = a2Cur(c), r = A2_RANK[id], L0 = levelOf(c.xp).level;
  if (!c.a2.mode && p && L0 < p.levels[0]) { c.xp = xpAt(p.levels[0]); c.a2.leap = L0; grantFree(c); }   // Medivh : le héros entre dans la partie A2 au niveau qu'elle demande
  if (p && a2Started(c, p.id)) c.a2.seal[p.id] = Math.min(c.a2.seal[p.id] ?? A2_RANK[c.a2.mode ?? id], r);
  if (id === 'hard') c.opts.translit = false;   // verrouillée en Hardcore
  c.a2.mode = id; c.a2.since = c.a2.since || today(); saveLocal(); kmUI(c);
}
// Partie du jeu (A1 ou A2, voir game.js) : à appeler AVANT de dessiner un écran. Les modes Hardcore (interface khmère,
// translittération verrouillée, bonus) ne s'appliquent que dans la partie A2.
function goPart(p, c = me()) {
  setPart(p); document.body.dataset.part = part();
  kmUI(c);
}
// Interface en khmer (js/kmui.js) et textes du jeu, selon le mode
function kmUI(c) {
  setKmTable(D.kmui); kmData(c);
  setKmUI(a2Mode(c), a2Mode(c) === 'hard' && c?.opts?.kmAll);
}
// Chaque objet qui a un champ km prend ses textes khmers (on), ou retrouve son français.
// only : champs qui prennent leur khmer (les récits d'un boss), les autres restent en français
function kmSwap(o, on, only) {
  if (!o?.km) return;
  if (!o._fr) o._fr = Object.fromEntries(Object.keys(o.km).map(k => [k, o[k]]));
  Object.assign(o, on ? o.km : o._fr);
  if (on && only) for (const k in o.km) if (!only.includes(k)) o[k] = o._fr[k];
}
// Hardcore : exercices, récits et grammaire en khmer (et les règles du jeu avec l'option « Tout en khmer »).
// Hardcore assisté : seulement les exercices et les épreuves (consignes, questions, réponses proposées).
function kmData(c) {
  const m = a2Mode(c), ex = o => kmSwap(o, m === 'assist' || m === 'hard'), lo = o => kmSwap(o, m === 'hard'), all = !!c?.opts?.kmAll, game = o => kmSwap(o, m === 'hard' && all);
  const boss = b => { kmSwap(b, m === 'hard', all ? null : ['story', 'skill']); game(b.mechanic); b.mechanic?.list?.forEach(game); }, dung = d => { lo(d); d?.bosses.forEach(boss); };
  const quest = q => { lo(q); if (q.ce?.doc) ex(q.ce.doc); [...(q.items || []), ...(q.exam || [])].forEach(ex); };
  allUnits().filter(moded).forEach(u => {
    lo(u); lo(u.elite); game(u.elite?.mechanic); Object.values(u.elite?.sig || {}).forEach(game); u.quests.forEach(quest);
    new Set(typeof u.dungeon === 'string' ? [u.dungeon] : Object.values(u.dungeon || {})).forEach(did => dung(D.dungeons[did]));
  });
  if (c?.ng) D.base.units.filter(u => !isA1(u)).forEach(u => u.quests.forEach(q => (q.exam || []).forEach(ex)));   // questions de la première partie revues dans l'acte 2
  (D.raidUnits || []).forEach(({ raid: r }) => { lo(r); if (r.quest) quest(r.quest); r.new.forEach(ex); });
  ['mc', 'ony', 'zg', 'bwl', 'aq40'].forEach(id => D.dungeons[id] && dung(D.dungeons[id]));
  if (D.exam2) kmExam(ex, lo);
  (D.preps || []).forEach(p => { lo(p); [p.co, ...p.co.qs, p.ce.doc, ...p.ce.qs, p.msg].forEach(ex); });
  [...(D.a2?.units || []), ...(D.ng?.plan || [])].forEach(lo);
  gramPts().filter(p => p.ng || !p.unit.startsWith('a1')).forEach(p => { lo(p); ex(p.check); });
}
function a2Choice(from) {
  themeOff(); if (from !== 'opts') goPart('a2');
  const c = me(), cur = modeOf(c);
  app.innerHTML = hudHTML(c) + `<button class="btn ghost small" data-back>← ${from === 'opts' ? 'Options' : 'Carte'}</button>
    <div class="poster lone up sm">${zoneArt('Marais des Chagrins')}<div class="pshade"></div><div class="pbody"><h2>Le choix de Medivh</h2></div></div>
    <div class="panel"><p>Medivh referme le journal de bord de la Voile sanglante. « Tu lis, tu écoutes, tu réponds : le khmer n'est plus une langue étrangère pour toi. Pour la suite du voyage, comment veux-tu que je te parle ? »</p>
    <p>${kmHTML('ឥឡូវ អ្នកចង់រៀនបែបណា?')}</p><p class="small muted">« Maintenant, comment veux-tu apprendre ? »</p></div>
    <div class="list">${A2_MODES.map(m => `<button class="pcard2 ${cur === m.id ? 'on' : ''}" style="--pc:${m.c}" data-mode="${m.id}">${ico(m.id === 'classic' ? 'shield' : 'elite', { color: m.c, bg: '#1d1a26' })}<div class="grow"><b>${esc(m.name)}</b>${cur === m.id ? ' <span class="small muted">· mode actuel</span>' : ''}<div>${kmHTML(m.km)}</div><div class="small">${esc(c.ng && m.id === 'classic' ? 'Consignes, menus et explications en français.' : m.desc)}</div><div class="small muted">${esc(m.bonus)}</div></div></button>`).join('')}</div>
    <p class="small muted">Modifiable à tout moment dans les Options. Monter d'un mode : effet immédiat. Descendre : l'unité en cours compte dans le mode le plus bas. Les récompenses déjà gagnées restent.</p>` + tabsHTML();
  $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; hub(); });
  $('[data-back]').onclick = () => { tab = from === 'opts' ? 'opt' : 'map'; if (!c.a2?.mode) c.mapPart = 'a1'; hub(); };
  $$('[data-mode]').forEach(b => b.onclick = () => {
    const id = b.dataset.mode, M = A2_MODES.find(m => m.id === id);
    if (cur !== id) { a2SetMode(c, id); if (!c.a2?.leap) { sfx('loot'); toast(`Mode ${M.name} choisi.`); } }
    if (c.ng) { tab = 'map'; return hub(); }
    const L0 = c.a2.leap; if (L0) { delete c.a2.leap; saveLocal(); a2View(); sfx('lvl'); return lvModal(c, L0, levelOf(c.xp).level, '<p>Le DELK A1 ouvre un nouveau monde. Medivh te donne la force d\'y entrer.</p>').then(() => a2View()); }
    a2View();
  });
  scrollTo(0, 0);
}
function a2View() {
  themeOff(); setA2Run(false);
  const c = me(); if (c.ng) { tab = 'map'; return hub(); }   // la Nouvelle Partie+ a sa propre carte
  if (!c.a2?.mode) return a2Choice();
  goPart('a2');
  a2Seal(c); memSync(c); saveLocal();
  const M = A2_MODES.find(m => m.id === c.a2.mode);
  const seal = id => { const r = c.a2.seal?.[id]; if (r == null) return ''; const m = A2_MODES[r]; return `<span class="u3m" style="color:${m.c}" title="Mode de l'unité ${esc(m.name)}">◆</span>`; };
  tab = 'map'; if (c.mapPart !== 'a2') { c.mapPart = 'a2'; saveLocal(); }
const P2 = D.a2?.units || [], nx = nextStep(c), nd = P2.filter(p => D.unitById[p.id] && unitDone(c, D.unitById[p.id])).length;
  const ngBan = wideBan('data-ngo', zoneArt('Maleterres de l\'Ouest', { night: true }), 'Nouvelle Partie+', ngChild(c) ? 'Déjà commencée : change de héros pour y jouer' : `Un nouveau héros. Et un vieil ennemi que tu connais bien.${legCount(c) < 4 ? ` Métiers à transmettre : ${legCount(c)} sur 4.` : ''}`, !!ngChild(c), '#b06cff');
  app.innerHTML = hudHTML(c) + partSwitch(c, 'a2') + stepPoster(c, nx?.u && !isA1(nx.u) ? nx : null) + `
    ${dockHTML(c)}${ngReady(c) && !ngChild(c) ? ngBan : ''}
    <div class="mhead"><h2>Acte 2</h2>${modeChip(M)}<span class="small muted">${nd}/${P2.length} unités</span></div>
    <div class="u3g">${P2.map(p => unitTile(c, p, seal(p.id))).join('')}</div>${pathBarHTML(c)}
    ${prepsHTML(c)}${raidsHTML(c)}${ngReady(c) && ngChild(c) ? ngBan : ''}` + tabsHTML();
  $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; hub(); });
  wirePartSwitch(c);
  wireDock(c); $('[data-ngo]')?.addEventListener('click', () => startNG(c));
  wireRaids(c); wirePreps(c); floatGlyph(c); wirePathBar(c); if (!booting) pathNews(c).then(() => bagOffer(c));
  wireJourney(c);
  fitTitles(); scrollTo(0, 0);
}
/* ============ Nouvelle Partie+ : la carte de l'acte 1 ============ */
// la première scène du Rival à vivre, dès que son donjon est tombé
function sceneLabel(c, s) {
  const fr = `${s.ch ? `Chapitre ${s.ch}` : 'Un souvenir'} · ${c.ng.rival.sex === 'f' && s.titleF || s.title}`; if (c.ng.mode !== 'hard') return fr;
  return `${s.ch ? `ជំពូក ${'០១២៣៤៥'[s.ch]}` : 'អនុស្សាវរីយ៍'} · ${s.km}`;
}
const afterDone = (c, a) => !a || (a === 'duel' ? !!c.ng.duel : a === 'duel2' ? !!c.ng.duel2 : D.unitById[a] ? unitDone(c, D.unitById[a]) : raidDone(c, a));
const ngScene = c => sceneList(c).find(s => !c.ng.story[s.id] && (s.if == null || c.ng.story.pick?.fin === s.if) && afterDone(c, s.after));
async function startNG(o, trial) { if (!trial && !await legWarn(o)) return; S.cur = o.id; useCampaign(o); saveLocal(); setA2Run(false); goPart('a1', null); create({ o, trial }); scrollTo(0, 0); }
let ngAct = 0;
// Essai de l'acte 3 : un héros neuf, comme s'il venait de finir la Nouvelle Partie+ ; les autres parties ne bougent pas
function seaTrial(o) {
  S.cur = o.id; useCampaign(o); const H = o.faction === 'A' ? 'H' : 'A', cls = o.cls, race = D.classes.factions[H].races.find(r => D.classes.races[r].classes.includes(cls)) || D.classes.factions[H].races[0];
  const c = ngChar(o, { name: 'Capitaine', race, cls: D.classes.races[race].classes.includes(cls) ? cls : D.classes.races[race].classes[0], sex: o.sex || 'm', mode: 'classic' }, true);
  S.chars.push(c); S.cur = c.id; useCampaign(c); c.xp = xpAt(60); D.units.forEach(u => { u.quests.forEach(q => { c.stars[`${u.id}.${q.id}`] = 2; }); const d = dungeonOf(c, u); D.dungeons[d]?.bosses.forEach(b => { c.kills[`${d}.${b.id}`] = 1; }); c.kills[`${u.id}.elite`] = 1; if (u.letter) (c.ng.letters ||= {})[u.id] = 1; });
  (D.raids || []).forEach(r => D.dungeons[r.id]?.bosses.forEach(b => { c.kills[`${r.id}.${b.id}`] = 1; })); c.kills = { ...c.kills, ...Object.fromEntries((D.dungeons.aq40?.bosses || []).map(b => [`aq40.${b.id}`, 1])) };
  c.ng.end = today(); c.ng.duel = c.ng.duel2 = { n: 1, best: 2 }; sceneList(c).forEach(s => { c.ng.story[s.id] = 1; }); c.ng.story.pick = { fin: 0 }; c.copper = 100000; c.ng.lamps = 0; c.ng.dim = {}; D.bastion.buildings.forEach(b => { if (b.id !== 'statue') c.bastion[b.id] = Math.max(1, o.bastion?.[b.id] || 0); c.open['b_' + b.id] = c.known['b_' + b.id] = 1; });
  (D.path || []).forEach(p => { c.open[p.id] = c.known[p.id] = 1; }); c.mats = { wood: 30, stone: 15, iron: 15, scroll: 10 }; ngArm(c); saveLocal(); ngAct = 0; tab = 'map'; hub(); scrollTo(0, 0);
}
// l'histoire est finie : l'affiche rappelle la fin choisie
const ngEndPoster = c => { const A = c.ng.story.pick?.fin !== 1, f = c.ng.rival.sex === 'f'; return `<div class="poster lone jp"><svg class="rvart" viewBox="0 ${A ? 20 : 84} 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${rvArt(A ? 'room' : 'port', 'e')}</svg><div class="pshade" style="background:linear-gradient(#0000 18%,#0b0810e0 72%)"></div><div class="pbody"><h3>${A ? 'La troisième marche' : f ? 'La menuisière' : 'Le menuisier'}</h3><p class="jnext">${A ? `${esc(c.ng.rival.name)} est ${f ? 'rentrée' : 'rentré'} à la maison.` : `${esc(c.ng.rival.name)} sculpte des chevaux de bois au marché du fleuve.`}</p><button class="btn block pgo" data-ngend>Relire l'histoire</button></div></div>`; };
function ngView(c) {
  setA2Run(false); goPart('a2'); trSoftOn(c); a2Seal(c); memSync(c); if (grantFree(c)) saveLocal();
  setFx(c.opts.fx !== false); audioSettings(c.opts.snd); listening(false); setScene('map');
  const M = A2_MODES.find(m => m.id === c.ng.mode), nx = nextStep(c);
  if (voyReady(c) && c.voy && (!ngAct || ngAct === 3)) return seaView(c, M);
  const act = c.ng.duel && ngAct !== 1 ? 2 : 1, P = D.ng.plan.filter(p => isA1(p) === (act === 1)), nd = P.filter(p => unitDone(c, D.unitById[p.id])).length;
  const seal = id => { const r = c.ng.seal[id]; if (r == null) return ''; const m = A2_MODES[r]; return `<span class="u3m" style="color:${m.c}">◆</span>`; };
  app.innerHTML = hudHTML(c) + (nx ? stepPoster(c, nx) : voyReady(c) && !c.voy ? voyPoster(c) : ngEndPoster(c)) + `
    ${dockHTML(c)}${oubliCard(c)}${c.ng.duel ? segHTML('data-ngact', String(act), [['1', 'Acte 1'], ['2', 'Acte 2'], ...(c.voy ? [['3', 'Acte 3']] : [])]) : ''}
    <div class="mhead"><h2>${act === 1 ? 'Acte 1' : 'Les lettres'}</h2>${modeChip(M)}<span class="small muted">${nd}/${P.length} ${act === 1 ? 'unités' : 'lettres'}</span></div>
    <div class="u3g">${P.map(p => unitTile(c, p, seal(p.id))).join('')}</div>${pathBarHTML(c)}${act === 1 ? duelBan(c, nd === P.length) : raidsHTML(c) + duelBan(c, raidsAll(c), 2)}` + tabsHTML();
  $$('[data-ngact]').forEach(b => b.onclick = () => { ngAct = +b.dataset.ngact; keepScroll(() => ngView(c)); }); wireRaids(c); wireDock(c); $('[data-duel2]')?.addEventListener('click', () => startDuel(c, 2)); $('[data-ngend]')?.addEventListener('click', () => journalView(c, modal)); $('[data-voy0]')?.addEventListener('click', () => discover(c));
  wireTabs(); $('[data-oub]')?.addEventListener('click', e => { const id = e.currentTarget.dataset.oub; sfx('tap'); tab = 'bastion'; bpane = 'bld'; id === 'home' ? buildingView('home') : signView(c, id); }); $('[data-duel]')?.addEventListener('click', () => startDuel(c)); 
  floatGlyph(c); wirePathBar(c); wireJourney(c); fitTitles();
  if (!booting) { loginReward(c); pathNews(c).then(() => bagOffer(c)); }
}
// L'acte 3 : le navire, la carte aux douze croix et l'escale (js/port.js)
function seaView(c, M) {
  app.innerHTML = hudHTML(c) + `${segHTML('data-ngact', '3', [['1', 'Acte 1'], ['2', 'Acte 2'], ['3', 'Acte 3']])}${act3HTML(c)}${dockHTML(c)}${oubliCard(c)}${pathBarHTML(c)}` + tabsHTML();
  $$('[data-ngact]').forEach(b => b.onclick = () => { ngAct = +b.dataset.ngact; hub(); scrollTo(0, 0); }); wireDock(c); wireAct3(c, () => keepScroll(() => ngView(c)));
  wireTabs(); $('[data-oub]')?.addEventListener('click', e => { const id = e.currentTarget.dataset.oub; sfx('tap'); tab = 'bastion'; bpane = 'bld'; id === 'home' ? buildingView('home') : signView(c, id); });
  floatGlyph(c); wirePathBar(c); if (!booting) { loginReward(c); pathNews(c).then(() => { if (!document.querySelector('.cro')) bagOffer(c); }); }
}
// Le duel : la bannière sous les unités, l'affiche du combat, puis la fin de l'acte
const duelBan = (c, open, w = 1) => { const D2 = w === 2, X = D2 ? c.ng.duel2 : c.ng.duel, n = esc(c.ng.rival.name);
  return `<button class="wban duelban ${open ? '' : 'off'}" data-duel${D2 ? '2' : ''} ${open ? '' : 'disabled'} style="--wc:#b06cff"><svg class="rvart" viewBox="0 ${D2 ? '-50' : '130'} 400 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${rvArt(D2 ? 'hall' : 'arena', 'b')}</svg><span class="pshade"></span><span class="grow"><b class="ut">${D2 ? 'Le dernier duel' : 'Le premier duel'}</b><span class="small">${!open ? (D2 ? 'Rapporte les quatre souvenirs cachés dans les raids' : 'Finis les dix unités de l\'acte 1 pour entrer dans le cercle') : X ? `Gagné${X.n > 1 ? ` ${X.n} fois` : ''} · ${D2 ? 'ses souvenirs se revivent quand tu veux' : `${n} accepte toujours une revanche`}` : D2 ? `${n} t'attend derrière la grande porte` : `${n} t'attend dans le cercle`}</span></span>${open ? rFace(c.ng.rival, 46) : icon('lock', { frame: false, size: 20, color: '#b9ad95' })}</button>`; };
async function afterScene(c, id) {
  if (id === 'ch4') ngAct = 2; tab = 'map'; hub(); if (id === 'ch3') startDuel(c); if (id === 'ch5') startDuel(c, 2); if (id === 'ch5b') raidView('aq40'); if (id === 'finA' || id === 'finB') return ngReward(c);
  if (id === 'r4') { const s = ngScene(c); if (s) { await playScene(c, s.id); return afterScene(c, s.id); } }   // la porte s'ouvre : le chapitre 5 suit aussitôt
}
// Une production écrite (js/pe.js) : écrite depuis l'unité ou depuis le Carnet, où elle se relit ensuite
async function openPE(u, book = false) {
  const c = me(), old = peSt(c, u); goPart(partOfUnit(u)); themeOff(); const back = () => book ? peBook(c, x => openPE(x, true), () => hub()) : unitView(u.id);
  let r = await peView(c, u, { read: old > 0 && !peDraft(c, u) }); if (r === 'again') r = await peView(c, u); listening(false); if (!r) return back();
  const p = c.pe[(u.ng && !u.sea ? 'n:' : '') + u.id], base = rewardXP(u, 'text'), xp = !old ? base * fightMult(r.st) : r.st > old ? base * (fightMult(r.st) - fightMult(old)) : base * .15 * dayShare(c, 'pe'), ins = old < 3 && r.st >= 3 ? 1 : 0;
  p.st = Math.max(old, r.st); p.n++; c.insignia += ins; const mats = old ? {} : giveMats(c, { scroll: 2 }), [n, t] = peCount(c); saveLocal();
  sceneArt = artOf(c, u);
  await results({ title: peTitle(c, u), stars: r.st, xp: Math.round(xp), copper: old ? 10 : 30 * r.st * (u.sea ? D.units.length + D.sea.indexOf(u) + 1 : D.units.indexOf(u) + 1), msg: `<div class="flawless">📜 <b>${old ? 'Ta page est réécrite.' : 'Une page de plus dans ton Carnet.'}</b> ${r.ok} mot${r.ok > 1 ? 's' : ''} juste${r.ok > 1 ? 's' : ''} sur ${r.n} du premier coup.${old ? '' : ` ${n} texte${n > 1 ? 's' : ''} écrit${n > 1 ? 's' : ''} sur ${t}.`}</div>` + tokMsg(0, mats, ins) });
  sceneArt = null; back();
}
// Une lettre : au fond du donjon, on lui rend ses mots (js/letter.js), puis l'histoire continue
async function openLetter(u) {
  const c = me(), again = letterDone(c, u); goPart('a2'); themeOff(); const r = await letterView(c, u, { read: again }); listening(false); if (!r || again) return unitView(u.id);
  (c.ng.letters ||= {})[u.id] = 1; const L = c.ng.story.words ||= []; r.words.forEach(w => { if (!L.includes(w)) L.push(w); }); mission(c, 'quest');
  const stars = r.errs === 0 ? 3 : r.errs < 3 ? 2 : 1, tk = giveTokens(c, 1), mats = giveMats(c, { scroll: 2 }), n = D.units.filter(x => act2(x) && letterDone(c, x)).length, her = 0; c.insignia += 1; saveLocal();
  await results({ title: r.words.length > 1 ? 'Ses mots sont revenus' : 'Son mot est revenu', stars, xp: Math.round(rewardXP(u, 'letter', c) * fightMult(stars)), copper: 400, loot: [ELITE_REWARD[u.id], REWARD[`${u.id}.q3`], REWARD[`${u.id}.q5`]].filter(Boolean).map(k => rewardKey(c, 'n:' + k)), tk, msg: `<div class="flawless">✉️ <b>Lettre ${n} sur 12.</b> ${r.words.length > 1 ? `${r.words.length} mots rendus` : 'Un mot rendu'} à ${esc(c.ng.rival.name)}.${unitDone(c, u) && herTodo(c).length ? ' Un choix t\'attend dans l\'Arbre d\'Héritage.' : ''}${n < 12 ? unitAfter(c) : ''}</div>` + tokMsg(tk, mats, 1) });
  const s = ngScene(c); if (s) { await playScene(c, s.id); return afterScene(c, s.id); }
  tab = 'map'; hub();
}
// Ses questions : d'abord les mots que TU oublies le plus (la Stèle), puis tout l'acte 1, les erreurs en tête
function duelDraw(c, n, mem, w = 1) {
  const lost = memLost(c, mem).map(({ w, it }) => ({ ...it, key: `script.duel.${w.k}` })), E = c.errors || {}, U = D.units.filter(u => isA1(u) === (w === 1));
  const all = shuffle(U.flatMap(u => u.quests.flatMap(q => (q.exam || []).map((it, i) => ({ ...it, key: `${u.id}.${q.id}.x${i}` }))))).sort((a, b) => (E[b.key] ? 1 : 0) - (E[a.key] ? 1 : 0));
  const types = {}, rest = all.filter(it => { const k = it.t; types[k] = (types[k] || 0) + 1; return !['cv', 'r', 's'].includes(k); });
  const items = shuffle([...lost, ...rest.slice(0, Math.max(0, n - lost.length))]);
  return { items, reserve: rest.slice(Math.max(0, n - lost.length)) };
}
const duelUnit = (c, w) => D.unitById[w === 2 ? 'a2-12' : 'a1-10'];
function startDuel(c, w = 1) {
  const D2 = w === 2, u = duelUnit(c, w), X = D2 ? duel2Mech(c) : duelMech(c), r = c.ng.rival, tier = D2 ? NGK.duel : X.tier, K = dmgK(u.levels[1], tier), L = duelLines(c, D2 ? 'duel2' : 'duel'), pb = potBtn(c), n = X.n + hardN(c), ttl = D2 ? 'Le dernier duel' : 'Le premier duel'; goPart('a2');
  if (a2Mode(c) === 'hard' && c.opts.kmAll) [X.mechanic, ...X.mechanic.list].forEach(m => kmSwap(m, true));
  sceneArt = `<svg class="rvart" viewBox="0 ${D2 ? '-52' : '70'} 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${rvArt(D2 ? 'hall' : 'arena', 'm')}</svg>`;
  const RL = !D2 && r.lin && D.heritage?.rival[r.lin];   // sa lignée : un geste, une seule fois
  const ph = X.mechanic.list.map((m, i) => `<div class="mech dph"><i>${i + 1}</i><span><b>${esc(m.name)}</b> : <span>${esc(mechDesc(m, K))}</span></span></div>`).join('');
  modal(`<div class="duelhead">${headArt(sceneArt, `<span data-trtxt>${esc(r.name)}</span>`, `<b>${ttl}</b>`, `<span class="mico dface">${rFace(r, 74)}</span>`)}</div>${D2 ? '<p data-ui>Sa barre n\'est pas sa vie : c\'est son <b>oubli</b>. Chaque réponse juste lui rend un souvenir. Vide-la, et l\'Œil lâchera prise.</p>' : '<p data-ui>Il te questionne sur les mots que <b>tu</b> oublies le plus. Au vainqueur, une réponse.</p>'}${fightFacts(c, maxHP(c), Math.round(ERR_DMG * K), holdErrors(c, K))}<p class="small muted">${D2 ? 'Trois phases, une par tiers de son oubli :' : 'Trois phases, une par tiers de sa vie :'}</p>${ph}${RL ? `<div class="mech"><b>${esc(RL.name)}</b> : <span>${esc(RL.desc)}</span></div>` : ''}${howHits(holdTxt(Math.round(ERR_DMG * K), maxHP(c), holdErrors(c, K)), assaultTxt(3, { tier: tier, K }))}${atoutsHTML(c)}`, [{ t: 'Plus tard', c: 'ghost' }, { t: D2 ? 'Lui rendre la mémoire' : 'Entrer dans le cercle' }, ...pb]).then(a => {
    if (a === 2) { buyPotion(c); return startDuel(c, w); }
    if (a !== 1) return;
    delete c.dhp; delete c.dflags;
    runSession({ title: r.name, mode: 'combat', a2: moded(u), lvl: u.levels[1], tier, duel: 1, ...(RL ? { rl: r.lin } : {}), lines: RL ? { ...L, rl: { km: RL.km, fr: RL.fr } } : L, ...(D2 ? { memories: 7 } : {}), boss: { name: r.name, mechanic: X.mechanic, duel: 1, ...(D2 ? { bar: 'Oubli' } : {}) }, ...duelDraw(c, n, X.mem, w), onEnd: res => D2 ? finishDuel2(c, res) : finishDuel(c, res),
      deathHTML: R => `<div class="center rvmini big"><div class="rvfig"><i class="aura"></i>${rFace(r, 110)}</div></div><h2 class="center">Tu tombes</h2><div class="center">${kmHTML(L.lose.km, { translit: !!c.opts.translit && c.ng.mode !== 'hard' })}${c.ng.mode === 'hard' ? '' : `<p class="muted" data-trtxt>« ${esc(L.lose.fr)} »</p>`}</div><p class="center small muted" data-ui>${D2 ? `Il restait ${R.bossHP} cran${R.bossHP > 1 ? 's' : ''} d'oubli.` : `Il lui restait ${R.bossHP} cran${R.bossHP > 1 ? 's' : ''} de vie.`} Ravive tes mots à la Stèle, puis reviens.</p>` });
  });
}
async function finishDuel(c, res) {
  const u = duelUnit(c, 1), first = !c.ng.duel; c.ng.duel = { n: (c.ng.duel?.n || 0) + 1, best: Math.max(c.ng.duel?.best || 0, res.stars) }; mission(c, 'kill');
  const ti = c.sex === 'f' ? ', Voleuse de mots' : ', Voleur de mots'; if (first && !c.ng.titles.includes(ti)) c.ng.titles.push(ti);
  const tk = first ? giveTokens(c, 3) : replayTok(c), ins = first ? 3 : 0; c.insignia += ins; saveLocal();
  await results({ title: 'Duel gagné !', stars: res.stars, xp: Math.round(rewardXP(u, 'boss', c) * (first ? 2 * fightMult(res.stars) : .15)), copper: first ? 1500 : 120, loot: first ? ['duel_cape'] : [], tk, msg: (first ? `<div class="flawless">⚔️ <b>${esc(c.ng.rival.name)} est à terre.</b> Tu gagnes le titre <b>${esc(ti.slice(2))}</b>.</div>` : '') + tokMsg(tk, {}, ins) });
  if (first || !c.ng.story.ch3b) await playScene(c, 'ch3b');
  ngAct = 0; tab = 'map'; hub();
}
async function finishDuel2(c, res) {
  const u = duelUnit(c, 2), first = !c.ng.duel2; c.ng.duel2 = { n: (c.ng.duel2?.n || 0) + 1, best: Math.max(c.ng.duel2?.best || 0, res.stars) }; mission(c, 'kill');
  const tk = first ? giveTokens(c, 3) : replayTok(c), ins = first ? 5 : 0; c.insignia += ins; saveLocal();
  await results({ title: 'L\'Œil a lâché prise', stars: res.stars, xp: Math.round(rewardXP(u, 'boss', c) * (first ? 1 : .1)), copper: first ? 4000 : 300, loot: first ? ['duel2_ring'] : [], tk, msg: (first ? `<div class="flawless">🕯️ <b>${esc(c.ng.rival.name)} se souvient.</b> Dans sa main, la bague de votre mère, rachetée il y a longtemps, et oubliée là.</div>` : '') + tokMsg(tk, {}, ins) });
  if (!c.ng.story.ch5b) { await playScene(c, 'ch5b'); return afterScene(c, 'ch5b'); }
  tab = 'map'; hub();
}
// C'Thun est tombé, à deux : la fin choisie, puis ses récompenses
async function ngEnding(c) {
  themeOn(dungTheme('aq40'), 'aq40'); sfx('win'); const s = ngScene(c); themeOff(); if (s) { await playScene(c, s.id); return afterScene(c, s.id); } tab = 'map'; hub();
}
async function ngReward(c) {
  if (c.ng.end) return; const A = c.ng.story.pick?.fin !== 1, r = c.ng.rival, f = r.sex === 'f', h = c.sex === 'f', ti = A ? (h ? ', Jamais seule' : ', Jamais seul') : ', Mémoire de deux'; c.ng.end = today();
  if (!c.ng.titles.includes(ti)) c.ng.titles.push(ti); c.copper += 10000;
  if (A) { if (!c.recruits.some(x => x.id === 'rival')) c.recruits.push({ id: 'rival', name: r.name, sex: r.sex || 'm', race: r.race, cls: r.cls, spec: D.recruits.classes[r.cls].specs[0].id, q: 5, origin: 'La maison aux sept marches', eq: {} }); }
  else giveItem(c, 'stone_whole');
  saveLocal(); sfx('epic'); const words = c.ng.story.words?.length || 0, let12 = D.units.filter(x => act2(x) && letterDone(c, x)).length;
  await modal(`<div class="center">${A ? `<div class="rvmini big"><div class="rvfig"><i class="aura"></i>${rFace(r, 120)}</div></div>` : rvShow('joined', c.name)}</div><h2 class="center">${A ? `${esc(r.name)} est ${f ? 'rentrée' : 'rentré'}` : 'La pierre entière'}</h2><p class="center">${A ? `${f ? 'Ta grande sœur' : 'Ton grand frère'} rejoint ta <b>Caserne</b> : une recrue légendaire, à tes côtés sur les champs de bataille.` : 'Les deux moitiés sont à toi : un bijou <b class="q5">légendaire</b>, et la mémoire de deux personnes.'}</p>
    <div class="facts"><span>10 unités</span><span>${let12} lettres</span><span>${words} mots rendus</span></div><p class="center small">Nouveau titre : <b>« ${esc(ti.slice(2))} »</b> · +1 pièce d'or<br><span class="muted">L'autre fin se lit maintenant dans le Journal du Rival.</span></p>`, [{ t: A ? 'Bienvenue à la maison' : 'Je me souviendrai' }]);
  tab = 'map'; hub();
}
window.__azkDuel = (w = 1) => startDuel(me(), w); window.__azkOpenLetter = id => openLetter(D.unitById[id]);
window.__azkScene = id => playScene(me(), id);
// accès direct pour les tests : window.__azkA2()
window.__azkA2 = () => a2View();
window.__azkEnd = () => { a2Ending(me()); };
