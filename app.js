let world = null, selectedPlayerIdx = null, matchTimer = null, matchPaused = false, matchSpeed = 1;
let liveMatch = null, negTarget = null, modalPlayerIdx = null, subOnIdx = null, subOffIdx = null;
let currentWeather = WEATHERS[0], penState = null, fkState = null, fkAnim = null;
let timingAnim = null, timingPos = 0, timingDir = 1, timingCallback = null, timingAttempts = 1;

const SAVE_KEY = "wfm_save_v8";

function formatMoney(n) {
  if (n === 0) return "Zadarmo";
  const sign = n < 0 ? "-" : "", abs = Math.abs(n);
  if (abs >= 1000000) return sign + (abs / 1000000).toFixed(2) + " M €";
  if (abs >= 1000) return sign + Math.round(abs / 1000) + " tis. €";
  return sign + abs + " €";
}
function getLeague(id) { return world.leagues.find(l => l.id === id); }
function getTeam(id) { for (const l of world.leagues) { const t = l.teams.find(x => x.id === id); if (t) return t; } return null; }
function saveGame() { localStorage.setItem(SAVE_KEY, JSON.stringify(world)); }
function logFinance(label, amount) { world.financeLog = world.financeLog || []; world.financeLog.unshift({ round: world.round, label, amount }); if (world.financeLog.length > 12) world.financeLog.pop(); }
function addXP(a) { world.manager.xp = (world.manager.xp || 0) + a; const need = world.manager.level * 100; if (world.manager.xp >= need) { world.manager.xp -= need; world.manager.level++; world.manager.rep = Math.min(99, world.manager.rep + 2); } }
function applyLang() { const dict = I18N[world.lang || "sk"] || I18N.sk; document.querySelectorAll("[data-i18n]").forEach(el => { if (dict[el.dataset.i18n]) el.textContent = dict[el.dataset.i18n]; }); document.getElementById("btn-lang-toggle").textContent = world.lang === "en" ? "🇬🇧" : "🇸🇰"; }
function applyTheme(t) { document.body.className = t === "dark" ? "" : "theme-" + t; }

function isTransferWindowOpen() {
  if (world.transferBan) return { open: false, label: "🚫 FFP Zákaz prestupov!" };
  if (!world.windowsEnabled) return { open: true, label: "🟢 Otvorené (Voľný režim)" };
  const total = getLeague(world.userLeagueId).schedule.length, mid = Math.floor(total / 2);
  if (world.round <= 5) return { open: true, label: world.round === 5 ? "🔥 DEADLINE DAY (Leto)" : "🟢 Letné okno" };
  if (world.round >= mid && world.round <= mid + 3) return { open: true, label: world.round === mid + 3 ? "🔥 DEADLINE DAY (Zima)" : "🟢 Zimné okno" };
  return { open: false, label: "🔴 Okno zatvorené" };
}

function unlockAchievement(id) {
  if (!world.achievements.includes(id)) {
    world.achievements.push(id);
    const a = ACHIEVEMENTS_LIST.find(x => x.id === id);
    if (a) addMail(`🏅 Úspech: ${a.name}!`, `Splnil si výzvu: ${a.desc}.`, "info");
    addXP(60);
  }
}

function init() {
  initPitchDots();
  const saved = localStorage.getItem(SAVE_KEY);
  if (saved) { try { world = JSON.parse(saved); if (world && world.userTeamId) { startGameUI(); return; } } catch (e) {} }
  world = generateWorld("Martin");
  renderSelectScreen();
}

// --- VÝBER KLUBU & CREATE-A-CLUB ---
function renderSelectScreen() {
  document.getElementById("select-screen").classList.remove("hidden"); document.getElementById("game-screen").classList.add("hidden");
  const dd = document.getElementById("select-league-dropdown");
  dd.innerHTML = world.leagues.map(l => `<option value="${l.id}">${l.name}</option>`).join("");
  dd.onchange = () => renderClubCards(dd.value);
  renderClubCards(world.leagues[0].id);
}
function renderClubCards(lid) {
  document.getElementById("club-list").innerHTML = getLeague(lid).teams.map(t => `<div class="club-item" onclick="chooseClub(${t.id}, '${lid}')"><div class="c-name"><span class="club-dot" style="background:${t.color}"></span>${t.name}</div><div class="c-ovr">⭐ Sila XI: ${getTeamStrength(t).overall}</div><div class="c-bud">💰 ${formatMoney(t.budget)}</div></div>`).join("");
}
document.getElementById("btn-open-create-club").onclick = () => { document.getElementById("cc-league").innerHTML = world.leagues.map(l => `<option value="${l.id}">${l.name}</option>`).join(""); document.getElementById("create-club-modal").classList.remove("hidden"); };
document.getElementById("btn-confirm-create-club").onclick = () => {
  const name = document.getElementById("cc-name").value.trim() || "FC Custom", color = document.getElementById("cc-color").value, lid = document.getElementById("cc-league").value;
  const pName = document.getElementById("cc-player-name").value.trim() || "Talent", pPos = document.getElementById("cc-player-pos").value;
  const league = getLeague(lid), rep = league.teams[league.teams.length - 1];
  rep.name = name; rep.color = color; rep.budget = Math.max(rep.budget, 1500000);
  const star = createPlayerObj(world.nextPlayerId++, pName, pPos, 17, 74, 95); star.number = 10; star.traits = ["🎯 Snajper", "👑 Líder"];
  rep.players.unshift(star); sortBestLineup(rep.players, "4-3-3");
  closeModal("create-club-modal"); chooseClub(rep.id, lid);
};
function chooseClub(teamId, leagueId) {
  const ni = document.getElementById("manager-name-input").value.trim(); if (ni) world.manager.name = ni;
  world.userTeamId = teamId; world.userLeagueId = leagueId;
  const myTeam = getTeam(teamId); world.captainId = myTeam.players[0].id; world.penTakerId = myTeam.players[10]?.id || myTeam.players[0].id;
  world.stadiumName = `Aréna ${myTeam.name}`; initDomesticCup(world);
  addMail(`Vitaj, tréner ${world.manager.name}!`, `Prebral si ${myTeam.name}. Sleduj špeciálne vlastnosti hráčov (PlayStyles), výkupné klauzuly a krik od čiary počas zápasu!`, "info");
  saveGame(); startGameUI();
}

// --- HLAVNÉ UI ---
function startGameUI() {
  document.getElementById("select-screen").classList.add("hidden"); document.getElementById("game-screen").classList.remove("hidden");
  applyTheme(world.theme || "dark"); applyLang();
  const tSel = document.getElementById("table-league-select");
  tSel.innerHTML = world.leagues.map(l => `<option value="${l.id}" ${l.id === world.userLeagueId ? "selected" : ""}>${l.name}</option>`).join("");
  tSel.onchange = () => { renderTable(); renderScorers(); renderAssists(); };
  const trSel = document.getElementById("transfer-league-filter");
  trSel.innerHTML = `<option value="ALL">Všetkých 13 líg + Voľní</option><option value="LEGENDS">👑 Trh Legiend (Icons)</option><option value="BOSMAN">🆓 Bosman (1r zmluva)</option><option value="SHORTLIST">⭐ Zoznam želaní</option><option value="FREE">🆓 Voľní hráči (0 €)</option>` + world.leagues.map(l => `<option value="${l.id}">${l.name}</option>`).join("");
  document.getElementById("formation-select").value = world.formation;
  document.getElementById("team-training-select").value = world.teamTraining || "balanced";
  document.getElementById("theme-select").value = world.theme || "dark";
  document.getElementById("btn-sound-toggle").textContent = world.soundOn ? "🔊" : "🔇";
  refreshAll();
}

function refreshAll() {
  const myTeam = getTeam(world.userTeamId), myLeague = getLeague(world.userLeagueId);
  document.getElementById("top-club-name").textContent = myTeam.name;
  document.getElementById("top-season-info").textContent = `S${world.season}/${String(world.season + 1).slice(2)} | K${world.round}/${myLeague.schedule.length} | Lvl ${world.manager.level}`;
  document.getElementById("top-money").textContent = formatMoney(myTeam.budget);
  document.getElementById("top-conf").textContent = `👍 ${world.boardConfidence}%`;
  document.getElementById("top-form-dots").innerHTML = (myTeam.form || []).map(f => `<span class="form-dot form-${f}">${f === "W" ? "V" : f === "D" ? "R" : "P"}</span>`).join("");
  document.getElementById("btn-man-mark").textContent = world.manMarking ? "🔒 Osobná obrana: ZAP" : "🔒 Osobná obrana: VYP";

  const unread = world.inbox.filter(m => !m.read).length;
  const badge = document.getElementById("inbox-badge"); badge.textContent = unread; badge.classList.toggle("hidden", unread === 0);

  renderMatchPreview(); renderSquad(); renderTable(); renderScorers(); renderAssists();
  renderCup(); renderUCL(); renderUEL(); renderWC(); renderHoF(); renderTransfers(); renderInbox(); renderClubTab();
}

function getCurrentUserMatch() { const rnd = getLeague(world.userLeagueId).schedule[world.round - 1]; return rnd ? rnd.find(m => m.home === world.userTeamId || m.away === world.userTeamId) : null; }

function renderMatchPreview() {
  if (liveMatch) return;
  const league = getLeague(world.userLeagueId), m = getCurrentUserMatch();
  currentWeather = WEATHERS[world.round % WEATHERS.length];
  document.getElementById("match-weather").textContent = currentWeather.label;
  document.getElementById("match-league-name").textContent = `${league.name} • ${world.round}. kolo`;
  if (!m) {
    document.getElementById("derby-banner").classList.add("hidden");
    document.getElementById("scout-report-bar").textContent = "Sezóna dohraná! Klikni nižšie pre vyhodnotenie.";
    document.getElementById("match-home-name").textContent = "Koniec sezóny"; document.getElementById("match-away-name").textContent = `${world.season}/${String(world.season + 1).slice(2)}`;
    document.getElementById("btn-play-match").textContent = "🏆 Ukončiť sezónu"; document.getElementById("btn-instant-sim").classList.add("hidden"); return;
  }
  const home = getTeam(m.home), away = getTeam(m.away), opp = home.id === world.userTeamId ? away : home;
  const oppStar = [...opp.players].sort((a, b) => b.ovr - a.ovr)[0];
  document.getElementById("scout-report-bar").innerHTML = `🔍 Skauting: <strong>${opp.name}</strong> (OVR ${getTeamStrength(opp).overall}) • Hviezda: <strong>${oppStar.name} (${oppStar.ovr})</strong>`;
  document.getElementById("derby-banner").classList.toggle("hidden", !isDerbyMatch(home.name, away.name));
  document.getElementById("match-home-name").textContent = home.name; document.getElementById("match-away-name").textContent = away.name;
  document.getElementById("match-score").textContent = "0 : 0"; document.getElementById("match-minute").textContent = "Pripravený na výkop";
  document.getElementById("btn-play-match").textContent = "▶ Odohrať zápas"; document.getElementById("btn-instant-sim").classList.remove("hidden");
  drawPitch(0, home.color, away.color, currentWeather.id);
}

// --- TAKTICKÝ KRIK OD ČIARY (SHOUTS) ---
function triggerShout(type) {
  if (!liveMatch || liveMatch.shoutCooldown > 0) return;
  liveMatch.shoutCooldown = 12;
  const log = document.getElementById("match-log");
  if (type === "push") { liveMatch.htBonus.att += 3; log.innerHTML += `<div style="color:#f59e0b">${liveMatch.min}' 🗣️ Krik od čiary: „Zatlačte na nich!“ (+3 Útok)</div>`; }
  else if (type === "focus") { liveMatch.htBonus.def += 3; log.innerHTML += `<div style="color:#38bdf8">${liveMatch.min}' 🗣️ Krik od čiary: „Sústreďte sa v obrane!“ (+3 Obrana)</div>`; }
  else { liveMatch.htBonus.def += 2; liveMatch.htBonus.att -= 2; log.innerHTML += `<div style="color:#94a3b8">${liveMatch.min}' 🗣️ Krik od čiary: „Zdržujte hru!“</div>`; }
}

// --- 2D SWIPE PRIAMY KOP ---
document.getElementById("btn-freekick-practice").onclick = () => openFreeKickMinigame(null);
function openFreeKickMinigame(onDone) {
  const c = document.getElementById("fk-canvas");
  fkState = { gkX: 160, gkDir: 1, ballX: 160, ballY: 205, vx: 0, vy: 0, shot: false, dragStart: null, onDone };
  document.getElementById("fk-result").textContent = ""; document.getElementById("freekick-modal").classList.remove("hidden");
  const getPos = (e) => { const r = c.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return { x: (t.clientX - r.left) * (c.width / r.width), y: (t.clientY - r.top) * (c.height / r.height) }; };
  c.onpointerdown = (e) => { if (!fkState.shot) fkState.dragStart = getPos(e); };
  c.onpointerup = (e) => { if (!fkState.dragStart || fkState.shot) return; const end = getPos(e), dx = end.x - fkState.dragStart.x, dy = end.y - fkState.dragStart.y; if (dy < -15) { fkState.shot = true; fkState.vx = dx * 0.08; fkState.vy = Math.max(-11, dy * 0.09); } fkState.dragStart = null; };
  clearInterval(fkAnim);
  fkAnim = setInterval(() => {
    const ctx = c.getContext("2d"); ctx.fillStyle = "#15803d"; ctx.fillRect(0, 0, 320, 240);
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.strokeRect(70, 20, 180, 45);
    ctx.fillStyle = "#ef4444"; ctx.fillRect(130, 130, 60, 12);
    fkState.gkX += fkState.gkDir * 2.8; if (fkState.gkX > 225 || fkState.gkX < 95) fkState.gkDir *= -1;
    ctx.fillStyle = "#f59e0b"; ctx.fillRect(fkState.gkX - 18, 52, 36, 12);
    if (fkState.shot) {
      fkState.ballX += fkState.vx; fkState.ballY += fkState.vy;
      if (fkState.ballY <= 58) {
        clearInterval(fkAnim);
        const scored = fkState.ballX > 74 && fkState.ballX < 246 && Math.abs(fkState.ballX - fkState.gkX) >= 22;
        const res = document.getElementById("fk-result"); res.style.color = scored ? "var(--accent)" : "var(--danger)"; res.textContent = scored ? "⚽ GÓL Z PRIAMEHO KOPU!" : "❌ Nevyšlo to!";
        if (scored) playSound("goal", world.soundOn);
        if (fkState.onDone) setTimeout(() => { closeModal("freekick-modal"); fkState.onDone(scored); }, 900);
      }
    }
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(fkState.ballX, fkState.ballY, 7, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#000"; ctx.lineWidth = 1.5; ctx.stroke();
  }, 24);
}

// --- TIMING MINIHRA ---
function openTimingMinigame(title, desc, attempts, onDone) {
  timingPos = 5; timingDir = 1; timingAttempts = attempts; timingCallback = onDone;
  document.getElementById("tm-title").textContent = title; document.getElementById("tm-desc").textContent = desc + ` (Pokusy: ${attempts})`;
  document.getElementById("tm-result").textContent = ""; document.getElementById("btn-timing-stop").disabled = false;
  document.getElementById("timing-modal").classList.remove("hidden");
  clearInterval(timingAnim);
  timingAnim = setInterval(() => { timingPos += timingDir * 3.4; if (timingPos >= 96) { timingPos = 96; timingDir = -1; } if (timingPos <= 4) { timingPos = 4; timingDir = 1; } document.getElementById("tm-ball").style.left = timingPos + "%"; }, 22);
}
document.getElementById("btn-timing-stop").onclick = () => {
  const hit = timingPos >= 38 && timingPos <= 62, resEl = document.getElementById("tm-result");
  if (hit) { clearInterval(timingAnim); document.getElementById("btn-timing-stop").disabled = true; resEl.style.color = "var(--accent)"; resEl.textContent = "✅ ZÁSAH!"; playSound("goal", world.soundOn); setTimeout(() => { closeModal("timing-modal"); if (timingCallback) timingCallback(true); }, 650); }
  else { timingAttempts--; if (timingAttempts > 0) { resEl.style.color = "var(--gold)"; resEl.textContent = `❌ Vedľa! Pokusy: ${timingAttempts}`; } else { clearInterval(timingAnim); document.getElementById("btn-timing-stop").disabled = true; resEl.style.color = "var(--danger)"; resEl.textContent = "❌ Nepodarilo sa!"; setTimeout(() => { closeModal("timing-modal"); if (timingCallback) timingCallback(false); }, 650); } }
};

// --- ŽIVÝ ZÁPAS ---
document.getElementById("btn-play-match").onclick = () => { if (!liveMatch) { const m = getCurrentUserMatch(); if (!m) startNewSeason(); else startLiveMatch(m, false, false); } };
document.getElementById("btn-instant-sim").onclick = () => { if (!liveMatch) { const m = getCurrentUserMatch(); if (!m) startNewSeason(); else startLiveMatch(m, true, false); } };
document.getElementById("btn-friendly-match").onclick = () => { if (liveMatch) return; const rl = world.leagues[randInt(0, world.leagues.length - 1)], opp = rl.teams[randInt(0, rl.teams.length - 1)]; if (opp.id !== world.userTeamId) startLiveMatch({ home: world.userTeamId, away: opp.id }, false, true); };

function startLiveMatch(m, instant, isFriendly) {
  const home = getTeam(m.home), away = getTeam(m.away);
  liveMatch = { m, home, away, userIsHome: home.id === world.userTeamId, isFriendly, derby: isDerbyMatch(home.name, away.name), weather: currentWeather, bonusType: document.getElementById("match-bonus-select").value, min: 0, hg: 0, ag: 0, hShots: 0, aShots: 0, hXg: 0, aXg: 0, hPossTicks: 1, aPossTicks: 1, subsLeft: 5, htDone: false, keyChanceDone: false, shoutCooldown: 0, htBonus: { att: 0, def: 0 } };
  matchPaused = false; initPitchDots();
  document.getElementById("match-log").innerHTML = `<div><strong>🏟️ ${isFriendly ? "Priateľský" : "Výkop"}: ${home.name} vs ${away.name}</strong></div>`;
  if (!instant) playSound("whistle", world.soundOn);
  if (instant) { liveMatch.htDone = true; liveMatch.keyChanceDone = true; while (liveMatch && liveMatch.min < 90) tickMatchMinute(true); return; }
  document.getElementById("btn-play-match").classList.add("hidden"); document.getElementById("btn-instant-sim").classList.add("hidden");
  document.getElementById("btn-pause-match").classList.remove("hidden"); document.getElementById("btn-sub-match").classList.remove("hidden");
  document.getElementById("shouts-bar").classList.remove("hidden");
  runMatchLoop();
}
function runMatchLoop() { clearInterval(matchTimer); matchTimer = setInterval(() => tickMatchMinute(false), matchSpeed === 1 ? 100 : matchSpeed === 3 ? 35 : 10); }

function applyHalfTimeTalk(type) {
  if (!liveMatch) return;
  const myTeam = getTeam(world.userTeamId), log = document.getElementById("match-log");
  if (type === "aggressive") { liveMatch.htBonus.att += 5; log.innerHTML += `<div style="color:#f87171">45' 🔥 Tím ide naplno do útoku!</div>`; }
  else if (type === "encourage") { liveMatch.htBonus.def += 3; myTeam.players.forEach(p => p.morale = Math.min(100, (p.morale || 75) + 4)); log.innerHTML += `<div style="color:#22c55e">45' 👏 Hráči sú pokojní.</div>`; }
  else { myTeam.players.slice(0, 11).forEach(p => p.stamina = Math.min(100, p.stamina + 10)); log.innerHTML += `<div style="color:#38bdf8">45' ⚡ +10 % výdrž.</div>`; }
  closeModal("halftime-modal"); matchPaused = false;
}

function tickMatchMinute(silent) {
  if ((matchPaused && !silent) || !liveMatch) return;
  const lm = liveMatch; lm.min++; if (lm.shoutCooldown > 0) lm.shoutCooldown--;
  if (!silent && lm.min === 45 && !lm.htDone) { lm.htDone = true; matchPaused = true; playSound("whistle", world.soundOn); document.getElementById("ht-score-info").textContent = `${lm.home.name} ${lm.hg} : ${lm.ag} ${lm.away.name}`; document.getElementById("halftime-modal").classList.remove("hidden"); return; }
  if (!silent && !lm.keyChanceDone && lm.min >= 62 && lm.min <= 82 && Math.random() < 0.08) {
    lm.keyChanceDone = true; matchPaused = true;
    const shooter = getTeam(world.userTeamId).players[10] || getTeam(world.userTeamId).players[0];
    openFreeKickMinigame((scored) => {
      const log = document.getElementById("match-log");
      if (scored) { if (lm.userIsHome) { lm.hg++; lm.hShots++; lm.hXg += 0.6; } else { lm.ag++; lm.aShots++; lm.aXg += 0.6; } shooter.goals++; shooter.careerGoals++; pitchState.goalBanner = `⚽ PRIAMY KOP! ${shooter.name}`; pitchState.bannerTicks = 10; log.innerHTML += `<div class="log-goal">${lm.min}' ⚽ GÓL Z PRIAMEHO KOPU! ${shooter.name}!</div>`; }
      else log.innerHTML += `<div class="log-card">${lm.min}' ❌ Priamy kop (${shooter.name}) nevyšiel.</div>`;
      matchPaused = false;
    });
    return;
  }

  const sb = world.staff?.assistant ? 2 : 0, tb = (lm.userIsHome && world.ticketPrice === "cheap") ? 2 : 0;
  const mmOppPen = world.manMarking ? -3 : 0;
  const hStr = getTeamStrength(lm.home, lm.userIsHome ? world.tactic : "balanced", lm.userIsHome ? world.formation : "4-3-3", lm.userIsHome ? world.playStyle : "balanced", lm.userIsHome ? world.teamTraining : "balanced", lm.userIsHome ? { att: lm.htBonus.att + tb + sb, def: lm.htBonus.def + sb } : { att: mmOppPen, def: 0 });
  const aStr = getTeamStrength(lm.away, !lm.userIsHome ? world.tactic : "balanced", !lm.userIsHome ? world.formation : "4-3-3", !lm.userIsHome ? world.playStyle : "balanced", !lm.userIsHome ? world.teamTraining : "balanced", !lm.userIsHome ? { att: lm.htBonus.att + sb, def: lm.htBonus.def + sb } : { att: mmOppPen, def: 0 });

  let dir = Math.random() < (0.5 + (hStr.att + hStr.def - aStr.att - aStr.def) * 0.008) ? 1 : -1;
  if (dir === 1) lm.hPossTicks++; else lm.aPossTicks++;
  const wErr = lm.weather.errorChance || 0, log = document.getElementById("match-log");
  const hChance = Math.max(0.004, 0.015 + (hStr.att - aStr.def) * 0.0008 + 0.002 + wErr), aChance = Math.max(0.004, 0.015 + (aStr.att - hStr.def) * 0.0008 + wErr);

  if (Math.random() < hChance) {
    if (Math.random() < 0.08) log.innerHTML += `<div class="log-var">${lm.min}' 📺 VAR zrušil gól (${lm.home.name})!</div>`;
    else { lm.hg++; lm.hShots++; lm.hXg += 0.36; dir = 1; const sc = pickGoalScorer(lm.home); pitchState.goalBanner = `⚽ GÓL! ${sc}`; pitchState.bannerTicks = 10; if (!silent) playSound("goal", world.soundOn); log.innerHTML += `<div class="${lm.userIsHome ? "log-goal" : "log-away-goal"}">${lm.min}' ⚽ GÓL! ${sc} (${lm.home.name})</div>`; }
  } else if (Math.random() < aChance) {
    if (Math.random() < 0.08) log.innerHTML += `<div class="log-var">${lm.min}' 📺 VAR zrušil gól (${lm.away.name})!</div>`;
    else { lm.ag++; lm.aShots++; lm.aXg += 0.36; dir = -1; const sc = pickGoalScorer(lm.away); pitchState.goalBanner = `⚽ GÓL! ${sc}`; pitchState.bannerTicks = 10; if (!silent) playSound("goal", world.soundOn); log.innerHTML += `<div class="${!lm.userIsHome ? "log-goal" : "log-away-goal"}">${lm.min}' ⚽ GÓL! ${sc} (${lm.away.name})</div>`; }
  } else if (Math.random() < 0.07) { if (dir === 1) { lm.hShots++; lm.hXg += 0.09; } else { lm.aShots++; lm.aXg += 0.09; } }
  else if (Math.random() < (lm.derby ? 0.038 : 0.02)) {
    const tc = Math.random() < 0.5 ? lm.home : lm.away, pl = tc.players[randInt(1, 10)];
    if (Math.random() < 0.08 && !lm.isFriendly) { pl.suspended = 1; log.innerHTML += `<div class="log-red">${lm.min}' 🟥 Červená: ${pl.name}</div>`; }
    else log.innerHTML += `<div class="log-card">${lm.min}' 🟨 Žltá: ${pl.name}</div>`;
  } else if (Math.random() < 0.005 && !lm.isFriendly) {
    const tc = Math.random() < 0.5 ? lm.home : lm.away, pl = tc.players[randInt(1, 10)];
    const glassMult = (pl.traits || []).includes("🩹 Sklenený") ? 2 : 1;
    if (!pl.injured && Math.random() < 0.6 * glassMult) { pl.injured = Math.max(1, randInt(1, 4) - Math.floor((tc.medicalLvl || 1) / 3)); log.innerHTML += `<div class="log-red">${lm.min}' 🚑 Zranenie: ${pl.name} (${pl.injured}k)</div>`; }
  }

  if (!silent || lm.min >= 90) {
    drawPitch(dir, lm.home.color, lm.away.color, lm.weather.id);
    const possH = Math.round((lm.hPossTicks / (lm.hPossTicks + lm.aPossTicks)) * 100);
    document.getElementById("match-score").textContent = `${lm.hg} : ${lm.ag}`; document.getElementById("match-minute").textContent = `${lm.min}. minúta`;
    document.getElementById("stat-poss").textContent = `${possH}% - ${100 - possH}%`; document.getElementById("stat-shots").textContent = `${lm.hShots} - ${lm.aShots}`; document.getElementById("stat-xg").textContent = `${lm.hXg.toFixed(1)} - ${lm.aXg.toFixed(1)}`;
    log.scrollTop = log.scrollHeight;
  }
  if (lm.min >= 90) finishLiveMatch(silent);
}

function finishLiveMatch(silent) {
  clearInterval(matchTimer); if (!silent) playSound("whistle", world.soundOn);
  const lm = liveMatch;
  document.getElementById("shouts-bar").classList.add("hidden");
  if (lm.isFriendly) {
    getTeam(world.userTeamId).players.forEach(p => p.morale = Math.min(100, (p.morale || 75) + 3));
    liveMatch = null; document.getElementById("btn-play-match").classList.remove("hidden"); document.getElementById("btn-instant-sim").classList.remove("hidden"); document.getElementById("btn-pause-match").classList.add("hidden"); document.getElementById("btn-sub-match").classList.add("hidden");
    saveGame(); refreshAll(); return;
  }

  applyMatchResult(lm.home, lm.away, lm.hg, lm.ag, lm.userIsHome ? world.playStyle : "balanced", !lm.userIsHome ? world.playStyle : "balanced", lm.userIsHome ? world.teamTraining : "balanced", !lm.userIsHome ? world.teamTraining : "balanced", (lm.weather.drain || 0) + (world.manMarking ? 3 : 0), world.staff?.fitness ? 8 : 0);
  const myTeam = getTeam(world.userTeamId), myGoals = lm.userIsHome ? lm.hg : lm.ag, oppGoals = lm.userIsHome ? lm.ag : lm.hg;

  world.manager.matches++;
  if (myGoals > oppGoals) {
    world.manager.wins++; addXP(45); world.boardConfidence = Math.min(100, world.boardConfidence + 4); world.records.currentStreak++;
    if (world.records.currentStreak > world.records.winStreak) world.records.winStreak = world.records.currentStreak;
    if (myGoals - oppGoals >= 3) world.records.biggestWin = `${myTeam.name} ${myGoals}:${oppGoals}`;
    unlockAchievement("first_win"); if (myGoals - oppGoals >= 4) unlockAchievement("big_win");
  } else if (myGoals < oppGoals) { world.manager.losses++; addXP(10); world.records.currentStreak = 0; world.boardConfidence = Math.max(0, world.boardConfidence - 6); }
  else { world.manager.draws++; addXP(20); world.records.currentStreak = 0; }

  let matchBonus = (lm.bonusType === "cleansheet" && oppGoals === 0) ? 350000 : (lm.bonusType === "goals3" && myGoals >= 3) ? 500000 : 0;
  const tMult = world.ticketPrice === "cheap" ? 0.75 : world.ticketPrice === "expensive" ? 1.35 : 1.0;
  const ticketIncome = lm.home.id === myTeam.id ? Math.round(myTeam.stadiumLvl * 180000 * tMult * (lm.derby ? 1.5 : 1)) : 0;
  const merchIncome = myTeam.players.reduce((s, p) => s + (p.ovr >= 75 ? (p.ovr - 74) * 22000 : 0), 0);
  const sp = SPONSORS.find(s => s.id === world.sponsorId) || SPONSORS[0];
  const wages = Math.round(myTeam.players.reduce((s, p) => s + p.wage, 0) * 0.45);
  let loanPay = 0; if (world.bankLoan?.remaining > 0) { loanPay = Math.min(world.bankLoan.remaining, world.bankLoan.perRound); world.bankLoan.remaining -= loanPay; }

  const net = ticketIncome + merchIncome + sp.perRound + myGoals * sp.perGoal + matchBonus - wages - loanPay;
  myTeam.budget += net; logFinance(`Kolo ${world.round}`, net);

  // Kontrola Finančného Fair Play (FFP)
  if (myTeam.budget < -2000000 && !world.transferBan) {
    world.transferBan = true; myTeam.pts = Math.max(0, myTeam.pts - 3);
    addMail("⚠️ Porušenie FFP!", "Klub je v hlbokom dlhu! Liga ti odpočítala 3 body a udelila zákaz prestupov, kým sa nedostaneš do plusu.", "info");
  } else if (myTeam.budget >= 0 && world.transferBan) {
    world.transferBan = false; addMail("✅ FFP v poriadku", "Zákaz prestupov bol zrušený.", "info");
  }

  world.leagues.forEach(l => { const rnd = l.schedule[world.round - 1]; if (rnd) rnd.forEach(m => { if (!(l.id === world.userLeagueId && m.home === lm.m.home && m.away === lm.m.away)) simulateAIMatch(getTeam(m.home), getTeam(m.away), true); }); });
  runAITransferMarket(world);
  liveMatch = null; world.round++; world.trainedThisRound = false; generateRoundEvents();

  if (world.boardConfidence <= 15) { alert("Vedenie ťa prepustilo! Vyber si nový klub."); world.boardConfidence = 70; renderSelectScreen(); return; }
  document.getElementById("btn-play-match").classList.remove("hidden"); document.getElementById("btn-instant-sim").classList.remove("hidden"); document.getElementById("btn-pause-match").classList.add("hidden"); document.getElementById("btn-sub-match").classList.add("hidden");
  saveGame(); refreshAll();
}

// --- PENALTY ---
document.getElementById("btn-pen-practice").onclick = () => startPenaltyShootout("Súper", null);
function startPenaltyShootout(oppName, onComplete) {
  penState = { oppName, myScore: 0, oppScore: 0, round: 1, phase: "shoot", onComplete };
  document.getElementById("pen-score-board").textContent = `Ty 0 : 0 ${oppName}`; document.getElementById("pen-status").textContent = "1. séria: Kam VYSTRELÍŠ?";
  document.getElementById("pen-log").textContent = ""; document.getElementById("btn-close-pen").classList.add("hidden"); document.getElementById("penalty-modal").classList.remove("hidden");
}
function playPenaltyTurn(choice) {
  if (!penState || penState.done) return;
  const ai = randInt(0, 2), dirs = ["vľavo", "do stredu", "vpravo"], log = document.getElementById("pen-log");
  if (penState.phase === "shoot") {
    if (choice !== ai) { penState.myScore++; playSound("goal", world.soundOn); log.style.color = "var(--accent)"; log.textContent = `⚽ GÓL! (${dirs[choice]})`; }
    else { log.style.color = "var(--danger)"; log.textContent = `🧤 CHYTIL! (${dirs[choice]})`; }
    penState.phase = "save"; document.getElementById("pen-status").textContent = `${penState.round}. séria: Kam SKOČÍŠ?`;
  } else {
    if (choice === ai) { log.style.color = "var(--accent)"; log.textContent = `🧤 CHYTIL SI (${dirs[ai]})!`; }
    else { penState.oppScore++; log.style.color = "var(--danger)"; log.textContent = `⚽ Súper dal gól (${dirs[ai]}).`; }
    penState.round++; penState.phase = "shoot"; document.getElementById("pen-status").textContent = `${penState.round}. séria: Kam VYSTRELÍŠ?`;
  }
  document.getElementById("pen-score-board").textContent = `Ty ${penState.myScore} : ${penState.oppScore} ${penState.oppName}`;
  if (penState.phase === "shoot" && penState.round > 5 && penState.myScore !== penState.oppScore) {
    penState.done = true; const won = penState.myScore > penState.oppScore;
    document.getElementById("pen-status").textContent = won ? "🏆 VYHRAL SI!" : "❌ Prehral si.";
    if (won) unlockAchievement("pen_king");
    document.getElementById("btn-close-pen").classList.remove("hidden");
    if (penState.onComplete) penState.onComplete(won); saveGame(); refreshAll();
  }
}

// --- ZOSTAVA, MENTORING & DETAIL HRÁČA ---
function renderSquad() {
  const team = getTeam(world.userTeamId);
  document.getElementById("squad-ovr-val").textContent = getTeamStrength(team, world.tactic, world.formation, world.playStyle, world.teamTraining).overall;
  document.getElementById("squad-chem-val").textContent = getTeamChemistry(team, world.formation) + "%";
  document.getElementById("captain-select").innerHTML = team.players.slice(0, 11).map(p => `<option value="${p.id}" ${p.id === world.captainId ? "selected" : ""}>© ${p.name}</option>`).join("");
  document.getElementById("pentaker-select").innerHTML = team.players.slice(0, 11).map(p => `<option value="${p.id}" ${p.id === world.penTakerId ? "selected" : ""}>🎯 ${p.name}</option>`).join("");

  const hasVet = team.players.some(p => p.age >= 30);
  document.getElementById("mentoring-banner").textContent = hasVet ? "🎓 Mentoring aktívny: Veteráni (30+r) zrýchľujú rast mladíkov po sezóne!" : "💡 Tip: Kúp veterána (30+r) pre aktiváciu Mentoringu mladíkov.";

  const coords = FORMATION_COORDS[world.formation] || FORMATION_COORDS["4-3-3"];
  document.getElementById("visual-pitch").innerHTML = team.players.slice(0, 11).map((p, i) => {
    const [x, y] = coords[i] || [50, 50], barColor = p.stamina > 70 ? "#22c55e" : p.stamina > 45 ? "#f59e0b" : "#ef4444";
    return `<div class="pitch-card ${selectedPlayerIdx === i ? "selected" : ""}" style="left:${x}%;top:${y}%;" onclick="selectPlayer(${i})"><div class="pc-ovr">#${p.number || i + 1} ${p.ovr}</div><div class="pc-name">${p.name.split(" ").slice(-1)[0]}</div><div class="pc-bar"><span style="width:${p.stamina}%;background:${barColor}"></span></div></div>`;
  }).join("");

  document.getElementById("squad-list").innerHTML = team.players.map((p, idx) => `
    <div class="player-row ${idx >= 11 ? "bench" : ""} ${selectedPlayerIdx === idx ? "selected" : ""}" onclick="selectPlayer(${idx})">
      <div><span class="pos-tag pos-${p.pos}">${p.pos}</span><span class="sub-info">#${p.number || idx + 1}</span> <strong>${p.name}</strong>${p.isIcon ? `<span class="tag-icon">ICON</span>` : ""}${p.injured ? `<span class="tag-inj">🚑${p.injured}k</span>` : ""}${p.isLoan ? `<span class="tag-loan">HOSŤ</span>` : ""}
      <div class="sub-info">⭐${p.avgRating || 7.0} • ⚽${p.goals} 🅰️${p.assists} • ${p.age}r • ${(p.traits || []).join(" ")}</div></div>
      <div style="display:flex;align-items:center;"><div style="text-align:right;"><strong style="color:var(--gold)">${p.ovr}</strong><span class="sub-info">/${p.pot}</span><div class="sub-info">⚡${p.stamina}%</div></div><button class="btn-icon" onclick="event.stopPropagation(); openPlayerModal(${idx})">ℹ️</button></div>
    </div>`).join("");
}
function selectPlayer(idx) { if (selectedPlayerIdx === null) selectedPlayerIdx = idx; else { const t = getTeam(world.userTeamId); [t.players[selectedPlayerIdx], t.players[idx]] = [t.players[idx], t.players[selectedPlayerIdx]]; selectedPlayerIdx = null; saveGame(); } renderSquad(); }

document.getElementById("btn-rest-day").onclick = () => { if (world.round - (world.lastRestRound || -5) < 3) return alert("Deň voľna raz za 3 kolá!"); world.lastRestRound = world.round; getTeam(world.userTeamId).players.forEach(p => p.stamina = Math.min(100, p.stamina + 12)); saveGame(); renderSquad(); alert("🧘 +12 % výdrž všetkým!"); };

function openPlayerModal(idx) {
  modalPlayerIdx = idx; const p = getTeam(world.userTeamId).players[idx];
  document.getElementById("pm-name").textContent = `#${p.number || idx + 1} ${p.name} (${p.pos})`; document.getElementById("pm-ovr").textContent = p.ovr;
  document.getElementById("pm-meta").textContent = `Vek: ${p.age}r | POT: ${p.pot} | Cena: ${formatMoney(p.value)} | Klauzula: ${formatMoney(p.releaseClause || p.value * 1.4)}`;
  document.getElementById("pm-traits").innerHTML = (p.traits || []).map(tr => `<span class="trait-pill">${tr}</span>`).join("") || `<span class="sub-info">Žiadne špeciálne vlastnosti</span>`;
  document.getElementById("pm-attrs").innerHTML = `<div class="attr-box"><span>ÚTOK</span><strong>${p.att}</strong></div><div class="attr-box"><span>PRIHR.</span><strong>${p.pas}</strong></div><div class="attr-box"><span>OBRANA</span><strong>${p.def}</strong></div><div class="attr-box"><span>RÝCHL.</span><strong>${p.spd}</strong></div>`;
  document.getElementById("pm-status").innerHTML = `Sezóna: <strong>${p.apps || 0}Z • ⚽${p.goals} • 🅰️${p.assists} • ⭐${p.avgRating || 7.0}</strong><br>História kariéry: <strong>${p.careerApps || 0} zápasov • ${p.careerGoals || 0} gólov</strong> | Zmluva: <strong>${p.contract}r</strong>`;
  document.getElementById("pm-number-input").value = p.number || idx + 1;
  document.getElementById("pm-retrain-pos").value = p.pos;
  document.getElementById("btn-train-player").disabled = world.trainedThisRound || p.ovr >= p.pot;
  document.getElementById("btn-heal-player").classList.toggle("hidden", !p.injured);
  document.getElementById("btn-modal-sell").disabled = p.isLoan;
  document.getElementById("player-modal").classList.remove("hidden");
}
document.getElementById("btn-save-number").onclick = () => { getTeam(world.userTeamId).players[modalPlayerIdx].number = Math.max(1, Math.min(99, Number(document.getElementById("pm-number-input").value) || 10)); saveGame(); openPlayerModal(modalPlayerIdx); renderSquad(); };
document.getElementById("btn-retrain-pos").onclick = () => {
  const t = getTeam(world.userTeamId), p = t.players[modalPlayerIdx], newPos = document.getElementById("pm-retrain-pos").value;
  if (p.pos === newPos) return; if (t.budget < 150000) return alert("Preškolenie stojí 150 tis. €!");
  t.budget -= 150000; p.pos = newPos; logFinance(`Preškolenie (${p.name} -> ${newPos})`, -150000); saveGame(); openPlayerModal(modalPlayerIdx); refreshAll();
};
document.getElementById("btn-train-player").onclick = () => { const p = getTeam(world.userTeamId).players[modalPlayerIdx]; if (world.trainedThisRound || p.ovr >= p.pot) return; p.ovr++; p.att++; p.pas++; p.def++; p.value = calculateRealValue(p.ovr, p.age, p.pot); world.trainedThisRound = true; saveGame(); openPlayerModal(modalPlayerIdx); refreshAll(); };
document.getElementById("btn-heal-player").onclick = () => { const t = getTeam(world.userTeamId), p = t.players[modalPlayerIdx]; if (t.budget < 200000) return alert("Liečba stojí 200 tis. €!"); t.budget -= 200000; p.injured = Math.max(0, p.injured - 2); logFinance(`Liečba (${p.name})`, -200000); saveGame(); openPlayerModal(modalPlayerIdx); refreshAll(); };
document.getElementById("btn-renew-contract").onclick = () => { const t = getTeam(world.userTeamId), p = t.players[modalPlayerIdx], b = Math.round(p.value * 0.08); if (t.budget < b) return alert(`Bonus je ${formatMoney(b)}.`); t.budget -= b; p.contract = 4; p.morale = Math.min(100, (p.morale || 75) + 10); logFinance(`Zmluva (${p.name})`, -b); saveGame(); openPlayerModal(modalPlayerIdx); refreshAll(); };
document.getElementById("btn-modal-sell").onclick = () => { const t = getTeam(world.userTeamId); if (t.players.length <= 14) return alert("Potrebuješ aspoň 14 hráčov!"); const p = t.players[modalPlayerIdx], pr = Math.round(p.value * 0.85); if (!confirm(`Predať ${p.name} za ${formatMoney(pr)}?`)) return; t.budget += pr; t.players.splice(modalPlayerIdx, 1); world.freeAgents.push({ ...p, value: 0 }); logFinance(`Predaj: ${p.name}`, pr); closeModal("player-modal"); saveGame(); refreshAll(); };

// --- STRIEDANIE (S BONUSOM PRE ŽOLÍKA) ---
document.getElementById("btn-sub-match").onclick = () => { if (!liveMatch || liveMatch.subsLeft <= 0) return alert("Už nemáš striedania!"); matchPaused = true; subOnIdx = null; subOffIdx = null; renderSubModal(); document.getElementById("sub-modal").classList.remove("hidden"); };
function renderSubModal() {
  const t = getTeam(world.userTeamId); document.getElementById("subs-left-span").textContent = liveMatch.subsLeft;
  document.getElementById("sub-on-list").innerHTML = t.players.slice(0, 11).map((p, i) => `<div class="sub-item ${subOnIdx === i ? "active" : ""}" onclick="subOnIdx=${i};renderSubModal()"><strong>${p.pos}</strong> ${p.name} (${p.ovr}|⚡${p.stamina}%)</div>`).join("");
  document.getElementById("sub-off-list").innerHTML = t.players.slice(11).map((p, i) => `<div class="sub-item ${subOffIdx === i + 11 ? "active" : ""}" onclick="subOffIdx=${i + 11};renderSubModal()"><strong>${p.pos}</strong> ${p.name} (${p.ovr}|⚡${p.stamina}%)</div>`).join("");
}
document.getElementById("btn-confirm-sub").onclick = () => {
  if (subOnIdx === null || subOffIdx === null) return;
  const t = getTeam(world.userTeamId), pOut = t.players[subOnIdx], pIn = t.players[subOffIdx];
  [t.players[subOnIdx], t.players[subOffIdx]] = [pIn, pOut]; liveMatch.subsLeft--;
  let extra = "";
  if ((pIn.traits || []).includes("⚡ Žolík")) { liveMatch.htBonus.att += 3; extra = " (⚡ Žolík +3 Útok!)"; }
  document.getElementById("match-log").innerHTML += `<div style="color:#38bdf8">${liveMatch.min}' 🔄 ${pIn.name} za ${pOut.name}${extra}</div>`;
  closeModal("sub-modal"); matchPaused = false; renderSquad();
};

// --- SÚŤAŽE (VRÁTANE EURÓPSKEJ LIGY) ---
function renderTable() { const lid = document.getElementById("table-league-select").value || world.userLeagueId, l = getLeague(lid), sorted = getSortedTable(l); document.getElementById("table-body").innerHTML = sorted.map((t, i) => `<tr class="${t.id === world.userTeamId ? "my-team-row" : ""} ${l.promotesTo && i < 2 ? "promo-zone" : i < l.uclSlots ? "ucl-zone" : i >= sorted.length - 2 ? "rel-zone" : ""}"><td>${i + 1}</td><td>${t.name}</td><td>${t.played}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td><td>${t.gf}:${t.ga}</td><td><strong>${t.pts}</strong></td></tr>`).join(""); }
function renderScorers() { const all = []; getLeague(document.getElementById("table-league-select").value || world.userLeagueId).teams.forEach(t => t.players.forEach(p => { if (p.goals > 0) all.push({ p, team: t.name }); })); all.sort((a, b) => b.p.goals - a.p.goals); document.getElementById("scorers-list").innerHTML = all.slice(0, 20).map((x, i) => `<div class="player-row"><div><strong>${i + 1}. ${x.p.name}</strong> <span class="sub-info">(${x.team})</span></div><div><strong style="color:var(--accent)">⚽ ${x.p.goals}</strong></div></div>`).join("") || "<p class='sub-info'>Bez gólov.</p>"; }
function renderAssists() { const all = []; getLeague(document.getElementById("table-league-select").value || world.userLeagueId).teams.forEach(t => t.players.forEach(p => { if (p.assists > 0) all.push({ p, team: t.name }); })); all.sort((a, b) => b.p.assists - a.p.assists); document.getElementById("assists-list").innerHTML = all.slice(0, 20).map((x, i) => `<div class="player-row"><div><strong>${i + 1}. ${x.p.name}</strong> <span class="sub-info">(${x.team})</span></div><div><strong style="color:var(--blue)">🅰️ ${x.p.assists}</strong></div></div>`).join("") || "<p class='sub-info'>Bez asistencií.</p>"; }
function renderBracket(obj, id, isNat = false) { const box = document.getElementById(id); if (obj.champion) { box.innerHTML = `<div class="info-banner" style="font-size:1rem;">🏆 Víťaz: <strong>${isNat ? obj.champion.name : getTeam(obj.champion).name}</strong></div>`; return; } box.innerHTML = `<div class="sub-info" style="margin-bottom:8px;">Fáza: <strong>${obj.stage}</strong></div>` + obj.matches.map(m => `<div class="ucl-match"><span>${isNat ? m.home.name : getTeam(m.home).name}</span><span class="ucl-score">${m.hg !== null ? `${m.hg}:${m.ag}` : "vs"}</span><span>${isNat ? m.away.name : getTeam(m.away).name}</span></div>`).join(""); }
function renderCup() { document.getElementById("cup-title").textContent = `🏆 ${world.cup.name}`; renderBracket(world.cup, "cup-bracket"); }
function renderUCL() { renderBracket(world.ucl, "ucl-bracket"); }
function renderUEL() { renderBracket(world.uel, "uel-bracket"); }
function renderWC() { renderBracket(world.wc, "wc-bracket", true); }

document.getElementById("btn-play-supercup").onclick = () => { const myTeam = getTeam(world.userTeamId), topOpp = getSortedTable(getLeague(world.userLeagueId)).find(t => t.id !== myTeam.id), res = simulateAIMatch(myTeam, topOpp, false); if (res.hg >= res.ag) { myTeam.budget += 2500000; world.manager.trophies++; addXP(80); logFinance("Superpohár", 2500000); alert(`🏆 VYHRAL SI SUPERPOHÁR (${res.hg}:${res.ag})!`); } else alert(`❌ Prehral si Superpohár (${res.hg}:${res.ag}).`); saveGame(); refreshAll(); };

function simTournamentRound(tourney, prize, label, achId) {
  if (tourney.champion) return alert(`${label} už má víťaza!`);
  const winners = [];
  tourney.matches.forEach(m => { const h = getTeam(m.home), a = getTeam(m.away); let res = simulateAIMatch(h, a, false); if (res.hg === res.ag) Math.random() < 0.5 ? res.hg++ : res.ag++; m.hg = res.hg; m.ag = res.ag; m.winner = res.hg > res.ag ? h.id : a.id; winners.push(m.winner); });
  if (winners.length === 1) { tourney.champion = winners[0]; if (tourney.champion === world.userTeamId) { getTeam(world.userTeamId).budget += prize; world.manager.trophies++; addXP(150); logFinance(`Prémia: ${label}`, prize); if (achId) unlockAchievement(achId); alert(`🏆 VYHRAL SI ${label.toUpperCase()}!`); } }
  else { const next = []; for (let i = 0; i < winners.length; i += 2) next.push({ home: winners[i], away: winners[i + 1], hg: null, ag: null, winner: null }); tourney.stage = { 4: "Štvrťfinále", 2: "Semifinále", 1: "FINÁLE" }[next.length] || "Play-off"; tourney.matches = next; }
  saveGame(); refreshAll();
}
document.getElementById("btn-sim-cup").onclick = () => simTournamentRound(world.cup, 4500000, world.cup.name, "cup_champ");
document.getElementById("btn-sim-ucl").onclick = () => simTournamentRound(world.ucl, 28000000, "Ligu majstrov", "ucl_champ");
document.getElementById("btn-sim-uel").onclick = () => simTournamentRound(world.uel, 14000000, "Európsku ligu", "uel_champ");
document.getElementById("btn-sim-wc").onclick = () => {
  const wc = world.wc; if (wc.champion) return alert("MS už skončili!");
  const w = []; wc.matches.forEach(m => { let hg = randInt(0, 3) + (m.home.rating > m.away.rating ? randInt(0, 2) : 0), ag = randInt(0, 3) + (m.away.rating > m.home.rating ? randInt(0, 2) : 0); if (hg === ag) Math.random() < 0.5 ? hg++ : ag++; m.hg = hg; m.ag = ag; m.winner = hg > ag ? m.home : m.away; w.push(m.winner); });
  if (w.length === 1) { wc.champion = w[0]; alert(`🌍 MAJSTROM SVETA je ${wc.champion.name}!`); }
  else { const next = []; for (let i = 0; i < w.length; i += 2) next.push({ home: w[i], away: w[i + 1], hg: null, ag: null, winner: null }); wc.stage = { 4: "Štvrťfinále MS", 2: "Semifinále MS", 1: "FINÁLE MS" }[next.length] || "Play-off"; wc.matches = next; }
  saveGame(); refreshAll();
};
function renderHoF() { document.getElementById("hof-list").innerHTML = world.hallOfFame.map(h => `<div class="mail-card" style="margin:6px 0;"><div class="mail-title">Sezóna ${h.season}</div><div class="mail-body" style="margin:0;">🏆 Liga: <strong>${h.leagueChamp}</strong><br>⭐ LM: <strong>${h.uclChamp}</strong> | 🟠 EL: <strong>${h.uelChamp || "-"}</strong><br>🥇 Zlatá lopta: <strong>${h.ballonDor}</strong></div></div>`).join("") || "<p class='sub-info'>História sa zapíše po 1. sezóne.</p>"; }

// --- PRESTUPY (BOSMAN, VÝKUPNÁ KLAUZULA, ZDRAVOTNÁ PREHLIADKA) ---
function toggleShortlist(id) { world.shortlist = world.shortlist || []; if (world.shortlist.includes(id)) world.shortlist = world.shortlist.filter(x => x !== id); else world.shortlist.push(id); saveGame(); renderTransfers(); }
function renderTransfers() {
  document.getElementById("transfer-window-banner").textContent = `Stav trhu: ${isTransferWindowOpen().label}`;
  document.getElementById("ai-transfer-news").innerHTML = (world.transferNews || []).join("<br>") || "Zatiaľ žiadne veľké prestupy.";
  const lf = document.getElementById("transfer-league-filter").value, pf = document.getElementById("transfer-pos-filter").value, q = document.getElementById("transfer-search").value.toLowerCase(), sort = document.getElementById("transfer-sort").value, list = [];

  if (lf === "LEGENDS" || lf === "ALL" || lf === "SHORTLIST") (world.legends || []).forEach(p => { if (lf === "SHORTLIST" && !(world.shortlist || []).includes(p.id)) return; if ((pf === "ALL" || p.pos === pf) && p.name.toLowerCase().includes(q)) list.push({ p, teamId: "LEGEND", teamName: "👑 Legenda" }); });
  if (lf === "ALL" || lf === "FREE" || lf === "SHORTLIST") world.freeAgents.forEach(p => { if (lf === "SHORTLIST" && !(world.shortlist || []).includes(p.id)) return; if ((pf === "ALL" || p.pos === pf) && p.name.toLowerCase().includes(q)) list.push({ p, teamId: null, teamName: "Voľný hráč" }); });
  if (lf !== "FREE" && lf !== "LEGENDS") world.leagues.forEach(l => { if (lf !== "ALL" && lf !== "SHORTLIST" && lf !== "BOSMAN" && l.id !== lf) return; l.teams.forEach(t => { if (t.id === world.userTeamId) return; t.players.forEach(p => { if (lf === "BOSMAN" && p.contract !== 1) return; if (lf === "SHORTLIST" && !(world.shortlist || []).includes(p.id)) return; if ((pf === "ALL" || p.pos === pf) && (p.name.toLowerCase().includes(q) || t.name.toLowerCase().includes(q))) list.push({ p, teamId: t.id, teamName: t.name }); }); }); });

  if (sort === "ovr") list.sort((a, b) => b.p.ovr - a.p.ovr); if (sort === "pot") list.sort((a, b) => b.p.pot - a.p.pot); if (sort === "val_asc") list.sort((a, b) => a.p.value - b.p.value); if (sort === "age_asc") list.sort((a, b) => a.p.age - b.p.age);
  document.getElementById("transfer-list").innerHTML = list.slice(0, 60).map(item => `<div class="player-row"><div><span class="pos-tag pos-${item.p.pos}">${item.p.pos}</span><strong>${item.p.name}</strong>${item.p.isIcon ? `<span class="tag-icon">ICON</span>` : ""}${item.p.contract === 1 ? `<span class="tag-loan">BOSMAN</span>` : ""}<div class="sub-info">${item.teamName} • OVR <strong>${item.p.ovr}</strong> / POT ${item.p.pot}</div></div><div style="display:flex;align-items:center;"><button class="btn-icon" onclick="toggleShortlist(${item.p.id})">${(world.shortlist || []).includes(item.p.id) ? "⭐" : "☆"}</button><button class="btn-buy" style="margin-left:5px;" onclick="openNegotiation('${item.teamId}', ${item.p.id})">${formatMoney(item.p.value)}</button></div></div>`).join("") || "<p class='sub-info'>Žiadni hráči nenájdení.</p>";
}

function medicalCheckPass(player) {
  if ((player.traits || []).includes("🩹 Sklenený") || Math.random() < 0.08) {
    return confirm(`🩺 ZDRAVOTNÁ PREHLIADKA: Lekári odhalili vyššie riziko zranenia kolena u hráča ${player.name}. Chceš aj napriek tomu dokončiť prestup?`);
  }
  return true;
}

function openNegotiation(teamId, playerId) {
  const myTeam = getTeam(world.userTeamId);
  if (teamId === "null") {
    const p = world.freeAgents.find(x => x.id === playerId); if (!medicalCheckPass(p)) return;
    world.freeAgents = world.freeAgents.filter(x => x.id !== playerId); p.value = calculateRealValue(p.ovr, p.age, p.pot); p.contract = 3; myTeam.players.push(p); unlockAchievement("first_buy");
    saveGame(); refreshAll(); return alert(`Podpísal si voľného hráča ${p.name}!`);
  }
  if (teamId === "LEGEND") {
    const p = world.legends.find(x => x.id === playerId); if (myTeam.budget < p.value) return alert(`Stojí ${formatMoney(p.value)}!`);
    if (!confirm(`Kúpiť legendu ${p.name} za ${formatMoney(p.value)}?`)) return;
    myTeam.budget -= p.value; world.legends = world.legends.filter(x => x.id !== playerId); p.contract = 5; myTeam.players.unshift(p);
    world.records.topSigning = `${p.name} (${formatMoney(p.value)})`; logFinance(`Legenda: ${p.name}`, -p.value); unlockAchievement("icon_buy"); unlockAchievement("first_buy");
    saveGame(); refreshAll(); return alert(`👑 ${p.name} prichádza!`);
  }
  if (!isTransferWindowOpen().open) return alert("Prestupové okno je zatvorené!");
  const fromTeam = getTeam(Number(teamId)), p = fromTeam.players.find(x => x.id === playerId);
  negTarget = { fromTeam, player: p, dealDiscount: 1.0 };
  const rc = p.releaseClause || Math.round(p.value * 1.45);
  document.getElementById("neg-title").textContent = `Prestup: ${p.name}`;
  document.getElementById("neg-info").innerHTML = `Klub: <strong>${fromTeam.name}</strong> | OVR <strong>${p.ovr}</strong> / POT ${p.pot} | Zmluva: ${p.contract}r<br>Trhová: <strong>${formatMoney(p.value)}</strong> | Výkupná klauzula: <strong>${formatMoney(rc)}</strong>`;
  document.getElementById("neg-offer-input").value = p.value; document.getElementById("btn-deal-table").disabled = false;
  document.getElementById("btn-bosman-sign").classList.toggle("hidden", p.contract !== 1);
  document.getElementById("neg-swap-select").innerHTML = `<option value="">-- Bez výmeny --</option>` + myTeam.players.filter(x => !x.isLoan).map(x => `<option value="${x.id}">${x.name} (${x.ovr} • ${formatMoney(x.value)})</option>`).join("");
  document.getElementById("neg-feedback").textContent = ""; document.getElementById("negotiation-modal").classList.remove("hidden");
}

document.getElementById("btn-bosman-sign").onclick = () => {
  if (!negTarget) return; const { fromTeam, player } = negTarget, myTeam = getTeam(world.userTeamId);
  if (!medicalCheckPass(player)) return;
  fromTeam.players = fromTeam.players.filter(x => x.id !== player.id); player.contract = 4; myTeam.players.push(player);
  unlockAchievement("first_buy"); closeModal("negotiation-modal"); saveGame(); refreshAll();
  alert(`🆓 Bosmanovo pravidlo! Získal si ${player.name} úplne ZADARMO!`);
};
document.getElementById("btn-release-clause").onclick = () => {
  if (!negTarget) return; const { fromTeam, player } = negTarget, myTeam = getTeam(world.userTeamId), rc = player.releaseClause || Math.round(player.value * 1.45);
  if (myTeam.budget < rc) return alert(`Výkupná klauzula je ${formatMoney(rc)}, nemáš dosť financií!`);
  if (!medicalCheckPass(player)) return;
  myTeam.budget -= rc; fromTeam.budget += rc; fromTeam.players = fromTeam.players.filter(x => x.id !== player.id); player.contract = 4; myTeam.players.push(player);
  logFinance(`Klauzula: ${player.name}`, -rc); unlockAchievement("first_buy"); closeModal("negotiation-modal"); saveGame(); refreshAll();
  alert(`⚡ Aktivoval si výkupnú klauzulu! ${player.name} prichádza za ${formatMoney(rc)}.`);
};
document.getElementById("btn-deal-table").onclick = () => {
  if (!negTarget) return; document.getElementById("btn-deal-table").disabled = true;
  openTimingMinigame("🎲 DEAL TABLE", "Zastav loptu v zelenej zóne pre -20 % zľavu!", 3, (won) => {
    if (won) { negTarget.dealDiscount = 0.80; document.getElementById("neg-offer-input").value = Math.round((negTarget.player.value * 0.80) / 50000) * 50000; document.getElementById("neg-feedback").style.color = "var(--accent)"; document.getElementById("neg-feedback").textContent = "🎉 Zľava -20 %!"; unlockAchievement("deal_master"); }
    else { document.getElementById("neg-feedback").style.color = "var(--danger)"; document.getElementById("neg-feedback").textContent = "Klub neustúpil."; }
  });
};
function adjustOffer(m) { if (negTarget) document.getElementById("neg-offer-input").value = Math.round((negTarget.player.value * m) / 50000) * 50000; }

document.getElementById("btn-submit-offer").onclick = () => {
  if (!negTarget) return;
  const offer = Number(document.getElementById("neg-offer-input").value), swapId = Number(document.getElementById("neg-swap-select").value) || null;
  const myTeam = getTeam(world.userTeamId), { fromTeam, player, dealDiscount } = negTarget, fb = document.getElementById("neg-feedback");
  const swapP = swapId ? myTeam.players.find(x => x.id === swapId) : null;
  if (offer > myTeam.budget) { fb.style.color = "var(--danger)"; fb.textContent = "Nemáš dosť peňazí!"; return; }
  if (fromTeam.players.length <= 15) { fb.style.color = "var(--danger)"; fb.textContent = "Klub má úzky káder."; return; }
  const minAccept = player.value * (player.age <= 22 ? 1.12 : 0.96) * dealDiscount * (world.staff?.scout ? 0.90 : 1.0);
  if (offer + (swapP ? Math.round(swapP.value * 0.85) : 0) >= minAccept) {
    if (!medicalCheckPass(player)) return;
    myTeam.budget -= offer; fromTeam.budget += offer; fromTeam.players = fromTeam.players.filter(x => x.id !== player.id);
    if (swapP) { myTeam.players = myTeam.players.filter(x => x.id !== swapP.id); fromTeam.players.push(swapP); }
    player.contract = 4; myTeam.players.push(player); world.records.topSigning = `${player.name} (${formatMoney(offer)})`;
    logFinance(`Nákup: ${player.name}`, -offer); unlockAchievement("first_buy"); if (offer >= 50000000) unlockAchievement("galactico");
    closeModal("negotiation-modal"); saveGame(); refreshAll(); alert(`🤝 ${player.name} prestupuje!`);
  } else { fb.style.color = "var(--gold)"; fb.textContent = `Zamietnuté. Skús aspoň ${formatMoney(Math.round(minAccept))}.`; }
};
document.getElementById("btn-loan-player").onclick = () => {
  if (!negTarget) return;
  const myTeam = getTeam(world.userTeamId), { fromTeam, player } = negTarget, fee = Math.round(player.value * 0.15);
  if (myTeam.budget < fee) return alert(`Hosťovanie stojí ${formatMoney(fee)}.`);
  myTeam.budget -= fee; fromTeam.budget += fee; fromTeam.players = fromTeam.players.filter(x => x.id !== player.id);
  player.isLoan = true; player.loanFromTeamId = fromTeam.id; myTeam.players.push(player);
  logFinance(`Hosťovanie: ${player.name}`, -fee); closeModal("negotiation-modal"); saveGame(); refreshAll();
};

// --- POŠTA (VRÁTANE NESPOKOJNOSTI HRÁČOV) & SEZÓNA ---
function addMail(title, body, type = "info", data = null) { world.inbox.unshift({ id: Date.now() + randInt(1, 9999), title, body, type, data, read: false }); if (world.inbox.length > 25) world.inbox.pop(); }
function generateRoundEvents() {
  const myTeam = getTeam(world.userTeamId);
  if (Math.random() < 0.3 && myTeam.players.length > 15) {
    const p = myTeam.players[randInt(0, Math.min(14, myTeam.players.length - 1))];
    if (!p.isLoan) { const rl = world.leagues[randInt(0, world.leagues.length - 1)], buyer = rl.teams[randInt(0, rl.teams.length - 1)]; if (buyer.id !== myTeam.id) { const offer = Math.round((p.value * (0.95 + Math.random() * 0.35)) / 50000) * 50000; addMail(`💰 Ponuka za ${p.name}`, `${buyer.name} ponúka ${formatMoney(offer)}.`, "transfer_offer", { playerId: p.id, buyerId: buyer.id, offer }); } }
  }
  // Nespokojný hráč na lavičke
  if (Math.random() < 0.15) {
    const unhappy = myTeam.players.slice(11).find(p => p.ovr >= 74);
    if (unhappy) { unhappy.morale = Math.max(30, (unhappy.morale || 75) - 10); addMail(`😡 Nespokojný hráč: ${unhappy.name}`, `${unhappy.name} (OVR ${unhappy.ovr}) sa sťažuje, že sedí na lavičke a žiada viac minút alebo prestup!`, "info"); }
  }
  if (Math.random() < 0.2) addMail("🎙️ Tlačová konferencia", "Novinári sa pýtajú na formu tímu.", "press", {});
  if (world.boardConfidence >= 82 && Math.random() < 0.12) { const rl = world.leagues[randInt(0, world.leagues.length - 1)], tc = rl.teams[randInt(0, Math.min(5, rl.teams.length - 1))]; if (tc.id !== myTeam.id) addMail(`💼 Ponuka práce: ${tc.name}`, `${tc.name} ti ponúka post trénera!`, "job_offer", { teamId: tc.id, leagueId: rl.id }); }
}
function renderInbox() {
  const box = document.getElementById("inbox-list"); if (!world.inbox.length) { box.innerHTML = `<div class="card sub-info">Žiadne správy.</div>`; return; }
  box.innerHTML = world.inbox.map(m => {
    let act = "";
    if (!m.read && m.type === "transfer_offer") act = `<div class="action-row"><button class="btn-buy" onclick="handleAIOffer(${m.id},'accept')">✅ Prijať (${formatMoney(m.data.offer)})</button><button class="btn-secondary" onclick="handleAIOffer(${m.id},'counter')">📈 +20%</button><button class="btn-danger" onclick="handleAIOffer(${m.id},'reject')">❌</button></div>`;
    else if (!m.read && m.type === "press") act = `<div class="action-row"><button class="btn-buy" onclick="handlePress(${m.id},'praise')">👏 Pochváliť</button><button class="btn-secondary" onclick="handlePress(${m.id},'demand')">🔥 Žiadať titul</button></div>`;
    else if (!m.read && m.type === "job_offer") act = `<div class="action-row"><button class="btn-buy" onclick="handleJobOffer(${m.id},true)">✈️ Prebrať</button><button class="btn-secondary" onclick="handleJobOffer(${m.id},false)">Zostať</button></div>`;
    else if (!m.read) act = `<button class="btn-secondary" onclick="markRead(${m.id})">Prečítané</button>`;
    return `<div class="mail-card ${m.read ? "read" : ""}"><div class="mail-title">${m.title}</div><div class="mail-body">${m.body}</div>${act}</div>`;
  }).join("");
}
function markRead(id) { const m = world.inbox.find(x => x.id === id); if (m) m.read = true; saveGame(); refreshAll(); }
function handleAIOffer(id, act) { const m = world.inbox.find(x => x.id === id); if (!m || m.read) return; const mt = getTeam(world.userTeamId), b = getTeam(m.data.buyerId), idx = mt.players.findIndex(p => p.id === m.data.playerId); if (idx === -1) { m.read = true; return refreshAll(); } const p = mt.players[idx]; if (act === "reject") m.read = true; else if (act === "counter") { if (Math.random() < 0.55) { const fp = Math.round(m.data.offer * 1.2); mt.budget += fp; mt.players.splice(idx, 1); b.players.push(p); logFinance(`Predaj: ${p.name}`, fp); } m.read = true; } else { mt.budget += m.data.offer; mt.players.splice(idx, 1); b.players.push(p); logFinance(`Predaj: ${p.name}`, m.data.offer); m.read = true; } saveGame(); refreshAll(); }
function handlePress(id, ch) { const m = world.inbox.find(x => x.id === id); if (!m || m.read) return; if (ch === "praise") getTeam(world.userTeamId).players.forEach(p => p.morale = Math.min(100, (p.morale || 75) + 6)); else world.boardConfidence = Math.min(100, world.boardConfidence + 5); m.read = true; saveGame(); refreshAll(); }
function handleJobOffer(id, acc) { const m = world.inbox.find(x => x.id === id); if (!m || m.read) return; m.read = true; if (acc) { world.userTeamId = m.data.teamId; world.userLeagueId = m.data.leagueId; world.boardConfidence = 75; initDomesticCup(world); } saveGame(); refreshAll(); }

function startNewSeason() {
  const ml = getLeague(world.userLeagueId), sorted = getSortedTable(ml), rank = sorted.findIndex(t => t.id === world.userTeamId) + 1, bd = calculateBallonDor(world), sp = SPONSORS.find(s => s.id === world.sponsorId) || SPONSORS[0], mt = getTeam(world.userTeamId);
  if (rank === 1) { world.manager.trophies++; addXP(200); unlockAchievement("league_champ"); }
  const prize = Math.max(400000, (ml.teams.length + 1 - rank) * (ml.country === "SK" ? 180000 : 2500000)) + (rank === 1 ? sp.titleBonus : 0);
  mt.budget += prize; logFinance(`Sezónna prémia (${rank}. miesto)`, prize);
  world.hallOfFame.unshift({ season: `${world.season}/${String(world.season + 1).slice(2)}`, leagueChamp: `${sorted[0].name}`, uclChamp: world.ucl.champion ? getTeam(world.ucl.champion).name : "-", uelChamp: world.uel.champion ? getTeam(world.uel.champion).name : "-", ballonDor: bd ? `${bd.name} (${bd.goals} g.)` : "-" });
  const logs = processPromotionsRelegations(world);

  world.leagues.forEach(l => {
    l.teams.forEach(t => {
      const hasMentor = t.players.some(p => p.age >= 30);
      t.played = t.w = t.d = t.l = t.gf = t.ga = t.pts = 0; t.form = []; const st = [];
      t.players.forEach(p => {
        if (p.isLoan) { const orig = getTeam(p.loanFromTeamId); p.isLoan = false; p.loanFromTeamId = null; if (orig) orig.players.push(p); return; }
        p.age++; p.goals = 0; p.assists = 0; p.apps = 0; p.ratingSum = 0; p.stamina = 100; p.injured = 0; p.suspended = 0; p.contract = Math.max(0, (p.contract || 2) - 1);
        if (p.contract === 0 && t.id === world.userTeamId && t.players.length > 14) { p.value = 0; world.freeAgents.push(p); return; } else if (p.contract === 0) p.contract = 3;
        if (p.age <= 24 && p.ovr < p.pot) { const g = Math.min(p.pot - p.ovr, randInt(1, 1 + t.trainingLvl + (hasMentor && p.age <= 21 ? 1 : 0))); p.ovr += g; p.att += g; p.pas += g; p.def += g; }
        if (p.age >= 33) p.ovr = Math.max(54, p.ovr - randInt(1, 2)); p.value = calculateRealValue(p.ovr, p.age, p.pot); st.push(p);
      });
      t.players = st;
    });
    l.schedule = generateSchedule(l.teams.map(t => t.id));
  });
  alert(`🏆 KONIEC SEZÓNY!\nUmiestnenie: ${rank}. miesto (+${formatMoney(prize)})\n🥇 Zlatá lopta: ${bd ? bd.name : "-"}\n${logs.join("\n")}`);
  world.season++; world.round = 1; initUCL(world); initUEL(world); initDomesticCup(world); initWorldCup(world); saveGame(); refreshAll();
}

// --- KLUB, FFP & ŽIADOSTI VEDENIU ---
function renderClubTab() {
  const t = getTeam(world.userTeamId), m = world.manager, rec = world.records || {};
  document.getElementById("manager-profile-box").innerHTML = `Manažér: <strong>${m.name}</strong> (Lvl <strong>${m.level}</strong> • XP ${m.xp}/${m.level * 100}) | Rep: <strong style="color:var(--gold)">${m.rep}/99</strong> | 🏆 ${m.trophies}<br>Bilancia: <strong>${m.matches} Z</strong> (${m.wins}V-${m.draws}R-${m.losses}P) • Séria výhier: <strong>${rec.winStreak || 0}</strong>`;
  document.getElementById("ffp-status-box").innerHTML = world.transferBan ? `🚫 <strong>FFP PORUŠENÉ:</strong> Zákaz prestupov! Dostaň rozpočet do plusu.` : `✅ <strong>Finančné Fair Play (FFP):</strong> V poriadku (limit dlhu: -2 M €)`;
  document.getElementById("btn-toggle-windows").textContent = world.windowsEnabled ? "Okno: ZAP" : "Okno: VYP";
  document.getElementById("stadium-name-info").innerHTML = `Štadión: <strong>${world.stadiumName || "Mestský štadión"}</strong>`;
  document.getElementById("btn-stadium-rights").disabled = !!world.namingRightsSold;

  world.staff = world.staff || { assistant: false, scout: false, fitness: false };
  document.getElementById("staff-box").innerHTML = STAFF_LIST.map(st => `<div class="upgrade-item"><div><strong>${st.name}</strong><div class="sub-info">${st.desc}</div></div><button class="${world.staff[st.key] ? "btn-secondary" : "btn-buy"}" style="flex:0;" ${world.staff[st.key] ? "disabled" : ""} onclick="hireStaff('${st.key}', ${st.cost})">${world.staff[st.key] ? "✅ Najatý" : formatMoney(st.cost)}</button></div>`).join("");
  const merch = t.players.reduce((s, p) => s + (p.ovr >= 75 ? (p.ovr - 74) * 22000 : 0), 0);
  document.getElementById("merch-ticket-box").innerHTML = `<div class="sub-info" style="margin-bottom:6px;">Predaj dresov: <strong style="color:var(--accent)">+${formatMoney(merch)} / kolo</strong></div><div class="tactic-row"><button class="tactic-btn ${world.ticketPrice === "cheap" ? "active" : ""}" onclick="world.ticketPrice='cheap';saveGame();renderClubTab()">🎟️ Lacné</button><button class="tactic-btn ${world.ticketPrice === "normal" ? "active" : ""}" onclick="world.ticketPrice='normal';saveGame();renderClubTab()">🎟️ Štandard</button><button class="tactic-btn ${world.ticketPrice === "expensive" ? "active" : ""}" onclick="world.ticketPrice='expensive';saveGame();renderClubTab()">💎 Drahé</button></div>`;
  const loan = world.bankLoan || { remaining: 0, perRound: 0 };
  document.getElementById("bank-box").innerHTML = loan.remaining > 0 ? `<div class="sub-info">Dlh: <strong style="color:var(--danger)">${formatMoney(loan.remaining)}</strong> (${formatMoney(loan.perRound)}/kolo)</div>` : `<div class="action-row"><button class="btn-secondary" onclick="takeLoan(5000000)">Požičať 5 M €</button><button class="btn-secondary" onclick="takeLoan(25000000)">Požičať 25 M €</button></div>`;
  document.getElementById("sponsor-box").innerHTML = SPONSORS.map(s => `<div class="upgrade-item"><div><strong>${s.name}</strong><div class="sub-info">${s.desc}</div></div><button class="${world.sponsorId === s.id ? "btn-buy" : "btn-secondary"}" style="flex:0;" onclick="world.sponsorId='${s.id}';saveGame();renderClubTab()">${world.sponsorId === s.id ? "Aktívny" : "Vybrať"}</button></div>`).join("");
  const items = [{ key: "stadiumLvl", name: "Štadión", desc: `Vstupenky: ${formatMoney(t.stadiumLvl * 180000)}`, cost: t.stadiumLvl * 1200000 }, { key: "trainingLvl", name: "Tréning", desc: "Rast mladíkov", cost: t.trainingLvl * 900000 }, { key: "academyLvl", name: "Akadémia", desc: "Lepší 16r talenti", cost: t.academyLvl * 800000 }, { key: "medicalLvl", name: "Lekári", desc: "Rýchlejšia regenerácia", cost: t.medicalLvl * 700000 }];
  document.getElementById("club-upgrades").innerHTML = items.map(it => `<div class="upgrade-item"><div><strong>${it.name} (Lvl ${t[it.key]})</strong><div class="sub-info">${it.desc}</div></div><button class="btn-buy" onclick="upgradeFacility('${it.key}', ${it.cost})">${formatMoney(it.cost)}</button></div>`).join("");
  document.getElementById("youth-list").innerHTML = (t.youthSquad || []).map((p, i) => `<div class="player-row"><div><span class="pos-tag pos-${p.pos}">${p.pos}</span><strong>${p.name}</strong> (${p.age}r) • OVR ${p.ovr} / <strong style="color:var(--accent)">POT ${p.pot}</strong></div><button class="btn-buy" onclick="promoteYouth(${i})">Do A-tímu</button></div>`).join("") || "<p class='sub-info'>Klikni na „Skautovať“.</p>";
  document.getElementById("finance-ledger").innerHTML = (world.financeLog || []).map(f => `<div>K${f.round} • ${f.label}: <strong style="color:${f.amount >= 0 ? "var(--accent)" : "var(--danger)"}">${f.amount >= 0 ? "+" : ""}${formatMoney(f.amount)}</strong></div>`).join("") || "Žiadne transakcie.";
  document.getElementById("achievements-list").innerHTML = ACHIEVEMENTS_LIST.map(a => `<div class="ach-item ${world.achievements.includes(a.id) ? "done" : ""}"><div><strong>${world.achievements.includes(a.id) ? "✅" : "🔒"} ${a.name}</strong><div class="sub-info">${a.desc}</div></div></div>`).join("");
}

document.getElementById("btn-req-budget").onclick = () => {
  if (world.round - (world.lastBoardReq || -10) < 10) return alert("Žiadosť vedeniu môžeš poslať raz za 10 kôl!");
  world.lastBoardReq = world.round;
  if (world.boardConfidence >= 70) { getTeam(world.userTeamId).budget += 3000000; logFinance("Extra rozpočet od vedenia", 3000000); alert("✅ Vedenie schválilo +3 M € na prestupy!"); }
  else alert("❌ Vedenie žiadosť zamietlo (potrebuješ dôveru aspoň 70 %).");
  saveGame(); refreshAll();
};
document.getElementById("btn-req-patience").onclick = () => {
  if (world.round - (world.lastBoardReq || -10) < 10) return alert("Žiadosť vedeniu môžeš poslať raz za 10 kôl!");
  world.lastBoardReq = world.round; world.boardConfidence = Math.min(100, world.boardConfidence + 15);
  alert("🙏 Vedenie ti dalo viac času (+15 % dôvery)."); saveGame(); refreshAll();
};
document.getElementById("btn-training-camp").onclick = () => { const t = getTeam(world.userTeamId); if (t.budget < 600000) return alert("Stojí 600 tis. €!"); t.budget -= 600000; t.players.forEach(p => { p.stamina = Math.min(100, p.stamina + 20); p.morale = Math.min(100, (p.morale || 75) + 12); }); logFinance("Sústredenie", -600000); saveGame(); refreshAll(); alert("🏕️ Sústredenie úspešné!"); };
document.getElementById("btn-stadium-rights").onclick = () => { if (world.namingRightsSold) return; const n = prompt("Nový reklamný názov štadióna (+3 M €):", "Apex Arena"); if (!n) return; world.stadiumName = n; world.namingRightsSold = true; getTeam(world.userTeamId).budget += 3000000; logFinance("Práva štadióna", 3000000); saveGame(); refreshAll(); };
function hireStaff(k, c) { const t = getTeam(world.userTeamId); if (t.budget < c) return alert("Nedostatok financií!"); t.budget -= c; world.staff[k] = true; logFinance(`Štáb (${k})`, -c); saveGame(); refreshAll(); }
function takeLoan(a) { const t = getTeam(world.userTeamId); t.budget += a; const tot = Math.round(a * 1.1); world.bankLoan = { remaining: tot, perRound: Math.round(tot / 20) }; logFinance("Pôžička", a); saveGame(); refreshAll(); }
function upgradeFacility(k, c) { const t = getTeam(world.userTeamId); if (t.budget < c) return alert("Nedostatok financií!"); t.budget -= c; t[k]++; logFinance(`Vylepšenie (${k})`, -c); saveGame(); refreshAll(); }
document.getElementById("btn-scout-youth").onclick = () => { const t = getTeam(world.userTeamId); if (t.budget < 250000) return alert("Skauting stojí 250 tis. €!"); t.budget -= 250000; logFinance("Skauting", -250000); const kid = generateRandomPlayer(world.nextPlayerId++, getLeague(world.userLeagueId).country, ["BR","OBR","ZÁL","ÚTO"][randInt(0, 3)], 66 + t.academyLvl * 3, true); t.youthSquad = t.youthSquad || []; t.youthSquad.push(kid); saveGame(); refreshAll(); };
function promoteYouth(i) { const t = getTeam(world.userTeamId); t.players.push(t.youthSquad.splice(i, 1)[0]); unlockAchievement("youth_star"); saveGame(); refreshAll(); }

// --- OVLÁDACIE PRVKY ---
function closeModal(id) { document.getElementById(id).classList.add("hidden"); }
document.querySelectorAll(".nav-btn").forEach(b => b.onclick = () => { document.querySelectorAll(".nav-btn").forEach(x => x.classList.remove("active")); document.querySelectorAll(".tab-content").forEach(t => t.classList.add("hidden")); b.classList.add("active"); document.getElementById("tab-" + b.dataset.tab).classList.remove("hidden"); });
document.querySelectorAll(".subtab-btn").forEach(b => b.onclick = () => { document.querySelectorAll(".subtab-btn").forEach(x => x.classList.remove("active")); ["sub-league","sub-scorers","sub-assists","sub-cup","sub-ucl","sub-uel","sub-wc","sub-hof"].forEach(id => document.getElementById(id).classList.add("hidden")); b.classList.add("active"); document.getElementById("sub-" + b.dataset.sub).classList.remove("hidden"); });
document.querySelectorAll(".tactic-btn").forEach(b => b.onclick = () => { document.querySelectorAll(".tactic-btn").forEach(x => x.classList.remove("active")); b.classList.add("active"); world.tactic = b.dataset.tactic; });
document.querySelectorAll(".style-btn").forEach(b => b.onclick = () => { document.querySelectorAll(".style-btn").forEach(x => x.classList.remove("active")); b.classList.add("active"); world.playStyle = b.dataset.style; });

document.getElementById("btn-man-mark").onclick = () => { world.manMarking = !world.manMarking; saveGame(); refreshAll(); };
document.getElementById("btn-lang-toggle").onclick = () => { world.lang = world.lang === "sk" ? "en" : "sk"; applyLang(); saveGame(); };
document.getElementById("formation-select").onchange = (e) => { world.formation = e.target.value; sortBestLineup(getTeam(world.userTeamId).players, world.formation); saveGame(); renderSquad(); };
document.getElementById("captain-select").onchange = (e) => { world.captainId = Number(e.target.value); saveGame(); renderSquad(); };
document.getElementById("pentaker-select").onchange = (e) => { world.penTakerId = Number(e.target.value); saveGame(); };
document.getElementById("team-training-select").onchange = (e) => { world.teamTraining = e.target.value; saveGame(); renderSquad(); };
document.getElementById("theme-select").onchange = (e) => { world.theme = e.target.value; applyTheme(world.theme); saveGame(); };
document.getElementById("btn-toggle-windows").onclick = () => { world.windowsEnabled = !world.windowsEnabled; saveGame(); refreshAll(); };
document.getElementById("btn-auto-xi").onclick = () => { sortBestLineup(getTeam(world.userTeamId).players, world.formation); saveGame(); renderSquad(); };
document.getElementById("btn-sound-toggle").onclick = (e) => { world.soundOn = !world.soundOn; e.target.textContent = world.soundOn ? "🔊" : "🔇"; saveGame(); };
document.getElementById("btn-
