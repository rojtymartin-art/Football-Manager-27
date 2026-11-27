const FORMATIONS = {
  "4-3-3": { BR: 1, OBR: 4, ZÁL: 3, ÚTO: 3 }, "4-4-2": { BR: 1, OBR: 4, ZÁL: 4, ÚTO: 2 },
  "4-2-3-1": { BR: 1, OBR: 4, ZÁL: 5, ÚTO: 1 }, "3-5-2": { BR: 1, OBR: 3, ZÁL: 5, ÚTO: 2 },
  "5-3-2": { BR: 1, OBR: 5, ZÁL: 3, ÚTO: 2 }, "4-1-4-1": { BR: 1, OBR: 4, ZÁL: 5, ÚTO: 1 }
};

const FORMATION_COORDS = {
  "4-3-3": [[50,88],[15,68],[38,72],[62,72],[85,68],[25,46],[50,50],[75,46],[18,20],[50,15],[82,20]],
  "4-4-2": [[50,88],[15,68],[38,72],[62,72],[85,68],[15,44],[38,48],[62,48],[85,44],[35,18],[65,18]],
  "4-2-3-1": [[50,88],[15,70],[38,73],[62,73],[85,70],[36,53],[64,53],[20,33],[50,33],[80,33],[50,14]],
  "3-5-2": [[50,88],[24,70],[50,73],[76,70],[14,45],[33,50],[50,42],[67,50],[86,45],[35,17],[65,17]],
  "5-3-2": [[50,88],[12,64],[31,72],[50,74],[69,72],[88,64],[26,45],[50,48],[74,45],[35,18],[65,18]],
  "4-1-4-1": [[50,88],[15,70],[38,73],[62,73],[85,70],[50,56],[16,37],[38,39],[62,39],[84,37],[50,15]]
};

let audioCtx = null;
function playSound(type, enabled = true) {
  if (!enabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    const now = audioCtx.currentTime;
    if (type === "whistle") { osc.type = "sine"; osc.frequency.setValueAtTime(2600, now); osc.frequency.linearRampToValueAtTime(2900, now + 0.12); gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25); osc.start(now); osc.stop(now + 0.25); }
    else if (type === "goal") { osc.type = "triangle"; osc.frequency.setValueAtTime(440, now); osc.frequency.setValueAtTime(554, now + 0.1); osc.frequency.setValueAtTime(659, now + 0.2); gain.gain.setValueAtTime(0.14, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55); osc.start(now); osc.stop(now + 0.55); }
  } catch (e) {}
}

function isDerbyMatch(a, b) { return DERBIES.some(p => (p[0] === a && p[1] === b) || (p[1] === a && p[0] === b)); }

function getTeamChemistry(team, formation = "4-3-3") {
  const xi = team.players.slice(0, 11), req = FORMATIONS[formation] || FORMATIONS["4-3-3"], counts = { BR: 0, OBR: 0, ZÁL: 0, ÚTO: 0 };
  let inPos = 0, moraleSum = 0;
  xi.forEach(p => { counts[p.pos] = (counts[p.pos] || 0) + 1; if (counts[p.pos] <= req[p.pos]) inPos++; moraleSum += (p.morale || 75); });
  return Math.min(100, Math.round((inPos / 11) * 70 + (moraleSum / 1100) * 30));
}

function sortBestLineup(players, formation = "4-3-3") {
  const req = FORMATIONS[formation] || FORMATIONS["4-3-3"];
  const available = players.filter(p => !p.injured && !p.suspended).sort((a, b) => (b.ovr * (b.stamina / 100)) - (a.ovr * (a.stamina / 100)));
  const unavailable = players.filter(p => p.injured || p.suspended);
  const xi = [], used = new Set();
  ["BR","OBR","ZÁL","ÚTO"].forEach(pos => { let c = 0; for (const p of available) { if (!used.has(p.id) && p.pos === pos && c < req[pos]) { xi.push(p); used.add(p.id); c++; } } });
  for (const p of available) { if (!used.has(p.id) && xi.length < 11) { xi.push(p); used.add(p.id); } }
  players.length = 0; players.push(...xi, ...available.filter(p => !used.has(p.id)), ...unavailable);
}

function generateSchedule(teamIds) {
  const ids = [...teamIds], n = ids.length, half = [];
  for (let r = 0; r < n - 1; r++) {
    const matches = [];
    for (let i = 0; i < n / 2; i++) { const h = ids[i], a = ids[n - 1 - i]; matches.push(r % 2 === 0 ? { home: h, away: a } : { home: a, away: h }); }
    half.push(matches); ids.splice(1, 0, ids.pop());
  }
  return [...half, ...half.map(rnd => rnd.map(m => ({ home: m.away, away: m.home })))];
}

function getTeamStrength(team, tactic = "balanced", formation = "4-3-3", style = "balanced", training = "balanced", htBonus = { att: 0, def: 0 }) {
  const xi = team.players.slice(0, 11), req = FORMATIONS[formation] || FORMATIONS["4-3-3"], counts = { BR: 0, OBR: 0, ZÁL: 0, ÚTO: 0 };
  let total = 0, traitBonus = 0;
  xi.forEach(p => {
    counts[p.pos] = (counts[p.pos] || 0) + 1;
    total += p.ovr * (counts[p.pos] <= req[p.pos] ? 1.0 : 0.85) * (0.65 + (p.stamina / 100) * 0.35) * ((p.injured || p.suspended) ? 0.55 : 1.0);
    if ((p.traits || []).includes("👑 Líder")) traitBonus += 0.6;
    if ((p.traits || []).includes("🎯 Snajper")) traitBonus += 0.5;
  });
  const avg = total / 11 + (getTeamChemistry(team, formation) - 70) * 0.08 + traitBonus;
  let att = avg + (htBonus.att || 0), def = avg + (htBonus.def || 0);
  if (tactic === "park") { att -= 6; def += 7; } else if (tactic === "defensive") { att -= 3; def += 4; }
  else if (tactic === "attacking") { att += 4; def -= 3; } else if (tactic === "allout") { att += 7; def -= 6; }
  if (style === "tikitaka") { att += 1.5; def += 1; } else if (style === "counter") { att += 2.5; def -= 1; } else if (style === "pressing") { att += 3; def += 1.5; }
  if (training === "attack") att += 2; if (training === "defense") def += 2;
  return { att, def, overall: Math.round(avg) };
}

function pickGoalScorer(team) {
  const xi = team.players.slice(0, 11), weighted = [];
  xi.forEach(p => {
    let w = p.pos === "ÚTO" ? 7 : p.pos === "ZÁL" ? 3 : p.pos === "OBR" ? 1 : 0;
    if ((p.traits || []).includes("🎯 Snajper")) w += 3;
    for (let i = 0; i < w; i++) weighted.push(p);
  });
  const scorer = weighted[randInt(0, weighted.length - 1)] || xi[10];
  scorer.goals++; scorer.careerGoals = (scorer.careerGoals || 0) + 1;
  const assisters = xi.filter(p => p.id !== scorer.id && p.pos !== "BR");
  if (assisters.length) assisters[randInt(0, assisters.length - 1)].assists++;
  return scorer.name;
}

function applyMatchResult(home, away, hg, ag, homeStyle = "balanced", awayStyle = "balanced", homeTrain = "balanced", awayTrain = "balanced", weatherDrain = 0, extraRec = 0) {
  home.played++; away.played++; home.gf += hg; home.ga += ag; away.gf += ag; away.ga += hg;
  home.form = home.form || []; away.form = away.form || [];
  if (hg > ag) { home.w++; home.pts += 3; away.l++; home.form.push("W"); away.form.push("L"); }
  else if (ag > hg) { away.w++; away.pts += 3; home.l++; home.form.push("L"); away.form.push("W"); }
  else { home.d++; away.d++; home.pts++; away.pts++; home.form.push("D"); away.form.push("D"); }
  if (home.form.length > 5) home.form.shift(); if (away.form.length > 5) away.form.shift();

  [[home, hg - ag, homeStyle, homeTrain], [away, ag - hg, awayStyle, awayTrain]].forEach(([t, diff, st, tr]) => {
    const rec = (t.medicalLvl || 1) * 4 + (tr === "recovery" ? 10 : 0) + extraRec, baseDrain = (st === "pressing" ? 5 : 0) + weatherDrain;
    t.players.forEach((p, idx) => {
      if (p.injured > 0) p.injured = Math.max(0, p.injured - 1); if (p.suspended > 0) p.suspended = Math.max(0, p.suspended - 1);
      if (idx < 11) {
        p.apps = (p.apps || 0) + 1; p.careerApps = (p.careerApps || 0) + 1;
        const ironMult = (p.traits || []).includes("🫁 Železné pľúca") ? 0.5 : 1.0;
        p.stamina = Math.max(30, Math.round(p.stamina - (randInt(7, 13) + baseDrain) * ironMult + (tr === "recovery" ? 4 : 0)));
        p.morale = Math.min(100, Math.max(25, (p.morale || 75) + (diff > 0 ? 4 : diff < 0 ? -4 : 1)));
        // Match rating (1.0 - 10.0)
        const mr = Math.min(10, Math.max(4.5, 6.4 + diff * 0.45 + (Math.random() * 1.4 - 0.5)));
        p.ratingSum = (p.ratingSum || 0) + mr;
        p.avgRating = Number((p.ratingSum / p.apps).toFixed(1));
      } else { p.stamina = Math.min(100, p.stamina + 22 + rec); }
    });
  });
}

function simulateAIMatch(home, away, recordLeague = true) {
  const hStr = getTeamStrength(home), aStr = getTeamStrength(away); let hg = 0, ag = 0;
  for (let m = 1; m <= 90; m++) {
    if (Math.random() < Math.max(0.004, 0.015 + (hStr.att - aStr.def) * 0.00075 + 0.002)) { hg++; pickGoalScorer(home); }
    else if (Math.random() < Math.max(0.004, 0.015 + (aStr.att - hStr.def) * 0.00075)) { ag++; pickGoalScorer(away); }
  }
  if (recordLeague) applyMatchResult(home, away, hg, ag);
  return { hg, ag };
}

function runAITransferMarket(w) {
  for (let k = 0; k < 2; k++) {
    const l1 = w.leagues[randInt(0, w.leagues.length - 1)], l2 = w.leagues[randInt(0, w.leagues.length - 1)];
    const seller = l1.teams[randInt(0, l1.teams.length - 1)], buyer = l2.teams[randInt(0, l2.teams.length - 1)];
    if (seller.id === buyer.id || seller.id === w.userTeamId || buyer.id === w.userTeamId || seller.players.length <= 16) continue;
    const pIdx = randInt(2, seller.players.length - 1), p = seller.players[pIdx];
    if (buyer.budget >= p.value && p.ovr >= 74) {
      buyer.budget -= p.value; seller.budget += p.value; seller.players.splice(pIdx, 1); buyer.players.push(p);
      w.transferNews.unshift(`🔄 <strong>${p.name}</strong> (${p.ovr}) -> <strong>${buyer.name}</strong> (${formatMoney(p.value)})`);
      if (w.transferNews.length > 8) w.transferNews.pop();
    }
  }
}

function getSortedTable(league) { return [...league.teams].sort((a, b) => b.pts !== a.pts ? b.pts - a.pts : (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf); }
function initUCL(w) { const q = []; w.leagues.forEach(l => { if (l.uclSlots) getSortedTable(l).slice(0, l.uclSlots).forEach(t => q.push(t.id)); }); q.sort(() => Math.random() - 0.5); const m = []; for (let i = 0; i < Math.min(16, q.length); i += 2) if (q[i + 1]) m.push({ home: q[i], away: q[i + 1], hg: null, ag: null, winner: null }); w.ucl = { stage: "Osemfinále LM (16)", matches: m, champion: null }; }
function initUEL(w) { const q = []; w.leagues.forEach(l => { if (l.uclSlots) getSortedTable(l).slice(l.uclSlots, l.uclSlots + 2).forEach(t => q.push(t.id)); }); q.sort(() => Math.random() - 0.5); const m = []; for (let i = 0; i < Math.min(16, q.length); i += 2) if (q[i + 1]) m.push({ home: q[i], away: q[i + 1], hg: null, ag: null, winner: null }); w.uel = { stage: "Osemfinále EL (16)", matches: m, champion: null }; }
function initDomesticCup(w) { const l = w.leagues.find(x => x.id === w.userLeagueId); if (!l) return; const o = l.teams.map(t => t.id).filter(id => id !== w.userTeamId).sort(() => Math.random() - 0.5).slice(0, 7); const p = [w.userTeamId, ...o].sort(() => Math.random() - 0.5); const m = []; for (let i = 0; i < 8; i += 2) m.push({ home: p[i], away: p[i + 1], hg: null, ag: null, winner: null }); w.cup = { name: l.cupName || "Domáci pohár", stage: "Štvrťfinále (8)", matches: m, champion: null }; }
function initWorldCup(w) { const p = [...NATIONAL_TEAMS].sort(() => Math.random() - 0.5), m = []; for (let i = 0; i < 16; i += 2) m.push({ home: p[i], away: p[i + 1], hg: null, ag: null, winner: null }); w.wc = { stage: "Osemfinále MS (16)", matches: m, champion: null }; }

function processPromotionsRelegations(w) {
  const logs = [];
  w.leagues.forEach(topL => {
    if (!topL.relegatesTo) return;
    const lowL = w.leagues.find(l => l.id === topL.relegatesTo); if (!lowL) return;
    const rel = getSortedTable(topL).slice(-2), pro = getSortedTable(lowL).slice(0, 2);
    rel.forEach(t => { topL.teams = topL.teams.filter(x => x.id !== t.id); t.leagueId = lowL.id; lowL.teams.push(t); if (t.id === w.userTeamId) w.userLeagueId = lowL.id; });
    pro.forEach(t => { lowL.teams = lowL.teams.filter(x => x.id !== t.id); t.leagueId = topL.id; topL.teams.push(t); if (t.id === w.userTeamId) w.userLeagueId = topL.id; });
    logs.push(`⬆️ Postup do ${topL.name.split(" (")[0]}: ${pro.map(t => t.name).join(", ")}`);
  });
  return logs;
}

function calculateBallonDor(w) {
  let best = null, bs = -1;
  w.leagues.forEach(l => l.teams.forEach(t => t.players.forEach(p => { const s = (p.ovr * 1.4 + p.goals * 2.5 + p.assists * 1.5 + (p.avgRating || 7) * 5) * (l.uclSlots >= 2 ? 1.25 : 0.92); if (s > bs) { bs = s; best = { name: p.name, team: t.name, goals: p.goals, ovr: p.ovr }; } })));
  return best;
}

const pitchState = { ballX: 300, ballY: 170, homeDots: [], awayDots: [], goalBanner: "", bannerTicks: 0 };
function initPitchDots() {
  const hPos = [[35,170],[120,60],[120,130],[120,210],[120,280],[220,90],[220,170],[220,250],[340,75],[360,170],[340,265]];
  const aPos = [[565,170],[480,60],[480,130],[480,210],[480,280],[380,90],[380,170],[380,250],[260,75],[240,170],[260,265]];
  pitchState.homeDots = hPos.map((p, i) => ({ bx: p[0], by: p[1], x: p[0], y: p[1], num: i + 1 }));
  pitchState.awayDots = aPos.map((p, i) => ({ bx: p[0], by: p[1], x: p[0], y: p[1], num: i + 1 }));
  pitchState.ballX = 300; pitchState.ballY = 170; pitchState.bannerTicks = 0;
}

function drawPitch(attackDir = 0, homeColor = "#38bdf8", awayColor = "#f43f5e", weatherId = "sun") {
  const canvas = document.getElementById("pitch-canvas"); if (!canvas) return;
  const ctx = canvas.getContext("2d"), w = canvas.width, h = canvas.height;
  for (let i = 0; i < 10; i++) { ctx.fillStyle = weatherId === "snow" ? (i % 2 === 0 ? "#4d7c6f" : "#3f6a5e") : (i % 2 === 0 ? "#166534" : "#15803d"); ctx.fillRect(i * (w / 10), 0, w / 10, h); }
  ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = 2; ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.beginPath(); ctx.moveTo(w / 2, 14); ctx.lineTo(w / 2, h - 14); ctx.stroke();
  ctx.beginPath(); ctx.arc(w / 2, h / 2, 42, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeRect(14, h / 2 - 65, 70, 130); ctx.strokeRect(w - 84, h / 2 - 65, 70, 130);
  const tx = attackDir === 1 ? randInt(390, 565) : attackDir === -1 ? randInt(35, 210) : randInt(170, 430);
  pitchState.ballX += (tx - pitchState.ballX) * 0.45; pitchState.ballY += (randInt(40, h - 40) - pitchState.ballY) * 0.45;
  const shift = (pitchState.ballX - w / 2) * 0.35;
  const drawTeam = (dots, color) => dots.forEach((d, idx) => {
    if (idx > 0) { d.x = Math.max(38, Math.min(w - 38, d.bx + shift + randInt(-12, 12))); d.y = Math.max(24, Math.min(h - 24, d.by + randInt(-12, 12))); }
    ctx.fillStyle = idx === 0 ? "#f59e0b" : color; ctx.beginPath(); ctx.arc(d.x, d.y, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = ["#f8fafc","#facc15","#e2e8f0","#f472b6"].includes(color) ? "#000" : "#fff";
    ctx.font = "bold 9px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(d.num, d.x, d.y + 0.5);
  });
  drawTeam(pitchState.homeDots, homeColor); drawTeam(pitchState.awayDots, awayColor);
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(pitchState.ballX, pitchState.ballY, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#000"; ctx.lineWidth = 1.3; ctx.stroke();
  if (weatherId === "rain") { ctx.strokeStyle = "rgba(186,230,253,0.45)"; ctx.lineWidth = 1; for (let i = 0; i < 45; i++) { const rx = randInt(0, w), ry = randInt(0, h); ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 12); ctx.stroke(); } }
  else if (weatherId === "snow") { ctx.fillStyle = "rgba(255,255,255,0.7)"; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(randInt(0, w), randInt(0, h), 2, 0, Math.PI * 2); ctx.fill(); } }
  if (pitchState.bannerTicks > 0) { pitchState.bannerTicks--; ctx.fillStyle = "rgba(0,0,0,0.78)"; ctx.fillRect(w / 2 - 180, h / 2 - 28, 360, 56); ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 2; ctx.strokeRect(w / 2 - 180, h / 2 - 28, 360, 56); ctx.fillStyle = "#22c55e"; ctx.font = "bold 17px sans-serif"; ctx.textAlign = "center"; ctx.fillText(pitchState.goalBanner, w / 2, h / 2); }
}
