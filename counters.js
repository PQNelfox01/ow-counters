// Subroles en el mismo orden que el selector del juego: los dos primeros van arriba.
const SUBROLES = {
  Tank: {
    Initiator: [
      "DVa",
      "Doomfist",
      "Hazard",
      "Winston",
      "Wrecking Ball",
    ],
    Bruiser: [
      "Mauga",
      "Orisa",
      "Roadhog",
      "Zarya",
    ],
    Stalwart: [
      "DMon",
      "Domina",
      "Junker Queen",
      "Ramattra",
      "Reinhardt",
      "Sigma",
    ],
  },
  Damage: {
    Specialist: [
      "Bastion",
      "Emre",
      "Hudson",
      "Junkrat",
      "Mei",
      "Soldier76",
      "Symmetra",
      "Torbjörn",
    ],
    Recon: [
      "Echo",
      "Freja",
      "Pharah",
      "Sierra",
    ],
    Flanker: [
      "Anran",
      "Genji",
      "Reaper",
      "Shion",
      "Tracer",
      "Vendetta",
      "Venture",
    ],
    Sharpshooter: [
      "Ashe",
      "Cassidy",
      "Hanzo",
      "Sojourn",
      "Widowmaker",
    ],
  },
  Support: {
    Tactician: [
      "Ana",
      "Baptiste",
      "Jetpack Cat",
      "Lúcio",
      "Sombra",
      "Zenyatta",
    ],
    Medic: [
      "Kiriko",
      "Lifeweaver",
      "Mercy",
      "Moira",
    ],
    Survivor: [
      "Brigitte",
      "Doctrine",
      "Illari",
      "Juno",
      "Mizuki",
      "Wuyang",
    ],
  },
};

const HEROES = Object.fromEntries(
  Object.entries(SUBROLES).map(([rol, subroles]) => [
    rol,
    Object.values(subroles).flat().sort(),
  ]),
);

// Mantener Estructura de Counter-Pick
// [Tanks]
// [Damage]
// [Heal]
const COUNTERS = {
  // TANKS

  Reinhardt: ["Ramattra", "Mauga", "Orisa", 
                "Pharah", "Symmetra", "torbjörn", 
                "Sombra", "lucio", "wuyang"],

  "Junker Queen": ["Orisa", "Zarya", 
                  "Pharah", "Echo", "Ashe", 
                  "Kiriko"],

  Domina: ["Winston", "Ramattra", "Reinhardt",
          "Sojourn", "Symmetra", "Ashe", 
          "Lucio"],

  Winston: ["Roadhog", "Junker Queen", "Mauga", "Orisa", 
            "Torbjörn", "Bastion", "Reaper",
            "Brigitte"],

  Sigma: ["Zarya", "Winston", "DMon", 
          "Tracer", "Symmetra", "Genji", 
          "Brigitte", "Lucio", "Moira"],

  Doomfist: ["Orisa", "Roadhog", "Mauga", 
             "Echo", "Pharah", "Cassidy", 
             "Ana", "Brigitte", "Moira"],

  DMon: ["Ramattra","Rainhardt",
         "Mei", "Torbjörn", "Bastion",
         "Baptiste", "Lifeweaver", "Jetpack Cat"],

  Ramattra: ["Orisa", "DVa", "Zarya", 
              "Hudson", 
              "Zenyatta", "Ana", "Wuyang"],

  Roadhog: ["Orisa", "Mauga", "Domina", 
            "Ashe", "Reaper", "Hanzo",
            "Sombra", "Zenyatta", "Sombra"],

  "Wrecking Ball": ["Roadhog", "Orisa", "Mauga", 
                    "Cassidy", "Phara", "Echo", 
                    "Ana","Sombra", "Moira"],

  Zarya: ["Winston", "DMon", "Reinhardt", 
          "Bastion", "Widowmaker", "Ashe", 
          "Lifeweaver", "Doctrine"],

  Mauga: ["Sigma", "DVa",     
          "Sojourn", "Reaper", "Hanzo", 
          "Ana", "Sombra", "Zenyatta"],

  Orisa: ["Zarya","Sigma",
          "Bastion", "Mei", 
          "Sombra", "Zenyatta", "Lifeweaver"],

  DVa: ["Zarya", "Roadhog", "Junker Queen",
        "Mei", "Symmetra",
        "Brigitte", "Mizuki"],

  Hazard: ["Orisa", "Roadhog", "Mauga", 
            "Pharah", "Echo", "Torbjörn",
            "Ana", "Sombra", "Zenyatta"],

// DPS

  Torbjörn: ["Sigma", "Orisa", "Rammatra",
            "Echo", "Ashe", "Hanzo",
            "Wuyang", "Sombra"],

  Symmetra: ["Zarya", "Roadhog",
           "Pharah", "Cassidy", "Hanzo",
           "Wuyang", "Jetpack Cat", "Sombra"],

  Mei: ["Orisa",
      "Pharah", "Ashe", "Echo",
      "Mercy", "Sombra", "Juno"],

  Vendetta: ["Orisa", "Roadhog",
           "Pharah", "Cassidy", "Echo",
           "Jetpack Cat", "Mizuki"],

  Venture: ["",
          "Echo", "Pharah", "Cassidy",
          "Kiriko"],

  Junkrat: ["DVa", "Mauga", "Zarya",
          "Pharah", "Widowmaker", "Freja",
          "Mercy", "Juno", "Jetpack Cat"],

  Pharah: ["DVa", "Mauga", "Zarya",
         "Cassidy", "Widowmaker", "Soldier76",
         "Juno", "Illari", "Baptiste"],

  Reaper: ["",
         "Echo", "Pharah", "Cassidy",
         "Mercy", "Illari", "Jetpack Cat"],

  Genji: ["Winston", "Zarya",
         "Mei", "Symmetra", "Pharah",
         "Moira", "Brigitte", "Lucio"],

  Anran: ["Zarya", "Orisa", "Roadhog",
         "Mei", "Pharah", "Reaper",
         "Moira", "Kiriko", "Jetpack Cat"],

  Shion: ["Winston", "Roadhog", "Zarya",
         "Symmetra", "Torbjörn", "Cassidy",
         "Brigitte", "Moira"],

  Sierra: ["DVa", "Sigma", "Winston",
         "Ashe", "Cassidy",
         "Moira", "Kiriko"],

  Ashe: ["Winston", "DVa", "Wrecking Ball",
        "Genji", "Widowmaker", "Venture",
        "Sombra", "Lucio", "Kiriko"],

  Echo: ["Ashe", "Zarya",
        "Soldier76", "Emre", "Ashe",
        "Baptiste", "Moira", "Juno"],

  Hanzo: ["DVa", "Winston", "Wrecking Ball",
         "Eco", "Genji", "Vendetta",
         "Lucio", "Juno"],

  Tracer: ["",
         "Echo", "Pharah", "Cassidy",
         "Mercy", "Moira", "Brigitte"],

  Soldier76: ["DVa", "Sigma", "Winston",
         "Vendetta", "Genji", "Venture",
         "Lucio"],

  Freja: ["DVa", "Winston", "Zarya",
         "Cassidy", "Soldier76",
         "Illari", "Lucio"],

  Emre: ["DVa", "Sigma", "Winston",
        "Widowmaker",
        "Sombra"],
        
  Bastion: ["Doomfist", "Sigma",
         "Hanzo", "Reaper", "Tracer",
         "Wuyang", "Ana", "Baptiste"],

  Cassidy: ["Junker Queen", "Roadhog", "Sigma",
         "Freja", "Ashe", "Hanzo",
         "Wuyang"],

  Widowmaker: ["DVa", "Winston", "Doomfist",
              "Genji", "Tracer", "Venture",
              "Kiriko", "Lucio"],

  Sojourn: ["DVa", "Zarya",
         "Genji",
         ""],

// HEALERS
         
  Zenyatta: ["DVa", "Winston", "Doomfist",
            "Tracer", "Venture", "Vendetta",
            "Juno", "Lucio"],

  Brigitte: ["Ramattra", "Reinhardt", "Mauga",
            "Pharah", "Bastion", "Echo",
            "Wuyang", "Jetpack Cat"],

  Mizuki: ["",
          "Echo", "Pharah",
          "Jetpack Cat"],

  Lucio: ["Mauga",
          "Cassidy",
          "Moira"],

  Moira: ["Roadhog",
          "Symmetra", "Cassidy", "Torbjörn",
          ""],

  Juno: ["DVa", "Winston", "Mauga",
        "Ashe", "Cassidy", "Soldier76",
        "Moira"],

  Wuyang: ["Zarya", "Sigma",
          "Echo",
          ""],

  Illari: ["DVa", "Winston",
            "Hanzo", "Widowmaker", "Sojourn",
            ""],

  Sombra: ["DVa", "Winston",
            "Tracer", "Reaper", "Torbjörn",
            ""],
            
  Lifeweaver: ["Mauga", "Winston",
            "Pharah", "Genji", "Vendetta",
            "Doctrine"],
            
  "JetPack Cat": ["Mauga", "Domina", "DVa",
                "Ashe", "Bastion", "Cassidy",
                "Juno", "Doctrine", "Baptiste"],
                
  Mercy: ["DVa", "Mauga", "Domina",
            "Ashe", "Cassidy", "Soldier76",
            "Ana", "Baptiste", "Illari"],
            
  Kiriko: ["DVa",
          "Pharah",
          ""],
          
  Doctrine: ["DVa", "Winston", "Doomfist",
            "Tracer", "Genji", "Anran",
            "Sombra", "Lucio"],
            
  Baptiste: ["",
            "Hanzo", "Widowmaker",
            "Sombra"],
            
  Ana: ["DVa", "Winston", "Zarya",
            "Tracer", "Genji", "Freja",
            "Sombra", "Lucio", "Kiriko"],   
};