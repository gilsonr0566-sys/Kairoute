# Every button pressed (live app)

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/. 2027-01-01 05:49 UTC.

| | |
|---|---|
| Presses made (real touch, one at a time, app put back before each) | 33505 |
| Different controls pressed | 28441 |
| Screens walked (trip x size x screen) | 176 |
| Presses that broke a rule | 589 in 233 classes |
| Greyed-out controls seen (cannot be pressed) | 644 |
| Action names in the app | 184 |
| ... pressed at least once | 123 |
| ... NOT PRESSED | 61 |
| ... cannot be pressed in a test (reason given below) | 0 |

## Trips and sizes

| Trip | Size | Presses | With a failure | Minutes |
|---|---|---|---|---|
| The example trip on a port day, 10:40 am, ashore in Heraklion (countdown, live controls) | phone | 2777 | 52 | 343 |
| The example trip on a port day, 10:40 am, ashore in Heraklion (countdown, live controls) | tablet | 2784 | 31 | 432 |
| The example trip: 21 days, cruise port days, a train day, flights (before the trip) | phone | 5362 | 115 | 1087 |
| The example trip: 21 days, cruise port days, a train day, flights (before the trip) | tablet | 4691 | 61 | 1055 |
| First open, no trip yet (intro, new trip steps, example offer) | phone | 667 | 5 | 130 |
| First open, no trip yet (intro, new trip steps, example offer) | tablet | 685 | 12 | 109 |
| Group trip: the example trip shared as a group (owner) | phone | 6246 | 121 | 1204 |
| Group trip: the example trip shared as a group (owner) | tablet | 6928 | 94 | 1171 |
| Links the app offers | phone | 0 | 1 | 0 |
| Odd and empty input: no place, no date, sea day alone, very long and marked-up names, impossible times | phone | 1682 | 53 | 48 |
| Odd and empty input: no place, no date, sea day alone, very long and marked-up names, impossible times | tablet | 1683 | 44 | 46 |

## Failures, one line per class

| Rule | Control | What happened | Seen | Where |
|---|---|---|---|---|
| COVERED | "All" | a finger cannot reach it: div.meter "Visits 2 h 45 min · Lunch 20 min · Walki" lies over it | 2x, phone | example: Choose sights, arrival by flight day (Athens); Choose sights, land day (Athens) |
| COVERED | "Must-sees" | a finger cannot reach it: div.meter "Visits 2 h 45 min · Lunch 20 min · Walki" lies over it | 2x, phone | example: Choose sights, arrival by flight day (Athens); Choose sights, embark day (Athens) |
| COVERED | "Local favorites" | a finger cannot reach it: div.meter "Walking and rides 1 h 9 min Nothing pick" lies over it | 2x, phone | example: Choose sights, embark day (Athens); Choose sights, land day (Athens) |
| COVERED | "Home" (lobby) | a finger cannot reach it: b "Jul 3" lies over it | 1x, phone | example: Choose sights, arrival by flight day (Athens) |
| COVERED | "Famous" | a finger cannot reach it: div.meter "Visits 2 h 35 min · Lunch 1 h · Walking " lies over it | 1x, phone | example: Choose sights, arrival by flight day (Athens) |
| DEAD | "Show where I am on the map" | nothing a traveler can see, hear or get happened | 35x, phone+tablet | during, example, first, group, odd: Day plan, port (today) day (Heraklion); Guide, land day (Athens); Trip (+15) after Jun 30 · Athens |
| DEAD | "Zoom out" | nothing a traveler can see, hear or get happened | 30x, phone+tablet | during, example, first, group, odd: Day plan, port (today) day (Heraklion); Trip; Day plan, arrival by flight day (Athens) (+12) after Jun 30 · Athens |
| DEAD | "Zoom in" | nothing a traveler can see, hear or get happened | 27x, phone+tablet | during, example, first, group, odd: Day plan, port (today) day (Heraklion); Trip; Guide, sea day (At sea) (+11) after Jun 30 · Athens |
| DEAD | "Build the guide" (gen) | nothing a traveler can see, hear or get happened | 16x, phone+tablet | odd: Guide, land day (no place); Trip; Tour, land day (no place) (+5) |
| DEAD | "Move Lunch: drag, or use the up and down" | nothing a traveler can see, hear or get happened | 9x, phone+tablet | example, group: Day plan, arrival by flight day (Athens); Day plan, land day (Athens); Day plan, arrival by ship day (Barcelona) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Build the guides for A very long name th" (genall) | nothing a traveler can see, hear or get happened | 9x, phone+tablet | odd: Trip; Tour, sea day (At sea); Day plan, sea day (At sea) (+2) after Build the guides for all 5 places |
| DEAD | "See photos" | nothing a traveler can see, hear or get happened | 5x, phone+tablet | example, group: Guide, arrival by ship day (Barcelona); Guide, port day (Heraklion); Guide, sea day (At sea) (+1) after Hours, tickets and photo tips |
| DEAD | "Book tickets ↗" | nothing a traveler can see, hear or get happened | 5x, phone+tablet | example, first, group: Day plan, arrival by flight day (Athens); Day plan, land day (Athens); First open (+1) after Jul 15 · Barcelona |
| DEAD | "The story" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Guide, arrival by train day (Madrid); Guide, arrival by flight day (Athens); Guide, sea day (At sea) |
| DEAD | "Move Temple of Olympian Zeus and Hadrian" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, arrival by flight day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Ticket site ↗" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, first, group: Day plan, land day (Athens); First open; Day plan, sea day (At sea) after Jul 15 · Barcelona > Mark booked |
| DEAD | "Move Agia Ekaterini (St Catherine's Chur" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Plaka and Anafiotika: drag, or use " | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "How you leave Lisbon to go home" | nothing a traveler can see, hear or get happened | 3x, phone+tablet | during, odd: Tour, port (today) day (Heraklion); Home after kairoute > Plan a new trip > Personalize first |
| DEAD | "Move Monastiraki and the flea market: dr" | nothing a traveler can see, hear or get happened | 3x, phone+tablet | example, group: Day plan, arrival by flight day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Acropolis and Parthenon: drag, or u" | nothing a traveler can see, hear or get happened | 3x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Athens Cathedral and the Little Met" | nothing a traveler can see, hear or get happened | 3x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Areopagus (Mars Hill): drag, or use" | nothing a traveler can see, hear or get happened | 3x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Acropolis promenade (Dionysiou Areo" | nothing a traveler can see, hear or get happened | 3x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Ancient Agora: drag, or use the up " | nothing a traveler can see, hear or get happened | 3x, tablet+phone | example, group: Day plan, arrival by flight day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Taxi or car · about 17 min" | nothing a traveler can see, hear or get happened | 3x, phone+tablet | group: Day plan, land day (Athens); Day plan, sea day (At sea) after Jul 3 · Athens > Walk · 55 min |
| DEAD | "Official site ↗" | nothing a traveler can see, hear or get happened | 3x, phone+tablet | group: Guide, sea day (At sea); Guide, arrival by flight day (Athens); Guide, departure day (Barcelona) after Jun 30 · Athens > Hours, tickets and photo tips |
| DEAD | "‹" (prevday) | nothing a traveler can see, hear or get happened | 3x, tablet | odd: Guide, land day (no place); Day plan, land day (no place); Choose sights, land day (no place) |
| DEAD | "Athenian Agora / American School of Clas" | nothing a traveler can see, hear or get happened | 2x, phone+tablet | example: Guide, arrival by flight day (Athens) after How we know > 1 Panagia Kapnikarea |
| DEAD | "Compare" | nothing a traveler can see, hear or get happened | 2x, phone+tablet | example: Day plan, port day (Heraklion); Day plan, embark day (Athens) after More about today > Ship's tour vs Kairoute |
| DEAD | "Fill them in" | nothing a traveler can see, hear or get happened | 2x, tablet+phone | example, odd: Home after Plan a new trip > Personalize first |
| DEAD | "How you get to Lisbon" | nothing a traveler can see, hear or get happened | 2x, tablet | example, odd: Home after Plan a new trip > Personalize first |
| DEAD | "★" (raterow) | nothing a traveler can see, hear or get happened | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 3 · Athens |
| DEAD | "2 Classical Athens" | nothing a traveler can see, hear or get happened | 1x, phone | during: Guide, port (today) day (Heraklion) after Jul 2 · Athens > 3 Monastiraki and the flea market |
| DEAD | "Metro M2 · 49 min" | nothing a traveler can see, hear or get happened | 1x, tablet | during: Home after Continue trip > Jul 2 · Athens |
| DEAD | "Your journal · ★★★★★" | nothing a traveler can see, hear or get happened | 1x, phone | example: Guide, land day (Athens) after Your journal > ★ |
| DEAD | "Your journal · ★★" | nothing a traveler can see, hear or get happened | 1x, phone | example: Guide, land day (Athens) after Your journal > ★ |
| DEAD | "Pick Historic Centre of Naples" | nothing a traveler can see, hear or get happened | 1x, phone | example: Guide, land day (Athens) after Jul 10 · At sea > Jul 12 Naples > Choose sights |
| DEAD | "Lukumades Honey doughnuts · 0.2 mi from " | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, arrival by flight day (Athens) after Change lunch > 12:00 pm |
| DEAD | "Kuzina Modern Greek · 0.1 mi from Ancien" | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, arrival by flight day (Athens) after Change lunch > 12:00 pm |
| DEAD | "Move El Born Centre de Cultura: drag, or" | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Santa Maria del Mar: drag, or use t" | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Gothic Quarter & Cathedral: drag, o" | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move La Rambla & La Boqueria market: dra" | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Palau de la Música Catalana: drag, " | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Museu Picasso: drag, or use the up " | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Taxi or car · about 1 h 52 min" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 13  |
| DEAD | "Taxi or car · about 16 min" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Day plan, arrival by flight day (Athens) after Jul 3 · Athens > Route and traffic in Google Maps |
| DEAD | "Mirch Indian · 0.1 mi from Monastiraki a" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Day plan, arrival by flight day (Athens) after Change lunch > 12:30 pm |
| DEAD | "Add Platonic Academy" (fitadd) | nothing a traveler can see, hear or get happened | 1x, tablet | example: Choose sights, arrival by flight day (Athens) after Pick Platonic Academy |
| DEAD | "Walk · 1 h 7 min" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Day plan, land day (Athens) after More > ✨ Suggest my tour |
| DEAD | "Taxi or car · about 13 min" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Day plan, land day (Athens) after Jul 20 · Madrid > Taxi or car · about 16 min |
| DEAD | "Diporto Old Athens taverna · 0.3 mi from" | nothing a traveler can see, hear or get happened | 1x, phone | group: Day plan, arrival by flight day (Athens) after Change lunch > 12:30 pm |
| DEAD | "6 St Peter's Basilica" | nothing a traveler can see, hear or get happened | 1x, phone | group: Guide, port day (Heraklion) after Jul 13 · Rome |
| DEAD | "2 Chocolatería San Ginés" | nothing a traveler can see, hear or get happened | 1x, phone | group: Guide, land day (Athens) after Jul 18 · Madrid |
| DEAD | "BACK BY all aboard 4:30 pm 3:45 pm" | nothing a traveler can see, hear or get happened | 1x, phone | group: Guide, land day (Athens) after Jul 5 · Heraklion |
| DEAD | "Your journal · ★" | nothing a traveler can see, hear or get happened | 1x, phone | group: Guide, sea day (At sea) after Jun 30 · Athens > Your journal > ★ |
| DEAD | "Move Gran Vía: drag, or use the up and d" | nothing a traveler can see, hear or get happened | 1x, phone | group: Day plan, arrival by train day (Madrid) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Taxi or car · about 15 min" | nothing a traveler can see, hear or get happened | 1x, tablet | group: Day plan, land day (Athens) after Jul 19 · Madrid > Train C10 · 48 min |
| DEAD | "Book tickets ↗" | nothing a traveler can see, hear or get happened | 1x, tablet | group: Guide, departure day (Barcelona) after Hours, tickets and photo tips |
| DEAD | "6 Trevi Fountain" | nothing a traveler can see, hear or get happened | 1x, tablet | group: Guide, sea day (At sea) after Jul 13 · Rome |
| DEAD | "2 Royal Palace" | nothing a traveler can see, hear or get happened | 1x, tablet | group: Guide, arrival by train day (Madrid) after Jul 19 · Madrid |
| DEAD | "Pause" (offstop) | nothing a traveler can see, hear or get happened | 1x, phone | odd: Trip after Download for offline |
| ERROR | "Clara (Woman, American, warm) Maya (Woma" | the press itself failed: page.evaluate: TypeError: Cannot read properties of null (reading 'focus') | 1x, tablet | example: Tour, embark day (Athens) after Let's go > I'm here |
| JUMP | 2 controls, e.g. "★" | things on the screen moved 316 px down under the finger at once: "Welcome to the Agora, the heart of ancient Athens." (303 px) came in above it | 12x, phone | example, group: Guide, arrival by flight day (Athens) after Your journal |
| JUMP | "Fill them in" | the app scrolled the screen by itself, 662 px up under the finger at once (scrollIntoView in H.; focus in H.) | 11x, phone+tablet | during, example, first, group, odd: Home; Tour, port (today) day (Heraklion); First open (+1) after Plan a new trip > Personalize first |
| JUMP | "How you leave Lisbon to go home" | the app scrolled the screen by itself, 950 px up under the finger at once (scrollIntoView in H.; focus in H.) | 10x, phone+tablet | during, example, first, group, odd: Home; Tour, port (today) day (Heraklion); First open (+1) after Plan a new trip > Personalize first |
| JUMP | "Try again" (gen) | the app scrolled the screen by itself, 215 px down under the finger at once (scrollBy in window. < run < render; scrollTo in window. < toTop < guideNoAI) | 10x, phone+tablet | odd: Guide, land day (no place); Guide, port day (A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on); Day plan, land day (no place) (+3) after Mar 4 · A very long name that goes on and on A very long nam |
| JUMP | "How you get to Lisbon" | the app scrolled the screen by itself, 694 px up under the finger at once (scrollIntoView in H.; focus in H.) | 9x, phone+tablet | during, example, first, group, odd: Home; Tour, port (today) day (Heraklion); First open (+1) after Plan a new trip > Personalize first |
| JUMP | 1 controls, e.g. "Remove the day" (dmremoveyes) | things on the screen moved 216 px down under the finger at once: "Still needed for your plan: 1 Each day is planned " (157 px) came in above it | 9x, tablet | during, example, group: Trip; Day plan, port (today) day (Heraklion); Guide, port (today) day (Heraklion) (+4) after ✕ Remove this day |
| JUMP | "Your journal · ★" | the app scrolled the screen by itself, 177 px down under the finger at once | 9x, phone+tablet | example, group: Guide, land day (Athens); Guide, arrival by ship day (Barcelona); Guide, arrival by train day (Madrid) (+2) after Your journal > ★ |
| JUMP | "Your journal · ★★★★" | the app scrolled the screen by itself, 177 px down under the finger at once | 8x, phone+tablet | example, group: Guide, land day (Athens); Guide, arrival by ship day (Barcelona); Guide, arrival by train day (Madrid) (+1) after Your journal > ★ |
| JUMP | "Your journal · ★★" | the app scrolled the screen by itself, 177 px down under the finger at once | 8x, phone+tablet | example, group: Guide, land day (Athens); Guide, arrival by ship day (Barcelona); Guide, arrival by train day (Madrid) (+2) after Your journal > ★ |
| JUMP | "Memory video" (memmake) | the app scrolled the screen by itself, 128 px up under the finger at once (scrollBy in window. < run < render; scrollBy in window. < run < https) | 7x, phone | during, group: Home; Guide, port (today) day (Heraklion); Guide, embark day (Athens) (+4) after Continue trip > Journal |
| JUMP | "★" (raterow) | the app scrolled the screen by itself, 63 px down under the finger at once (scrollBy in window. < run < render; scrollBy in window. < run < https) | 7x, phone | during: Day plan, port (today) day (Heraklion) after Jun 30 · Athens |
| JUMP | "Your journal · ★★★★★" | the app scrolled the screen by itself, 177 px down under the finger at once | 7x, phone+tablet | example, group: Guide, land day (Athens); Guide, arrival by ship day (Barcelona); Guide, arrival by train day (Madrid) after Your journal > ★ |
| JUMP | "Your journal · ★★★" | the app scrolled the screen by itself, 177 px down under the finger at once | 7x, phone+tablet | example, group: Guide, land day (Athens); Guide, arrival by ship day (Barcelona); Guide, arrival by train day (Madrid) after Your journal > ★ |
| JUMP | 2 controls, e.g. "Taxi or car · about 1 h 20 min" | things on the screen moved 83 px up under the finger at once: "Getting around, costs and local words Getting arou" (79 px) went away above it | 5x, tablet | example, group: Day plan, arrival by flight day (Athens); Day plan, land day (Athens); Day plan, departure day (Barcelona) (+1) after Jul 17 · Barcelona > Train R5 + 2 changes · 2 h 10 min |
| JUMP | "Walk · 51 min" | the app scrolled the screen by itself, 544 px up under the finger at once (scrollBy in window. < run < render) | 4x, phone+tablet | during, group: Day plan, port (today) day (Heraklion); Day plan, arrival by train day (Madrid) after Jul 3 · Athens |
| JUMP | 1 controls, e.g. "★" | things on the screen moved 250 px up under the finger at once: "Wikipedia: Ancient Agora of AthensAmerican School " (256 px) went away above it | 4x, phone | example, group: Guide, arrival by flight day (Athens) after Your journal |
| JUMP | 1 controls, e.g. "Mar 3 ↘ At sea Arriving · Flight arrives" | things on the screen moved 70 px up under the finger at once: "When your flight lands in At sea (Wed Mar 3)" (60 px) went away above it | 4x, phone | odd: Guide, sea day (At sea); Tour, sea day (At sea); Day plan, sea day (At sea) (+1) after Lock this day > Download for offline > Sightseeing from my h |
| JUMP | 1 controls, e.g. "Mar 3 ⚓ At sea Boarding · All aboard (ti" | things on the screen moved 70 px up under the finger at once: "All-aboard time on boarding day in At sea (Wed Mar" (60 px) went away above it | 4x, phone | odd: Guide, sea day (At sea); Tour, sea day (At sea); Day plan, sea day (At sea) (+1) after Lock this day > Download for offline > Sightseeing from my h |
| JUMP | 1 controls, e.g. "Mar 3 ⚓ At sea In port · Ashore (time no" | things on the screen moved 70 px up under the finger at once: "The ship's arrival and all-aboard times in At sea " (60 px) went away above it | 4x, phone | odd: Guide, sea day (At sea); Tour, sea day (At sea); Day plan, sea day (At sea) (+1) after Lock this day > Download for offline > Sightseeing from my h |
| JUMP | "✎ Rename" (daytitle) | things on the screen moved 191 px down under the finger at once | 3x, phone | odd: Guide, port day (A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on); Tour, port day (A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on); Day plan, port day (A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on) |
| JUMP | 3 controls, e.g. "Light 2½ h" (daylen) | things on the screen moved 55 px down under the finger at once: "Choose sights🧭 Get there More Plan this day ✨ Sug" (55 px) came in above it | 3x, tablet | odd: Day plan, land day (no place) after Mar 2 · Lisbon > Build the Lisbon guide > 9:00 am–9:00 am 0  |
| JUMP | "Make my storybook" | the app scrolled the screen by itself, 73 px up under the finger at once (scrollBy in window. < run < render; scrollBy in window. < run < https) | 2x, phone | during: Home; Guide, port (today) day (Heraklion) after Continue trip > Journal |
| JUMP | 1 controls, e.g. "Taxi or car · about 1 h 20 min" | things on the screen moved 230 px up under the finger at once: "Use Ctrl + scroll to zoom the mapUse two fingers t" (260 px) went away above it | 2x, phone | example, group: Day plan, arrival by flight day (Athens); Day plan, embark day (Athens) after Jul 17 · Barcelona > Train R5 + 2 changes · 2 h 10 min |
| JUMP | "Bus · 1 h 55 min" | things on the screen moved 1046 px up under the finger at once | 2x, phone | example, group: Day plan, arrival by flight day (Athens); Day plan, embark day (Athens) after Jul 17 · Barcelona > Train R5 + 2 changes · 2 h 10 min |
| JUMP | "★" | the app scrolled the screen by itself, 1849 px down under the finger at once (scrollTo in window. < toTop) | 2x, phone | example, group: Guide, arrival by flight day (Athens) after Your journal |
| JUMP | "Mark booked" (tixdone) | things on the screen moved 898 px down under the finger at once | 2x, phone+tablet | group: Trip; Guide, arrival by flight day (Athens) after + Add a port day > Build the guide > Jul 2 · Athens |
| JUMP | "Walk · 1 h 4 min" | the app scrolled the screen by itself, 3445 px down under the finger at once (scrollTo in window. < toTop) | 2x, phone+tablet | group: Day plan, land day (Athens) after More > ✨ Suggest my tour |
| JUMP | 1 controls, e.g. "Taxi or car · about 12 min" | things on the screen moved 92 px up under the finger at once: "Lunch at GH Attikos is a place to eat on the map b" (96 px) went away above it | 1x, phone | during: Home after Continue trip > Jul 2 · Athens |
| JUMP | 1 controls, e.g. "Let's go" (tournext) | things on the screen moved 59 px down under the finger at once: "Tour · Heraklion · Jul 5 Step 2 of 8 · planned for" (58 px) came in above it | 1x, phone | during: Tour, port (today) day (Heraklion) |
| JUMP | "Taxi or car · about 12 min · leave by 5:" | the app scrolled the screen by itself, 83 px down under the finger once the screen settled (scrollBy in window. < run < render; scrollBy in window. < run < http | 1x, phone | during: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 6 · |
| JUMP | 1 controls, e.g. "Walk · 30 min" | things on the screen moved 390 px down under the finger at once: "Metro M2 · 35 min · 1.5 miWalk 15 min to Akropoli," (395 px) came in above it | 1x, phone | during: Trip after Jul 5 ⚓ Heraklion In port · Ashore 7:00 am, all aboard 4:30  |
| JUMP | 1 controls, e.g. "Metro L5, Sagrada Família to Sant Pau / " | things on the screen moved 170 px down under the finger once the screen settled: "9:00 am–6:00 pm9 h ✎ 5sights 3.0 miwalking Choose " (121 px) came in above it | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 16 · Barcelona |
| JUMP | "Walk · 59 min" | the app scrolled the screen by itself, 163 px up under the finger at once (scrollBy in window. < run < render; scrollBy in window. < run < https) | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 18 · Barcelona |
| JUMP | "Your hotel in Heraklion" (needgo) | things on the screen moved 60 px down under the finger at once | 1x, phone | during: Day plan, port (today) day (Heraklion) after Trip > + Add a day |
| JUMP | 1 controls, e.g. "Taxi or car · about 1 h 20 min" | things on the screen moved 124 px up under the finger at once: "Walk 1 min to Catalunya. Metro L1, Catalunya to Es" (127 px) went away above it | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 17 · Barcelona > Metro L1, Catalunya to Espanya, then Tr |
| JUMP | "Taxi or car · about 14 min" | the app scrolled the screen by itself, 62 px down under the finger at once (scrollBy in window. < run < render) | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jun 30 · Athens > ★ |
| JUMP | 1 controls, e.g. "Jul 5 ↘ Heraklion Arriving · Flight arri" | things on the screen moved 116 px up under the finger at once: "When your flight lands in Heraklion (Mon Jul 5)You" (152 px) went away above it | 1x, phone | during: Guide, port (today) day (Heraklion) after Trip > Sightseeing from my hotel Arriving (flight, train or  |
| JUMP | 1 controls, e.g. "Airport express bus · about 1 h 5 min · " | things on the screen moved 404 px down under the finger at once: "S1E 2 mi N WalkBus■ Hotel" (408 px) came in above it | 1x, tablet | during: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 20  |
| JUMP | 1 controls, e.g. "Taxi or car · about 18 min" | things on the screen moved 52 px up under the finger once the screen settled: "✓The day fits, with travel, meals and lines allowe" (55 px) went away above it | 1x, tablet | during: Day plan, port (today) day (Heraklion) after Jul 16 · Barcelona |
| JUMP | "Walk · 32 min" | things on the screen moved 1000 px up under the finger at once | 1x, tablet | during: Day plan, port (today) day (Heraklion) after Jul 2 · Athens > Metro M3, Syntagma to Evangelismos · about  |
| JUMP | 1 controls, e.g. "Taxi or car · about 17 min" | things on the screen moved 64 px up under the finger at once: "Tram Line 28, Municipio to Brasile / Imbarchi Caro" (77 px) went away above it | 1x, tablet | during: Guide, port (today) day (Heraklion) after Jul 10 · At sea > Open the day plan |
| JUMP | "Pick Amalfi" | things on the screen moved 3465 px up under the finger once the screen settled | 1x, phone | example: Guide, land day (Athens) after Jul 10 · At sea > Jul 12 Naples > Choose sights |
| JUMP | 1 controls, e.g. "Metro · 1 h 9 min" | things on the screen moved 66 px up under the finger at once: "Panagia Kapnikarea: Shoot from a few meters up Erm" (66 px) went away above it | 1x, phone | example: Day plan, arrival by flight day (Athens) |
| JUMP | "Panagia Paraportiani church" | the app scrolled the screen by itself, 1372 px down under the finger at once (scrollTo in window. < toTop) | 1x, phone | example: Day plan, arrival by flight day (Athens) after Jul 8 · Mykonos |
| JUMP | "Walking route in Google Maps" | things on the screen moved 872 px up under the finger once the screen settled | 1x, phone | example: Day plan, embark day (Athens) after 📅 Add reminders to my calendar |
| JUMP | "Walk · 39 min" | things on the screen moved 1158 px up under the finger at once | 1x, phone | example: Day plan, land day (Athens) after Jul 2 · Athens > Book tickets ↗ |
| JUMP | "Taxi or car · about 12 min" | things on the screen moved 422 px up under the finger at once | 1x, phone | example: Day plan, land day (Athens) after Jul 19 · Madrid > Train C10 · 48 min |
| JUMP | "Ship's tour vs Kairoute · save about $6" | the app scrolled the screen by itself, 137 px down under the finger at once | 1x, phone | example: Day plan, port day (Heraklion) after More about today > Ship's tour vs Kairoute > Compare |
| JUMP | "Money, manners and safety" | things on the screen moved 321 px down under the finger at once | 1x, phone | example: Choose sights, land day (Athens) after Jul 10 · At sea |
| JUMP | 1 controls, e.g. "Local words · Italian" | things on the screen moved 525 px down under the finger at once: "Go deeper: the Bible and churchesSant'EustochiaThe" (452 px) came in above it | 1x, phone | example: Choose sights, land day (Athens) after Jul 10 · At sea |
| JUMP | 1 controls, e.g. "Airport express bus · about 1 h 5 min · " | things on the screen moved 189 px down under the finger at once: "Walk · 19 min · 0.7 miUphill: about 30 m of climb," (208 px) came in above it | 1x, tablet | example: Day plan, land day (Athens) after Jul 20 · Madrid |
| JUMP | "Find official tickets ↗" | things on the screen moved 1358 px up under the finger at once | 1x, tablet | example: Day plan, land day (Athens) after Jul 12 · Naples |
| JUMP | "Taxi or car · about 13 min" | things on the screen moved 64 px down under the finger at once | 1x, tablet | example: Day plan, land day (Athens) after Jul 20 · Madrid > Taxi or car · about 16 min |
| JUMP | 1 controls, e.g. "Taxi or car · about 17 min" | things on the screen moved 107 px up under the finger at once: "Trains, buses and boats for this ride haven't come" (106 px) went away above it | 1x, phone | group: Day plan, arrival by flight day (Athens) after Jul 3 · Athens |
| JUMP | "Lyceum" | things on the screen moved 865 px up under the finger at once | 1x, phone | group: Day plan, arrival by flight day (Athens) after Jul 2 · Athens |
| JUMP | 1 controls, e.g. "Walk · 33 min" | things on the screen moved 703 px up under the finger once the screen settled: "✓All 9 stops are named by at least two independent" (572 px) went away above it | 1x, phone | group: Day plan, arrival by flight day (Athens) after Jul 12 · Naples |
| JUMP | "▶ Play" | the app scrolled the screen by itself, 154 px down under the finger at once (scrollBy in window. < run < render; scrollBy in window. < run < https) | 1x, phone | group: Guide, arrival by flight day (Athens) after Jul 13 · Rome > 6 St Peter's Basilica |
| JUMP | "Entrance fee not included · more" | things on the screen moved 253 px up under the finger at once | 1x, phone | group: Guide, arrival by flight day (Athens) after Jul 10 · At sea > Jul 12 Naples > Open the day plan |
| JUMP | 1 controls, e.g. "Taxi or car · about 14 min" | things on the screen moved 135 px down under the finger at once: "Walk · 17 min · 0.7 miWalk · 17 minTaxi or car · a" (143 px) came in above it | 1x, phone | group: Day plan, port day (Heraklion) after Jul 13 · Rome |
| JUMP | "Jul 5 ↗ Heraklion Leaving · Flight leave" | things on the screen moved 116 px up under the finger at once | 1x, phone | group: Guide, port day (Heraklion) after Trip > Sightseeing from my hotel Arriving (flight, train or  |
| JUMP | 1 controls, e.g. "Jul 5 ↘ Heraklion Arriving · Flight arri" | things on the screen moved 116 px up under the finger at once: "!Not ready for offline yetDownload for offline" (84 px) went away above it | 1x, phone | group: Guide, port day (Heraklion) after Trip > Sightseeing from my hotel Arriving (flight, train or  |
| JUMP | 1 controls, e.g. "Panagia Kapnikarea" | things on the screen moved 270 px up under the finger at once: "Lunch at Eteroclite bistro is a place to eat on th" (264 px) went away above it | 1x, phone | group: Day plan, arrival by train day (Madrid) after Jul 4 · Athens |
| JUMP | 1 controls, e.g. "Train · 1 h 29 min · leave by 5:05 pm" | things on the screen moved 141 px up under the finger once the screen settled: "€233getting around≈ $246 Tap to add what you spent" (135 px) went away above it | 1x, phone | group: Day plan, embark day (Athens) after Jul 13 · Rome |
| JUMP | 1 controls, e.g. "Taxi or car · about 1 h 20 min" | things on the screen moved 62 px up under the finger at once: "Metro L1, Catalunya to Espanya, then Train R5, Bar" (77 px) went away above it | 1x, tablet | group: Day plan, arrival by flight day (Athens) after Jul 17 · Barcelona > Metro L1, Catalunya to Espanya, then Tr |
| JUMP | "Route and traffic in Google Maps" | things on the screen moved 1220 px up under the finger once the screen settled | 1x, tablet | group: Guide, arrival by flight day (Athens) after Jul 10 · At sea > Jul 12 Naples > Open the day plan |
| JUMP | 1 controls, e.g. "Walk · 45 min" | things on the screen moved 350 px up under the finger at once: "Arrive9:00 amLeave9:40 am2 Sansevero Chapel (Veile" (324 px) went away above it | 1x, tablet | group: Guide, arrival by flight day (Athens) after Jul 10 · At sea > Jul 12 Naples > Open the day plan |
| JUMP | 1 controls, e.g. "Dinner: why here" | things on the screen moved 106 px down under the finger at once: "Sunrise6:07 amMorning gold6:07 am–6:46 amEvening g" (96 px) came in above it | 1x, tablet | group: Day plan, land day (Athens) |
| JUMP | 1 controls, e.g. "Build the Vienna guide" (gen) | things on the screen moved 55 px down under the finger at once: "Finding Vienna in travel guides and maps…" (41 px) came in above it | 1x, phone | odd: Guide, land day (no place) after Mar 7 · Vienna |
| JUMP | 1 controls, e.g. "Mar 2 ⌂ Lisbon Land day · 9:00 am–9:00 a" | things on the screen moved 118 px up under the finger at once: "Mar 1 ⌂ New dayLand day · 9:00 am–6:30 pmGuide not" (80 px) went away above it | 1x, phone | odd: Trip |
| JUMP | 1 controls, e.g. "Mar 2 ⌂ Lisbon Land day · 9:00 am–9:00 a" | things on the screen moved 60 px up under the finger at once: "New dayLand day · 9:00 am–6:00 pmGuide not built y" (68 px) went away above it | 1x, phone | odd: Trip after + Add a day |
| JUMP | 1 controls, e.g. "Mar 1 ⚓ New day In port · Ashore (time n" | things on the screen moved 70 px up under the finger at once: "The ship's arrival and all-aboard times in this da" (60 px) went away above it | 1x, phone | odd: Trip after Sightseeing from my hotel Arriving (flight, train or ship) L |
| JUMP | 1 controls, e.g. "Mar 6 ⚓ Nowhereville-That-Does-Not-Exist" | things on the screen moved 94 px up under the finger at once: "All-aboard time on boarding day in Nowhereville-Th" (84 px) went away above it | 1x, phone | odd: Trip after Your hotel in Nowhereville-That-Does-Not-Exist > Choose the  |
| JUMP | 1 controls, e.g. "Mar 6 ⚓ Nowhereville-That-Does-Not-Exist" | things on the screen moved 94 px up under the finger at once: "The ship's arrival and all-aboard times in Nowhere" (84 px) went away above it | 1x, phone | odd: Trip after Your hotel in Nowhereville-That-Does-Not-Exist > Choose the  |
| JUMP | "Remove this day" (delday) | things on the screen moved 445 px down under the finger at once | 1x, tablet | odd: Trip after Mar 3 〰 At sea At sea · No stops |
| JUMP | "About today's plan6 notes" | things on the screen moved 68 px down under the finger at once | 1x, tablet | odd: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus |
| JUMP | 1 controls, e.g. "End" | things on the screen moved 55 px down under the finger at once: "9:00 am–10:30 am1 h 30 min ✎" (58 px) came in above it | 1x, tablet | odd: Day plan, land day (no place) after Mar 2 · Lisbon > Build the Lisbon guide > 9:00 am–9:00 am 0  |
| JUMP | 1 controls, e.g. "Start" | things on the screen moved 55 px down under the finger at once: "10:30 am–11:30 am1 h ✎" (58 px) came in above it | 1x, tablet | odd: Day plan, land day (no place) after Mar 2 · Lisbon > Build the Lisbon guide > 9:00 am–9:00 am 0  |
| LINK | "Church of Panagia Kapnikarea" | the page it opens does not exist (404): https://en.wikipedia.org/wiki/Church_of_the_Panagia_Kapnikarea | 1x, phone | group: Guide, arrival by flight day (Athens) after How we know |
| STUCK | "Make my storybook" | still waiting 15 s later: Day 1 of 22: Athens | 14x, phone+tablet | during, first, group: Home; Day plan, port (today) day (Heraklion); Guide, port (today) day (Heraklion) (+7) after Continue trip > Journal |
| STUCK | "e.g. Rome, Nashville, Juneau" | still waiting 15 s later: Finding Lisbon in travel guides and maps… | 2x, phone | during, example: Day plan, port (today) day (Heraklion); Trip after Trip |
| STUCK | "Build the Vienna guide" (gen) | still waiting 15 s later: Finding Vienna in travel guides and maps… | 1x, phone | odd: Guide, land day (no place) after Mar 7 · Vienna |
| STUCK | "Build the guides for all 5 places" (genall) | still waiting 15 s later: 5 of 5: starting Vienna… | 1x, phone | odd: Guide, sea day (At sea) after Lock this day > Download for offline |
| UNSTEADY | "Build the A very long name that goes on " (gen) | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 209 px down under the finger at once | 17x, phone+tablet | odd: Guide, land day (no place); Day plan, land day (no place); Choose sights, land day (no place) after Mar 4 · A very long name that goes on and on A very long nam |
| UNSTEADY | "★" (raterow) | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 925 px up under the finger at once | 13x, phone+tablet | during: Home; Trip; Day plan, port (today) day (Heraklion) after Continue trip > Jul 4 · Athens |
| UNSTEADY | "e.g. Rome, Nashville, Juneau" | on the first try only (not on a second, freshly opened app): STUCK, still waiting 15 s later: Finding Lisbon in travel guides and maps… | 6x, phone+tablet | during, example, first, group: Home; Day plan, port (today) day (Heraklion); Day plan, land day (Athens) (+3) after Continue trip > Trip |
| UNSTEADY | "Mark booked" (tixdone) | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 334 px up under the finger at once: "Getting around todayWalk: 7 l | 6x, tablet+phone | example, group: Day plan, land day (Athens); Trip; Day plan, arrival by flight day (Athens) (+1) after Jul 12 · Naples |
| UNSTEADY | "Walking route in Google Maps" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 5x, tablet+phone | example, group: Guide, land day (Athens); Day plan, land day (Athens); Day plan, arrival by flight day (Athens) after Jul 10 · At sea > Jul 13 Rome > Open the day plan |
| UNSTEADY | "Taxi or car · about 54 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 2477 px down under the finger once the screen settled | 4x, phone+tablet | during, example, group: Day plan, port (today) day (Heraklion); Day plan, embark day (Athens); Trip (+1) after Jul 4 · Athens |
| UNSTEADY | "Bus AA960D + 1 change · 2 h 32 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 106 px up under the finger once the screen settled: "7sights 4.1 m | 4x, phone | example, group: Day plan, arrival by flight day (Athens); Day plan, port day (Heraklion); Day plan, land day (Athens) (+1) after Jul 13 · Rome > Taxi or car · about 13 min |
| UNSTEADY | "Zoom out" | on the second try only: JUMP, things on the screen moved 603 px down under the finger at once (the control itself moved) | 4x, phone | example, group: Guide, arrival by flight day (Athens); Guide, arrival by train day (Madrid) after Jul 10 · At sea > Open the day plan |
| UNSTEADY | "Taxi or car · about 14 min" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, land day (Athens); Day plan, sea day (At sea) after Jul 13 · Rome > Bus AA960D + 1 change · 2 h 32 min |
| UNSTEADY | "Airport express bus · about 1 h 5 min · " | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 4x, tablet+phone | example, group: Day plan, land day (Athens); Day plan, arrival by flight day (Athens) after Jul 20 · Madrid |
| UNSTEADY | "Taxi or car · about 1 h 2 min · leave by" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 4x, phone | group: Trip; Day plan, arrival by train day (Madrid) after + Add a port day > Build the guide > Jul 20 · Madrid |
| UNSTEADY | "How you get to Lisbon" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 3x, phone+tablet | during, example: Home after Plan a new trip > Personalize first |
| UNSTEADY | "e.g. Athens, Lisbon, Nashville" | on the first try only (not on a second, freshly opened app): WIDE, the page became 306 px wider than the screen | 3x, tablet | during, first, group: Home; First open; Day plan, departure day (Barcelona) after Plan a new trip |
| UNSTEADY | "How you leave Lisbon to go home" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 3x, tablet+phone | during, example, first: Home; First open after Plan a new trip > Build my trip |
| UNSTEADY | "Your journal · ★" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 3x, phone | example, group: Guide, arrival by train day (Madrid); Guide, arrival by flight day (Athens) after Your journal > ★ |
| UNSTEADY | "Philopappos Hill" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 3x, phone+tablet | group: Day plan, arrival by flight day (Athens) after Jul 2 · Athens |
| UNSTEADY | "Piazza del Plebiscito and the Royal Pala" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 1624 px down under the finger at once | 3x, phone+tablet | group: Day plan, land day (Athens); Guide, arrival by flight day (Athens) after Jul 10 · At sea > Jul 12 Naples > Open the day plan |
| UNSTEADY | "Find official tickets ↗" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 1079 px up under the finger at once | 3x, phone+tablet | group: Guide, land day (Athens); Guide, arrival by flight day (Athens) after Jul 10 · At sea > Jul 12 Naples > Open the day plan |
| UNSTEADY | "Taxi or car · about 23 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 274 px up under the finger at once: "Walk 6 min to Barcelona - Pla | 3x, phone+tablet | group: Day plan, embark day (Athens); Day plan, land day (Athens); Day plan, sea day (At sea) after Jul 18 · Barcelona |
| UNSTEADY | "Make my storybook" | on the second try only: STUCK, still waiting 15 s later: Day 1 of 22: Athens | 3x, tablet | group: Tour, port day (Heraklion); Guide, departure day (Barcelona) after Let's go > Open the journal |
| UNSTEADY | "Piazza Navona" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 91 px down under the finger once the screen settled (the control i | 2x, phone+tablet | during, group: Day plan, port (today) day (Heraklion); Day plan, embark day (Athens) after Jul 13 · Rome |
| UNSTEADY | "Add the port agent's phone" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 2x, tablet | during: Tour, port (today) day (Heraklion) after 📷 What's this? > 🚢 LEAVE IN all aboard 4:30 pm 4h 54m |
| UNSTEADY | "e.g. Piraeus (Athens)" | on the first try only (not on a second, freshly opened app): WIDE, the page became 306 px wider than the screen | 2x, tablet | during: Tour, port (today) day (Heraklion) after Home > Plan a new trip > + Add a cruise |
| UNSTEADY | "Taxi or car · about 17 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 64 px up under the finger at once: "Tram Line 28, Municipio to Bra | 2x, tablet+phone | during, group: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 11  |
| UNSTEADY | "Fill them in" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 2x, phone+tablet | example, odd: Home after Plan a new trip > Personalize first |
| UNSTEADY | "Taxi or car · about 14 min" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 2x, phone | example: Day plan, arrival by flight day (Athens) after Jul 13 · Rome > Taxi or car · about 13 min |
| UNSTEADY | "Local favorites" | on the second try only: JUMP, the app scrolled the screen by itself, 557 px up under the finger at once (scrollBy in window. < scrollIt < https) | 2x, phone | example: Choose sights, arrival by flight day (Athens) |
| UNSTEADY | "Famous" | on the first try only (not on a second, freshly opened app): COVERED, a finger cannot reach it: div.meter "Walking and rides 1 h 9 min Nothing pick" lies over i | 2x, phone | example: Choose sights, embark day (Athens); Choose sights, land day (Athens) |
| UNSTEADY | "Taxi or car · about 1 h 23 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 280 px up under the finger once the screen settled: "Today's costs | 2x, tablet+phone | example, group: Guide, land day (Athens); Day plan, arrival by train day (Madrid) after Jul 10 · At sea > Jul 13 Rome > Open the day plan |
| UNSTEADY | "Your journal · ★★" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 2x, tablet+phone | example, group: Guide, arrival by train day (Madrid); Guide, sea day (At sea) after Your journal > ★ |
| UNSTEADY | "Teatro di San Carlo" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 67 px up under the finger at once (the control itself  | 2x, tablet+phone | example, group: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 12  |
| UNSTEADY | "Dinner: why here" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 82 px down under the finger at once: "What we checked for this day | 2x, tablet+phone | example, group: Day plan, arrival by flight day (Athens) |
| UNSTEADY | "Train C10 · 48 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 75 px down under the finger once the screen settled: "Walk · 17 mi | 2x, phone | group: Trip; Day plan, departure day (Barcelona) after + Add a port day > Build the guide > Jul 19 · Madrid |
| UNSTEADY | "La Rambla & La Boqueria market" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 2x, phone | group: Day plan, arrival by flight day (Athens) after Jul 15 · Barcelona |
| UNSTEADY | "Taxi or car · about 12 min" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 65 px up under the finger once the screen settled (the | 2x, tablet | group: Day plan, land day (Athens) after Change lunch > 12:30 pm |
| UNSTEADY | "Build the guides for all 5 places" (genall) | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 172 px down under the finger once the screen settled: "Build the g | 2x, tablet | odd: Trip |
| UNSTEADY | "Taxi or car · about 12 min · leave by 5:" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 83 px down under the finger at once (scrollBy in windo | 1x, phone | during: Home after Continue trip > Jul 6 · Kusadasi |
| UNSTEADY | "Walk · 55 min" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 544 px up under the finger at once (scrollBy in window | 1x, phone | during: Home after Continue trip > Jul 3 · Athens |
| UNSTEADY | "Sagrada Família" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 2442 px down under the finger at once | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 16 · Barcelona |
| UNSTEADY | "Castel Sant'Angelo" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 91 px up under the finger at once: "This day has 5 h 43 min of tra | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 13 · Rome |
| UNSTEADY | "Taxi or car · about 14 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 91 px up under the finger at once: "Lunch at Osteria Pizzeria Come | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 13 · Rome |
| UNSTEADY | "Metro L5, Sagrada Família to Sant Pau / " | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 87 px down under the finger once the screen settled (the control i | 1x, tablet | during: Day plan, port (today) day (Heraklion) after Jul 16 · Barcelona |
| UNSTEADY | "Taxi or car · about 17 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 63 px up under the finger at once: "Walk 8 min to Brasile / Imbarc | 1x, tablet | during: Guide, port (today) day (Heraklion) after Jul 10 · At sea > Open the day plan |
| UNSTEADY | "e.g. Barcelona" | on the first try only (not on a second, freshly opened app): WIDE, the page became 1174 px wider than the screen | 1x, phone | example: Home after Plan a new trip > + Add a cruise |
| UNSTEADY | "Your journal · ★★★" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 1x, phone | example: Guide, land day (Athens) after Your journal > ★ |
| UNSTEADY | "■ Stop audio" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 88 px down under the finger once the screen settled (s | 1x, phone | example: Guide, land day (Athens) after Jul 13 · Rome > 6 St Peter's Basilica > ▶ Play |
| UNSTEADY | "Book tickets ↗" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 818 px down under the finger at once | 1x, phone | example: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 2 · |
| UNSTEADY | "Departure times in Google Maps" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 99 px down under the finger at once: "What we checked for this day | 1x, phone | example: Day plan, arrival by flight day (Athens) |
| UNSTEADY | "Walk · 59 min" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 163 px up under the finger once the screen settled (sc | 1x, phone | example: Day plan, arrival by flight day (Athens) after Jul 18 · Barcelona |
| UNSTEADY | "Train · 1 h 25 min · leave by 5:09 pm" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 209 px down under the finger at once | 1x, phone | example: Day plan, arrival by flight day (Athens) after Jul 13 · Rome > Taxi or car · about 13 min |
| UNSTEADY | "Taxi or car · about 12 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 91 px down under the finger at once: "Until7:01 pm+Free time: 1 h  | 1x, phone | example: Day plan, arrival by flight day (Athens) after More > ✨ Suggest my tour |
| UNSTEADY | "What did you think? Anything to remember" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 316 px down under the finger at once: "Welcome to the Agora, the h | 1x, phone | example: Guide, arrival by flight day (Athens) after Your journal |
| UNSTEADY | "More about today" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 171 px down under the finger at once: "9:00 am–6:00 pm9 h ✎ 6sight | 1x, phone | example: Day plan, land day (Athens) |
| UNSTEADY | "Lunch: why here" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 319 px up under the finger at once | 1x, phone | example: Day plan, port day (Heraklion) after More > ✨ Suggest my tour |
| UNSTEADY | "Casa Milà (La Pedrera)" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 813 px down under the finger at once | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after More > ✨ Suggest my tour |
| UNSTEADY | "kairoute" (lobby) | on the first try only (not on a second, freshly opened app): COVERED, a finger cannot reach it: button.daychip "Jun 30 · Athens" lies over it | 1x, phone | example: Choose sights, land day (Athens) |
| UNSTEADY | "Pick Corinth Canal" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 174 px up under the finger once the screen settled: "Acropolis pro | 1x, phone | example: Choose sights, land day (Athens) |
| UNSTEADY | "Your journal · ★★★★" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 1x, tablet | example: Guide, arrival by train day (Madrid) after Your journal > ★ |
| UNSTEADY | "Taxi or car · about 27 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 127 px up under the finger at once: "Walk 15 min to Piraeus. 17 mi | 1x, tablet | example: Trip after + Add a port day > Build the guide |
| UNSTEADY | "Walk · 45 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 165 px down under the finger at once: "Arrive7:54 amLeave8:29 am1  | 1x, tablet | example: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 12  |
| UNSTEADY | "Bus 151 · 50 min" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 56 px up under the finger at once (scrollTop in https  | 1x, tablet | example: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 12  |
| UNSTEADY | "Montserrat monastery" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 195 px down under the finger at once (the control itself moved) | 1x, tablet | example: Day plan, arrival by flight day (Athens) after Jul 17 · Barcelona |
| UNSTEADY | "Clara (Woman, American, warm) Maya (Woma" | on the first try only (not on a second, freshly opened app): ERROR, the press itself failed: page.evaluate: TypeError: Cannot read properties of null (reading ' | 1x, tablet | example: Tour, embark day (Athens) after Let's go > I'm here |
| UNSTEADY | "Museo di Capodimonte" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 113 px up under the finger once the screen settled (sc | 1x, tablet | example: Day plan, land day (Athens) after Jul 12 · Naples |
| UNSTEADY | "Temple of Artemis" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 59 px down under the finger at once: "Walk · 1 hTaxi or car · abou | 1x, tablet | example: Day plan, land day (Athens) after Jul 6 · Kusadasi |
| UNSTEADY | "Royal Palace" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 364 px up under the finger once the screen settled (the control it | 1x, tablet | example: Day plan, land day (Athens) after Jul 19 · Madrid |
| UNSTEADY | "Train C1 + 1 change · 35 min · leave by " | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 189 px down under the finger at once: "S12E 2 mi N Use Ctrl + scro | 1x, tablet | example: Day plan, land day (Athens) after Jul 20 · Madrid |
| UNSTEADY | "Plaza de España" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 198 px down under the finger at once (the control itself moved) | 1x, tablet | example: Day plan, land day (Athens) after Jul 19 · Madrid |
| UNSTEADY | "See what fits" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 68 px down under the finger at once: "National Archaeological Muse | 1x, phone | group: Trip after + Add a port day > Build the guide |
| UNSTEADY | "Basilica of Saint John" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 108 px up under the finger at once: "!1 of 5 stops are named by tw | 1x, phone | group: Trip after + Add a port day > Build the guide > Jul 6 · Kusadasi |
| UNSTEADY | "Prado Museum" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 148 px down under the finger once the screen settled: "Walk · 15 m | 1x, phone | group: Day plan, arrival by flight day (Athens) after Jul 19 · Madrid |
| UNSTEADY | "Route and traffic in Google Maps" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 108 px up under the finger at once: "Trains, buses and boats for t | 1x, phone | group: Day plan, arrival by flight day (Athens) after Jul 6 · Kusadasi |
| UNSTEADY | "🎧 Play with earbuds" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 176 px down under the finger once the screen settled ( | 1x, phone | group: Guide, arrival by flight day (Athens) after Jul 13 · Rome > 6 St Peter's Basilica |
| UNSTEADY | "Entrance fee not included · more" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 1x, phone | group: Guide, arrival by flight day (Athens) after Jul 10 · At sea > Jul 12 Naples > Open the day plan |
| UNSTEADY | "Santa Maria del Mar" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 357 px up under the finger at once: "Arrive9:57 amLeave10:57 am2 G | 1x, phone | group: Day plan, port day (Heraklion) after Jul 15 · Barcelona |
| UNSTEADY | "Walk · 11 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 138 px up under the finger at once: "€5getting around≈ $5 Tap to a | 1x, phone | group: Day plan, land day (Athens) after Jul 2 · Athens |
| UNSTEADY | "National Garden" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 116 px up under the finger at once: "Fri Jul 2 · Athens · Land day | 1x, phone | group: Day plan, land day (Athens) after Jul 2 · Athens |
| UNSTEADY | "▶ Play" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 66 px down under the finger at once (scrollBy in windo | 1x, phone | group: Guide, land day (Athens) after Jul 13 · Rome > 6 St Peter's Basilica |
| UNSTEADY | "Almudena Cathedral" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 422 px down under the finger at once: "S12L345 0.25 mi N Use Ctrl  | 1x, phone | group: Day plan, embark day (Athens) after Jul 19 · Madrid |
| UNSTEADY | "Taxi or car · about 13 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 56 px down under the finger once the screen settled (the control i | 1x, tablet | group: Day plan, arrival by flight day (Athens) after Jul 19 · Madrid |
| UNSTEADY | "Walk · 27 min" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 66 px up under the finger at once (the control itself  | 1x, tablet | group: Day plan, land day (Athens) after Change lunch > Sinathina Breakfast · 0.3 mi from Areopagus ( |
| UNSTEADY | "Roman Agora and Tower of the Winds" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 1597 px down under the finger at once (the control itself moved) | 1x, tablet | group: Day plan, land day (Athens) after More > ✨ Suggest my tour |
| UNSTEADY | "Taxi or car · about 20 min" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 188 px up under the finger once the screen settled (sc | 1x, tablet | group: Day plan, sea day (At sea) after Jul 19 · Madrid |
| UNSTEADY | "Walk · 22 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 69 px down under the finger at once: "The porch 10:52 amUnder the  | 1x, tablet | group: Day plan, embark day (Athens) after Jul 13 · Rome > Train · 1 h 29 min |
| WIDE | "e.g. Rome, Nashville, Juneau" | the page became 1628 px wider than the screen | 3x, tablet | example, group: Day plan, embark day (Athens); Day plan, departure day (Barcelona) after Save > Trip |
| WIDE | "e.g. Athens, Lisbon, Nashville" | the page became 1174 px wider than the screen | 1x, phone | during: Home after Plan a new trip |
| WIDE | "e.g. Barcelona" | the page became 306 px wider than the screen | 1x, tablet | first: First open after Skip > Plan a new trip > + Add a cruise |

## Not pressed, not tested

- NOT TESTED: these trips were not in this run: rail, port, ferry.
- NOT PRESSED (61 action names no press reached): addplace, asknoticeok, asktime, bonusadd, bonusskip, bookremove, camclose, campick, camplay, cardclose, changetrip, clearanchor, clearkey, closedmove, closedswap, daytitleauto, earlystart, esimback, esimbuy, esimclose, esimnext, esimopen, esimphones, esimpick, esimundo, fitday, fitleave, fitmove, fittime, fixstops, gtmap, livealerts, livegps, memsave, memshare, moretrips, mytrips, nightdep, offback, offlater, opentrip, orderback, orderkeep, orderreset, parsetrip, picks, piersearch, pointpick, readyorderno, readyorderyes, ridechangeok, rideundo, savekey, shiptimes, shipuseread, sortagain, syncnow, syncoff, wxkeep, wxswap, wxundo.
- NOT PRESSED [during phone / Home]: 532 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during phone / Trip]: 38 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during phone / Day plan, port (today) day (Heraklion)]: 539 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during phone / Guide, port (today) day (Heraklion)]: 490 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during tablet / Home]: 496 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during tablet / Trip]: 72 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during tablet / Day plan, port (today) day (Heraklion)]: 456 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during tablet / Guide, port (today) day (Heraklion)]: 583 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Guide, land day (Athens)]: 91 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Trip]: 105 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Tour, land day (Athens)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Tour, port day (Heraklion)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Tour, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Tour, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, arrival by flight day (Athens)]: 232 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Day plan, embark day (Athens)]: 80 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, sea day (At sea)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Journal]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, arrival by flight day (Athens)]: 345 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Choose sights, sea day (At sea)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Settings]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Guide, arrival by flight day (Athens)]: 98 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Guide, sea day (At sea)]: 205 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Guide, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, land day (Athens)]: 124 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Day plan, arrival by ship day (Barcelona)]: 51 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, land day (Athens)]: 299 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Choose sights, land day (Athens)]: 118 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, port day (Heraklion)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Guide, land day (Athens)]: 32 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Trip]: 164 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Tour, land day (Athens)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Tour, port day (Heraklion)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Tour, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Tour, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Day plan, arrival by flight day (Athens)]: 205 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Day plan, embark day (Athens)]: 181 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Day plan, sea day (At sea)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Day plan, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Journal]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, arrival by flight day (Athens)]: 248 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Choose sights, arrival by flight day (Athens)]: 217 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, embark day (Athens)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, sea day (At sea)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Settings]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Guide, arrival by flight day (Athens)]: 94 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Guide, sea day (At sea)]: 92 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Guide, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Day plan, land day (Athens)]: 41 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Day plan, land day (Athens)]: 284 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Day plan, port day (Heraklion)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Day plan, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Day plan, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, land day (Athens)]: 244 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Choose sights, land day (Athens)]: 215 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, port day (Heraklion)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [first phone / First open]: 287 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [first tablet / First open]: 282 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Guide, embark day (Athens)]: 479 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Day plan, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Tour, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Day plan, arrival by flight day (Athens)]: 17 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, arrival by flight day (Athens)]: 273 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Tour, embark day (Athens)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Settings]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, arrival by flight day (Athens)]: 127 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, port day (Heraklion)]: 521 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Tour, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, port day (Heraklion)]: 432 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, departure day (Barcelona)]: 205 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, departure day (Barcelona)]: 320 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Day plan, land day (Athens)]: 63 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, land day (Athens)]: 104 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Tour, port day (Heraklion)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, land day (Athens)]: 97 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Guide, land day (Athens)]: 27 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Day plan, sea day (At sea)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Tour, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, sea day (At sea)]: 326 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, arrival by train day (Madrid)]: 269 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Day plan, embark day (Athens)]: 512 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Guide, arrival by train day (Madrid)]: 36 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Guide, arrival by train day (Madrid)]: 219 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Trip]: 107 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, embark day (Athens)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Day plan, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Tour, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Day plan, arrival by flight day (Athens)]: 19 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, arrival by flight day (Athens)]: 280 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Tour, embark day (Athens)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Settings]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, arrival by flight day (Athens)]: 137 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, port day (Heraklion)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Tour, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, port day (Heraklion)]: 543 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, departure day (Barcelona)]: 502 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, land day (Athens)]: 98 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Guide, departure day (Barcelona)]: 134 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Guide, departure day (Barcelona)]: 427 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, land day (Athens)]: 254 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, sea day (At sea)]: 358 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Tour, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, sea day (At sea)]: 19 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Guide, sea day (At sea)]: 461 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Day plan, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Day plan, embark day (Athens)]: 563 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Guide, arrival by train day (Madrid)]: 98 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Guide, arrival by train day (Madrid)]: 201 presses on this screen were not made: the time allowed for the run (140 min) was used up
- 915 controls could not be reached again after the app was put back (the steps to them did not repeat): "Use this time", "GPS off? Pick your spot", "Save", "Trip name", "★", "12:30 pm", "11:30 am", "Check the ship's clock", "Taxi or car · about 27 min", "Train · 54 min · leave by 2:31 pm", "Or take metro · about 1 h 25 min · leave by 2:50 pm", "Skip lunch today" ....
- Not pressed by this check: the map itself (pan, zoom, tapping a pin), drag to reorder, the phone's own Back button and system pickers (date wheel, share sheet, camera, print dialog: the app's call to each is recorded, the system screen is not driven).

## What every control did

One line per kind of control: its label, how often it was pressed, and what happened most often.

| Control | Pressed | What it did (most often) | Held to | Failures |
|---|---|---|---|---|
| aboard: "⚓ I'm staying on board today" | 17 | closes menupanel cdpanel; folds redrawn | general rules |  |
| addday: "+ Add a day" | 36 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| addport: "+ Add a port day" | 36 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| alarmopen: "Open" | 10 | screen: trip → plan; opens menupanel cdpanel | general rules |  |
| archive: "Archive" | 14 | fold closes; shows: "…" | general rules |  |
| ashore: "Go ashore after all" | 2 | opens menupanel cdpanel; folds redrawn | general rules |  |
| backack: "I understand" | 64 | removes: "…" "…" (+# lines) | general rules |  |
| boardcal: "📅 Add reminders to my calendar" | 52 | shows: "…"; file: boarding-#-#-#.ics | general rules |  |
| boardcancel: "Cancel" | 1 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| boardchange: "Change" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" | general rules |  |
| boardsave: "Save" | 52 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| bookcancel: "Cancel" | 21 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| bookopen: "I have a reservation" | 99 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| booksearch: "Find it" | 24 | shows: "…"; removes: "…" | general rules |  |
| bumpok: "OK" | 34 | shows: "…"; removes: "…" "…" (+# lines) | general rules |  |
| busyrow: "Busy" | 5 | its mark changes; lookup: helper/rate | general rules |  |
| camopen: "📷 What's this?" | 77 | fold closes; removes: "…" "…" (+# lines) | general rules |  |
| cdpreview: "▶ Preview the day live" | 36 | fold closes; shows: "…" "…" | general rules |  |
| celclose: "Later" | 8 | closes celebrate; removes: "…" "…" (+# lines) | general rules |  |
| celebrate: "See your trip summary" | 8 | opens celebrate; shows: "…" "…" "…" (+# lines) | general rules |  |
| celoffdl: "Download for offline" | 8 | screen: guide → trip; closes celebrate | general rules |  |
| closedalt: "Add Retiro Park today instead (open " | 6 | closes fitbox,fitSheet; shows: "…" "…" "…" (+# lines) | general rules |  |
| closedday: "Add it to Sun Jul 18, when it's open" | 5 | closes fitbox,fitSheet; shows: "…" "…" "…" (+# lines) | general rules |  |
| coachnext: "Next" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| coachreplay: "How Kairoute works" | 17 | screen: settings → lobby; opens coach,sheet | general rules |  |
| coachskip: "Skip" | 10 | closes coach,sheet; removes: "…" "…" (+# lines) | general rules |  |
| continue: "Continue trip" | 25 | screen: lobby → plan; opens menupanel cdpanel | general rules |  |
| copytrip: "Copy itinerary" | 25 | shows: "…"; copy: A very long name that goes on and on A very long name  | general rules |  |
| cutkeep: "Keep my hours" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| cutok: "Shorten anyway" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| daylen: "Light 2½ h" | 52 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 3 |
| dayready: "Lock this day" | 197 | shows: "…"; removes: "…" | general rules |  |
| daytitle: "✎ Rename" | 103 | shows: "…" "…"; removes: "…" "…" | general rules | 3 |
| daytitlecancel: "Cancel" | 92 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| daytitlesave: "Save" | 94 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| delask: "Delete" | 14 | shows: "…" "…"; removes: "…" | general rules |  |
| delday: "Remove this day" | 31 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| delno: "Keep" | 8 | fold closes; removes: "…" "…" (+# lines) | general rules |  |
| deltrip: "Yes, delete" | 7 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| dmclose: "Keep it" | 26 | removes: "…" "…" (+# lines) | general rules |  |
| dmremove: "✕ Remove this day" | 35 | shows: "…" "…" "…" | general rules |  |
| dmremoveyes: "Remove the day" | 24 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 9 |
| dmswap: "⇄ Swap with another day" | 36 | shows: "…" | general rules |  |
| dmswapto: "Tue Mar 2 · Lisbon · 0 picks" | 2 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| dmundo: "Undo" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| film: "Watch the intro" | 25 | opens film; shows: "…" "…" "…" (+# lines) | general rules |  |
| filmclose: "Close" | 20 | closes film; removes: "…" "…" (+# lines) | general rules |  |
| filmreplay: "Replay" | 20 | nothing to see at this moment (Replay starts the intro film  | general rules |  |
| fitadd: "Add National Archaeological Museum" | 48 | closes fitbox,fitSheet; folds redrawn | general rules | 1 |
| fitask: "Ways to fit it in" | 834 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| fitcancel: "Keep my day as is" | 13 | opens menupanel cdpanel; folds redrawn | general rules |  |
| fitfix: "Make it fit" | 1 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| fitfixgo: "Swap Palace of the Chancellery, Piaz" | 241 | closes fitbox,fitSheet; folds redrawn | general rules |  |
| follow: "📍 Follow me: Off" | 26 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| freshpicks: "Just this day" | 37 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| gen: "Build the At sea guide" | 80 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 40 |
| genall: "Build the guides for all 5 places" | 23 | lookup: helper/guide; lookup: helper/sources | general rules | 12 |
| geo: "Find it" | 24 | shows: "…"; removes: "…" | general rules |  |
| gotit: "Got it" | 23 | removes: "…" "…" | general rules |  |
| gtback: "‹ Search again" | 51 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| gtclose: "Close" | 146 | opens menupanel cdpanel; removes: "…" "…" (+# lines) | general rules |  |
| gtopen: "🧭 Get there" | 76 | opens menupanel cdpanel,gtSheet,sheet; shows: "…" "…" "…" (+# lines) | general rules |  |
| gtpick: "Heraklion cruise port Your ship" | 300 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| hrsdone: "Done" | 16 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| hrsopen: "9:00 am–6:00 pm 9 h ✎" | 87 | shows: "…" "…" "…" (+# lines); a field value changes | general rules |  |
| lateend: "Stay until 2:20 pm" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| livereplan: "Running late? Re-plan from now" | 8 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| liveundo: "Undo" | 10 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| loadsample: "★ Open the example trip Athens, the " | 5 | screen: lobby → plan; folds redrawn | general rules |  |
| lobby: "kairoute" | 133 | screen: wizard → lobby; shows: "…" "…" "…" (+# lines) | general rules | 2 |
| mealdone: "Done" | 21 | removes: "…" "…" (+# lines) | general rules |  |
| mealopen: "Change lunch" | 64 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| mealreset: "Use Kairoute's pick" | 5 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| mealskip: "Skip dinner today" | 29 | folds redrawn; shows: "…" "…" | general rules |  |
| mealtime: "Best fit" | 211 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| mealunskip: "Add dinner back" | 4 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| memmake: "Memory video" | 16 | shows: "…" "…"; removes: "…" | general rules | 7 |
| needgo: "Your hotel in Madrid" | 269 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| newtrip: "Plan a new trip" | 26 | screen: lobby → wizard; shows: "…" "…" "…" (+# lines) | general rules |  |
| nextday: "›" | 29 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| offclear: "Clear this list" | 9 | folds redrawn; removes: "…" "…" (+# lines) | general rules |  |
| offdl: "Download for offline" | 38 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| offstop: "Pause" | 14 | shows: "…"; removes: "…" | general rules | 1 |
| prevday: "‹" | 29 | closes menupanel cdpanel; folds redrawn | general rules | 3 |
| printday: "🖨 Print or save this day as PDF" | 35 | print | general rules |  |
| printtrip: "🖨 Print or save as PDF" | 36 | lookup: helper/route; print | general rules |  |
| privacy: "Privacy" | 26 | screen: lobby → privacy; folds redrawn | general rules |  |
| raterow: "★" | 543 | shows: "…"; removes: "…" | general rules | 19 |
| rename: "Rename" | 54 | shows: "…" "…"; removes: "…" | general rules |  |
| renamecancel: "Cancel" | 28 | shows: "…"; removes: "…" "…" | general rules |  |
| renamesave: "Save" | 28 | shows: "…"; removes: "…" "…" | general rules |  |
| reset: "Start over" | 10 | shows: "…" "…"; removes: "…" | general rules |  |
| resetno: "Keep my trips" | 2 | shows: "…"; removes: "…" "…" | general rules |  |
| resetyes: "Yes, clear everything" | 2 | shows: "…"; removes: "…" "…" | general rules |  |
| restore: "Restore" | 3 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| rideforce: "Take Walk and leave out Park Güell" | 27 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| settings: "Settings" | 70 | screen: guide → settings; folds redrawn | general rules |  |
| shipcheck: "Check the ship's clock" | 2 | fold closes; removes: "…" "…" (+# lines) | general rules |  |
| shiplater: "Later" | 10 | removes: "…" "…" (+# lines) | general rules |  |
| shipok: "Yes, it matches" | 10 | removes: "…" "…" (+# lines) | general rules |  |
| shipset: "Use this time" | 5 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| shipsnap: "📷 Snap the ship's clock" | 10 | file picker | general rules |  |
| shiptype: "No, enter the ship's time" | 10 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| suggestok: "OK" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| suggesttour: "✨ Suggest my tour" | 72 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| syncfromlobby: "Sync with another device" | 25 | screen: lobby → settings; folds redrawn | general rules |  |
| syncjoin: "I have a code" | 9 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| synclink: "Link this device" | 6 | shows: "…"; a field value changes | general rules |  |
| syncstart: "Get my code" | 9 | shows: "…"; lookup: helper/sync | general rules |  |
| terms: "Terms" | 88 | screen: plan → terms; closes menupanel cdpanel | general rules |  |
| tixdone: "Mark booked" | 371 | folds redrawn; shows: "…" "…" "…" | general rules | 7 |
| tlview: "⠿ Change the order (drag the stops)" | 27 | fold closes; shows: "…" "…" | general rules |  |
| toplan: "‹ Day plan" | 38 | screen: sites → plan; folds redrawn | general rules |  |
| tourexit: "Exit tour" | 13 | screen: tour → plan; folds redrawn | general rules |  |
| tourhere: "I'm here" | 9 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| tournext: "Let's go" | 20 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| tourpart: "Next part: The dragon stairway" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| tourstart: "▶ Start tour" | 65 | screen: plan → tour; folds redrawn | general rules |  |
| tourtomorrow: "Next day: Kusadasi" | 2 | screen: tour → plan; folds redrawn | general rules |  |
| voicetry: "Hear this voice" | 9 | sound: wav;base#,UklGRkQDAABXQVZFZm#IBAAAAABAAEAQB#AAEAfAAAB; sound: p#-#.mp# | general rules |  |
| wizback: "Back" | 4 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| wizcancel: "Cancel" | 46 | screen: wizard → lobby; shows: "…" "…" "…" (+# lines) | general rules |  |
| wizmore: "Personalize first" | 46 | shows: "…" | general rules |  |
| "¿Cuánto cuesta? KWAN-toh KWES-tah Ho" | 24 | speaks: ¿Cuánto cuesta?; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "¿Cuánto cuesta? KWAN-toh KWES-tah Ho" | 2 | speaks: ¿Cuánto cuesta? | general rules |  |
| "¿Dónde está el metro? DON-deh es-TAH" | 22 | speaks: ¿Dónde está el metro? | general rules |  |
| "¿Dónde está el metro? DON-deh es-TAH" | 2 | speaks: ¿Dónde está el metro? | general rules |  |
| "‹ Acropolis and Parthenon" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Acropolis Museum" | 4 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Acropolis promenade (Dionysiou Are" | 5 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Almudena Cathedral" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Ancient Agora" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Areopagus (Mars Hill)" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Athens Cathedral and the Little Me" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Casa Milà (La Pedrera)" | 14 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Castel Sant'Angelo" | 10 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Chocolatería San Ginés" | 15 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Classical Athens" | 7 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ El Born Centre de Cultura" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Gothic Quarter & Cathedral" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Gràcia squares" | 14 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Heraklion Archaeological Museum" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Lions Square and 25th August Stree" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Lyceum" | 5 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Monastiraki and the flea market" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Museu Picasso" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Palace of the Chancellery" | 8 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Palau de la Música Catalana" | 14 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Panagia Kapnikarea" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Pantheon" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Philopappos Hill" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Piazza Navona" | 10 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Plaka and Anafiotika" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Platonic Academy" | 7 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Plaza de España" | 15 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Plaza Mayor and Puerta del Sol" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Royal Palace" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Sagrada Família" | 17 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Sant Pau Recinte Modernista" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Santa Maria del Mar" | 16 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ St Peter's Basilica" | 1 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Syntagma Square and the changing o" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Temple of Debod" | 14 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Trevi Fountain" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "↺ Your trip so far" | 50 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "+ Add a city stay" | 45 | shows: "…" "…" "…" (+# lines); a field value changes | general rules |  |
| "+ Add a cruise" | 46 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "+ Add a port" | 20 | shows: "…" "…" "…" (+# lines); a field value changes | general rules |  |
| "+ Add photo" | 46 | file picker | general rules |  |
| "+39 081 ..." | 33 | fold closes; shows: "…" | general rules |  |
| "■ Stop audio" | 851 | shows: "…"; removes: "…" | general rules | 1 |
| "▶ Hear the Barcelona briefing" | 50 | speaks: Your briefing for Thursday, July #: Barcelona. Ship ; speaks: A concert hall made of light, with a stained-glass s | general rules |  |
| "▶ Hear the Chania briefing" | 1 | speaks: Your briefing for Friday, July #: Chania. The ship d; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Kusadasi briefing" | 1 | speaks: Your briefing for Tuesday, July #: Kusadasi. The shi; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Messina briefing" | 50 | speaks: Your briefing for Sunday, July #: Messina. The ship ; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Mykonos briefing" | 1 | speaks: Your briefing for Thursday, July #: Mykonos. The shi; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Naples briefing" | 29 | speaks: Your briefing for Monday, July #: Naples. The ship d; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Rome briefing" | 28 | speaks: Your briefing for Tuesday, July #: Rome. The ship do; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Santorini briefing" | 1 | speaks: Your briefing for Wednesday, July #: Santorini. The ; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear today's plan" | 13 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "▶ Hear what's next" | 13 | speaks: Next up: Check in or drop bags. It's about # h # min; lookup: helper/route | general rules |  |
| "▶ Listen" | 63 | speaks: Palau de la Música Catalana. This is the only concer; speaks: Outside, the corner sculpture shows Catalan folk son | general rules |  |
| "▶ Play" | 1350 | shows: "…"; removes: "…" | general rules | 2 |
| "▶ Play audio guide" | 408 | shows: "…" "…"; removes: "…" | general rules |  |
| "▶ Play this part" | 7 | shows: "…" "…"; removes: "…" | general rules |  |
| "★" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "★" | 227 | shows: "…"; removes: "…" | general rules | 16 |
| "✈️ BACK BY to your flight by timetab" | 9 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "✈️ BACK BY to your flight estimate 1" | 4 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "✈️ LEAVE BY to your flight by timeta" | 4 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "✈️ LEAVE BY to your flight estimate " | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🎧 Play with earbuds" | 182 | shows: "…" "…"; removes: "…" | general rules | 1 |
| "📍 LIVE re-plan Preview" | 4 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🖨 Print or save my spending as PDF" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" | general rules |  |
| "🗺 Directions in Google Maps" | 49 | opens a new page: https://www.google.com/maps/dir/?api=#&ori | general rules |  |
| "🗺 Open in Google Maps" | 34 | fold closes; removes: "…" "…" (+# lines) | general rules |  |
| "🚆 BACK BY to your train by timetabl" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚆 LEAVE BY to your train by road ma" | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚆 LEAVE BY to your train by timetab" | 23 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚆 LEAVE BY to your train walk back " | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚆 LEAVE IN to your train by timetab" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 BACK BY all aboard 6:30 pm by roa" | 20 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 BACK BY all aboard 8:30 pm 7:45 p" | 19 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE all aboard 4:30 pm Go now" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE BY all aboard 5:00 pm estim" | 3 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE BY all aboard 6:30 pm walk " | 16 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE BY all aboard 8:30 pm by ro" | 11 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE BY all aboard 8:30 pm by ti" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE IN all aboard 4:30 pm 4h 54" | 5 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE IN all aboard 4:30 pm walk " | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE IN all aboard 6:30 pm by ro" | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "$ € £" | 8 | a field value changes; cursor in SELECT#gx-sym-d# | general rules |  |
| "€30 food ≈ $32 Tap to add what you s" | 9 | shows: "…" "…" "…"; cursor in INPUT#spendIn | general rules |  |
| "€39 getting around ≈ $41 Tap to add " | 9 | shows: "…" "…" "…"; cursor in INPUT#spendIn | general rules |  |
| "€80 tickets ≈ $85 Tap to add what yo" | 8 | shows: "…" "…" "…"; cursor in INPUT#spendIn | general rules |  |
| "1 Acrocorinth" | 6 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "1 Acropolis Museum" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "1 Ancient Agora" | 10 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "1 Ancient Ephesus" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "1 Kaisariani monastery" | 1 | lookup: helper/transit; already the current choice: nothing to change | general rules |  |
| "1 Montserrat monastery" | 18 | already the current choice: nothing to change | general rules |  |
| "1 Palace of Knossos" | 1 | already the current choice: nothing to change | general rules |  |
| "1 Palau de la Música Catalana" | 22 | already the current choice: nothing to change | general rules |  |
| "1 Panagia Kapnikarea" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "1 Panathenaic Stadium" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "1 Park Güell" | 19 | already the current choice: nothing to change | general rules |  |
| "1 Plaka and Anafiotika" | 18 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "1 Platonic Academy" | 11 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "1 Plaza Mayor and Puerta del Sol" | 20 | already the current choice: nothing to change | general rules |  |
| "1 Retiro Park" | 1 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/-#.#,#.#;-# | general rules |  |
| "1 Royal Palace" | 18 | already the current choice: nothing to change | general rules | 1 |
| "1 Sagrada Família" | 18 | already the current choice: nothing to change | general rules |  |
| "1 Trevi Fountain" | 16 | already the current choice: nothing to change | general rules | 1 |
| "12-hour (6:30 pm)" | 17 | its mark changes | general rules |  |
| "1866 Street market" | 9 | screen: plan → guide; folds redrawn | general rules |  |
| "2 Almudena Cathedral" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Ancient Corinth" | 5 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "2 Athens Cathedral and the Little Me" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Basilica of Saint John" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Byzantine and Christian Museum" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Chocolatería San Ginés" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "2 Classical Athens" | 13 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "2 Gothic Quarter & Cathedral" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Museum of Prehistoric Thera" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Naples Cathedral and the Chapel of" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 National Archaeological Museum" | 10 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "2 Pantheon" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Sant Pau Recinte Modernista" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "24-hour (18:30)" | 16 | its mark changes; the look of the app changes | general rules |  |
| "3 Areopagus (Mars Hill)" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Gràcia squares" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "3 Gran Vía" | 20 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "3 Lions Square and 25th August Stree" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Lycabettus Hill" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Monastiraki and the flea market" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Museu Picasso" | 22 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "3 Philopappos Hill" | 13 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "3 Piazza Navona" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Syntagma Square and the changing o" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Temple of Debod" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Temple of Olympian Zeus and Hadria" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "30" | 10 | a field value changes | general rules |  |
| "4 Acropolis and Parthenon" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "4 Casa Milà (La Pedrera)" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "4 El Born Centre de Cultura" | 22 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "4 Lyceum" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "4 Palace of the Chancellery" | 16 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "4 Plaza de España" | 18 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "4 Roman Agora and Tower of the Winds" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "5 Acropolis promenade (Dionysiou Are" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "5 Agia Ekaterini (St Catherine's Chu" | 14 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "5 Casa Batlló" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "5 Castel Sant'Angelo" | 16 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "5 Church of Saint Titus" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "5 National Garden" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "5 Prado Museum" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "5 Santa Maria del Mar" | 22 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "5 Venetian harbor and Koules fortres" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "6 La Rambla & La Boqueria market" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "6 St Peter's Basilica" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "7 Portes Paella · 0.1 mi from Santa " | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "A bit of both" | 28 | already the current choice: nothing to change | general rules |  |
| "A bit of both" | 4 | already the current choice: nothing to change | general rules |  |
| "A carry-on for the first hours: big " | 9 | shows: "…"; removes: "…" | general rules |  |
| "About" | 58 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "About today's plan1 note" | 27 | fold opens; shows: "…" | general rules |  |
| "About today's plan2 notes" | 37 | fold opens; shows: "…" "…" "…" | general rules | 1 |
| "Acrocorinth" | 3 | screen: plan → guide; folds redrawn | general rules |  |
| "Acropolis and Parthenon" | 24 | screen: plan → guide; folds redrawn | general rules |  |
| "Acropolis Museum" | 24 | screen: plan → guide; folds redrawn | general rules |  |
| "Acropolis promenade (Dionysiou Areop" | 25 | screen: plan → guide; folds redrawn | general rules |  |
| "Acts 5:16 pm-34 (King James Version)" | 2 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Add boarding time" | 23 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Add more details (optional)" | 23 | fold opens; shows: "…" | general rules |  |
| "Add quick must-sees along the way" | 14 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Add the port agent's phone" | 31 | fold opens; shows: "…" | general rules | 1 |
| "Agia Ekaterini (St Catherine's Churc" | 19 | screen: plan → guide; folds redrawn | general rules |  |
| "Agios Minas Cathedral" | 7 | screen: plan → guide; folds redrawn | general rules |  |
| "AI guide" | 60 | screen: terms → settings; shows: "…" "…" | general rules |  |
| "Airport express bus · about 1 h 5 mi" | 24 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 4 |
| "Akrotiri prehistoric town" | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "All" | 37 | lookup: helper/voyage; already the current choice: nothing to change | general rules | 2 |
| "All aboard" | 100 | a field value changes | general rules |  |
| "All-aboard time" | 66 | a field value changes | general rules |  |
| "Alma (closed) Fine dining · 0.2 mi f" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Almudena Cathedral" | 23 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Already there" | 11 | its mark changes | general rules |  |
| "Always quiet" | 15 | its mark changes | general rules |  |
| "Anafiotika" | 6 | opens a new page: https://en.wikipedia.org/wiki/Anafiotika | general rules |  |
| "Ancient Agora" | 21 | screen: plan → guide; folds redrawn | general rules |  |
| "Ancient Agora of Athens" | 2 | lookup: overpass.private.coffee/api/interpreter; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Ancient Corinth" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "Ancient Ephesus" | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "Antoni Gaudí" | 3 | opens a new page: https://en.wikipedia.org/wiki/Antoni_Gaud% | general rules |  |
| "Archaeological Museum of Mykonos" | 6 | screen: plan → guide; folds redrawn | general rules |  |
| "Archaeon Gastronomia - Archaion Gast" | 4 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Architecture" | 8 | its mark changes; lookup: helper/route | general rules |  |
| "Architecture" | 4 | its mark changes | general rules |  |
| "Archived trips (1)" | 6 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Areopagus (Mars Hill)" | 27 | screen: plan → guide; folds redrawn | general rules |  |
| "Arrival time" | 54 | a field value changes | general rules |  |
| "Arrive in Acropolis at" | 16 | accepts being left empty | general rules |  |
| "Arrive in Lisbon at" | 29 | a field value changes | general rules |  |
| "Arrive in town at" | 65 | accepts being left empty | general rules |  |
| "Arrive on" | 95 | a field value changes | general rules |  |
| "Art & museums" | 10 | its mark changes; lookup: helper/route | general rules |  |
| "Art & museums" | 4 | its mark changes | general rules |  |
| "Athenian Agora / American School of " | 5 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 2 |
| "Athens Airport (Eleftherios Venizelo" | 13 | shows: "…" "…" "…" | general rules |  |
| "Athens Cathedral and the Little Metr" | 19 | screen: plan → guide; folds redrawn | general rules |  |
| "Athens central station (Larissis)" | 6 | cursor in SELECT#f-point; lookup: helper/route | general rules |  |
| "Automatic" | 17 | already the current choice: nothing to change | general rules |  |
| "Automatic (US dollar) Argentine peso" | 66 | a field value changes | general rules |  |
| "BACK BY all aboard 6:30 pm by road m" | 20 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "BACK BY all aboard 8:30 pm 7:45 pm" | 17 | fold opens; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "BACK BY to your flight by timetable " | 11 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Bar del Pla Modern tapas · 0.1 mi fr" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bar Pinotxo (La Boqueria) Market tap" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Barcelona Sants station Estació de F" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" | general rules |  |
| "Basilica of Saint John" | 6 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Beaches" | 8 | its mark changes; lookup: helper/route | general rules |  |
| "Beaches" | 4 | its mark changes | general rules |  |
| "Belém Tower" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "Bible sites" | 7 | its mark changes; lookup: helper/route | general rules |  |
| "Bible sites" | 4 | its mark changes | general rules |  |
| "Boarding day" | 61 | a field value changes | general rules |  |
| "Boarding pass or e-ticket, printed o" | 9 | shows: "…"; removes: "…" | general rules |  |
| "Boarding time" | 54 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Bon dia bon DEE-uh Good morning (Cat" | 26 | speaks: Bon dia | general rules |  |
| "Bon dia bon DEE-uh Good morning (Cat" | 2 | speaks: Bon dia | general rules |  |
| "Book tickets ↗" | 87 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 6 |
| "Book tickets ↗" | 3 | lookup: helper/route; lookup: helper/transit | general rules | 1 |
| "Book train ↗" | 22 | opens a new page: https://www.thetrainline.com/en/train-time | general rules |  |
| "Build my trip" | 46 | shows: "…" | general rules |  |
| "Build the guide" | 30 | shows: "…" | general rules |  |
| "Buongiorno bwon-JOR-noh Good morning" | 27 | speaks: Buongiorno; lookup: helper/voyage | general rules |  |
| "Buongiorno bwon-JOR-noh Good morning" | 1 | speaks: Buongiorno | general rules |  |
| "Bus · 1 h 51 min" | 10 | already the current choice: nothing to change | general rules |  |
| "Bus · 1 h 55 min" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Bus · 1 h 58 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus · 2 h" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus · 2 h" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus · 2 h 45 min" | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Bus · 29 min" | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Bus · 3 h 7 min · leave by 4:38 pm" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus · 40 min" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus · 44 min" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus · 48 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus 1 · 34 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus 1 · 42 min" | 1 | shows: "…"; lookup: helper/transit | general rules |  |
| "Bus 151 · 50 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Bus 204 · 50 min" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus 87) + 1 change · 45 min" | 23 | shows: "…"; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Bus 87) + 1 change · 55 min" | 21 | shows: "…"; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Bus AA960D + 1 change · 2 h 32 min" | 19 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 5 |
| "Bus B24 · 32 min" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus B24 · 34 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus L1492 + 1 change · 1 h 56 min" | 34 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Byzantine and Christian Museum" | 6 | screen: plan → guide; folds redrawn | general rules |  |
| "Café Zurich Café · 22 mi from Montse" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Cancel" | 2 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| "Capitoline Hill" | 26 | screen: plan → guide; folds redrawn | general rules |  |
| "Capitoline Hill Must-see Frees about" | 1 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Car or bus" | 134 | its mark changes | general rules |  |
| "Car or bus" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Casa Batlló" | 25 | screen: plan → guide; folds redrawn | general rules |  |
| "Casa Comtal - Granja Cafe Café · 0.2" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Casa Lucio Madrid classics · 0.2 mi " | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Casa Milà (La Pedrera)" | 24 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Castel dell'Ovo" | 7 | screen: plan → guide; folds redrawn | general rules |  |
| "Castel Nuovo" | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "Castel Sant'Angelo" | 27 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Castel Sant'Angelo Frees about 31 mi" | 1 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Change the name" | 12 | screen: guide → trip; folds redrawn | general rules |  |
| "Check out at" | 62 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Chocolatería San Ginés" | 26 | screen: plan → guide; folds redrawn | general rules |  |
| "Chocolatería San Ginés Churros · nex" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Choose sights" | 59 | screen: plan → sites; folds redrawn | general rules |  |
| "Choose sights" | 220 | screen: guide → sites; opens menupanel cdpanel | general rules |  |
| "Choose the kind of day Sightseeing f" | 60 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Church of Panagia Kapnikarea" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Church of Saint Nicholas, Splantzia" | 5 | screen: plan → guide; folds redrawn | general rules |  |
| "Church of Saint Titus" | 9 | screen: plan → guide; folds redrawn | general rules |  |
| "Church of the Most Holy Annunciation" | 15 | screen: plan → guide; folds redrawn | general rules |  |
| "Churches & faith" | 8 | its mark changes; lookup: helper/route | general rules |  |
| "Churches & faith" | 4 | its mark changes | general rules |  |
| "Civitavecchia cruise port" | 11 | shows: "…" "…" "…" (+# lines) | general rules |  |
| "Clara (Woman, American, warm) Maya (" | 105 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Clara Woman, American, warm" | 10 | already the current choice: nothing to change | general rules |  |
| "Classical Athens" | 21 | screen: plan → guide; folds redrawn | general rules |  |
| "Clear" | 8 | its mark changes | general rules |  |
| "Colosseum and Roman Forum" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Compare" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" | general rules | 2 |
| "Connect another device" | 61 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Count from another spot" | 22 | fold opens; shows: "…" "…" | general rules |  |
| "Daniel Man, American, calm" | 10 | its mark changes | general rules |  |
| "Dark" | 14 | its mark changes; the look of the app changes | general rules |  |
| "Date" | 86 | a field value changes | general rules |  |
| "Date" | 103 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Day plan" | 70 | screen: guide → plan; folds redrawn | general rules |  |
| "Deep" | 7 | its mark changes | general rules |  |
| "Departure time" | 56 | a field value changes | general rules |  |
| "Departure times in Google Maps" | 127 | opens a new page: https://www.google.com/maps/dir/?api=#&ori | general rules | 1 |
| "Details, day by day" | 11 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Device voice only" | 9 | its mark changes | general rules |  |
| "Dinner: why here" | 25 | fold opens; shows: "…" | general rules | 3 |
| "Diporto Old Athens taverna · 0.3 mi " | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Directions" | 11 | lookup: helper/route; lookup: tiles.openfreemap.org/planet/#_#_pt/#/#/#.pb | general rules |  |
| "Display" | 62 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Dov'è il bagno? doh-VEH eel BAHN-yoh" | 26 | speaks: Dov'è il bagno?; lookup: helper/voyage | general rules |  |
| "Dov'è il bagno? doh-VEH eel BAHN-yoh" | 1 | speaks: Dov'è il bagno? | general rules |  |
| "e.g. 189" | 21 | a field value changes | general rules |  |
| "e.g. a ball game, a festival, a conc" | 56 | a field value changes | general rules |  |
| "e.g. Athens, Lisbon, Nashville" | 161 | a field value changes | general rules | 4 |
| "e.g. Barcelona" | 79 | a field value changes | general rules | 2 |
| "e.g. K7M-4RX" | 47 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "e.g. Mediterranean 2027" | 38 | a field value changes | general rules |  |
| "e.g. Piraeus (Athens)" | 83 | a field value changes | general rules | 2 |
| "e.g. Rome, Nashville, Juneau" | 165 | a field value changes | general rules | 11 |
| "e.g. Santorini" | 145 | a field value changes | general rules |  |
| "e.g. Sun Princess" | 82 | a field value changes | general rules |  |
| "e.g. Taverna Platanos" | 51 | a field value changes | general rules |  |
| "Edit itinerary" | 26 | screen: lobby → trip; folds redrawn | general rules |  |
| "Edit this day" | 6 | screen: plan → trip; folds redrawn | general rules |  |
| "El Born Centre de Cultura" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "el Fornet Café · 0.2 mi from Palau d" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "El Nacional Food hall · 0.4 mi from " | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "El Nacional Food hall · 22 mi from M" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Eleanor Woman, British" | 10 | its mark changes | general rules |  |
| "End" | 35 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "English Spanish French German Italia" | 35 | a field value changes | general rules |  |
| "Entrance fee not included · more" | 83 | fold opens; shows: "…" | general rules | 1 |
| "Estimated cost: ≈ $0 (€0) (still add" | 10 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Estimated cost: ≈ $1,220 (€1,154) · " | 1 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| "Estimated cost: ≈ $939 (€888) · for " | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Eusebi Güell" | 3 | opens a new page: https://en.wikipedia.org/wiki/Eusebi_G%C#% | general rules |  |
| "Evet / Hayır eh-VET / HAH-yuhr Yes /" | 1 | speaks: Evet / Hayır; lookup: helper/voyage | general rules |  |
| "Famous" | 36 | folds redrawn; shows: "…" | general rules | 3 |
| "Famous sights" | 27 | its mark changes; lookup: helper/route | general rules |  |
| "Famous sights" | 4 | its mark changes | general rules |  |
| "Ferry" | 132 | shows: "…"; removes: "…" | general rules |  |
| "Ferry" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Ferry · 1 h 8 min" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Ferry at" | 28 | a field value changes | general rules |  |
| "Fill spare time with bonus stops nea" | 14 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Fill them in" | 11 | the page scrolls | general rules | 11 |
| "Find official tickets ↗" | 26 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/-#.#,#.#;-# | general rules | 3 |
| "Finish back at the hotel" | 3 | shows: "…" "…"; removes: "…" | general rules |  |
| "Fira caldera path" | 9 | screen: plan → guide; folds redrawn | general rules |  |
| "Fira old port (tender landing)" | 14 | shows: "…" "…" "…" (+# lines) | general rules |  |
| "Firkas fortress and Maritime Museum" | 6 | screen: plan → guide; folds redrawn | general rules |  |
| "Fish taverna at the harbor Seafood ·" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Flight" | 131 | shows: "…" "…"; removes: "…" | general rules |  |
| "Flight" | 32 | shows: "…" "…"; removes: "…" | general rules |  |
| "Flight at" | 30 | a field value changes | general rules |  |
| "Fonzie - The Burger's House Burger ·" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Food & markets" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Food & markets" | 4 | its mark changes | general rules |  |
| "Fortifications of Heraklion" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "From Athens Airport (Eleftherios Ven" | 51 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "From Heraklion cruise port, where yo" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "From Hotel in Plaka, where your day " | 70 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "From Hotel near Plaça de Catalunya, " | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "From Madrid Atocha station, where yo" | 12 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "From Moll Adossat cruise terminals, " | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "From where you are (your phone's loc" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "From your boarding pass" | 102 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Full day" | 29 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| "Getting around, costs and local word" | 30 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Go deeper: the Bible and churches" | 44 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Golden hour and photo spots · sunset" | 31 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Gothic Quarter & Cathedral" | 27 | screen: plan → guide; folds redrawn | general rules |  |
| "GPS off? Pick your spot" | 1 | fold opens; shows: "…" "…" | general rules |  |
| "Gràcia squares" | 25 | screen: plan → guide; folds redrawn | general rules |  |
| "Gràcies GRAH-see-uhs Thank you (Cata" | 25 | speaks: Gràcies | general rules |  |
| "Gràcies GRAH-see-uhs Thank you (Cata" | 2 | speaks: Gràcies | general rules |  |
| "Gran Vía" | 26 | screen: plan → guide; folds redrawn | general rules |  |
| "Grano Trattoria Italian · 0.2 mi fro" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Grazie GRAHT-see-eh Thank you" | 27 | speaks: Grazie; lookup: helper/voyage | general rules |  |
| "Grazie GRAHT-see-eh Thank you ▶" | 1 | speaks: Grazie | general rules |  |
| "Group trip" | 60 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Guide" | 69 | screen: plan → guide; folds redrawn | general rules |  |
| "Guide voice" | 61 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Half day" | 28 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| "Happy to walk a lot" | 9 | its mark changes; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Happy to walk a lot" | 4 | its mark changes | general rules |  |
| "Hard Rock Cafe American · next door " | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Hayır, teşekkürler HAH-yuhr, teh-she" | 1 | speaks: Hayır, teşekkürler; lookup: helper/voyage | general rules |  |
| "Henry Man, British" | 10 | its mark changes | general rules |  |
| "Heraklion Airport" | 4 | shows: "…"; removes: "…" "…" | general rules |  |
| "Heraklion Archaeological Museum" | 9 | screen: plan → guide; folds redrawn | general rules |  |
| "Heraklion cruise port" | 17 | shows: "…" "…" "…" | general rules |  |
| "Herb's Garden (Lato Hotel roof) Mode" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Hide" | 17 | already the current choice: nothing to change | general rules |  |
| "Historical Museum of Crete" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "History" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "History" | 4 | its mark changes | general rules |  |
| "Hola OH-lah Hello ▶" | 1 | speaks: Hola; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Hotel in central Vienna My hotel or " | 2 | shows: "…" "…"; removes: "…" | general rules |  |
| "Hotel in Plaka Hotel near Syntagma S" | 96 | shows: "…" "…" "…"; a field value changes | general rules |  |
| "Hotel name or address" | 58 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Hotel near Baixa-Chiado Hotel near A" | 6 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Hotel near Lions Square My hotel or " | 6 | shows: "…" "…"; removes: "…" | general rules |  |
| "Hotel near Plaça de Catalunya Hotel " | 57 | shows: "…" "…" "…" (+# lines); a field value changes | general rules |  |
| "Hotel near Puerta del Sol Hotel near" | 65 | a field value changes; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Hours to sightsee" | 114 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| "Hours, tickets and photo tips" | 22 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "House of the Virgin Mary" | 9 | screen: plan → guide; folds redrawn | general rules |  |
| "How we know" | 27 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "How you get to Lisbon" | 9 | the page scrolls | general rules | 9 |
| "How you leave Lisbon to go home" | 10 | the page scrolls | general rules | 10 |
| "I don't know these yet, continue" | 10 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "If you come back (1)" | 11 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Il conto, per favore eel KOHN-toh, p" | 26 | speaks: Il conto, per favore | general rules |  |
| "Il conto, per favore eel KOHN-toh, p" | 1 | speaks: Il conto, per favore | general rules |  |
| "Include them" | 7 | already the current choice: nothing to change | general rules |  |
| "Jerónimos Monastery" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "Join" | 19 | shows: "…"; a field value changes | general rules |  |
| "Journal" | 70 | screen: guide → journal; folds redrawn | general rules |  |
| "Jul 1 · Athens" | 214 | closes menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 1 ⚓ Athens In port · Ashore 8:00" | 6 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Jul 1 ⚓ New day In port · Ashore 8:0" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 10 〰 At sea At sea · No stops" | 105 | folds redrawn; shows: "…" "…" "…" | general rules |  |
| "Jul 10 · At sea" | 107 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Jul 11 · Messina" | 54 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 11 · Messina, staying aboard" | 1 | already the current choice: nothing to change | general rules |  |
| "Jul 11 ⚓ Messina In port · Ashore 8:" | 49 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 11 Messina" | 50 | already the current choice: nothing to change | general rules |  |
| "Jul 12 · Naples" | 54 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 12 ⚓ Naples In port · Ashore 7:0" | 49 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 12 Naples" | 48 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 13 · Rome" | 54 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 13 ⚓ Rome In port · Ashore 7:00 " | 48 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 13 Rome" | 47 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Jul 15 ↗ Barcelona Leaving · Flight " | 2 | lookup: helper/route; lookup: helper/transit | general rules |  |
| "Jul 15 ↘ Barcelona Arriving · Car or" | 2 | the page scrolls | general rules |  |
| "Jul 15 ↘ Barcelona Arriving · Ferry " | 1 | already the current choice: nothing to change | general rules |  |
| "Jul 15 ↘ Barcelona Arriving · Flight" | 1 | already the current choice: nothing to change | general rules |  |
| "Jul 15 ↘ Barcelona Arriving · Ship a" | 49 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 15 ↘ Barcelona Arriving · Train " | 3 | already the current choice: nothing to change | general rules |  |
| "Jul 15 ⚓ Barcelona Boarding · All ab" | 2 | already the current choice: nothing to change | general rules |  |
| "Jul 15 ⚓ Barcelona In port · Ashore " | 2 | the page scrolls | general rules |  |
| "Jul 15 Barcelona" | 49 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Jul 16 ⌂ Barcelona Land day · 9:00 a" | 82 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 18 · Barcelona" | 209 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Jul 18 ↗ Barcelona Leaving · Car or " | 1 | already the current choice: nothing to change | general rules |  |
| "Jul 18 ↗ Barcelona Leaving · Ferry l" | 1 | already the current choice: nothing to change | general rules |  |
| "Jul 18 ↗ Barcelona Leaving · Train l" | 51 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 18 ↘ Madrid Arriving · Train arr" | 54 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 19 ⌂ Madrid Land day · 9:00 am–6" | 51 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 20 · Madrid" | 157 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Jul 20 ↗ Madrid Leaving · Flight lea" | 52 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 3 ⌂ Athens Land day · 9:00 am–6:" | 99 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 4 ↘ Athens Arriving · Flight arr" | 2 | already the current choice: nothing to change | general rules |  |
| "Jul 4 ⚓ Athens Boarding · All aboard" | 43 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 5 · Heraklion" | 54 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 5 · Heraklion, staying aboard" | 1 | the look of the app changes | general rules |  |
| "Jul 5 · Lisbon" | 8 | already the current choice: nothing to change | general rules |  |
| "Jul 5 · Our summer trip" | 29 | already the current choice: nothing to change | general rules |  |
| "Jul 5 ↗ Heraklion Leaving · Flight l" | 6 | shows: "…"; removes: "…" "…" | general rules | 1 |
| "Jul 5 ↘ Heraklion Arriving · Flight " | 8 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules | 2 |
| "Jul 5 ⚓ Heraklion Boarding · All abo" | 4 | already the current choice: nothing to change | general rules |  |
| "Jul 5 ⚓ Heraklion In port · Ashore 7" | 44 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 6 · Kusadasi" | 54 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 6 ⌂ Heraklion Land day · 9:00 am" | 7 | shows: "…"; removes: "…" "…" | general rules |  |
| "Jul 6 ⚓ Kusadasi In port · Ashore 9:" | 50 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 6 Kusadasi" | 1 | already the current choice: nothing to change | general rules |  |
| "Jul 7 · Santorini" | 53 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 7 ⚓ Santorini In port · Ashore 7" | 50 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 7 Santorini" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 8 · Mykonos" | 54 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 8 ⚓ Mykonos In port · Ashore 8:0" | 51 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 8 Mykonos" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 9 · Chania" | 53 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 9 ⚓ Chania In port · Ashore 8:00" | 50 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 9 Chania" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jun 30 〰 At sea At sea · No stops" | 6 | lookup: helper/route; already the current choice: nothing to change | general rules |  |
| "Jun 30 · Athens" | 51 | closes menupanel cdpanel; folds redrawn | general rules |  |
| "Jun 30 · Our summer trip" | 6 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Jun 30 ↗ Athens Leaving · Flight lea" | 6 | the page scrolls | general rules |  |
| "Jun 30 ↘ Athens Arriving · Car or bu" | 6 | the page scrolls | general rules |  |
| "Jun 30 ↘ Athens Arriving · Ferry arr" | 6 | lookup: helper/route; already the current choice: nothing to change | general rules |  |
| "Jun 30 ↘ Athens Arriving · Flight ar" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jun 30 ↘ Athens Arriving · Ship arri" | 6 | the page scrolls | general rules |  |
| "Jun 30 ↘ Athens Arriving · Train arr" | 6 | lookup: helper/route; already the current choice: nothing to change | general rules |  |
| "Jun 30 ⌂ Athens Land day · 9:00 am–4" | 6 | the page scrolls | general rules |  |
| "Jun 30 ⚓ Athens Boarding · All aboar" | 6 | the page scrolls | general rules |  |
| "Jun 30 ⚓ Athens In port · Ashore 8:0" | 6 | the page scrolls | general rules |  |
| "K7MQ-4RX2" | 15 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Kaisariani monastery" | 9 | screen: plan → guide; folds redrawn | general rules |  |
| "Kato Mili windmills" | 7 | screen: plan → guide; folds redrawn | general rules |  |
| "Katsu Japanese · 0.3 mi from Gran Ví" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Kid-friendly" | 8 | its mark changes; lookup: helper/route | general rules |  |
| "Kid-friendly" | 4 | its mark changes | general rules |  |
| "Kilometers" | 17 | its mark changes | general rules |  |
| "Koi Sushi Bar Sushi · 0.2 mi from At" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Kusadasi cruise port" | 12 | shows: "…" "…" "…" | general rules |  |
| "Kuzina Modern Greek · 0.1 mi from An" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Kuzina Modern Greek · 0.2 mi from Ar" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "L'Ancora Café · 0.3 mi from Regional" | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "La Antoñita Spanish · 0.2 mi from Pl" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "La cuenta, por favor lah KWEN-tah po" | 25 | speaks: La cuenta, por favor; lookup: helper/voyage | general rules |  |
| "La cuenta, por favor lah KWEN-tah po" | 2 | speaks: La cuenta, por favor | general rules |  |
| "La Rambla & La Boqueria market" | 27 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Large" | 17 | its mark changes | general rules |  |
| "Leave at" | 67 | a field value changes | general rules |  |
| "LEAVE BY all aboard 5:00 pm estimate" | 8 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY all aboard 6:30 pm by road " | 12 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY all aboard 6:30 pm walk bac" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY all aboard 8:30 pm by timet" | 21 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY to your flight by timetable" | 6 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY to your flight estimate 11:" | 2 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| "LEAVE BY to your train by road map 1" | 3 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY to your train by timetable " | 23 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY to your train walk back 10:" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE IN all aboard 4:30 pm 4h 54m" | 4 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE IN all aboard 4:30 pm walk bac" | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Leave Lisbon at" | 18 | accepts being left empty | general rules |  |
| "Light" | 16 | its mark changes; the look of the app changes | general rules |  |
| "Light" | 8 | its mark changes | general rules |  |
| "Light day" | 28 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| "Limited walking" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Limited walking" | 4 | its mark changes | general rules |  |
| "Lions Square and 25th August Street" | 12 | screen: plan → guide; folds redrawn | general rules |  |
| "LIVE re-plan Preview" | 4 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Lleó Morera House" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Local favorites" | 28 | its mark changes; lookup: helper/route | general rules |  |
| "Local favorites" | 37 | shows: "…"; removes: "…" "…" (+# lines) | general rules | 3 |
| "Local favorites" | 4 | its mark changes | general rules |  |
| "Local sight (Sacrario di Cristo Re)" | 13 | screen: plan → guide; folds redrawn | general rules |  |
| "Local words · Catalan and Spanish" | 48 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Local words · Greek" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Local words · Italian" | 49 | fold opens; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "Local words · Turkish" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Los Caracoles Catalan classics · 0.3" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Luggage tags on every big bag" | 10 | shows: "…"; removes: "…" | general rules |  |
| "Lukumades Honey doughnuts · 0.2 mi f" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Lukumades Honey doughnuts · next doo" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Lunch: why here" | 27 | fold opens; shows: "…" | general rules | 1 |
| "Lütfen LEWT-fen Please" | 1 | speaks: Lütfen | general rules |  |
| "Lycabettus Hill" | 6 | screen: plan → guide; folds redrawn | general rules |  |
| "Lyceum" | 20 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Ma Che Vuoi? Italian · 0.2 mi from M" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Machi machi Café · 0.2 mi from Palau" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Machi machi Café · 22 mi from Montse" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Madrid Atocha station Madrid Chamart" | 13 | removes: "…"; a field value changes | general rules |  |
| "Madrid-Barajas Airport, Terminal 4 M" | 13 | removes: "…"; a field value changes | general rules |  |
| "Make my storybook" | 17 | shows: "…" "…" "…"; removes: "…" "…" | general rules | 16 |
| "Mama Tierra Greek · 0.3 mi from Nati" | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Mani Mani Peloponnese cooking · 0.3 " | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Map" | 23 | opens a new page: https://www.google.com/maps/search/?api=#& | general rules |  |
| "Mar 1 · New day" | 8 | already the current choice: nothing to change | general rules |  |
| "Mar 1 · Our summer trip" | 24 | already the current choice: nothing to change | general rules |  |
| "Mar 1 ↗ Lisbon Leaving · Flight leav" | 2 | the page scrolls | general rules |  |
| "Mar 1 ↗ New day Leaving · Flight lea" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 1 ↘ Lisbon Arriving · Flight arr" | 2 | the page scrolls | general rules |  |
| "Mar 1 ↘ New day Arriving · Flight ar" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 1 ⌂ Lisbon Land day · 9:00 am–6:" | 4 | removes: "…" | general rules |  |
| "Mar 1 ⌂ Lisbon Land day · 9:00 am–6:" | 10 | shows: "…"; removes: "…" | general rules |  |
| "Mar 1 ⌂ New day Land day · 9:00 am–1" | 4 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Mar 1 ⌂ New day Land day · 9:00 am–6" | 20 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Mar 1 ⚓ Lisbon Boarding · All aboard" | 2 | the page scrolls | general rules |  |
| "Mar 1 ⚓ Lisbon In port · Ashore 10:3" | 2 | the page scrolls | general rules |  |
| "Mar 1 ⚓ New day Boarding · All aboar" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 1 ⚓ New day In port · Ashore (ti" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Mar 2 · Athens" | 2 | lookup: tiles.openfreemap.org/planet/#_#_pt/#/#/#.; lookup: tiles.openfreemap.org/planet/#_#_pt/#/#/#. | general rules |  |
| "Mar 2 · Lisbon" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 2 ⌂ Lisbon Land day · 9:00 am–9:" | 12 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Mar 2 ⌂ Lisbon Land day · 9:00 am–9:" | 21 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 2 |
| "Mar 2 ⚓ Athens In port · Ashore 8:00" | 2 | the page scrolls | general rules |  |
| "Mar 3 〰 At sea At sea · No stops" | 24 | the page scrolls | general rules |  |
| "Mar 3 · At sea" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 3 ↗ At sea Leaving · Flight leav" | 16 | shows: "…" "…"; removes: "…" | general rules |  |
| "Mar 3 ↘ At sea Arriving · Flight arr" | 16 | shows: "…" "…"; removes: "…" | general rules | 4 |
| "Mar 3 ⌂ At sea Land day · 9:00 am–6:" | 16 | shows: "…" "…"; removes: "…" | general rules |  |
| "Mar 3 ⚓ At sea Boarding · All aboard" | 16 | shows: "…" "…"; removes: "…" | general rules | 4 |
| "Mar 3 ⚓ At sea In port · Ashore (tim" | 16 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules | 4 |
| "Mar 4 · A very long name that goes o" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 4 ⚓ A very long name that goes o" | 34 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 4 ⚓ New day In port · Ashore 8:0" | 20 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Mar 5 · <img src=x onerror=alert > &" | 8 | shows: "…"ZÜRICH"…" "…"Zürich"…" "…"Zürich"…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 5 ⌂ <img src=x onerror=alert > &" | 34 | shows: "…" "…"Zürich"…" "…"Zürich"…"; removes: "…" "…" (+# lines) | general rules |  |
| "Mar 6 ? Nowhereville-That-Does-Not-E" | 34 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 6 · Nowhereville-That-Does-Not-E" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 6 ↗ Nowhereville-That-Does-Not-E" | 4 | shows: "…"; removes: "…" | general rules |  |
| "Mar 6 ↘ Nowhereville-That-Does-Not-E" | 4 | shows: "…"; removes: "…" | general rules |  |
| "Mar 6 ⌂ Nowhereville-That-Does-Not-E" | 4 | shows: "…"; removes: "…" | general rules |  |
| "Mar 6 ⚓ Nowhereville-That-Does-Not-E" | 10 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules | 2 |
| "Mar 7 · Vienna" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 7 ↘ Vienna Arriving · Car or bus" | 4 | shows: "…"; removes: "…" | general rules |  |
| "Mar 7 ↘ Vienna Arriving · Ferry arri" | 4 | shows: "…"; removes: "…" | general rules |  |
| "Mar 7 ↘ Vienna Arriving · Flight arr" | 45 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 7 ↘ Vienna Arriving · Ship arriv" | 4 | the page scrolls | general rules |  |
| "Mar 7 ↘ Vienna Arriving · Train arri" | 4 | shows: "…"; removes: "…" | general rules |  |
| "Match my device" | 30 | already the current choice: nothing to change | general rules |  |
| "Maya Woman, American, bright" | 10 | its mark changes | general rules |  |
| "Medicines, valuables and chargers in" | 8 | shows: "…"; removes: "…" | general rules |  |
| "Merhaba MEHR-hah-bah Hello" | 1 | speaks: Merhaba; lookup: helper/voyage | general rules |  |
| "Messina Cathedral and the astronomic" | 12 | screen: plan → guide; folds redrawn | general rules |  |
| "Messina cruise terminal" | 12 | shows: "…" "…" "…" | general rules |  |
| "Metro · 1 h 9 min" | 27 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 1 |
| "Metro · 35 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L1 · 26 min" | 1 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Metro L1 + 1 change · 49 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L1, Atocha to Sol · about 14 m" | 26 | already the current choice: nothing to change | general rules |  |
| "Metro L1, Catalunya to Espanya, then" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L1, Sol to Antón Martín · abou" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L1, Tirso de Molina to Antón M" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2, Banco de España to Sol · a" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2, Banco de España to Sol · a" | 24 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2, Retiro to Sol · about 20 m" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2, Sagrada Família to Passeig" | 2 | lookup: helper/route; already the current choice: nothing to change | general rules |  |
| "Metro L2, Santo Domingo to Banco de " | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2, Sol to Ópera · about 15 mi" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2, Sol to Retiro · about 20 m" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2: Paral·lel => Badalona Pomp" | 24 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L3 Línea 3: Moncloa-El Casar ·" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L3, Catalunya to Passeig de Gr" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L3, Passeig de Gràcia to Catal" | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L3, Passeig de Gràcia to Catal" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L3, Plaza de España to Sol · a" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L3, Sol to Plaza de España · a" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L3: Trinitat Nova => Zona Univ" | 22 | already the current choice: nothing to change | general rules |  |
| "Metro L4, Barceloneta to Urquinaona " | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L4, Guinardó / Hospital de San" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L4, Jaume I to Urquinaona · ab" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L4, Passeig de Gràcia to Urqui" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L5, Diagonal to Sant Pau / Dos" | 2 | already the current choice: nothing to change | general rules |  |
| "Metro L5, Sagrada Família to Sant Pa" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Metro L5, Sant Pau / Dos de Maig to " | 18 | already the current choice: nothing to change | general rules |  |
| "Metro L5, Sant Pau / Dos de Maig to " | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L7 + 1 change · 54 min" | 22 | already the current choice: nothing to change | general rules |  |
| "Metro Line 1, Municipio to Dante · a" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M1, Monastiraki to Thiseio · a" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M1, Omonia to Monastiraki · ab" | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Metro M1, Omonia to Monastiraki · ab" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M1, Omonia to Monastiraki · ab" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M1: Kifissia → Piraeus · 1 h 8" | 1 | shows: "…"; lookup: helper/transit | general rules |  |
| "Metro M1: Kifissia → Piraeus · 1 h 8" | 40 | shows: "…" "…"; removes: "…" | general rules |  |
| "Metro M1: Piraeus → Kifissia · 48 mi" | 1 | already the current choice: nothing to change | general rules |  |
| "Metro M2 · 27 min" | 9 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Metro M2 · 28 min" | 3 | shows: "…"; removes: "…" | general rules |  |
| "Metro M2 · 30 min" | 1 | already the current choice: nothing to change | general rules |  |
| "Metro M2 · 49 min" | 1 | (nothing) | general rules | 1 |
| "Metro M2, Akropoli to Syntagma · abo" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M2, Syntagma to Akropoli · abo" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M3, Monastiraki to Syntagma · " | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M3, Monastiraki to Syntagma · " | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M3, Syntagma to Evangelismos ·" | 3 | already the current choice: nothing to change | general rules |  |
| "Metro M3: Dimotiko Theatro → Airport" | 2 | already the current choice: nothing to change | general rules |  |
| "Metro, Venezia to Trastevere FS, the" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Miles" | 17 | already the current choice: nothing to change | general rules |  |
| "Mirch Indian · 0.1 mi from Monastira" | 2 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 1 |
| "Mirch Indian · 0.3 mi from Areopagus" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Moll Adossat cruise terminals World " | 16 | shows: "…" "…" "…" (+# lines); removes: "…" | general rules |  |
| "Monastiraki and the flea market" | 21 | screen: plan → guide; folds redrawn | general rules |  |
| "Monegros Desert Festival" | 2 | opens a new page: https://monegrosfestival.com/en | general rules |  |
| "Money, manners and safety" | 51 | fold opens; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "Montserrat monastery" | 24 | screen: plan → guide; folds redrawn | general rules | 1 |
| "More" | 63 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "More about today" | 57 | fold opens; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "More nearby (17)" | 35 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "More options for this day" | 34 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Move Acropolis and Parthenon: drag, " | 3 | lookup: overpass.private.coffee/api/interpreter; lookup: overpass-api.de/api/interpreter | general rules | 3 |
| "Move Acropolis promenade (Dionysiou " | 3 | (nothing) | general rules | 3 |
| "Move Agia Ekaterini (St Catherine's " | 4 | (nothing) | general rules | 4 |
| "Move Ancient Agora: drag, or use the" | 4 | shows: "…"; removes: "…" | general rules | 3 |
| "Move Areopagus (Mars Hill): drag, or" | 3 | (nothing) | general rules | 3 |
| "Move Athens Cathedral and the Little" | 3 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 3 |
| "Move El Born Centre de Cultura: drag" | 1 | (nothing) | general rules | 1 |
| "Move Gothic Quarter & Cathedral: dra" | 1 | (nothing) | general rules | 1 |
| "Move Gran Vía: drag, or use the up a" | 1 | (nothing) | general rules | 1 |
| "Move La Rambla & La Boqueria market:" | 1 | (nothing) | general rules | 1 |
| "Move Lunch: drag, or use the up and " | 9 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 9 |
| "Move Monastiraki and the flea market" | 3 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 3 |
| "Move Museu Picasso: drag, or use the" | 1 | lookup: overpass.private.coffee/api/interpreter | general rules | 1 |
| "Move Palau de la Música Catalana: dr" | 1 | (nothing) | general rules | 1 |
| "Move Plaka and Anafiotika: drag, or " | 4 | (nothing) | general rules | 4 |
| "Move Santa Maria del Mar: drag, or u" | 1 | (nothing) | general rules | 1 |
| "Move Temple of Olympian Zeus and Had" | 4 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 4 |
| "Municipal Market (Agora)" | 7 | screen: plan → guide; folds redrawn | general rules |  |
| "Museo di Capodimonte" | 9 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Museu Picasso" | 27 | screen: plan → guide; folds redrawn | general rules |  |
| "Museum of Prehistoric Thera" | 10 | screen: plan → guide; folds redrawn | general rules |  |
| "Must-sees" | 37 | folds redrawn; shows: "…" | general rules | 2 |
| "My hotel or rental…" | 10 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| "Mykonos new port (Tourlos)" | 14 | shows: "…" "…" "…" | general rules |  |
| "Mykonos Town (Chora) lanes" | 5 | screen: plan → guide; folds redrawn | general rules |  |
| "Name or address" | 155 | a field value changes | general rules |  |
| "Name or code from your booking" | 145 | a field value changes | general rules |  |
| "Name this day" | 377 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Naples Cathedral and the Chapel of S" | 11 | screen: plan → guide; folds redrawn | general rules |  |
| "National Archaeological Museum" | 34 | screen: plan → guide; folds redrawn | general rules |  |
| "National Coach Museum" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "National Garden" | 24 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Natural History Museum of Crete" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Ne kadar? neh kah-DAHR How much?" | 1 | speaks: Ne kadar?; lookup: helper/voyage | general rules |  |
| "Next" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: 1866 Street market ›" | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Acrocorinth ›" | 6 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Acropolis and Parthenon ›" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Acropolis Museum ›" | 5 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Acropolis promenade (Dionysiou" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Agia Ekaterini (St Catherine's" | 10 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Agios Minas Cathedral ›" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Almudena Cathedral ›" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Areopagus (Mars Hill) ›" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Athens Cathedral and the Littl" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Byzantine and Christian Museum" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Casa Batlló ›" | 14 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Casa Milà (La Pedrera) ›" | 15 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Castel Sant'Angelo ›" | 10 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Chocolatería San Ginés ›" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Classical Athens ›" | 3 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: El Born Centre de Cultura ›" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Firkas fortress and Maritime M" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Gothic Quarter & Cathedral ›" | 14 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Gràcia squares ›" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Gran Vía ›" | 17 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: La Rambla & La Boqueria market" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Lycabettus Hill ›" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Lyceum ›" | 7 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Monastiraki and the flea marke" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Museu Picasso ›" | 19 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: National Archaeological Museum" | 11 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: National Garden ›" | 5 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Palace of the Chancellery ›" | 9 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Panathenaic Stadium ›" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Pantheon ›" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Philopappos Hill ›" | 7 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Piazza Navona ›" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Plaza de España ›" | 14 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Prado Museum ›" | 15 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Sant Pau Recinte Modernista ›" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Santa Maria del Mar ›" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: St Peter's Basilica ›" | 9 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Temple of Debod ›" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Temple of Olympian Zeus and Ha" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Venetian harbor and lighthouse" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Nights" | 129 | a field value changes | general rules |  |
| "No special needs" | 8 | already the current choice: nothing to change | general rules |  |
| "No special needs" | 4 | already the current choice: nothing to change | general rules |  |
| "No theme Footsteps of Paul Faith and" | 50 | a field value changes | general rules |  |
| "O Chiado Regional · 0.2 mi from Hote" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "O Thanasis Kebab and souvlaki · next" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Off" | 25 | its mark changes | general rules |  |
| "Off" | 7 | already the current choice: nothing to change | general rules |  |
| "Off the ship at" | 39 | accepts being left empty | general rules |  |
| "Official site ↗" | 7 | opens a new page: https://commons.wikimedia.org/w/index.php? | general rules | 3 |
| "Offline" | 59 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Oia village" | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "Old town lanes and Topanas" | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "OM Namaste Indian · 0.2 mi from Temp" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "On" | 56 | a field value changes | general rules |  |
| "On" | 9 | already the current choice: nothing to change | general rules |  |
| "On" | 7 | its mark changes | general rules |  |
| "Online check-in done, with any healt" | 9 | shows: "…"; removes: "…" | general rules |  |
| "Open the day plan" | 159 | screen: guide → plan; opens menupanel cdpanel | general rules |  |
| "Open the day plan" | 17 | screen: guide → plan; folds redrawn | general rules |  |
| "Open the guide" | 19 | screen: journal → guide; opens menupanel cdpanel | general rules |  |
| "Open the journal" | 47 | screen: guide → journal; folds redrawn | general rules |  |
| "Or choose what to untick yourself" | 14 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Or take metro · about 1 h 25 min · l" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Or take metro · about 1 h 25 min · l" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Or take metro · about 1 h 5 min" | 1 | shows: "…"; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Or the shuttle bus · about 45 min" | 8 | shows: "…"; lookup: helper/route | general rules |  |
| "Or tour bus · about 45 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Orfeó Català" | 2 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Our Lady of the Letter" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Padrão dos Descobrimentos" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Palace of Culture" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Palace of Knossos" | 6 | screen: plan → guide; folds redrawn | general rules |  |
| "Palace of the Chancellery" | 26 | screen: plan → guide; folds redrawn | general rules |  |
| "Palace of the Chancellery Frees litt" | 1 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| "Palau de la Música Catalana" | 26 | screen: plan → guide; folds redrawn | general rules |  |
| "Palau de la Música Catalana" | 2 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Palau de la Música Catalana and Hosp" | 2 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Panagia Kapnikarea" | 7 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Panagia Paraportiani church" | 8 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Pantheon" | 27 | screen: plan → guide; folds redrawn | general rules |  |
| "Park Güell" | 23 | screen: plan → guide; folds redrawn | general rules |  |
| "Park Güell" | 3 | opens a new page: https://en.wikipedia.org/wiki/Park_G%C#%BC | general rules |  |
| "Paseo del Prado" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Passport, valid well after the cruis" | 10 | shows: "…"; removes: "…" | general rules |  |
| "Pasticceria Irrera Pastry and granit" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "People traveling" | 28 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Per favore pehr fah-VOH-reh Please" | 24 | speaks: Per favore; lookup: helper/voyage | general rules |  |
| "Per favore pehr fah-VOH-reh Please ▶" | 1 | speaks: Per favore; lookup: helper/voyage | general rules |  |
| "Perdó per-DOH Excuse me (Catalan)" | 22 | speaks: Perdó; lookup: helper/voyage | general rules |  |
| "Perdó per-DOH Excuse me (Catalan) ▶" | 2 | speaks: Perdó | general rules |  |
| "Peskesi Cretan farm cooking · 0.1 mi" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Philopappos Hill" | 18 | screen: plan → guide; folds redrawn | general rules | 2 |
| "Piazza del Plebiscito and the Royal " | 12 | screen: plan → guide; folds redrawn | general rules | 2 |
| "Piazza Duomo cafés Café · next door " | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Piazza Navona" | 25 | screen: plan → guide; folds redrawn | general rules | 2 |
| "Piazza Navona Frees little time" | 1 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| "Pick Acrocorinth" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Acropolis and Parthenon" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Acropolis Museum" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Acropolis promenade (Dionysiou " | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Agia Ekaterini (St Catherine's " | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Agios Minas Cathedral" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Agios Nikolaos" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Akrotiri prehistoric town" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Alcalá de Henares" | 2 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Alcázar of Toledo" | 3 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Almudena Cathedral" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Altare della Patria" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Amalfi" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Pick Amphitheatre of Pompeii" | 7 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Ancient Agora" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Ancient Corinth" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Ancient Ephesus" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Anzio" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Apostolic Palace" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Aquarium Barcelona" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Ara Pacis" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Aragonese Castle" | 33 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Aranjuez" | 3 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Archaeological Museum of Mykono" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Archbasilica of St. John Latera" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Areopagus (Mars Hill)" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Army Museum" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Athens Cathedral and the Little" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Aurelian Walls" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Badia Vecchia Palace" | 31 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Balos lagoon" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Barceloneta beach" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica dell'Eremo" | 30 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica di Santa Maria Maggior" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica of Saint John" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica of Saint Paul Outside " | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica of Sant'Antonino" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica of St. Dominic" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica of St. Vincent de Paul" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Baths of Caracalla" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Bernabéu" | 2 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Botànic Garden of Barcelona" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Caelian Hill" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Calapaj-d'Alcontres Palace" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Camp Nou" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Canet de Mar" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Capitoline Hill" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Capitoline Museums" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Capri" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Casa Batlló" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Casa Milà (La Pedrera)" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Casa Vicens" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Caserta" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Castel dell'Ovo" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Castel Nuovo" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Castel Sant'Angelo" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Castelldefels" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Catacombs of Saint Gaudiosus" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Catacombs of San Gennaro" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Catania" | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Certosa di San Martino" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Chalkída" | 3 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Chersonissos" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Chiesa degli Ottimati" | 31 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Chinchón" | 2 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Chocolatería San Ginés" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of Carmel" | 33 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of El Salvador" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Church of Saint Nicholas, Splan" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of Saint Titus" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of San Francesco" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of San Ildefonso, Toledo" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Church of the Gesù" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of the Most Holy Annunci" | 34 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Circus Maximus" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Civitavecchia" | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Pick Classical Athens" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Colosseum and Roman Forum" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Column of Marcus Aurelius" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Contemporary Art Gallery" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Corinth Canal" | 5 | opens fitbox,fitSheet; folds redrawn | general rules | 1 |
| "Pick Cuatro Torres Business Area" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Cuseni House" | 33 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Delos island" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Delphi" | 2 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Delphi Archaeological Museum" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Delphi Theater" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick El Born Centre de Cultura" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick El Escorial monastery" | 2 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Pick El Greco Museum" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Falconieri Fountain" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Fira caldera path" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Flavian Amphitheater" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Fort of the Holy Saviour" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Fountain of Gennaro" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Fountain of Neptune" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Four Fountains" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Frascati" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Fundació Joan Miró" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Galleria Borghese" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Getafe" | 3 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Girona old town" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Gothic Quarter & Cathedral" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Gràcia squares" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Gran Teatre del Liceu" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Gran Vía" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Heraklion Archaeological Museum" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Herculaneum" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Historic Centre of Naples" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Pick Hotel Tramontano" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick House of the Ancient Hunt" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick House of the Faun" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick House of the Tragic Poet" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick House of the Vettii" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick House of the Virgin Mary" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Isola Bella" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Kaisariani monastery" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Kali Limenes (Fair Havens)" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Kato Mili windmills" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick La Rambla & La Boqueria market" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Las Ventas" | 3 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Lavrio" | 3 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Lido di Ostia" | 3 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Little Venice" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Lluís Companys Olympic Stadium" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Local sight (Palazzo Corvaja)" | 33 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Local sight (Sacrario di Cristo" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Local sight (Sanctuary of Athen" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Lupanar" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Lyceum" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick MACBA Barcelona Museum of Conte" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Macellum of Pozzuoli" | 5 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Maricel Museum" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Maritime Museum of Barcelona" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Maudes Hospital" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Mausoleum of Augustus" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Messina Cathedral and the astro" | 33 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Monastery of Pedralbes" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Monastery of San Juan de los Re" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Monastiraki and the flea market" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Montserrat monastery" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Monumental Cemetery of Messina" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Mosque of Cristo de la Luz" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Mount Vesuvius" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Museo di Capodimonte" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Museu Picasso" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Museum of the Inlaid Wood" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Mykonos Town (Chora) lanes" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Naples Cathedral and the Chapel" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick National Archaeological Museum" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick National Gallery of Athens" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick National Garden" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick National Museum of Archaeology" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick National Museum of Magna Græcia" | 33 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick National Museum of Natural Scie" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Naumachie" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Nea Kameni" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Numismatic Museum of Athens" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Oia village" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Old town lanes and Topanas" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Our Lady of the Letter" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palace of Culture" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palace of Knossos" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palace of the Chancellery" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palace of the Mount of Piety" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palau de la Música Catalana" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palau Güell" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palau Sant Jordi" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palazzo dei Duchi di Santo Stef" | 31 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palazzo Farnese" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Panagia Kapnikarea" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Panagia Paraportiani church" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Panathenaic Stadium" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Pantheon" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Parc de la Ciutadella" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Park Güell" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Paseo del Prado" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Phaistos palace" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Philopappos Hill" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza del Plebiscito and the R" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza del Popolo" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza IX Aprile" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza Navona" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza Tasso" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza Venezia" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza Vittoria" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piraeus" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Plaka and Anafiotika" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Platonic Academy" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Plaza de Cibeles" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Plaza de España" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Plaza Mayor and Puerta del Sol" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Pompeii" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Ponte Milvio" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Pozzuoli (ancient Puteoli)" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Pozzuoli Cathedral" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Prado Museum" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Procida" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Pyrgos village" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Quirinal Palace" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Rafina" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Reggio Calabria (ancient Rhegiu" | 24 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Reggio Calabria Cathedral" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Regional Museum of Messina" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Reina Sofía Museum (Guernica)" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Rethymno" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Retiro Park" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Rione Terra" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Roman Agora and Tower of the Wi" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Royal Basilica of Saint Francis" | 2 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Royal Chapel of St. Anthony of " | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Royal Citadel" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Royal Palace" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sagrada Família" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Saint Charles at the Four Fount" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Saint Peter of the Dominicans, " | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Salerno" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Samnite Palaestra" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick San Francesco di Paola Church" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick San Gregorio Armeno" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick San Lorenzo de El Escorial" | 3 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick San Luigi dei Francesi" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick San Pietro in Vincoli" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sansevero Chapel (Veiled Christ" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sant Pau del Camp" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sant Pau Recinte Modernista" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sant'Anna dei Lombardi Church" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sant'Anna di Palazzo Church" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sant'Eustochia" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Chiara Church" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Coloma de Cervelló" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Santa Maria Alemanna" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria del Carmine" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria del Mar" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria del Popolo" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria della Vittoria" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria di Montalto" | 33 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria sopra Minerva" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sedil Dominova" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Segovia" | 2 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Shrine of Sant'Antonio" | 33 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Shrine of the Virgin of the Ros" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sitges" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Small Port" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sorrento" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sorrento Cathedral" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Souda Bay War Cemetery" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Spaccanapoli and the historic c" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Spanish Steps" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Spata" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick St Peter's Basilica" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Stadio Olimpico" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Stadium of Delphi" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Synagogue of El Transito" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Synagogue of Santa María la Bla" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Syntagma Square and the changin" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Taormina" | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Tarquinia" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Tarragona" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Teatro di San Carlo" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Temple of Apollo" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Temple of Apollo in Delphi" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Temple of Artemis" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Temple of Debod" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Temple of Olympian Zeus and Had" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Temple of Poseidon at Sounion" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Terrassa" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Territorial Archaeological Muse" | 14 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick The Burial of the Count of Orga" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Thyssen-Bornemisza Museum" | 2 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Tibidabo" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Toledo" | 2 | shows: "…" "…" "…" (+# lines); lookup: overpass-api.de/api/interpreter | general rules |  |
| "Pick Toledo Cathedral" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Torre dell'Orologio/ Porta di M" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Torre Glòries" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Tossa de Mar" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Trajan's Forum" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Trevi Fountain" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Vatican Museums" | 13 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Pick Venetian harbor and lighthouse" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Via San Cesareo" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Villa Comunale" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Villa de Pasquale" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Villa Genoese Zerbi" | 33 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Villa of the Mysteries" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Villa Pollio" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Vittorio Emanuele III Gallery" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Zanca Palace" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pigeon Island castle" | 5 | screen: plan → guide; folds redrawn | general rules |  |
| "Piraeus cruise terminals" | 15 | cursor in SELECT#f-point | general rules |  |
| "Pizza Academy Pizza · 0.2 mi from Pl" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Plaça de Catalunya" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "Plaka" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Plaka and Anafiotika" | 25 | screen: plan → guide; folds redrawn | general rules |  |
| "Platonic Academy" | 25 | screen: plan → guide; folds redrawn | general rules |  |
| "Plaza de Cibeles" | 7 | screen: plan → guide; folds redrawn | general rules |  |
| "Plaza de España" | 23 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Plaza Mayor and Puerta del Sol" | 27 | screen: plan → guide; folds redrawn | general rules |  |
| "Port agent's phone" | 1 | fold opens; shows: "…" | general rules |  |
| "Port name, e.g. Kotor" | 72 | a field value changes | general rules |  |
| "Port shuttle bus · about 49 min" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Prado Museum" | 25 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Privacy" | 60 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Pyrgos village" | 9 | screen: plan → guide; folds redrawn | general rules |  |
| "Quanto costa? KWAHN-toh KOH-stah How" | 26 | speaks: Quanto costa? | general rules |  |
| "Quanto costa? KWAHN-toh KOH-stah How" | 1 | speaks: Quanto costa?; lookup: helper/voyage | general rules |  |
| "Rainy day: plan indoor sights" | 35 | its mark changes; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Rate Dionisos Zonar's" | 4 | fold opens; shows: "…" "…" | general rules |  |
| "Rate Karyatides" | 1 | fold opens; shows: "…" "…" | general rules |  |
| "Rate O glykyz" | 4 | fold opens; shows: "…" "…" | general rules |  |
| "Rate Scholarchion" | 5 | fold opens; shows: "…" "…" | general rules |  |
| "Rate Soltee" | 2 | fold opens; shows: "…" "…" | general rules |  |
| "Rate Strofi" | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Rate Tavern Kalokerinos" | 1 | fold opens; shows: "…" "…" | general rules |  |
| "Regional Museum of Messina" | 15 | screen: plan → guide; folds redrawn | general rules |  |
| "Relaxed" | 10 | its mark changes | general rules |  |
| "Relaxed" | 4 | its mark changes | general rules |  |
| "Remove" | 36 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| "Remove port" | 58 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| "Restaurant Abat Cisneros 0.1 mi from" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Restaurant Montserrat Mediterranean " | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Retiro Park" | 10 | screen: plan → guide; folds redrawn | general rules |  |
| "Rocca a Mare" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Roman Agora and Tower of the Winds" | 5 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Route and traffic in Google Maps" | 92 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Royal Palace" | 23 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Sagrada Família" | 27 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Saint Peter of the Dominicans, Herak" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Sansevero Chapel (Veiled Christ)" | 9 | screen: plan → guide; folds redrawn | general rules |  |
| "Sant Pau Recinte Modernista" | 25 | screen: plan → guide; folds redrawn | general rules |  |
| "Sant'Eustochia" | 11 | screen: plan → guide; folds redrawn | general rules |  |
| "Santa Maria Alemanna" | 12 | screen: plan → guide; folds redrawn | general rules |  |
| "Santa Maria del Mar" | 27 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Save" | 3 | removes: "…" "…" (+# lines); lookup: overpass-api.de/api/interpreter | general rules |  |
| "Search" | 146 | shows: "…"; cursor in INPUT#gtQ | general rules |  |
| "See it all" | 8 | its mark changes | general rules |  |
| "See it all" | 4 | its mark changes | general rules |  |
| "See photos" | 18 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules | 5 |
| "See the day plan" | 28 | screen: trip → plan; opens menupanel cdpanel | general rules |  |
| "See what fits" | 61 | screen: plan → sites; folds redrawn | general rules | 1 |
| "Share or rebuild the trip" | 34 | fold opens; shows: "…" "…" | general rules |  |
| "Share this trip" | 20 | shows: "…"; a field value changes | general rules |  |
| "Share with my group" | 16 | screen: lobby → settings; folds redrawn | general rules |  |
| "Shifu Ramen · 0.1 mi from Hotel near" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Ship" | 30 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Ship arrives" | 58 | a field value changes | general rules |  |
| "Ship docks" | 62 | a field value changes | general rules |  |
| "Ship's time" | 12 | a field value changes | general rules |  |
| "Ship's tour vs Kairoute" | 21 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Ship's tour vs Kairoute · save about" | 1 | fold closes; removes: "…" "…" (+# lines) | general rules | 1 |
| "Shopping" | 8 | its mark changes; lookup: helper/route | general rules |  |
| "Shopping" | 4 | its mark changes | general rules |  |
| "Short walks only" | 8 | its mark changes; lookup: helper/route | general rules |  |
| "Short walks only" | 4 | its mark changes | general rules |  |
| "Show" | 16 | its mark changes | general rules |  |
| "Show where I am on the map" | 51 | (nothing) | general rules | 35 |
| "Sì / No see / noh Yes / No" | 28 | speaks: Sì / No; lookup: helper/voyage | general rules |  |
| "Sì / No see / noh Yes / No ▶" | 1 | speaks: Sì / No; lookup: helper/voyage | general rules |  |
| "Si us plau see oos PLOW Please (Cata" | 22 | speaks: Si us plau; lookup: helper/voyage | general rules |  |
| "Si us plau see oos PLOW Please (Cata" | 2 | speaks: Si us plau; lookup: helper/route | general rules |  |
| "Sightseeing from my hotel Arriving (" | 174 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Sinathina Breakfast · 0.1 mi from An" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Sinathina Breakfast · 0.3 mi from Ar" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Skip them" | 8 | its mark changes; lookup: helper/route | general rules |  |
| "Small notes for porter tips" | 10 | shows: "…"; removes: "…" | general rules |  |
| "Sobrino de Botín Castilian roast · 0" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Souda Bay cruise port" | 15 | shows: "…" "…" "…" | general rules |  |
| "Spaccanapoli and the historic center" | 11 | screen: plan → guide; folds redrawn | general rules |  |
| "St Peter's Basilica" | 26 | screen: plan → guide; folds redrawn | general rules |  |
| "St Peter's Basilica Must-see Frees a" | 1 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Standard" | 15 | already the current choice: nothing to change | general rules |  |
| "Start" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Start time" | 55 | a field value changes | general rules |  |
| "Station name on your ticket" | 116 | a field value changes | general rules |  |
| "Staying on board this day (not going" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Stazione Marittima (Naples cruise te" | 10 | shows: "…" "…" "…" | general rules |  |
| "Steady" | 9 | already the current choice: nothing to change | general rules |  |
| "Steady" | 4 | already the current choice: nothing to change | general rules |  |
| "Stoa of Attalos" | 4 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Sun Jul 18 · Barcelona LEAVE BY to y" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Sun Jul 4 · Athens LEAVE BY all aboa" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Syntagma Square" | 1 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Syntagma Square and the changing of " | 9 | screen: plan → guide; folds redrawn | general rules |  |
| "Ta Karamanlidika tou Fani Deli and m" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taken off this day 1" | 27 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Tapas 'n' Friends Tapas · next door " | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Tapas 24 Tapas · 22 mi from Montserr" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Tàpies Museum" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Taxi or car · about 1 h 18 min" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 19 min" | 33 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 8 |
| "Taxi or car · about 1 h 19 min" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 19 min" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 2 min · leav" | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 1 h 23 min" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 1 h 35 min" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 45 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 52 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 1 h 55 min" | 17 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min" | 3 | already the current choice: nothing to change | general rules |  |
| "Taxi or car · about 12 min" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 12 min" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 12 min" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 12 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min · leave b" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 13 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 28 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 36 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 47 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 13 min" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 13 min" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 13 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 1 | shows: "…"; lookup: helper/route | general rules |  |
| "Taxi or car · about 13 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 2 | lookup: overpass.private.coffee/api/interpreter; already the current choice: nothing to change | general rules |  |
| "Taxi or car · about 14 min" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 14 min" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 14 min" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 14 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 14 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 15 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 15 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 16 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 16 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 16 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 17 min" | 71 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 3 |
| "Taxi or car · about 17 min" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 17 min" | 25 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Taxi or car · about 17 min" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 17 min" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 3 |
| "Taxi or car · about 17 min" | 5 | lookup: helper/route; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Taxi or car · about 17 min" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 17 min" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 17 min" | 1 | lookup: helper/route; already the current choice: nothing to change | general rules |  |
| "Taxi or car · about 18 min" | 60 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 4 |
| "Taxi or car · about 19 min" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 19 min" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 3 |
| "Taxi or car · about 19 min" | 2 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Taxi or car · about 20 min" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 22 min" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 24 min" | 7 | already the current choice: nothing to change | general rules |  |
| "Taxi or car · about 34 min" | 6 | lookup: overpass.private.coffee/api/interpreter; lookup: helper/route | general rules |  |
| "Taxi or car · about 38 min" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 41 min" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 45 min · leave b" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 55 min" | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 57 min" | 4 | already the current choice: nothing to change | general rules |  |
| "Taxi, after a 3-min walk to the road" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi, after a 3-min walk to the road" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi, after a 4-min walk to the road" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi, then a 3-min walk · about 15 m" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi, then a 7-min walk · about 23 m" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Teatro di San Carlo" | 8 | screen: plan → guide; folds redrawn | general rules | 2 |
| "Temple of Artemis" | 7 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Temple of Debod" | 22 | screen: plan → guide; folds redrawn | general rules |  |
| "Temple of Hephaestus" | 4 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Temple of Olympian Zeus and Hadrian'" | 24 | screen: plan → guide; folds redrawn | general rules |  |
| "Tender port (small boats take you as" | 29 | its mark changes; cursor in INPUT# | general rules |  |
| "Tender port (small boats take you as" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Terms of use" | 59 | screen: terms → settings | general rules |  |
| "Teşekkür ederim teh-shek-KEWR eh-deh" | 1 | speaks: Teşekkür ederim; lookup: helper/voyage | general rules |  |
| "The credit card for your onboard acc" | 12 | shows: "…"; removes: "…" | general rules |  |
| "The story" | 23 | fold closes; removes: "…" | general rules | 4 |
| "Ticket site ↗" | 40 | opens a new page: https://duckduckgo.com/static-pages/home-e | general rules | 4 |
| "Time" | 27 | a field value changes | general rules |  |
| "Train" | 131 | shows: "…" "…"; removes: "…" | general rules |  |
| "Train" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train · 1 h 22 min" | 2 | shows: "…"; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Train · 1 h 29 min" | 25 | already the current choice: nothing to change | general rules |  |
| "Train · 1 h 29 min · leave by 5:05 p" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "Train · 1 h 30 min · leave by 5:04 p" | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Train · 1 h 43 min · leave by 2:32 p" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train · 2 h 2 min · leave by 5:43 pm" | 20 | already the current choice: nothing to change | general rules | 1 |
| "Train · 54 min · leave by 2:31 pm" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train · 8 min · leave by 12:00 pm" | 11 | already the current choice: nothing to change | general rules |  |
| "Train A4: Kiato → Piraeus · 2 h 37 m" | 3 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Train A4: Piraeus → Kiato · 2 h 31 m" | 4 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Train at" | 30 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Train C1 + 1 change · 35 min · leave" | 22 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/-#.#,#.#;-# | general rules | 1 |
| "Train C10 · 48 min" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Train C3 · 18 min" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train R1 + 1 change · 38 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train R4 + 2 changes · 2 h 15 min" | 35 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train R5 + 2 changes · 2 h 10 min" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train R5 + 2 changes · 2 h 13 min" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train R5 + 2 changes · 2 h 8 min" | 10 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Train RG1, Barcelona-Plaça de Catalu" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Tram Line 28, Brasile / Imbarchi Car" | 8 | already the current choice: nothing to change | general rules |  |
| "Tram Line 28, Municipio to Brasile /" | 13 | already the current choice: nothing to change | general rules |  |
| "Trattoria del Popolo Sicilian · 0.2 " | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Trevi Fountain" | 27 | screen: plan → guide; folds redrawn | general rules |  |
| "Trevi Fountain Must-see Frees little" | 1 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| "Trip" | 133 | screen: plan → trip; closes menupanel cdpanel | general rules |  |
| "Trip" | 5 | screen: terms → trip; folds redrawn | general rules |  |
| "Trip name" | 113 | a field value changes | general rules |  |
| "Trip preferences" | 62 | screen: terms → settings; folds redrawn | general rules |  |
| "Tue Mar 2 · Athens 🚢 LEAVE BY all a" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Two Sizes Ice cream · 0.1 mi from Pa" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Una mesa para dos OO-nah MEH-sah PAH" | 25 | speaks: Una mesa para dos; lookup: helper/voyage | general rules |  |
| "Una mesa para dos OO-nah MEH-sah PAH" | 2 | speaks: Una mesa para dos | general rules |  |
| "Up to 30 minutes" | 9 | already the current choice: nothing to change | general rules |  |
| "Up to 30 minutes" | 4 | already the current choice: nothing to change | general rules |  |
| "Venetian harbor and Koules fortress" | 11 | screen: plan → guide; folds redrawn | general rules |  |
| "Venetian harbor and lighthouse" | 9 | screen: plan → guide; folds redrawn | general rules |  |
| "Vienna International Airport" | 2 | shows: "…"; removes: "…" "…" | general rules |  |
| "Views & nature" | 7 | its mark changes; lookup: helper/route | general rules |  |
| "Views & nature" | 4 | its mark changes | general rules |  |
| "Walk · 1 h" | 5 | shows: "…"; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Walk · 1 h 6 min" | 28 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Walk · 1 h 7 min" | 3 | lookup: helper/route | general rules | 3 |
| "Walk · 10 min" | 2 | lookup: helper/transit; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Walk · 11 min" | 8 | already the current choice: nothing to change | general rules |  |
| "Walk · 11 min" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Walk · 11 min" | 24 | already the current choice: nothing to change | general rules |  |
| "Walk · 12 min" | 24 | already the current choice: nothing to change | general rules |  |
| "Walk · 12 min" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 12 min" | 5 | lookup: helper/route; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Walk · 12 min" | 1 | lookup: helper/transit; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Walk · 12 min" | 1 | already the current choice: nothing to change | general rules |  |
| "Walk · 12 min" | 1 | already the current choice: nothing to change | general rules |  |
| "Walk · 13 min" | 25 | already the current choice: nothing to change | general rules |  |
| "Walk · 13 min" | 2 | lookup: overpass.private.coffee/api/interpreter; already the current choice: nothing to change | general rules |  |
| "Walk · 13 min" | 2 | lookup: overpass.private.coffee/api/interpreter; lookup: helper/transit | general rules |  |
| "Walk · 13 min" | 1 | already the current choice: nothing to change | general rules |  |
| "Walk · 13 min" | 6 | lookup: helper/route; already the current choice: nothing to change | general rules |  |
| "Walk · 15 min" | 20 | shows: "…"; removes: "…" | general rules | 1 |
| "Walk · 15 min" | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 15 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Walk · 15 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 15 min" | 1 | lookup: helper/transit; already the current choice: nothing to change | general rules |  |
| "Walk · 15 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 16 min" | 37 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 16 min" | 5 | already the current choice: nothing to change | general rules |  |
| "Walk · 16 min" | 1 | already the current choice: nothing to change | general rules |  |
| "Walk · 17 min" | 26 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 1 |
| "Walk · 17 min" | 50 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 17 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 18 min" | 31 | already the current choice: nothing to change | general rules |  |
| "Walk · 18 min" | 5 | already the current choice: nothing to change | general rules |  |
| "Walk · 18 min" | 1 | lookup: helper/transit; lookup: helper/route | general rules |  |
| "Walk · 19 min" | 6 | lookup: helper/transit; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Walk · 20 min" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 20 min" | 14 | already the current choice: nothing to change | general rules |  |
| "Walk · 20 min · leave by 11:55 am" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 22 min" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Walk · 22 min" | 1 | lookup: helper/route; lookup: helper/transit | general rules |  |
| "Walk · 23 min" | 6 | already the current choice: nothing to change | general rules |  |
| "Walk · 25 min" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 25 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 28 min" | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Walk · 29 min" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 30 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 30 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Walk · 31 min" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Walk · 31 min · leave by 7:14 pm" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 32 min" | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 32 min" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 33 min" | 38 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 5 |
| "Walk · 33 min" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 33 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 33 min · leave by 3:12 pm" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 34 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 36 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 37 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 37 min" | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Walk · 39 min" | 9 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Walk · 40 min" | 30 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 42 min" | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 45 min" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 45 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Walk · 46 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 47 min" | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 53 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 54 min" | 13 | shows: "…"; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Walk · 54 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 55 min · leave by 11:35 am" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 59 min" | 24 | shows: "…"; lookup: overpass.private.coffee/api/interpreter | general rules | 2 |
| "Walking route in Google Maps" | 288 | opens a new page: https://www.google.com/maps/dir/?api=#&ori | general rules | 5 |
| "Warm" | 8 | already the current choice: nothing to change | general rules |  |
| "What did you think? Anything to reme" | 67 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules | 3 |
| "What to have on you · 0 of 9 ready" | 26 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "What to look for" | 44 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "What we checked for this day 1 thing" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "What we checked for this day 3 thing" | 17 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "What we checked for this day All che" | 10 | fold opens; shows: "…" "…" "…" | general rules |  |
| "What's saved, day by day" | 7 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Wheelchair or scooter" | 10 | its mark changes; lookup: helper/route | general rules |  |
| "Wheelchair or scooter" | 4 | its mark changes | general rules |  |
| "Where do you want to go?" | 358 | shows: "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Wherever the plan says" | 6 | cursor in SELECT#cdWhere | general rules |  |
| "Wherever the plan says Park Güell" | 1 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Wherever the plan says Trevi Fountai" | 10 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Which airport? Choose yours Barcelon" | 6 | shows: "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Which ferry terminal? Choose yours M" | 4 | shows: "…"; removes: "…" "…" | general rules |  |
| "Which place? Choose yours Moll Adoss" | 6 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Which port? Choose yours Moll Adossa" | 4 | shows: "…"; removes: "…" "…" | general rules |  |
| "Which station? Choose yours Barcelon" | 6 | shows: "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Works of Antoni Gaudí - UNESCO World" | 3 | lookup: tiles.openfreemap.org/planet/#_#_pt/#/#/#.p; lookup: tiles.openfreemap.org/planet/#_#_pt/#/#/#.p | general rules |  |
| "wovenleafapps@gmail.com" | 21 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Young kids or a stroller" | 9 | its mark changes | general rules |  |
| "Young kids or a stroller" | 4 | its mark changes | general rules |  |
| "Your data" | 59 | screen: terms → settings; shows: "…" "…" "…" | general rules |  |
| "Your days: 4 days" | 11 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Your guide's voice" | 10 | already the current choice: nothing to change | general rules |  |
| "Your journal" | 23 | fold opens; shows: "…" "…" "…" | general rules |  |
| "Your journal · ★" | 13 | fold closes; removes: "…" "…" (+# lines) | general rules | 9 |
| "Your journal · ★★" | 11 | fold closes; removes: "…" "…" (+# lines) | general rules | 8 |
| "Your journal · ★★★" | 10 | fold closes; removes: "…" "…" (+# lines) | general rules | 7 |
| "Your journal · ★★★★" | 12 | fold closes; removes: "…" "…" (+# lines) | general rules | 8 |
| "Your journal · ★★★★★" | 12 | fold closes; removes: "…" "…" (+# lines) | general rules | 7 |
| "Your trip ready for offline on this " | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Zoom in" | 50 | shows: "…"; removes: "…" | general rules | 27 |
| "Zoom out" | 50 | shows: "…"; removes: "…" | general rules | 32 |
| "Γειά σας YAH-sas Hello (polite) ▶" | 4 | speaks: Γειά σας; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Ευχαριστώ ef-khah-ree-STOH Thank you" | 5 | speaks: Ευχαριστώ | general rules |  |
| "Καλημέρα kah-lee-MEH-rah Good mornin" | 5 | speaks: Καλημέρα | general rules |  |
| "Ναι / Όχι neh / OH-hee Yes / No ▶" | 4 | speaks: Ναι / Όχι; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Παρακαλώ pah-rah-kah-LOH Please / Yo" | 5 | speaks: Παρακαλώ | general rules |  |
| "Πόσο κάνει; POH-soh KAH-nee How much" | 4 | speaks: Πόσο κάνει;; lookup: helper/route | general rules |  |
| "Στην υγειά μας! steen ee-YAH mas Che" | 6 | speaks: Στην υγειά μας! | general rules |  |
| "Τον λογαριασμό, παρακαλώ ton loh-gha" | 5 | speaks: Τον λογαριασμό, παρακαλώ | general rules |  |
