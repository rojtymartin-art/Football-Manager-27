let world = null;
let selectedPlayerIndex = null;
let matchInterval = null;
let matchSpeed = 1; // 1x alebo 3x

const SAVE_KEY = "wfm_save_v1";

function formatMoney(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(2) + " M €";
  if (num >= 1000) return Math.round(num / 1000) + " tis. €";
  return num + " €";
}

function getLeague(id) { return world.leagues.find(l => l.id === id); }
function getTeam(id) {
  for (const l of world.leagues) {
    const t = l.teams.find(team => team.id === id);
    if (t) return t;
  }
  return null;
}

function saveGame() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(world));
}

function init() {
  const saved = localStorage.getItem(SAVE_KEY);
  if (saved) {
    world = JSON.parse(saved);
    if (world.userTeamId) {
      startGameUI();
      return;
    }
  }
  world = generateWorld();
  renderSelectScreen();
}

// --- VÝBER KLUBU ---
function renderSelectScreen() {
  document.getElementById("select-screen").classList.remove("hidden");
  document.getElementById("game-screen").classList.add("hidden");

  const dropdown = document.getElementById("select-league-dropdown");
  dropdown.innerHTML = world.leagues.map(l => `<option value="${l.id}">${l.name}</option>`).join("");
  dropdown.onchange = () => renderClubCards(dropdown.value);
  renderClubCards(world.leagues[0].id);
}

function renderClubCards(leagueId) {
  const league = getLeague(leagueId);
  const container = document.getElementById("club-list");
  container.innerHTML = league.teams.map(t => {
    const str = getTeamStrength(t).overall;
    return `
      <div class="club-item" onclick="chooseClub(${t.id}, '${league.id}')">
        <div class="c-name">${t.name}</div>
        <div class="c-ovr">Sila: ${str} | ${formatMoney(t.budget)}</div>
      </div>`;
  }).join("");
}

function chooseClub(teamId, leagueId) {
  world.userTeamId = teamId;
  world.userLeagueId = leagueId;
  saveGame();
  startGameUI();
}

// --- HLAVNÁ HRA ---
function startGameUI() {
  document.getElementById("select-screen").classList.add("hidden");
  document.getElementById("game-screen").classList.remove("hidden");

  // Naplnenie výberu líg v tabuľke
  const tSelect = document.getElementById("table-league-select");
  tSelect.innerHTML = world.leagues.map(l => `<option value="${l.id}" ${l.id === world.userLeagueId ? "selected" : ""}>${l.name}</option>`).join("");
  tSelect.onchange = renderTable;

  refreshAll();
}

function refreshAll() {
  const myTeam = getTeam(world.userTeamId);
  document.getElementById("top-club-name").textContent = myTeam.name;
  document.getElementById("top-season-info").textContent = `Sezóna ${world.season} | Kolo ${world.round}`;
  document.getElementById("top-money").textContent = formatMoney(myTeam.budget);

  renderMatchPreview();
  renderSquad();
  renderTable();
  renderTransfers();
  renderClubTab();
}

function getCurrentUserMatch() {
  const league = getLeague(world.userLeagueId);
  const roundMatches = league.schedule[world.round - 1];
  if (!roundMatches) return null;
  return roundMatches.find(m => m.home === world.userTeamId || m.away === world.userTeamId);
}

function renderMatchPreview() {
  const league = getLeague(world.userLeagueId);
  document.getElementById("match-league-name").textContent = `${league.name} • ${world.round}. kolo`;
  const m = getCurrentUserMatch();
  if (!m) {
    document.getElementById("match-home-name").textContent = "Koniec sezóny";
    document.getElementById("match-away-name").textContent = "!";
    document.getElementById("btn-play-match").textContent = "🏆 Začať novú sezónu";
    return;
  }
  document.getElementById("match-home-name").textContent = getTeam(m.home).name;
  document.getElementById("match-away-name").textContent = getTeam(m.away).name;
  document.getElementById("match-score").textContent = "0 : 0";
  document.getElementById("match-minute").textContent = "Pripravený na výkop";
  document.getElementById("btn-play-match").textContent = "▶ Odohrať zápas";
}

// --- ŽIVÝ ZÁPAS ---
document.getElementById("btn-play-match").onclick = () => {
  if (matchInterval) return;
  const m = getCurrentUserMatch();
  if (!m) { startNewSeason(); return; }

  const home = getTeam(m.home);
  const away = getTeam(m.away);
  const userIsHome = home.id === world.userTeamId;

  let min = 0, hg = 0, ag = 0;
  const log = document.getElementById("match-log");
  log.innerHTML = `<div><strong>Výkop: ${home.name} vs ${away.name}</strong></div>`;
  document.getElementById("btn-play-match").disabled = true;

  const step = () => {
    min++;
    const hStr = getTeamStrength(home, userIsHome ? world.tactic : "balanced");
    const aStr = getTeamStrength(away, !userIsHome ? world.tactic : "balanced");

    const hChance = 0.015 + (hStr.att - aStr.def) * 0.0008 + 0.002;
    const aChance = 0.015 + (aStr.att - hStr.def) * 0.0008;

    if (Math.random() < hChance) {
      hg++;
      const scorer = pickGoalScorer(home);
      log.innerHTML += `<div class="${userIsHome ? "log-goal" : "log-away-goal"}">${min}' ⚽ GÓL! ${scorer} (${home.name})</div>`;
    } else if (Math.random() < aChance) {
      ag++;
      const scorer = pickGoalScorer(away);
      log.innerHTML += `<div class="${!userIsHome ? "log-goal" : "log-away-goal"}">${min}' ⚽ GÓL! ${scorer} (${away.name})</div>`;
    }

    document.getElementById("match-score").textContent = `${hg} : ${ag}`;
    document.getElementById("match-minute").textContent = `${min}. minúta`;
    log.scrollTop = log.scrollHeight;

    if (min >= 90) {
      clearInterval(matchInterval);
      matchInterval = null;
      finishRound(m, home, away, hg, ag);
    }
  };

  matchInterval = setInterval(step, matchSpeed === 1 ? 65 : 20);
};

function finishRound(userMatch, home, away, hg, ag) {
  applyMatchResult(home, away, hg, ag);

  // Príjem zo vstupeniek a odpočítanie platov
  const myTeam = getTeam(world.userTeamId);
  const ticketIncome = home.id === myTeam.id ? myTeam.stadiumLvl * 45000 : 0;
  const wages = myTeam.players.reduce((s, p) => s + p.wage, 0);
  myTeam.budget += ticketIncome - Math.round(wages * 0.5);

  // Odsimulujeme všetky ostatné zápasy vo všetkých 6 ligách
  world.leagues.forEach(league => {
    const roundMatches = league.schedule[world.round - 1];
    if (!roundMatches) return;
    roundMatches.forEach(m => {
      if (league.id === world.userLeagueId && m.home === userMatch.home && m.away === userMatch.away) return;
      simulateAIMatch(getTeam(m.home), getTeam(m.away));
    });
  });

  world.round++;
  document.getElementById("btn-play-match").disabled = false;
  saveGame();
  refreshAll();
}

function startNewSeason() {
  world.season++;
  world.round = 1;
  world.leagues.forEach(league => {
    league.teams.forEach(t => {
      t.played = t.w = t.d = t.l = t.gf = t.ga = t.pts = 0;
      t.players.forEach(p => {
        p.age++;
        p.goals = 0;
        p.stamina = 100;
        // Rast mladíkov podľa levelu tréningového centra
        if (p.age <= 24 && p.ovr < p.pot) p.ovr += Math.min(p.pot - p.ovr, randInt(1, 1 + t.trainingLvl));
        if (p.age >= 33) p.ovr = Math.max(50, p.ovr - randInt(1, 2));
      });
    });
    league.schedule = generateSchedule(league.teams.map(t => t.id));
  });
  saveGame();
  refreshAll();
}

// --- ZOSTAVA (VÝMENA HRÁČOV) ---
function renderSquad() {
  const team = getTeam(world.userTeamId);
  const list = document.getElementById("squad-list");
  list.innerHTML = team.players.map((p, idx) => `
    <div class="player-row ${idx >= 11 ? "bench" : ""} ${selectedPlayerIndex === idx ? "selected" : ""}" onclick="selectPlayer(${idx})">
      <div>
        <span class="pos-tag pos-${p.pos}">${p.pos}</span>
        <strong>${p.name}</strong> <span style="color:var(--muted);font-size:0.78rem">(${p.age} r.)</span>
      </div>
      <div>
        <span style="color:var(--gold);font-weight:700">${p.ovr}</span>
        <span style="color:var(--muted);font-size:0.78rem;margin-left:6px">⚡${p.stamina}%</span>
      </div>
    </div>
  `).join("");
}

function selectPlayer(idx) {
  if (selectedPlayerIndex === null) {
    selectedPlayerIndex = idx;
  } else {
    const team = getTeam(world.userTeamId);
    [team.players[selectedPlayerIndex], team.players[idx]] = [team.players[idx], team.players[selectedPlayerIndex]];
    selectedPlayerIndex = null;
    saveGame();
  }
  renderSquad();
}

// --- TABUĽKY ---
function renderTable() {
  const leagueId = document.getElementById("table-league-select").value || world.userLeagueId;
  const sorted = getSortedTable(getLeague(leagueId));
  document.getElementById("table-body").innerHTML = sorted.map((t, i) => `
    <tr class="${t.id === world.userTeamId ? "my-team-row" : ""}">
      <td>${i + 1}</td><td>${t.name}</td><td>${t.played}</td>
      <td>${t.w}</td><td>${t.d}</td><td>${t.l}</td>
      <td>${t.gf}:${t.ga}</td><td><strong>${t.pts}</strong></td>
    </tr>
  `).join("");
}

// --- PRESTUPY ---
function renderTransfers() {
  const posFilter = document.getElementById("transfer-pos-filter").value;
  const search = document.getElementById("transfer-search").value.toLowerCase();
  const list = [];

  world.leagues.forEach(l => {
    l.teams.forEach(t => {
      if (t.id === world.userTeamId) return;
      t.players.forEach(p => {
        if ((posFilter === "ALL" || p.pos === posFilter) && p.name.toLowerCase().includes(search)) {
          list.push({ player: p, team: t });
        }
      });
    });
  });

  list.sort((a, b) => b.player.ovr - a.player.ovr);
  const top50 = list.slice(0, 50);

  document.getElementById("transfer-list").innerHTML = top50.map(item => `
    <div class="player-row">
      <div>
        <span class="pos-tag pos-${item.player.pos}">${item.player.pos}</span>
        <strong>${item.player.name}</strong> (${item.player.age} r.)
        <div style="font-size:0.75rem;color:var(--muted)">${item.team.name} • OVR ${item.player.ovr} / POT ${item.player.pot}</div>
      </div>
      <button class="btn-buy" onclick="buyPlayer(${item.team.id}, ${item.player.id})">${formatMoney(item.player.value)}</button>
    </div>
  `).join("") || "<p style='color:var(--muted)'>Žiadni hráči nenájdení.</p>";
}

function buyPlayer(fromTeamId, playerId) {
  const myTeam = getTeam(world.userTeamId);
  const fromTeam = getTeam(fromTeamId);
  const pIdx = fromTeam.players.findIndex(p => p.id === playerId);
  if (pIdx === -1) return;

  const player = fromTeam.players[pIdx];
  if (myTeam.budget < player.value) { alert("Nemáš dostatok financií!"); return; }
  if (fromTeam.players.length <= 13) { alert("Klub nechce predať hráča, má úzky káder."); return; }

  myTeam.budget -= player.value;
  fromTeam.budget += player.value;
  fromTeam.players.splice(pIdx, 1);
  myTeam.players.push(player);

  saveGame();
  refreshAll();
  alert(`Kúpil si hráča ${player.name}!`);
}

// --- KLUB & INFRAŠTRUKTÚRA ---
function renderClubTab() {
  const t = getTeam(world.userTeamId);
  const stadCost = t.stadiumLvl * 500000;
  const trainCost = t.trainingLvl * 400000;

  document.getElementById("club-upgrades").innerHTML = `
    <div class="upgrade-item">
      <div><strong>Štadión (Lvl ${t.stadiumLvl})</strong><div class="sub-info">Príjem zo vstupeniek: ${formatMoney(t.stadiumLvl * 45000)} / domáci zápas</div></div>
      <button class="btn-buy" onclick="upgradeFacility('stadium', ${stadCost})">${formatMoney(stadCost)}</button>
    </div>
    <div class="upgrade-item">
      <div><strong>Tréningové centrum (Lvl ${t.trainingLvl})</strong><div class="sub-info">Rýchlejší rast mladých hráčov po sezóne</div></div>
      <button class="btn-buy" onclick="upgradeFacility('training', ${trainCost})">${formatMoney(trainCost)}</button>
    </div>
  `;
}

function upgradeFacility(type, cost) {
  const t = getTeam(world.userTeamId);
  if (t.budget < cost) { alert("Nedostatok financií!"); return; }
  t.budget -= cost;
  if (type === "stadium") t.stadiumLvl++;
  if (type === "training") t.trainingLvl++;
  saveGame();
  refreshAll();
}

// --- OVLÁDACIE PRVKY ---
document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach(t => t.classList.add("hidden"));
    btn.classList.add("active");
    document.getElementById("tab-" + btn.dataset.tab).classList.remove("hidden");
  };
});

document.querySelectorAll(".tactic-btn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".tactic-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    world.tactic = btn.dataset.tactic;
  };
});

document.getElementById("btn-speed").onclick = (e) => {
  matchSpeed = matchSpeed === 1 ? 3 : 1;
  e.target.textContent = `Rýchlosť: ${matchSpeed}x`;
};

document.getElementById("transfer-pos-filter").onchange = renderTransfers;
document.getElementById("transfer-search").oninput = renderTransfers;
document.getElementById("btn-save-now").onclick = () => { saveGame(); alert("Hra uložená!"); };
document.getElementById("btn-reset-game").onclick = () => {
  if (confirm("Naozaj chceš zmazať kariéru a začať odznova?")) {
    localStorage.removeItem(SAVE_KEY);
    location.reload();
  }
};

init();
