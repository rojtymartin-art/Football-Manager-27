const I18N = {
  sk: { nav_match: "Zápas", nav_squad: "Zostava", nav_comp: "Súťaže", nav_trans: "Prestupy", nav_inbox: "Pošta", nav_club: "Klub", poss: "Držanie", shots: "Strely", match_log: "Priebeh a udalosti zápasu" },
  en: { nav_match: "Match", nav_squad: "Squad", nav_comp: "Tables", nav_trans: "Transfers", nav_inbox: "Inbox", nav_club: "Club", poss: "Possession", shots: "Shots", match_log: "Match Commentary & Events" }
};

const TRAITS_POOL = ["⚡ Žolík", "🫁 Železné pľúca", "👑 Líder", "🎯 Snajper", "🩹 Sklenený"];

const NAME_POOLS = {
  SK: { first: ["Martin","Marek","Lukáš","Tomáš","Jakub","Dávid","Samuel","Filip","Adam","Matúš","Peter","Ján","Michal","Patrik","Dominik"], last: ["Novák","Kováč","Varga","Tóth","Horváth","Baláž","Szabó","Molnár","Bartoš","Králik","Hudák","Kučera","Šimko","Polák","Ružička"] },
  CZ: { first: ["Jan","Petr","Pavel","Tomáš","Lukáš","Jakub","Ondřej","Matěj","Adam","Václav","Filip","Martin","Michal","David"], last: ["Novotný","Svoboda","Dvořák","Černý","Procházka","Kučera","Veselý","Horák","Němec","Marek","Pospíšil","Pokorný","Král"] },
  EN: { first: ["Harry","Jude","Bukayo","Phil","Declan","Marcus","Cole","Trent","Jack","Ollie","James","Mason","Luke","Kyle"], last: ["Smith","Jones","Taylor","Brown","Williams","Wilson","Johnson","Davies","Walker","Wright","Green","Hall","Clarke"] },
  ES: { first: ["Lamine","Pedri","Gavi","Álvaro","Dani","Nico","Rodri","Ferran","Pau","Mikel","Carlos","Isco","Iago","Sergio"], last: ["García","Rodríguez","González","Fernández","López","Martínez","Sánchez","Pérez","Gómez","Ruiz","Díaz","Torres","Ramos"] },
  DE: { first: ["Jamal","Florian","Kai","Joshua","Leon","Leroy","Julian","Niclas","Nico","Robert","Thomas","Marco","Lukas","Timo"], last: ["Müller","Schmidt","Schneider","Fischer","Weber","Meyer","Wagner","Becker","Schulz","Hoffmann","Koch","Bauer","Richter"] },
  IT: { first: ["Nicolò","Federico","Alessandro","Gianluigi","Matteo","Lorenzo","Sandro","Davide","Marco","Giacomo","Andrea","Simone"], last: ["Rossi","Russo","Ferrari","Esposito","Bianchi","Romano","Colombo","Ricci","Marino","Greco","Bruno","Gallo","Conti"] },
  FR: { first: ["Kylian","Antoine","Ousmane","Aurélien","Eduardo","William","Theo","Mike","Marcus","Randal","Bradley","Warren"], last: ["Martin","Bernard","Thomas","Petit","Robert","Richard","Durand","Dubois","Moreau","Laurent","Simon","Michel"] },
  NL: { first: ["Virgil","Frenkie","Cody","Tijjani","Xavi","Micky","Denzel","Jurriën","Ryan","Brian","Jorrel","Kenneth"], last: ["de Jong","van Dijk","Bakker","Janssen","Visser","Smit","Meijer","de Boer","Mulder","de Groot","Bos","Vos"] },
  PT: { first: ["Bruno","Bernardo","Rafael","Rúben","Diogo","João","Vitinha","Pedro","Nuno","Gonçalo","António","Francisco"], last: ["Silva","Santos","Ferreira","Pereira","Oliveira","Costa","Rodrigues","Martins","Jesus","Sousa","Fernandes","Gonçalves"] },
  SA: { first: ["Salem","Firas","Saud","Mohammed","Abdullah","Nasser","Ali","Sultan","Hassan","Abdulelah","Ayman","Khalid"], last: ["Al-Dawsari","Al-Buraikan","Abdulhamid","Kanno","Al-Tambakti","Al-Ghannam","Al-Shehri","Al-Malki","Al-Faraj"] },
  US: { first: ["Christian","Weston","Gio","Tyler","Folarin","Tim","Antonee","Sergiño","Yunus","Ricardo","Brenden","Johnny"], last: ["Pulisic","McKennie","Reyna","Adams","Balogun","Weah","Robinson","Dest","Musah","Pepi","Aaronson","Cardoso"] }
};

const LEGENDS_POOL = [
  ["Pelé","ÚTO",24,96,97,140],["Diego Maradona","ZÁL",25,96,97,135],["Zinedine Zidane","ZÁL",27,94,95,115],["Ronaldinho","ÚTO",24,94,96,120],
  ["Ronaldo Nazário (R9)","ÚTO",23,95,97,130],["Johan Cruyff","ÚTO",26,94,95,115],["Thierry Henry","ÚTO",26,93,94,105],["Paolo Maldini","OBR",27,94,95,95],
  ["Roberto Carlos","OBR",26,91,92,80],["David Beckham","ZÁL",26,90,91,75],["Kaká","ZÁL",25,92,93,95],["Lev Yashin","BR",27,94,95,85],
  ["Marek Hamšík","ZÁL",26,88,90,45],["Martin Škrtel","OBR",27,85,86,28],["Pavel Nedvěd","ZÁL",27,91,92,70],["Petr Čech","BR",26,91,92,65]
];

const WEATHERS = [
  { id: "sun", label: "☀️ Slnečno", drain: 0, errorChance: 0 }, { id: "rain", label: "🌧️ Dážď", drain: 2, errorChance: 0.004 },
  { id: "snow", label: "❄️ Sneh", drain: 5, errorChance: 0.005 }, { id: "wind", label: "💨 Veterno", drain: 1, errorChance: 0.002 }
];

const STAFF_LIST = [
  { key: "assistant", name: "Asistent trénera", desc: "+2 k sile útoku a obrany v zápase", cost: 1500000 },
  { key: "scout", name: "Hlavný skaut", desc: "-10 % z cien pri prestupoch", cost: 1800000 },
  { key: "fitness", name: "Kondičný tréner", desc: "+8 % regenerácia výdrže po kole", cost: 1200000 }
];

const DERBIES = [
  ["ŠK Slovan Bratislava", "FC Spartak Trnava"], ["ŠK Slovan Bratislava", "FC DAC 1904 Dunajská Streda"],
  ["FK Poprad", "FK Spišská Nová Ves"], ["FK Poprad", "1. MFK Kežmarok"], ["AC Sparta Praha", "SK Slavia Praha"],
  ["Real Madrid", "FC Barcelona"], ["Real Madrid", "Atlético Madrid"], ["Manchester City", "Manchester United"],
  ["Liverpool", "Manchester United"], ["Arsenal", "Tottenham Hotspur"], ["Bayern Mníchov", "Borussia Dortmund"],
  ["Borussia Dortmund", "FC Schalke 04"], ["Inter Miláno", "AC Miláno"], ["Juventus", "Inter Miláno"],
  ["AS Rím", "Lazio Rím"], ["Paris Saint-Germain", "Olympique Marseille"], ["Ajax Amsterdam", "Feyenoord"],
  ["Sporting CP", "SL Benfica"], ["Al-Hilal", "Al-Nassr"]
];

const SPONSORS = [
  { id: "safe", name: "EuroBank Safe", desc: "Istých +450 tis. € po každom kole", perRound: 450000, perGoal: 0, titleBonus: 1500000 },
  { id: "goals", name: "TurboBet Attack", desc: "+150 tis. € za kolo + 300 tis. € za gól", perRound: 150000, perGoal: 300000, titleBonus: 2500000 },
  { id: "champ", name: "Apex Global Elite", desc: "+120 tis. € za kolo + 15 M € za titul", perRound: 120000, perGoal: 60000, titleBonus: 15000000 }
];

const ACHIEVEMENTS_LIST = [
  { id: "first_win", name: "Prvé víťazstvo", desc: "Vyhraj svoj prvý ligový zápas" },
  { id: "big_win", name: "Demolácia", desc: "Vyhraj rozdielom aspoň 4 gólov" },
  { id: "first_buy", name: "Nová posila", desc: "Kúp hráča na prestupovom trhu" },
  { id: "icon_buy", name: "Kráľ Legiend", desc: "Kúp futbalovú legendu (ICON)" },
  { id: "galactico", name: "Galáctico", desc: "Kúp hráča za viac ako 50 M €" },
  { id: "youth_star", name: "Zlatá akadémia", desc: "Povýš mladíka z akadémie" },
  { id: "pen_king", name: "Kráľ penált", desc: "Vyhraj penaltový rozstrel" },
  { id: "deal_master", name: "Majster zliav", desc: "Vyhraj minihru Deal Table" },
  { id: "league_champ", name: "Majster ligy", desc: "Skonči na 1. mieste v lige" },
  { id: "ucl_champ", name: "Kráľ Európy", desc: "Vyhraj Ligu majstrov" },
  { id: "uel_champ", name: "Víťaz EL", desc: "Vyhraj Európsku ligu" },
  { id: "cup_champ", name: "Pohárový šampión", desc: "Vyhraj Domáci pohár" }
];

const NATIONAL_TEAMS = [
  { name: "🇸🇰 Slovensko", rating: 78 }, { name: "🇨🇿 Česko", rating: 79 }, { name: "🇪🇸 Španielsko", rating: 89 }, { name: "🇫🇷 Francúzsko", rating: 89 },
  { name: "🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglicko", rating: 88 }, { name: "🇦🇷 Argentína", rating: 89 }, { name: "🇧🇷 Brazília", rating: 87 }, { name: "🇩🇪 Nemecko", rating: 87 },
  { name: "🇵🇹 Portugalsko", rating: 87 }, { name: "🇮🇹 Taliansko", rating: 85 }, { name: "🇳🇱 Holandsko", rating: 85 }, { name: "🇭🇷 Chorvátsko", rating: 82 },
  { name: "🇧🇪 Belgicko", rating: 83 }, { name: "🇺🇾 Uruguaj", rating: 84 }, { name: "🇨🇴 Kolumbia", rating: 82 }, { name: "🇯🇵 Japonsko", rating: 81 }
];

const REAL_PLAYERS = {
  "ŠK Slovan Bratislava": [["Dominik Takáč","BR",27,75,78,2.0],["Guram Kashia","OBR",39,72,72,0.4],["Kenan Bajrić","OBR",31,74,74,1.2],["César Blackman","OBR",28,74,75,1.6],["Marko Tolić","ZÁL",30,76,76,2.6],["Danylo Ignatenko","ZÁL",29,75,76,1.8],["Tigran Barseghyan","ÚTO",33,77,77,2.2],["David Strelec","ÚTO",25,78,83,6.0],["Nino Marcelli","ÚTO",21,75,84,4.5],["Róbert Mak","ÚTO",35,73,73,0.6]],
  "FC DAC 1904 Dunajská Streda": [["Aleksandar Popović","BR",27,73,76,1.2],["Taras Kacharaba","OBR",31,72,72,0.9],["Mahmudu Bajo","ZÁL",22,73,81,1.8],["Ammar Ramadan","ÚTO",25,73,78,1.5],["Matej Trusa","ÚTO",25,74,79,1.9],["Damir Redzic","ÚTO",23,72,79,1.3]],
  "FC Spartak Trnava": [["Žiga Frelih","BR",28,72,74,0.8],["Marek Ujlaky","OBR",23,71,78,0.8],["Adrian Zeljković","ZÁL",24,74,81,1.8],["Philip Azango","ÚTO",29,72,73,0.8],["Michal Ďuriš","ÚTO",38,71,71,0.3]],
  "MŠK Žilina": [["Ľubomír Belko","BR",24,75,82,2.2],["Mário Sauer","ZÁL",22,75,84,3.2],["Samuel Gidi","ZÁL",22,73,81,1.9],["Adrián Kaprálik","ÚTO",24,75,82,3.4],["Dávid Ďuriš","ÚTO",27,74,76,1.6]],
  "AC Sparta Praha": [["Peter Vindahl","BR",28,77,79,4.5],["Martin Vitík","OBR",23,79,86,15],["Kaan Kairinen","ZÁL",27,78,81,7.5],["Lukáš Haraslín","ÚTO",30,80,80,8.5],["Veljko Birmančević","ÚTO",28,80,81,9.0],["Albion Rrahmani","ÚTO",26,77,82,6.5]],
  "SK Slavia Praha": [["Jindřich Staněk","BR",30,79,80,5.5],["El Hadji Malick Diouf","OBR",21,78,87,16],["Oscar Dorley","ZÁL",28,79,80,8.5],["Lukáš Provod","ZÁL",29,80,81,8.0],["Tomáš Chorý","ÚTO",31,78,78,4.5]],
  "FC Viktoria Plzeň": [["Martin Jedlička","BR",28,76,78,3.5],["Pavel Šulc","ZÁL",25,80,85,11],["Prince Adu","ÚTO",23,75,83,4.5]],
  "Manchester City": [["Ederson","BR",33,87,87,30],["Joško Gvardiol","OBR",24,86,91,80],["Rúben Dias","OBR",29,88,89,75],["Rodri","ZÁL",30,91,91,120],["Phil Foden","ZÁL",26,89,92,140],["Bernardo Silva","ZÁL",32,87,87,55],["Erling Haaland","ÚTO",26,92,94,195],["Savinho","ÚTO",22,83,90,60]],
  "Arsenal": [["David Raya","BR",31,85,86,40],["William Saliba","OBR",25,88,92,90],["Gabriel Magalhães","OBR",28,87,88,75],["Declan Rice","ZÁL",27,88,90,120],["Martin Ødegaard","ZÁL",27,89,91,110],["Bukayo Saka","ÚTO",25,89,93,145],["Kai Havertz","ÚTO",27,85,87,75]],
  "Liverpool": [["Alisson","BR",34,88,88,28],["Virgil van Dijk","OBR",35,88,88,25],["Alexis Mac Allister","ZÁL",27,87,89,85],["Ryan Gravenberch","ZÁL",24,85,90,65],["Dominik Szoboszlai","ZÁL",26,84,88,75],["Mohamed Salah","ÚTO",34,88,88,45],["Luis Díaz","ÚTO",29,85,86,75]],
  "Chelsea": [["Levi Colwill","OBR",23,83,89,55],["Moisés Caicedo","ZÁL",25,86,90,85],["Enzo Fernández","ZÁL",25,84,88,75],["Cole Palmer","ZÁL",24,88,93,125],["Nicolas Jackson","ÚTO",25,83,88,58],["Estêvão","ÚTO",19,81,93,55]],
  "Manchester United": [["André Onana","BR",30,83,84,32],["Lisandro Martínez","OBR",28,84,86,50],["Leny Yoro","OBR",21,81,90,55],["Bruno Fernandes","ZÁL",32,87,87,58],["Kobbie Mainoo","ZÁL",21,82,90,60],["Alejandro Garnacho","ÚTO",22,82,89,55]],
  "Real Madrid": [["Thibaut Courtois","BR",34,89,89,25],["Antonio Rüdiger","OBR",33,87,87,25],["Trent Alexander-Arnold","OBR",28,87,88,75],["Federico Valverde","ZÁL",28,89,90,130],["Jude Bellingham","ZÁL",23,91,95,180],["Vinícius Júnior","ÚTO",26,91,94,190],["Kylian Mbappé","ÚTO",27,92,94,185],["Rodrygo","ÚTO",25,87,90,110]],
  "FC Barcelona": [["Pau Cubarsí","OBR",19,84,93,75],["Ronald Araújo","OBR",27,86,89,70],["Pedri","ZÁL",24,88,93,115],["Gavi","ZÁL",22,85,92,90],["Dani Olmo","ZÁL",28,86,87,65],["Lamine Yamal","ÚTO",19,89,96,195],["Raphinha","ÚTO",29,87,87,80],["Robert Lewandowski","ÚTO",38,85,85,12]],
  "Atlético Madrid": [["Jan Oblak","BR",33,87,87,25],["Julián Álvarez","ÚTO",26,87,91,95],["Antoine Griezmann","ÚTO",35,85,85,20]],
  "Bayern Mníchov": [["Alphonso Davies","OBR",26,85,88,55],["Joshua Kimmich","ZÁL",31,87,87,50],["Jamal Musiala","ZÁL",23,90,95,150],["Michael Olise","ÚTO",24,86,91,80],["Harry Kane","ÚTO",33,90,90,85]],
  "Bayer Leverkusen": [["Jeremie Frimpong","OBR",25,85,88,55],["Granit Xhaka","ZÁL",34,85,85,18],["Florian Wirtz","ZÁL",23,90,95,155],["Victor Boniface","ÚTO",25,84,88,50]],
  "Borussia Dortmund": [["Gregor Kobel","BR",28,87,89,45],["Nico Schlotterbeck","OBR",26,85,88,48],["Serhou Guirassy","ÚTO",30,85,85,45]],
  "FC Schalke 04": [["Taylan Bulut","OBR",20,74,84,5.5],["Kenan Karaman","ÚTO",32,76,76,2.8],["Moussa Sylla","ÚTO",27,77,80,6.5]],
  "Inter Miláno": [["Alessandro Bastoni","OBR",27,88,91,80],["Federico Dimarco","OBR",29,86,87,60],["Nicolò Barella","ZÁL",29,88,89,85],["Lautaro Martínez","ÚTO",29,89,90,105],["Marcus Thuram","ÚTO",29,86,87,70]],
  "AC Miláno": [["Mike Maignan","BR",31,87,87,38],["Theo Hernández","OBR",29,86,87,55],["Tijjani Reijnders","ZÁL",28,85,87,55],["Rafael Leão","ÚTO",27,87,89,80]],
  "Juventus": [["Bremer","OBR",29,86,87,60],["Kenan Yıldız","ÚTO",21,83,92,62],["Dušan Vlahović","ÚTO",26,85,88,65]],
  "SSC Neapol": [["Stanislav Lobotka","ZÁL",32,84,84,28],["Scott McTominay","ZÁL",29,83,84,40],["Romelu Lukaku","ÚTO",33,83,83,25]],
  "Paris Saint-Germain": [["Gianluigi Donnarumma","BR",27,89,91,50],["Achraf Hakimi","OBR",28,87,88,65],["Vitinha","ZÁL",26,87,90,75],["João Neves","ZÁL",22,85,92,75],["Ousmane Dembélé","ÚTO",29,87,87,65],["Khvicha Kvaratskhelia","ÚTO",25,87,90,85]],
  "Feyenoord": [["Dávid Hancko","OBR",28,83,85,35],["Santiago Giménez","ÚTO",25,81,86,38]],
  "Sporting CP": [["Viktor Gyökeres","ÚTO",28,87,89,80],["Geovany Quenda","ÚTO",19,79,91,38]],
  "Al-Nassr": [["Cristiano Ronaldo","ÚTO",41,85,85,12],["Sadio Mané","ÚTO",34,82,82,12]],
  "Al-Hilal": [["João Cancelo","OBR",32,84,84,18],["Aleksandar Mitrović","ÚTO",32,84,84,25]],
  "Al-Ittihad": [["N'Golo Kanté","ZÁL",35,84,84,10],["Karim Benzema","ÚTO",38,85,85,10]],
  "Inter Miami": [["Lionel Messi","ÚTO",39,88,88,20],["Luis Suárez","ÚTO",39,80,80,4]]
};

const LEAGUES_CONFIG = [
  { id: "sk1", name: "Niké liga (Slovensko • 12)", country: "SK", uclSlots: 1, relegatesTo: "sk2", cupName: "Slovnaft Cup", teams: [
    { name: "ŠK Slovan Bratislava", rating: 74, budget: 5500000, color: "#0ea5e9" },{ name: "FC DAC 1904 Dunajská Streda", rating: 72, budget: 3500000, color: "#eab308" },
    { name: "MŠK Žilina", rating: 71, budget: 2800000, color: "#16a34a" },{ name: "FC Spartak Trnava", rating: 71, budget: 2600000, color: "#dc2626" },
    { name: "FK Železiarne Podbrezová", rating: 67, budget: 1300000, color: "#991b1b" },{ name: "FC Košice", rating: 67, budget: 1700000, color: "#facc15" },
    { name: "MFK Ružomberok", rating: 66, budget: 1100000, color: "#f97316" },{ name: "AS Trenčín", rating: 66, budget: 1200000, color: "#ef4444" },
    { name: "MFK Zemplín Michalovce", rating: 65, budget: 900000, color: "#2563eb" },{ name: "MFK Dukla Banská Bystrica", rating: 65, budget: 950000, color: "#b91c1c" },
    { name: "KFC Komárno", rating: 64, budget: 800000, color: "#7c3aed" },{ name: "MFK Skalica", rating: 64, budget: 750000, color: "#15803d" }
  ]},
  { id: "sk2", name: "MONACObet 2. liga (Slovensko • 14)", country: "SK", uclSlots: 0, promotesTo: "sk1", relegatesTo: "sk3", cupName: "Slovnaft Cup", teams: [
    { name: "FC Tatran Prešov", rating: 64, budget: 700000, color: "#15803d" },{ name: "FC ViOn Zlaté Moravce", rating: 63, budget: 600000, color: "#dc2626" },
    { name: "MFK Tatran Liptovský Mikuláš", rating: 63, budget: 550000, color: "#b91c1c" },{ name: "FC Petržalka", rating: 62, budget: 500000, color: "#111827" },
    { name: "FK Pohronie", rating: 61, budget: 450000, color: "#2563eb" },{ name: "MŠK Považská Bystrica", rating: 61, budget: 420000, color: "#ef4444" },
    { name: "MŠK Púchov", rating: 61, budget: 400000, color: "#991b1b" },{ name: "FK Humenné", rating: 60, budget: 380000, color: "#eab308" },
    { name: "FC ŠTK 1914 Šamorín", rating: 60, budget: 400000, color: "#1d4ed8" },{ name: "MFK Stará Ľubovňa", rating: 59, budget: 320000, color: "#dc2626" },
    { name: "MFK Zvolen", rating: 59, budget: 320000, color: "#2563eb" },{ name: "OFK Malženice", rating: 59, budget: 300000, color: "#16a34a" },
    { name: "ŠK Slovan Bratislava B", rating: 60, budget: 500000, color: "#38bdf8" },{ name: "MŠK Žilina B", rating: 60, budget: 500000, color: "#22c55e" }
  ]},
  { id: "sk3", name: "3. liga Východ (Slovensko • 16)", country: "SK", uclSlots: 0, promotesTo: "sk2", cupName: "Slovnaft Cup", teams: [
    { name: "FK Poprad", rating: 59, budget: 350000, color: "#0284c7" },{ name: "FK Spišská Nová Ves", rating: 59, budget: 340000, color: "#dc2626" },
    { name: "MŠK Tesla Stropkov", rating: 58, budget: 280000, color: "#1d4ed8" },{ name: "MFK Snina", rating: 58, budget: 270000, color: "#eab308" },
    { name: "ŠK Odeva Lipany", rating: 58, budget: 260000, color: "#ef4444" },{ name: "MFK Vranov nad Topľou", rating: 57, budget: 250000, color: "#16a34a" },
    { name: "Partizán Bardejov", rating: 57, budget: 240000, color: "#2563eb" },{ name: "MŠK Rimavská Sobota", rating: 57, budget: 240000, color: "#1e40af" },
    { name: "MŠK Novohrad Lučenec", rating: 56, budget: 220000, color: "#b91c1c" },{ name: "FTC Fiľakovo", rating: 56, budget: 220000, color: "#38bdf8" },
    { name: "TJ Baník Kalinovo", rating: 56, budget: 200000, color: "#15803d" },{ name: "MŠK Spišské Podhradie", rating: 55, budget: 190000, color: "#f97316" },
    { name: "MFK Slovan Sabinov", rating: 55, budget: 180000, color: "#dc2626" },{ name: "MFK Slovan Giraltovce", rating: 55, budget: 180000, color: "#2563eb" },
    { name: "OFK Raslavice", rating: 54, budget: 160000, color: "#facc15" },{ name: "1. MFK Kežmarok", rating: 54, budget: 170000, color: "#0ea5e9" }
  ]},
  { id: "cz1", name: "Chance Liga (Česko • 16)", country: "CZ", uclSlots: 1, cupName: "MOL Cup", teams: [
    { name: "AC Sparta Praha", rating: 78, budget: 22000000, color: "#991b1b" },{ name: "SK Slavia Praha", rating: 79, budget: 26000000, color: "#dc2626" },
    { name: "FC Viktoria Plzeň", rating: 76, budget: 14000000, color: "#1d4ed8" },{ name: "FC Baník Ostrava", rating: 74, budget: 9000000, color: "#2563eb" },
    { name: "SK Sigma Olomouc", rating: 71, budget: 4500000, color: "#0284c7" },{ name: "FK Mladá Boleslav", rating: 71, budget: 5000000, color: "#3b82f6" },
    { name: "FC Slovan Liberec", rating: 71, budget: 5500000, color: "#0ea5e9" },{ name: "FC Hradec Králové", rating: 70, budget: 3800000, color: "#111827" },
    { name: "FK Jablonec", rating: 70, budget: 4000000, color: "#16a34a" },{ name: "Bohemians Praha 1905", rating: 69, budget: 3200000, color: "#15803d" },
    { name: "1. FC Slovácko", rating: 69, budget: 3000000, color: "#1e40af" },{ name: "FK Teplice", rating: 68, budget: 2800000, color: "#facc15" },
    { name: "MFK Karviná", rating: 68, budget: 2500000, color: "#22c55e" },{ name: "FK Pardubice", rating: 67, budget: 2400000, color: "#ef4444" },
    { name: "FK Dukla Praha", rating: 67, budget: 2200000, color: "#eab308" },{ name: "FC Zlín", rating: 67, budget: 2200000, color: "#f59e0b" }
  ]},
  { id: "en1", name: "Premier League (Anglicko • 20)", country: "EN", uclSlots: 3, cupName: "FA Cup", teams: [
    { name: "Manchester City", rating: 87, budget: 180000000, color: "#38bdf8" },{ name: "Arsenal", rating: 86, budget: 145000000, color: "#ef4444" },
    { name: "Liverpool", rating: 86, budget: 135000000, color: "#dc2626" },{ name: "Chelsea", rating: 84, budget: 130000000, color: "#2563eb" },
    { name: "Aston Villa", rating: 82, budget: 85000000, color: "#881337" },{ name: "Newcastle United", rating: 82, budget: 105000000, color: "#111827" },
    { name: "Tottenham Hotspur", rating: 82, budget: 95000000, color: "#e2e8f0" },{ name: "Manchester United", rating: 81, budget: 115000000, color: "#b91c1c" },
    { name: "Brighton & Hove Albion", rating: 79, budget: 60000000, color: "#0284c7" },{ name: "Nottingham Forest", rating: 79, budget: 55000000, color: "#dc2626" },
    { name: "AFC Bournemouth", rating: 78, budget: 50000000, color: "#991b1b" },{ name: "Fulham", rating: 78, budget: 48000000, color: "#f8fafc" },
    { name: "Brentford", rating: 77, budget: 45000000, color: "#ef4444" },{ name: "Crystal Palace", rating: 77, budget: 45000000, color: "#1d4ed8" },
    { name: "Everton", rating: 76, budget: 40000000, color: "#1e40af" },{ name: "Leeds United", rating: 76, budget: 42000000, color: "#facc15" },
    { name: "Sunderland", rating: 75, budget: 35000000, color: "#dc2626" },{ name: "Ipswich Town", rating: 74, budget: 32000000, color: "#2563eb" },
    { name: "Coventry City", rating: 73, budget: 26000000, color: "#38bdf8" },{ name: "Hull City", rating: 73, budget: 25000000, color: "#f59e0b" }
  ]},
  { id: "es1", name: "La Liga (Španielsko • 20)", country: "ES", uclSlots: 3, cupName: "Copa del Rey", teams: [
    { name: "Real Madrid", rating: 88, budget: 190000000, color: "#f8fafc" },{ name: "FC Barcelona", rating: 87, budget: 115000000, color: "#1d4ed8" },
    { name: "Atlético Madrid", rating: 84, budget: 95000000, color: "#dc2626" },{ name: "Athletic Club", rating: 81, budget: 50000000, color: "#b91c1c" },
    { name: "Villarreal", rating: 80, budget: 48000000, color: "#facc15" },{ name: "Real Sociedad", rating: 80, budget: 45000000, color: "#0284c7" },
    { name: "Real Betis", rating: 79, budget: 38000000, color: "#16a34a" },{ name: "Sevilla", rating: 78, budget: 32000000, color: "#ef4444" },
    { name: "Celta Vigo", rating: 77, budget: 26000000, color: "#38bdf8" },{ name: "Valencia", rating: 77, budget: 25000000, color: "#f97316" },
    { name: "Osasuna", rating: 76, budget: 22000000, color: "#991b1b" },{ name: "Rayo Vallecano", rating: 76, budget: 20000000, color: "#f8fafc" },
    { name: "Getafe", rating: 75, budget: 19000000, color: "#2563eb" },{ name: "Espanyol", rating: 75, budget: 20000000, color: "#3b82f6" },
    { name: "Deportivo Alavés", rating: 75, budget: 18000000, color: "#1d4ed8" },{ name: "Levante", rating: 74, budget: 16000000, color: "#7c3aed" },
    { name: "Elche", rating: 74, budget: 15000000, color: "#22c55e" },{ name: "Deportivo La Coruña", rating: 74, budget: 16000000, color: "#0ea5e9" },
    { name: "Málaga CF", rating: 73, budget: 15000000, color: "#38bdf8" },{ name: "Racing Santander", rating: 73, budget: 14000000, color: "#15803d" }
  ]},
  { id: "de1", name: "Bundesliga (Nemecko • 18)", country: "DE", uclSlots: 2, cupName: "DFB-Pokal", teams: [
    { name: "Bayern Mníchov", rating: 87, budget: 150000000, color: "#dc2626" },{ name: "Bayer Leverkusen", rating: 85, budget: 95000000, color: "#111827" },
    { name: "Borussia Dortmund", rating: 83, budget: 85000000, color: "#facc15" },{ name: "RB Lipsko", rating: 83, budget: 80000000, color: "#f8fafc" },
    { name: "VfB Stuttgart", rating: 80, budget: 48000000, color: "#ef4444" },{ name: "Eintracht Frankfurt", rating: 80, budget: 50000000, color: "#1f2937" },
    { name: "SC Freiburg", rating: 78, budget: 34000000, color: "#b91c1c" },{ name: "Borussia Mönchengladbach", rating: 77, budget: 30000000, color: "#16a34a" },
    { name: "Werder Brémy", rating: 77, budget: 26000000, color: "#15803d" },{ name: "1. FSV Mainz 05", rating: 77, budget: 25000000, color: "#dc2626" },
    { name: "TSG Hoffenheim", rating: 76, budget: 28000000, color: "#2563eb" },{ name: "1. FC Union Berlín", rating: 76, budget: 24000000, color: "#991b1b" },
    { name: "FC Augsburg", rating: 75, budget: 20000000, color: "#ef4444" },{ name: "1. FC Kolín", rating: 75, budget: 22000000, color: "#f8fafc" },
    { name: "Hamburger SV", rating: 75, budget: 24000000, color: "#0284c7" },{ name: "FC Schalke 04", rating: 74, budget: 22000000, color: "#1d4ed8" },
    { name: "SC Paderborn 07", rating: 72, budget: 12000000, color: "#1e40af" },{ name: "SV Elversberg", rating: 71, budget: 10000000, color: "#38bdf8" }
  ]},
  { id: "it1", name: "Serie A (Taliansko • 20)", country: "IT", uclSlots: 2, cupName: "Coppa Italia", teams: [
    { name: "Inter Miláno", rating: 86, budget: 100000000, color: "#1d4ed8" },{ name: "AC Miláno", rating: 84, budget: 85000000, color: "#dc2626" },
    { name: "Juventus", rating: 84, budget: 95000000, color: "#111827" },{ name: "SSC Neapol", rating: 83, budget: 80000000, color: "#0ea5e9" },
    { name: "Atalanta", rating: 83, budget: 65000000, color: "#2563eb" },{ name: "AS Rím", rating: 81, budget: 55000000, color: "#991b1b" },
    { name: "Lazio Rím", rating: 80, budget: 46000000, color: "#38bdf8" },{ name: "Fiorentina", rating: 79, budget: 42000000, color: "#7c3aed" },
    { name: "Bologna", rating: 79, budget: 38000000, color: "#b91c1c" },{ name: "FC Turín", rating: 77, budget: 28000000, color: "#7f1d1d" },
    { name: "Udinese", rating: 76, budget: 24000000, color: "#334155" },{ name: "Calcio Como", rating: 76, budget: 35000000, color: "#0284c7" },
    { name: "FC Janov", rating: 75, budget: 22000000, color: "#dc2626" },{ name: "Parma", rating: 75, budget: 22000000, color: "#facc15" },
    { name: "US Sassuolo", rating: 75, budget: 20000000, color: "#16a34a" },{ name: "Cagliari", rating: 74, budget: 18000000, color: "#991b1b" },
    { name: "US Lecce", rating: 74, budget: 17000000, color: "#eab308" },{ name: "AC Monza", rating: 74, budget: 18000000, color: "#ef4444" },
    { name: "Venezia", rating: 73, budget: 15000000, color: "#f97316" },{ name: "Frosinone", rating: 72, budget: 14000000, color: "#facc15" }
  ]},
  { id: "fr1", name: "Ligue 1 (Francúzsko • 18)", country: "FR", uclSlots: 2, cupName: "Coupe de France", teams: [
    { name: "Paris Saint-Germain", rating: 87, budget: 185000000, color: "#1e3a8a" },{ name: "AS Monaco", rating: 81, budget: 68000000, color: "#dc2626" },
    { name: "Olympique Marseille", rating: 81, budget: 65000000, color: "#38bdf8" },{ name: "LOSC Lille", rating: 80, budget: 50000000, color: "#b91c1c" },
    { name: "Olympique Lyon", rating: 79, budget: 48000000, color: "#f8fafc" },{ name: "OGC Nice", rating: 78, budget: 42000000, color: "#991b1b" },
    { name: "RC Lens", rating: 78, budget: 35000000, color: "#eab308" },{ name: "Stade Rennais", rating: 77, budget: 38000000, color: "#dc2626" },
    { name: "RC Štrasburg", rating: 76, budget: 32000000, color: "#2563eb" },{ name: "Stade Brest", rating: 76, budget: 24000000, color: "#ef4444" },
    { name: "Toulouse FC", rating: 75, budget: 20000000, color: "#7c3aed" },{ name: "Paríž FC", rating: 75, budget: 35000000, color: "#1d4ed8" },
    { name: "AJ Auxerre", rating: 74, budget: 16000000, color: "#0ea5e9" },{ name: "FC Lorient", rating: 74, budget: 16000000, color: "#f97316" },
    { name: "Angers SCO", rating: 73, budget: 14000000, color: "#111827" },{ name: "AC Le Havre", rating: 73, budget: 14000000, color: "#38bdf8" },
    { name: "Troyes AC", rating: 72, budget: 13000000, color: "#2563eb" },{ name: "Le Mans FC", rating: 71, budget: 11000000, color: "#dc2626" }
  ]},
  { id: "nl1", name: "Eredivisie (Holandsko • 18)", country: "NL", uclSlots: 1, cupName: "KNVB Beker", teams: [
    { name: "PSV Eindhoven", rating: 81, budget: 52000000, color: "#dc2626" },{ name: "Feyenoord", rating: 80, budget: 44000000, color: "#b91c1c" },
    { name: "Ajax Amsterdam", rating: 80, budget: 55000000, color: "#f8fafc" },{ name: "AZ Alkmaar", rating: 77, budget: 25000000, color: "#ef4444" },
    { name: "FC Twente", rating: 76, budget: 20000000, color: "#dc2626" },{ name: "FC Utrecht", rating: 75, budget: 16000000, color: "#ef4444" },
    { name: "NEC Nijmegen", rating: 73, budget: 11000000, color: "#16a34a" },{ name: "Go Ahead Eagles", rating: 73, budget: 10000000, color: "#eab308" },
    { name: "SC Heerenveen", rating: 72, budget: 9500000, color: "#2563eb" },{ name: "Sparta Rotterdam", rating: 72, budget: 9000000, color: "#dc2626" },
    { name: "FC Groningen", rating: 72, budget: 9500000, color: "#15803d" },{ name: "PEC Zwolle", rating: 71, budget: 8000000, color: "#1d4ed8" },
    { name: "Fortuna Sittard", rating: 71, budget: 7500000, color: "#facc15" },{ name: "NAC Breda", rating: 70, budget: 7000000, color: "#eab308" },
    { name: "Heracles Almelo", rating: 70, budget: 6500000, color: "#111827" },{ name: "Willem II", rating: 70, budget: 6500000, color: "#2563eb" },
    { name: "RKC Waalwijk", rating: 69, budget: 5500000, color: "#facc15" },{ name: "Almere City", rating: 69, budget: 5500000, color: "#dc2626" }
  ]},
  { id: "pt1", name: "Liga Portugal (Portugalsko • 18)", country: "PT", uclSlots: 1, cupName: "Taça de Portugal", teams: [
    { name: "Sporting CP", rating: 83, budget: 65000000, color: "#16a34a" },{ name: "SL Benfica", rating: 82, budget: 70000000, color: "#dc2626" },
    { name: "FC Porto", rating: 82, budget: 60000000, color: "#1d4ed8" },{ name: "SC Braga", rating: 78, budget: 28000000, color: "#b91c1c" },
    { name: "Vitória SC", rating: 76, budget: 16000000, color: "#f8fafc" },{ name: "FC Famalicão", rating: 73, budget: 11000000, color: "#2563eb" },
    { name: "Moreirense FC", rating: 73, budget: 9000000, color: "#15803d" },{ name: "Santa Clara", rating: 73, budget: 9000000, color: "#dc2626" },
    { name: "Rio Ave FC", rating: 72, budget: 8500000, color: "#22c55e" },{ name: "Casa Pia AC", rating: 72, budget: 8000000, color: "#111827" },
    { name: "Gil Vicente", rating: 72, budget: 8000000, color: "#ef4444" },{ name: "Estoril Praia", rating: 71, budget: 7500000, color: "#facc15" },
    { name: "FC Arouca", rating: 71, budget: 7000000, color: "#eab308" },{ name: "Boavista FC", rating: 71, budget: 7000000, color: "#111827" },
    { name: "Estrela Amadora", rating: 70, budget: 6000000, color: "#dc2626" },{ name: "CD Nacional", rating: 70, budget: 6000000, color: "#334155" },
    { name: "SC Farense", rating: 69, budget: 5500000, color: "#1f2937" },{ name: "AVS Futebol SAD", rating: 69, budget: 5500000, color: "#b91c1c" }
  ]},
  { id: "sa1", name: "Saudi Pro League (Saudská Arábia • 18)", country: "SA", uclSlots: 0, cupName: "King's Cup", teams: [
    { name: "Al-Hilal", rating: 83, budget: 220000000, color: "#2563eb" },{ name: "Al-Nassr", rating: 82, budget: 210000000, color: "#facc15" },
    { name: "Al-Ittihad", rating: 82, budget: 190000000, color: "#eab308" },{ name: "Al-Ahli", rating: 81, budget: 170000000, color: "#16a34a" },
    { name: "Al-Qadsiah", rating: 78, budget: 110000000, color: "#dc2626" },{ name: "Al-Shabab", rating: 77, budget: 75000000, color: "#111827" },
    { name: "Al-Ettifaq", rating: 76, budget: 65000000, color: "#15803d" },{ name: "Al-Taawoun", rating: 75, budget: 40000000, color: "#facc15" },
    { name: "Al-Fateh", rating: 73, budget: 28000000, color: "#2563eb" },{ name: "Al-Fayha", rating: 73, budget: 25000000, color: "#f97316" },
    { name: "Damac FC", rating: 73, budget: 25000000, color: "#b91c1c" },{ name: "Al-Khaleej", rating: 72, budget: 22000000, color: "#16a34a" },
    { name: "Al-Riyadh", rating: 72, budget: 22000000, color: "#dc2626" },{ name: "Al-Raed", rating: 72, budget: 20000000, color: "#ef4444" },
    { name: "Al-Wehda", rating: 71, budget: 18000000, color: "#991b1b" },{ name: "Al-Okhdood", rating: 71, budget: 18000000, color: "#0284c7" },
    { name: "Al-Kholood", rating: 70, budget: 16000000, color: "#b91c1c" },{ name: "Al-Orobah", rating: 70, budget: 16000000, color: "#eab308" }
  ]},
  { id: "us1", name: "MLS (USA & Kanada • 16)", country: "US", uclSlots: 0, cupName: "US Open Cup", teams: [
    { name: "Inter Miami", rating: 80, budget: 85000000, color: "#f472b6" },{ name: "LAFC", rating: 79, budget: 65000000, color: "#111827" },
    { name: "LA Galaxy", rating: 79, budget: 60000000, color: "#f8fafc" },{ name: "Columbus Crew", rating: 78, budget: 48000000, color: "#facc15" },
    { name: "FC Cincinnati", rating: 77, budget: 42000000, color: "#f97316" },{ name: "Seattle Sounders", rating: 76, budget: 40000000, color: "#22c55e" },
    { name: "New York Red Bulls", rating: 76, budget: 38000000, color: "#dc2626" },{ name: "New York City FC", rating: 76, budget: 45000000, color: "#38bdf8" },
    { name: "Atlanta United", rating: 75, budget: 42000000, color: "#991b1b" },{ name: "Orlando City", rating: 75, budget: 35000000, color: "#7c3aed" },
    { name: "Houston Dynamo", rating: 74, budget: 30000000, color: "#f97316" },{ name: "Real Salt Lake", rating: 74, budget: 30000000, color: "#b91c1c" },
    { name: "Philadelphia Union", rating: 74, budget: 28000000, color: "#1e3a8a" },{ name: "Toronto FC", rating: 74, budget: 38000000, color: "#dc2626" },
    { name: "Vancouver Whitecaps", rating: 73, budget: 26000000, color: "#0ea5e9" },{ name: "San Diego FC", rating: 73, budget: 35000000, color: "#0284c7" }
  ]}
];

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function calculateRealValue(ovr, age, pot) {
  let base = ovr >= 90 ? 130000000 + (ovr - 90) * 28000000 : ovr >= 85 ? 55000000 + (ovr - 85) * 15000000 : ovr >= 80 ? 20000000 + (ovr - 80) * 7000000 : ovr >= 75 ? 4500000 + (ovr - 75) * 3000000 : ovr >= 70 ? 1000000 + (ovr - 70) * 700000 : 100000 + Math.max(0, ovr - 54) * 55000;
  let ageMult = age <= 21 ? 1.35 + Math.max(0, pot - ovr) * 0.03 : age <= 25 ? 1.15 : age >= 35 ? 0.22 : age >= 32 ? 0.45 : age >= 30 ? 0.72 : 1.0;
  return Math.max(50000, Math.round((base * ageMult) / 50000) * 50000);
}

function createPlayerObj(id, name, pos, age, ovr, pot, customValM = null, isIcon = false) {
  const value = customValM ? Math.round(customValM * 1000000) : calculateRealValue(ovr, age, pot);
  const releaseClause = Math.round((value * 1.45) / 50000) * 50000;
  const wage = Math.max(800, Math.round(value * 0.0022));
  const att = Math.min(99, Math.max(30, ovr + (pos === "ÚTO" ? 5 : pos === "ZÁL" ? 1 : pos === "OBR" ? -12 : -25) + randInt(-3, 3)));
  const pas = Math.min(99, Math.max(35, ovr + (pos === "ZÁL" ? 5 : pos === "ÚTO" ? -2 : pos === "OBR" ? -3 : -10) + randInt(-3, 3)));
  const def = Math.min(99, Math.max(25, ovr + (pos === "OBR" ? 6 : pos === "BR" ? 4 : pos === "ZÁL" ? -3 : -22) + randInt(-3, 3)));
  const spd = Math.min(99, Math.max(40, ovr + (age < 25 ? 4 : age > 32 ? -8 : 0) + randInt(-5, 5)));
  const traits = [];
  if (Math.random() < 0.35 || isIcon) traits.push(TRAITS_POOL[randInt(0, TRAITS_POOL.length - 1)]);
  return { id, name, pos, age, ovr, pot, att, pas, def, spd, traits, releaseClause, number: randInt(1, 99), isIcon, stamina: 100, morale: randInt(72, 88), contract: randInt(1, 5), injured: 0, suspended: 0, isLoan: false, loanFromTeamId: null, value, wage, goals: 0, assists: 0, apps: 0, careerGoals: randInt(0, age > 25 ? 45 : 8), careerApps: randInt(10, age > 25 ? 180 : 30), ratingSum: 0, avgRating: 7.0 };
}

function generateRandomPlayer(id, country, pos, baseRating, isYouth = false) {
  const pool = NAME_POOLS[country] || NAME_POOLS.EN;
  const name = pool.first[randInt(0, pool.first.length - 1)] + " " + pool.last[randInt(0, pool.last.length - 1)];
  const age = isYouth ? randInt(16, 18) : randInt(18, 33);
  const ovr = isYouth ? Math.max(50, Math.min(76, baseRating - randInt(7, 14))) : Math.max(50, Math.min(91, baseRating + randInt(-4, 3)));
  const pot = isYouth ? Math.min(96, ovr + randInt(10, 22)) : (age < 24 ? Math.min(94, ovr + randInt(2, 10)) : ovr);
  return createPlayerObj(id, name, pos, age, ovr, pot);
}

function generateWorld(managerName = "Martin") {
  let playerId = 1, teamId = 1;
  const world = {
    season: 2026, round: 1, userTeamId: null, userLeagueId: null, lang: "sk",
    manager: { name: managerName, rep: 50, level: 1, xp: 0, matches: 0, wins: 0, draws: 0, losses: 0, trophies: 0 },
    records: { biggestWin: "-", winStreak: 0, currentStreak: 0, topSigning: "-" },
    staff: { assistant: false, scout: false, fitness: false },
    stadiumName: "Mestský štadión", namingRightsSold: false, lastRestRound: -5, lastBoardReq: -10,
    manMarking: false, transferBan: false,
    achievements: [], shortlist: [], transferNews: [], financeLog: [],
    tactic: "balanced", playStyle: "balanced", formation: "4-3-3", teamTraining: "balanced",
    ticketPrice: "normal", captainId: null, penTakerId: null, theme: "dark",
    windowsEnabled: true, boardConfidence: 75, trainedThisRound: false, sponsorId: "safe",
    bankLoan: { remaining: 0, perRound: 0 }, soundOn: true, nextPlayerId: 80000,
    leagues: [], freeAgents: [], legends: [], inbox: [], hallOfFame: [],
    ucl: { stage: "Osemfinále (16)", matches: [], champion: null },
    uel: { stage: "Osemfinále EL (16)", matches: [], champion: null },
    cup: { name: "Domáci pohár", stage: "Štvrťfinále (8)", matches: [], champion: null },
    wc: { stage: "Osemfinále MS (16)", matches: [], champion: null }
  };

  const targetCounts = { BR: 2, OBR: 7, ZÁL: 6, ÚTO: 5 };
  LEAGUES_CONFIG.forEach(lCfg => {
    const league = { id: lCfg.id, name: lCfg.name, country: lCfg.country, uclSlots: lCfg.uclSlots || 0, cupName: lCfg.cupName || "Domáci pohár", relegatesTo: lCfg.relegatesTo || null, promotesTo: lCfg.promotesTo || null, teams: [], schedule: [] };
    lCfg.teams.forEach(tCfg => {
      const players = [];
      (REAL_PLAYERS[tCfg.name] || []).forEach(rp => players.push(createPlayerObj(playerId++, rp[0], rp[1], rp[2], rp[3], rp[4], rp[5])));
      ["BR","OBR","ZÁL","ÚTO"].forEach(pos => {
        const need = Math.max(0, targetCounts[pos] - players.filter(p => p.pos === pos).length);
        for (let i = 0; i < need; i++) players.push(generateRandomPlayer(playerId++, lCfg.country, pos, tCfg.rating + (i >= need - 1 ? -3 : 0)));
      });
      sortBestLineup(players, "4-3-3");
      players.forEach((p, idx) => p.number = idx + 1);
      league.teams.push({
        id: teamId++, leagueId: lCfg.id, name: tCfg.name, color: tCfg.color || "#38bdf8",
        budget: tCfg.budget, stadiumLvl: Math.max(1, Math.round((tCfg.rating - 54) / 5)),
        trainingLvl: Math.max(1, Math.round((tCfg.rating - 56) / 6)), academyLvl: 1, medicalLvl: 1,
        youthSquad: [], form: [], played: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, players
      });
    });
    league.schedule = generateSchedule(league.teams.map(t => t.id));
    world.leagues.push(league);
  });

  LEGENDS_POOL.forEach(lg => world.legends.push(createPlayerObj(playerId++, lg[0], lg[1], lg[2], lg[3], lg[4], lg[5], true)));
  const countries = ["SK","CZ","EN","ES","DE","IT","FR","NL","PT","SA","US"], positions = ["BR","OBR","ZÁL","ÚTO"];
  for (let i = 0; i < 70; i++) { const p = generateRandomPlayer(playerId++, countries[i % countries.length], positions[i % 4], randInt(60, 82)); p.value = 0; world.freeAgents.push(p); }
  world.nextPlayerId = playerId + 100;
  initUCL(world); initUEL(world); initWorldCup(world);
  return world;
}
