// Automatický rozpis zápasov (každý s každým doma aj vonku)
function generateSchedule(teamIds) {
  const ids = [...teamIds];
  const n = ids.length;
  const halfRounds = [];

  for (let r = 0; r < n - 1; r++) {
    const matches = [];
    for (let i = 0; i < n / 2; i++) {
      const home = ids[i];
      const away = ids[n - 1 - i];
      matches.push(r % 2 === 0 ? { home, away } : { home: away, away: home });
    }
    halfRounds.push(matches);
    // Rotácia tímov okrem prvého
    ids.splice(1, 0, ids.pop());
  }

  // Odvetná časť sezóny (vymeníme domácich a hostí)
  const secondHalf = halfRounds.map(round =>
    round.map(m => ({ home: m.away, away: m.home }))
  );

  return [...halfRounds, ...secondHalf];
}

// Výpočet sily základnej jedenástky
function getTeamStrength(team, tactic = "balanced") {
  const xi = team.players.slice(0, 11);
  let avg = xi.reduce((sum, p) => sum + p.ovr * (0.7 + (p.stamina / 100) * 0.3), 0) / 11;
  let att = avg;
  let def = avg;

  if (tactic === "attacking") { att += 4; def -= 3; }
  if (tactic === "defensive") { att -= 3; def += 4; }

  return { att, def, overall: Math.round(avg) };
}

// Výber strelca gólu (útočníci a záložníci majú najväčšiu šancu)
function pickGoalScorer(team) {
  const xi = team.players.slice(0, 11);
  const weighted = [];
  xi.forEach(p => {
    const w = p.pos === "ÚTO" ? 6 : p.pos === "ZÁL" ? 3 : p.pos === "OBR" ? 1 : 0;
    for (let i = 0; i < w; i++) weighted.push(p);
  });
  const scorer = weighted[randInt(0, weighted.length - 1)] || xi[10];
  scorer.goals += 1;
  return scorer.name;
}

// Zápis výsledku do tabuľky
function applyMatchResult(home, away, hg, ag) {
  home.played++; away.played++;
  home.gf += hg; home.ga += ag;
  away.gf += ag; away.ga += hg;

  if (hg > ag) { home.w++; home.pts += 3; away.l++; }
  else if (ag > hg) { away.w++; away.pts += 3; home.l++; }
  else { home.d++; away.d++; home.pts++; away.pts++; }

  // Únava základnej 11 a regenerácia lavičky
  [home, away].forEach(t => {
    t.players.forEach((p, idx) => {
      if (idx < 11) p.stamina = Math.max(40, p.stamina - randInt(8, 16));
      else p.stamina = Math.min(100, p.stamina + 25);
    });
  });
}

// Rýchla simulácia pre AI zápasy v ostatných ligách
function simulateAIMatch(home, away) {
  const hStr = getTeamStrength(home);
  const aStr = getTeamStrength(away);
  let hg = 0, ag = 0;

  for (let m = 1; m <= 90; m++) {
    const hChance = 0.015 + (hStr.att - aStr.def) * 0.0007 + 0.002;
    const aChance = 0.015 + (aStr.att - hStr.def) * 0.0007;
    if (Math.random() < hChance) { hg++; pickGoalScorer(home); }
    else if (Math.random() < aChance) { ag++; pickGoalScorer(away); }
  }
  applyMatchResult(home, away, hg, ag);
}

// Zoradenie ligovej tabuľky
function getSortedTable(league) {
  return [...league.teams].sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    const gdA = a.gf - a.ga, gdB = b.gf - b.ga;
    if (gdB !== gdA) return gdB - gdA;
    return b.gf - a.gf;
  });
}
