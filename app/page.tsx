"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Country { id: string; name: string; flag: string; tagline: string; image: string; }
interface City    { id: string; name: string; country: string; countryFlag: string; tagline: string; image: string; }
interface DayPlan { day: string; activities: string[]; }
interface RemixBtn { label: string; variants: string[][]; } // 3 variants × 3 day-lines

type TabType = "cities" | "countries";

// ─── Palette ──────────────────────────────────────────────────────────────────

const C = {
  bg:      "#ece6d0",
  card:    "#f5f0e6",
  border:  "#d8d2c0",
  espresso:"#2a1f18",
  muted:   "#8a7e70",
  cream:   "#f7f2e8",
  tabBar:  "#d4cebb",
};

const src = (id: string) => `https://images.unsplash.com/${id}?w=800`;

// ─── Destinations ─────────────────────────────────────────────────────────────

const COUNTRIES: Country[] = [
  { id: "france",         name: "France",         flag: "🇫🇷", tagline: "Art, wine, and golden light",                 image: src("photo-1499856871958-5b9627545d1a") },
  { id: "greece",         name: "Greece",          flag: "🇬🇷", tagline: "Ancient gods and island dreams",              image: src("photo-1533105079780-92b9be482077") },
  { id: "italy",          name: "Italy",           flag: "🇮🇹", tagline: "La dolce vita in every piazza",               image: src("photo-1515542622106-78bda8ba0e5b") },
  { id: "japan",          name: "Japan",           flag: "🇯🇵", tagline: "Where tradition dances with neon",            image: src("photo-1540959733332-eab4deabeeaf") },
  { id: "netherlands",    name: "Netherlands",     flag: "🇳🇱", tagline: "Tulips, windmills, and canal dreams",         image: src("photo-1534351590666-13e3e96b5017") },
  { id: "spain",          name: "Spain",           flag: "🇪🇸", tagline: "Flamenco, siestas, and sun-drenched plazas", image: src("photo-1539037116277-4db20889f2d4") },
  { id: "turkey",         name: "Turkey",          flag: "🇹🇷", tagline: "Where Europe kisses Asia",                   image: src("photo-1524231757912-21f4fe3a7200") },
  { id: "uae",            name: "UAE",             flag: "🇦🇪", tagline: "Desert dunes and record-breaking towers",     image: src("photo-1512453979798-5ea266f8880c") },
  { id: "united-kingdom", name: "United Kingdom",  flag: "🇬🇧", tagline: "Castles, teatime, and rolling moors",        image: src("photo-1513635269975-59663e0ac1ad") },
  { id: "usa",            name: "USA",             flag: "🇺🇸", tagline: "From coast to coast, endless adventure",     image: src("photo-1485871981521-5b1fd3805eee") },
];

const CITIES: City[] = [
  { id: "amsterdam", name: "Amsterdam", country: "Netherlands",    countryFlag: "🇳🇱", tagline: "Canals, bikes, and Rembrandt",           image: src("photo-1534351590666-13e3e96b5017") },
  { id: "athens",    name: "Athens",    country: "Greece",         countryFlag: "🇬🇷", tagline: "Birthplace of democracy and myths",       image: src("photo-1533105079780-92b9be482077") },
  { id: "barcelona", name: "Barcelona", country: "Spain",          countryFlag: "🇪🇸", tagline: "Gaudí, tapas, and Mediterranean sun",     image: src("photo-1539037116277-4db20889f2d4") },
  { id: "istanbul",  name: "Istanbul",  country: "Turkey",         countryFlag: "🇹🇷", tagline: "Where continents and centuries collide",   image: src("photo-1524231757912-21f4fe3a7200") },
  { id: "kyoto",     name: "Kyoto",     country: "Japan",          countryFlag: "🇯🇵", tagline: "A thousand temples and geisha lanes",      image: src("photo-1545569341-9eb8b30979d9") },
  { id: "london",    name: "London",    country: "United Kingdom", countryFlag: "🇬🇧", tagline: "Tea, double-deckers, and the Thames",      image: src("photo-1513635269975-59663e0ac1ad") },
  { id: "new-york",  name: "New York",  country: "USA",            countryFlag: "🇺🇸", tagline: "The city that never sleeps",              image: src("photo-1485871981521-5b1fd3805eee") },
  { id: "paris",     name: "Paris",     country: "France",         countryFlag: "🇫🇷", tagline: "The city of lights and love",              image: src("photo-1499856871958-5b9627545d1a") },
  { id: "rome",      name: "Rome",      country: "Italy",          countryFlag: "🇮🇹", tagline: "The eternal city of empires",              image: src("photo-1515542622106-78bda8ba0e5b") },
  { id: "tokyo",     name: "Tokyo",     country: "Japan",          countryFlag: "🇯🇵", tagline: "Neon, ramen, and cherry blossoms",         image: src("photo-1540959733332-eab4deabeeaf") },
];

// ─── Hardcoded itineraries (full 3-day compact view) ─────────────────────────

const CONTENT: Record<string, DayPlan[]> = {
  amsterdam: [
    { day: "Day 1 — Canals & Masterworks",     activities: ["9:00 AM — Rijksmuseum: Night Watch before the tour buses arrive", "1:00 PM — Canal-boat tour through the Golden Bend and the Jordaan", "7:00 PM — Dinner in the Jordaan; jenever at Proeflokaal de Ooievaar"] },
    { day: "Day 2 — History & Hidden Corners", activities: ["9:00 AM — Anne Frank House: book tickets the night before", "12:00 PM — Winkel 43 on Noordermarkt: the famous apple pie", "5:00 PM — Electric canal boat rental — no licence needed"] },
    { day: "Day 3 — Markets & Slow Afternoons",activities: ["8:00 AM — Albert Cuyp Market: aged Gouda, stroopwafels, herring", "12:00 PM — FOAM Photography Museum in the canal belt", "7:00 PM — Bouchon du Centre bistro; book well in advance"] },
  ],
  athens: [
    { day: "Day 1 — Ancient Wonders",          activities: ["8:00 AM — Acropolis at opening: the best light, the fewest crowds", "11:00 AM — Acropolis Museum: rooftop café with a direct Parthenon view", "7:00 PM — Rooftop dinner at Strofi — the Parthenon floats gold above you"] },
    { day: "Day 2 — Neighbourhoods & Sea",     activities: ["9:00 AM — National Archaeological Museum: the Antikythera Mechanism", "1:00 PM — Monastiraki flea market; souvlaki at Thanasis since 1964", "5:00 PM — Cape Sounion: Temple of Poseidon above the Aegean at sunset"] },
    { day: "Day 3 — Local Athens",             activities: ["8:00 AM — Athens Central Market: a century unchanged", "11:00 AM — Anafiotika: the hidden Cycladic village in the Plaka slopes", "7:00 PM — Psyrri street-food crawl: ouzo, octopus, rebetiko music"] },
  ],
  barcelona: [
    { day: "Day 1 — Gaudí's City",             activities: ["9:00 AM — La Sagrada Família: climb the tower, the nave is a stone forest", "1:00 PM — La Boqueria: jamón ibérico and counter lunch at Bar Pinotxo", "9:00 PM — Magic Fountain of Montjuïc light show (Thu–Sun, free)"] },
    { day: "Day 2 — Beaches & Barrios",        activities: ["8:00 AM — Park Güell: the mosaic terrace before the crowds at 10am", "12:00 PM — El Born: Santa Maria del Mar then vermouth at El Xampanyet", "6:00 PM — Barceloneta beach, a mojito at golden hour"] },
    { day: "Day 3 — Football & Flamenco",      activities: ["10:00 AM — Camp Nou stadium tour: the scale stops everyone cold", "2:00 PM — Gràcia neighbourhood: Plaça del Sol, La Pedrera at dusk", "9:00 PM — Flamenco at Tablao Cordobes, open since 1970"] },
  ],
  istanbul: [
    { day: "Day 1 — Two Empires",              activities: ["9:00 AM — Hagia Sophia: arrive at opening, the mosaics are extraordinary", "11:00 AM — Grand Bazaar: 4,000 shops, 60 streets", "5:00 PM — Bosphorus sunset cruise from Eminönü"] },
    { day: "Day 2 — Palaces & Spice",          activities: ["9:00 AM — Topkapi Palace: harem and treasury of Suleiman the Magnificent", "1:00 PM — Spice Bazaar: saffron, Turkish delight, baklava at Hafız Mustafa", "7:00 PM — Fish sandwich on Galata Bridge as the Bosphorus glitters"] },
    { day: "Day 3 — Modern Beyoğlu",           activities: ["10:00 AM — Dolmabahçe Palace: 285 rooms, 14 tons of gold-leaf ceilings", "2:00 PM — İstiklal Avenue and Pera Museum for Orientalist masterworks", "8:00 PM — Meyhane dinner in Galata: raki ice-cold, meze, live fasıl"] },
  ],
  kyoto: [
    { day: "Day 1 — Ten Thousand Torii",       activities: ["7:00 AM — Fushimi Inari: the mountain path of gates, done before 9am", "2:00 PM — Gion at dusk: Hanamikoji-dori, maiko slipping into teahouses", "7:00 PM — Kaiseki dinner at Kikunoi Honten: twelve courses, each a season"] },
    { day: "Day 2 — Gardens & Bamboo",         activities: ["8:00 AM — Arashiyama Bamboo Grove: misty, green, otherworldly at dawn", "10:00 AM — Tenryu-ji garden: UNESCO, a reflection pond framed by pines", "3:00 PM — Philosopher's Path: canal-side stone path of cherries"] },
    { day: "Day 3 — Gold & Ceremony",          activities: ["9:00 AM — Nishiki Market: Kyoto's narrow kitchen", "11:00 AM — Kinkaku-ji: three-storey temple sheathed in gold on a mirror pond", "4:00 PM — Tea ceremony at En in Higashiyama: matcha and one sweet"] },
  ],
  london: [
    { day: "Day 1 — Markets & Modernity",      activities: ["9:00 AM — Borough Market: Scotch egg, Cheddar, a flat white", "11:00 AM — Tate Modern and a walk to St. Paul's Cathedral", "7:00 PM — Brick Lane curry mile: Tayyabs in Whitechapel"] },
    { day: "Day 2 — History & Theatre",        activities: ["10:00 AM — British Museum: Rosetta Stone, Elgin Marbles, Sutton Hoo", "2:00 PM — Covent Garden: street performers, Victorian market arches", "7:30 PM — West End show: day seats at the Savoy for under £25"] },
    { day: "Day 3 — Green London",             activities: ["8:00 AM — Columbia Road Flower Market (Sundays): one street of joy", "11:00 AM — Hampstead Heath: Parliament Hill panorama", "7:00 PM — Rules in Covent Garden, London's oldest restaurant, est. 1798"] },
  ],
  "new-york": [
    { day: "Day 1 — Brooklyn to Uptown",       activities: ["8:00 AM — Brooklyn Bridge walk; skyline shot from Washington St.", "11:00 AM — MoMA: Starry Night, Pollock's One, allow three hours", "6:00 PM — High Line at golden hour, end at the Vessel"] },
    { day: "Day 2 — The Park & The Village",   activities: ["9:00 AM — Central Park: Bethesda Fountain, The Ramble, Strawberry Fields", "11:00 AM — The Metropolitan Museum: Temple of Dendur, rooftop garden", "7:00 PM — Buvette on Grove Street, West Village: tiny, Parisian, exceptional"] },
    { day: "Day 3 — Neighbourhoods & Night",   activities: ["10:00 AM — Williamsburg: vintage on Bedford Ave, coffee at Devoción", "1:00 PM — Smorgasburg food market (Saturdays, April–November)", "9:00 PM — Comedy Cellar on MacDougal: legends drop in unannounced"] },
  ],
  paris: [
    { day: "Day 1 — Left Bank Classics",       activities: ["9:00 AM — Louvre: Denon Wing first, Winged Victory, Mona Lisa at opening", "2:00 PM — Tuileries to Place de la Concorde: walk the great axis of Paris", "7:30 PM — Dinner at Café de Flore, Saint-Germain: an institution since 1887"] },
    { day: "Day 2 — Art & Montmartre",         activities: ["9:00 AM — Musée d'Orsay: Monet's water lilies and Van Gogh's bedroom", "1:00 PM — Picnic on Pont des Arts: baguette and Comté from Rue Cler market", "6:00 PM — Montmartre sunset at Sacré-Cœur; dinner at Le Moulin de la Galette"] },
    { day: "Day 3 — Versailles & Le Marais",   activities: ["9:00 AM — Palace of Versailles: Hall of Mirrors at 9am is otherworldly", "3:00 PM — Le Marais: Place des Vosges, Picasso Museum, falafel on Rue des Rosiers", "8:00 PM — Sunset apéro on the banks of the Seine below Pont Marie"] },
  ],
  rome: [
    { day: "Day 1 — Ancient Rome",             activities: ["9:00 AM — Colosseum & Forum: book underground access for the gladiator cells", "1:00 PM — Roscioli Ristorante: the definitive cacio e pepe", "7:00 PM — Trastevere: carbonara at Da Enzo al 29, the real one"] },
    { day: "Day 2 — Vatican City",             activities: ["8:00 AM — Vatican Museums & Sistine Chapel: first-entry slot essential", "12:00 PM — St. Peter's Basilica: climb the dome for 360° views over Rome", "6:00 PM — Campo de' Fiori aperitivo: Campari spritz as the market closes"] },
    { day: "Day 3 — Baroque & Gelato",         activities: ["9:00 AM — Borghese Gallery: Bernini's Apollo and Daphne, book ahead", "12:00 PM — Piazza Navona and espresso at Sant'Eustachio il Caffè", "8:00 PM — Osteria del Pegno: intimate, candle-lit, pasta you remember for years"] },
  ],
  tokyo: [
    { day: "Day 1 — Old City, New Light",      activities: ["7:00 AM — Tsukiji Outer Market: sushi at Sushi Dai, queue starts at 6am", "10:00 AM — Senso-ji in Asakusa: Tokyo's oldest temple, incense ritual", "8:00 PM — Shibuya Scramble at night, then SHIBUYA SKY tower"] },
    { day: "Day 2 — Digital & Delicious",      activities: ["10:00 AM — teamLab Planets in Toyosu: immersive light art, book ahead", "2:00 PM — Harajuku Takeshita-dori crepe, then Omotesando architecture", "7:00 PM — Omakase counter in Omoide Yokocho: yakitori and cold Sapporo"] },
    { day: "Day 3 — Forest, Vinyl & Steam",    activities: ["9:00 AM — Meiji Jingu Shrine: gravel forest path to the Shinto sanctuary", "12:00 PM — Shimokitazawa: indie vinyl, vintage clothing, kissaten coffee", "8:00 PM — Fuunji ramen in Shinjuku: tsukemen, 30-min queue, worth it"] },
  ],
  france: [
    { day: "Day 1 — Paris",                    activities: ["9:00 AM — Louvre: Denon Wing then Dutch masters in quiet marble rooms", "2:00 PM — Sainte-Chapelle: 1,113 stained-glass panels, one of Europe's great rooms", "7:30 PM — Dinner in Le Marais: steak frites and a carafe of Bordeaux"] },
    { day: "Day 2 — Loire Valley",             activities: ["9:00 AM — Château de Chambord: Leonardo's double-helix staircase, 440 rooms", "1:00 PM — Cave-restaurant in Vouvray: Chenin Blanc from the cellar", "6:00 PM — Return to Paris; apéro on Pont des Arts"] },
    { day: "Day 3 — Versailles & Departure",   activities: ["9:00 AM — Palace of Versailles: Hall of Mirrors, Petit Trianon, the hamlet", "2:00 PM — Galeries Lafayette: macarons from Ladurée, mustard, champagne", "7:00 PM — Farewell dinner in Saint-Germain: oysters, sole meunière, Chablis"] },
  ],
  greece: [
    { day: "Day 1 — Athens",                   activities: ["8:00 AM — Acropolis at opening: the Parthenon in the morning light", "11:00 AM — Acropolis Museum: friezes in full detail", "7:00 PM — Klimataria in Psyrri: lamb chops, a taverna since 1927"] },
    { day: "Day 2 — Delphi",                   activities: ["8:00 AM — Drive to Delphi: Oracle of Apollo, Sacred Way, stadium at 570m", "1:00 PM — Arachova village: graviera cheese pies and tsipouro", "5:00 PM — Return via viewpoint above the olive-silver plain"] },
    { day: "Day 3 — Santorini",                activities: ["7:00 AM — Morning flight to Santorini: caldera view on approach", "12:00 PM — Akrotiri: the Minoan Pompeii, frozen in ash since 1627 BC", "7:00 PM — Sunset in Oia: the caldera turns copper and violet"] },
  ],
  italy: [
    { day: "Day 1 — Rome",                     activities: ["9:00 AM — Colosseum & Forum: underground gladiator access", "2:00 PM — Vatican Museums and Sistine Chapel first-morning slot", "7:00 PM — Trastevere: cacio e pepe at Da Enzo al 29"] },
    { day: "Day 2 — Florence",                 activities: ["7:00 AM — High-speed train to Florence (1 hr 35 min)", "9:00 AM — Uffizi Gallery: Botticelli's Birth of Venus and Raphael", "4:00 PM — Piazzale Michelangelo: the city panorama at golden hour"] },
    { day: "Day 3 — Cinque Terre",             activities: ["8:00 AM — Train to Monterosso: hike the Sentiero Azzurro cliff trail", "12:00 PM — Grilled sea bream at Il Gambero Rosso in Vernazza", "5:00 PM — Frecciarossa north to Milan or back to Rome"] },
  ],
  japan: [
    { day: "Day 1 — Tokyo",                    activities: ["7:00 AM — Tsukiji Outer Market: uni and ikura on warm rice", "10:00 AM — Senso-ji Temple and Nakamise shopping street", "8:00 PM — Shibuya Crossing then Omoide Yokocho ramen alley"] },
    { day: "Day 2 — Nikko",                    activities: ["8:00 AM — Shinkansen to Nikko: Tosho-gu shrine, the three wise monkeys", "12:00 PM — Ryokan lunch: bento with mountain vegetables and green tea", "5:00 PM — Return to Tokyo or overnight ryokan with onsen"] },
    { day: "Day 3 — Kyoto",                    activities: ["6:00 AM — Shinkansen to Kyoto (2 hrs 15 min)", "7:00 AM — Fushimi Inari: 10,000 vermilion gates at dawn, full loop", "4:00 PM — Gion at dusk: lanterns on Hanamikoji-dori flickering on"] },
  ],
  netherlands: [
    { day: "Day 1 — Amsterdam",                activities: ["9:00 AM — Rijksmuseum: Night Watch and the Delftware collection", "1:00 PM — Canal-boat tour: 75 minutes through the UNESCO ring", "7:00 PM — Brouwerij 't IJ: craft beer inside a functioning windmill"] },
    { day: "Day 2 — The Hague & Delft",        activities: ["9:00 AM — Mauritshuis: Girl with a Pearl Earring in a 17th-century mansion", "12:00 PM — Delft: Vermeer's birthplace, Delftware factory, canal lunch", "5:00 PM — Return to Amsterdam for sunset on the canals"] },
    { day: "Day 3 — Flowers & Haarlem",        activities: ["8:00 AM — Keukenhof Gardens: seven million tulips across 32 hectares", "12:00 PM — Haarlem: Grote Markt, Teylers Museum, herring at a stall", "6:00 PM — Final jenever at an old bruine kroeg in Amsterdam"] },
  ],
  spain: [
    { day: "Day 1 — Barcelona",                activities: ["9:00 AM — La Sagrada Família: the nave is a forest of stone", "1:00 PM — La Boqueria: jamón ibérico de bellota and Bar Pinotxo lunch", "9:00 PM — Magic Fountain of Montjuïc show: free, dramatic"] },
    { day: "Day 2 — Toledo",                   activities: ["8:00 AM — Train from Madrid to Toledo (30 min): El Greco's walled city", "10:00 AM — Toledo Cathedral and the El Greco Burial painting", "1:00 PM — Marzipán and Manchego at a confitería on the plaza"] },
    { day: "Day 3 — Seville",                  activities: ["8:00 AM — Train to Seville (2.5 hrs): Moorish Andalusia", "10:00 AM — Real Alcázar: the Mudejar palace from Game of Thrones", "8:00 PM — Flamenco at Casa de la Memoria: intimate, haunting, 90 min"] },
  ],
  turkey: [
    { day: "Day 1 — Istanbul",                 activities: ["9:00 AM — Hagia Sophia: 1,500 years of empire in one space", "11:00 AM — Grand Bazaar: 4,000 shops, 60 covered streets", "5:00 PM — Bosphorus sunset cruise from Eminönü"] },
    { day: "Day 2 — Ephesus",                  activities: ["7:00 AM — Fly to İzmir then bus to Ephesus", "10:00 AM — Ancient Ephesus: Library of Celsus, amphitheatre", "4:00 PM — Return to Istanbul for dinner in Beyoğlu"] },
    { day: "Day 3 — Cappadocia",               activities: ["5:00 AM — Pre-dawn flight to Göreme (1 hr 15 min)", "6:00 AM — Hot-air balloon at sunrise over the fairy chimneys", "2:00 PM — Underground city of Derinkuyu: 18 floors below ground"] },
  ],
  uae: [
    { day: "Day 1 — Abu Dhabi",                activities: ["9:00 AM — Sheikh Zayed Grand Mosque: 82 domes, the world's largest carpet", "12:00 PM — Louvre Abu Dhabi: Jean Nouvel's perforated dome, 'rain of light'", "7:00 PM — Emirates Palace terrace: 24-carat gold cappuccinos, Gulf at dusk"] },
    { day: "Day 2 — Dubai",                    activities: ["8:00 AM — Gold Souk and Spice Souk in Deira: saffron and oud by the gram", "1:00 PM — Dubai Frame: glass floor 150m above old and new Dubai", "7:00 PM — Burj Khalifa At The Top at sunset: the world's tallest"] },
    { day: "Day 3 — Desert",                   activities: ["6:00 AM — Desert safari: dune bashing, sandboarding, camel ride", "10:00 AM — Al Ain Oasis: UNESCO falaj irrigation through date palms", "7:00 PM — Bedouin camp under the stars: grilled lamb, live oud"] },
  ],
  "united-kingdom": [
    { day: "Day 1 — London",                   activities: ["9:00 AM — Borough Market: artisan bread, mature Cheddar, a pork-belly bap", "11:00 AM — Tate Modern then walk the Millennium Bridge to St. Paul's", "7:00 PM — Brasserie Zédel in Soho: grand Parisian brasserie underground"] },
    { day: "Day 2 — Bath",                     activities: ["9:00 AM — Train to Bath (1 hr 20 min): the Roman Baths and Pump Room", "12:00 PM — Sally Lunn's for the Bath Bun with clotted cream, est. 1482", "3:00 PM — Royal Crescent and Pulteney Bridge, then train back"] },
    { day: "Day 3 — The Cotswolds",            activities: ["9:00 AM — Drive to the Cotswolds: Bourton-on-the-Water, Bibury", "12:00 PM — Pub lunch at The Swan in Bibury: trout, ale, a garden table", "4:00 PM — Burford: honey-stone high street, antiques, afternoon tea"] },
  ],
  usa: [
    { day: "Day 1 — New York",                 activities: ["8:00 AM — Brooklyn Bridge walk; DUMBO skyline shot on Washington St.", "2:00 PM — MoMA: Starry Night, Pollock's One, the rooftop garden", "6:00 PM — High Line at sunset, ending at Hudson Yards"] },
    { day: "Day 2 — Washington D.C.",          activities: ["7:00 AM — Amtrak from Penn Station (3 hrs)", "10:00 AM — National Gallery East Building: Rothko room, Matisse", "7:00 PM — Georgetown waterfront dinner: Federal architecture"] },
    { day: "Day 3 — New Orleans",              activities: ["8:00 AM — Fly to New Orleans; beignets at Café Du Monde immediately", "12:00 PM — French Quarter: St. Louis Cathedral, muffuletta from Central Grocery", "9:00 PM — Frenchmen Street: three jazz clubs in one block, music outside"] },
  ],
};

// ─── Per-destination remix buttons ────────────────────────────────────────────
// 3 buttons per destination: always "Add dinner" + 2 mood-specific ones.
// Each button has 3 variants; each variant = 3 strings, one per day.

const DEST_REMIX: Record<string, RemixBtn[]> = {
  paris: [
    { label: "Add dinner", variants: [
      ["Le Grand Véfour in the Palais-Royal arcades, since 1784", "Late supper at Le Bouillon Racine, Belle Époque and beautiful", "Frenchie on Rue du Nil: book three weeks ahead, worth every day"],
      ["Relais de l'Entrecôte: one dish, done more perfectly than anyone else", "Chez L'Ami Jean: Basque chaos and the most magnificent food", "Septime in the 11th: natural wine, seasonal genius"],
      ["Brasserie Lipp in Saint-Germain: oysters and choucroute since 1880", "Le Cinq at the Four Seasons George V: three Michelin stars", "Taillevent: haute cuisine, discreet and truly extraordinary"],
    ]},
    { label: "More romantic", variants: [
      ["Sunrise walk along the Seine from Pont des Arts to Île Saint-Louis", "Private morning at Musée Rodin garden, roses and The Thinker alone", "Champagne picnic in the grounds of Versailles at dusk"],
      ["Breakfast in bed at a Left Bank boutique hotel with a zinc balcony", "Slow boat on the Bois de Boulogne lake, no agenda at all", "Late jazz in a Saint-Germain cave: cognac, dim light, no tourists"],
      ["Perfume blending workshop in the Marais, take your scent home", "Picnic at Parc des Buttes-Chaumont: a lake, wine, and no clock", "Rooftop aperitivo at the Terrass Hôtel, Montmartre glowing below"],
    ]},
    { label: "Art deep dive", variants: [
      ["Egyptian wing and Palais Royal gardens: the axis of civilisation", "Centre Pompidou for late Matisse and the Brancusi reconstruction", "Musée de l'Orangerie: the water lilies, room by room, in silence"],
      ["Musée Picasso: a whole restless life in one building", "Fondation Louis Vuitton: Frank Gehry sail, world-class shows", "Musée de Cluny: the Lady and the Unicorn tapestries, a mystery"],
      ["Galerie Perrotin in Le Marais: free entry, always surprising", "Jeu de Paume for photography, Tuileries garden for sculpture", "Atelier des Lumières: immersive Klimt or Van Gogh, floor to ceiling"],
    ]},
  ],
  rome: [
    { label: "Add dinner", variants: [
      ["Da Enzo al 29 in Trastevere: the carbonara conversation ends here", "Roscioli Salumeria: finest cacio e pepe in the city, no debate", "Osteria del Pegno: intimate, candle-lit, pasta you'll never forget"],
      ["Trattoria da Cesare al Casaletto: cult neighbourhood trattoria", "Flavio al Velavevodetto: inside Monte Testaccio, very Roman", "Pipero Roma: modern Roman fine dining, perfect tasting menu"],
      ["Il Sorpasso in Prati: all-day bar, perfect Campari spritz", "Tonnarello in Trastevere: long tables, loud, and completely joyful", "La Pergola: three Michelin stars above the city, book months ahead"],
    ]},
    { label: "Ancient history", variants: [
      ["Palatine Hill at dawn: birthplace of Rome, almost completely empty", "Baths of Caracalla: 1,800 years of splendour in a park", "Ostia Antica: Pompeii without a single tour group"],
      ["Appian Way on Sundays: closed to cars, haunted by ghosts of Rome", "Museo Nazionale Romano: frescoes from the Villa of Livia", "Crypta Balbi: Roman layering across 2,500 years, perfectly explained"],
      ["Forum Boarium: the oldest temples in Rome, still standing quietly", "Circus Maximus at dusk: 300,000 seats, now a long green park", "Ara Pacis: Augustus's altar of peace, Meier's pavilion and all"],
    ]},
    { label: "Slow & local", variants: [
      ["Morning espresso standing at Sant'Eustachio il Caffè, no rush", "Testaccio market: Rome's neighbourhood at its most honest and real", "Aperitivo in Pigneto: the new Trastevere, less polished, more alive"],
      ["Sunrise jog along the Tiber embankment with the herons", "Jewish Ghetto: artichokes alla giudia at Nonna Betta, ancient recipe", "Evening at a wine bar in the Coppedè quarter, the strangest district"],
      ["Sunday Porta Portese market: acres of everything, mostly unexpected", "Pigneto street art walk and espresso at Necci dal 1924", "Terme di Diocleziano at dusk: Michelangelo's cloister, total silence"],
    ]},
  ],
  tokyo: [
    { label: "Add dinner", variants: [
      ["Sushi Saito: three seats, near impossible to book — start trying now", "Kikunoi Honten in Kyoto: 12-course kaiseki since 1912, a pilgrimage", "Sukiyabashi Jiro Honten: if you get in, you will never stop talking about it"],
      ["Den in Gaienmae: Tokyo's most inventive kaiseki, always surprising", "Narisawa: sustainable fine dining, edible 'soil', forest on a plate", "RyuGin: intense Japanese, kaiseki as provocation and poetry"],
      ["Florilège: French-Japanese fusion, the most exciting table in the city", "L'Effervescence in Nishi-Azabu: a love letter to Japanese ingredients", "Tapas Molecular Bar at the Mandarin Oriental: theatre and dinner"],
    ]},
    { label: "Tech & neon", variants: [
      ["Akihabara at midday: six floors of electronics, anime, and pure surreal", "teamLab Borderless in Odaiba: infinity rooms and digital waterfalls", "Robot Restaurant in Shinjuku: absurd, spectacular, undeniably Tokyo"],
      ["Sony Park in Ginza: rotating pop-up art, always a surprise", "Shibuya Sky at sunset: the city as a grid of light to every horizon", "Yodobashi Camera Akiba: eight floors of everything that plugs in"],
      ["Miraikan science museum: robots, spacecraft, and a 9m globe", "Digital Art Museum: the largest digital art space in the world", "CyberAgent campus café in Shibuya: tech campus meets specialty coffee"],
    ]},
    { label: "Old Japan", variants: [
      ["Yanaka district: Tokyo's last shitamachi village, cats and old houses", "Nezu Shrine: wisteria-draped, a quiet Fushimi Inari in the city itself", "Edo-Tokyo Museum: the city before the earthquake and the firebombing"],
      ["Hamarikyu Gardens: a 300-year-old shogun hunting ground in the bay", "Kagurazaka: Franco-Japanese cobblestone, shamisen on Saturday nights", "Koishikawa Korakuen garden: Edo period, impeccably and precisely kept"],
      ["Asakusa craft beer pub crawl, ending in a neighbourhood sento bath", "Shimokitazawa Sunday: vinyl, vintage, coffee, the best of slow Tokyo", "Ueno: temples, cherry blossoms, and a bowl of ramen at a stall"],
    ]},
  ],
  london: [
    { label: "Add dinner", variants: [
      ["Rules in Covent Garden: London's oldest restaurant, est. 1798, game pie", "St. JOHN in Smithfield: bone marrow on toast, the original nose-to-tail", "Sketch in Mayfair: three restaurants in one building, all extraordinary"],
      ["The Ledbury in Notting Hill: two Michelin stars in a terrace house", "Brat on Redchurch Street: Basque wood-fire, the best table in Shoreditch", "Kiln in Soho: clay pot and wok, Southeast Asia done with total precision"],
      ["Rochelle Canteen in Shoreditch: former bike shed, now a cult favourite", "Barrafina on Drury Lane: the finest tapas bar outside of Spain, counter only", "The Clove Club: tasting menu in a Victorian Shoreditch town hall"],
    ]},
    { label: "Royal & classic", variants: [
      ["Buckingham Palace garden tour (summer): 40 manicured acres inside the gates", "Windsor Castle day trip: the Long Walk, St. George's Chapel, the changing", "Tea at Claridge's: cucumber sandwiches, scones, and a string quartet"],
      ["Churchill War Rooms: still smells faintly of the 1940s, extraordinary", "National Portrait Gallery: every face that shaped Britain, newly restored", "The Wallace Collection: Fragonard, Hals, and armour, free and quiet"],
      ["Sir John Soane's Museum: the most eccentric and personal house in London", "Ceremony of the Keys at the Tower: book months ahead, every night since 1340", "Fortnum & Mason for tea, biscuits, and hamper browsing since 1707"],
    ]},
    { label: "East End cool", variants: [
      ["Shoreditch street art walk: rotating murals, the Banksy estates", "Spitalfields Market then Brick Lane for a salt-beef beigel at 2pm", "Netil Market by London Fields: makers, food, vinyl, a very good flat white"],
      ["Broadway Market on Saturdays: canal-side, local, and effortlessly cool", "Rich Mix cinema in Bethnal Green: independent film and late-night talks", "Clapton pub crawl: the Crosse Keys to the Clapton Hart, varied and loud"],
      ["Hackney City Farm: urban farm, café, and unexpectedly moving animals", "Mare Street Market: food hall, florist, barber, bar all under one roof", "Vortex Jazz Club in Dalston: serious jazz in an intimate, serious room"],
    ]},
  ],
  barcelona: [
    { label: "Add dinner", variants: [
      ["El Celler de Can Roca: 45 min away, best restaurant in the world", "Tickets by Albert Adrià: avant-garde tapas, book months in advance", "Disfrutar: three chefs from El Bulli, one exceptional restaurant"],
      ["Bodega 1900: Albert Adrià's vermouth bar and tinned-fish shrine", "Via Veneto: Catalan bourgeois dining since 1967, impeccably classic", "Quimet & Quimet: a bodega since 1914, standing, unforgettable montaditos"],
      ["Bar del Pla in El Born: the best patatas bravas in the neighbourhood", "Orio on Barceloneta: grilled sardines and cold cava by the sea", "Compartir in Cadaqués: four friends, fresh fish, Costa Brava heaven"],
    ]},
    { label: "Beach & bars", variants: [
      ["Barceloneta beach at 8am: quiet, the old men have it to themselves", "Chiringuito El Pez Gordo: a mojito on the sand and a long siesta", "Gin Bar in El Born: over 100 gins, one outstanding evening"],
      ["Ocata beach in El Masnou: cleaner water, 20 min north by train", "Bogatell beach: the locals' choice, no tourist restaurants in sight", "Bar Marsella in El Raval: 200-year-old absinthe bar, Gaudí drank here"],
      ["Parc de la Ciutadella: rowboats, a Sunday market, and a waterfall", "Barceloneta pier at sunset: walk to the end, the city behind you", "Sala Apolo for late dancing: techno under a gilded cinema ceiling"],
    ]},
    { label: "Architecture walk", variants: [
      ["Palau de la Música Catalana: Domènech i Montaner's jewelled concert hall", "Hospital de Sant Pau: Gaudí's contemporary, now a UNESCO museum", "Recinte Modernista: two hours of Catalan Art Nouveau, free on Sundays"],
      ["Eixample grid walk: Cerdà's chamfered corners were a radical idea in 1859", "Casa Batlló night tour: Dragon House after dark, theatrical and strange", "Fundació Joan Miró on Montjuïc: pure white walls and primary colour"],
      ["MACBA: Meier's white cube, skaters outside, and Barceloneta views inside", "Pavillon Mies van der Rohe: the 1929 pavilion rebuilt exactly as drawn", "Torre de Collserola: Foster's telecom tower, the city at 445m below you"],
    ]},
  ],
  amsterdam: [
    { label: "Add dinner", variants: [
      ["De Kas: greenhouse-to-table in a 1926 municipal glasshouse in Frankendael", "Restaurant Bougainville: canal-side, Dutch-modern, exceptional in every way", "Breda: seasonal tasting menus in a Jordaan canal house, always worth it"],
      ["Vinkeles in the Dylan Hotel: Michelin-starred in a former 18th-century bakery", "Rijsel in De Pijp: French brasserie, long tables, never a reservation", "Ron Gastrobar Orient: Asian-Dutch fusion in a Jordaan side street"],
      ["Guts & Glory: one concept per season, always a genuine surprise", "Scheepskameel in NDSM wharf: shipping warehouse canteen, superb lunch", "La Rive at the Amstel: formal, old-world, and quietly correct"],
    ]},
    { label: "On a bike", variants: [
      ["Rent from MacBike and cycle the Plantage to Artis zoo and back", "IJ ferry across to NDSM wharf: food trucks, street art, and the city from outside", "Cycle out to Waterland: tulip fields, windmills, and absolute silence"],
      ["Albert Cuyp Market by bike, then Vondelpark for a long afternoon", "Amsterdam-Rhine Canal path to Abcoude (12km flat), café, train back", "IJ-lake cycle to Durgerdam: old fishing village, one hour east, no tourists"],
      ["Jordaan canal loop at dusk: the bridges light up one by one at 7pm", "Keukenhof in April (40km round trip): tulip fields the whole way there", "Sunday Waterlooplein market then into the Jewish Quarter on two wheels"],
    ]},
    { label: "Art trail", variants: [
      ["Rijksmuseum: Night Watch and Vermeer's milkmaid in the Philips Wing", "Van Gogh Museum: letters, self-portraits, and the yellow chair, in order", "Stedelijk Museum: Mondrian, Kandinsky, and Appel — free on Fridays after 5"],
      ["Moco Museum: Banksy and Basquiat in the Museumplein", "Eye Filmmuseum on the IJ waterfront: free permanent collection, stunning café", "Foam Photography Museum: world-class rotating shows in the canal belt"],
      ["Mauritshuis in The Hague: Girl with a Pearl Earring in her own small room", "Museum Boijmans in Rotterdam: Dalí, Magritte, and Brueghel's Tower of Babel", "Kröller-Müller in the Hoge Veluwe: Van Gogh among 55 hectares of forest"],
    ]},
  ],
  istanbul: [
    { label: "Add dinner", variants: [
      ["Mikla on the Marmara Pera rooftop: Scandi-Turkish, city at your feet", "Çukurcuma 49: Beyoğlu courtyard, cold raki and excellent mezze", "Neolokal at SALT Galata: modern Anatolian, superb natural wine list"],
      ["Karaköy Lokantası: fish dishes and raki near the Galata Bridge", "Asitane near Chora Church: Ottoman palace recipes reconstructed beautifully", "Sunset aperitivo at the Istanbul Modern terrace on the Bosphorus"],
      ["Seven Hills restaurant: the view of Sultanahmet is genuinely absurd", "Balıkçı Sabahattin near Arasta Bazaar: grilled fish, cash only, very good", "360 Istanbul rooftop in Beyoğlu: cocktails at dusk, the city below"],
    ]},
    { label: "Sufi & spiritual", variants: [
      ["Whirling Dervish ceremony at Galata Mevlevihanesi (Thursday & Sunday)", "Süleymaniye Mosque at noon prayer: the grandest in the city, built by Sinan", "Chora Church (Kariye): the finest Byzantine mosaics after Ravenna"],
      ["Eyüp Sultan Mosque and the Pierre Loti tea garden on the hill above", "Jewish Museum of Turkey at the Zulfaris Synagogue in Karaköy", "Greek Orthodox Patriarchate in Fener: still active, deeply moving"],
      ["Rustempasha Mosque: Iznik tiles floor to dome, small and almost perfect", "Kalenderhane Mosque: Byzantine church, mosque, and early Christian murals", "Bosphorus at 5am: the mosques call to prayer together across the water"],
    ]},
    { label: "Bosphorus life", variants: [
      ["Bebek neighbourhood: coffee on the waterfront at Mangerie all morning", "Ortaköy: waffles, balik-ekmek, and the suspension bridge looming above", "Anadolu Hisarı: the Asian shore fortress, quieter than the European city"],
      ["Long Bosphorus ferry from Eminönü to Anadolu Kavağı: 2-hour journey", "Arnavutköy: vine-covered fish restaurants on the European shore at dusk", "Kanlıca: famous yoghurt village on the Asian side, only by boat"],
      ["Emirgan Park in spring: the tulip festival, the Bosphorus below", "Prince's Islands by ferry: no cars, horse carts, Ottoman summer mansions", "Balat district: rainbow houses, Jewish history, excellent neighbourhood cafés"],
    ]},
  ],
  kyoto: [
    { label: "Add dinner", variants: [
      ["Kikunoi Honten: twelve-course kaiseki, one of Japan's most revered tables", "Nakamura: 500 years of tofu kaiseki on a Nishiki Market lane", "Mizai: Michelin-starred kaiseki in a Kyoto machiya townhouse"],
      ["Kichisen: the most revered kaiseki in Kyoto, three Michelin stars", "Hyotei: fourteen generations, 450 years — the breakfast kaiseki is famous", "Gion Sasaki: new-wave kaiseki, ingredients-led, waiting list essential"],
      ["Tempura Endo Yasaka: shrimp, aubergine, and refined restraint", "Sushi Wakon in the Higashiyama hills: 8 seats only, pure omakase", "Izuju in Gion: Kyoto-style pressed sushi and inari, since 1781"],
    ]},
    { label: "Zen & temples", variants: [
      ["Ryoan-ji: the rock garden at 8am — 15 stones, raked gravel, perfect nothing", "Daitoku-ji: 22 sub-temples, very few tourists, and carefully raked sand", "Nanzen-ji: the aqueduct, the sub-temples, and the tofu restaurant"],
      ["Saiho-ji (Moss Temple): 2-week advance application, completely worth it", "Tofuku-ji: the autumn maples, the Hojo garden, the famous bridge view", "Enko-ji: bamboo, moss, and a philosophy garden far in the northern hills"],
      ["Shisen-do: a samurai's retirement retreat, hidden in Ichijoji", "Jizo-in: the bamboo garden of 16 Jizos, just south of Arashiyama", "Jojakko-ji: quiet pagoda on the hillside above the Arashiyama crowds"],
    ]},
    { label: "Night in Gion", variants: [
      ["Ochaya experience in Gion Higashi: maiko performance over dinner", "Gion Hatanaka: traditional inn with maiko dinner, book months ahead", "Pontocho alleyway at 9pm: lanterns, sake bars, river platforms in summer"],
      ["Bar Bungalow in Gion: natural wines, jazz, no sign on the door", "Kichi Kichi omurice: the chef performs, the omelette arrives perfectly", "Gion Kappa in Hanamikoji: tiny counter, cold sake, fried tofu"],
      ["Fushimi Inari at 10pm: the entire mountain of gates, alone in the dark", "Sake bar Bungalow then the back streets of Shimogamo by bicycle", "Pontocho kaiseki on the river platform: fireflies in June, lanterns always"],
    ]},
  ],
  "new-york": [
    { label: "Add dinner", variants: [
      ["Le Bernardin in Midtown: Eric Ripert's seafood, the finest table in the city", "Eleven Madison Park: plant-based tasting menu in an art-deco bank", "Per Se: Thomas Keller above Columbus Circle, nine considered courses"],
      ["Don Angie in the West Village: Italian-American and magnificent", "Lucali in Carroll Gardens: the pizza queue is a social event in itself", "Carbone in Greenwich Village: red-sauce Italian as high theatrical art"],
      ["Peter Luger in Brooklyn: cash only, rude waiters, the best steak", "Shmoné: Israeli tasting menu, the best room in the West Village right now", "Blue Hill at Stone Barns: farm-to-table, one hour north, life-changing"],
    ]},
    { label: "Art & culture", variants: [
      ["Dia:Beacon: Richard Serra's enormous spirals in a Hudson Valley factory", "Storm King Art Center: 500 acres of monumental outdoor sculpture", "MoMA PS1 in Queens: contemporary art in a converted schoolhouse"],
      ["The Frick: Vermeer, Rembrandt, and a fountain courtyard, small and perfect", "The New Museum on the Bowery: five floors of the present moment", "Whitney Museum: American art from the Civil War to the present day"],
      ["Guggenheim: Wright's spiral and the Thannhauser Impressionist collection", "American Folk Art Museum: entirely free, entirely and genuinely surprising", "Noguchi Museum in Queens: sculptor's studio preserved exactly as a temple"],
    ]},
    { label: "Night owl", variants: [
      ["Comedy Cellar on MacDougal: where legends drop in without warning", "Bemelmans Bar at the Carlyle: Madeline murals, live jazz, $26 martinis", "Village Vanguard on 7th: the oldest and still the finest jazz room in America"],
      ["Brooklyn Steel for live music: the sound is always just right", "Please Don't Tell (PDT): enter through a phone booth in a hot dog shop", "Attaboy on Eldridge Street: no menu, tell them what you feel like tonight"],
      ["House of Yes in Bushwick: drag, acrobatics, fire, costumes encouraged", "Cielo in the Meatpacking: the best soundsystem in Manhattan, still", "Death & Co on 6th: dark wood, perfect cocktails, the original craft bar"],
    ]},
  ],
  athens: [
    { label: "Add dinner", variants: [
      ["Hytra on the Onassis Foundation rooftop: Michelin star, Acropolis view", "Funky Gourmet: experimental Greek tasting menu, two Michelin stars", "CTC on Voulis Street: creative Greek cooking, one of the city's best"],
      ["Varoulko Seaside in Mikrolimano: fish and Piraeus harbour at sunset", "Nolan in Monastiraki: Japanese-Greek fusion, utterly unique", "Ergon House restaurant: Greek pantry ingredients, beautifully done"],
      ["Spondi: fine dining in a Pangrati garden, two Michelin stars", "Aleria in Metaxourgeio: reborn neighbourhood, reborn cuisine", "Cookoovaya near the Acropolis Museum: open kitchen, Greek and seasonal"],
    ]},
    { label: "Ancient explorer", variants: [
      ["Temple of Hephaestus in the Ancient Agora: the best-preserved in Greece", "Kerameikos necropolis: the ancient cemetery, surprisingly and quietly moving", "National Archaeological Museum: the bronze Zeus or Poseidon from the sea"],
      ["Acropolis by moonlight (special summer evening openings)", "Delphi day trip: the Oracle, the Sacred Way, the gorge of ancient olives", "Mycenae: the Lion Gate and Agamemnon's Treasury, 3 hours from Athens"],
      ["Eleusis: the site of the ancient Mysteries, reopened in 2021", "Sounion at dawn: Temple of Poseidon before the tour buses arrive at 10", "Athens' Roman Agora and the Tower of the Winds, at dusk, very quiet"],
    ]},
    { label: "Island escape", variants: [
      ["Hydra: 2-hour ferry, no cars, no mopeds, just donkeys and quiet bliss", "Aegina: 1-hour ferry, pistachio groves and the perfect temple of Aphaia", "Poros: 2.5 hours, pine forests, naval tradition, and calm clear water"],
      ["Santorini caldera: Oia, Fira, and sunset from the caldera cliff", "Naxos: the biggest Cycladic island, mountains, marble quarry, and beach", "Folegandros: the edge of the world, sheer cliffs and one beautiful village"],
      ["Mykonos town: windmills, Little Venice, Matoyianni Street at noon", "Delos: the sacred uninhabited island, extraordinary and no overnight stays", "Syros: Hermoupolis neoclassical capital, the year-round island of the Cyclades"],
    ]},
  ],
  france: [
    { label: "Add dinner", variants: [
      ["Day 1 — Le Grand Véfour in the Palais-Royal: gilded, storied, Michelin", "Day 2 — Château Lynch-Bages in Pauillac: wine country restaurant, 2 stars", "Day 3 — Paul Bocuse brasseries in Lyon: the capital of French cuisine"],
      ["Day 1 — L'Ami Jean in Paris: Basque-Gascogne and the best food", "Day 2 — La Grenouillère near Montreuil: 2 Michelin stars in the marshes", "Day 3 — Maison Lameloise in Chagny: Burgundy fine dining at its peak"],
      ["Day 1 — Septime in Paris: natural wine, seasonal produce, brilliant", "Day 2 — Auberge de l'Ill in Alsace: four Michelin stars continuously since 1967", "Day 3 — Le Logis Saint-Martin: Cognac country, old stones, perfect fish"],
    ]},
    { label: "Wine country", variants: [
      ["Day 1 — Burgundy: Gevrey-Chambertin domaine visits and cellar lunch", "Day 2 — Châteauneuf-du-Pape: Grenache above the papal ruins at sunset", "Day 3 — Champagne: Reims cathedral, then Krug or Billecart-Salmon caves"],
      ["Day 1 — Bordeaux: Left Bank châteaux, the Médoc by bicycle", "Day 2 — Saint-Émilion: limestone plateau, truffles, Pomerol by foot", "Day 3 — Loire Valley: Vouvray caves and Sancerre on a chalk hillside"],
      ["Day 1 — Alsace: Riesling and half-timbered villages, Route des Vins", "Day 2 — Northern Rhône: Hermitage hill, Cornas, and Condrieu", "Day 3 — Cahors: Malbec's birthplace, black wine, pigeons, quiet towns"],
    ]},
    { label: "Art lover", variants: [
      ["Day 1 — Louvre and the Palais Royal gardens in the morning light", "Day 2 — Centre Pompidou for Surrealism and Brancusi's reconstructed studio", "Day 3 — Musée Unterlinden in Colmar: Grünewald's Isenheim Altarpiece"],
      ["Day 1 — Musée Picasso: a whole restless life in one Le Marais building", "Day 2 — Fondation Vuitton: Frank Gehry sail, world-class contemporary shows", "Day 3 — Musée Fabre in Montpellier: Courbet and Delacroix, uncrowded"],
      ["Day 1 — Cité de la Bande Dessinée in Angoulême: comics as fine art", "Day 2 — Arles: Van Gogh's yellow room, the Roman arena, Les Alyscamps", "Day 3 — Fondation Maeght in Saint-Paul-de-Vence: Giacometti and Miró in pines"],
    ]},
  ],
  greece: [
    { label: "Add dinner", variants: [
      ["Day 1 — Hytra in Athens: Michelin star on the Onassis rooftop", "Day 2 — Selene in Santorini: the island's most respected table", "Day 3 — Spondi in Athens: two Michelin stars in a Pangrati garden"],
      ["Day 1 — Cookoovaya near the Acropolis Museum: seasonal and open-kitchen", "Day 2 — Katoi in Santorini: neo-Greek wine bar meets modern cuisine", "Day 3 — Varoulko in Piraeus: seafood and harbour view at sunset"],
      ["Day 1 — Funky Gourmet: experimental Greek, two Michelin stars", "Day 2 — 1800 in Oia: clifftop neoclassical mansion, extraordinary table", "Day 3 — Aleria in Metaxourgeio: reborn neighbourhood, reborn food"],
    ]},
    { label: "Island hopping", variants: [
      ["Day 1 — Hydra: no cars, just donkeys and bliss, 2 hours from Piraeus", "Day 2 — Aegina: pistachio groves and the temple of Aphaia above the sea", "Day 3 — Poros: pine forests, naval tradition, and turquoise calm water"],
      ["Day 1 — Santorini caldera: Oia, Fira, sunset from the volcanic cliff", "Day 2 — Naxos: the biggest Cycladic island, mountains and marble quarry", "Day 3 — Folegandros: the edge of the Aegean, cliffs and one village"],
      ["Day 1 — Mykonos: windmills, Little Venice, Matoyianni Street at noon", "Day 2 — Delos: the sacred island, archaeological wonder, no overnight", "Day 3 — Syros: Hermoupolis, neoclassical capital, year-round island life"],
    ]},
    { label: "Ancient sites", variants: [
      ["Day 1 — Epidaurus: the finest acoustics in the ancient world, 14,000 seats", "Day 2 — Olympia: where the Games were born and Zeus's statue once stood", "Day 3 — Vergina: the tomb of Philip II, Alexander's father, golden crown"],
      ["Day 1 — Mycenae: Lion Gate, Treasury of Atreus, Agamemnon's gold mask", "Day 2 — Corinth: Apollo's temple and the Diolkos ship portage", "Day 3 — Bassae: the most remote Greek temple, Apollo Epikourios at altitude"],
      ["Day 1 — Delphi: the navel of the world, Sacred Way, stadium at 600m", "Day 2 — Dodona: oracle of Zeus, oak tree, theatre in Epirus", "Day 3 — Philippi: where Brutus fell and Paul first preached in Europe"],
    ]},
  ],
  italy: [
    { label: "Add dinner", variants: [
      ["Day 1 — Roscioli in Rome: the cacio e pepe discussion ends here", "Day 2 — Sostanza in Florence: butter pasta and Florentine steak since 1869", "Day 3 — Il Gambero Rosso in Vernazza: sea bream on the terrace"],
      ["Day 1 — La Pergola in Rome: three Michelin stars above the city", "Day 2 — Enoteca Pinchiorri in Florence: six Michelin stars between two chefs", "Day 3 — Ristorante Baia dei Faraglioni in Capri: on the rocks above the sea"],
      ["Day 1 — Tonnarello in Trastevere: long tables, loud, and completely joyful", "Day 2 — Buca Mario in Florence: oldest trattoria in the city, since 1886", "Day 3 — Il Riccio in Capri: the sea urchin pasta is the reason people go"],
    ]},
    { label: "Food & wine", variants: [
      ["Day 1 — Rome's Testaccio market and a cacio e pepe hands-on class", "Day 2 — Chianti wine route: Panzano, Greve, and butcher Dario Cecchini", "Day 3 — Barolo in the Langhe: Nebbiolo tasting and truffle hunting in October"],
      ["Day 1 — Norcia for black truffle, lentils, and cured Umbrian meats", "Day 2 — Modena: balsamic vinegar cellars and Massimo Bottura's city", "Day 3 — Naples: the original pizza margherita at Da Michele since 1870"],
      ["Day 1 — Parma: Parmigiano wheel cracking, prosciutto, Teatro Farnese", "Day 2 — Montepulciano: Vino Nobile tasting and the perfect town square", "Day 3 — Alba in autumn: the white truffle fair, the world's best mushroom"],
    ]},
    { label: "Art lover", variants: [
      ["Day 1 — Borghese Gallery in Rome: Bernini's Apollo and Daphne, book ahead", "Day 2 — Uffizi in Florence: Botticelli's Venus and Raphael's portraits", "Day 3 — Cinque Terre: the painted villages are themselves the artwork"],
      ["Day 1 — Vatican Museums: the Raphael Rooms before the Sistine Chapel", "Day 2 — Pitti Palace and the Boboli Gardens in evening light", "Day 3 — Carrara marble quarries: where Michelangelo chose his stone himself"],
      ["Day 1 — MAXXI in Rome: Zaha Hadid's contemporary art museum", "Day 2 — Accademia in Florence: Michelangelo's David, eight metres, face to face", "Day 3 — Pinacoteca di Brera in Milan: Mantegna's Dead Christ, devastating"],
    ]},
  ],
  japan: [
    { label: "Add dinner", variants: [
      ["Day 1 — Sushi Saito in Tokyo: three seats, reservations near impossible", "Day 2 — Kikunoi Honten in Kyoto: 12-course kaiseki, a genuine pilgrimage", "Day 3 — Sukiyabashi Jiro Honten: if you get in, you never stop talking about it"],
      ["Day 1 — Den in Gaienmae: Tokyo's most inventive kaiseki chef", "Day 2 — Mizai in Kyoto: Michelin-starred kaiseki in a machiya townhouse", "Day 3 — Sushi Yoshitake in Tokyo: 7 seats, counter, the purest omakase"],
      ["Day 1 — Narisawa: sustainable fine dining, edible 'soil' from the forest", "Day 2 — Nakamura in Kyoto: 500 years of tofu kaiseki, still extraordinary", "Day 3 — RyuGin: intense, challenging, kaiseki as provocation and art"],
    ]},
    { label: "Zen & nature", variants: [
      ["Day 1 — Nikko: cryptomeria forests, the gilded Tosho-gu shrine complex", "Day 2 — Hakone: Mount Fuji views, open-air sculpture park, ryokan onsen", "Day 3 — Arashiyama Bamboo Grove and Tenryu-ji garden in the mist"],
      ["Day 1 — Kumano Kodo: a day section of the ancient pilgrimage trail", "Day 2 — Koyasan: sleep in a temple, monk's breakfast, graveyard at dusk", "Day 3 — Yoshino in spring: 30,000 cherry trees on a sacred mountain"],
      ["Day 1 — Ise Grand Shrine: Japan's most sacred site, inner sanctuary", "Day 2 — Nara: Todai-ji temple, bowing deer, moss-covered lantern paths", "Day 3 — Ohara valley in Kyoto: Sanzen-in garden, total silence in the moss"],
    ]},
    { label: "Urban Tokyo", variants: [
      ["Day 1 — Shibuya: the crossing, the sky deck, the Hachiko statue", "Day 2 — Shinjuku: Golden Gai, Omoide Yokocho, Kabukicho at midnight", "Day 3 — Ginza: flagship stores, teamLab, Tsukiji outer market at dawn"],
      ["Day 1 — Akihabara: electronics, anime, maid cafés, and beautiful surreal", "Day 2 — Harajuku and Omotesando: crepes, Comme des Garçons, architecture", "Day 3 — Yanaka: the shitamachi village that survived every disaster"],
      ["Day 1 — Odaiba: digital art park, Fuji TV sphere, the Rainbow Bridge at night", "Day 2 — Shimokitazawa: vinyl shops, vintage clothing, the best of slow Tokyo", "Day 3 — Daikanyama and Nakameguro: canal, boutiques, Tsuta ramen for dinner"],
    ]},
  ],
  netherlands: [
    { label: "Add dinner", variants: [
      ["Day 1 — De Kas: greenhouse-to-table in a 1926 municipal glasshouse", "Day 2 — Restaurant Bougainville: canal view, Dutch-modern, exceptional", "Day 3 — Breda: seasonal tasting menus, the best table in Amsterdam"],
      ["Day 1 — Vinkeles in the Dylan Hotel: Michelin-starred in a Jordaan bakery", "Day 2 — Rijsel in De Pijp: French brasserie, long tables, always packed", "Day 3 — Ron Gastrobar Orient: Asian-Dutch fusion, Jordaan side street"],
      ["Day 1 — Guts & Glory: one concept per season, always a genuine surprise", "Day 2 — Scheepskameel at NDSM wharf: shipping warehouse canteen, superb", "Day 3 — La Rive at the Amstel Hotel: formal, old-world, and utterly correct"],
    ]},
    { label: "On a bike", variants: [
      ["Day 1 — Rent from MacBike: cycle the Plantage to Artis zoo and back", "Day 2 — IJ ferry to NDSM wharf: food trucks, street art, city from outside", "Day 3 — Cycle out to Waterland: windmills, dykes, and complete silence"],
      ["Day 1 — Albert Cuyp Market by bike, then Vondelpark for the afternoon", "Day 2 — Amsterdam-Rhine Canal to Abcoude (12km flat), café, train back", "Day 3 — IJ-lake cycle to Durgerdam: old fishing village, no tourists at all"],
      ["Day 1 — Jordaan canal loop at dusk: the bridges light up one by one", "Day 2 — Keukenhof in April (40km round trip): tulip fields the whole way", "Day 3 — Sunday Waterlooplein market then the Jewish Quarter by bicycle"],
    ]},
    { label: "Art trail", variants: [
      ["Day 1 — Rijksmuseum: Night Watch and Vermeer's milkmaid in the Philips Wing", "Day 2 — Van Gogh Museum: letters and self-portraits in chronological order", "Day 3 — Stedelijk Museum: Mondrian, Kandinsky, and Appel — free after 5pm"],
      ["Day 1 — Moco Museum: Banksy and Basquiat in the Museumplein", "Day 2 — Eye Filmmuseum on the IJ: free permanent collection, the café alone", "Day 3 — Foam Photography Museum: world-class shows in the canal belt"],
      ["Day 1 — Mauritshuis in The Hague: Girl with a Pearl Earring, intimate", "Day 2 — Museum Boijmans in Rotterdam: Dalí, Magritte, and Brueghel", "Day 3 — Kröller-Müller in the Hoge Veluwe: Van Gogh among the trees"],
    ]},
  ],
  spain: [
    { label: "Add dinner", variants: [
      ["Day 1 — El Celler de Can Roca: 45 min from Barcelona, world-class", "Day 2 — Sobrino de Botín in Madrid: world's oldest restaurant, suckling pig", "Day 3 — El Rinconcillo in Seville: oldest bar in the city, since 1670"],
      ["Day 1 — Tickets by Albert Adrià: avant-garde tapas, book months ahead", "Day 2 — DiverXO in Madrid: three Michelin stars, completely unclassifiable", "Day 3 — Bar El Comercio in Seville: counter lunch, sherry, salted almonds"],
      ["Day 1 — Bodega 1900: Adrià's vermouth bar and tinned-fish perfection", "Day 2 — Restaurante Lhardy in Madrid: since 1839, the cocido madrileño", "Day 3 — Taberna del Alabardero in Seville: Andalusian haute cuisine"],
    ]},
    { label: "Nightlife", variants: [
      ["Day 1 — Bar Marsella in Barcelona: 200-year-old absinthe bar in El Raval", "Day 2 — Joy Eslava in Madrid: disco in a 19th-century theatre since 1981", "Day 3 — La Cava del Patio in Seville: flamenco and sherry until 4am"],
      ["Day 1 — Sala Apolo in Barcelona: techno under a gilded cinema ceiling", "Day 2 — Café Central in Madrid: the Jazz Room, serious music since 1982", "Day 3 — El Garlochí in Seville: the most outrageous cocktail bar in Spain"],
      ["Day 1 — Razzmatazz in Barcelona: five clubs under one roof, all night", "Day 2 — Kapital in Madrid: seven floors of different music, rooftop terrace", "Day 3 — Antique Theatre in Seville: open-air, summer nights, jungle garden"],
    ]},
    { label: "Flamenco culture", variants: [
      ["Day 1 — Palau de la Música Catalana: the home of Catalan art music", "Day 2 — Corral de la Morería in Madrid: the oldest tablao, since 1956", "Day 3 — Casa de la Memoria in Seville: intimate, 90 minutes, haunting"],
      ["Day 1 — Tablao Cordobes on Las Ramblas: oldest show in Barcelona, 1970", "Day 2 — Cardamomo in Madrid: pure Andalusian flamenco, no tourists", "Day 3 — La Carbonería in Seville: free entry, tapas, the real thing"],
      ["Day 1 — Museo del Flamenco Cristina Hoyos in Seville: the history", "Day 2 — Amor de Dios dance school in Madrid: watch a live class", "Day 3 — El Palacio Andaluz in Seville: the grandest tablao in the city"],
    ]},
  ],
  turkey: [
    { label: "Add dinner", variants: [
      ["Day 1 — Mikla on the Marmara Pera rooftop: Scandi-Turkish, city at feet", "Day 2 — Asitane near Chora Church: Ottoman palace recipe reconstruction", "Day 3 — Neolokal at SALT Galata: modern Anatolian, superb wine list"],
      ["Day 1 — Karaköy Lokantası: fish dishes and raki near the Galata Bridge", "Day 2 — 360 Istanbul in Beyoğlu: rooftop cocktails and a city view", "Day 3 — Çukurcuma 49: courtyard meyhane, cold raki, excellent mezze"],
      ["Day 1 — Seven Hills: the Sultanahmet view is genuinely absurd", "Day 2 — Balıkçı Sabahattin near Arasta Bazaar: grilled fish, cash only", "Day 3 — Sunset aperitivo at the Istanbul Modern terrace on the Bosphorus"],
    ]},
    { label: "Ancient ruins", variants: [
      ["Day 1 — Ephesus: Library of Celsus, amphitheatre for 25,000, Terrace Houses", "Day 2 — Troy: nine layers of city, the replica horse, the diorama of war", "Day 3 — Pergamon: the acropolis above the modern city, steep and rewarding"],
      ["Day 1 — Aphrodisias: the best-preserved stadium in the entire ancient world", "Day 2 — Hierapolis and Pamukkale: travertine terraces and Roman spa pools", "Day 3 — Miletus: Thales' birthplace, the theatre above the now-silted bay"],
      ["Day 1 — Göbeklitepe: the 12,000-year-old temple, humanity's oldest known", "Day 2 — Nemrut Dağı: giant stone heads at 2,100m, dawn is the only moment", "Day 3 — Ani: the Armenian ghost city on the edge of a gorge and a border"],
    ]},
    { label: "Hammam & spice", variants: [
      ["Day 1 — Çemberlitaş Hamam: built 1584 by Sinan, still running perfectly", "Day 2 — Spice Bazaar in the morning: saffron, figs, baklava at Hafız Mustafa", "Day 3 — Galata Bedesten: old books, coins, swords, and antique carpets"],
      ["Day 1 — Kılıç Ali Paşa Hamam: the finest restoration, worth every lira", "Day 2 — Arasta Bazaar: curated crafts directly behind the Blue Mosque", "Day 3 — Old Büyük Bedesten in the Grand Bazaar: antiques and old silver"],
      ["Day 1 — Tarihi Çukurcuma Hamamı: neighbourhood bath in Beyoğlu hills", "Day 2 — Mısır Çarşısı at 8am: the spice merchants before the tourists arrive", "Day 3 — Iznik tile workshop: hand-paint your own Ottoman ceramic tile to keep"],
    ]},
  ],
  uae: [
    { label: "Add dinner", variants: [
      ["Day 1 — Zuma at DIFC: robata grill and Japanese izakaya, a Dubai icon", "Day 2 — Li Beirut at Jumeirah: Lebanese fine dining, oud and candlelight", "Day 3 — Ossiano at Atlantis: underwater dining, fish swimming above you"],
      ["Day 1 — Nobu at Atlantis: 30 years of perfection, the miso black cod", "Day 2 — Cipriani at Yas Marina: Italian classic against the Abu Dhabi skyline", "Day 3 — Hakkasan at Atlantis: Cantonese haute cuisine and late-night bar"],
      ["Day 1 — 11 Woodfire at DIFC: wood-fired vegetables and mezze, exceptional", "Day 2 — Talea by Antonio Guida: Italian fine dining at the Four Seasons", "Day 3 — Nine7One at the Palace Downtown: Burj Khalifa at eye level, at night"],
    ]},
    { label: "Luxury", variants: [
      ["Day 1 — Burj Al Arab helicopter transfer and the Skyview Bar at 200m", "Day 2 — Emirates Palace spa in Abu Dhabi: gold-flecked treatments", "Day 3 — Desert luxury camp: Bedouin tents, private pool, stars overhead"],
      ["Day 1 — Six Senses World residences tour and clifftop spa on the Palm", "Day 2 — Armani Hotel inside the Burj Khalifa: Giorgio's fingerprints everywhere", "Day 3 — Al Maha Desert Resort: oryx outside your window, infinity pool"],
      ["Day 1 — Four Seasons DIFC: afternoon tea with 40 varieties, marble and light", "Day 2 — Yas Viceroy Abu Dhabi: the F1 circuit runs under the hotel", "Day 3 — Private yacht charter on the Gulf at sunset, with a chef aboard"],
    ]},
    { label: "Desert adventure", variants: [
      ["Day 1 — Hatta mountain biking: red trails through the Hajar foothills", "Day 2 — Liwa Oasis: the Empty Quarter, tallest sand dunes on the planet", "Day 3 — Al Ain: the oasis city, the camel market, Jebel Hafeet at dusk"],
      ["Day 1 — Hot air balloon over the Dubai desert at sunrise", "Day 2 — Falconry experience in the desert with a certified handler", "Day 3 — Kayaking the Khor Kalba mangroves: flamingos and kingfishers"],
      ["Day 1 — Dune bashing in 4x4s, sandboarding, and a camel ride at camp", "Day 2 — Fossil Rock and wadi drive: a geological library in sandstone", "Day 3 — Overnight in a Bedouin camp: no light pollution, oud by the fire"],
    ]},
  ],
  "united-kingdom": [
    { label: "Add dinner", variants: [
      ["Day 1 — Rules in Covent Garden: London's oldest restaurant, est. 1798", "Day 2 — The Pump Room in Bath: Georgian elegance, fixed menus for lunch", "Day 3 — The Swan Hotel in Bibury: trout from the river, ale, garden table"],
      ["Day 1 — St. JOHN in Smithfield: bone marrow on toast, the original", "Day 2 — Menu Gordon Jones in Bath: six courses, no menu, no choice", "Day 3 — Wild Rabbit in Kingham: Tom Kerridge's perfect Cotswolds pub"],
      ["Day 1 — The Ledbury in Notting Hill: two Michelin stars in a terrace house", "Day 2 — Olive Tree in Bath: Michelin-starred in a Georgian townhouse", "Day 3 — Le Champignon Sauvage in Cheltenham: two stars for 37 years"],
    ]},
    { label: "Pub culture", variants: [
      ["Day 1 — The Lamb in Bloomsbury: wood-panelled, snob screens, very perfect", "Day 2 — The Star Inn in Bath: the smallest pub, four ales, no food, no nonsense", "Day 3 — The Plough at Kelmscott: William Morris's local, almost unchanged"],
      ["Day 1 — The Seven Stars near the Royal Courts: barristers and artists", "Day 2 — The Bell in Bath: best ales, oldest pub, Civil War connections", "Day 3 — The Churchill Arms in Kensington: hung with 10,000 different items"],
      ["Day 1 — The Anglesea Arms in Hammersmith: where John Cleese used to drink", "Day 2 — The Crystal Palace in Bath: Wetherspoon in a former city cinema", "Day 3 — The Fox at Oddington in the Cotswolds: low ceilings, log fire, food"],
    ]},
    { label: "Countryside", variants: [
      ["Day 1 — South Downs: the Seven Sisters chalk cliffs and a pub in Alfriston", "Day 2 — The Dales: Hawes market town and Hardraw Force waterfall", "Day 3 — Lake District: Grasmere for Wordsworth, Windermere by Victorian steamer"],
      ["Day 1 — Dartmoor: Hay Tor at dawn, Widecombe in the Moor, the open road", "Day 2 — Exmoor: Dunster Castle and the Exmoor ponies on the moorland", "Day 3 — North Yorkshire Moors: Goathland and the steam railway to Whitby"],
      ["Day 1 — Pembrokeshire Coast: Barafundle Bay, the finest beach in Wales", "Day 2 — Brecon Beacons: Pen y Fan in the clouds, sheep in every field", "Day 3 — Snowdonia: Llanberis pass and a rack railway to the summit"],
    ]},
  ],
  usa: [
    { label: "Add dinner", variants: [
      ["Day 1 — Le Bernardin in Midtown: Eric Ripert's seafood, New York's finest", "Day 2 — José Andrés at minibar in D.C.: 12 courses of pure invention", "Day 3 — Dooky Chase's in New Orleans: Leah Chase cooked for presidents"],
      ["Day 1 — Don Angie in the West Village: Italian-American and magnificent", "Day 2 — The Inn at Little Washington: Patrick O'Connell's five-star fantasy", "Day 3 — Commander's Palace in New Orleans: jazz brunch is the tradition"],
      ["Day 1 — Carbone in Greenwich Village: red-sauce Italian as high theatre", "Day 2 — Tail Up Goat in D.C.: Caribbean-influenced, superb natural wine list", "Day 3 — Galatoire's on Bourbon Street: the Friday lunch is entirely legendary"],
    ]},
    { label: "Road trip", variants: [
      ["Day 1 — Pacific Coast Highway: Monterey to Big Sur, the Bixby Bridge", "Day 2 — Route 66: Albuquerque to Flagstaff, the Blue Hole in Santa Rosa", "Day 3 — Blue Ridge Parkway: Asheville to Roanoke, foliage in October"],
      ["Day 1 — Highway 1 north: San Francisco to Mendocino, sea otters at Carmel", "Day 2 — The Loneliest Road (US-50): Ely to Austin, Nevada, silence and salt", "Day 3 — Natchez Trace Parkway: the antebellum South, mounds, no billboards"],
      ["Day 1 — Overseas Highway: Miami to Key West over the open water", "Day 2 — Going-to-the-Sun Road in Glacier: snow gates open late June only", "Day 3 — Beartooth Highway: the most beautiful drive in America, Montana"],
    ]},
    { label: "Food & jazz", variants: [
      ["Day 1 — Katz's Deli in New York, then Smalls Jazz Club in the Village", "Day 2 — Cochon de lait po'boy in New Orleans, then Preservation Hall at 8", "Day 3 — Deep dish at Lou Malnati's Chicago, blues at Buddy Guy's Legends"],
      ["Day 1 — Joe's Pizza in New York, then Village Vanguard at the 9pm set", "Day 2 — Muffuletta from Central Grocery, then Frenchmen Street after dark", "Day 3 — Gus's Famous Fried Chicken in Memphis, then Beale Street"],
      ["Day 1 — Barney Greengrass on the UWS, then Jazz at Lincoln Center", "Day 2 — Café Du Monde beignets, then the Spotted Cat on Magazine Street", "Day 3 — Prince's hot chicken in Nashville, then the Station Inn for bluegrass"],
    ]},
  ],
};


// ─── Helpers ──────────────────────────────────────────────────────────────────

const extractTime  = (a: string) => a.split(" — ")[0];
const extractPlace = (a: string) => {
  const after = a.split(" — ").slice(1).join(" — ");
  const place  = after.split(": ")[0].trim();
  return place.length > 28 ? place.slice(0, 26) + "…" : place;
};

// ─── Side panel card ──────────────────────────────────────────────────────────

function SideCard({ image, flag, name, subtitle, isActive, onClick }: {
  image: string; flag: string; name: string; subtitle: string; isActive: boolean; onClick: () => void;
}) {
  return (
    <motion.div
      className="relative overflow-hidden rounded-xl cursor-pointer flex-shrink-0"
      style={{ height: 70, border: `2px solid ${isActive ? C.espresso : "transparent"}`, boxShadow: isActive ? `0 0 0 1px ${C.espresso}` : "none" }}
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.15 }}
      onClick={onClick}
    >
      <img src={image} alt={name} className="w-full h-full object-cover" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(to right, rgba(42,31,24,0.82) 0%, rgba(42,31,24,0.4) 65%, transparent 100%)" }} />
      <div className="absolute inset-0 flex items-center px-3 gap-2.5">
        <span className="text-lg flex-shrink-0 drop-shadow">{flag}</span>
        <div className="min-w-0">
          <p className="text-white text-xs font-semibold truncate leading-tight">{name}</p>
          <p className="text-white/50 text-[10px] truncate">{subtitle}</p>
        </div>
        {isActive && <div className="ml-auto flex-shrink-0 w-1.5 h-1.5 rounded-full bg-white" />}
      </div>
    </motion.div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Page() {
  const [selectedId, setSelectedId] = useState<string>(CITIES[0].id);
  const [flipped,    setFlipped]    = useState(false);
  const [shimmer,    setShimmer]    = useState(false);
  const [destRemix,  setDestRemix]  = useState<{ btn: number; variant: number } | null>(null);
  const [activeTab,  setActiveTab]  = useState<TabType>("cities");

  // ── Scrollbar state ──
  const listRef   = useRef<HTMLDivElement>(null);
  const [listScrollTop, setListScrollTop] = useState(0);
  const isDragging  = useRef(false);
  const dragOrigin  = useRef({ y: 0, scrollTop: 0 });

  const handleListScroll = useCallback(() => {
    setListScrollTop(listRef.current?.scrollTop ?? 0);
  }, []);

  // Force thumb recompute after mount
  useEffect(() => { setListScrollTop(0); }, []);

  // Reset list scroll when switching tabs
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0;
    setListScrollTop(0);
  }, [activeTab]);

  // Global mouse drag for the thumb
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!isDragging.current || !listRef.current) return;
      const el = listRef.current;
      const dy = e.clientY - dragOrigin.current.y;
      const maxScroll = el.scrollHeight - el.clientHeight;
      const thumbRange = el.clientHeight * (1 - el.clientHeight / el.scrollHeight);
      el.scrollTop = Math.max(0, Math.min(maxScroll,
        dragOrigin.current.scrollTop + (dy / thumbRange) * maxScroll
      ));
    };
    const onUp = () => { isDragging.current = false; };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  const activeCard = (() => {
    const city = CITIES.find(c => c.id === selectedId);
    if (city) return { id: city.id, name: city.name, subtitle: city.country, flag: city.countryFlag, image: city.image, tagline: city.tagline };
    const country = COUNTRIES.find(c => c.id === selectedId);
    if (country) return { id: country.id, name: country.name, subtitle: "", flag: country.flag, image: country.image, tagline: country.tagline };
    return null;
  })();

  const handleSelect = (id: string) => {
    if (id === selectedId) { setFlipped(f => !f); return; }
    setSelectedId(id);
    setFlipped(false);
    setDestRemix(null);
  };

  const doDestRemix = (btnIndex: number) => {
    setDestRemix(prev => {
      if (prev?.btn === btnIndex) {
        // After cycling through all 3 variants, 4th tap returns to original
        const next = prev.variant + 1;
        return next >= 3 ? null : { btn: btnIndex, variant: next };
      }
      return { btn: btnIndex, variant: 0 };
    });
    setShimmer(true); setTimeout(() => setShimmer(false), 500);
  };

  const year = new Date().getFullYear();
  const listItems = activeTab === "cities" ? CITIES : COUNTRIES;

  // Thumb geometry (recomputed on every render triggered by listScrollTop)
  const thumbStyle = (() => {
    const el = listRef.current;
    if (!el || el.scrollHeight <= el.clientHeight) return null;
    const hPct = Math.max((el.clientHeight / el.scrollHeight) * 100, 18);
    const tPct = (el.scrollTop / (el.scrollHeight - el.clientHeight)) * (100 - hPct);
    return { height: `${hPct}%`, top: `${tPct}%` };
  })();

  return (
    <div style={{ background: C.bg }} className="min-h-screen flex flex-col">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,300;0,400;1,300;1,400&display=swap');`}</style>

      <div className="flex-1 flex flex-col justify-between max-w-5xl mx-auto px-4 w-full">
        {/* Header */}
        <header className="text-center pt-6 md:pt-12 pb-4 md:pb-8">
          <h1 className="text-3xl md:text-5xl font-light mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: C.espresso }}>
            The Postcard
          </h1>
          <p className="text-xs tracking-[0.28em] uppercase" style={{ color: C.muted }}>Generative Travel Itineraries</p>
        </header>

        {/* Main row */}
        <div className="flex flex-col md:flex-row gap-4 md:gap-6 md:justify-center md:items-start">

          {/* ── 3D Postcard ── */}
          <div className="postcard-wrapper" style={{ perspective: "1200px", position: "relative", width: 380, height: 520, flexShrink: 0 }}>
            <AnimatePresence>
              {shimmer && (
                <motion.div key="shimmer" className="absolute inset-0 rounded-2xl pointer-events-none z-10"
                  style={{ background: C.cream }}
                  initial={{ opacity: 0 }} animate={{ opacity: [0, 0.6, 0] }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}
                />
              )}
            </AnimatePresence>

            <motion.div
              style={{ transformStyle: "preserve-3d", position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.55, ease: "easeInOut" }}
            >
              {/* Front */}
              <div
                style={{ backfaceVisibility: "hidden", position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
                className="rounded-2xl overflow-hidden cursor-pointer select-none shadow-lg"
                onClick={() => setFlipped(true)}
              >
                <div className="relative" style={{ height: "70%" }}>
                  <AnimatePresence mode="wait">
                    <motion.img key={activeCard?.image}
                      src={activeCard?.image}
                      alt={activeCard?.name}
                      className="w-full h-full object-cover"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
                    />
                  </AnimatePresence>
                  <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, transparent 38%, rgba(25,16,10,0.72) 100%)" }} />
                  <div className="absolute bottom-3 left-4 text-xs tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.95)", fontFamily: "monospace", textShadow: "0 1px 4px rgba(0,0,0,0.7)" }}>
                    {activeCard?.name}{activeCard?.subtitle ? ` · ${activeCard.subtitle}` : ""}
                  </div>
                </div>
                <div className="flex flex-col justify-center items-center px-6" style={{ height: "30%", background: "#faf6f0" }}>
                  <AnimatePresence mode="wait">
                    <motion.p key={activeCard?.id} className="text-xl italic text-center leading-snug"
                      style={{ fontFamily: "'Playfair Display', Georgia, serif", color: "#3a2e26" }}
                      initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
                      {activeCard?.name}
                    </motion.p>
                  </AnimatePresence>
                  <p className="text-xs mt-1.5 tracking-wider" style={{ color: C.muted }}>
                    {activeCard?.tagline}
                  </p>
                  <motion.p
                    className="text-[11px] font-mono font-bold tracking-[0.18em] uppercase mt-2"
                    style={{ color: "#b05040" }}
                    animate={{ opacity: [0.6, 1, 0.6] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <span className="hidden md:inline">Click</span>
                    <span className="md:hidden">Tap</span>
                    {" "}to flip · see plan
                  </motion.p>
                </div>
              </div>

              {/* Back */}
              <div
                style={{ backfaceVisibility: "hidden", position: "absolute", top: 0, left: 0, right: 0, bottom: 0, transform: "rotateY(180deg)", background: "#faf6f0" }}
                className="rounded-2xl overflow-hidden cursor-pointer select-none shadow-lg"
                onClick={(e) => { if (!(e.target as HTMLElement).closest("button")) setFlipped(false); }}
              >
                {/* Stamp */}
                <div className="absolute top-4 right-4 w-14 h-16 flex flex-col items-center justify-center gap-0.5"
                  style={{ border: "2px solid #b05040", background: "#fff" }}>
                  <div className="absolute inset-0 opacity-15" style={{ backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 3px,#e8a090 3px,#e8a090 4px)" }} />
                  <span className="relative z-10 text-base" style={{ color: "#b05040" }}>✈</span>
                  <span className="relative z-10 text-[9px] font-bold font-mono" style={{ color: "#b05040" }}>{activeCard?.flag}</span>
                  <span className="relative z-10 text-[8px] font-mono" style={{ color: "#b05040" }}>47¢</span>
                </div>

                <div className="p-5 pr-20 h-full flex flex-col">
                  <p className="text-lg font-bold mb-0.5" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: C.espresso }}>
                    {activeCard?.name}
                  </p>
                  <p className="text-[10px] font-mono tracking-widest mb-3 uppercase" style={{ color: C.muted }}>Postcard · {year}</p>
                  <div className="mb-3" style={{ borderTop: `1px solid ${C.border}` }} />

                  {activeCard && (
                    <AnimatePresence mode="wait">
                      <motion.div key={`${activeCard.id}-${destRemix?.btn ?? "none"}-${destRemix?.variant ?? 0}`}
                        className="flex-1 flex flex-col overflow-hidden"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>

                        {/* Default view: compact 3-day plan */}
                        {!destRemix && (
                          <div className="flex flex-col gap-2.5 flex-1">
                            {(CONTENT[activeCard.id] ?? []).map((day, di) => (
                              <div key={di}>
                                <p className="text-[9px] font-mono tracking-[0.15em] uppercase mb-1" style={{ color: C.muted }}>{day.day}</p>
                                <div className="space-y-0.5">
                                  {day.activities.map((act, ai) => (
                                    <div key={ai} className="flex items-baseline gap-1.5">
                                      <span className="text-[9px] font-mono flex-shrink-0" style={{ color: C.muted }}>{extractTime(act)}</span>
                                      <span className="text-[11px] leading-tight truncate" style={{ color: C.espresso }}>{extractPlace(act)}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Remixed view: 3-line variant */}
                        {destRemix && (() => {
                          const btn = DEST_REMIX[activeCard.id]?.[destRemix.btn];
                          const lines = btn?.variants[destRemix.variant] ?? [];
                          return (
                            <div className="flex-1">
                              <p className="text-[9px] font-mono tracking-[0.15em] uppercase mb-3" style={{ color: C.muted }}>
                                {btn?.label}
                              </p>
                              <div className="space-y-3">
                                {lines.map((line, i) => (
                                  <div key={i} className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: "#b05040", opacity: 0.5 }} />
                                    <p className="text-[11px] leading-snug" style={{ color: C.espresso }}>{line}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })()}

                        {/* AI icon + remix buttons */}
                        <div className="mt-auto pt-3" style={{ borderTop: `1px solid ${C.border}` }}>
                          <div className="flex items-center gap-1.5 mb-2">
                            <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" style={{ color: C.muted, flexShrink: 0 }}>
                              <path d="M12 2l2.09 6.26L20 10l-5.91 1.74L12 18l-2.09-5.26L4 10l5.91-1.74z"/>
                            </svg>
                            <span className="text-[8px] font-mono tracking-[0.2em] uppercase" style={{ color: C.muted }}>AI Remix</span>
                            {destRemix && (
                              <button
                                onClick={(e) => { e.stopPropagation(); setDestRemix(null); }}
                                className="ml-auto text-[8px] font-mono tracking-wide transition-opacity hover:opacity-100"
                                style={{ color: C.muted, opacity: 0.7 }}
                              >
                                ↩ original
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            {(DEST_REMIX[activeCard.id] ?? []).map((btn, bi) => (
                              <motion.button key={bi} onClick={(e) => { e.stopPropagation(); doDestRemix(bi); }}
                                whileHover={{ scale: 1.04, backgroundColor: destRemix?.btn === bi ? "#1a1008" : C.tabBar }}
                                whileTap={{ scale: 0.97 }}
                                className="py-1.5 text-[8.5px] rounded-full border transition-colors font-sans text-center leading-tight"
                                style={{ background: destRemix?.btn === bi ? C.espresso : "transparent", borderColor: destRemix?.btn === bi ? C.espresso : C.border, color: destRemix?.btn === bi ? C.cream : C.muted }}>
                                {btn.label}
                              </motion.button>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          {/* ── Side panel ── */}
          <div className="flex flex-col gap-3 sidepanel-wrapper" style={{ width: 220 }}>
            <div className="flex rounded-full p-0.5" style={{ background: C.tabBar }}>
              {(["cities", "countries"] as TabType[]).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className="flex-1 py-1.5 rounded-full text-[10px] tracking-[0.15em] uppercase font-semibold transition-all"
                  style={{ background: activeTab === tab ? C.espresso : "transparent", color: activeTab === tab ? C.cream : C.muted }}>
                  {tab}
                </button>
              ))}
            </div>
            {/* List + gradient hint + custom scrollbar */}
            <div className="relative" style={{ paddingRight: 14 }}>
              {/* Scrollable list */}
              <div
                ref={listRef}
                onScroll={handleListScroll}
                className="flex flex-col gap-2 overflow-y-auto"
                style={{ maxHeight: 430, scrollbarWidth: "none" }}
              >
                <AnimatePresence mode="wait">
                  <motion.div key={activeTab} className="flex flex-col gap-2"
                    initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.18 }}>
                    {listItems.map(item => {
                      const isCity = "countryFlag" in item;
                      const city    = item as City;
                      const country = item as Country;
                      return (
                        <SideCard key={item.id}
                          image={item.image}
                          flag={isCity ? city.countryFlag : country.flag}
                          name={item.name}
                          subtitle={isCity ? city.country : country.tagline}
                          isActive={selectedId === item.id}
                          onClick={() => handleSelect(item.id)}
                        />
                      );
                    })}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bottom gradient — hints there are more cards below */}
              <div
                className="absolute bottom-0 left-0 pointer-events-none"
                style={{
                  right: 14,
                  height: 52,
                  background: `linear-gradient(to top, ${C.bg} 10%, transparent 100%)`,
                }}
              />

              {/* Custom scrollbar */}
              <div className="absolute top-0 right-0 bottom-0" style={{ width: 10 }}>
                {/* Track line */}
                <div
                  className="absolute top-2 bottom-2 rounded-full"
                  style={{ width: 1, left: "50%", transform: "translateX(-50%)", background: C.border }}
                />
                {/* Thumb */}
                {thumbStyle && (
                  <motion.div
                    className="absolute rounded-full"
                    style={{
                      width: 3,
                      left: "50%",
                      transform: "translateX(-50%)",
                      background: C.muted,
                      cursor: "grab",
                      ...thumbStyle,
                    }}
                    whileHover={{ scaleX: 1.8, backgroundColor: C.espresso }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      isDragging.current = true;
                      dragOrigin.current = {
                        y: e.clientY,
                        scrollTop: listRef.current?.scrollTop ?? 0,
                      };
                    }}
                  />
                )}
              </div>
            </div>

            {/* More coming */}
            <div className="flex items-center gap-2 pt-1">
              <div className="flex-1 h-px" style={{ background: C.border }} />
              <p className="text-[8px] font-mono tracking-[0.2em] uppercase whitespace-nowrap" style={{ color: C.muted }}>
                More destinations coming
              </p>
              <div className="flex-1 h-px" style={{ background: C.border }} />
            </div>
          </div>
        </div>

        {/* Bottom hint — part of flow, balanced with header */}
        <footer className="text-center py-4 md:py-8">
          <p className="text-xs tracking-[0.28em] uppercase" style={{ color: C.muted }}>
            {selectedId ? "Tap card to flip · tap a mood to remix" : "Select a destination · tap the card to reveal its itinerary"}
          </p>
        </footer>
      </div>
    </div>
  );
}
