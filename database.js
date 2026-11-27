const NAME_POOLS = {
  SK: {
    first: ["Martin","Marek","Lukáš","Tomáš","Jakub","Dávid","Samuel","Filip","Adam","Matúš","Peter","Ján","Michal","Patrik","Dominik"],
    last: ["Novák","Kováč","Varga","Tóth","Horváth","Baláž","Szabó","Molnár","Bartoš","Králik","Hudák","Kučera","Šimko","Polák","Ružička"]
  },
  EN: {
    first: ["Harry","Jude","Bukayo","Phil","Declan","Marcus","Cole","Trent","Jack","Ollie","James","Mason","Luke","Kyle","Aaron"],
    last: ["Smith","Jones","Taylor","Brown","Williams","Wilson","Johnson","Davies","Walker","Wright","Green","Hall","Clarke","Lewis","King"]
  },
  ES: {
    first: ["Lamine","Pedri","Gavi","Álvaro","Dani","Nico","Rodri","Ferran","Pau","Mikel","Carlos","Isco","Iago","Borja","Sergio"],
    last: ["García","Rodríguez","González","Fernández","López","Martínez","Sánchez","Pérez","Gómez","Ruiz","Díaz","Torres","Ramos","Silva","Navarro"]
  },
  DE: {
    first: ["Jamal","Florian","Kai","Joshua","Leon","Leroy","Julian","Niclas","Nico","Robert","Thomas","Marco","Lukas","Timo","David"],
    last: ["Müller","Schmidt","Schneider","Fischer","Weber","Meyer","Wagner","Becker","Schulz","Hoffmann","Koch","Bauer","Richter","Klein","Wolf"]
  },
  IT: {
    first: ["Nicolò","Federico","Alessandro","Gianluigi","Matteo","Lorenzo","Sandro","Davide","Marco","Giacomo","Andrea","Simone","Luca","Riccardo","Pietro"],
    last: ["Rossi","Russo","Ferrari","Esposito","Bianchi","Romano","Colombo","Ricci","Marino","Greco","Bruno","Gallo","Conti","De Luca","Costa"]
  },
  FR: {
    first: ["Kylian","Antoine","Ousmane","Aurélien","Eduardo","William","Theo","Mike","Marcus","Randal","Bradley","Warren","Lucas","Jules","Olivier"],
    last: ["Martin","Bernard","Thomas","Petit","Robert","Richard","Durand","Dubois","Moreau","Laurent","Simon","Michel","Lefebvre","Leroy","Roux"]
  }
};

const LEAGUES_CONFIG = [
  {
    id: "sk1", name: "Niké Liga (SR)", country: "SK",
    teams: [
      { name: "Slovan Bratislava", rating: 75, budget: 4500000 },
      { name: "DAC Dunajská Streda", rating: 72, budget: 2800000 },
      { name: "Spartak Trnava", rating: 72, budget: 2500000 },
      { name: "MŠK Žilina", rating: 71, budget: 2200000 },
      { name: "FK Železiarne Podbrezová", rating: 68, budget: 1200000 },
      { name: "MFK Ružomberok", rating: 68, budget: 1100000 },
      { name: "AS Trenčín", rating: 67, budget: 1300000 },
      { name: "FC Košice", rating: 67, budget: 1500000 },
      { name: "Dukla Banská Bystrica", rating: 66, budget: 900000 },
      { name: "MFK Zemplín Michalovce", rating: 65, budget: 800000 },
      { name: "MFK Skalica", rating: 65, budget: 750000 },
      { name: "KFC Komárno", rating: 64, budget: 700000 }
    ]
  },
  {
    id: "en1", name: "Premier League (ENG)", country: "EN",
    teams: [
      { name: "Manchester City", rating: 88, budget: 150000000 },
      { name: "Arsenal", rating: 86, budget: 120000000 },
      { name: "Liverpool", rating: 86, budget: 110000000 },
      { name: "Chelsea", rating: 83, budget: 100000000 },
      { name: "Aston Villa", rating: 82, budget: 70000000 },
      { name: "Tottenham", rating: 82, budget: 80000000 },
      { name: "Manchester United", rating: 81, budget: 95000000 },
      { name: "Newcastle United", rating: 81, budget: 85000000 },
      { name: "Brighton", rating: 79, budget: 50000000 },
      { name: "West Ham", rating: 78, budget: 45000000 },
      { name: "Fulham", rating: 77, budget: 35000000 },
      { name: "Everton", rating: 76, budget: 30000000 }
    ]
  },
  {
    id: "es1", name: "La Liga (ESP)", country: "ES",
    teams: [
      { name: "Real Madrid", rating: 89, budget: 160000000 },
      { name: "FC Barcelona", rating: 87, budget: 90000000 },
      { name: "Atlético Madrid", rating: 84, budget: 80000000 },
      { name: "Athletic Bilbao", rating: 81, budget: 45000000 },
      { name: "Real Sociedad", rating: 80, budget: 40000000 },
      { name: "Villarreal", rating: 80, budget: 42000000 },
      { name: "Real Betis", rating: 79, budget: 35000000 },
      { name: "Girona", rating: 79, budget: 32000000 },
      { name: "Sevilla", rating: 78, budget: 30000000 },
      { name: "Valencia", rating: 77, budget: 22000000 },
      { name: "Celta Vigo", rating: 76, budget: 20000000 },
      { name: "Osasuna", rating: 76, budget: 18000000 }
    ]
  },
  {
    id: "de1", name: "Bundesliga (GER)", country: "DE",
    teams: [
      { name: "Bayern Mníchov", rating: 87, budget: 130000000 },
      { name: "Bayer Leverkusen", rating: 85, budget: 85000000 },
      { name: "Borussia Dortmund", rating: 83, budget: 75000000 },
      { name: "RB Lipsko", rating: 83, budget: 70000000 },
      { name: "VfB Stuttgart", rating: 80, budget: 45000000 },
      { name: "Eintracht Frankfurt", rating: 80, budget: 45000000 },
      { name: "SC Freiburg", rating: 78, budget: 30000000 },
      { name: "VfL Wolfsburg", rating: 78, budget: 35000000 },
      { name: "Borussia M'gladbach", rating: 77, budget: 28000000 },
      { name: "Werder Brémy", rating: 76, budget: 22000000 },
      { name: "TSG Hoffenheim", rating: 76, budget: 24000000 },
      { name: "FC Augsburg", rating: 75, budget: 18000000 }
    ]
  },
  {
    id: "it1", name: "Serie A (ITA)", country: "IT",
    teams: [
      { name: "Inter Miláno", rating: 86, budget: 90000000 },
      { name: "AC Miláno", rating: 83, budget: 75000000 },
      { name: "Juventus", rating: 83, budget: 85000000 },
      { name: "Atalanta", rating: 82, budget: 60000000 },
      { name: "SSC Neapol", rating: 82, budget: 70000000 },
      { name: "AS Rím", rating: 80, budget: 50000000 },
      { name: "Lazio Rím", rating: 80, budget: 42000000 },
      { name: "Fiorentina", rating: 79, budget: 38000000 },
      { name: "Bologna", rating: 78, budget: 32000000 },
      { name: "Torino", rating: 77, budget: 25000000 },
      { name: "Udinese", rating: 75, budget: 20000000 },
      { name: "Genoa", rating: 75, budget: 18000000 }
    ]
  },
  {
    id: "fr1", name: "Ligue 1 (FRA)", country: "FR",
    teams: [
      { name: "Paris SG", rating: 87, budget: 160000000 },
      { name: "AS Monaco", rating: 81, budget: 60000000 },
      { name: "Olympique Marseille", rating: 81, budget: 55000000 },
      { name: "LOSC Lille", rating: 80, budget: 45000000 },
      { name: "Olympique Lyon", rating: 79, budget: 42000000 },
      { name: "OGC Nice", rating: 78, budget: 38000000 },
      { name: "RC Lens", rating: 78, budget: 32000000 },
      { name: "Stade Rennes", rating: 77, budget: 35000000 },
      { name: "Stade Brestois", rating: 76, budget: 20000000 },
      { name: "RC Strasbourg", rating: 75, budget: 25000000 },
      { name: "Toulouse FC", rating: 75, budget: 18000000 },
      { name: "FC Nantes", rating: 74, budget: 16000000 }
    ]
  }
];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generatePlayer(id, country, pos, baseRating) {
  const pool = NAME_POOLS[country] || NAME_POOLS.EN;
  const name = pool.first[randInt(0, pool.first.length - 1)] + " " + pool.last[randInt(0, pool.last.length - 1)];
  const age = randInt(17, 34);
  const ovr = Math.max(50, Math.min(95, baseRating + randInt(-5, 5)));
  const pot = age < 24 ? Math.min(96, ovr + randInt(2, 12)) : ovr;
  const value = Math.round(Math.pow(Math.max(1, ovr - 45), 2.9) * (age < 24 ? 1.3 : age > 30 ? 0.6 : 1) * 150);
  const wage = Math.max(1500, Math.round(value * 0.004));

  return { id, name, pos, age, ovr, pot, stamina: 100, value, wage, goals: 0 };
}

function generateWorld() {
  let playerIdCounter = 1;
  let teamIdCounter = 1;
  const world = {
    season: 1,
    round: 1,
    userTeamId: null,
    userLeagueId: null,
    tactic: "balanced",
    leagues: []
  };

  // Zloženie 18-členného kádra (11 základ + 7 lavička)
  const squadTemplate = ["BR","OBR","OBR","OBR","OBR","ZÁL","ZÁL","ZÁL","ÚTO","ÚTO","ÚTO","BR","OBR","OBR","ZÁL","ZÁL","ÚTO","ÚTO"];

  LEAGUES_CONFIG.forEach(lCfg => {
    const league = { id: lCfg.id, name: lCfg.name, country: lCfg.country, teams: [], schedule: [] };

    lCfg.teams.forEach(tCfg => {
      const players = squadTemplate.map((pos, idx) => {
        const ratingOffset = idx < 11 ? 0 : -4; // Lavička je o niečo slabšia
        return generatePlayer(playerIdCounter++, lCfg.country, pos, tCfg.rating + ratingOffset);
      });

      league.teams.push({
        id: teamIdCounter++,
        leagueId: lCfg.id,
        name: tCfg.name,
        budget: tCfg.budget,
        stadiumLvl: 1,
        trainingLvl: 1,
        played: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0,
        players
      });
    });

    league.schedule = generateSchedule(league.teams.map(t => t.id));
    world.leagues.push(league);
  });

  return world;
}
