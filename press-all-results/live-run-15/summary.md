# Every button pressed (live app)

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/. 2026-12-31 05:01 UTC.

| | |
|---|---|
| Presses made (real touch, one at a time, app put back before each) | 36560 |
| Different controls pressed | 30938 |
| Screens walked (trip x size x screen) | 176 |
| Presses that broke a rule | 605 in 233 classes |
| Greyed-out controls seen (cannot be pressed) | 548 |
| Action names in the app | 184 |
| ... pressed at least once | 124 |
| ... NOT PRESSED | 60 |
| ... cannot be pressed in a test (reason given below) | 0 |

## Trips and sizes

| Trip | Size | Presses | With a failure | Minutes |
|---|---|---|---|---|
| The example trip on a port day, 10:40 am, ashore in Heraklion (countdown, live controls) | phone | 2785 | 52 | 382 |
| The example trip on a port day, 10:40 am, ashore in Heraklion (countdown, live controls) | tablet | 2739 | 35 | 357 |
| The example trip: 21 days, cruise port days, a train day, flights (before the trip) | phone | 4473 | 102 | 1050 |
| The example trip: 21 days, cruise port days, a train day, flights (before the trip) | tablet | 5463 | 63 | 1001 |
| First open, no trip yet (intro, new trip steps, example offer) | phone | 679 | 8 | 123 |
| First open, no trip yet (intro, new trip steps, example offer) | tablet | 677 | 10 | 136 |
| Group trip: the example trip shared as a group (owner) | phone | 8331 | 133 | 1202 |
| Group trip: the example trip shared as a group (owner) | tablet | 8053 | 102 | 1190 |
| Links the app offers | phone | 1 | 1 | 0 |
| Odd and empty input: no place, no date, sea day alone, very long and marked-up names, impossible times | phone | 1675 | 56 | 53 |
| Odd and empty input: no place, no date, sea day alone, very long and marked-up names, impossible times | tablet | 1684 | 43 | 50 |

## Failures, one line per class

| Rule | Control | What happened | Seen | Where |
|---|---|---|---|---|
| COVERED | "All" | a finger cannot reach it: div.meter "Visits 2 h 45 min · Lunch 20 min · Walki" lies over it | 1x, phone | example: Choose sights, arrival by flight day (Athens) |
| COVERED | "Local favorites" | a finger cannot reach it: div.meter.near "Visits 2 h 45 min · Lunch 1 h · Walking " lies over it | 1x, phone | example: Choose sights, arrival by flight day (Athens) |
| DEAD | "Zoom in" | nothing a traveler can see, hear or get happened | 36x, phone+tablet | during, example, first, group, odd: Day plan, port (today) day (Heraklion); Day plan, arrival by flight day (Athens); Guide, arrival by flight day (Athens) (+14) after Jun 30 · Athens |
| DEAD | "Show where I am on the map" | nothing a traveler can see, hear or get happened | 33x, phone+tablet | during, example, first, group, odd: Day plan, port (today) day (Heraklion); Choose sights, arrival by flight day (Athens); Day plan, land day (Athens) (+14) after Jun 30 · Athens |
| DEAD | "Zoom out" | nothing a traveler can see, hear or get happened | 31x, phone+tablet | during, example, first, group, odd: Day plan, port (today) day (Heraklion); Day plan, arrival by flight day (Athens); Choose sights, arrival by flight day (Athens) (+14) after Jun 30 · Athens |
| DEAD | "Build the guide" (gen) | nothing a traveler can see, hear or get happened | 17x, phone+tablet | odd: Guide, land day (no place); Trip; Tour, land day (no place) (+5) |
| DEAD | "Build the guides for A very long name th" (genall) | nothing a traveler can see, hear or get happened | 9x, phone+tablet | odd: Guide, sea day (At sea); Tour, sea day (At sea); Day plan, sea day (At sea) (+2) after Lock this day > Download for offline > Build the guides for  |
| DEAD | "Move Lunch: drag, or use the up and down" | nothing a traveler can see, hear or get happened | 8x, phone+tablet | example, group: Day plan, arrival by flight day (Athens); Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "See photos" | nothing a traveler can see, hear or get happened | 5x, phone+tablet | example, group: Guide, arrival by ship day (Barcelona); Guide, arrival by train day (Madrid); Guide, embark day (Athens) (+1) after Hours, tickets and photo tips |
| DEAD | "Move Temple of Olympian Zeus and Hadrian" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, arrival by flight day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Monastiraki and the flea market: dr" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, arrival by flight day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Ancient Agora: drag, or use the up " | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, arrival by flight day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Athens Cathedral and the Little Met" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Acropolis promenade (Dionysiou Areo" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Plaka and Anafiotika: drag, or use " | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Acropolis and Parthenon: drag, or u" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Areopagus (Mars Hill): drag, or use" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Agia Ekaterini (St Catherine's Chur" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Official site ↗" | nothing a traveler can see, hear or get happened | 4x, tablet+phone | example, group: Guide, arrival by flight day (Athens); Guide, embark day (Athens); Guide, sea day (At sea) (+1) after Hours, tickets and photo tips > See photos |
| DEAD | "6 Trevi Fountain" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | group: Guide, embark day (Athens); Guide, arrival by train day (Madrid); Guide, sea day (At sea) after Jul 13 · Rome |
| DEAD | "‹" (prevday) | nothing a traveler can see, hear or get happened | 3x, tablet | odd: Guide, land day (no place); Day plan, land day (no place); Choose sights, land day (no place) |
| DEAD | "Book tickets ↗" | nothing a traveler can see, hear or get happened | 2x, phone+tablet | during, group: Trip; Tour, departure day (Barcelona) after Jul 5 ⚓ Heraklion In port · Ashore 7:00 am, all aboard 4:30  |
| DEAD | "How you get to Lisbon" | nothing a traveler can see, hear or get happened | 2x, tablet+phone | example, odd: Home after Plan a new trip > Personalize first |
| DEAD | "Compare" | nothing a traveler can see, hear or get happened | 2x, tablet | example: Day plan, embark day (Athens); Day plan, port day (Heraklion) after More about today > Ship's tour vs Kairoute |
| DEAD | "Athenian Agora / American School of Clas" | nothing a traveler can see, hear or get happened | 2x, phone | group: Guide, embark day (Athens); Guide, arrival by train day (Madrid) after Jun 30 · Athens > How we know |
| DEAD | "Ticket site ↗" | nothing a traveler can see, hear or get happened | 2x, phone+tablet | group: Day plan, departure day (Barcelona) after Mark booked |
| DEAD | "Fill them in" | nothing a traveler can see, hear or get happened | 2x, phone+tablet | odd: Home after Plan a new trip > Personalize first |
| DEAD | "Taxi or car · about 19 min" | nothing a traveler can see, hear or get happened | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 11 · Messina |
| DEAD | "Your journal · ★★★★" | nothing a traveler can see, hear or get happened | 1x, phone | example: Guide, land day (Athens) after Your journal > ★ |
| DEAD | "Your journal · ★★★★★" | nothing a traveler can see, hear or get happened | 1x, phone | example: Guide, land day (Athens) after Your journal > ★ |
| DEAD | "Metro L2, Banco de España to Sol · about" | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, arrival by flight day (Athens) after Jul 20 · Madrid > Taxi or car · about 1 h 2 min · leave by 1 |
| DEAD | "2 Panathenaic Stadium" | nothing a traveler can see, hear or get happened | 1x, phone | example: Guide, arrival by flight day (Athens) after Your journal |
| DEAD | "Walk · 39 min" | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, land day (Athens) after Jul 2 · Athens |
| DEAD | "Venetian harbor and Koules fortress" | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, land day (Athens) after Jul 5 · Heraklion |
| DEAD | "Taxi or car · about 15 min" | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, land day (Athens) after Jul 2 · Athens > Walk · 11 min |
| DEAD | "Train · 1 h 57 min · leave by 5:48 pm" | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, land day (Athens) after Jul 13 · Rome > Taken off this day 1 |
| DEAD | "Add Lido di Ostia" (fitadd) | nothing a traveler can see, hear or get happened | 1x, phone | example: Choose sights, land day (Athens) after Jul 13 · Rome > Needs 4 h 35 min |
| DEAD | "Plaça de Catalunya" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Day plan, arrival by flight day (Athens) after Jul 18 · Barcelona > Walk · 59 min > Take Walk and leave out |
| DEAD | "Move El Born Centre de Cultura: drag, or" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Day plan, arrival by ship day (Barcelona) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Santa Maria del Mar: drag, or use t" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Day plan, arrival by ship day (Barcelona) after More > ⠿ Change the order (drag the stops) |
| DEAD | "What to look for" | nothing a traveler can see, hear or get happened | 1x, phone | group: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 10  |
| DEAD | "Monegros Desert Festival" | nothing a traveler can see, hear or get happened | 1x, phone | group: Day plan, arrival by ship day (Barcelona) after More about today |
| DEAD | "Share with my group" | nothing a traveler can see, hear or get happened | 1x, phone | group: Tour, embark day (Athens) after kairoute > More |
| DEAD | "3 Lyceum" | nothing a traveler can see, hear or get happened | 1x, phone | group: Guide, arrival by flight day (Athens) |
| DEAD | "2 Classical Athens" | nothing a traveler can see, hear or get happened | 1x, phone | group: Guide, port day (Heraklion) after Jul 2 · Athens > ▶ Play |
| DEAD | "Walk · 33 min" | nothing a traveler can see, hear or get happened | 1x, phone | group: Day plan, land day (Athens) after Jul 19 · Madrid > Train C10 · 48 min |
| DEAD | "Your journal · ★★" | nothing a traveler can see, hear or get happened | 1x, phone | group: Guide, sea day (At sea) after Jun 30 · Athens > Your journal > ★ |
| DEAD | "Move Plaza Mayor and Puerta del Sol: dra" | nothing a traveler can see, hear or get happened | 1x, phone | group: Day plan, arrival by train day (Madrid) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Chocolatería San Ginés: drag, or us" | nothing a traveler can see, hear or get happened | 1x, phone | group: Day plan, arrival by train day (Madrid) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Gran Vía: drag, or use the up and d" | nothing a traveler can see, hear or get happened | 1x, phone | group: Day plan, arrival by train day (Madrid) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Walk · 16 min" | nothing a traveler can see, hear or get happened | 1x, phone | group: Day plan, arrival by train day (Madrid) after Jul 2 · Athens > Taxi or car · about 13 min |
| DEAD | "5 Acropolis Museum" | nothing a traveler can see, hear or get happened | 1x, tablet | group: Guide, embark day (Athens) after Jul 2 · Athens |
| DEAD | "Taxi or car · about 15 min" | nothing a traveler can see, hear or get happened | 1x, tablet | group: Day plan, arrival by flight day (Athens) after Jul 3 · Athens > Taxi or car · about 20 min |
| DEAD | "▶ Play" | nothing a traveler can see, hear or get happened | 1x, tablet | group: Tour, embark day (Athens) after kairoute > Privacy > Guide |
| DEAD | "6 St Peter's Basilica" | nothing a traveler can see, hear or get happened | 1x, tablet | group: Guide, port day (Heraklion) after Jul 13 · Rome |
| DEAD | "2 Royal Palace" | nothing a traveler can see, hear or get happened | 1x, tablet | group: Guide, port day (Heraklion) after Jul 19 · Madrid |
| DEAD | "How we know" | nothing a traveler can see, hear or get happened | 1x, tablet | group: Tour, land day (Athens) after Let's go > I'm here |
| DEAD | "2 Philopappos Hill" | nothing a traveler can see, hear or get happened | 1x, tablet | group: Guide, sea day (At sea) after Jul 2 · Athens |
| DEAD | "How you leave Lisbon to go home" | nothing a traveler can see, hear or get happened | 1x, tablet | odd: Home after Plan a new trip > Personalize first |
| JUMP | "Fill them in" | the app scrolled the screen by itself, 662 px up under the finger at once (scrollIntoView in H.; focus in H.) | 11x, phone+tablet | during, example, first, group, odd: Tour, port (today) day (Heraklion); Home; First open (+1) after Home > Plan a new trip > Personalize first |
| JUMP | "★" (raterow) | things on the screen moved 1138 px up under the finger at once | 10x, phone | during: Home; Day plan, port (today) day (Heraklion) after Continue trip > Jul 4 · Athens |
| JUMP | "How you leave Lisbon to go home" | the app scrolled the screen by itself, 950 px up under the finger at once (scrollIntoView in H.; focus in H.) | 10x, phone+tablet | during, example, first, group, odd: Tour, port (today) day (Heraklion); Home; First open (+1) after Home > Plan a new trip > Personalize first |
| JUMP | "How you get to Lisbon" | the app scrolled the screen by itself, 694 px up under the finger at once (scrollIntoView in H.; focus in H.) | 9x, phone+tablet | during, example, first, group, odd: Tour, port (today) day (Heraklion); Home; First open (+2) after Home > Plan a new trip > Personalize first |
| JUMP | "Try again" (gen) | the app scrolled the screen by itself, 215 px down under the finger at once (scrollBy in window. < run < render; scrollTo in window. < toTop < guideNoAI) | 9x, phone+tablet | odd: Guide, land day (no place); Guide, port day (A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on); Day plan, land day (no place) (+2) after Mar 4 · A very long name that goes on and on A very long nam |
| JUMP | "Memory video" (memmake) | the app scrolled the screen by itself, 128 px up under the finger at once (scrollBy in window. < run < render; scrollBy in window. < run < https) | 8x, phone | during, first, group: Home; Guide, port (today) day (Heraklion); First open (+5) after Continue trip > Journal |
| JUMP | "Your journal · ★★" | the app scrolled the screen by itself, 177 px down under the finger at once | 8x, phone+tablet | example, group: Guide, land day (Athens); Guide, arrival by ship day (Barcelona); Guide, arrival by flight day (Athens) (+2) after Your journal > ★ |
| JUMP | 2 controls, e.g. "★" | things on the screen moved 316 px down under the finger at once: "Welcome to the Agora, the heart of ancient Athens." (303 px) came in above it | 8x, phone | example, group: Guide, arrival by flight day (Athens) after Your journal |
| JUMP | 5 controls, e.g. "Taxi or car · about 1 h 2 min · leave by" | things on the screen moved 361 px down under the finger once the screen settled: "Use Ctrl + scroll to zoom the mapUse two fingers t" (375 px) came in above it | 7x, tablet+phone | during, example, group: Day plan, port (today) day (Heraklion); Day plan, arrival by flight day (Athens); Day plan, land day (Athens) after Jul 20 · Madrid |
| JUMP | "Your journal · ★" | the app scrolled the screen by itself, 177 px down under the finger at once | 7x, phone+tablet | example, group: Guide, land day (Athens); Guide, arrival by ship day (Barcelona); Guide, arrival by train day (Madrid) (+1) after Your journal > ★ |
| JUMP | "Your journal · ★★★★★" | the app scrolled the screen by itself, 177 px down under the finger at once | 7x, phone+tablet | example, group: Guide, land day (Athens); Guide, arrival by ship day (Barcelona); Guide, arrival by flight day (Athens) (+1) after Your journal > ★ |
| JUMP | 2 controls, e.g. "Taxi or car · about 1 h 20 min" | things on the screen moved 83 px up under the finger at once: "Getting around, costs and local words Getting arou" (79 px) went away above it | 7x, tablet | example, group: Day plan, arrival by flight day (Athens); Guide, arrival by flight day (Athens); Day plan, port day (Heraklion) (+3) after Jul 17 · Barcelona > Train R4 + 2 changes · 2 h 15 min |
| JUMP | "Your journal · ★★★★" | the app scrolled the screen by itself, 177 px down under the finger at once | 6x, phone+tablet | example, group: Guide, land day (Athens); Guide, arrival by ship day (Barcelona); Guide, arrival by train day (Madrid) after Your journal > ★ |
| JUMP | "Your journal · ★★★" | the app scrolled the screen by itself, 177 px down under the finger at once | 5x, phone+tablet | example, group: Guide, land day (Athens); Guide, arrival by ship day (Barcelona); Guide, arrival by train day (Madrid) after Your journal > ★ |
| JUMP | 1 controls, e.g. "Remove the day" (dmremoveyes) | things on the screen moved 216 px down under the finger at once: "Still needed for your plan: 1 Each day is planned " (157 px) came in above it | 4x, tablet | during, example, group: Trip; Guide, port day (Heraklion) after ✕ Remove this day |
| JUMP | 1 controls, e.g. "Mar 3 ↘ At sea Arriving · Flight arrives" | things on the screen moved 70 px up under the finger at once: "When your flight lands in At sea (Wed Mar 3)" (60 px) went away above it | 4x, phone | odd: Guide, sea day (At sea); Tour, sea day (At sea); Day plan, sea day (At sea) (+1) after Lock this day > Download for offline > Sightseeing from my h |
| JUMP | 1 controls, e.g. "Mar 3 ⚓ At sea In port · Ashore (time no" | things on the screen moved 70 px up under the finger at once: "The ship's arrival and all-aboard times in At sea " (60 px) went away above it | 4x, phone | odd: Guide, sea day (At sea); Tour, sea day (At sea); Day plan, sea day (At sea) (+1) after Lock this day > Download for offline > Sightseeing from my h |
| JUMP | 1 controls, e.g. "Mar 3 ⚓ At sea Boarding · All aboard (ti" | things on the screen moved 70 px up under the finger at once: "All-aboard time on boarding day in At sea (Wed Mar" (60 px) went away above it | 4x, phone | odd: Guide, sea day (At sea); Tour, sea day (At sea); Day plan, sea day (At sea) (+1) after Lock this day > Download for offline > Sightseeing from my h |
| JUMP | "Walk · 55 min" | the app scrolled the screen by itself, 544 px up under the finger at once (scrollBy in window. < run < render) | 3x, phone+tablet | during, first: Home; Day plan, port (today) day (Heraklion); First open after Continue trip > Jul 3 · Athens |
| JUMP | 2 controls, e.g. "★" (raterow) | things on the screen moved 722 px up under the finger once the screen settled: "Plan this day ✨ Suggest my tour ⠿ Change the order" (482 px) went away above it | 3x, tablet | during, group: Day plan, port (today) day (Heraklion); Day plan, arrival by flight day (Athens) after Jul 4 · Athens |
| JUMP | 1 controls, e.g. "Taxi or car · about 1 h 20 min" | things on the screen moved 62 px up under the finger at once: "Metro L1, Catalunya to Espanya, then Train R5, Bar" (77 px) went away above it | 3x, tablet | during, example, group: Day plan, port (today) day (Heraklion); Day plan, land day (Athens) after Jul 17 · Barcelona > Metro L1, Catalunya to Espanya, then Tr |
| JUMP | "When you leave Lisbon to go home" | the app scrolled the screen by itself, 1079 px up under the finger at once (scrollIntoView in H.; focus in H.) | 3x, phone+tablet | example, odd: Home after Plan a new trip > Train > Station name on your ticket = Our  |
| JUMP | "Bus · 1 h 55 min" | things on the screen moved 1046 px up under the finger at once | 3x, phone | example, group: Day plan, arrival by flight day (Athens); Day plan, land day (Athens) after Jul 17 · Barcelona > Train R5 + 2 changes · 2 h 10 min |
| JUMP | "✎ Rename" (daytitle) | things on the screen moved 191 px down under the finger at once | 3x, phone | odd: Guide, port day (A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on); Tour, port day (A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on); Day plan, port day (A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on) |
| JUMP | 3 controls, e.g. "Light 2½ h" (daylen) | things on the screen moved 55 px down under the finger at once: "Choose sights🧭 Get there More Plan this day ✨ Sug" (55 px) came in above it | 3x, tablet | odd: Day plan, land day (no place) after Mar 2 · Lisbon > Build the Lisbon guide > 9:00 am–9:00 am 0  |
| JUMP | "Make my storybook" | the app scrolled the screen by itself, 73 px up under the finger at once (scrollBy in window. < run < render; scrollBy in window. < run < https) | 2x, phone | during: Home; Guide, port (today) day (Heraklion) after Continue trip > Journal |
| JUMP | "Walking route in Google Maps" | the app scrolled the screen by itself, 62 px down under the finger at once (scrollBy in window. < run < render; scrollBy in window. < run < https) | 2x, phone | during, group: Trip; Day plan, land day (Athens) after Jul 5 ⚓ Heraklion In port · Ashore 7:00 am, all aboard 4:30  |
| JUMP | "Your hotel in Heraklion" (needgo) | things on the screen moved 60 px down under the finger at once | 2x, phone | during: Day plan, port (today) day (Heraklion); Guide, port (today) day (Heraklion) after Trip > + Add a day |
| JUMP | "Remove this day" (delday) | things on the screen moved 915 px down under the finger at once | 2x, tablet | during, odd: Guide, port (today) day (Heraklion); Trip after Trip > Jul 10 〰 At sea At sea · No stops |
| JUMP | 2 controls, e.g. "Show where I am on the map" | things on the screen moved 122 px down under the finger at once (the control itself moved): "2sights 0.2 miwalking Choose sights🧭 Get there Mo" (109 px) came i | 2x, phone | example: Trip; Guide, arrival by flight day (Athens) after + Add a port day > Port name, e.g. Kotor = Piraeus |
| JUMP | "Bus AA960D + 1 change · 2 h 32 min" | the app scrolled the screen by itself, 2032 px up under the finger once the screen settled (scrollBy in window. < run < render; scrollBy in window. < run < http | 2x, phone+tablet | example, group: Trip; Day plan, sea day (At sea) after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 13  |
| JUMP | 1 controls, e.g. "★" | things on the screen moved 250 px up under the finger at once: "Wikipedia: Ancient Agora of AthensAmerican School " (256 px) went away above it | 2x, phone | example, group: Guide, arrival by flight day (Athens) after Your journal |
| JUMP | 1 controls, e.g. "Jul 4 ↘ Athens Arriving · Flight arrives" | things on the screen moved 70 px up under the finger at once: "When your flight lands in Athens (Sun Jul 4)" (60 px) went away above it | 2x, phone | group: Guide, embark day (Athens); Day plan, embark day (Athens) after Trip > Sightseeing from my hotel Arriving (flight, train or  |
| JUMP | 2 controls, e.g. "Jul 5 ↘ Heraklion Arriving · Flight arri" | things on the screen moved 116 px up under the finger at once: "!Not ready for offline yetDownload for offline" (84 px) went away above it | 2x, phone | group, odd: Day plan, port day (Heraklion); Trip after Trip > Sightseeing from my hotel Arriving (flight, train or  |
| JUMP | "Philopappos Hill" | the app scrolled the screen by itself, 689 px up under the finger once the screen settled (scrollBy in window. < run < render; scrollBy in window. < run < https | 2x, phone+tablet | group: Day plan, sea day (At sea) after Jul 2 · Athens |
| JUMP | 1 controls, e.g. "Rate GH Attikos" | things on the screen moved 309 px down under the finger at once: "Arrive10:26 amLeave11:11 am2 Philopappos Hill45 mi" (296 px) came in above it | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 2 · Athens |
| JUMP | "Walk · 59 min" | the app scrolled the screen by itself, 163 px up under the finger at once (scrollBy in window. < run < render; scrollBy in window. < run < https) | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 18 · Barcelona |
| JUMP | "Taxi or car · about 14 min" | the app scrolled the screen by itself, 62 px down under the finger at once (scrollBy in window. < run < render; scrollBy in window. < run < https) | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jun 30 · Athens > ★ |
| JUMP | 1 controls, e.g. "Rate Greek House Attikos" | things on the screen moved 705 px down under the finger at once: "Arrive11:19 amLeave12:49 pm3 Acropolis Museum1 h 3" (460 px) came in above it | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 2 · Athens > Metro M2 · 38 min |
| JUMP | "Walk · 30 min" | the app scrolled the screen by itself, 2105 px down under the finger at once (scrollTo in window. < toTop) | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 2 · Athens > Rate O glykyz |
| JUMP | "Walk · 32 min" | things on the screen moved 1000 px up under the finger at once | 1x, tablet | during: Home after Continue trip > Jul 2 · Athens > ★ |
| JUMP | "National Archaeological Museum" | the app scrolled the screen by itself, 90 px up under the finger at once (scrollTop in https < render; scrollTop in run < render < https) | 1x, tablet | during: Day plan, port (today) day (Heraklion) after Jul 12 · Naples |
| JUMP | 1 controls, e.g. "Spaccanapoli and the historic center" | things on the screen moved 142 px up under the finger at once: "Travel time: the day plan's own ride back, from wh" (134 px) went away above it | 1x, phone | example: Day plan, arrival by flight day (Athens) after Jul 12 · Naples |
| JUMP | 1 controls, e.g. "Tram · 29 min" | things on the screen moved 158 px down under the finger once the screen settled: "Leave8:01 amSOff the ship at Stazione Marittima (N" (157 px) came in above it | 1x, phone | example: Day plan, arrival by flight day (Athens) after Jul 12 · Naples |
| JUMP | "Walk · 11 min" | things on the screen moved 920 px down under the finger at once | 1x, phone | example: Day plan, arrival by flight day (Athens) after Jul 19 · Madrid > Metro L2, Santo Domingo to Banco de España |
| JUMP | "Pick Temple of Poseidon at Sounion" | the app scrolled the screen by itself, 1740 px down under the finger at once (scrollTo in window. < toTop) | 1x, phone | example: Choose sights, arrival by flight day (Athens) |
| JUMP | "★" | the app scrolled the screen by itself, 1849 px down under the finger at once (scrollTo in window. < toTop) | 1x, phone | example: Guide, arrival by flight day (Athens) after Your journal |
| JUMP | "Zoom in" | things on the screen moved 2630 px down under the finger at once | 1x, phone | example: Guide, sea day (At sea) after Open the day plan |
| JUMP | "More about today" | things on the screen moved 2149 px down under the finger at once (the control itself moved) | 1x, phone | example: Guide, sea day (At sea) after Open the day plan |
| JUMP | "Walk · 39 min" | things on the screen moved 160 px down under the finger at once | 1x, phone | example: Day plan, land day (Athens) after Jul 2 · Athens |
| JUMP | "Venetian harbor and Koules fortress" | things on the screen moved 209 px up under the finger at once | 1x, phone | example: Day plan, land day (Athens) after Jul 5 · Heraklion |
| JUMP | 1 controls, e.g. "Walk · 42 min" | things on the screen moved 606 px up under the finger once the screen settled: "Arrive9:24 amLeave10:04 am3 Sansevero Chapel (Veil" (541 px) went away above it | 1x, phone | example: Day plan, land day (Athens) after Jul 12 · Naples > Spaccanapoli and the historic center |
| JUMP | 1 controls, e.g. "Taxi or car · about 17 min" | things on the screen moved 147 px up under the finger at once: "Tram Line 28, Municipio to Brasile / Imbarchi Caro" (96 px) went away above it | 1x, phone | example: Day plan, land day (Athens) after Jul 10 · At sea > Open the day plan |
| JUMP | 1 controls, e.g. "Taxi or car · about 42 min" | things on the screen moved 127 px up under the finger at once: "€46getting around≈ $49 Tap to add what you spent" (135 px) went away above it | 1x, tablet | example: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus |
| JUMP | "Train · 1 h 32 min · leave by 5:02 pm" | things on the screen moved 171 px down under the finger at once (the control itself moved) | 1x, tablet | example: Day plan, arrival by flight day (Athens) after Jul 13 · Rome > Ways to fit it in > Swap Palace of the Chanc |
| JUMP | "Metro L3, Passeig de Gràcia to Catalunya" | things on the screen moved 206 px down under the finger at once (the control itself moved) | 1x, tablet | example: Day plan, arrival by ship day (Barcelona) after More > ✨ Suggest my tour |
| JUMP | "What to look for" | things on the screen moved 123 px down under the finger at once | 1x, phone | group: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 10  |
| JUMP | 1 controls, e.g. "Acrocorinth" | things on the screen moved 117 px up under the finger at once: "A day trip to Ancient Corinth. Not planned on your" (96 px) went away above it | 1x, phone | group: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 3 · |
| JUMP | "Taxi or car · about 1 h 45 min" | things on the screen moved 355 px up under the finger at once | 1x, phone | group: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 3 · |
| JUMP | "Taxi or car · about 54 min" | things on the screen moved 971 px up under the finger once the screen settled | 1x, phone | group: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 4 · |
| JUMP | "Add the port agent's phone" | things on the screen moved 83 px down under the finger at once (the control itself moved) | 1x, phone | group: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > BACK BY |
| JUMP | 1 controls, e.g. "Monastiraki and the flea market" | things on the screen moved 62 px down under the finger at once: "OpenFreeMap © OpenMapTiles Data from OpenStreetMap" (44 px) came in above it | 1x, phone | group: Day plan, arrival by flight day (Athens) |
| JUMP | "Taxi or car · about 12 min" | things on the screen moved 422 px up under the finger at once | 1x, phone | group: Day plan, arrival by flight day (Athens) after Jul 19 · Madrid > Train C10 · 48 min |
| JUMP | "Mark booked" (tixdone) | things on the screen moved 931 px down under the finger at once | 1x, phone | group: Day plan, embark day (Athens) after Jul 2 · Athens |
| JUMP | "Zoom out" | the app scrolled the screen by itself, 189 px up under the finger once the screen settled (the control itself moved) (scrollTop in run < render < https) | 1x, tablet | group: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus |
| JUMP | "How we know" | things on the screen moved 362 px down under the finger at once | 1x, tablet | group: Tour, land day (Athens) after Let's go > I'm here |
| JUMP | "■ Stop audio" | things on the screen moved 68 px down under the finger at once | 1x, tablet | group: Tour, land day (Athens) after Let's go > I'm here |
| JUMP | 1 controls, e.g. "Mar 2 ⌂ Lisbon Land day · 9:00 am–9:00 a" | things on the screen moved 118 px up under the finger at once: "Mar 1 ⌂ New dayLand day · 9:00 am–6:30 pmGuide not" (80 px) went away above it | 1x, phone | odd: Trip |
| JUMP | 1 controls, e.g. "Mar 1 ⚓ New day In port · Ashore (time n" | things on the screen moved 70 px up under the finger at once: "The ship's arrival and all-aboard times in this da" (60 px) went away above it | 1x, phone | odd: Trip after Sightseeing from my hotel Arriving (flight, train or ship) L |
| JUMP | 1 controls, e.g. "Mar 6 ⚓ Nowhereville-That-Does-Not-Exist" | things on the screen moved 94 px up under the finger at once: "All-aboard time on boarding day in Nowhereville-Th" (84 px) went away above it | 1x, phone | odd: Trip after Your hotel in Nowhereville-That-Does-Not-Exist > Choose the  |
| JUMP | 1 controls, e.g. "Mar 6 ⚓ Nowhereville-That-Does-Not-Exist" | things on the screen moved 94 px up under the finger at once: "The ship's arrival and all-aboard times in Nowhere" (84 px) went away above it | 1x, phone | odd: Trip after Your hotel in Nowhereville-That-Does-Not-Exist > Choose the  |
| JUMP | 1 controls, e.g. "Build the Vienna guide" (gen) | things on the screen moved 55 px down under the finger at once: "Finding Vienna in travel guides and maps…" (41 px) came in above it | 1x, phone | odd: Day plan, land day (no place) after Mar 7 · Vienna |
| JUMP | "About today's plan17 notes" | things on the screen moved 68 px down under the finger at once | 1x, tablet | odd: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus |
| JUMP | 1 controls, e.g. "Start" | things on the screen moved 55 px down under the finger at once: "10:30 am–11:30 am1 h ✎" (58 px) came in above it | 1x, tablet | odd: Day plan, land day (no place) after Mar 2 · Lisbon > Build the Lisbon guide > 9:00 am–9:00 am 0  |
| JUMP | 1 controls, e.g. "End" | things on the screen moved 55 px down under the finger at once: "9:00 am–10:30 am1 h 30 min ✎" (58 px) came in above it | 1x, tablet | odd: Day plan, land day (no place) after Mar 2 · Lisbon > Build the Lisbon guide > 9:00 am–9:00 am 0  |
| LINK | "Bull-Leaping Fresco" | the page it opens does not exist (404): https://en.wikipedia.org/wiki/Bull-leaping_fresco | 1x, phone | example: Tour, port day (Heraklion) after Let's go > I'm here > How we know |
| STUCK | "Make my storybook" | still waiting 15 s later: Day 1 of 22: Athens | 16x, phone+tablet | during, first, group: Home; Day plan, port (today) day (Heraklion); Guide, port (today) day (Heraklion) (+6) after Continue trip > Journal |
| STUCK | "Build the guides for all 5 places" (genall) | still waiting 15 s later: 5 of 5: starting Vienna… | 2x, phone | odd: Trip |
| STUCK | "e.g. Rome, Nashville, Juneau" | still waiting 15 s later: Finding Lisbon in travel guides and maps… | 1x, phone | example: Trip |
| STUCK | "Estimated cost: ≈ $332 (€313) (still add" | still waiting 15 s later: Day 6 of 22: Heraklion | 1x, tablet | group: Day plan, port day (Heraklion) after Journal > Make my storybook |
| STUCK | "Build the Vienna guide" (gen) | still waiting 15 s later: Finding Vienna in travel guides and maps… | 1x, phone | odd: Day plan, land day (no place) after Mar 7 · Vienna |
| UNSTEADY | "Build the A very long name that goes on " (gen) | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 209 px down under the finger at once | 16x, phone+tablet | odd: Guide, land day (no place); Trip; Day plan, land day (no place) (+1) after Mar 4 · A very long name that goes on and on A very long nam |
| UNSTEADY | "★" (raterow) | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 1138 px up under the finger at once | 13x, phone+tablet | during: Home; Day plan, port (today) day (Heraklion); Trip after Continue trip > Jul 4 · Athens |
| UNSTEADY | "e.g. Rome, Nashville, Juneau" | on the first try only (not on a second, freshly opened app): WIDE, the page became 1691 px wider than the screen | 8x, phone+tablet | during, example, first, group: Trip; Day plan, port (today) day (Heraklion); Guide, port (today) day (Heraklion) (+4) |
| UNSTEADY | "Fill them in" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 7x, phone+tablet | example, first, group, odd: Home; First open; Tour, embark day (Athens) after Plan a new trip > Train > Station name on your ticket = Our  |
| UNSTEADY | "Mark booked" (tixdone) | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 422 px up under the finger at once: "S12L345 0.25 mi N Use Ctrl +  | 6x, phone+tablet | during, example, first, group: Day plan, port (today) day (Heraklion); Day plan, land day (Athens); Day plan, arrival by ship day (Barcelona) (+2) after Jul 19 · Madrid |
| UNSTEADY | "Entrance fee not included · more" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 2571 px up under the finger at once | 4x, phone+tablet | during, example: Day plan, port (today) day (Heraklion); Day plan, arrival by ship day (Barcelona) after Jul 16 · Barcelona |
| UNSTEADY | "Metro M1: Kifissia → Piraeus · 1 h 8 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 2477 px down under the finger at once | 4x, phone | during, example, group: Day plan, port (today) day (Heraklion); Trip after Jul 4 · Athens |
| UNSTEADY | "Taxi or car · about 1 h 23 min" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 4x, phone+tablet | during, group: Day plan, port (today) day (Heraklion); Day plan, arrival by train day (Madrid) after Jul 13 · Rome > Walk · 18 min |
| UNSTEADY | "e.g. Athens, Lisbon, Nashville" | on the first try only (not on a second, freshly opened app): WIDE, the page became 306 px wider than the screen | 4x, tablet+phone | during, group: Tour, port (today) day (Heraklion); Day plan, embark day (Athens); Guide, embark day (Athens) (+1) after kairoute > Plan a new trip > + Add a city stay |
| UNSTEADY | "Book tickets ↗" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 758 px up under the finger at once | 4x, phone+tablet | example, group: Trip; Day plan, land day (Athens); Day plan, sea day (At sea) after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 2 · |
| UNSTEADY | "Santa Maria del Mar" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, arrival by flight day (Athens); Day plan, departure day (Barcelona) after Jul 15 · Barcelona |
| UNSTEADY | "Piazza del Plebiscito and the Royal Pala" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 1363 px down under the finger once the screen settled (the control | 4x, phone+tablet | example, group: Day plan, land day (Athens); Trip after Jul 12 · Naples |
| UNSTEADY | "How you leave Lisbon to go home" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 4x, tablet+phone | example, group, odd: Home; Tour, embark day (Athens) after Plan a new trip > Personalize first |
| UNSTEADY | "Walk · 55 min" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 325 px up under the finger at once (scrollTop in https | 4x, tablet+phone | example, group: Day plan, land day (Athens); Day plan, departure day (Barcelona); Day plan, sea day (At sea) after Jul 3 · Athens |
| UNSTEADY | "Taxi or car · about 18 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 95 px up under the finger once the screen settled: "Metro L2: Para | 3x, phone+tablet | during: Home; Trip; Day plan, port (today) day (Heraklion) after Continue trip > Jul 16 · Barcelona |
| UNSTEADY | "Almudena Cathedral" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 422 px down under the finger at once: "Getting around todayWalk: 6 | 3x, phone | during, group: Day plan, port (today) day (Heraklion); Day plan, embark day (Athens) after Jul 19 · Madrid |
| UNSTEADY | "Taxi or car · about 54 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 1727 px down under the finger at once | 3x, tablet | during, group: Day plan, port (today) day (Heraklion); Day plan, departure day (Barcelona); Day plan, land day (Athens) after ‹ |
| UNSTEADY | "Show where I am on the map" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 3x, phone | example, group: Guide, arrival by flight day (Athens); Day plan, arrival by flight day (Athens) after Jul 10 · At sea > Open the day plan |
| UNSTEADY | "La Rambla & La Boqueria market" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 3x, phone | example, group: Day plan, land day (Athens); Day plan, port day (Heraklion) after Jul 15 · Barcelona |
| UNSTEADY | "Bus AA960D + 1 change · 2 h 32 min" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 2032 px up under the finger once the screen settled (s | 3x, phone+tablet | group: Day plan, land day (Athens); Day plan, port day (Heraklion) after Jul 13 · Rome |
| UNSTEADY | "e.g. Barcelona" | on the first try only (not on a second, freshly opened app): WIDE, the page became 1174 px wider than the screen | 2x, phone | during, example: Home after Plan a new trip > + Add a cruise |
| UNSTEADY | "Bus 87) + 1 change · 45 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 248 px down under the finger at once: "Bus 87) + 1 change takes 45 | 2x, phone | during, example: Day plan, port (today) day (Heraklion); Day plan, land day (Athens) after Jul 18 · Barcelona |
| UNSTEADY | "Make my storybook" | on the second try only: JUMP, the app scrolled the screen by itself, 73 px up under the finger at once (scrollBy in window. < run < render; scrollBy in window.  | 2x, phone | during: Day plan, port (today) day (Heraklion); Guide, port (today) day (Heraklion) after Journal |
| UNSTEADY | "e.g. Piraeus (Athens)" | on the first try only (not on a second, freshly opened app): WIDE, the page became 306 px wider than the screen | 2x, tablet+phone | during, group: Tour, port (today) day (Heraklion); Tour, embark day (Athens) after kairoute > Plan a new trip > + Add a cruise |
| UNSTEADY | "Route and traffic in Google Maps" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 80 px down under the finger at once: "These times don't all agree. | 2x, tablet+phone | during, example: Guide, port (today) day (Heraklion); Day plan, arrival by flight day (Athens) after Trip > e.g. Rome, Nashville, Juneau = Lisbon |
| UNSTEADY | "Your journal · ★★★" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 2x, phone | example, group: Guide, land day (Athens) after Your journal > ★ |
| UNSTEADY | "Taxi or car · about 1 h 45 min" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 2x, phone | example: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 3 · |
| UNSTEADY | "Airport express bus · about 1 h 5 min · " | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 2x, phone | example: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 20  |
| UNSTEADY | "Money, manners and safety" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 337 px down under the finger at once: "9:00 am Regional Museum of  | 2x, phone | example: Day plan, arrival by flight day (Athens); Choose sights, land day (Athens) after Jul 10 · At sea |
| UNSTEADY | "Temple of Artemis" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 108 px up under the finger at once: "Trains, buses and boats for t | 2x, phone+tablet | example, group: Day plan, arrival by flight day (Athens); Day plan, port day (Heraklion) after Jul 6 · Kusadasi |
| UNSTEADY | "Walking route in Google Maps" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 235 px down under the finger at once: "Use Ctrl + scroll to zoom t | 2x, phone | example: Guide, sea day (At sea); Day plan, land day (Athens) after Open the day plan |
| UNSTEADY | "Train C1 + 1 change · 35 min · leave by " | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 229 px down under the finger at once: "Walk · 15 min · 0.7 miWalk  | 2x, phone | example, group: Day plan, land day (Athens); Day plan, arrival by flight day (Athens) after Jul 20 · Madrid |
| UNSTEADY | "Train · 1 h 29 min · leave by 5:05 pm" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 256 px down under the finger once the screen settled: "Arrive10:52 | 2x, phone | example, group: Day plan, land day (Athens); Day plan, departure day (Barcelona) after Jul 13 · Rome |
| UNSTEADY | "Metro M2 · 49 min" | on the second try only: JUMP, the app scrolled the screen by itself, 261 px up under the finger once the screen settled (scrollTop in https < render < renderKee | 2x, tablet | first: First open after Skip > Open the example trip > Jul 2 · Athens |
| UNSTEADY | "▶ Play" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 176 px down under the finger once the screen settled ( | 2x, phone | group: Guide, embark day (Athens); Guide, land day (Athens) after Jul 13 · Rome |
| UNSTEADY | "Taxi or car · about 22 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 274 px up under the finger at once: "Walk 6 min to Barcelona - Pla | 2x, phone+tablet | group: Day plan, arrival by ship day (Barcelona); Day plan, arrival by flight day (Athens) after Jul 18 · Barcelona |
| UNSTEADY | "Zoom out" | on the second try only: JUMP, things on the screen moved 2632 px down under the finger at once (the control itself moved) | 2x, phone | group: Guide, land day (Athens) after Jul 10 · At sea > Open the day plan |
| UNSTEADY | "1:30 pm" (mealtime) | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 2x, phone | group: Day plan, embark day (Athens) after Change lunch |
| UNSTEADY | "Capitoline Hill" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 2x, tablet | group: Guide, sea day (At sea) after Jul 13 Rome > Open the day plan |
| UNSTEADY | "Taxi or car · about 1 h 55 min" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 2x, tablet | group: Day plan, embark day (Athens) after Jul 13 · Rome |
| UNSTEADY | "Mar 2 ⌂ Lisbon Land day · 9:00 am–9:00 a" | on the first try only (not on a second, freshly opened app): STUCK, still waiting 15 s later: 5 of 5: starting Vienna… | 2x, phone | odd: Trip after Build the guides for all 5 places |
| UNSTEADY | "Train" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 171 px up under the finger at once (scrollBy in window | 1x, phone | during: Tour, port (today) day (Heraklion) after Home > Plan a new trip > + Add a city stay |
| UNSTEADY | "Rate O glykyz" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 146 px down under the finger at once: "Walk · 15 min · 0.7 miWalk  | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 2 · Athens |
| UNSTEADY | "Metro L2, Banco de España to Sol · about" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 85 px down under the finger at once: "Arrive10:19 amLeave10:34 am2 | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 19 · Madrid |
| UNSTEADY | "Casa Batlló" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 2212 px up under the finger at once | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 16 · Barcelona |
| UNSTEADY | "Sightseeing from my hotel Arriving (flig" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 181 px down under the finger at once: "Still needed for your plan: | 1x, tablet | during: Trip |
| UNSTEADY | "Jul 8 ⚓ Mykonos In port · Ashore 8:00 am" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 926 px up under the finger at once | 1x, tablet | during: Trip after More options for this day > Remove this day |
| UNSTEADY | "Your journal · ★" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 1x, phone | example: Guide, land day (Athens) after Your journal > ★ |
| UNSTEADY | "Train A4: Piraeus → Kiato · 2 h 31 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 224 px up under the finger at once: "A day trip to Ancient Corinth | 1x, phone | example: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 3 · |
| UNSTEADY | "Ancient Corinth" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 224 px up under the finger at once | 1x, phone | example: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 3 · |
| UNSTEADY | "Taxi or car · about 1 h 2 min · leave by" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 229 px down under the finger at once: "Walk · 19 min · 0.7 miUphil | 1x, phone | example: Day plan, arrival by flight day (Athens) after Jul 20 · Madrid |
| UNSTEADY | "National Garden" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 81 px up under the finger at once: "Walk 11 min to Monastiraki. Me | 1x, phone | example: Day plan, arrival by flight day (Athens) after Jul 2 · Athens |
| UNSTEADY | "St Peter's Basilica" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 102 px up under the finger at once: "kairouteBeta 2 Your own guide | 1x, phone | example: Day plan, arrival by flight day (Athens) after Jul 13 · Rome |
| UNSTEADY | "Taxi or car · about 13 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 76 px down under the finger once the screen settled: "Getting arou | 1x, phone | example: Day plan, arrival by flight day (Athens) after Jul 19 · Madrid |
| UNSTEADY | "Dinner: why here" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 130 px down under the finger at once: "€60tickets≈ $64 Tap to add  | 1x, phone | example: Day plan, land day (Athens) |
| UNSTEADY | "Spaccanapoli and the historic center" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 1957 px down under the finger once the screen settled (the control | 1x, phone | example: Day plan, land day (Athens) after Jul 12 · Naples |
| UNSTEADY | "Book train ↗" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 187 px down under the finger at once | 1x, phone | example: Day plan, land day (Athens) after Jul 18 · Barcelona |
| UNSTEADY | "kairoute" (lobby) | on the first try only (not on a second, freshly opened app): COVERED, a finger cannot reach it: button.daychip "Jun 30 · Athens" lies over it | 1x, phone | example: Choose sights, land day (Athens) |
| UNSTEADY | "All" | on the first try only (not on a second, freshly opened app): COVERED, a finger cannot reach it: div.meter "Visits 5 h · Lunch 1 h · Walking and rid" lies over i | 1x, phone | example: Choose sights, land day (Athens) |
| UNSTEADY | "Local words · Italian" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 525 px down under the finger at once | 1x, phone | example: Choose sights, land day (Athens) after Jul 10 · At sea |
| UNSTEADY | "Port name, e.g. Kotor" | on the first try only (not on a second, freshly opened app): WIDE, the page became 1628 px wider than the screen | 1x, tablet | example: Trip after + Add a port day |
| UNSTEADY | "See what fits" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 161 px up under the finger at once (the control itself moved) | 1x, tablet | example: Day plan, land day (Athens) |
| UNSTEADY | "Roman Agora and Tower of the Winds" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 649 px up under the finger at once (the control itself moved) | 1x, tablet | example: Day plan, land day (Athens) after More > ✨ Suggest my tour |
| UNSTEADY | "Walk · 39 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 448 px down under the finger at once: "S1234567L89 0.5 mi N Use Ct | 1x, tablet | example: Day plan, land day (Athens) after More > ✨ Suggest my tour |
| UNSTEADY | "Taxi or car · about 13 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 690 px down under the finger at once (the control itself moved) | 1x, tablet | example: Day plan, arrival by ship day (Barcelona) after Change lunch > 1:00 pm |
| UNSTEADY | "Metro L3, Passeig de Gràcia to Catalunya" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 1x, tablet | example: Day plan, arrival by ship day (Barcelona) after More > ✨ Suggest my tour |
| UNSTEADY | "How you get to Lisbon" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 1x, tablet | first: First open after Skip > Plan a new trip > Build my trip |
| UNSTEADY | "Classical Athens" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 161 px down under the finger at once: "9:00 am–6:00 pm9 h ✎ 6sight | 1x, phone | group: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 2 · |
| UNSTEADY | "Taxi or car · about 15 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 414 px up under the finger at once: "Back to the ship This time re | 1x, phone | group: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 12  |
| UNSTEADY | "Train A4: Kiato → Piraeus · 2 h 37 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 331 px up under the finger at once | 1x, phone | group: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 3 · |
| UNSTEADY | "Basilica of Saint John" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 893 px down under the finger at once (the control itself moved) | 1x, phone | group: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 6 · |
| UNSTEADY | "Castel Sant'Angelo" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 221 px down under the finger at once | 1x, phone | group: Day plan, arrival by flight day (Athens) after Jul 13 · Rome |
| UNSTEADY | "▶ Hear what's next" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 69 px down under the finger at once | 1x, phone | group: Tour, embark day (Athens) after Let's go |
| UNSTEADY | "Jul 6 ⚓ Kusadasi In port · Ashore 9:00 a" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 58 px down under the finger at once: "Build the guide for Lisbon"  | 1x, phone | group: Day plan, port day (Heraklion) after Trip > + Add a port day |
| UNSTEADY | "Taxi or car · about 16 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 213 px up under the finger at once: "Walk 5 min to Glòries, runs a | 1x, phone | group: Day plan, departure day (Barcelona) after More > ✨ Suggest my tour |
| UNSTEADY | "Walk · 59 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 1047 px down under the finger at once | 1x, phone | group: Day plan, land day (Athens) after More > ✨ Suggest my tour |
| UNSTEADY | "Train · 1 h 30 min · leave by 5:04 pm" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 135 px down under the finger at once | 1x, phone | group: Day plan, sea day (At sea) after Jul 13 · Rome |
| UNSTEADY | "CaixaForum Madrid" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 675 px up under the finger once the screen settled (the control it | 1x, phone | group: Day plan, arrival by train day (Madrid) after 4:00 pm–9:34 pm 5 h 34 min ✎ > Full 8 h |
| UNSTEADY | "How we know" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 315 px down under the finger at once: "Welcome to the Agora, the h | 1x, phone | group: Guide, arrival by train day (Madrid) after Jun 30 · Athens |
| UNSTEADY | "Bus 204 · 50 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 350 px up under the finger once the screen settled: "Arrive9:00 am | 1x, tablet | group: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 12  |
| UNSTEADY | "Estimated cost: ≈ $332 (€313) (still add" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 1x, tablet | group: Day plan, port day (Heraklion) after Journal > Make my storybook |
| UNSTEADY | "Taxi, then a 3-min walk · about 26 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 126 px up under the finger at once: "Walk 6 min to Barcelona - Pla | 1x, tablet | group: Day plan, departure day (Barcelona) after Departure times in Google Maps |
| UNSTEADY | "Taxi or car · about 21 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 63 px up under the finger at once: "Walk 8 min to Brasile / Imbarc | 1x, tablet | group: Day plan, land day (Athens) after Jul 10 · At sea > Open the day plan |
| UNSTEADY | "Your journal" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 59 px down under the finger at once | 1x, tablet | group: Guide, land day (Athens) |
| UNSTEADY | "House of the Virgin Mary" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 65 px up under the finger at once | 1x, tablet | group: Day plan, arrival by train day (Madrid) after Jul 6 · Kusadasi |
| UNSTEADY | "Jul 5 ⚓ New day In port · Ashore 8:00 am" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 50 px up under the finger at once: "✓ Plan✓ Rides✓ Guide text✓ Tim | 1x, tablet | group: Day plan, embark day (Athens) after Trip > + Add a port day |
| UNSTEADY | "Your journal · ★★" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 1x, tablet | group: Guide, arrival by train day (Madrid) after Your journal > ★ |
| UNSTEADY | "Details, day by day" | on the first try only (not on a second, freshly opened app): STUCK, still waiting 15 s later: 5 of 5: starting Vienna… | 1x, phone | odd: Trip after Build the guides for all 5 places |
| UNSTEADY | "Build the guides for all 5 places" (genall) | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 172 px down under the finger once the screen settled: "Build the g | 1x, tablet | odd: Trip |
| WIDE | "e.g. Rome, Nashville, Juneau" | the page became 1691 px wider than the screen | 2x, phone | group: Day plan, departure day (Barcelona); Day plan, embark day (Athens) after Trip |
| WIDE | "e.g. Piraeus (Athens)" | the page became 306 px wider than the screen | 2x, tablet | group: Tour, embark day (Athens) after kairoute > Plan a new trip > + Add a cruise |
| WIDE | "e.g. Barcelona" | the page became 1174 px wider than the screen | 1x, phone | during: Tour, port (today) day (Heraklion) after Home > Plan a new trip > + Add a cruise |
| WIDE | "Port name, e.g. Kotor" | the page became 1691 px wider than the screen | 1x, phone | group: Day plan, port day (Heraklion) after Trip > + Add a port day |

## Not pressed, not tested

- NOT TESTED: these trips were not in this run: rail, port, ferry.
- NOT PRESSED (60 action names no press reached): addplace, asknoticeok, asktime, bonusadd, bonusskip, bookremove, camclose, campick, camplay, changetrip, clearanchor, clearkey, closedmove, closedswap, daytitleauto, earlystart, esimback, esimbuy, esimclose, esimnext, esimopen, esimphones, esimpick, esimundo, fitday, fitleave, fitmove, fittime, fixstops, gtmap, livealerts, livegps, memsave, memshare, moretrips, mytrips, nightdep, offback, offlater, opentrip, orderback, orderkeep, orderreset, parsetrip, picks, piersearch, pointpick, readyorderno, readyorderyes, ridechangeok, rideundo, savekey, shiptimes, shipuseread, sortagain, syncnow, syncoff, wxkeep, wxswap, wxundo.
- NOT PRESSED [during phone / Home]: 524 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during phone / Trip]: 108 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during phone / Day plan, port (today) day (Heraklion)]: 608 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during phone / Guide, port (today) day (Heraklion)]: 532 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during tablet / Home]: 446 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during tablet / Trip]: 130 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during tablet / Day plan, port (today) day (Heraklion)]: 464 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during tablet / Guide, port (today) day (Heraklion)]: 584 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Guide, land day (Athens)]: 104 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Guide, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, arrival by flight day (Athens)]: 293 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, embark day (Athens)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, sea day (At sea)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Journal]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, arrival by flight day (Athens)]: 416 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Choose sights, embark day (Athens)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, sea day (At sea)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Settings]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Guide, arrival by flight day (Athens)]: 183 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Guide, sea day (At sea)]: 192 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Guide, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, land day (Athens)]: 30 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Day plan, land day (Athens)]: 215 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, port day (Heraklion)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, land day (Athens)]: 391 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Choose sights, port day (Heraklion)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Guide, land day (Athens)]: 45 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Trip]: 144 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Tour, land day (Athens)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Tour, port day (Heraklion)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Tour, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Tour, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Day plan, arrival by flight day (Athens)]: 170 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Day plan, sea day (At sea)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Day plan, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Journal]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, arrival by flight day (Athens)]: 358 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Choose sights, embark day (Athens)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, sea day (At sea)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Settings]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Guide, arrival by flight day (Athens)]: 71 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Guide, sea day (At sea)]: 119 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Guide, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Day plan, land day (Athens)]: 145 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Day plan, arrival by ship day (Barcelona)]: 97 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Day plan, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, land day (Athens)]: 275 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Choose sights, land day (Athens)]: 146 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, port day (Heraklion)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [first phone / First open]: 315 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [first tablet / First open]: 319 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Guide, embark day (Athens)]: 533 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, arrival by ship day (Barcelona)]: 295 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Tour, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Day plan, arrival by flight day (Athens)]: 226 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Tour, embark day (Athens)]: 18 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Settings]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, arrival by flight day (Athens)]: 169 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, port day (Heraklion)]: 613 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Tour, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, port day (Heraklion)]: 615 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, departure day (Barcelona)]: 217 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, departure day (Barcelona)]: 291 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Day plan, land day (Athens)]: 168 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Tour, port day (Heraklion)]: 112 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, land day (Athens)]: 63 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, sea day (At sea)]: 372 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Tour, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, sea day (At sea)]: 243 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, arrival by train day (Madrid)]: 242 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Day plan, embark day (Athens)]: 528 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Guide, arrival by train day (Madrid)]: 126 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Guide, arrival by train day (Madrid)]: 105 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, embark day (Athens)]: 283 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Guide, embark day (Athens)]: 383 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Day plan, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Tour, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Day plan, arrival by flight day (Athens)]: 199 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Tour, embark day (Athens)]: 13 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Settings]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, arrival by flight day (Athens)]: 157 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, port day (Heraklion)]: 167 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, port day (Heraklion)]: 234 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Tour, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, port day (Heraklion)]: 441 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, departure day (Barcelona)]: 132 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, departure day (Barcelona)]: 330 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Day plan, land day (Athens)]: 197 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, land day (Athens)]: 52 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Tour, port day (Heraklion)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, land day (Athens)]: 76 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, sea day (At sea)]: 242 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Tour, departure day (Barcelona)]: 43 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, sea day (At sea)]: 353 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, arrival by train day (Madrid)]: 366 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Day plan, embark day (Athens)]: 359 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Guide, arrival by train day (Madrid)]: 24 presses on this screen were not made: the limit of 700 presses a screen was reached
- 978 controls could not be reached again after the app was put back (the steps to them did not repeat): "2:00 pm", "Skip lunch today", "I have a reservation", "1:30 pm", "12:30 pm", "12:00 pm", "1:00 pm", "Save", "Done", "Name this day", "+39 081 ...", "Mark booked" ....
- Not pressed by this check: the map itself (pan, zoom, tapping a pin), drag to reorder, the phone's own Back button and system pickers (date wheel, share sheet, camera, print dialog: the app's call to each is recorded, the system screen is not driven).

## What every control did

One line per kind of control: its label, how often it was pressed, and what happened most often.

| Control | Pressed | What it did (most often) | Held to | Failures |
|---|---|---|---|---|
| aboard: "⚓ I'm staying on board today" | 20 | closes menupanel cdpanel; folds redrawn | general rules |  |
| addday: "+ Add a day" | 38 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| addport: "+ Add a port day" | 37 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| alarmopen: "Open" | 10 | screen: trip → plan; opens menupanel cdpanel | general rules |  |
| archive: "Archive" | 19 | fold closes; shows: "…" | general rules |  |
| ashore: "Go ashore after all" | 2 | opens menupanel cdpanel; folds redrawn | general rules |  |
| backack: "I understand" | 67 | removes: "…" "…" (+# lines) | general rules |  |
| boardcal: "📅 Add reminders to my calendar" | 64 | shows: "…"; file: boarding-#-#-#.ics | general rules |  |
| boardcancel: "Cancel" | 2 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| boardchange: "Change" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" | general rules |  |
| boardsave: "Save" | 62 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| bookcancel: "Cancel" | 31 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| bookopen: "🍽 I have a lunch reservation" | 105 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| booksearch: "Find it" | 32 | shows: "…"; removes: "…" | general rules |  |
| bumpok: "OK" | 42 | shows: "…"; removes: "…" "…" (+# lines) | general rules |  |
| busyrow: "Busy" | 4 | its mark changes; lookup: helper/rate | general rules |  |
| camopen: "📷 What's this?" | 86 | fold closes; removes: "…" "…" (+# lines) | general rules |  |
| cardclose: "Close" | 1 | closes cardSheet; shows: "…" "…" "…" (+# lines) | general rules |  |
| cdpreview: "▶ Preview the day live" | 41 | fold closes; shows: "…" "…" | general rules |  |
| celclose: "Later" | 8 | closes celebrate; removes: "…" "…" (+# lines) | general rules |  |
| celebrate: "See your trip summary" | 8 | opens celebrate; shows: "…" "…" "…" (+# lines) | general rules |  |
| celoffdl: "Download for offline" | 8 | screen: guide → trip; closes celebrate | general rules |  |
| closedalt: "Add Royal Botanic Garden of Madrid t" | 6 | closes fitbox,fitSheet; shows: "…" "…" "…" (+# lines) | general rules |  |
| closedday: "Add it to Fri Jul 16, when it's open" | 11 | closes menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| coachnext: "Next" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| coachreplay: "How Kairoute works" | 18 | screen: settings → lobby; opens coach,sheet | general rules |  |
| coachskip: "Skip" | 9 | closes coach,sheet; removes: "…" "…" (+# lines) | general rules |  |
| continue: "Continue trip" | 30 | screen: lobby → plan; opens menupanel cdpanel | general rules |  |
| copytrip: "Copy itinerary" | 20 | shows: "…"; copy: A very long name that goes on and on A very long name  | general rules |  |
| cutkeep: "Keep my hours" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| cutok: "Shorten anyway" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| daylen: "Half 4 h" | 63 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 3 |
| dayready: "Lock this day" | 204 | shows: "…"; removes: "…" | general rules |  |
| daytitle: "✎ Rename" | 108 | shows: "…" "…"; removes: "…" "…" | general rules | 3 |
| daytitlecancel: "Cancel" | 99 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| daytitlesave: "Save" | 98 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| delask: "Delete" | 18 | shows: "…" "…"; removes: "…" | general rules |  |
| delday: "Remove this day" | 35 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 2 |
| delno: "Keep" | 9 | fold closes; removes: "…" "…" (+# lines) | general rules |  |
| deltrip: "Yes, delete" | 8 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| dmclose: "Keep it" | 23 | removes: "…" "…" (+# lines) | general rules |  |
| dmremove: "✕ Remove this day" | 37 | shows: "…" "…" "…" | general rules |  |
| dmremoveyes: "Remove the day" | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 4 |
| dmswap: "⇄ Swap with another day" | 38 | shows: "…" | general rules |  |
| dmswapto: "Tue Mar 2 · Lisbon · 0 picks" | 2 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| dmundo: "Undo" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| film: "Watch the intro" | 30 | opens film; shows: "…" "…" "…" (+# lines) | general rules |  |
| filmclose: "Close" | 26 | closes film; removes: "…" "…" (+# lines) | general rules |  |
| filmreplay: "Replay" | 25 | nothing to see at this moment (Replay starts the intro film  | general rules |  |
| fitadd: "Add Santa Coloma de Cervelló" | 51 | closes fitbox,fitSheet; folds redrawn | general rules | 1 |
| fitask: "Ways to fit it in" | 974 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| fitcancel: "Keep my day as is" | 15 | opens menupanel cdpanel; folds redrawn | general rules |  |
| fitfix: "Make it fit" | 1 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| fitfixgo: "Swap Palace of the Chancellery, Piaz" | 222 | closes fitbox,fitSheet; folds redrawn | general rules |  |
| follow: "📍 Follow me: Off" | 41 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| freshpicks: "Just this day" | 35 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| gen: "Build the At sea guide" | 80 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 39 |
| genall: "Build the guides for all 5 places" | 23 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules | 12 |
| geo: "Find it" | 24 | shows: "…"; removes: "…" | general rules |  |
| gotit: "Got it" | 24 | removes: "…" "…" | general rules |  |
| gtback: "‹ Search again" | 57 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| gtclose: "Close" | 160 | closes gtSheet,sheet; removes: "…" "…" (+# lines) | general rules |  |
| gtopen: "🧭 Get there" | 86 | opens menupanel cdpanel,gtSheet,sheet; shows: "…" "…" "…" (+# lines) | general rules |  |
| gtpick: "Heraklion cruise port Your ship" | 340 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| hrsdone: "Done" | 19 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| hrsopen: "9:00 am–6:00 pm 9 h ✎" | 99 | shows: "…" "…" "…" (+# lines); a field value changes | general rules |  |
| lateend: "Stay until 2:20 pm" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| livereplan: "Running late? Re-plan from now" | 9 | screen: tour → plan; folds redrawn | general rules |  |
| liveundo: "Undo" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| loadsample: "★ Open the example trip Athens, the " | 4 | screen: lobby → plan; folds redrawn | general rules |  |
| lobby: "kairoute" | 145 | screen: plan → lobby; folds redrawn | general rules | 1 |
| mealdone: "Done" | 19 | removes: "…" "…" (+# lines); the look of the app changes | general rules |  |
| mealopen: "Change lunch" | 66 | shows: "…" "…" "…" (+# lines); lookup: overpass-api.de/api/interpreter | general rules |  |
| mealreset: "Use Kairoute's pick" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| mealskip: "Skip lunch today" | 30 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| mealtime: "11:30 am" | 188 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| mealunskip: "Add dinner back" | 5 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| memmake: "Memory video" | 19 | shows: "…" "…" "…"; removes: "…" "…" | general rules | 8 |
| needgo: "Your hotel in Madrid" | 275 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| newtrip: "Plan a new trip" | 30 | screen: lobby → wizard; shows: "…" "…" "…" (+# lines) | general rules |  |
| nextday: "›" | 33 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| offclear: "Clear this list" | 12 | folds redrawn; removes: "…" "…" (+# lines) | general rules |  |
| offdl: "Download for offline" | 39 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| offstop: "Pause" | 14 | shows: "…"; removes: "…" | general rules |  |
| prevday: "‹" | 33 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 3 |
| printday: "🖨 Print or save this day as PDF" | 42 | print | general rules |  |
| printtrip: "🖨 Print or save as PDF" | 38 | lookup: helper/route; print | general rules |  |
| privacy: "Privacy" | 30 | screen: lobby → privacy; folds redrawn | general rules |  |
| raterow: "★" | 544 | shows: "…"; removes: "…" | general rules | 24 |
| rename: "Rename" | 55 | shows: "…" "…"; removes: "…" | general rules |  |
| renamecancel: "Cancel" | 30 | shows: "…"; removes: "…" "…" | general rules |  |
| renamesave: "Save" | 30 | shows: "…"; removes: "…" "…" | general rules |  |
| reset: "Start over" | 9 | shows: "…" "…"; removes: "…" | general rules |  |
| resetno: "Keep my trips" | 2 | shows: "…"; removes: "…" "…" | general rules |  |
| resetyes: "Yes, clear everything" | 2 | shows: "…"; removes: "…" "…" | general rules |  |
| restore: "Restore" | 3 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| rideforce: "Take Walk and leave out Park Güell" | 24 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| settings: "Settings" | 77 | screen: lobby → settings; folds redrawn | general rules |  |
| shipcheck: "Check the ship's clock" | 5 | screen: tour → plan; folds redrawn | general rules |  |
| shiplater: "Later" | 10 | removes: "…" "…" (+# lines) | general rules |  |
| shipok: "Yes, it matches" | 10 | removes: "…" "…" (+# lines) | general rules |  |
| shipset: "Use this time" | 5 | folds redrawn; removes: "…" "…" (+# lines) | general rules |  |
| shipsnap: "📷 Snap the ship's clock" | 10 | file picker | general rules |  |
| shiptype: "No, enter the ship's time" | 10 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| suggestok: "OK" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| suggesttour: "✨ Suggest my tour" | 73 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| syncfromlobby: "Sync with another device" | 30 | screen: lobby → settings; folds redrawn | general rules |  |
| syncjoin: "I have a code" | 9 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| synclink: "Link this device" | 6 | shows: "…" | general rules |  |
| syncstart: "Get my code" | 9 | shows: "…"; lookup: helper/sync | general rules |  |
| terms: "Terms" | 97 | screen: plan → terms; closes menupanel cdpanel | general rules |  |
| tixdone: "Mark booked" | 430 | folds redrawn; shows: "…" "…" "…" | general rules | 6 |
| tlview: "⠿ Change the order (drag the stops)" | 29 | fold closes; shows: "…" "…" | general rules |  |
| toplan: "‹ Day plan" | 36 | screen: sites → plan; folds redrawn | general rules |  |
| tourexit: "Exit tour" | 21 | screen: tour → plan; folds redrawn | general rules |  |
| tourhere: "I'm here" | 17 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| tournext: "Let's go" | 35 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| tourpart: "Next part: Anafiotika" | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| tourstart: "▶ Start tour" | 70 | screen: plan → tour; folds redrawn | general rules |  |
| tourtomorrow: "Next day: Kusadasi" | 2 | screen: tour → plan; folds redrawn | general rules |  |
| voicetry: "Hear this voice" | 8 | sound: wav;base#,UklGRkQDAABXQVZFZm#IBAAAAABAAEAQB#AAEAfAAAB; sound: p#-#.mp# | general rules |  |
| wizback: "Back" | 3 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| wizcancel: "Cancel" | 50 | screen: wizard → lobby; shows: "…" "…" "…" (+# lines) | general rules |  |
| wizmore: "Personalize first" | 49 | shows: "…" | general rules |  |
| "¿Cuánto cuesta? KWAN-toh KWES-tah Ho" | 32 | speaks: ¿Cuánto cuesta?; lookup: helper/voyage | general rules |  |
| "¿Cuánto cuesta? KWAN-toh KWES-tah Ho" | 2 | speaks: ¿Cuánto cuesta? | general rules |  |
| "¿Dónde está el metro? DON-deh es-TAH" | 30 | speaks: ¿Dónde está el metro?; lookup: helper/voyage | general rules |  |
| "¿Dónde está el metro? DON-deh es-TAH" | 1 | speaks: ¿Dónde está el metro?; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "‹ Acropolis and Parthenon" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Acropolis Museum" | 6 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Acropolis promenade (Dionysiou Are" | 7 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Agios Minas Cathedral" | 1 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Almudena Cathedral" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Ancient Agora" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Areopagus (Mars Hill)" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Athens Cathedral and the Little Me" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Basilica of Saint John" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Byzantine and Christian Museum" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Casa Milà (La Pedrera)" | 15 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Castel Sant'Angelo" | 9 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Chocolatería San Ginés" | 15 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Church of Saint Titus" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Classical Athens" | 5 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ El Born Centre de Cultura" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Gothic Quarter & Cathedral" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Gràcia squares" | 15 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Heraklion Archaeological Museum" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ House of the Virgin Mary" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Lions Square and 25th August Stree" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Lycabettus Hill" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Lyceum" | 7 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Monastiraki and the flea market" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Museu Picasso" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Palace of Knossos" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Palace of the Chancellery" | 13 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Palau de la Música Catalana" | 17 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Panagia Kapnikarea" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Pantheon" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Philopappos Hill" | 8 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Piazza Navona" | 11 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Plaka and Anafiotika" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Platonic Academy" | 9 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Plaza de España" | 16 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Plaza Mayor and Puerta del Sol" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Royal Palace" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Sagrada Família" | 17 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Sant Pau Recinte Modernista" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Santa Maria del Mar" | 14 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ St Peter's Basilica" | 1 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Syntagma Square and the changing o" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Temple of Artemis" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Temple of Debod" | 14 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Trevi Fountain" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "↺ Your trip so far" | 55 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "+ Add a city stay" | 50 | shows: "…" "…" "…" (+# lines); a field value changes | general rules |  |
| "+ Add a cruise" | 49 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "+ Add a port" | 23 | shows: "…" "…" "…" (+# lines); a field value changes | general rules |  |
| "+ Add photo" | 46 | file picker | general rules |  |
| "+39 081 ..." | 31 | fold closes; shows: "…" | general rules |  |
| "■ Stop audio" | 888 | shows: "…"; removes: "…" | general rules | 1 |
| "▶ Hear the Barcelona briefing" | 52 | speaks: Your briefing for Thursday, July #: Barcelona. Ship ; speaks: A concert hall made of light, with a stained-glass s | general rules |  |
| "▶ Hear the Chania briefing" | 1 | speaks: Your briefing for Friday, July #: Chania. The ship d; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Kusadasi briefing" | 2 | speaks: Your briefing for Tuesday, July #: Kusadasi. The shi; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Messina briefing" | 51 | speaks: Your briefing for Sunday, July #: Messina. The ship ; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Mykonos briefing" | 1 | speaks: Your briefing for Thursday, July #: Mykonos. The shi; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Naples briefing" | 32 | speaks: Your briefing for Monday, July #: Naples. The ship d; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Rome briefing" | 30 | speaks: Your briefing for Tuesday, July #: Rome. The ship do; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Santorini briefing" | 1 | speaks: Your briefing for Wednesday, July #: Santorini. The ; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear today's plan" | 21 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "▶ Hear what's next" | 23 | speaks: Next up: Lunch at O Thanasis. It's about # minutes o; lookup: tiles.openfreemap.org/planet/#_#_pt/#/#/#. | general rules | 1 |
| "▶ Listen" | 73 | speaks: Gothic Quarter & Cathedral. This is where Barcelona ; speaks: Two thousand years ago the Romans built a walled tow | general rules |  |
| "▶ Play" | 1480 | shows: "…"; removes: "…" | general rules | 3 |
| "▶ Play audio guide" | 430 | shows: "…" "…"; removes: "…" | general rules |  |
| "▶ Play this part" | 13 | shows: "…" "…"; removes: "…" | general rules |  |
| "★" | 13 | shows: "…" "…"; removes: "…" | general rules |  |
| "★" | 200 | shows: "…"; removes: "…" | general rules | 10 |
| "✈️ BACK BY to your flight by timetab" | 13 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "✈️ BACK BY to your flight estimate 1" | 3 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "✈️ LEAVE BY to your flight by timeta" | 3 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "✈️ LEAVE BY to your flight estimate " | 4 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🎧 Play with earbuds" | 191 | shows: "…" "…"; removes: "…" | general rules |  |
| "📍 LIVE re-plan Preview" | 5 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🖨 Print or save my spending as PDF" | 4 | print | general rules |  |
| "🗺 Directions in Google Maps" | 60 | opens a new page: https://www.google.com/maps/dir/?api=#&ori | general rules |  |
| "🗺 Open in Google Maps" | 36 | fold closes; removes: "…" "…" (+# lines) | general rules |  |
| "🚆 BACK BY to your train by timetabl" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚆 LEAVE BY to your train by timetab" | 28 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚆 LEAVE BY to your train walk back " | 1 | fold opens; shows: "…" "…"leave Park Güell by #:# am"…" "…" (+# lines) | general rules |  |
| "🚢 BACK BY all aboard 5:30 pm 4:45 p" | 22 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 BACK BY all aboard 6:30 pm by roa" | 23 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE all aboard 4:30 pm Go now" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE BY all aboard 5:00 pm estim" | 12 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE BY all aboard 6:30 pm by ro" | 17 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE BY all aboard 6:30 pm walk " | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE BY all aboard 8:30 pm by ti" | 24 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE IN all aboard 4:30 pm 4h 54" | 7 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE IN all aboard 4:30 pm walk " | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE IN all aboard 6:30 pm by ro" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "$ € £" | 8 | a field value changes; cursor in SELECT#gx-sym-d# | general rules |  |
| "€30 food ≈ $32 Tap to add what you s" | 10 | shows: "…" "…" "…"; cursor in INPUT#spendIn | general rules |  |
| "€39 getting around ≈ $42 Tap to add " | 11 | shows: "…" "…" "…"; cursor in INPUT#spendIn | general rules |  |
| "€80 tickets ≈ $85 Tap to add what yo" | 11 | shows: "…" "…" "…"; cursor in INPUT#spendIn | general rules |  |
| "1 Acrocorinth" | 5 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "1 Acropolis Museum" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "1 Classical Athens" | 15 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "1 Fira caldera path" | 1 | already the current choice: nothing to change | general rules |  |
| "1 Heraklion Archaeological Museum" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "1 Kaisariani monastery" | 1 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "1 Montserrat monastery" | 18 | already the current choice: nothing to change | general rules |  |
| "1 Palau de la Música Catalana" | 22 | already the current choice: nothing to change | general rules |  |
| "1 Panagia Kapnikarea" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "1 Panathenaic Stadium" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "1 Park Güell" | 19 | already the current choice: nothing to change | general rules |  |
| "1 Plaka and Anafiotika" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "1 Platonic Academy" | 12 | already the current choice: nothing to change | general rules |  |
| "1 Plaza Mayor and Puerta del Sol" | 19 | already the current choice: nothing to change | general rules |  |
| "1 Royal Palace" | 18 | already the current choice: nothing to change | general rules | 1 |
| "1 Sagrada Família" | 18 | already the current choice: nothing to change | general rules |  |
| "1 Temple of Artemis" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "1 Trevi Fountain" | 18 | already the current choice: nothing to change | general rules | 4 |
| "12-hour (6:30 pm)" | 18 | its mark changes | general rules |  |
| "1866 Street market" | 11 | screen: plan → guide; folds redrawn | general rules |  |
| "2 1866 Street market" | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "2 Agios Minas Cathedral" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Almudena Cathedral" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Ancient Corinth" | 6 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "2 Areopagus (Mars Hill)" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Athens Cathedral and the Little Me" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Basilica of Saint John" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Byzantine and Christian Museum" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Chocolatería San Ginés" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Lyceum" | 12 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "2 Museu Picasso" | 22 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "2 Mykonos Town (Chora) lanes" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 National Archaeological Museum" | 14 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "2 Pantheon" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Philopappos Hill" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "2 Sant Pau Recinte Modernista" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "24-hour (18:30)" | 18 | its mark changes; the look of the app changes | general rules |  |
| "3 Acropolis and Parthenon" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 El Born Centre de Cultura" | 22 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "3 Gràcia squares" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "3 Gran Vía" | 19 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "3 House of the Virgin Mary" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Lycabettus Hill" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Monastiraki and the flea market" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Oia village" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Piazza Navona" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Syntagma Square and the changing o" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Temple of Debod" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "4 Acropolis promenade (Dionysiou Are" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "4 Akrotiri prehistoric town" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "4 Ancient Agora" | 15 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "4 Casa Milà (La Pedrera)" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "4 Lions Square and 25th August Stree" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "4 Palace of the Chancellery" | 18 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "4 Plaza de España" | 17 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "4 Santa Maria del Mar" | 22 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "5 Casa Batlló" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "5 Castel Sant'Angelo" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "5 Church of Saint Titus" | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "5 Gothic Quarter & Cathedral" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "5 National Garden" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "5 Pigeon Island castle" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "5 Prado Museum" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "5 Roman Agora and Tower of the Winds" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "5 Temple of Olympian Zeus and Hadria" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "6 Agia Ekaterini (St Catherine's Chu" | 9 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "6 La Rambla & La Boqueria market" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "6 St Peter's Basilica" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "7 Portes Paella · 0.1 mi from Santa " | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "7 Venetian harbor and Koules fortres" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "80" | 18 | a field value changes | general rules |  |
| "A bit of both" | 38 | already the current choice: nothing to change | general rules |  |
| "A bit of both" | 3 | already the current choice: nothing to change | general rules |  |
| "A carry-on for the first hours: big " | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "About" | 67 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "About today's plan1 note" | 42 | fold opens; shows: "…" | general rules |  |
| "About today's plan2 notes" | 42 | fold opens; shows: "…" "…" "…" | general rules | 1 |
| "Acrocorinth" | 5 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Acropolis and Parthenon" | 29 | screen: plan → guide; folds redrawn | general rules |  |
| "Acropolis Museum" | 29 | screen: plan → guide; folds redrawn | general rules |  |
| "Acropolis promenade (Dionysiou Areop" | 32 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Acropolis promenade (Dionysiou Areop" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Acts 5:16 pm-34 (King James Version)" | 2 | opens a new page: https://bible-api.com/acts%#:#-#?translati | general rules |  |
| "Add boarding time" | 28 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Add more details (optional)" | 26 | fold opens; shows: "…" | general rules |  |
| "Add quick must-sees along the way" | 18 | shows: "…" "…" "…"; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Add the port agent's phone" | 40 | fold opens; shows: "…" | general rules | 1 |
| "Agia Ekaterini (St Catherine's Churc" | 24 | screen: plan → guide; folds redrawn | general rules |  |
| "Agios Minas Cathedral" | 12 | screen: plan → guide; folds redrawn | general rules |  |
| "AI guide" | 68 | screen: terms → settings; shows: "…" "…" | general rules |  |
| "Airport express bus · about 1 h 5 mi" | 28 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 3 |
| "Akrotiri prehistoric town" | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "All" | 35 | lookup: helper/voyage; already the current choice: nothing to change | general rules | 2 |
| "All aboard" | 109 | accepts being left empty | general rules |  |
| "All-aboard time" | 69 | a field value changes | general rules |  |
| "Almudena Cathedral" | 27 | screen: plan → guide; folds redrawn | general rules | 2 |
| "Already there" | 12 | its mark changes | general rules |  |
| "Always quiet" | 16 | its mark changes | general rules |  |
| "Anafiotika" | 6 | lookup: helper/landing; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Ancient Agora" | 24 | screen: plan → guide; folds redrawn | general rules |  |
| "Ancient Agora of Athens" | 3 | opens a new page: https://en.wikipedia.org/wiki/Ancient_Agor | general rules |  |
| "Ancient Corinth" | 5 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Ancient Ephesus" | 7 | screen: plan → guide; folds redrawn | general rules |  |
| "Antoni Gaudí" | 4 | opens a new page: https://en.wikipedia.org/wiki/Antoni_Gaud% | general rules |  |
| "Archaeological Museum of Mykonos" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Archaeon Gastronomia - Archaion Gast" | 3 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Architecture" | 10 | its mark changes; lookup: helper/route | general rules |  |
| "Architecture" | 3 | its mark changes | general rules |  |
| "Archived trips (1)" | 10 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Areopagus (Mars Hill)" | 33 | screen: plan → guide; folds redrawn | general rules |  |
| "Areopagus (Mars Hill) Must-see Frees" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Areopagus sermon" | 1 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Arrival time" | 56 | a field value changes | general rules |  |
| "Arrive in Acropolis at" | 18 | a field value changes | general rules |  |
| "Arrive in Lisbon at" | 33 | a field value changes | general rules |  |
| "Arrive in town at" | 76 | accepts being left empty | general rules |  |
| "Arrive on" | 116 | a field value changes | general rules |  |
| "Art & museums" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Art & museums" | 3 | its mark changes | general rules |  |
| "Arthur Evans" | 1 | opens a new page: https://en.wikipedia.org/wiki/Arthur_Evans | general rules |  |
| "Athenian Agora / American School of " | 3 | (nothing) | general rules | 2 |
| "Athens Airport (Eleftherios Venizelo" | 14 | shows: "…" "…" "…" | general rules |  |
| "Athens Cathedral and the Little Metr" | 22 | screen: plan → guide; folds redrawn | general rules |  |
| "Athens central station (Larissis)" | 6 | cursor in SELECT#f-point | general rules |  |
| "Automatic" | 17 | already the current choice: nothing to change | general rules |  |
| "Automatic (US dollar) Argentine peso" | 70 | a field value changes | general rules |  |
| "BACK BY all aboard 6:30 pm 5:45 pm" | 19 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "BACK BY all aboard 6:30 pm by road m" | 15 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "BACK BY all aboard 6:30 pm estimate " | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "BACK BY to your flight by timetable " | 14 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "BACK BY to your flight estimate 1:00" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "BACK BY to your train by timetable 1" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Bar del Pla Modern tapas · 0.1 mi fr" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Barcelona Sants station Estació de F" | 13 | shows: "…" "…" "…"; removes: "…" | general rules |  |
| "Basilica of Saint John" | 9 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Beaches" | 9 | its mark changes | general rules |  |
| "Beaches" | 3 | its mark changes | general rules |  |
| "Bible sites" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Bible sites" | 3 | its mark changes | general rules |  |
| "Boarding day" | 72 | a field value changes | general rules |  |
| "Boarding pass or e-ticket, printed o" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Boarding time" | 64 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bon dia bon DEE-uh Good morning (Cat" | 34 | speaks: Bon dia; lookup: helper/voyage | general rules |  |
| "Bon dia bon DEE-uh Good morning (Cat" | 1 | speaks: Bon dia | general rules |  |
| "Book tickets ↗" | 91 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 5 |
| "Book tickets ↗" | 3 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Book train ↗" | 29 | opens a new page: https://www.thetrainline.com/en/train-time | general rules | 1 |
| "Build my trip" | 50 | shows: "…" | general rules |  |
| "Build the guide" | 43 | screen: trip → plan; opens menupanel cdpanel | general rules |  |
| "Bull-Leaping Fresco" | 2 | lookup: overpass.private.coffee/api/interpreter; opens a new page: https://en.wikipedia.org/wiki/Bull-leaping | general rules | 1 |
| "Buongiorno bwon-JOR-noh Good morning" | 29 | speaks: Buongiorno; lookup: helper/voyage | general rules |  |
| "Bus · 1 h 51 min" | 16 | already the current choice: nothing to change | general rules |  |
| "Bus · 1 h 55 min" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 3 |
| "Bus · 1 h 58 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus · 2 h" | 1 | lookup: overpass.private.coffee/api/interpreter; already the current choice: nothing to change | general rules |  |
| "Bus · 2 h" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus · 2 h 45 min" | 6 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Bus · 29 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus · 3 h 40 min · leave by 4:05 pm" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Bus · 3 h 7 min · leave by 4:38 pm" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus · 40 min" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus · 44 min" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus · 50 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus 1 · 34 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus 204 · 53 min" | 2 | shows: "…"; lookup: overpass-api.de/api/interpreter | general rules | 1 |
| "Bus 46 · 35 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus 87) + 1 change · 45 min" | 26 | shows: "…" "…"; removes: "…" | general rules | 2 |
| "Bus 87) + 1 change · 55 min" | 27 | shows: "…"; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Bus AA960D + 1 change · 2 h 32 min" | 23 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 6 |
| "Bus B24 · 32 min" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus B24 · 34 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus H14 · 37 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus L1492 + 1 change · 1 h 56 min" | 45 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Byzantine and Christian Museum" | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "CaixaForum Madrid" | 1 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Cancel" | 10 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| "Capitoline Hill" | 34 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Capitoline Hill Must-see Frees about" | 2 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Car or bus" | 152 | its mark changes | general rules |  |
| "Car or bus" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Casa Batlló" | 28 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Casa Comtal - Granja Cafe Café · 0.2" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Casa Lucio Madrid classics · 0.2 mi " | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Casa Milà (La Pedrera)" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "Castel dell'Ovo" | 4 | screen: plan → guide; folds redrawn | general rules |  |
| "Castel Nuovo" | 4 | screen: plan → guide; folds redrawn | general rules |  |
| "Castel Sant'Angelo" | 34 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Castel Sant'Angelo Frees about 34 mi" | 2 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Change the name" | 12 | screen: guide → trip; folds redrawn | general rules |  |
| "Check out at" | 62 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Chocolatería San Ginés" | 29 | screen: plan → guide; folds redrawn | general rules |  |
| "Chocolatería San Ginés Churros · nex" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Choose sights" | 61 | screen: plan → sites; folds redrawn | general rules |  |
| "Choose sights" | 242 | screen: plan → sites; opens menupanel cdpanel | general rules |  |
| "Choose the kind of day Sightseeing f" | 60 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Church of Saint Nicholas, Splantzia" | 5 | screen: plan → guide; folds redrawn | general rules |  |
| "Church of Saint Titus" | 10 | screen: plan → guide; folds redrawn | general rules |  |
| "Church of the Most Holy Annunciation" | 10 | screen: plan → guide; folds redrawn | general rules |  |
| "Churches & faith" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Churches & faith" | 3 | its mark changes | general rules |  |
| "Civitavecchia cruise port" | 12 | shows: "…" "…" "…" | general rules |  |
| "Clara (Woman, American, warm) Maya (" | 114 | shows: "…"; removes: "…" "…" | general rules |  |
| "Clara Woman, American, warm" | 8 | already the current choice: nothing to change | general rules |  |
| "Classical Athens" | 26 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Clear" | 9 | its mark changes | general rules |  |
| "Colosseum and Roman Forum" | 3 | screen: plan → guide; folds redrawn | general rules |  |
| "Compare" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" | general rules | 2 |
| "Connect another device" | 67 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Coso Ristorante Italian · 0.3 mi fro" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Count from another spot" | 18 | fold opens; shows: "…" "…" | general rules |  |
| "Daniel Man, American, calm" | 9 | its mark changes | general rules |  |
| "Dark" | 18 | its mark changes; the look of the app changes | general rules |  |
| "Date" | 94 | a field value changes | general rules |  |
| "Date" | 106 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Day plan" | 76 | screen: guide → plan; folds redrawn | general rules |  |
| "Deep" | 9 | its mark changes | general rules |  |
| "Departure time" | 56 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Departure times in Google Maps" | 145 | opens a new page: https://www.google.com/maps/dir/?api=#&ori | general rules |  |
| "Details, day by day" | 15 | fold opens; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "Device voice only" | 8 | its mark changes | general rules |  |
| "Dinner: why here" | 32 | fold opens; shows: "…" | general rules | 1 |
| "Diporto Old Athens taverna · 0.3 mi " | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Directions" | 15 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Display" | 69 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Dov'è il bagno? doh-VEH eel BAHN-yoh" | 29 | speaks: Dov'è il bagno?; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Dov'è il bagno? doh-VEH eel BAHN-yoh" | 1 | speaks: Dov'è il bagno?; lookup: helper/voyage | general rules |  |
| "e.g. 189" | 13 | a field value changes | general rules |  |
| "e.g. a ball game, a festival, a conc" | 76 | a field value changes | general rules |  |
| "e.g. Athens, Lisbon, Nashville" | 191 | a field value changes | general rules | 4 |
| "e.g. Barcelona" | 92 | a field value changes | general rules | 3 |
| "e.g. K7M-4RX" | 48 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "e.g. Mediterranean 2027" | 41 | a field value changes | general rules |  |
| "e.g. Piraeus (Athens)" | 94 | a field value changes | general rules | 4 |
| "e.g. Rome, Nashville, Juneau" | 180 | a field value changes | general rules | 11 |
| "e.g. Santorini" | 155 | a field value changes | general rules |  |
| "e.g. Sun Princess" | 96 | a field value changes | general rules |  |
| "e.g. Taverna Platanos" | 63 | a field value changes | general rules |  |
| "Edit itinerary" | 30 | screen: lobby → trip; folds redrawn | general rules |  |
| "Edit this day" | 6 | screen: plan → trip; folds redrawn | general rules |  |
| "El Born Centre de Cultura" | 31 | screen: plan → guide; folds redrawn | general rules |  |
| "el Fornet Café · 0.2 mi from Palau d" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "El Nacional Food hall · 0.4 mi from " | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Eleanor Woman, British" | 8 | its mark changes | general rules |  |
| "End" | 41 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "English Spanish French German Italia" | 37 | a field value changes | general rules |  |
| "Entrance fee not included · more" | 90 | fold opens; shows: "…" | general rules | 3 |
| "Estimated cost: ≈ $0 (€0) (still add" | 9 | fold opens; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "Estimated cost: ≈ $1,229 (€1,154) · " | 3 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Eusebi Güell" | 4 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Evet / Hayır eh-VET / HAH-yuhr Yes /" | 1 | speaks: Evet / Hayır; lookup: helper/voyage | general rules |  |
| "Famous" | 36 | folds redrawn; shows: "…" | general rules |  |
| "Famous sights" | 40 | its mark changes; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Famous sights" | 3 | its mark changes | general rules |  |
| "Ferry" | 150 | shows: "…"; removes: "…" | general rules |  |
| "Ferry" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Ferry · 1 h 8 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Ferry at" | 32 | a field value changes | general rules |  |
| "Fill spare time with bonus stops nea" | 19 | shows: "…" "…" "…"; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Fill them in" | 11 | the page scrolls | general rules | 11 |
| "Find official tickets ↗" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Finish back at the hotel" | 4 | its mark changes | general rules |  |
| "Fira caldera path" | 6 | screen: plan → guide; folds redrawn | general rules |  |
| "Fira old port (tender landing)" | 13 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Firkas fortress and Maritime Museum" | 7 | screen: plan → guide; folds redrawn | general rules |  |
| "Fish taverna at the harbor Seafood ·" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Flight" | 145 | shows: "…" "…"; removes: "…" | general rules |  |
| "Flight" | 32 | shows: "…" "…"; removes: "…" | general rules |  |
| "Flight at" | 30 | a field value changes | general rules |  |
| "Fonzie - The Burger's House Burger ·" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Food & markets" | 8 | its mark changes; lookup: helper/route | general rules |  |
| "Food & markets" | 3 | its mark changes | general rules |  |
| "Fortifications of Heraklion" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "From Athens Airport (Eleftherios Ven" | 50 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "From Heraklion cruise port, where yo" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "From Hotel in Plaka, where your day " | 87 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "From Hotel near Plaça de Catalunya, " | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "From Madrid Atocha station, where yo" | 15 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "From Moll Adossat cruise terminals, " | 28 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "From where you are (your phone's loc" | 5 | a field value changes | general rules |  |
| "From your boarding pass" | 125 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Full day" | 32 | shows: "…" "…" "…"; a field value changes | general rules |  |
| "Getting around, costs and local word" | 40 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Go deeper: the Bible and churches" | 49 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Golden hour and photo spots · sunset" | 39 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Gothic Quarter & Cathedral" | 31 | screen: plan → guide; folds redrawn | general rules |  |
| "GPS off? Pick your spot" | 2 | fold opens; shows: "…" "…" | general rules |  |
| "Gràcia squares" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "Gracias GRAH-thee-ahs Thank you ▶" | 1 | speaks: Gracias; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Gràcies GRAH-see-uhs Thank you (Cata" | 32 | speaks: Gràcies | general rules |  |
| "Gràcies GRAH-see-uhs Thank you (Cata" | 2 | speaks: Gràcies | general rules |  |
| "Gran Vía" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "Grazie GRAHT-see-eh Thank you" | 29 | speaks: Grazie; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Group trip" | 67 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Guide" | 76 | screen: plan → guide; folds redrawn | general rules |  |
| "Guide voice" | 67 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Half day" | 31 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| "Happy to walk a lot" | 11 | its mark changes; lookup: helper/route | general rules |  |
| "Happy to walk a lot" | 3 | its mark changes | general rules |  |
| "Hard Rock Cafe American · next door " | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Hayır, teşekkürler HAH-yuhr, teh-she" | 1 | speaks: Hayır, teşekkürler; lookup: helper/voyage | general rules |  |
| "Henry Man, British" | 8 | its mark changes | general rules |  |
| "Heraklion" | 1 | opens a new page: https://en.wikivoyage.org/wiki/Heraklion | general rules |  |
| "Heraklion Airport" | 3 | shows: "…"; removes: "…" "…" | general rules |  |
| "Heraklion Archaeological Museum" | 10 | screen: plan → guide; folds redrawn | general rules |  |
| "Heraklion cruise port" | 20 | shows: "…" "…" "…" | general rules |  |
| "Herb's Garden (Lato Hotel roof) Mode" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Hide" | 18 | already the current choice: nothing to change | general rules |  |
| "Historical Museum of Crete" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "History" | 10 | its mark changes; lookup: helper/route | general rules |  |
| "History" | 3 | its mark changes | general rules |  |
| "Hola OH-lah Hello ▶" | 1 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/-#.#,#.#;-# | general rules |  |
| "Hotel in central Vienna My hotel or " | 2 | shows: "…" "…"; removes: "…" | general rules |  |
| "Hotel in Plaka Hotel near Syntagma S" | 92 | shows: "…" "…" "…"; a field value changes | general rules |  |
| "Hotel name or address" | 60 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Hotel near Baixa-Chiado Hotel near A" | 6 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Hotel near Lions Square My hotel or " | 6 | shows: "…" "…"; removes: "…" | general rules |  |
| "Hotel near Plaça de Catalunya Hotel " | 54 | shows: "…" "…" "…"; a field value changes | general rules |  |
| "Hotel near Puerta del Sol Hotel near" | 71 | a field value changes; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Hours to sightsee" | 124 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| "Hours, tickets and photo tips" | 25 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "House of the Virgin Mary" | 8 | screen: plan → guide; folds redrawn | general rules | 1 |
| "How we know" | 28 | fold opens; shows: "…" "…" "…" (+# lines) | general rules | 2 |
| "How you get to Lisbon" | 9 | the page scrolls | general rules | 9 |
| "How you leave Lisbon to go home" | 10 | the page scrolls | general rules | 10 |
| "I don't know these yet, continue" | 11 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "If you come back (1)" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Il conto, per favore eel KOHN-toh, p" | 28 | speaks: Il conto, per favore; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Include them" | 9 | already the current choice: nothing to change | general rules |  |
| "Join" | 19 | shows: "…"; a field value changes | general rules |  |
| "Journal" | 77 | screen: plan → journal; folds redrawn | general rules |  |
| "Jul 1 · Athens" | 236 | closes menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 1 ⚓ Athens In port · Ashore 8:00" | 8 | lookup: overpass.private.coffee/api/interpreter; already the current choice: nothing to change | general rules |  |
| "Jul 1 ⚓ New day In port · Ashore 8:0" | 34 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Jul 10 〰 At sea At sea · No stops" | 124 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Jul 10 · At sea" | 120 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Jul 11 · Messina" | 59 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 11 ⚓ Messina In port · Ashore 8:" | 56 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 11 Messina" | 54 | lookup: helper/voyage; already the current choice: nothing to change | general rules |  |
| "Jul 12 · Naples" | 60 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 12 ⚓ Naples In port · Ashore 7:0" | 57 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 12 Naples" | 53 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 13 · Rome" | 60 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 13 ⚓ Rome In port · Ashore 7:00 " | 57 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 13 Rome" | 52 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Jul 15 ↗ Barcelona Leaving · Flight " | 3 | already the current choice: nothing to change | general rules |  |
| "Jul 15 ↘ Barcelona Arriving · Car or" | 1 | already the current choice: nothing to change | general rules |  |
| "Jul 15 ↘ Barcelona Arriving · Ferry " | 2 | the page scrolls | general rules |  |
| "Jul 15 ↘ Barcelona Arriving · Flight" | 1 | already the current choice: nothing to change | general rules |  |
| "Jul 15 ↘ Barcelona Arriving · Ship a" | 57 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 15 ↘ Barcelona Arriving · Train " | 1 | already the current choice: nothing to change | general rules |  |
| "Jul 15 ⚓ Barcelona Boarding · All ab" | 1 | folds redrawn; shows: "…" "…" | general rules |  |
| "Jul 15 ⚓ Barcelona In port · Ashore " | 3 | already the current choice: nothing to change | general rules |  |
| "Jul 15 Barcelona" | 53 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Jul 16 · Barcelona" | 228 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Jul 17 ⌂ Barcelona Land day · 9:30 a" | 87 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 18 · Madrid" | 173 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Jul 18 ↗ Barcelona Leaving · Ferry l" | 1 | already the current choice: nothing to change | general rules |  |
| "Jul 18 ↗ Barcelona Leaving · Train l" | 59 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 18 ↘ Madrid Arriving · Train arr" | 62 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 19 ⌂ Madrid Land day · 9:00 am–6" | 62 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 2 ⌂ Athens Land day · 9:00 am–6:" | 103 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 20 ↗ Madrid Leaving · Flight lea" | 59 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 4 ↗ Athens Leaving · Flight leav" | 6 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Jul 4 ↘ Athens Arriving · Flight arr" | 5 | the page scrolls | general rules | 2 |
| "Jul 4 ⚓ Athens Boarding · All aboard" | 43 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 5 · Heraklion" | 59 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 5 · Heraklion, staying aboard" | 2 | lookup: helper/voyage; already the current choice: nothing to change | general rules |  |
| "Jul 5 · Lisbon" | 6 | shows: "…" "…" | general rules |  |
| "Jul 5 · Our summer trip" | 30 | already the current choice: nothing to change | general rules |  |
| "Jul 5 ↗ Heraklion Leaving · Flight l" | 4 | shows: "…"; removes: "…" "…" | general rules |  |
| "Jul 5 ↘ Heraklion Arriving · Flight " | 6 | shows: "…"; removes: "…" "…" | general rules | 1 |
| "Jul 5 ⚓ Heraklion Boarding · All abo" | 4 | already the current choice: nothing to change | general rules |  |
| "Jul 5 ⚓ Heraklion In port · Ashore 7" | 49 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 6 · Kusadasi" | 58 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 6 ⌂ Heraklion Land day · 9:00 am" | 5 | shows: "…"; removes: "…" "…" | general rules |  |
| "Jul 6 ⚓ Kusadasi In port · Ashore 9:" | 58 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Jul 6 Kusadasi" | 2 | lookup: overpass.private.coffee/api/interpreter; lookup: helper/voyage | general rules |  |
| "Jul 7 · Santorini" | 59 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 7 ⚓ Santorini In port · Ashore 7" | 58 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 7 Santorini" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 8 · Mykonos" | 59 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Jul 8 ⚓ Mykonos In port · Ashore 8:0" | 58 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Jul 8 Mykonos" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 9 · Chania" | 59 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 9 ⚓ Chania In port · Ashore 8:00" | 58 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 9 Chania" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jun 30 〰 At sea At sea · No stops" | 6 | the page scrolls | general rules |  |
| "Jun 30 · Athens" | 58 | closes menupanel cdpanel; folds redrawn | general rules |  |
| "Jun 30 · Our summer trip" | 8 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Jun 30 ↗ Athens Leaving · Flight lea" | 6 | lookup: overpass.private.coffee/api/interpreter; already the current choice: nothing to change | general rules |  |
| "Jun 30 ↘ Athens Arriving · Car or bu" | 6 | already the current choice: nothing to change | general rules |  |
| "Jun 30 ↘ Athens Arriving · Ferry arr" | 6 | already the current choice: nothing to change | general rules |  |
| "Jun 30 ↘ Athens Arriving · Flight ar" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jun 30 ↘ Athens Arriving · Ship arri" | 6 | the page scrolls | general rules |  |
| "Jun 30 ↘ Athens Arriving · Train arr" | 6 | the page scrolls | general rules |  |
| "Jun 30 ⌂ Athens Land day · 9:00 am–4" | 6 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Jun 30 ⚓ Athens Boarding · All aboar" | 6 | the page scrolls | general rules |  |
| "Jun 30 ⚓ Athens In port · Ashore 8:0" | 6 | already the current choice: nothing to change | general rules |  |
| "K7MQ-4RX2" | 15 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Kaisariani monastery" | 13 | screen: plan → guide; folds redrawn | general rules |  |
| "Kato Mili windmills" | 4 | screen: plan → guide; folds redrawn | general rules |  |
| "Katsu Japanese · 0.3 mi from Gran Ví" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Kid-friendly" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Kid-friendly" | 3 | its mark changes | general rules |  |
| "Kilometers" | 18 | its mark changes | general rules |  |
| "Knossos" | 1 | opens a new page: https://en.wikipedia.org/wiki/Knossos | general rules |  |
| "Koi Sushi Bar Sushi · 0.2 mi from At" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Koi Sushi Bar Sushi · 0.4 mi from Te" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Kusadasi cruise port" | 14 | shows: "…" "…" "…" (+# lines) | general rules |  |
| "Kuzina Modern Greek · 0.1 mi from An" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Kuzina Modern Greek · 0.2 mi from Ar" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "La Antoñita Spanish · 0.2 mi from Pl" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "La cuenta, por favor lah KWEN-tah po" | 31 | speaks: La cuenta, por favor | general rules |  |
| "La cuenta, por favor lah KWEN-tah po" | 2 | speaks: La cuenta, por favor | general rules |  |
| "La cuenta, por favor lah KWEN-tah, p" | 1 | speaks: La cuenta, por favor | general rules |  |
| "La Rambla & La Boqueria market" | 30 | screen: plan → guide; folds redrawn | general rules | 2 |
| "La Venencia Sherry bar · 0.4 mi from" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Labyrinth" | 1 | lookup: overpass.private.coffee/api/interpreter; opens a new page: https://en.wikipedia.org/wiki/Labyrinth | general rules |  |
| "Large" | 17 | its mark changes | general rules |  |
| "Leave at" | 74 | accepts being left empty | general rules |  |
| "LEAVE BY all aboard 5:00 pm estimate" | 6 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY all aboard 8:30 pm by road " | 15 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY all aboard 8:30 pm by timet" | 23 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY all aboard 8:30 pm walk bac" | 16 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY to your flight by timetable" | 4 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY to your flight estimate 11:" | 4 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY to your train by road map 1" | 1 | fold opens; shows: "…" "…"leave Park Güell by #:# am"…" "…" (+# lines) | general rules |  |
| "LEAVE BY to your train by timetable " | 22 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY to your train walk back 10:" | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE IN all aboard 4:30 pm 4h 54m" | 3 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE IN all aboard 4:30 pm walk bac" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE IN to your train by timetable " | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Leave Lisbon at" | 25 | accepts being left empty | general rules |  |
| "Light" | 16 | its mark changes; the look of the app changes | general rules |  |
| "Light" | 9 | its mark changes | general rules |  |
| "Light day" | 30 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| "Limited walking" | 10 | its mark changes; lookup: helper/route | general rules |  |
| "Limited walking" | 3 | its mark changes | general rules |  |
| "Lions Square and 25th August Street" | 12 | screen: plan → guide; folds redrawn | general rules |  |
| "LIVE re-plan Preview" | 4 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Local favorites" | 37 | its mark changes; lookup: helper/route | general rules |  |
| "Local favorites" | 37 | shows: "…"; removes: "…" "…" (+# lines) | general rules | 1 |
| "Local favorites" | 3 | its mark changes | general rules |  |
| "Local sight (Sacrario di Cristo Re)" | 7 | screen: plan → guide; folds redrawn | general rules |  |
| "Local words · Catalan and Spanish" | 54 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Local words · Greek" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Local words · Italian" | 53 | fold opens; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "Local words · Turkish" | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Los Caracoles Catalan classics · 0.3" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Luggage tags on every big bag" | 15 | shows: "…"; removes: "…" | general rules |  |
| "Lukumades Honey doughnuts · 0.2 mi f" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Lukumades Honey doughnuts · next doo" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Lunch: why here" | 31 | fold opens; shows: "…" | general rules |  |
| "Lütfen LEWT-fen Please" | 1 | speaks: Lütfen; lookup: helper/voyage | general rules |  |
| "Lycabettus Hill" | 6 | screen: plan → guide; folds redrawn | general rules |  |
| "Lyceum" | 21 | screen: plan → guide; folds redrawn | general rules |  |
| "Ma Che Vuoi? Italian · 0.2 mi from M" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Machi machi Café · 0.2 mi from Palau" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Madrid Atocha station Madrid Chamart" | 13 | removes: "…"; a field value changes | general rules |  |
| "Madrid-Barajas Airport, Terminal 4 M" | 15 | removes: "…"; a field value changes | general rules |  |
| "Make my storybook" | 19 | shows: "…" "…" "…"; removes: "…" "…" | general rules | 17 |
| "Mama Tierra Greek · 0.3 mi from Nati" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mani Mani Peloponnese cooking · 0.3 " | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Map" | 35 | opens a new page: https://www.google.com/maps/search/?api=#& | general rules |  |
| "Mar 1 · New day" | 8 | already the current choice: nothing to change | general rules |  |
| "Mar 1 · Our summer trip" | 24 | already the current choice: nothing to change | general rules |  |
| "Mar 1 ↗ Lisbon Leaving · Flight leav" | 2 | the page scrolls | general rules |  |
| "Mar 1 ↗ New day Leaving · Flight lea" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 1 ↘ Lisbon Arriving · Flight arr" | 2 | the page scrolls | general rules |  |
| "Mar 1 ↘ New day Arriving · Flight ar" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 1 ⌂ Lisbon Land day · 9:00 am–6:" | 5 | removes: "…" | general rules |  |
| "Mar 1 ⌂ Lisbon Land day · 9:00 am–6:" | 10 | shows: "…"; removes: "…" | general rules |  |
| "Mar 1 ⌂ New day Land day · 9:00 am–1" | 4 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Mar 1 ⌂ New day Land day · 9:00 am–6" | 20 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Mar 1 ⚓ Lisbon Boarding · All aboard" | 2 | the page scrolls | general rules |  |
| "Mar 1 ⚓ Lisbon In port · Ashore 10:3" | 2 | the page scrolls | general rules |  |
| "Mar 1 ⚓ New day Boarding · All aboar" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 1 ⚓ New day In port · Ashore (ti" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Mar 2 · Athens" | 2 | lookup: overpass-api.de/api/interpreter; lookup: tiles.openfreemap.org/planet/#_#_pt/#/#/#. | general rules |  |
| "Mar 2 · Lisbon" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 2 ⌂ Lisbon Land day · 9:00 am–9:" | 12 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 2 |
| "Mar 2 ⌂ Lisbon Land day · 9:00 am–9:" | 22 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "Mar 2 ⚓ Athens In port · Ashore 8:00" | 2 | the page scrolls | general rules |  |
| "Mar 3 〰 At sea At sea · No stops" | 24 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Mar 3 · At sea" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 3 ↗ At sea Leaving · Flight leav" | 16 | shows: "…" "…"; removes: "…" | general rules |  |
| "Mar 3 ↘ At sea Arriving · Flight arr" | 16 | shows: "…" "…"; removes: "…" | general rules | 4 |
| "Mar 3 ⚓ At sea Boarding · All aboard" | 16 | shows: "…" "…"; removes: "…" | general rules | 4 |
| "Mar 3 ⚓ At sea In port · Ashore (tim" | 16 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules | 4 |
| "Mar 4 · A very long name that goes o" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 4 ⌂ At sea Land day · 9:00 am–6:" | 16 | shows: "…" "…"; removes: "…" | general rules |  |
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
| "Match my device" | 33 | already the current choice: nothing to change | general rules |  |
| "Maya Woman, American, bright" | 8 | its mark changes | general rules |  |
| "Medicines, valuables and chargers in" | 15 | shows: "…"; removes: "…" | general rules |  |
| "Mercado de San Miguel Tapas market ·" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Merhaba MEHR-hah-bah Hello" | 1 | speaks: Merhaba; lookup: helper/voyage | general rules |  |
| "Messina Cathedral and the astronomic" | 12 | screen: plan → guide; folds redrawn | general rules |  |
| "Messina cruise terminal" | 15 | shows: "…" "…" "…" (+# lines) | general rules |  |
| "Metro · 1 h 9 min" | 28 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Metro · 44 min" | 1 | shows: "…"; removes: "…" | general rules |  |
| "Metro L1 · 26 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L1 · 26 min" | 1 | lookup: helper/route; already the current choice: nothing to change | general rules |  |
| "Metro L1, Arc de Triomf to Catalunya" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L1, Atocha to Sol · about 14 m" | 29 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/-#.#,#.#;-# | general rules |  |
| "Metro L1, Catalunya to Espanya, then" | 44 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L1, Tirso de Molina to Antón M" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2, Banco de España to Sol · a" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Metro L2, Banco de España to Sol · a" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Metro L2, Retiro to Sol · about 20 m" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2, Santo Domingo to Banco de " | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2, Sol to Ópera · about 15 mi" | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2, Sol to Retiro · about 20 m" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2: Paral·lel => Badalona Pomp" | 25 | lookup: overpass.private.coffee/api/interpreter; already the current choice: nothing to change | general rules |  |
| "Metro L3 Línea 3: Moncloa-El Casar ·" | 1 | lookup: helper/route; already the current choice: nothing to change | general rules |  |
| "Metro L3, Catalunya to Passeig de Gr" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L3, Passeig de Gràcia to Catal" | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Metro L3, Passeig de Gràcia to Catal" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L3, Sol to Plaza de España · a" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L3: Trinitat Nova => Zona Univ" | 26 | already the current choice: nothing to change | general rules |  |
| "Metro L4, Guinardó / Hospital de San" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L5, Diagonal to Sant Pau / Dos" | 2 | already the current choice: nothing to change | general rules |  |
| "Metro L5, Sagrada Família to Sant Pa" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L5, Sant Pau / Dos de Maig to " | 24 | lookup: overpass.private.coffee/api/interpreter; already the current choice: nothing to change | general rules |  |
| "Metro L5, Sant Pau / Dos de Maig to " | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L7 + 1 change · 54 min" | 28 | already the current choice: nothing to change | general rules |  |
| "Metro Line 1, Municipio to Dante · a" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M1, Monastiraki to Thiseio · a" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M1, Monastiraki to Thiseio · a" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M1, Omonia to Monastiraki · ab" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M1: Kifissia → Piraeus · 1 h 1" | 1 | shows: "…"; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Metro M1: Kifissia → Piraeus · 1 h 1" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M1: Kifissia → Piraeus · 1 h 8" | 41 | shows: "…" "…"; removes: "…" | general rules | 3 |
| "Metro M1: Piraeus → Kifissia · 48 mi" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M2 · 25 min" | 1 | lookup: helper/voyage; already the current choice: nothing to change | general rules |  |
| "Metro M2 · 27 min" | 11 | already the current choice: nothing to change | general rules |  |
| "Metro M2 · 30 min" | 2 | lookup: overpass.private.coffee/api/interpreter; already the current choice: nothing to change | general rules |  |
| "Metro M2 · 34 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M2 · 35 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Metro M2 · 38 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M2, Akropoli to Syntagma · abo" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M2, Syntagma to Akropoli · abo" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M3, Monastiraki to Syntagma · " | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M3, Syntagma to Evangelismos ·" | 2 | already the current choice: nothing to change | general rules |  |
| "Metro M3, Syntagma to Evangelismos ·" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M3: Airport → Dimotiko Theatro" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M3: Dimotiko Theatro → Airport" | 2 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Metro R, Príncipe Pío to Ópera · abo" | 1 | shows: "…"; removes: "…" | general rules |  |
| "Miles" | 18 | already the current choice: nothing to change | general rules |  |
| "Minotaur" | 1 | opens a new page: https://en.wikipedia.org/wiki/Minotaur | general rules |  |
| "Minotavros Regional · 0.2 mi from Pa" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Mirch Indian · 0.3 mi from Areopagus" | 5 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Moll Adossat cruise terminals World " | 12 | shows: "…" "…" "…" (+# lines); removes: "…" | general rules |  |
| "Mon Jul 5 · Heraklion LEAVE BY all a" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Monastiraki and the flea market" | 23 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Monegros Desert Festival" | 4 | opens a new page: https://monegrosfestival.com/en | general rules | 1 |
| "Money, manners and safety" | 54 | fold opens; shows: "…" "…" "…" (+# lines) | general rules | 2 |
| "Montserrat monastery" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "More" | 71 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "More about today" | 63 | fold opens; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "More nearby (17)" | 36 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "More options for this day" | 35 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Move Acropolis and Parthenon: drag, " | 4 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 4 |
| "Move Acropolis promenade (Dionysiou " | 4 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 4 |
| "Move Agia Ekaterini (St Catherine's " | 4 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 4 |
| "Move Ancient Agora: drag, or use the" | 4 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 4 |
| "Move Areopagus (Mars Hill): drag, or" | 4 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 4 |
| "Move Athens Cathedral and the Little" | 4 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 4 |
| "Move Chocolatería San Ginés: drag, o" | 1 | (nothing) | general rules | 1 |
| "Move El Born Centre de Cultura: drag" | 1 | (nothing) | general rules | 1 |
| "Move Gran Vía: drag, or use the up a" | 1 | (nothing) | general rules | 1 |
| "Move Lunch: drag, or use the up and " | 8 | lookup: helper/transit; lookup: helper/roadway | general rules | 8 |
| "Move Monastiraki and the flea market" | 4 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 4 |
| "Move Plaka and Anafiotika: drag, or " | 4 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 4 |
| "Move Plaza Mayor and Puerta del Sol:" | 1 | (nothing) | general rules | 1 |
| "Move Santa Maria del Mar: drag, or u" | 1 | (nothing) | general rules | 1 |
| "Move Temple of Olympian Zeus and Had" | 4 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 4 |
| "Municipal Market (Agora)" | 6 | screen: plan → guide; folds redrawn | general rules |  |
| "Museo di Capodimonte" | 3 | screen: plan → guide; folds redrawn | general rules |  |
| "Museu Picasso" | 31 | screen: plan → guide; folds redrawn | general rules |  |
| "Museum of Prehistoric Thera" | 5 | screen: plan → guide; folds redrawn | general rules |  |
| "Must-sees" | 35 | folds redrawn; shows: "…" | general rules |  |
| "My hotel or rental…" | 10 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| "Mykonos new port (Tourlos)" | 13 | shows: "…" "…" "…" | general rules |  |
| "Mykonos Town (Chora) lanes" | 4 | screen: plan → guide; folds redrawn | general rules |  |
| "Name or address" | 183 | a field value changes | general rules |  |
| "Name or code from your booking" | 151 | a field value changes | general rules |  |
| "Name this day" | 390 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Naples Cathedral and the Chapel of S" | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "National Archaeological Museum" | 34 | screen: plan → guide; folds redrawn | general rules | 1 |
| "National Garden" | 26 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Natural History Museum of Crete" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Ne kadar? neh kah-DAHR How much?" | 1 | speaks: Ne kadar?; lookup: helper/voyage | general rules |  |
| "Next" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: 1866 Street market ›" | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Acrocorinth ›" | 3 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Acropolis and Parthenon ›" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Acropolis Museum ›" | 5 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Acropolis promenade (Dionysiou" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Agia Ekaterini (St Catherine's" | 14 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Agios Minas Cathedral ›" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Akrotiri prehistoric town ›" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Almudena Cathedral ›" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Areopagus (Mars Hill) ›" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Athens Cathedral and the Littl" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Byzantine and Christian Museum" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Casa Batlló ›" | 15 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Casa Milà (La Pedrera) ›" | 15 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Castel Sant'Angelo ›" | 11 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Chocolatería San Ginés ›" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Church of Saint Titus ›" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Classical Athens ›" | 3 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: El Born Centre de Cultura ›" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Gothic Quarter & Cathedral ›" | 12 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Gràcia squares ›" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Gran Vía ›" | 16 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Heraklion Archaeological Museu" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: La Rambla & La Boqueria market" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Lions Square and 25th August S" | 1 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Lycabettus Hill ›" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Lyceum ›" | 8 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Monastiraki and the flea marke" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Museu Picasso ›" | 14 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Museum of Prehistoric Thera ›" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: National Archaeological Museum" | 15 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: National Garden ›" | 8 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Palace of the Chancellery ›" | 11 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Panagia Kapnikarea ›" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Panathenaic Stadium ›" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Pantheon ›" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Philopappos Hill ›" | 8 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Piazza Navona ›" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Plaza de España ›" | 12 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Prado Museum ›" | 14 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Roman Agora and Tower of the W" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Sant Pau Recinte Modernista ›" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Santa Maria del Mar ›" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: St Peter's Basilica ›" | 11 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Temple of Debod ›" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Temple of Olympian Zeus and Ha" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Venetian harbor and Koules for" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Nights" | 148 | a field value changes | general rules |  |
| "No special needs" | 10 | already the current choice: nothing to change | general rules |  |
| "No special needs" | 3 | already the current choice: nothing to change | general rules |  |
| "No theme Footsteps of Paul Faith and" | 60 | a field value changes | general rules |  |
| "O Thanasis Kebab and souvlaki · next" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Off" | 27 | its mark changes | general rules |  |
| "Off" | 9 | already the current choice: nothing to change | general rules |  |
| "Off the ship at" | 44 | accepts being left empty | general rules |  |
| "Official site ↗" | 6 | (nothing) | general rules | 4 |
| "Offline" | 67 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Oia village" | 6 | screen: plan → guide; folds redrawn | general rules |  |
| "Old town lanes and Topanas" | 6 | screen: plan → guide; folds redrawn | general rules |  |
| "OM Namaste Indian · 0.2 mi from Temp" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "On" | 69 | a field value changes | general rules |  |
| "On" | 8 | already the current choice: nothing to change | general rules |  |
| "On" | 8 | its mark changes | general rules |  |
| "Online check-in done, with any healt" | 14 | shows: "…"; removes: "…" | general rules |  |
| "Open the day plan" | 171 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Open the day plan" | 14 | screen: guide → plan; folds redrawn | general rules |  |
| "Open the guide" | 21 | screen: journal → guide; opens menupanel cdpanel | general rules |  |
| "Open the journal" | 49 | screen: guide → journal; folds redrawn | general rules |  |
| "Or choose what to untick yourself" | 16 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Or take metro · about 1 h 25 min · l" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Or take metro · about 1 h 25 min · l" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Or take metro · about 1 h 5 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Or the shuttle bus · about 45 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Or tour bus · about 45 min" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Orfeó Català" | 2 | lookup: helper/route; lookup: helper/transit | general rules |  |
| "Palace of Knossos" | 13 | screen: plan → guide; folds redrawn | general rules |  |
| "Palace of the Chancellery" | 33 | screen: plan → guide; folds redrawn | general rules |  |
| "Palace of the Chancellery Frees litt" | 3 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| "Palau de la Música Catalana" | 31 | screen: plan → guide; folds redrawn | general rules |  |
| "Palau de la Música Catalana" | 2 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Palau de la Música Catalana and Hosp" | 2 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Panagia Kapnikarea" | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "Panagia Paraportiani church" | 5 | screen: plan → guide; folds redrawn | general rules |  |
| "Pantheon" | 34 | screen: plan → guide; folds redrawn | general rules |  |
| "Pantheon Must-see Frees little time" | 3 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| "Parc de la Ciutadella" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Park Güell" | 29 | screen: plan → guide; folds redrawn | general rules |  |
| "Park Güell" | 4 | opens a new page: https://en.wikipedia.org/wiki/Park_G%C#%BC | general rules |  |
| "Paseo del Prado" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Passport, valid well after the cruis" | 16 | shows: "…"; removes: "…" | general rules |  |
| "Pasta imperiale Pasta · 0.2 mi from " | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "People traveling" | 28 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Per favore pehr fah-VOH-reh Please" | 30 | speaks: Per favore; lookup: helper/voyage | general rules |  |
| "Perdó per-DOH Excuse me (Catalan)" | 31 | speaks: Perdó; lookup: helper/voyage | general rules |  |
| "Perdó per-DOH Excuse me (Catalan) ▶" | 2 | speaks: Perdó | general rules |  |
| "Peskesi Cretan farm cooking · next d" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Philopappos Hill" | 21 | screen: plan → guide; folds redrawn | general rules | 2 |
| "Piazza del Plebiscito and the Royal " | 8 | screen: plan → guide; folds redrawn | general rules | 3 |
| "Piazza Navona" | 36 | screen: plan → guide; folds redrawn | general rules |  |
| "Piazza Navona Frees little time" | 3 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| "Pick 1866 Street market" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Acrocorinth" | 3 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Acropolis and Parthenon" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Acropolis Museum" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Acropolis promenade (Dionysiou " | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Agia Ekaterini (St Catherine's " | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Agios Minas Cathedral" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Agios Nikolaos" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Akrotiri prehistoric town" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Alcalá de Henares" | 1 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Alcázar of Toledo" | 2 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Almudena Cathedral" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Altare della Patria" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Amphitheatre of Pompeii" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Ancient Agora" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Ancient Corinth" | 4 | opens cardSheet; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Pick Ancient Ephesus" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Anzio" | 1 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Apostolic Palace" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Aquarium Barcelona" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Ara Pacis" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Aragonese Castle" | 31 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Archaeological Museum of Mykono" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Archbasilica of St. John Latera" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Areopagus (Mars Hill)" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Army Museum" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Athens Cathedral and the Little" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Aurelian Walls" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Badia Vecchia Palace" | 30 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Balos lagoon" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Barceloneta beach" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica dell'Eremo" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica di Santa Maria Maggior" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica of Saint John" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica of Saint Paul Outside " | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica of Sant'Antonino" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica of St. Dominic" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica of St. Vincent de Paul" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Baths of Caracalla" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Bernabéu" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Botànic Garden of Barcelona" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Bunkers del Carmel" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Byzantine and Christian Museum" | 1 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Caelian Hill" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Calapaj-d'Alcontres Palace" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Camp Nou" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Canet de Mar" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Capitoline Hill" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Capitoline Museums" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Capri" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Casa Batlló" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Casa Milà (La Pedrera)" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Casa Vicens" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Caserta" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Castel dell'Ovo" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Castel Nuovo" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Castel Sant'Angelo" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Castelldefels" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Catacombs of Saint Gaudiosus" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Catacombs of San Gennaro" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Catania" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Certosa di San Martino" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Chersonissos" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Chiesa degli Ottimati" | 31 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Chocolatería San Ginés" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of Carmel" | 33 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of El Salvador" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Church of Saint Nicholas, Splan" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of Saint Titus" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of San Francesco" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of San Ildefonso, Toledo" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Church of the Gesù" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of the Most Holy Annunci" | 34 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Circus Maximus" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Classical Athens" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Columbus Monument" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Column of Marcus Aurelius" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Contemporary Art Gallery" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Corinth Canal" | 2 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Cuatro Torres Business Area" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Cuseni House" | 34 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Delos island" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Delphi Archaeological Museum" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Delphi Theater" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick El Born Centre de Cultura" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick El Greco Museum" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Falconieri Fountain" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Fira caldera path" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Flavian Amphitheater" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Fort of the Holy Saviour" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Fountain of Gennaro" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Fountain of Neptune" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Four Fountains" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Frascati" | 2 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Fundació Joan Miró" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Galleria Borghese" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Getafe" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Girona old town" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Gothic Quarter & Cathedral" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Gràcia squares" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Gran Teatre del Liceu" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Gran Vía" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Güell Pavilions" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Hash Marihuana & Hemp Museum" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Heraklion Archaeological Museum" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Herculaneum" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Historic Centre of Naples" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Hotel Tramontano" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick House of the Ancient Hunt" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick House of the Faun" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick House of the Tragic Poet" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick House of the Vettii" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick House of the Virgin Mary" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Isola Bella" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Kaisariani monastery" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Kali Limenes (Fair Havens)" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Kato Mili windmills" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick La Rambla & La Boqueria market" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Las Ventas" | 2 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Lido di Ostia" | 1 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Lions Square and 25th August St" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Little Venice" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Lleó Morera House" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Lluís Companys Olympic Stadium" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Local sight (Palazzo Corvaja)" | 33 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Local sight (Sacrario di Cristo" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Local sight (Sanctuary of Athen" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Lupanar" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Lyceum" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick MACBA Barcelona Museum of Conte" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Macellum of Pozzuoli" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Maricel Museum" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Maritime Museum of Barcelona" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Mausoleum of Augustus" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Messina Cathedral and the astro" | 35 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick MNAC & Magic Fountain" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Monastery of Pedralbes" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Monastery of San Juan de los Re" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Monastiraki and the flea market" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Montjuïc Castle" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Montserrat monastery" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Monumental Cemetery of Messina" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Mosque of Cristo de la Luz" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Mount Vesuvius" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Museo di Capodimonte" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Museu Picasso" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Museum of the Inlaid Wood" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Mykonos Town (Chora) lanes" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Naples Cathedral and the Chapel" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick National Archaeological Museum" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick National Gallery of Athens" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick National Garden" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick National Museum of Magna Græcia" | 33 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Naumachie" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Nea Kameni" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Numismatic Museum of Athens" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Oia village" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Old town lanes and Topanas" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Our Lady of the Letter" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palace of Culture" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palace of Knossos" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palace of the Chancellery" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palace of the Mount of Piety" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palau de la Música Catalana" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palau Güell" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palau Sant Jordi" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palazzo dei Duchi di Santo Stef" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palazzo Farnese" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Panagia Kapnikarea" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Panagia Paraportiani church" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Panathenaic Stadium" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Pantheon" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Parc de la Ciutadella" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Park Güell" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Paseo del Prado" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Phaistos palace" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Philopappos Hill" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza del Plebiscito and the R" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza del Popolo" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza IX Aprile" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza Navona" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza Tasso" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza Venezia" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza Vittoria" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Pigeon Island castle" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piraeus" | 3 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Plaka and Anafiotika" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Platonic Academy" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Plaza de Cibeles" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Plaza de España" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Plaza Mayor and Puerta del Sol" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Poble Espanyol" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Pompeii" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Ponte Milvio" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Pozzuoli (ancient Puteoli)" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Pozzuoli Cathedral" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Prado Museum" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Procida" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Quirinal Palace" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Reggio Calabria (ancient Rhegiu" | 31 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Reggio Calabria Cathedral" | 31 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Regional Museum of Messina" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Rethymno" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Retiro Park" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Rione Terra" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Rocca a Mare" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Roman Agora and Tower of the Wi" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Royal Basilica of Saint Francis" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Royal Chapel of St. Anthony of " | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Royal Citadel" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Royal Palace" | 3 | opens fitbox,fitSheet; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Pick Sagrada Família" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Saint Charles at the Four Fount" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Saint Peter of the Dominicans, " | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Salerno" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Samnite Palaestra" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick San Francesco di Paola Church" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick San Gregorio Armeno" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick San Luigi dei Francesi" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick San Pietro in Vincoli" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sansevero Chapel (Veiled Christ" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sant Pau del Camp" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sant Pau Recinte Modernista" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sant'Anna dei Lombardi Church" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sant'Anna di Palazzo Church" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sant'Eustochia" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Chiara Church" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Coloma de Cervelló" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Santa Maria Alemanna" | 31 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria del Carmine" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria del Mar" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria del Popolo" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria della Vittoria" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria di Montalto" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria sopra Minerva" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sedil Dominova" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Shrine of Sant'Antonio" | 31 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Shrine of the Virgin of the Ros" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sitges" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Small Port" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sorrento" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sorrento Cathedral" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Souda Bay War Cemetery" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Spaccanapoli and the historic c" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Spanish Steps" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Spata" | 1 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick St Peter's Basilica" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Stadio Olimpico" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Stadium of Delphi" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Synagogue of El Transito" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Synagogue of Santa María la Bla" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Syntagma Square and the changin" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Taormina" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Tàpies Museum" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Tarquinia" | 1 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Tarragona" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Teatro di San Carlo" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Temple of Apollo" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Temple of Apollo in Delphi" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Temple of Artemis" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Temple of Debod" | 3 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Temple of Olympian Zeus and Had" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Temple of Poseidon at Sounion" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Pick Terrassa" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Territorial Archaeological Muse" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick The Burial of the Count of Orga" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Thyssen-Bornemisza Museum" | 1 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Tibidabo" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Toledo" | 2 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Pick Toledo Cathedral" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Torre dell'Orologio/ Porta di M" | 31 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Torre Glòries" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Tossa de Mar" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Tower of Collserola" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Trajan's Forum" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Trevi Fountain" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Vatican Museums" | 19 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Pick Venetian harbor and lighthouse" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Via San Cesareo" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Villa Comunale" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Villa de Pasquale" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Villa Genoese Zerbi" | 31 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Villa of the Mysteries" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Villa Pollio" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Vittorio Emanuele III Gallery" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Zanca Palace" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pigeon Island castle" | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "Piraeus cruise terminals" | 18 | shows: "…" "…" "…" (+# lines) | general rules |  |
| "Plaça de Catalunya" | 3 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Plaka" | 7 | opens a new page: https://en.wikipedia.org/wiki/Plaka | general rules |  |
| "Plaka and Anafiotika" | 32 | screen: plan → guide; folds redrawn | general rules |  |
| "Platonic Academy" | 26 | screen: plan → guide; folds redrawn | general rules |  |
| "Plaza de Cibeles" | 3 | screen: plan → guide; folds redrawn | general rules |  |
| "Plaza de España" | 27 | screen: plan → guide; folds redrawn | general rules |  |
| "Plaza de Olavide" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Plaza Mayor and Puerta del Sol" | 29 | screen: plan → guide; folds redrawn | general rules |  |
| "Por favor por fah-VOR Please ▶" | 1 | lookup: helper/route; speaks: Por favor | general rules |  |
| "Port agent's phone" | 3 | fold opens; shows: "…" | general rules |  |
| "Port name, e.g. Kotor" | 98 | a field value changes | general rules | 2 |
| "Port shuttle bus · about 49 min" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Prado Museum" | 29 | screen: plan → guide; folds redrawn | general rules |  |
| "Privacy" | 66 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Psaras Seafood taverna · 0.1 mi from" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Pyrgos village" | 7 | screen: plan → guide; folds redrawn | general rules |  |
| "Quanto costa? KWAHN-toh KOH-stah How" | 27 | speaks: Quanto costa?; lookup: helper/voyage | general rules |  |
| "Quanto costa? KWAHN-toh KOH-stah How" | 1 | speaks: Quanto costa?; lookup: helper/voyage | general rules |  |
| "Rainy day: plan indoor sights" | 40 | its mark changes | general rules |  |
| "Rate Barmpounaki" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Rate Dionisos Zonar's" | 5 | fold opens; shows: "…" "…" | general rules |  |
| "Rate Eteroclite bistro" | 1 | fold opens; shows: "…" "…" | general rules |  |
| "Rate GH Attikos" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "Rate Grande Bretagne Roof Garden" | 1 | fold opens; shows: "…" "…" | general rules |  |
| "Rate Greek House Attikos" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Rate Karyatides" | 1 | fold opens; shows: "…" "…" | general rules |  |
| "Rate O glykyz" | 6 | fold opens; shows: "…" "…" | general rules | 1 |
| "Rate Scholarchion" | 6 | fold opens; shows: "…" "…" | general rules |  |
| "Rate Soltee" | 1 | fold opens; shows: "…" "…" | general rules |  |
| "Rate Strofi" | 1 | fold opens; shows: "…" "…" | general rules |  |
| "Rate Tavern Kalokerinos" | 1 | fold opens; shows: "…" "…" | general rules |  |
| "Regional Museum of Messina" | 11 | screen: plan → guide; folds redrawn | general rules |  |
| "Relaxed" | 10 | its mark changes | general rules |  |
| "Relaxed" | 3 | its mark changes | general rules |  |
| "Remove" | 46 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| "Remove port" | 62 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| "Retiro Park" | 12 | screen: plan → guide; folds redrawn | general rules |  |
| "Rocca a Mare" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "Roman Agora and Tower of the Winds" | 10 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Route and traffic in Google Maps" | 93 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Royal Chapel of St. Anthony of La Fl" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Royal Palace" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "Roz gatos 0.1 mi from Platonic Acade" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Sagrada Família" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "Saint Peter of the Dominicans, Herak" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "Sansevero Chapel (Veiled Christ)" | 5 | screen: plan → guide; folds redrawn | general rules |  |
| "Sant Pau Recinte Modernista" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "Sant'Eustochia" | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "Santa Maria Alemanna" | 9 | screen: plan → guide; folds redrawn | general rules |  |
| "Santa Maria del Mar" | 32 | screen: plan → guide; folds redrawn | general rules | 2 |
| "Save" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Search" | 159 | shows: "…"; cursor in INPUT#gtQ | general rules |  |
| "See it all" | 10 | its mark changes | general rules |  |
| "See it all" | 3 | its mark changes | general rules |  |
| "See photos" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 5 |
| "See the day plan" | 27 | screen: trip → plan; opens menupanel cdpanel | general rules |  |
| "See what fits" | 68 | screen: plan → sites; folds redrawn | general rules | 1 |
| "Share or rebuild the trip" | 36 | fold opens; shows: "…" "…" | general rules |  |
| "Share this trip" | 20 | shows: "…"; lookup: helper/x/group | general rules |  |
| "Share with my group" | 17 | screen: lobby → settings; folds redrawn | general rules | 1 |
| "Ship" | 31 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Ship arrives" | 62 | a field value changes | general rules |  |
| "Ship docks" | 65 | a field value changes | general rules |  |
| "Ship's time" | 10 | a field value changes | general rules |  |
| "Ship's tour vs Kairoute" | 23 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Ship's tour vs Kairoute · save about" | 1 | fold closes; removes: "…" "…" (+# lines) | general rules |  |
| "Shopping" | 10 | its mark changes; lookup: helper/route | general rules |  |
| "Shopping" | 3 | its mark changes | general rules |  |
| "Short walks only" | 11 | its mark changes; lookup: helper/route | general rules |  |
| "Short walks only" | 3 | its mark changes | general rules |  |
| "Show" | 18 | its mark changes | general rules |  |
| "Show where I am on the map" | 54 | (nothing) | general rules | 36 |
| "Sì / No see / noh Yes / No" | 28 | speaks: Sì / No; lookup: helper/voyage | general rules |  |
| "Si us plau see oos PLOW Please (Cata" | 31 | speaks: Si us plau; lookup: helper/voyage | general rules |  |
| "Si us plau see oos PLOW Please (Cata" | 1 | speaks: Si us plau | general rules |  |
| "Sightseeing from my hotel Arriving (" | 175 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Sinathina Breakfast · 0.1 mi from An" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Sinathina Breakfast · 0.3 mi from Ar" | 4 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Skip them" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Small notes for porter tips" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Sobrino de Botín Castilian roast · 0" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Souda Bay cruise port" | 12 | shows: "…" "…" "…"; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Spaccanapoli and the historic center" | 8 | screen: plan → guide; folds redrawn | general rules | 2 |
| "St Peter's Basilica" | 34 | screen: plan → guide; folds redrawn | general rules | 1 |
| "St Peter's Basilica Must-see Frees a" | 2 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Standard" | 18 | already the current choice: nothing to change | general rules |  |
| "Start" | 31 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Start time" | 61 | a field value changes | general rules |  |
| "Station name on your ticket" | 126 | a field value changes | general rules |  |
| "Staying on board this day (not going" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Stazione Marittima (Naples cruise te" | 15 | shows: "…" "…" "…" | general rules |  |
| "Steady" | 10 | already the current choice: nothing to change | general rules |  |
| "Steady" | 3 | already the current choice: nothing to change | general rules |  |
| "Stoa of Attalos" | 3 | opens a new page: https://en.wikipedia.org/wiki/Stoa_of_Atta | general rules |  |
| "Sun Jul 18 · Barcelona LEAVE BY to y" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Sun Jul 4 · Athens LEAVE BY all aboa" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Syntagma Square and the changing of " | 12 | screen: plan → guide; folds redrawn | general rules |  |
| "Ta Karamanlidika tou Fani Deli and m" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taken off this day 1" | 36 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Tàpies Museum" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Taxi or car · about 1 h 18 min" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 19 min" | 43 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 12 |
| "Taxi or car · about 1 h 19 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 19 min" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 2 min · leav" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 1 h 23 min" | 25 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 3 |
| "Taxi or car · about 1 h 35 min" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 45 min" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 1 h 52 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 52 min" | 4 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 54 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 55 min" | 11 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 12 min" | 30 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 12 min" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min" | 2 | already the current choice: nothing to change | general rules |  |
| "Taxi or car · about 12 min" | 2 | shows: "…"; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Taxi or car · about 12 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min · leave b" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 58 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 3 |
| "Taxi or car · about 13 min" | 40 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 13 min" | 38 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 13 min" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 2 | already the current choice: nothing to change | general rules |  |
| "Taxi or car · about 13 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 13 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 23 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 14 min" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 1 | closes menupanel cdpanel; folds redrawn | general rules |  |
| "Taxi or car · about 14 min" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 15 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 15 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 15 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 15 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 16 min" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 16 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 16 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 17 min" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 17 min" | 29 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 17 min" | 24 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 17 min" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 17 min" | 2 | lookup: helper/route; lookup: helper/transit | general rules |  |
| "Taxi or car · about 17 min" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 17 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 17 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 18 min" | 7 | lookup: overpass.private.coffee/api/interpreter; already the current choice: nothing to change | general rules |  |
| "Taxi or car · about 18 min" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 18 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 19 min" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 19 min" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 19 min" | 2 | lookup: helper/route; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Taxi or car · about 20 min" | 29 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 22 min" | 24 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 24 min" | 5 | lookup: helper/route; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Taxi or car · about 24 min" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 30 min" | 90 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 31 min" | 1 | lookup: overpass.kumi.systems/api/interpreter; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Taxi or car · about 34 min" | 7 | shows: "…"; removes: "…" | general rules |  |
| "Taxi or car · about 38 min" | 5 | lookup: overpass.private.coffee/api/interpreter; already the current choice: nothing to change | general rules |  |
| "Taxi or car · about 41 min" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 45 min · leave b" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 54 min" | 74 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 4 |
| "Taxi or car · about 55 min" | 28 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 57 min" | 4 | already the current choice: nothing to change | general rules |  |
| "Taxi, after a 3-min walk to the road" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi, after a 3-min walk to the road" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi, after a 6-min walk to the road" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi, then a 3-min walk · about 26 m" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi, then a 4-min walk · about 23 m" | 1 | lookup: helper/transit; already the current choice: nothing to change | general rules |  |
| "Teatro di San Carlo" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "Temple of Artemis" | 9 | screen: plan → guide; folds redrawn | general rules | 2 |
| "Temple of Debod" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "Temple of Hephaestus" | 2 | opens a new page: https://en.wikipedia.org/wiki/Temple_of_He | general rules |  |
| "Temple of Olympian Zeus and Hadrian'" | 23 | screen: plan → guide; folds redrawn | general rules |  |
| "Tender port (small boats take you as" | 29 | its mark changes; cursor in INPUT# | general rules |  |
| "Tender port (small boats take you as" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Terms of use" | 65 | screen: terms → settings | general rules |  |
| "Teşekkür ederim teh-shek-KEWR eh-deh" | 1 | speaks: Teşekkür ederim; lookup: helper/voyage | general rules |  |
| "The credit card for your onboard acc" | 14 | shows: "…"; removes: "…" | general rules |  |
| "The Little Garden Greek · 0.1 mi fro" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "The story" | 18 | fold closes; removes: "…" | general rules |  |
| "Ticket site ↗" | 40 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/-#.#,#.#;-# | general rules | 2 |
| "Time" | 32 | a field value changes | general rules |  |
| "Torre Glòries" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Train" | 148 | shows: "…" "…"; removes: "…" | general rules | 1 |
| "Train" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train · 1 h 25 min · leave by 5:09 p" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train · 1 h 29 min" | 29 | already the current choice: nothing to change | general rules |  |
| "Train · 1 h 29 min · leave by 5:05 p" | 4 | already the current choice: nothing to change | general rules | 2 |
| "Train · 1 h 32 min · leave by 5:02 p" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Train · 1 h 43 min · leave by 2:32 p" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train · 1 h 57 min · leave by 5:48 p" | 4 | lookup: helper/route; lookup: helper/transit | general rules | 2 |
| "Train · 1 h 7 min" | 3 | shows: "…"; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Train · 8 min · leave by 12:00 pm" | 14 | already the current choice: nothing to change | general rules |  |
| "Train A4: Kiato → Piraeus · 2 h 37 m" | 4 | fold closes; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "Train A4: Piraeus → Kiato · 2 h 31 m" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Train at" | 32 | a field value changes | general rules |  |
| "Train C1 + 1 change · 35 min · leave" | 26 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/-#.#,#.#;-# | general rules | 2 |
| "Train C10 · 48 min" | 23 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train C3 · 18 min" | 29 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train R1 + 1 change · 38 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train R4 + 2 changes · 2 h 15 min" | 44 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train R5 + 2 changes · 2 h 13 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train R5 + 2 changes · 2 h 13 min" | 23 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train R5 + 2 changes · 2 h 8 min" | 15 | already the current choice: nothing to change | general rules |  |
| "Tram · 29 min" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "Tram Line 28, Brasile / Imbarchi Car" | 7 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Tram Line 28, Canottieri / Boccetta " | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Tram Line 28, Municipio to Brasile /" | 8 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Tram T5 · 31 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Trevi Fountain" | 38 | screen: plan → guide; folds redrawn | general rules |  |
| "Trevi Fountain Must-see Frees little" | 2 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| "Trip" | 5 | screen: terms → trip; folds redrawn | general rules |  |
| "Trip" | 143 | screen: plan → trip; closes menupanel cdpanel | general rules |  |
| "Trip name" | 128 | a field value changes | general rules |  |
| "Trip preferences" | 67 | screen: terms → settings; folds redrawn | general rules |  |
| "Tue Mar 2 · Athens 🚢 LEAVE BY all a" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Una caña, por favor OO-nah KAN-yah A" | 1 | speaks: Una caña, por favor | general rules |  |
| "Una mesa para dos OO-nah MEH-sah PAH" | 31 | speaks: Una mesa para dos; lookup: helper/voyage | general rules |  |
| "Una mesa para dos OO-nah MEH-sah PAH" | 1 | speaks: Una mesa para dos | general rules |  |
| "Up to 30 minutes" | 10 | already the current choice: nothing to change | general rules |  |
| "Up to 30 minutes" | 3 | already the current choice: nothing to change | general rules |  |
| "Venetian harbor and Koules fortress" | 13 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Venetian harbor and lighthouse" | 4 | screen: plan → guide; folds redrawn | general rules |  |
| "Vienna International Airport" | 2 | shows: "…"; removes: "…" "…" | general rules |  |
| "Views & nature" | 9 | its mark changes | general rules |  |
| "Views & nature" | 3 | its mark changes | general rules |  |
| "Walk · 1 h" | 6 | shows: "…"; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Walk · 1 h 4 min" | 1 | shows: "…"; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Walk · 1 h 6 min" | 32 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Walk · 11 min" | 29 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Walk · 11 min" | 9 | lookup: overpass.private.coffee/api/interpreter; already the current choice: nothing to change | general rules |  |
| "Walk · 11 min" | 1 | already the current choice: nothing to change | general rules |  |
| "Walk · 12 min" | 26 | already the current choice: nothing to change | general rules |  |
| "Walk · 13 min" | 30 | already the current choice: nothing to change | general rules |  |
| "Walk · 13 min" | 1 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| "Walk · 13 min" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Walk · 13 min" | 2 | lookup: helper/route; lookup: helper/transit | general rules |  |
| "Walk · 13 min" | 1 | lookup: helper/route; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Walk · 15 min" | 18 | lookup: helper/route; lookup: overpass-api.de/api/interpreter | general rules | 1 |
| "Walk · 15 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Walk · 15 min" | 8 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/-#.#,#.#;-# | general rules |  |
| "Walk · 15 min" | 2 | lookup: tiles.openfreemap.org/styles/positron; lookup: helper/transit | general rules |  |
| "Walk · 15 min · leave by 10:15 am" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 16 min" | 34 | already the current choice: nothing to change | general rules |  |
| "Walk · 16 min" | 38 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 16 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 17 min" | 25 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Walk · 17 min" | 23 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/-#.#,#.#;-# | general rules |  |
| "Walk · 17 min" | 5 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/-#.#,#.#;-# | general rules |  |
| "Walk · 17 min · leave by 3:28 pm" | 1 | shows: "…"; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Walk · 18 min" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 18 min" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 18 min" | 20 | lookup: tiles.openfreemap.org/styles/positron; already the current choice: nothing to change | general rules |  |
| "Walk · 19 min" | 1 | lookup: helper/transit; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Walk · 20 min" | 28 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 20 min" | 3 | already the current choice: nothing to change | general rules |  |
| "Walk · 20 min" | 1 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Walk · 20 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 22 min" | 7 | already the current choice: nothing to change | general rules |  |
| "Walk · 25 min" | 6 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Walk · 25 min" | 2 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/-#.#,#.#;-# | general rules |  |
| "Walk · 29 min" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Walk · 30 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 30 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Walk · 31 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 31 min" | 3 | lookup: overpass.private.coffee/api/interpreter; already the current choice: nothing to change | general rules |  |
| "Walk · 31 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 31 min · leave by 7:14 pm" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 32 min" | 29 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 32 min" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Walk · 33 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 33 min" | 1 | lookup: overpass.private.coffee/api/interpreter; lookup: helper/route | general rules | 1 |
| "Walk · 33 min · leave by 3:12 pm" | 1 | shows: "…"; lookup: helper/route | general rules |  |
| "Walk · 34 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 35 min" | 54 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 35 min" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 35 min · leave by 4:55 pm" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 39 min" | 1 | shows: "…"; lookup: helper/route | general rules | 1 |
| "Walk · 40 min" | 31 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 40 min" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 41 min" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 41 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 42 min" | 29 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Walk · 44 min" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Walk · 45 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 47 min" | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 49 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 52 min" | 10 | shows: "…"; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Walk · 55 min" | 44 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 7 |
| "Walk · 55 min · leave by 11:35 am" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 59 min" | 28 | shows: "…"; lookup: overpass.private.coffee/api/interpreter | general rules | 1 |
| "Walking route in Google Maps" | 297 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 5 |
| "Warm" | 9 | already the current choice: nothing to change | general rules |  |
| "What did you think? Anything to reme" | 57 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules | 1 |
| "What to have on you · 0 of 9 ready" | 32 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "What to look for" | 49 | fold opens; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "What we checked for this day 1 thing" | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "What we checked for this day 3 thing" | 19 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "What we checked for this day All che" | 13 | fold opens; shows: "…" "…" "…" | general rules |  |
| "What's saved, day by day" | 7 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Wheelchair or scooter" | 10 | its mark changes; lookup: helper/route | general rules |  |
| "Wheelchair or scooter" | 3 | its mark changes | general rules |  |
| "When you leave Lisbon to go home" | 3 | cursor in INPUT#ts-#-homeAt; lookup: tiles.openfreemap.org/styles/positron | general rules | 3 |
| "Where do you want to go?" | 401 | shows: "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Wherever the plan says" | 7 | cursor in SELECT#cdWhere | general rules |  |
| "Wherever the plan says Park Güell" | 3 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Which airport? Choose yours Barcelon" | 4 | shows: "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Which ferry terminal? Choose yours M" | 5 | shows: "…"; removes: "…" "…" | general rules |  |
| "Which place? Choose yours Moll Adoss" | 6 | shows: "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Which port? Choose yours Moll Adossa" | 4 | folds redrawn; shows: "…" "…" "…" | general rules |  |
| "Which station? Choose yours Barcelon" | 6 | shows: "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Works of Antoni Gaudí - UNESCO World" | 3 | opens a new page: https://whc.unesco.org/en/list/#/?__cf_chl | general rules |  |
| "wovenleafapps@gmail.com" | 24 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Young kids or a stroller" | 10 | its mark changes | general rules |  |
| "Young kids or a stroller" | 3 | its mark changes | general rules |  |
| "Your data" | 67 | screen: terms → settings; shows: "…" "…" "…" | general rules |  |
| "Your days: 4 days" | 13 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Your guide's voice" | 8 | already the current choice: nothing to change | general rules |  |
| "Your journal" | 25 | fold opens; shows: "…" "…" "…" | general rules | 1 |
| "Your journal · ★" | 10 | fold closes; removes: "…" "…" (+# lines) | general rules | 7 |
| "Your journal · ★★" | 11 | fold closes; removes: "…" "…" (+# lines) | general rules | 8 |
| "Your journal · ★★★" | 8 | fold closes; removes: "…" "…" (+# lines) | general rules | 5 |
| "Your journal · ★★★★" | 9 | fold closes; removes: "…" "…" (+# lines) | general rules | 6 |
| "Your journal · ★★★★★" | 10 | fold closes; removes: "…" "…" (+# lines) | general rules | 7 |
| "Your trip ready for offline on this " | 14 | shows: "…"; removes: "…" | general rules |  |
| "Zoom in" | 60 | shows: "…"; removes: "…" | general rules | 37 |
| "Zoom out" | 59 | shows: "…"; removes: "…" | general rules | 33 |
| "Γειά σας YAH-sas Hello (polite) ▶" | 7 | speaks: Γειά σας | general rules |  |
| "Ευχαριστώ ef-khah-ree-STOH Thank you" | 9 | speaks: Ευχαριστώ | general rules |  |
| "Καλημέρα kah-lee-MEH-rah Good mornin" | 9 | speaks: Καλημέρα | general rules |  |
| "Ναι / Όχι neh / OH-hee Yes / No ▶" | 9 | speaks: Ναι / Όχι | general rules |  |
| "Παρακαλώ pah-rah-kah-LOH Please / Yo" | 9 | speaks: Παρακαλώ | general rules |  |
| "Πόσο κάνει; POH-soh KAH-nee How much" | 8 | speaks: Πόσο κάνει; | general rules |  |
| "Στην υγειά μας! steen ee-YAH mas Che" | 9 | speaks: Στην υγειά μας! | general rules |  |
| "Τον λογαριασμό, παρακαλώ ton loh-gha" | 8 | speaks: Τον λογαριασμό, παρακαλώ | general rules |  |
