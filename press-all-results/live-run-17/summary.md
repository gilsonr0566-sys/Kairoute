# Every button pressed (live app)

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/. 2027-01-02 04:59 UTC.

| | |
|---|---|
| Presses made (real touch, one at a time, app put back before each) | 36391 |
| Different controls pressed | 30778 |
| Screens walked (trip x size x screen) | 176 |
| Presses that broke a rule | 574 in 204 classes |
| Greyed-out controls seen (cannot be pressed) | 620 |
| Action names in the app | 184 |
| ... pressed at least once | 122 |
| ... NOT PRESSED | 62 |
| ... cannot be pressed in a test (reason given below) | 0 |

## Trips and sizes

| Trip | Size | Presses | With a failure | Minutes |
|---|---|---|---|---|
| The example trip on a port day, 10:40 am, ashore in Heraklion (countdown, live controls) | phone | 2776 | 39 | 265 |
| The example trip on a port day, 10:40 am, ashore in Heraklion (countdown, live controls) | tablet | 2766 | 30 | 300 |
| The example trip: 21 days, cruise port days, a train day, flights (before the trip) | phone | 5605 | 112 | 1003 |
| The example trip: 21 days, cruise port days, a train day, flights (before the trip) | tablet | 5668 | 72 | 1032 |
| First open, no trip yet (intro, new trip steps, example offer) | phone | 674 | 6 | 82 |
| First open, no trip yet (intro, new trip steps, example offer) | tablet | 686 | 4 | 75 |
| Group trip: the example trip shared as a group (owner) | phone | 7879 | 129 | 1194 |
| Group trip: the example trip shared as a group (owner) | tablet | 6986 | 87 | 1187 |
| Links the app offers | phone | 0 | 1 | 0 |
| Odd and empty input: no place, no date, sea day alone, very long and marked-up names, impossible times | phone | 1681 | 52 | 47 |
| Odd and empty input: no place, no date, sea day alone, very long and marked-up names, impossible times | tablet | 1670 | 42 | 48 |

## Failures, one line per class

| Rule | Control | What happened | Seen | Where |
|---|---|---|---|---|
| COVERED | "Famous" | a finger cannot reach it: div.meter "Visits 2 h 45 min · Lunch 20 min · Walki" lies over it | 4x, phone | example: Choose sights, arrival by flight day (Athens); Choose sights, land day (Athens); Choose sights, port day (Heraklion) (+1) |
| COVERED | "Local favorites" | a finger cannot reach it: div.meter "Visits 5 h · Lunch 1 h · Walking and rid" lies over it | 3x, phone | example: Choose sights, land day (Athens); Choose sights, port day (Heraklion); Choose sights, arrival by ship day (Barcelona) |
| COVERED | "kairoute" (lobby) | a finger cannot reach it: button.daychip "Jun 30 · Athens" lies over it | 1x, phone | example: Choose sights, land day (Athens) |
| COVERED | "All" | a finger cannot reach it: div.meter "Visits 4 h 40 min · Lunch 1 h · Walking " lies over it | 1x, phone | example: Choose sights, land day (Athens) |
| COVERED | "Must-sees" | a finger cannot reach it: div.meter.near "Visits 5 h 20 min · Lunch 35 min · Walki" lies over it | 1x, phone | example: Choose sights, port day (Heraklion) |
| DEAD | "Zoom in" | nothing a traveler can see, hear or get happened | 37x, tablet+phone | during, example, first, group, odd: Day plan, port (today) day (Heraklion); Guide, land day (Athens); Trip (+13) after Jul 1 · Athens |
| DEAD | "Show where I am on the map" | nothing a traveler can see, hear or get happened | 36x, phone+tablet | during, example, first, group, odd: Day plan, port (today) day (Heraklion); Trip; Day plan, arrival by flight day (Athens) (+14) after Jun 30 · Athens |
| DEAD | "Zoom out" | nothing a traveler can see, hear or get happened | 34x, phone+tablet | during, example, first, group, odd: Day plan, port (today) day (Heraklion); Trip; Day plan, arrival by flight day (Athens) (+12) after Jun 30 · Athens |
| DEAD | "Build the guide" (gen) | nothing a traveler can see, hear or get happened | 16x, phone+tablet | odd: Guide, land day (no place); Trip; Tour, land day (no place) (+5) |
| DEAD | "Build the guides for A very long name th" (genall) | nothing a traveler can see, hear or get happened | 10x, phone+tablet | odd: Guide, sea day (At sea); Trip; Tour, sea day (At sea) (+2) after Lock this day > Download for offline > Build the guides for  |
| DEAD | "See photos" | nothing a traveler can see, hear or get happened | 9x, phone+tablet | during, example, group: Guide, port (today) day (Heraklion); Guide, arrival by ship day (Barcelona); Guide, arrival by train day (Madrid) (+3) after Hours, tickets and photo tips |
| DEAD | "Move Lunch: drag, or use the up and down" | nothing a traveler can see, hear or get happened | 9x, phone+tablet | example, group: Day plan, land day (Athens); Day plan, arrival by ship day (Barcelona); Day plan, arrival by flight day (Athens) (+1) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Official site ↗" | nothing a traveler can see, hear or get happened | 7x, phone+tablet | during, example, group: Guide, port (today) day (Heraklion); Guide, departure day (Barcelona); Guide, port day (Heraklion) (+1) after Hours, tickets and photo tips |
| DEAD | "Book tickets ↗" | nothing a traveler can see, hear or get happened | 6x, tablet | during, example: Home; Trip; Day plan, port (today) day (Heraklion) (+2) after Continue trip > Jul 15 · Barcelona |
| DEAD | "Ticket site ↗" | nothing a traveler can see, hear or get happened | 5x, phone+tablet | during, example, group: Day plan, port (today) day (Heraklion); Day plan, arrival by flight day (Athens); Day plan, departure day (Barcelona) (+1) after Jul 18 · Barcelona > Mark booked |
| DEAD | "How you get to Lisbon" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, first, odd: Home; First open after Plan a new trip > Personalize first |
| DEAD | "Move Ancient Agora: drag, or use the up " | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, arrival by flight day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Book tickets ↗" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Guide, departure day (Barcelona) after Hours, tickets and photo tips |
| DEAD | "Move Plaka and Anafiotika: drag, or use " | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Athens Cathedral and the Little Met" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Acropolis and Parthenon: drag, or u" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Agia Ekaterini (St Catherine's Chur" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Areopagus (Mars Hill): drag, or use" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Acropolis promenade (Dionysiou Areo" | nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, land day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Fill them in" | nothing a traveler can see, hear or get happened | 3x, phone+tablet | during, odd: Home after Plan a new trip > Personalize first |
| DEAD | "How you leave Lisbon to go home" | nothing a traveler can see, hear or get happened | 3x, tablet+phone | during, first, odd: Home; First open after Plan a new trip > Personalize first |
| DEAD | "Move Temple of Olympian Zeus and Hadrian" | nothing a traveler can see, hear or get happened | 3x, tablet+phone | example, group: Day plan, arrival by flight day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Monastiraki and the flea market: dr" | nothing a traveler can see, hear or get happened | 3x, tablet+phone | example, group: Day plan, arrival by flight day (Athens) after More > ⠿ Change the order (drag the stops) |
| DEAD | "‹" (prevday) | nothing a traveler can see, hear or get happened | 3x, tablet | odd: Guide, land day (no place); Day plan, land day (no place); Choose sights, land day (no place) |
| DEAD | "2 Classical Athens" | nothing a traveler can see, hear or get happened | 2x, phone+tablet | example, group: Guide, arrival by flight day (Athens) after Jul 2 · Athens |
| DEAD | "Your journal · ★★★★" | nothing a traveler can see, hear or get happened | 2x, tablet | example, group: Guide, land day (Athens) after Your journal > ★ |
| DEAD | "▶ Play" | nothing a traveler can see, hear or get happened | 2x, tablet | example, group: Guide, arrival by flight day (Athens); Guide, port day (Heraklion) after Your journal |
| DEAD | "3 Philopappos Hill" | nothing a traveler can see, hear or get happened | 2x, phone | group: Guide, arrival by flight day (Athens); Guide, arrival by train day (Madrid) after Jul 2 · Athens |
| DEAD | "6 St Peter's Basilica" | nothing a traveler can see, hear or get happened | 2x, phone | group: Guide, port day (Heraklion); Guide, land day (Athens) after Jul 13 · Rome |
| DEAD | "Athenian Agora / American School of Clas" | nothing a traveler can see, hear or get happened | 2x, phone | group: Guide, sea day (At sea); Guide, arrival by train day (Madrid) after Jun 30 · Athens > How we know |
| DEAD | "Your journal · ★★★★★" | nothing a traveler can see, hear or get happened | 1x, phone | example: Guide, port day (Heraklion) after Your journal > ★ |
| DEAD | "Your journal · ★★" | nothing a traveler can see, hear or get happened | 1x, phone | example: Guide, arrival by train day (Madrid) after Your journal > ★ |
| DEAD | "Taxi or car · about 13 min" | nothing a traveler can see, hear or get happened | 1x, phone | example: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 20  |
| DEAD | "Add Santa Maria Alemanna" (fitadd) | nothing a traveler can see, hear or get happened | 1x, phone | example: Guide, sea day (At sea) after Choose sights > Just this day > Needs 40 min |
| DEAD | "Monegros Desert Festival" | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after More about today |
| DEAD | "Move Palau de la Música Catalana: drag, " | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Gothic Quarter & Cathedral: drag, o" | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Museu Picasso: drag, or use the up " | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move El Born Centre de Cultura: drag, or" | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Santa Maria del Mar: drag, or use t" | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move La Rambla & La Boqueria market: dra" | nothing a traveler can see, hear or get happened | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Your journal · ★★★" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Guide, land day (Athens) after Your journal > ★ |
| DEAD | "How we know" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Tour, land day (Athens) after Let's go > I'm here |
| DEAD | "Mirch Indian · 0.1 mi from Monastiraki a" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Day plan, arrival by flight day (Athens) after Change lunch > 12:30 pm > Taxi or car · about 13 min |
| DEAD | "Diporto Old Athens taverna · 0.3 mi from" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Day plan, arrival by flight day (Athens) after Change lunch > 12:30 pm > Taxi or car · about 13 min |
| DEAD | "Athens" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Guide, arrival by flight day (Athens) after How we know |
| DEAD | "Compare" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Guide, sea day (At sea) after Open the day plan > More about today > Ship's tour vs Kairou |
| DEAD | "Piazza del Plebiscito and the Royal Pala" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Day plan, land day (Athens) after Jul 10 · At sea > Jul 12 Naples > Open the day plan |
| DEAD | "Move Lions Square and 25th August Street" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Day plan, port day (Heraklion) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Church of Saint Titus: drag, or use" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Day plan, port day (Heraklion) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Venetian harbor and Koules fortress" | nothing a traveler can see, hear or get happened | 1x, tablet | example: Day plan, port day (Heraklion) after More > ⠿ Change the order (drag the stops) |
| DEAD | "O Thanasis Kebab and souvlaki · next doo" | nothing a traveler can see, hear or get happened | 1x, phone | group: Day plan, arrival by flight day (Athens) after Change lunch > 12:30 pm |
| DEAD | "LEAVE BY to your train by timetable 11:1" | nothing a traveler can see, hear or get happened | 1x, phone | group: Guide, arrival by flight day (Athens) after Jul 18 · Barcelona > ▶ Play |
| DEAD | "The story" | nothing a traveler can see, hear or get happened | 1x, phone | group: Guide, port day (Heraklion) after Jul 3 · Athens |
| DEAD | "3 Lycabettus Hill" | nothing a traveler can see, hear or get happened | 1x, phone | group: Guide, port day (Heraklion) after Jul 4 · Athens |
| DEAD | "Taxi or car · about 14 min" | nothing a traveler can see, hear or get happened | 1x, phone | group: Day plan, departure day (Barcelona) after Jul 2 · Athens |
| DEAD | "Estimated cost: ≈ $2,063 (€1,951) (still" | nothing a traveler can see, hear or get happened | 1x, phone | group: Day plan, departure day (Barcelona) after Journal |
| DEAD | "6 Trevi Fountain" | nothing a traveler can see, hear or get happened | 1x, phone | group: Guide, sea day (At sea) after Jul 13 · Rome |
| DEAD | "Move Gran Vía: drag, or use the up and d" | nothing a traveler can see, hear or get happened | 1x, phone | group: Day plan, arrival by train day (Madrid) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Plaza Mayor and Puerta del Sol: dra" | nothing a traveler can see, hear or get happened | 1x, phone | group: Day plan, arrival by train day (Madrid) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Move Chocolatería San Ginés: drag, or us" | nothing a traveler can see, hear or get happened | 1x, phone | group: Day plan, arrival by train day (Madrid) after More > ⠿ Change the order (drag the stops) |
| DEAD | "Taxi or car · about 13 min" | nothing a traveler can see, hear or get happened | 1x, tablet | group: Day plan, arrival by flight day (Athens) after Jul 19 · Madrid > Train C10 · 48 min |
| DEAD | "Taxi or car · about 14 min" | nothing a traveler can see, hear or get happened | 1x, tablet | group: Day plan, land day (Athens) after Jul 19 · Madrid > Train C10 · 48 min |
| JUMP | "Fill them in" | the app scrolled the screen by itself, 662 px up under the finger at once (scrollIntoView in H.; focus in H.) | 10x, phone+tablet | during, example, first, group, odd: Home; Tour, port (today) day (Heraklion); First open (+1) after Plan a new trip > Personalize first |
| JUMP | "Your journal · ★★" | the app scrolled the screen by itself, 177 px down under the finger at once | 10x, phone+tablet | example, group: Guide, land day (Athens); Guide, port day (Heraklion); Guide, arrival by ship day (Barcelona) (+3) after Your journal > ★ |
| JUMP | "Your journal · ★★★★" | the app scrolled the screen by itself, 177 px down under the finger at once | 10x, phone+tablet | example, group: Guide, land day (Athens); Guide, port day (Heraklion); Guide, arrival by ship day (Barcelona) (+2) after Your journal > ★ |
| JUMP | "Your journal · ★★★" | the app scrolled the screen by itself, 177 px down under the finger at once | 10x, phone+tablet | example, group: Guide, land day (Athens); Guide, arrival by ship day (Barcelona); Guide, arrival by train day (Madrid) (+2) after Your journal > ★ |
| JUMP | "Try again" (gen) | the app scrolled the screen by itself, 215 px down under the finger at once (scrollBy in window. < run < render; scrollTo in window. < toTop < guideNoAI) | 10x, phone+tablet | odd: Guide, land day (no place); Guide, port day (A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on); Day plan, land day (no place) (+3) after Mar 4 · A very long name that goes on and on A very long nam |
| JUMP | "How you get to Lisbon" | the app scrolled the screen by itself, 694 px up under the finger at once (scrollIntoView in H.; focus in H.) | 9x, phone+tablet | during, example, first, group, odd: Home; Tour, port (today) day (Heraklion); First open (+1) after Plan a new trip > Personalize first |
| JUMP | "Your journal · ★★★★★" | the app scrolled the screen by itself, 177 px down under the finger at once | 9x, phone+tablet | example, group: Guide, land day (Athens); Guide, port day (Heraklion); Guide, arrival by ship day (Barcelona) (+2) after Your journal > ★ |
| JUMP | "Your journal · ★" | the app scrolled the screen by itself, 177 px down under the finger at once | 8x, phone+tablet | example, group: Guide, land day (Athens); Guide, arrival by ship day (Barcelona); Guide, arrival by train day (Madrid) (+1) after Your journal > ★ |
| JUMP | "How you leave Lisbon to go home" | the app scrolled the screen by itself, 950 px up under the finger at once (scrollIntoView in H.; focus in H.) | 7x, phone+tablet | during, first, group, odd: Tour, port (today) day (Heraklion); Home; First open (+1) after kairoute > Plan a new trip > Personalize first |
| JUMP | 1 controls, e.g. "Remove the day" (dmremoveyes) | things on the screen moved 216 px down under the finger at once: "Still needed for your plan: 1 Each day is planned " (157 px) came in above it | 6x, tablet | during, example, group: Trip; Guide, port (today) day (Heraklion); Day plan, port day (Heraklion) (+1) after ✕ Remove this day |
| JUMP | 1 controls, e.g. "Taxi or car · about 1 h 20 min" | things on the screen moved 83 px up under the finger at once: "Getting around, costs and local words Getting arou" (79 px) went away above it | 6x, tablet | example, group: Day plan, arrival by flight day (Athens); Day plan, land day (Athens); Day plan, port day (Heraklion) (+2) after Jul 17 · Barcelona > Train R4 + 2 changes · 2 h 15 min |
| JUMP | "Memory video" (memmake) | the app scrolled the screen by itself, 128 px up under the finger at once (scrollBy in window. < run < render; scrollBy in window. < run < https) | 5x, phone | during, group: Home; Tour, port (today) day (Heraklion); Guide, port (today) day (Heraklion) (+2) after Continue trip > Journal |
| JUMP | 1 controls, e.g. "★" | things on the screen moved 316 px down under the finger at once: "Welcome to the Agora, the heart of ancient Athens." (303 px) came in above it | 5x, phone | group: Guide, arrival by flight day (Athens) after Your journal |
| JUMP | "Bus · 1 h 55 min" | things on the screen moved 1089 px up under the finger at once | 4x, phone | during, example, group: Day plan, port (today) day (Heraklion); Day plan, land day (Athens); Day plan, arrival by flight day (Athens) (+1) after Jul 17 · Barcelona > Train R5 + 2 changes · 2 h 13 min |
| JUMP | 1 controls, e.g. "Taxi or car · about 1 h 20 min" | things on the screen moved 230 px up under the finger at once: "Use Ctrl + scroll to zoom the mapUse two fingers t" (260 px) went away above it | 4x, phone | during, example, group: Day plan, port (today) day (Heraklion); Day plan, land day (Athens); Day plan, arrival by flight day (Athens) (+1) after Jul 17 · Barcelona > Train R5 + 2 changes · 2 h 13 min |
| JUMP | 1 controls, e.g. "Mar 3 ↘ At sea Arriving · Flight arrives" | things on the screen moved 70 px up under the finger at once: "When your flight lands in At sea (Wed Mar 3)" (60 px) went away above it | 4x, phone | odd: Guide, sea day (At sea); Tour, sea day (At sea); Day plan, sea day (At sea) (+1) after Lock this day > Download for offline > Sightseeing from my h |
| JUMP | 1 controls, e.g. "Mar 3 ⚓ At sea Boarding · All aboard (ti" | things on the screen moved 70 px up under the finger at once: "All-aboard time on boarding day in At sea (Wed Mar" (60 px) went away above it | 4x, phone | odd: Guide, sea day (At sea); Tour, sea day (At sea); Day plan, sea day (At sea) (+1) after Lock this day > Download for offline > Sightseeing from my h |
| JUMP | 1 controls, e.g. "Mar 3 ⚓ At sea In port · Ashore (time no" | things on the screen moved 70 px up under the finger at once: "The ship's arrival and all-aboard times in At sea " (60 px) went away above it | 4x, phone | odd: Guide, sea day (At sea); Tour, sea day (At sea); Day plan, sea day (At sea) (+1) after Lock this day > Download for offline > Sightseeing from my h |
| JUMP | "✎ Rename" (daytitle) | things on the screen moved 191 px down under the finger at once | 3x, phone | odd: Guide, port day (A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on); Tour, port day (A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on); Day plan, port day (A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on A very long name that goes on and on) |
| JUMP | 3 controls, e.g. "Light 2½ h" (daylen) | things on the screen moved 55 px down under the finger at once: "Choose sights🧭 Get there More Plan this day ✨ Sug" (55 px) came in above it | 3x, tablet | odd: Day plan, land day (no place) after Mar 2 · Lisbon > Build the Lisbon guide > 9:00 am–9:00 am 0  |
| JUMP | "Make my storybook" | the app scrolled the screen by itself, 73 px up under the finger at once (scrollBy in window. < run < render; scrollBy in window. < run < https; scrollTo in win | 2x, phone | during: Home; Tour, port (today) day (Heraklion) after Continue trip > Journal |
| JUMP | "Walk · 55 min" | the app scrolled the screen by itself, 373 px up under the finger at once (scrollTop in https < render < redrawStill; scrollTop in run < render < redrawStill) | 2x, tablet | during: Home; Day plan, port (today) day (Heraklion) after Continue trip > Jul 3 · Athens |
| JUMP | 1 controls, e.g. "Taxi or car · about 1 h 20 min" | things on the screen moved 62 px up under the finger at once: "Metro L1, Catalunya to Espanya, then Train R5, Bar" (77 px) went away above it | 2x, tablet | during, group: Day plan, port (today) day (Heraklion); Day plan, land day (Athens) after Jul 17 · Barcelona > Metro L1, Catalunya to Espanya, then Tr |
| JUMP | "Remove this day" (delday) | things on the screen moved 915 px down under the finger at once | 2x, tablet | during, odd: Guide, port (today) day (Heraklion); Trip after Trip > Jul 10 〰 At sea At sea · No stops |
| JUMP | "Taxi or car · about 13 min" | things on the screen moved 2280 px up under the finger at once | 2x, phone+tablet | example, group: Trip; Day plan, departure day (Barcelona) after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 2 · |
| JUMP | 1 controls, e.g. "Taxi or car · about 21 min" | things on the screen moved 63 px up under the finger at once: "Walk 8 min to Brasile / Imbarchi Caronte. Tram Lin" (63 px) went away above it | 2x, tablet | example, group: Trip; Day plan, arrival by flight day (Athens) after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 11  |
| JUMP | "Find official tickets ↗" | the app scrolled the screen by itself, 137 px down under the finger once the screen settled (scrollTop in https < render; scrollTop in run < render < https; scr | 2x, tablet | group: Day plan, arrival by flight day (Athens); Guide, land day (Athens) after Jul 12 · Naples |
| JUMP | 2 controls, e.g. "Mar 2 ⌂ Lisbon Land day · 9:00 am–9:00 a" | things on the screen moved 118 px up under the finger at once: "Mar 1 ⌂ New dayLand day · 9:00 am–6:30 pmGuide not" (80 px) went away above it | 2x, phone | odd: Trip |
| JUMP | 1 controls, e.g. "Taxi or car · about 16 min" | things on the screen moved 192 px up under the finger at once: "Walk 10 min to Omonoia, runs about every 6 min (fr" (190 px) went away above it | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 3 · Athens |
| JUMP | 1 controls, e.g. "Jul 5 ↘ Heraklion Arriving · Flight arri" | things on the screen moved 116 px up under the finger at once: "When your flight lands in Heraklion (Mon Jul 5)You" (152 px) went away above it | 1x, phone | during: Day plan, port (today) day (Heraklion) after Trip > Sightseeing from my hotel Arriving (flight, train or  |
| JUMP | "Your hotel in Heraklion" (needgo) | things on the screen moved 60 px down under the finger at once | 1x, phone | during: Guide, port (today) day (Heraklion) after Trip > + Add a day |
| JUMP | 1 controls, e.g. "Taxi or car · about 1 h 2 min · leave by" | things on the screen moved 361 px down under the finger at once: "S1E 2 mi N" (375 px) came in above it | 1x, tablet | during: Trip after + Add a port day > Build the guide > Jul 20 · Madrid |
| JUMP | "When you leave Lisbon to go home" | the app scrolled the screen by itself, 1079 px up under the finger at once (scrollIntoView in H.; focus in H.) | 1x, phone | example: Home after Plan a new trip > Flight > Name or code from your booking =  |
| JUMP | "Walk · 31 min" | things on the screen moved 1126 px down under the finger once the screen settled | 1x, phone | example: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 12  |
| JUMP | "Taxi or car · about 13 min" | things on the screen moved 142 px up under the finger at once | 1x, phone | example: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 20  |
| JUMP | "Departure times in Google Maps" | things on the screen moved 66 px up under the finger at once | 1x, phone | example: Day plan, arrival by flight day (Athens) |
| JUMP | "National Archaeological Museum" | things on the screen moved 568 px down under the finger at once | 1x, phone | example: Day plan, arrival by flight day (Athens) after Jul 12 · Naples |
| JUMP | "Bus B24 · 32 min" | things on the screen moved 115 px up under the finger once the screen settled | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after More > ✨ Suggest my tour |
| JUMP | "Take that ride and leave out Palau de la" (rideforce) | the app scrolled the screen by itself, 78 px down under the finger at once (scrollBy in window. < run < render; scrollBy in window. < run < https) | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after 8:00 am–6:30 pm 10 h 30 min ✎ > Light 2½ h > Taxi or car · a |
| JUMP | 1 controls, e.g. "Taxi or car · about 18 min" | things on the screen moved 64 px up under the finger at once: "Tram Line 28, Municipio to Brasile / Imbarchi Caro" (77 px) went away above it | 1x, tablet | example: Guide, land day (Athens) after Jul 10 · At sea > Open the day plan > More about today |
| JUMP | "How we know" | things on the screen moved 362 px down under the finger at once | 1x, tablet | example: Tour, land day (Athens) after Let's go > I'm here |
| JUMP | 1 controls, e.g. "Taxi or car · about 13 min" | things on the screen moved 64 px up under the finger at once: "10sights 3.7 miwalking Choose sights🧭 Get there M" (57 px) went away above it | 1x, tablet | example: Guide, sea day (At sea) after Open the day plan > More > ✨ Suggest my tour |
| JUMP | "Piazza del Plebiscito and the Royal Pala" | the app scrolled the screen by itself, 110 px up under the finger at once | 1x, tablet | example: Day plan, land day (Athens) after Jul 10 · At sea > Jul 12 Naples > Open the day plan |
| JUMP | "Remove the day" (dmremoveyes) | things on the screen moved 330 px down under the finger at once | 1x, tablet | first: First open after Skip > Edit itinerary > ✕ Remove this day |
| JUMP | 1 controls, e.g. "Taxi or car · about 13 min" | things on the screen moved 451 px up under the finger at once: "Getting around todayTaxi or car: 2 legs · Walk: 4 " (456 px) went away above it | 1x, phone | group: Day plan, arrival by flight day (Athens) after Jul 2 · Athens > Taxi or car · about 13 min |
| JUMP | "Local words · Italian" | things on the screen moved 525 px down under the finger at once | 1x, phone | group: Day plan, port day (Heraklion) after Jul 10 · At sea |
| JUMP | "Jul 5 ↗ Heraklion Leaving · Flight leave" | things on the screen moved 116 px up under the finger at once | 1x, phone | group: Guide, port day (Heraklion) after Trip > Sightseeing from my hotel Arriving (flight, train or  |
| JUMP | 1 controls, e.g. "Taxi or car · about 23 min" | things on the screen moved 269 px up under the finger at once: "Walk 2 min to Catalunya, runs about every 5 min (f" (253 px) went away above it | 1x, phone | group: Guide, departure day (Barcelona) after kairoute > Continue trip |
| JUMP | 1 controls, e.g. "Walk · 25 min" | things on the screen moved 338 px up under the finger once the screen settled: "S1234L5 0.25 mi N Use Ctrl + scroll to zoom the ma" (355 px) went away above it | 1x, phone | group: Day plan, sea day (At sea) after Jul 19 · Madrid > Train C10 · 48 min |
| JUMP | 1 controls, e.g. "Metro L2, Sol to Ópera · about 15 min" | things on the screen moved 181 px down under the finger once the screen settled: "9:00 am–6:00 pm9 h ✎ 5sights 2.3 miwalking Choose " (187 px) came in above it | 1x, phone | group: Day plan, arrival by train day (Madrid) after Jul 19 · Madrid |
| JUMP | "Bus AA960D + 1 change · 2 h 32 min" | the app scrolled the screen by itself, 2066 px up under the finger once the screen settled (scrollBy in window. < run < render; scrollBy in window. < run < http | 1x, phone | group: Day plan, embark day (Athens) after Jul 13 · Rome |
| JUMP | 1 controls, e.g. "Jul 4 ↘ Athens Arriving · Flight arrives" | things on the screen moved 70 px up under the finger at once: "When your flight lands in Athens (Sun Jul 4)" (60 px) went away above it | 1x, phone | group: Day plan, embark day (Athens) after Trip > Sightseeing from my hotel Arriving (flight, train or  |
| JUMP | 1 controls, e.g. "Bus AA960D + 1 change · 2 h 32 min" | things on the screen moved 84 px up under the finger once the screen settled: "What we checked for this day 2 things to double-ch" (83 px) went away above it | 1x, tablet | group: Day plan, arrival by flight day (Athens) after Jul 13 · Rome |
| JUMP | "Mark booked" (tixdone) | the app scrolled the screen by itself, 89 px down under the finger once the screen settled (scrollTop in https < render; scrollTop in run < render < https; scro | 1x, tablet | group: Day plan, arrival by flight day (Athens) after Jul 12 · Naples |
| JUMP | 1 controls, e.g. "Taxi or car · about 17 min" | things on the screen moved 83 px up under the finger at once: "Arrive12:58 pmLeave1:58 pm3 Classical Athens1 h · " (110 px) went away above it | 1x, tablet | group: Day plan, land day (Athens) after Jul 2 · Athens > Mark booked > Undo |
| JUMP | "Walking route in Google Maps" | things on the screen moved 201 px down under the finger at once | 1x, tablet | group: Guide, sea day (At sea) after Jul 12 Naples > Open the day plan |
| JUMP | 1 controls, e.g. "Jul 5 ⚓ New day In port · Ashore 8:00 am" | things on the screen moved 50 px up under the finger at once: "✓ Plan✓ Rides✓ Guide text✓ Time zone✗ Map✗ Stories" (45 px) went away above it | 1x, tablet | group: Day plan, embark day (Athens) after Trip > + Add a port day |
| JUMP | 1 controls, e.g. "Mar 2 ⌂ Lisbon Land day · 9:00 am–9:00 a" | things on the screen moved 60 px up under the finger at once: "New dayLand day · 9:00 am–6:00 pmGuide not built y" (68 px) went away above it | 1x, phone | odd: Trip after + Add a day |
| JUMP | 1 controls, e.g. "Mar 1 ⚓ New day In port · Ashore (time n" | things on the screen moved 70 px up under the finger at once: "The ship's arrival and all-aboard times in this da" (60 px) went away above it | 1x, phone | odd: Trip after Sightseeing from my hotel Arriving (flight, train or ship) L |
| JUMP | 1 controls, e.g. "Mar 6 ⚓ Nowhereville-That-Does-Not-Exist" | things on the screen moved 94 px up under the finger at once: "The ship's arrival and all-aboard times in Nowhere" (84 px) went away above it | 1x, phone | odd: Trip after Your hotel in Nowhereville-That-Does-Not-Exist > Choose the  |
| JUMP | 1 controls, e.g. "Mar 6 ⚓ Nowhereville-That-Does-Not-Exist" | things on the screen moved 94 px up under the finger at once: "All-aboard time on boarding day in Nowhereville-Th" (84 px) went away above it | 1x, phone | odd: Trip after Your hotel in Nowhereville-That-Does-Not-Exist > Choose the  |
| JUMP | 1 controls, e.g. "About today's plan5 notes" | things on the screen moved 68 px down under the finger at once: "1.2 miwalking" (55 px) came in above it | 1x, tablet | odd: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus |
| JUMP | 1 controls, e.g. "Start" | things on the screen moved 55 px down under the finger at once: "10:30 am–11:30 am1 h ✎" (58 px) came in above it | 1x, tablet | odd: Day plan, land day (no place) after Mar 2 · Lisbon > Build the Lisbon guide > 9:00 am–9:00 am 0  |
| JUMP | 1 controls, e.g. "End" | things on the screen moved 55 px down under the finger at once: "9:00 am–10:30 am1 h 30 min ✎" (58 px) came in above it | 1x, tablet | odd: Day plan, land day (no place) after Mar 2 · Lisbon > Build the Lisbon guide > 9:00 am–9:00 am 0  |
| LINK | "Church of Panagia Kapnikarea" | the page it opens does not exist (404): https://en.wikipedia.org/wiki/Church_of_the_Panagia_Kapnikarea | 1x, phone | example: Guide, arrival by flight day (Athens) after How we know |
| STUCK | "Make my storybook" | still waiting 15 s later: Day 1 of 22: Athens | 15x, phone+tablet | during, first, group: Day plan, port (today) day (Heraklion); Guide, port (today) day (Heraklion); Home (+7) after Journal |
| STUCK | "e.g. Rome, Nashville, Juneau" | still waiting 15 s later: Finding Lisbon in travel guides and maps… | 2x, tablet | during: Home; Guide, port (today) day (Heraklion) after Continue trip > Trip |
| UNSTEADY | "Build the A very long name that goes on " (gen) | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 209 px down under the finger at once | 17x, phone+tablet | odd: Guide, land day (no place); Day plan, land day (no place); Choose sights, land day (no place) (+1) after Mar 4 · A very long name that goes on and on A very long nam |
| UNSTEADY | "Walking route in Google Maps" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 99 px down under the finger at once | 6x, phone | example, group: Day plan, arrival by flight day (Athens); Day plan, port day (Heraklion); Day plan, departure day (Barcelona) |
| UNSTEADY | "Make my storybook" | on the first try only (not on a second, freshly opened app): STUCK, still waiting 15 s later: Day 1 of 22: Athens | 5x, phone | during, first, group: Home; Tour, port (today) day (Heraklion); Guide, port (today) day (Heraklion) (+2) after Continue trip > Journal |
| UNSTEADY | "★" (raterow) | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 64 px up under the finger at once: "The climb 9:39 amThe Parthenon | 5x, phone+tablet | during: Day plan, port (today) day (Heraklion) after Jul 2 · Athens |
| UNSTEADY | "e.g. Piraeus (Athens)" | on the first try only (not on a second, freshly opened app): WIDE, the page became 306 px wider than the screen | 5x, tablet+phone | during, example: Home; Tour, port (today) day (Heraklion) after Plan a new trip > + Add a cruise |
| UNSTEADY | "Taxi or car · about 23 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 274 px up under the finger at once: "Walk 6 min to Barcelona - Pla | 5x, phone+tablet | example, group: Day plan, land day (Athens); Day plan, arrival by train day (Madrid); Day plan, port day (Heraklion) (+1) after Jul 18 · Barcelona |
| UNSTEADY | "Piazza del Plebiscito and the Royal Pala" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 4x, phone+tablet | example, group: Day plan, arrival by flight day (Athens); Trip; Guide, sea day (At sea) after Jul 12 · Naples |
| UNSTEADY | "Taxi or car · about 1 h 23 min" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 4x, phone | example, group: Day plan, arrival by flight day (Athens); Day plan, arrival by train day (Madrid); Day plan, embark day (Athens) after Jul 13 · Rome |
| UNSTEADY | "Mark booked" (tixdone) | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 641 px up under the finger at once: "Today's costs · 2 people €0ti | 4x, phone+tablet | example, group: Day plan, arrival by ship day (Barcelona); Trip; Guide, sea day (At sea) after More > ✨ Suggest my tour |
| UNSTEADY | "Trevi Fountain" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 4x, phone+tablet | group: Day plan, arrival by flight day (Athens); Day plan, embark day (Athens) after Jul 13 · Rome |
| UNSTEADY | "Fill them in" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 3x, tablet+phone | during, example, group: Tour, port (today) day (Heraklion); Home; Tour, port day (Heraklion) after Home > Plan a new trip > Personalize first |
| UNSTEADY | "Your journal · ★★" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 3x, phone+tablet | example, group: Guide, land day (Athens); Guide, arrival by ship day (Barcelona); Guide, arrival by train day (Madrid) after Your journal > ★ |
| UNSTEADY | "Bus AA960D + 1 change · 2 h 32 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 106 px up under the finger once the screen settled: "7sights 3.7 m | 3x, phone | example, group: Trip; Day plan, departure day (Barcelona) after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 13  |
| UNSTEADY | "Your journal · ★★★" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 3x, tablet+phone | example, group: Guide, arrival by train day (Madrid); Guide, arrival by flight day (Athens); Guide, land day (Athens) after Your journal > ★ |
| UNSTEADY | "e.g. Rome, Nashville, Juneau" | on the first try only (not on a second, freshly opened app): WIDE, the page became 1628 px wider than the screen | 3x, tablet+phone | example, group: Trip; Guide, port day (Heraklion) |
| UNSTEADY | "Lyceum" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 249 px up under the finger at once: "Arrive10:57 amLeave11:42 am2  | 3x, phone+tablet | group: Day plan, sea day (At sea); Day plan, land day (Athens) after Jul 2 · Athens |
| UNSTEADY | "How you get to Lisbon" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 2x, phone+tablet | during: Home after Plan a new trip > Personalize first |
| UNSTEADY | "e.g. Barcelona" | on the first try only (not on a second, freshly opened app): WIDE, the page became 1174 px wider than the screen | 2x, phone+tablet | during, example: Tour, port (today) day (Heraklion); Home after kairoute > Plan a new trip > + Add a cruise |
| UNSTEADY | "Taxi or car · about 18 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 95 px up under the finger once the screen settled: "Metro L2: Para | 2x, phone | during: Trip; Day plan, port (today) day (Heraklion) after Jul 5 ⚓ Heraklion In port · Ashore 7:00 am, all aboard 4:30  |
| UNSTEADY | "Walk · 51 min" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 544 px up under the finger at once (scrollBy in window | 2x, phone | during, group: Trip; Day plan, arrival by train day (Madrid) after Jul 5 ⚓ Heraklion In port · Ashore 7:00 am, all aboard 4:30  |
| UNSTEADY | "Zoom in" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 2x, phone | during: Day plan, port (today) day (Heraklion) after Jun 30 · Athens |
| UNSTEADY | "Compare" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 2x, phone | during: Day plan, port (today) day (Heraklion) after More about today > Ship's tour vs Kairoute |
| UNSTEADY | "Zoom out" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 2x, phone | example: Guide, land day (Athens) after Jul 10 · At sea > Open the day plan |
| UNSTEADY | "Your journal · ★★★★" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 2x, phone | example, group: Guide, port day (Heraklion); Guide, arrival by train day (Madrid) after Your journal > ★ |
| UNSTEADY | "Your journal · ★★★★★" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 2x, phone | example: Guide, arrival by ship day (Barcelona); Guide, arrival by train day (Madrid) after Your journal > ★ |
| UNSTEADY | "Book tickets ↗" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 1645 px up under the finger at once | 2x, phone | example, group: Day plan, arrival by flight day (Athens); Day plan, port day (Heraklion) after Jul 2 · Athens |
| UNSTEADY | "Must-sees" | on the first try only (not on a second, freshly opened app): COVERED, a finger cannot reach it: div.meter "Visits 2 h 45 min · Lunch 20 min · Walki" lies over i | 2x, phone | example: Choose sights, arrival by flight day (Athens); Choose sights, land day (Athens) |
| UNSTEADY | "Local words · Italian" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 123 px down under the finger once the screen settled: "This former | 2x, phone+tablet | example: Choose sights, land day (Athens) after Jul 10 · At sea |
| UNSTEADY | "Taxi or car · about 13 min" | on the first try only (not on a second, freshly opened app): DEAD, nothing a traveler can see, hear or get happened | 2x, tablet | example: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 20  |
| UNSTEADY | "Taxi or car · about 20 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 1843 px down under the finger once the screen settled (the control | 2x, phone+tablet | group: Day plan, arrival by flight day (Athens); Day plan, departure day (Barcelona) after Jul 19 · Madrid |
| UNSTEADY | "■ Stop audio" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 176 px down under the finger once the screen settled ( | 2x, phone | group: Guide, arrival by flight day (Athens) after Jul 13 · Rome > 6 St Peter's Basilica > ▶ Play |
| UNSTEADY | "Taxi or car · about 12 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 61 px up under the finger at once: "3.3 miwalking" (60 px) went aw | 2x, phone | group: Day plan, departure day (Barcelona); Day plan, sea day (At sea) after Jul 2 · Athens |
| UNSTEADY | "e.g. Athens, Lisbon, Nashville" | on the first try only (not on a second, freshly opened app): WIDE, the page became 1174 px wider than the screen | 2x, phone+tablet | group: Day plan, departure day (Barcelona); Tour, port day (Heraklion) after kairoute > Plan a new trip |
| UNSTEADY | "🗺 Directions in Google Maps" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 2x, phone | group: Guide, departure day (Barcelona) after 🧭 Get there > Park Güell On today's plan, 9:54 am |
| UNSTEADY | "Bus 87) + 1 change · 45 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 248 px down under the finger at once: "Bus 87) + 1 change takes 45 | 1x, phone | during: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 18  |
| UNSTEADY | "Sagrada Família" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 85 px up under the finger at once: "Timetables for this ride haven | 1x, phone | during: Trip after Jul 5 ⚓ Heraklion In port · Ashore 7:00 am, all aboard 4:30  |
| UNSTEADY | "Walk · 59 min" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 163 px up under the finger at once (scrollBy in window | 1x, phone | during: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 18  |
| UNSTEADY | "Taxi or car · about 13 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 204 px down under the finger once the screen settled: "Spaccanapol | 1x, phone | during: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 12  |
| UNSTEADY | "1:30 pm" (mealtime) | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 240 px down under the finger at once: "Roz gatos0.1 mi from Platon | 1x, phone | during: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Change  |
| UNSTEADY | "Taxi or car · about 14 min" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 62 px down under the finger at once (scrollBy in windo | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jun 30 · Athens |
| UNSTEADY | "Rate Scholarchion" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 83 px up under the finger at once: "Walk · 51 minTaxi or car · abo | 1x, phone | during: Day plan, port (today) day (Heraklion) after Jul 3 · Athens |
| UNSTEADY | "Memory video" (memmake) | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 128 px up under the finger at once (scrollBy in window | 1x, phone | during: Day plan, port (today) day (Heraklion) after Journal |
| UNSTEADY | "How you leave Lisbon to go home" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 1x, tablet | during: Tour, port (today) day (Heraklion) after Home > Plan a new trip > Personalize first |
| UNSTEADY | "Sightseeing from my hotel Arriving (flig" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 181 px down under the finger at once: "Still needed for your plan: | 1x, tablet | during: Trip |
| UNSTEADY | "Pigeon Island castle" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 108 px up under the finger at once: "Trains, buses and boats for t | 1x, phone | example: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 6 · |
| UNSTEADY | "Taxi or car · about 54 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 1385 px up under the finger at once | 1x, phone | example: Day plan, arrival by flight day (Athens) after Jul 4 · Athens |
| UNSTEADY | "Taxi or car · about 1 h 2 min · leave by" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 229 px down under the finger at once: "Walk · 19 min · 0.7 miUphil | 1x, phone | example: Day plan, arrival by flight day (Athens) after Jul 20 · Madrid |
| UNSTEADY | "Home" (lobby) | on the first try only (not on a second, freshly opened app): COVERED, a finger cannot reach it: b "Jul 3" lies over it | 1x, phone | example: Choose sights, arrival by flight day (Athens) |
| UNSTEADY | "Entrance fee not included · more" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 1160 px down under the finger at once | 1x, phone | example: Day plan, arrival by ship day (Barcelona) after More > ✨ Suggest my tour |
| UNSTEADY | "Sì / No see / noh Yes / No" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 123 px down under the finger once the screen settled: "This former | 1x, phone | example: Choose sights, land day (Athens) after Jul 10 · At sea > Local words · Italian |
| UNSTEADY | "Castel Nuovo" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 218 px up under the finger at once: "Getting back on time is up to | 1x, tablet | example: Trip after + Add a port day > Port name, e.g. Kotor = Piraeus > Jul 12  |
| UNSTEADY | "House of the Virgin Mary" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 65 px up under the finger at once | 1x, tablet | example: Day plan, land day (Athens) after Jul 6 · Kusadasi |
| UNSTEADY | "Taxi or car · about 16 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 100 px down under the finger at once | 1x, tablet | example: Day plan, port day (Heraklion) after More > ✨ Suggest my tour |
| UNSTEADY | "Taxi or car · about 17 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 63 px up under the finger at once: "Walk 8 min to Brasile / Imbarc | 1x, tablet | example: Choose sights, land day (Athens) after Jul 10 · At sea > Open the day plan |
| UNSTEADY | "Taxi or car · about 55 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 66 px up under the finger at once: "Panagia Kapnikarea: Shoot from | 1x, phone | group: Day plan, arrival by flight day (Athens) |
| UNSTEADY | "Train C1 + 1 change · 35 min · leave by " | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 518 px down under the finger at once: "Plan this day ✨ Suggest my  | 1x, phone | group: Day plan, arrival by flight day (Athens) after Jul 20 · Madrid |
| UNSTEADY | "Metro L2, Banco de España to Sol · about" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 268 px up under the finger at once: "Use Ctrl + scroll to zoom the | 1x, phone | group: Day plan, port day (Heraklion) after Jul 19 · Madrid |
| UNSTEADY | "Walk · 11 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 64 px up under the finger at once | 1x, phone | group: Day plan, departure day (Barcelona) after Jul 2 · Athens |
| UNSTEADY | "National Garden" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 225 px down under the finger once the screen settled ( | 1x, phone | group: Day plan, departure day (Barcelona) after Jul 2 · Athens |
| UNSTEADY | "Your journal · ★" | on the second try only: DEAD, nothing a traveler can see, hear or get happened | 1x, phone | group: Guide, land day (Athens) after Your journal > ★ |
| UNSTEADY | "Taxi or car · about 14 min" | on the first try only (not on a second, freshly opened app): JUMP, the app scrolled the screen by itself, 201 px down under the finger once the screen settled ( | 1x, phone | group: Day plan, arrival by train day (Madrid) after Jul 2 · Athens |
| UNSTEADY | "Clara (Woman, American, warm) Maya (Woma" | on the first try only (not on a second, freshly opened app): ERROR, the press itself failed: page.evaluate: TypeError: Cannot read properties of null (reading ' | 1x, tablet | group: Guide, arrival by flight day (Athens) |
| UNSTEADY | "Taxi or car · about 17 min" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 64 px up under the finger at once: "3sights 0.4 miwalking Choose s | 1x, tablet | group: Guide, land day (Athens) after Jul 10 · At sea > Open the day plan > More about today |
| UNSTEADY | "Bus · 3 h 7 min · leave by 4:38 pm" | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 109 px down under the finger at once: "that ride takes longer. Wit | 1x, tablet | group: Guide, arrival by train day (Madrid) after Jul 10 · At sea > Jul 13 Rome > Open the day plan |
| UNSTEADY | "Build the guides for all 5 places" (genall) | on the first try only (not on a second, freshly opened app): JUMP, things on the screen moved 172 px down under the finger once the screen settled: "Build the g | 1x, tablet | odd: Trip |
| WIDE | "e.g. Athens, Lisbon, Nashville" | the page became 1174 px wider than the screen | 2x, phone | during, group: Guide, port (today) day (Heraklion); Guide, port day (Heraklion) after kairoute > Plan a new trip |
| WIDE | "e.g. Rome, Nashville, Juneau" | the page became 1691 px wider than the screen | 2x, phone | group: Day plan, arrival by train day (Madrid); Day plan, embark day (Athens) after Jul 4 · Athens > Save > Trip |
| WIDE | "e.g. Barcelona" | the page became 306 px wider than the screen | 1x, tablet | during: Tour, port (today) day (Heraklion) after Home > Plan a new trip > + Add a cruise |
| WIDE | "Port name, e.g. Kotor" | the page became 1691 px wider than the screen | 1x, phone | group: Guide, port day (Heraklion) after Trip > + Add a port day |

## Not pressed, not tested

- NOT TESTED: these trips were not in this run: rail, port, ferry.
- NOT PRESSED (62 action names no press reached): addplace, asknoticeok, asktime, bonusadd, bonusskip, bookremove, busyrow, camclose, campick, camplay, cardclose, changetrip, clearanchor, clearkey, closedmove, closedswap, daytitleauto, earlystart, esimback, esimbuy, esimclose, esimnext, esimopen, esimphones, esimpick, esimundo, fitday, fitleave, fitmove, fittime, fixstops, gtmap, livealerts, livegps, memsave, memshare, moretrips, mytrips, nightdep, offback, offlater, opentrip, orderback, orderkeep, orderreset, parsetrip, picks, piersearch, pointpick, readyorderno, readyorderyes, ridechangeok, rideundo, savekey, shiptimes, shipuseread, sortagain, syncnow, syncoff, wxkeep, wxswap, wxundo.
- NOT PRESSED [during phone / Home]: 521 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during phone / Trip]: 54 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during phone / Day plan, port (today) day (Heraklion)]: 515 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during phone / Guide, port (today) day (Heraklion)]: 585 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during tablet / Home]: 557 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during tablet / Day plan, port (today) day (Heraklion)]: 337 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [during tablet / Guide, port (today) day (Heraklion)]: 488 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Guide, land day (Athens)]: 101 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Tour, port day (Heraklion)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Tour, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Tour, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, arrival by flight day (Athens)]: 44 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Day plan, arrival by flight day (Athens)]: 228 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, embark day (Athens)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, sea day (At sea)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Journal]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, arrival by flight day (Athens)]: 256 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Choose sights, arrival by flight day (Athens)]: 181 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, embark day (Athens)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, sea day (At sea)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Settings]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Guide, arrival by flight day (Athens)]: 52 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Day plan, land day (Athens)]: 103 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Day plan, arrival by ship day (Barcelona)]: 27 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Day plan, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, land day (Athens)]: 448 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example phone / Choose sights, arrival by ship day (Barcelona)]: 88 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example phone / Choose sights, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Guide, land day (Athens)]: 138 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Tour, port day (Heraklion)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Tour, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Tour, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Day plan, arrival by flight day (Athens)]: 108 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Day plan, sea day (At sea)]: 245 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Day plan, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Journal]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, arrival by flight day (Athens)]: 284 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Choose sights, arrival by flight day (Athens)]: 184 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, embark day (Athens)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, sea day (At sea)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Settings]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Day plan, land day (Athens)]: 207 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Day plan, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Day plan, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, land day (Athens)]: 263 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [example tablet / Choose sights, land day (Athens)]: 203 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, port day (Heraklion)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [example tablet / Choose sights, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [first phone / First open]: 234 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [first tablet / First open]: 226 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Trip]: 68 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, embark day (Athens)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Day plan, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Tour, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Day plan, arrival by flight day (Athens)]: 234 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Tour, embark day (Athens)]: 193 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Settings]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, arrival by flight day (Athens)]: 109 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, port day (Heraklion)]: 475 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Tour, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, port day (Heraklion)]: 505 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, departure day (Barcelona)]: 571 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, land day (Athens)]: 51 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Guide, departure day (Barcelona)]: 477 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Guide, land day (Athens)]: 133 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, sea day (At sea)]: 328 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Tour, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Guide, sea day (At sea)]: 331 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, arrival by train day (Madrid)]: 139 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Day plan, arrival by train day (Madrid)]: 59 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group phone / Day plan, embark day (Athens)]: 558 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Guide, arrival by train day (Madrid)]: 110 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group phone / Guide, arrival by train day (Madrid)]: 134 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Trip]: 1 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, embark day (Athens)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Day plan, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Tour, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Day plan, arrival by flight day (Athens)]: 367 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Tour, embark day (Athens)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Settings]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, arrival by flight day (Athens)]: 92 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, port day (Heraklion)]: 583 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Tour, arrival by ship day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, port day (Heraklion)]: 560 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, departure day (Barcelona)]: 154 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, departure day (Barcelona)]: 374 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Day plan, land day (Athens)]: 172 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Guide, departure day (Barcelona)]: 102 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Guide, departure day (Barcelona)]: 423 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, land day (Athens)]: 126 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, sea day (At sea)]: 334 presses on this screen were not made: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Tour, departure day (Barcelona)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Guide, sea day (At sea)]: 463 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Day plan, arrival by train day (Madrid)]: this screen was not walked: the time allowed for the run (140 min) was used up
- NOT PRESSED [group tablet / Day plan, embark day (Athens)]: 360 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Guide, arrival by train day (Madrid)]: 51 presses on this screen were not made: the limit of 700 presses a screen was reached
- NOT PRESSED [group tablet / Guide, arrival by train day (Madrid)]: 124 presses on this screen were not made: the time allowed for the run (140 min) was used up
- 949 controls could not be reached again after the app was put back (the steps to them did not repeat): "Use this time", "Ticket site ↗", "Running late? Re-plan from now", "Archived trips (1)", "Trip name", "Or take metro · about 1 h 5 min", "Taxi or car · about 27 min", "Metro M1: Kifissia → Piraeus · 1 h 12 min · leave by 3:03 pm", "11:30 am", "Venetian harbor and Koules fortress", "Train · 54 min · leave by 2:31 pm", "Done" ....
- Not pressed by this check: the map itself (pan, zoom, tapping a pin), drag to reorder, the phone's own Back button and system pickers (date wheel, share sheet, camera, print dialog: the app's call to each is recorded, the system screen is not driven).

## What every control did

One line per kind of control: its label, how often it was pressed, and what happened most often.

| Control | Pressed | What it did (most often) | Held to | Failures |
|---|---|---|---|---|
| aboard: "⚓ I'm staying on board today" | 24 | closes menupanel cdpanel; folds redrawn | general rules |  |
| addday: "+ Add a day" | 38 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| addport: "+ Add a port day" | 38 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| alarmopen: "Open" | 10 | screen: trip → plan; opens menupanel cdpanel | general rules |  |
| archive: "Archive" | 18 | fold closes; shows: "…" | general rules |  |
| ashore: "Go ashore after all" | 5 | opens menupanel cdpanel; folds redrawn | general rules |  |
| backack: "I understand" | 67 | removes: "…" "…" (+# lines) | general rules |  |
| boardcal: "📅 Add reminders to my calendar" | 56 | shows: "…"; file: boarding-#-#-#.ics | general rules |  |
| boardcancel: "Cancel" | 4 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| boardchange: "Change" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" | general rules |  |
| boardsave: "Save" | 54 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| bookcancel: "Cancel" | 37 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| bookopen: "I have a reservation" | 103 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| booksearch: "Find it" | 35 | shows: "…"; removes: "…" | general rules |  |
| bumpok: "OK" | 36 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| camopen: "📷 What's this?" | 92 | fold closes; removes: "…" "…" (+# lines) | general rules |  |
| cdpreview: "▶ Preview the day live" | 43 | fold closes; shows: "…" "…" | general rules |  |
| celclose: "Later" | 8 | closes celebrate; removes: "…" "…" (+# lines) | general rules |  |
| celebrate: "See your trip summary" | 8 | opens celebrate; shows: "…" "…" "…" (+# lines) | general rules |  |
| celoffdl: "Download for offline" | 8 | screen: guide → trip; closes celebrate | general rules |  |
| closedalt: "Add Paseo del Prado today instead (o" | 6 | closes fitbox,fitSheet; shows: "…" "…" "…" (+# lines) | general rules |  |
| closedday: "Add it to Sun Jul 18, when it's open" | 11 | closes menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| coachnext: "Next" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| coachreplay: "How Kairoute works" | 17 | screen: settings → lobby; opens coach,sheet | general rules |  |
| coachskip: "Skip" | 10 | closes coach,sheet; removes: "…" "…" (+# lines) | general rules |  |
| continue: "Continue trip" | 29 | screen: lobby → plan; opens menupanel cdpanel | general rules |  |
| copytrip: "Copy itinerary" | 22 | shows: "…"; copy: A very long name that goes on and on A very long name  | general rules |  |
| cutkeep: "Keep my hours" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| cutok: "Shorten anyway" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| daylen: "Light 2½ h" | 62 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 3 |
| dayready: "Lock this day" | 208 | shows: "…"; removes: "…" | general rules |  |
| daytitle: "✎ Rename" | 110 | shows: "…" "…"; removes: "…" "…" | general rules | 3 |
| daytitlecancel: "Cancel" | 100 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| daytitlesave: "Save" | 99 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| delask: "Delete" | 19 | shows: "…" "…"; removes: "…" | general rules |  |
| delday: "Remove this day" | 33 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 2 |
| delno: "Keep" | 10 | fold closes; removes: "…" "…" (+# lines) | general rules |  |
| deltrip: "Yes, delete" | 11 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| dmclose: "Keep it" | 27 | removes: "…" "…" (+# lines) | general rules |  |
| dmremove: "✕ Remove this day" | 38 | shows: "…" "…" "…" | general rules |  |
| dmremoveyes: "Remove the day" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 7 |
| dmswap: "⇄ Swap with another day" | 38 | shows: "…" | general rules |  |
| dmswapto: "Tue Mar 2 · Lisbon · 0 picks" | 2 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| dmundo: "Undo" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| film: "Watch the intro" | 29 | opens film; shows: "…" "…" "…" (+# lines) | general rules |  |
| filmclose: "Close" | 23 | closes film; removes: "…" "…" (+# lines) | general rules |  |
| filmreplay: "Replay" | 24 | nothing to see at this moment (Replay starts the intro film  | general rules |  |
| fitadd: "Add Girona old town" | 45 | opens menupanel cdpanel; folds redrawn | general rules | 1 |
| fitask: "Ways to fit it in" | 1014 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| fitcancel: "Keep my day as is" | 14 | opens menupanel cdpanel; folds redrawn | general rules |  |
| fitfix: "Make it fit" | 1 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| fitfixgo: "Add it to Sun Jul 4 instead" | 239 | opens menupanel cdpanel; folds redrawn | general rules |  |
| follow: "📍 Follow me: Off" | 35 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| freshpicks: "Just this day" | 43 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| gen: "Build the At sea guide" | 80 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 39 |
| genall: "Build the guides for all 5 places" | 24 | lookup: helper/guide; lookup: helper/sources | general rules | 11 |
| geo: "Find it" | 21 | shows: "…"; removes: "…" | general rules |  |
| gotit: "Got it" | 23 | removes: "…" "…" | general rules |  |
| gtback: "‹ Search again" | 59 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| gtclose: "Close" | 158 | opens menupanel cdpanel; removes: "…" "…" (+# lines) | general rules |  |
| gtopen: "🧭 Get there" | 85 | opens menupanel cdpanel,gtSheet,sheet; shows: "…" "…" "…" (+# lines) | general rules |  |
| gtpick: "Hotel near Lions Square Where you're" | 317 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| hrsdone: "Done" | 21 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| hrsopen: "11:45 am–7:14 pm 7 h 29 min ✎" | 91 | shows: "…" "…" "…" (+# lines); a field value changes | general rules |  |
| lateend: "Stay until 2:20 pm" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| livereplan: "Running late? Re-plan from now" | 8 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| liveundo: "Undo" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| loadsample: "★ Open the example trip Athens, the " | 5 | screen: lobby → plan; folds redrawn | general rules |  |
| lobby: "Home" | 143 | screen: guide → lobby; folds redrawn | general rules | 2 |
| mealdone: "Done" | 20 | removes: "…" "…" (+# lines) | general rules |  |
| mealopen: "Change lunch" | 71 | shows: "…" "…" "…" (+# lines); lookup: overpass-api.de/api/interpreter | general rules |  |
| mealreset: "Use Kairoute's pick" | 7 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| mealskip: "Skip dinner today" | 31 | folds redrawn; shows: "…" "…" | general rules |  |
| mealtime: "Best fit" | 192 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| mealunskip: "Add dinner back" | 9 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| memmake: "Memory video" | 19 | shows: "…" "…" "…"; removes: "…" "…" | general rules | 6 |
| needgo: "Your hotel in Madrid" | 287 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| newtrip: "Plan a new trip" | 29 | screen: lobby → wizard; shows: "…" "…" "…" (+# lines) | general rules |  |
| nextday: "›" | 30 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| offclear: "Clear this list" | 10 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| offdl: "Download for offline" | 39 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| offstop: "Pause" | 16 | shows: "…"; removes: "…" | general rules |  |
| prevday: "‹" | 31 | closes menupanel cdpanel; folds redrawn | general rules | 3 |
| printday: "🖨 Print or save this day as PDF" | 38 | print | general rules |  |
| printtrip: "🖨 Print or save as PDF" | 39 | lookup: helper/route; print | general rules |  |
| privacy: "Privacy" | 28 | screen: lobby → privacy; folds redrawn | general rules |  |
| raterow: "★" | 467 | shows: "…"; removes: "…" | general rules | 5 |
| rename: "Rename" | 52 | shows: "…" "…"; removes: "…" | general rules |  |
| renamecancel: "Cancel" | 31 | shows: "…"; removes: "…" "…" | general rules |  |
| renamesave: "Save" | 33 | shows: "…"; removes: "…" "…" | general rules |  |
| reset: "Start over" | 9 | shows: "…" "…"; removes: "…" | general rules |  |
| resetno: "Keep my trips" | 2 | shows: "…"; removes: "…" "…" | general rules |  |
| resetyes: "Yes, clear everything" | 2 | shows: "…"; removes: "…" "…" | general rules |  |
| restore: "Restore" | 4 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| rideforce: "Take Walk and leave out Park Güell" | 28 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| settings: "Settings" | 74 | screen: lobby → settings; folds redrawn | general rules |  |
| shipcheck: "Check the ship's clock" | 4 | fold closes; removes: "…" "…" (+# lines) | general rules |  |
| shiplater: "Later" | 10 | removes: "…" "…" (+# lines) | general rules |  |
| shipok: "Yes, it matches" | 10 | folds redrawn; removes: "…" "…" (+# lines) | general rules |  |
| shipset: "Use this time" | 5 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| shipsnap: "📷 Snap the ship's clock" | 10 | file picker; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| shiptype: "No, enter the ship's time" | 10 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| suggestok: "OK" | 18 | removes: "…" "…"; lookup: helper/route | general rules |  |
| suggesttour: "✨ Suggest my tour" | 83 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| syncfromlobby: "Sync with another device" | 29 | screen: lobby → settings; folds redrawn | general rules |  |
| syncjoin: "I have a code" | 7 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| synclink: "Link this device" | 8 | shows: "…" | general rules |  |
| syncstart: "Get my code" | 7 | shows: "…"; lookup: helper/sync | general rules |  |
| terms: "Terms" | 97 | screen: plan → terms; closes menupanel cdpanel | general rules |  |
| tixdone: "Mark booked" | 409 | folds redrawn; shows: "…" "…" "…" | general rules | 5 |
| tlview: "⠿ Change the order (drag the stops)" | 30 | fold closes; shows: "…" "…" | general rules |  |
| toplan: "‹ Day plan" | 42 | screen: sites → plan; folds redrawn | general rules |  |
| tourexit: "Exit tour" | 18 | screen: tour → plan; folds redrawn | general rules |  |
| tourhere: "I'm here" | 13 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| tournext: "Let's go" | 31 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| tourpart: "Next part: Anafiotika" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| tourstart: "▶ Start tour" | 73 | screen: plan → tour; folds redrawn | general rules |  |
| tourtomorrow: "Next day: Heraklion" | 2 | screen: tour → plan; folds redrawn | general rules |  |
| voicetry: "Hear this voice" | 8 | sound: wav;base#,UklGRkQDAABXQVZFZm#IBAAAAABAAEAQB#AAEAfAAAB; sound: p#-#.mp# | general rules |  |
| wizback: "Back" | 3 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| wizcancel: "Cancel" | 49 | screen: wizard → lobby; shows: "…" "…" "…" (+# lines) | general rules |  |
| wizmore: "Personalize first" | 50 | shows: "…" | general rules |  |
| "¿Cuánto cuesta? KWAN-toh KWES-tah Ho" | 31 | speaks: ¿Cuánto cuesta?; lookup: helper/voyage | general rules |  |
| "¿Cuánto cuesta? KWAN-toh KWES-tah Ho" | 2 | lookup: helper/route; speaks: ¿Cuánto cuesta? | general rules |  |
| "¿Dónde está el metro? DON-deh es-TAH" | 31 | speaks: ¿Dónde está el metro? | general rules |  |
| "¿Dónde está el metro? DON-deh es-TAH" | 2 | speaks: ¿Dónde está el metro? | general rules |  |
| "‹ 1866 Street market" | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Acropolis and Parthenon" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Acropolis Museum" | 8 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Acropolis promenade (Dionysiou Are" | 8 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Agios Minas Cathedral" | 1 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Almudena Cathedral" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Ancient Agora" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Ancient Ephesus" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Areopagus (Mars Hill)" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Athens Cathedral and the Little Me" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Casa Milà (La Pedrera)" | 15 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Castel Sant'Angelo" | 7 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Chocolatería San Ginés" | 17 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Classical Athens" | 5 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ El Born Centre de Cultura" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Gothic Quarter & Cathedral" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Gràcia squares" | 12 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Kato Mili windmills" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Lions Square and 25th August Stree" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Lyceum" | 9 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Museu Picasso" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Palace of Knossos" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Palace of the Chancellery" | 11 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Palau de la Música Catalana" | 16 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Panagia Kapnikarea" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Pantheon" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Philopappos Hill" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Piazza Navona" | 5 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Plaka and Anafiotika" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Platonic Academy" | 6 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Plaza de España" | 15 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Plaza Mayor and Puerta del Sol" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Royal Palace" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Sagrada Família" | 15 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Sant Pau Recinte Modernista" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "‹ Santa Maria del Mar" | 10 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ St Peter's Basilica" | 1 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Temple of Debod" | 17 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "‹ Trevi Fountain" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "↺ Your trip so far" | 57 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "+ Add a city stay" | 50 | shows: "…" "…" "…" (+# lines); a field value changes | general rules |  |
| "+ Add a cruise" | 49 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "+ Add a port" | 21 | shows: "…" "…" "…" (+# lines); a field value changes | general rules |  |
| "+ Add photo" | 53 | file picker; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "+39 081 ..." | 58 | fold closes; shows: "…" | general rules |  |
| "■ Stop audio" | 841 | shows: "…"; removes: "…" | general rules | 2 |
| "▶ Hear the Barcelona briefing" | 52 | speaks: Your briefing for Thursday, July #: Barcelona. Ship ; speaks: A concert hall made of light, with a stained-glass s | general rules |  |
| "▶ Hear the Chania briefing" | 2 | speaks: Your briefing for Friday, July #: Chania. The ship d; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Kusadasi briefing" | 3 | speaks: Your briefing for Tuesday, July #: Kusadasi. The shi; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Messina briefing" | 54 | speaks: Your briefing for Sunday, July #: Messina. The ship ; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Mykonos briefing" | 2 | speaks: Your briefing for Thursday, July #: Mykonos. The shi; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Naples briefing" | 32 | speaks: Your briefing for Monday, July #: Naples. The ship d; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Rome briefing" | 29 | speaks: Your briefing for Tuesday, July #: Rome. The ship do; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear the Santorini briefing" | 2 | speaks: Your briefing for Wednesday, July #: Santorini. The ; speaks: Being aboard on time is your responsibility, so chec | general rules |  |
| "▶ Hear today's plan" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "▶ Hear what's next" | 18 | speaks: Next up: Check in or drop bags. It's about # h # min; lookup: helper/route | general rules |  |
| "▶ Listen" | 77 | speaks: Gothic Quarter & Cathedral. This is where Barcelona ; speaks: Two thousand years ago the Romans built a walled tow | general rules |  |
| "▶ Play" | 1361 | shows: "…"; removes: "…" | general rules | 2 |
| "▶ Play audio guide" | 416 | shows: "…" "…"; removes: "…" | general rules |  |
| "▶ Play this part" | 12 | shows: "…" "…"; removes: "…" | general rules |  |
| "★" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "★" | 253 | shows: "…"; removes: "…" | general rules | 5 |
| "✈️ BACK BY to your flight by timetab" | 10 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "✈️ LEAVE BY to your flight by timeta" | 3 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "✈️ LEAVE BY to your flight estimate " | 3 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🎧 Play with earbuds" | 194 | shows: "…" "…"; removes: "…" | general rules |  |
| "📍 LIVE re-plan Preview" | 4 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🖨 Print or save my spending as PDF" | 1 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "🗺 Directions in Google Maps" | 59 | opens a new page: https://www.google.com/maps/dir/?api=#&ori | general rules | 1 |
| "🗺 Open in Google Maps" | 41 | fold closes; removes: "…" "…" (+# lines) | general rules |  |
| "🚆 LEAVE BY to your train by timetab" | 28 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 BACK BY all aboard 5:30 pm 4:45 p" | 19 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 BACK BY all aboard 6:30 pm by roa" | 22 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 BACK BY all aboard 6:30 pm estima" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE BY all aboard 5:00 pm estim" | 5 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE BY all aboard 6:30 pm by ro" | 14 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE BY all aboard 6:30 pm walk " | 22 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE BY all aboard 8:30 pm by ti" | 23 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE IN all aboard 4:30 pm 4h 54" | 5 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE IN all aboard 4:30 pm walk " | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "🚢 LEAVE IN all aboard 6:30 pm by ro" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "$ € £" | 9 | a field value changes; cursor in SELECT#gx-sym-d# | general rules |  |
| "€0 food ≈ $0 Tap to add what you spe" | 13 | shows: "…" "…" "…"; a field value changes | general rules |  |
| "€0 getting around ≈ $0 Tap to add wh" | 14 | shows: "…" "…" "…"; a field value changes | general rules |  |
| "€0 tickets ≈ $0 Tap to add what you " | 13 | shows: "…" "…" "…"; a field value changes | general rules |  |
| "0" | 24 | a field value changes | general rules |  |
| "1 Acropolis Museum" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "1 Ancient Agora" | 9 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "1 Ancient Corinth" | 5 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "1 Classical Athens" | 13 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 2 |
| "1 Heraklion Archaeological Museum" | 3 | folds redrawn; a field value changes | general rules |  |
| "1 Kaisariani monastery" | 1 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "1 Kato Mili windmills" | 1 | already the current choice: nothing to change | general rules |  |
| "1 Montserrat monastery" | 18 | already the current choice: nothing to change | general rules |  |
| "1 Old town lanes and Topanas" | 1 | already the current choice: nothing to change | general rules |  |
| "1 Palace of Knossos" | 5 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "1 Palau de la Música Catalana" | 22 | already the current choice: nothing to change | general rules |  |
| "1 Panathenaic Stadium" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "1 Park Güell" | 20 | already the current choice: nothing to change | general rules |  |
| "1 Plaka and Anafiotika" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "1 Platonic Academy" | 9 | already the current choice: nothing to change | general rules |  |
| "1 Plaza Mayor and Puerta del Sol" | 20 | already the current choice: nothing to change | general rules |  |
| "1 Royal Palace" | 18 | already the current choice: nothing to change | general rules |  |
| "1 Sagrada Família" | 18 | already the current choice: nothing to change | general rules |  |
| "1 Trevi Fountain" | 16 | already the current choice: nothing to change | general rules | 1 |
| "12-hour (6:30 pm)" | 17 | its mark changes | general rules |  |
| "1866 Street market" | 12 | screen: plan → guide; folds redrawn | general rules |  |
| "2 1866 Street market" | 5 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "2 Acrocorinth" | 6 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "2 Agios Minas Cathedral" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Almudena Cathedral" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Athens Cathedral and the Little Me" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Basilica of Saint John" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Byzantine and Christian Museum" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Chocolatería San Ginés" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Gothic Quarter & Cathedral" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Lyceum" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Museum of Prehistoric Thera" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 National Archaeological Museum" | 11 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "2 Pantheon" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "2 Philopappos Hill" | 11 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 2 |
| "2 Plaza de Cibeles" | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "2 Sant Pau Recinte Modernista" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "2 Syntagma Square and the changing o" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "24-hour (18:30)" | 17 | its mark changes; the look of the app changes | general rules |  |
| "3 Areopagus (Mars Hill)" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Gràcia squares" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "3 Gran Vía" | 20 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "3 House of the Virgin Mary" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Lions Square and 25th August Stree" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Lycabettus Hill" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "3 Monastiraki and the flea market" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Museu Picasso" | 22 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "3 Mykonos Town (Chora) lanes" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Panagia Paraportiani church" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Piazza Navona" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Temple of Debod" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "3 Venetian harbor and lighthouse" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "4 Acropolis and Parthenon" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "4 Akrotiri prehistoric town" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "4 Casa Milà (La Pedrera)" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "4 Church of Saint Titus" | 7 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "4 El Born Centre de Cultura" | 22 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "4 Municipal Market (Agora)" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "4 Palace of the Chancellery" | 16 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "4 Panagia Kapnikarea" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "4 Plaza de España" | 18 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "4 Temple of Artemis" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "5 Acropolis promenade (Dionysiou Are" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "5 Casa Batlló" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "5 Castel Sant'Angelo" | 16 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "5 Church of Saint Nicholas, Splantzi" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "5 National Garden" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "5 Prado Museum" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "5 Roman Agora and Tower of the Winds" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "5 Santa Maria del Mar" | 22 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "5 Temple of Olympian Zeus and Hadria" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "5 Venetian harbor and Koules fortres" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "6 Agia Ekaterini (St Catherine's Chu" | 9 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "6 La Rambla & La Boqueria market" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "6 St Peter's Basilica" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "7 Portes Paella · 0.1 mi from Santa " | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "A bit of both" | 32 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "A bit of both" | 3 | already the current choice: nothing to change | general rules |  |
| "A carry-on for the first hours: big " | 15 | shows: "…"; removes: "…" | general rules |  |
| "About" | 67 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "About today's plan1 note" | 41 | fold opens; shows: "…" | general rules |  |
| "About today's plan3 notes" | 42 | fold opens; shows: "…" "…" "…" | general rules | 1 |
| "Acrocorinth" | 6 | screen: plan → guide; folds redrawn | general rules |  |
| "Acropolis and Parthenon" | 26 | screen: plan → guide; folds redrawn | general rules |  |
| "Acropolis Museum" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "Acropolis promenade (Dionysiou Areop" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "Acts 5:16 pm-34 (King James Version)" | 2 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Add boarding time" | 25 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Add more details (optional)" | 24 | fold opens; shows: "…" | general rules |  |
| "Add quick must-sees along the way" | 16 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Add the port agent's phone" | 41 | fold opens; shows: "…" | general rules |  |
| "Agia Ekaterini (St Catherine's Churc" | 22 | screen: plan → guide; folds redrawn | general rules |  |
| "Agios Minas Cathedral" | 10 | screen: plan → guide; folds redrawn | general rules |  |
| "AI guide" | 66 | screen: terms → settings; shows: "…" "…" | general rules |  |
| "Airport express bus · about 1 h 5 mi" | 29 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Akrotiri prehistoric town" | 5 | screen: plan → guide; folds redrawn | general rules |  |
| "All" | 43 | lookup: helper/voyage; already the current choice: nothing to change | general rules | 1 |
| "All aboard" | 106 | accepts being left empty | general rules |  |
| "All-aboard time" | 68 | a field value changes | general rules |  |
| "Alma (closed) Fine dining · 0.2 mi f" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Almudena Cathedral" | 26 | screen: plan → guide; folds redrawn | general rules |  |
| "Already there" | 12 | its mark changes | general rules |  |
| "Always quiet" | 17 | its mark changes | general rules |  |
| "Anafiotika" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Ancient Agora" | 26 | screen: plan → guide; folds redrawn | general rules |  |
| "Ancient Agora of Athens" | 4 | lookup: helper/route; opens a new page: https://en.wikipedia.org/wiki/Ancient_Agor | general rules |  |
| "Ancient Corinth" | 7 | screen: plan → guide; folds redrawn | general rules |  |
| "Ancient Ephesus" | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "Antoni Gaudí" | 7 | opens a new page: https://en.wikipedia.org/wiki/Antoni_Gaud% | general rules |  |
| "Archaeological Museum of Mykonos" | 5 | screen: plan → guide; folds redrawn | general rules |  |
| "Archaeon Gastronomia - Archaion Gast" | 7 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Architecture" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Architecture" | 3 | its mark changes | general rules |  |
| "Archived trips (1)" | 11 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Areopagus (Mars Hill)" | 29 | screen: plan → guide; folds redrawn | general rules |  |
| "Arrival time" | 60 | a field value changes | general rules |  |
| "Arrive in Acropolis at" | 16 | accepts being left empty | general rules |  |
| "Arrive in Lisbon at" | 33 | accepts being left empty | general rules |  |
| "Arrive in town at" | 70 | a field value changes | general rules |  |
| "Arrive on" | 108 | a field value changes | general rules |  |
| "Art & museums" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Art & museums" | 3 | its mark changes | general rules |  |
| "Athenian Agora / American School of " | 3 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 2 |
| "Athens" | 1 | lookup: helper/landing; lookup: helper/transit | general rules | 1 |
| "Athens Airport (Eleftherios Venizelo" | 16 | shows: "…" "…" "…" | general rules |  |
| "Athens Cathedral and the Little Metr" | 23 | screen: plan → guide; folds redrawn | general rules |  |
| "Athens central station (Larissis)" | 6 | cursor in SELECT#f-point; lookup: helper/route | general rules |  |
| "Automatic" | 15 | already the current choice: nothing to change | general rules |  |
| "Automatic (US dollar) Argentine peso" | 69 | a field value changes | general rules |  |
| "BACK BY all aboard 5:30 pm 4:45 pm" | 23 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "BACK BY all aboard 6:30 pm by road m" | 15 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "BACK BY to your flight by timetable " | 10 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "BACK BY to your flight estimate 1:00" | 3 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "BACK BY to your train by timetable 1" | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Bar del Pla Modern tapas · 0.1 mi fr" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bar Pinotxo (La Boqueria) Market tap" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Barcelona Sants station Estació de F" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" | general rules |  |
| "Basilica of Saint John" | 9 | screen: plan → guide; folds redrawn | general rules |  |
| "Beaches" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Beaches" | 3 | its mark changes | general rules |  |
| "Belém Tower" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bible sites" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Bible sites" | 3 | its mark changes | general rules |  |
| "Boarding day" | 67 | a field value changes | general rules |  |
| "Boarding pass or e-ticket, printed o" | 15 | shows: "…"; removes: "…" | general rules |  |
| "Boarding time" | 57 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bon dia bon DEE-uh Good morning (Cat" | 32 | speaks: Bon dia; lookup: helper/voyage | general rules |  |
| "Bon dia bon DEE-uh Good morning (Cat" | 2 | speaks: Bon dia | general rules |  |
| "Book tickets ↗" | 91 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules | 8 |
| "Book tickets ↗" | 7 | (nothing) | general rules | 4 |
| "Book train ↗" | 28 | opens a new page: https://www.thetrainline.com/en/train-time | general rules |  |
| "Build my trip" | 50 | shows: "…" | general rules |  |
| "Build the guide" | 43 | shows: "…" | general rules |  |
| "Buongiorno bwon-JOR-noh Good morning" | 32 | speaks: Buongiorno; lookup: helper/voyage | general rules |  |
| "Buongiorno bwon-JOR-noh Good morning" | 1 | speaks: Buongiorno | general rules |  |
| "Bus · 1 h 51 min" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus · 1 h 55 min" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 4 |
| "Bus · 1 h 58 min" | 2 | already the current choice: nothing to change | general rules |  |
| "Bus · 2 h" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus · 2 h 28 min · leave by 4:06 pm" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus · 2 h 45 min" | 4 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Bus · 3 h 7 min · leave by 4:38 pm" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Bus · 40 min" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus · 44 min" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus 46 · 30 min" | 1 | already the current choice: nothing to change | general rules |  |
| "Bus 46 · 35 min" | 1 | lookup: helper/transit; lookup: helper/route | general rules |  |
| "Bus 87) + 1 change · 45 min" | 25 | shows: "…"; lookup: overpass.private.coffee/api/interpreter | general rules | 1 |
| "Bus 87) + 1 change · 55 min" | 23 | shows: "…"; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Bus AA960D + 1 change · 2 h 32 min" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 5 |
| "Bus B24 · 32 min" | 23 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Bus B24 · 34 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Bus L1492 + 1 change · 1 h 56 min" | 39 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Byzantine and Christian Museum" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "CaixaForum Madrid" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Cancel" | 12 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| "Capitoline Hill" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "Capitoline Hill Must-see Frees about" | 1 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Car or bus" | 142 | its mark changes | general rules |  |
| "Car or bus" | 35 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Casa Batlló" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "Casa Comtal - Granja Cafe Café · 0.2" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Casa Lucio Madrid classics · 0.2 mi " | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Casa Milà (La Pedrera)" | 27 | screen: plan → guide; folds redrawn | general rules |  |
| "Castel dell'Ovo" | 9 | screen: plan → guide; folds redrawn | general rules |  |
| "Castel Nuovo" | 9 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Castel Sant'Angelo" | 27 | screen: plan → guide; folds redrawn | general rules |  |
| "Castel Sant'Angelo Frees about 36 mi" | 1 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Change the name" | 12 | screen: guide → trip; folds redrawn | general rules |  |
| "Check out at" | 64 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Chocolatería San Ginés" | 27 | screen: plan → guide; folds redrawn | general rules |  |
| "Chocolatería San Ginés Churros · nex" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Choose sights" | 60 | screen: plan → sites; folds redrawn | general rules |  |
| "Choose sights" | 254 | screen: plan → sites; opens menupanel cdpanel | general rules |  |
| "Choose the kind of day Sightseeing f" | 60 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Church of Carmel" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "Church of Saint Nicholas, Splantzia" | 6 | screen: plan → guide; folds redrawn | general rules |  |
| "Church of Saint Titus" | 16 | screen: plan → guide; folds redrawn | general rules |  |
| "Church of the Most Holy Annunciation" | 12 | screen: plan → guide; folds redrawn | general rules |  |
| "Churches & faith" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Churches & faith" | 3 | its mark changes | general rules |  |
| "Civitavecchia cruise port" | 14 | shows: "…" "…" "…" (+# lines) | general rules |  |
| "Clara (Woman, American, warm) Maya (" | 116 | a field value changes | general rules | 1 |
| "Clara Woman, American, warm" | 8 | already the current choice: nothing to change | general rules |  |
| "Classical Athens" | 24 | screen: plan → guide; folds redrawn | general rules |  |
| "Clear" | 8 | its mark changes | general rules |  |
| "Colosseum and Roman Forum" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Compare" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" | general rules | 2 |
| "Connect another device" | 67 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Coso Ristorante Italian · 0.3 mi fro" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Count from another spot" | 26 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Daniel Man, American, calm" | 8 | its mark changes | general rules |  |
| "Dark" | 17 | its mark changes; the look of the app changes | general rules |  |
| "Date" | 90 | a field value changes | general rules |  |
| "Date" | 107 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Day plan" | 73 | screen: guide → plan; folds redrawn | general rules |  |
| "Deep" | 8 | its mark changes; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Departure time" | 62 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Departure times in Google Maps" | 141 | opens a new page: https://www.google.com/maps/dir/?api=#&ori | general rules | 1 |
| "Details, day by day" | 11 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Device voice only" | 8 | its mark changes | general rules |  |
| "Dinner: why here" | 29 | fold opens; shows: "…" | general rules |  |
| "Diporto Old Athens taverna · 0.3 mi " | 2 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 1 |
| "Directions" | 12 | lookup: helper/route; opens a new page: https://www.google.com/maps/dir/?api=#&ori | general rules |  |
| "Display" | 66 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Dov'è il bagno? doh-VEH eel BAHN-yoh" | 31 | speaks: Dov'è il bagno?; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Dov'è il bagno? doh-VEH eel BAHN-yoh" | 1 | speaks: Dov'è il bagno? | general rules |  |
| "e.g. 189" | 20 | a field value changes | general rules |  |
| "e.g. a ball game, a festival, a conc" | 63 | a field value changes | general rules |  |
| "e.g. Athens, Lisbon, Nashville" | 179 | a field value changes | general rules | 4 |
| "e.g. Barcelona" | 85 | a field value changes | general rules | 3 |
| "e.g. K7M-4RX" | 45 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "e.g. Mediterranean 2027" | 34 | a field value changes | general rules |  |
| "e.g. Piraeus (Athens)" | 88 | a field value changes | general rules | 5 |
| "e.g. Rome, Nashville, Juneau" | 180 | a field value changes | general rules | 7 |
| "e.g. Santorini" | 150 | a field value changes | general rules |  |
| "e.g. Sun Princess" | 90 | a field value changes | general rules |  |
| "e.g. Taverna Platanos" | 73 | a field value changes | general rules |  |
| "Edit itinerary" | 28 | screen: lobby → trip; folds redrawn | general rules |  |
| "Edit this day" | 6 | screen: plan → trip; folds redrawn | general rules |  |
| "El Born Centre de Cultura" | 29 | screen: plan → guide; folds redrawn | general rules |  |
| "el Fornet Café · 0.2 mi from Palau d" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "El Nacional Food hall · 0.4 mi from " | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Eleanor Woman, British" | 8 | its mark changes | general rules |  |
| "End" | 43 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "English Spanish French German Italia" | 40 | a field value changes | general rules |  |
| "Entrance fee not included · more" | 93 | fold opens; shows: "…" | general rules | 1 |
| "Estimated cost: ≈ $0 (€0) (still add" | 9 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Estimated cost: ≈ $1,326 (€1,254) · " | 3 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Estimated cost: ≈ $2,063 (€1,951) (s" | 1 | lookup: helper/transit | general rules | 1 |
| "Estimated cost: ≈ $939 (€888) · for " | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Estimated cost: €888 · for 2 people" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Estimated cost: adding up your days…" | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Eusebi Güell" | 7 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Evet / Hayır eh-VET / HAH-yuhr Yes /" | 2 | speaks: Evet / Hayır; lookup: helper/voyage | general rules |  |
| "Famous" | 41 | folds redrawn; shows: "…" | general rules | 4 |
| "Famous sights" | 32 | its mark changes; lookup: helper/route | general rules |  |
| "Famous sights" | 3 | its mark changes | general rules |  |
| "Ferry" | 144 | shows: "…"; removes: "…" | general rules |  |
| "Ferry" | 35 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Ferry · 1 h 8 min" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Ferry at" | 32 | a field value changes | general rules |  |
| "Fill spare time with bonus stops nea" | 16 | shows: "…" "…" "…"; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Fill them in" | 10 | the page scrolls | general rules | 10 |
| "Find official tickets ↗" | 27 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/-#.#,#.#;-# | general rules | 2 |
| "Finish back at the hotel" | 3 | shows: "…" "…"; removes: "…" | general rules |  |
| "Fira caldera path" | 6 | screen: plan → guide; folds redrawn | general rules |  |
| "Fira old port (tender landing)" | 15 | shows: "…" "…" "…" (+# lines) | general rules |  |
| "Firkas fortress and Maritime Museum" | 5 | screen: plan → guide; folds redrawn | general rules |  |
| "Flight" | 143 | shows: "…" "…"; removes: "…" | general rules |  |
| "Flight" | 35 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Flight at" | 32 | a field value changes | general rules |  |
| "Fonzie - The Burger's House Burger ·" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Food & markets" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Food & markets" | 3 | its mark changes | general rules |  |
| "Fort of the Holy Saviour" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "Fortifications of Heraklion" | 3 | screen: plan → guide; folds redrawn | general rules |  |
| "From Athens Airport (Eleftherios Ven" | 45 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "From Heraklion cruise port, where yo" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "From Hotel in Plaka, where your day " | 80 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "From Hotel near Plaça de Catalunya, " | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "From Madrid Atocha station, where yo" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" | general rules |  |
| "From Moll Adossat cruise terminals, " | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "From where you are (your phone's loc" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "From your boarding pass" | 109 | a field value changes | general rules |  |
| "Full day" | 32 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| "Getting around, costs and local word" | 38 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Go deeper: the Bible and churches" | 49 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Golden hour and photo spots · sunset" | 39 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Gothic Quarter & Cathedral" | 30 | screen: plan → guide; folds redrawn | general rules |  |
| "GPS off? Pick your spot" | 4 | fold opens; shows: "…" "…" | general rules |  |
| "Gràcia squares" | 26 | screen: plan → guide; folds redrawn | general rules |  |
| "Gracias GRAH-thee-ahs Thank you ▶" | 1 | speaks: Gracias | general rules |  |
| "Gràcies GRAH-see-uhs Thank you (Cata" | 32 | speaks: Gràcies; lookup: helper/voyage | general rules |  |
| "Gràcies GRAH-see-uhs Thank you (Cata" | 2 | speaks: Gràcies | general rules |  |
| "Gran Vía" | 27 | screen: plan → guide; folds redrawn | general rules |  |
| "Grazie GRAHT-see-eh Thank you" | 31 | speaks: Grazie; lookup: helper/voyage | general rules |  |
| "Grazie GRAHT-see-eh Thank you ▶" | 2 | speaks: Grazie | general rules |  |
| "Group trip" | 67 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Guide" | 74 | screen: plan → guide; folds redrawn | general rules |  |
| "Guide voice" | 66 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Half day" | 31 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| "Happy to walk a lot" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Happy to walk a lot" | 3 | its mark changes | general rules |  |
| "Hard Rock Cafe American · next door " | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Hayır, teşekkürler HAH-yuhr, teh-she" | 2 | speaks: Hayır, teşekkürler; lookup: helper/voyage | general rules |  |
| "Henry Man, British" | 8 | its mark changes | general rules |  |
| "Heraklion Airport" | 5 | shows: "…"; removes: "…" "…" | general rules |  |
| "Heraklion Archaeological Museum" | 16 | screen: plan → guide; folds redrawn | general rules |  |
| "Heraklion cruise port" | 21 | shows: "…" "…" "…" | general rules |  |
| "Hide" | 17 | already the current choice: nothing to change | general rules |  |
| "Historical Museum of Crete" | 3 | screen: plan → guide; folds redrawn | general rules |  |
| "History" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "History" | 3 | its mark changes | general rules |  |
| "Hola OH-lah Hello ▶" | 1 | speaks: Hola | general rules |  |
| "Hotel in central Vienna My hotel or " | 2 | shows: "…" "…"; removes: "…" | general rules |  |
| "Hotel in Plaka Hotel near Syntagma S" | 95 | shows: "…" "…" "…"; a field value changes | general rules |  |
| "Hotel name or address" | 50 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Hotel near Baixa-Chiado Hotel near A" | 6 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Hotel near Lions Square My hotel or " | 7 | shows: "…" "…"; removes: "…" | general rules |  |
| "Hotel near Plaça de Catalunya Hotel " | 73 | shows: "…" "…" "…" (+# lines); a field value changes | general rules |  |
| "Hotel near Puerta del Sol Hotel near" | 66 | shows: "…" "…" "…"; a field value changes | general rules |  |
| "Hours to sightsee" | 124 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| "Hours, tickets and photo tips" | 26 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "House of the Virgin Mary" | 8 | screen: plan → guide; folds redrawn | general rules | 1 |
| "How we know" | 27 | fold opens; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "How you get to Lisbon" | 9 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules | 9 |
| "How you leave Lisbon to go home" | 7 | the page scrolls | general rules | 7 |
| "I don't know these yet, continue" | 10 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "If you come back (1)" | 11 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Il conto, per favore eel KOHN-toh, p" | 31 | speaks: Il conto, per favore; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Il conto, per favore eel KOHN-toh, p" | 2 | speaks: Il conto, per favore | general rules |  |
| "Include them" | 8 | already the current choice: nothing to change | general rules |  |
| "Jerónimos Monastery" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "Join" | 18 | shows: "…"; a field value changes | general rules |  |
| "Journal" | 74 | screen: guide → journal; folds redrawn | general rules |  |
| "Jul 1 · Athens" | 224 | closes menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 1 ⚓ Athens In port · Ashore 8:00" | 8 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Jul 1 ⚓ New day In port · Ashore 8:0" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Jul 11 · Messina" | 57 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 11 · Messina, staying aboard" | 2 | the look of the app changes | general rules |  |
| "Jul 11 ⚓ Messina In port · Ashore 8:" | 50 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 11 Messina" | 55 | lookup: helper/voyage; already the current choice: nothing to change | general rules |  |
| "Jul 12 · Naples" | 57 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 12 ⚓ Naples In port · Ashore 7:0" | 49 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 12 Naples" | 55 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 13 · Rome" | 57 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 13 ⚓ Rome In port · Ashore 7:00 " | 50 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 13 Rome" | 53 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Jul 14 〰 At sea At sea · No stops" | 110 | folds redrawn; shows: "…" "…" "…" | general rules |  |
| "Jul 14 · At sea" | 115 | closes menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 15 · Barcelona" | 219 | closes menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 15 ↗ Barcelona Leaving · Flight " | 5 | already the current choice: nothing to change | general rules |  |
| "Jul 15 ↘ Barcelona Arriving · Car or" | 2 | lookup: helper/route; lookup: helper/transit | general rules |  |
| "Jul 15 ↘ Barcelona Arriving · Ferry " | 2 | the page scrolls | general rules |  |
| "Jul 15 ↘ Barcelona Arriving · Flight" | 2 | the page scrolls | general rules |  |
| "Jul 15 ↘ Barcelona Arriving · Ship a" | 50 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 15 ↘ Barcelona Arriving · Train " | 4 | the page scrolls | general rules |  |
| "Jul 15 ⚓ Barcelona Boarding · All ab" | 5 | the page scrolls | general rules |  |
| "Jul 15 ⚓ Barcelona In port · Ashore " | 4 | the page scrolls | general rules |  |
| "Jul 15 Barcelona" | 53 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Jul 16 ⌂ Barcelona Land day · 9:00 a" | 81 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 18 · Madrid" | 167 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Jul 18 ↗ Barcelona Leaving · Car or " | 3 | the page scrolls | general rules |  |
| "Jul 18 ↗ Barcelona Leaving · Ferry l" | 3 | lookup: helper/route; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Jul 18 ↗ Barcelona Leaving · Train l" | 51 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 18 ↘ Madrid Arriving · Train arr" | 54 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 19 ⌂ Madrid Land day · 9:00 am–6" | 55 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 20 ↗ Madrid Leaving · Flight lea" | 58 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 3 ⌂ Athens Land day · 9:00 am–6:" | 97 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 4 · Lisbon" | 7 | lookup: helper/route; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Jul 4 ↗ Athens Leaving · Flight leav" | 6 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Jul 4 ↘ Athens Arriving · Flight arr" | 5 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules | 1 |
| "Jul 4 ⚓ Athens Boarding · All aboard" | 41 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 5 · Heraklion" | 58 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 5 · Heraklion, staying aboard" | 3 | already the current choice: nothing to change | general rules |  |
| "Jul 5 · Our summer trip" | 36 | already the current choice: nothing to change | general rules |  |
| "Jul 5 ↗ Heraklion Leaving · Flight l" | 8 | shows: "…"; removes: "…" "…" | general rules | 1 |
| "Jul 5 ↘ Heraklion Arriving · Flight " | 6 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules | 1 |
| "Jul 5 ⚓ Heraklion Boarding · All abo" | 2 | already the current choice: nothing to change | general rules |  |
| "Jul 5 ⚓ Heraklion In port · Ashore 7" | 41 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 6 · Kusadasi" | 57 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 6 ⌂ Heraklion Land day · 9:00 am" | 7 | shows: "…"; removes: "…" "…" | general rules |  |
| "Jul 6 ⚓ Kusadasi In port · Ashore 9:" | 51 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 6 Kusadasi" | 3 | already the current choice: nothing to change | general rules |  |
| "Jul 7 · Santorini" | 57 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 7 ⚓ Santorini In port · Ashore 7" | 51 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 7 Santorini" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 8 · Mykonos" | 57 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 8 ⚓ Mykonos In port · Ashore 8:0" | 52 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 8 Mykonos" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 9 · Chania" | 57 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Jul 9 ⚓ Chania In port · Ashore 8:00" | 50 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jul 9 Chania" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jun 30 〰 At sea At sea · No stops" | 6 | already the current choice: nothing to change | general rules |  |
| "Jun 30 · Athens" | 54 | closes menupanel cdpanel; folds redrawn | general rules |  |
| "Jun 30 · Our summer trip" | 5 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Jun 30 ↗ Athens Leaving · Flight lea" | 6 | lookup: helper/route; already the current choice: nothing to change | general rules |  |
| "Jun 30 ↘ Athens Arriving · Car or bu" | 6 | the page scrolls | general rules |  |
| "Jun 30 ↘ Athens Arriving · Ferry arr" | 6 | the page scrolls | general rules |  |
| "Jun 30 ↘ Athens Arriving · Flight ar" | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Jun 30 ↘ Athens Arriving · Ship arri" | 6 | the page scrolls | general rules |  |
| "Jun 30 ↘ Athens Arriving · Train arr" | 6 | the page scrolls | general rules |  |
| "Jun 30 ⌂ Athens Land day · 9:00 am–4" | 6 | lookup: helper/route; lookup: helper/transit | general rules |  |
| "Jun 30 ⚓ Athens Boarding · All aboar" | 6 | already the current choice: nothing to change | general rules |  |
| "Jun 30 ⚓ Athens In port · Ashore 8:0" | 6 | already the current choice: nothing to change | general rules |  |
| "K7MQ-4RX2" | 20 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Kaisariani monastery" | 11 | screen: plan → guide; folds redrawn | general rules |  |
| "Karyatis Greek · 0.1 mi from Monasti" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Kato Mili windmills" | 7 | screen: plan → guide; folds redrawn | general rules |  |
| "Katsu Japanese · 0.3 mi from Gran Ví" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Kid-friendly" | 9 | its mark changes; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Kid-friendly" | 3 | its mark changes | general rules |  |
| "Kilometers" | 17 | its mark changes | general rules |  |
| "Koi Sushi Bar Sushi · 0.2 mi from At" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Koi Sushi Bar Sushi · 0.4 mi from Te" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Kusadasi cruise port" | 12 | shows: "…" "…" "…" (+# lines) | general rules |  |
| "Kuzina Modern Greek · 0.1 mi from An" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Kuzina Modern Greek · 0.2 mi from Ar" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "La Antoñita Spanish · 0.2 mi from Pl" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "La cuenta, por favor lah KWEN-tah po" | 30 | speaks: La cuenta, por favor; lookup: helper/voyage | general rules |  |
| "La cuenta, por favor lah KWEN-tah po" | 2 | speaks: La cuenta, por favor | general rules |  |
| "La cuenta, por favor lah KWEN-tah, p" | 1 | speaks: La cuenta, por favor | general rules |  |
| "La Rambla & La Boqueria market" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "La Venencia Sherry bar · 0.4 mi from" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Large" | 16 | its mark changes | general rules |  |
| "Leave at" | 71 | accepts being left empty | general rules |  |
| "LEAVE BY all aboard 5:00 pm estimate" | 5 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY all aboard 6:30 pm by road " | 12 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY all aboard 8:30 pm by timet" | 23 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY all aboard 8:30 pm walk bac" | 20 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY to your flight by timetable" | 8 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY to your flight estimate 11:" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "LEAVE BY to your train by road map 1" | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE BY to your train by timetable " | 22 | fold opens; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "LEAVE BY to your train walk back 10:" | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "LEAVE IN all aboard 4:30 pm 4h 54m" | 5 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Leave Lisbon at" | 22 | a field value changes | general rules |  |
| "Leitaria A Camponeza Regional · 0.2 " | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Light" | 16 | its mark changes; the look of the app changes | general rules |  |
| "Light" | 8 | its mark changes | general rules |  |
| "Light day" | 31 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| "Limited walking" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Limited walking" | 3 | its mark changes | general rules |  |
| "Lions Square and 25th August Street" | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "LIVE re-plan Preview" | 5 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Lleó Morera House" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Local favorites" | 32 | its mark changes; lookup: helper/route | general rules |  |
| "Local favorites" | 41 | shows: "…"; removes: "…" "…" (+# lines) | general rules | 3 |
| "Local favorites" | 3 | its mark changes | general rules |  |
| "Local sight (Sacrario di Cristo Re)" | 13 | screen: plan → guide; folds redrawn | general rules |  |
| "Local words · Catalan and Spanish" | 53 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Local words · Greek" | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Local words · Italian" | 55 | fold opens; shows: "…" "…" "…" (+# lines) | general rules | 3 |
| "Local words · Turkish" | 3 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Los Caracoles Catalan classics · 0.3" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Luggage tags on every big bag" | 15 | shows: "…"; removes: "…" | general rules |  |
| "Lukumades Honey doughnuts · 0.2 mi f" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Lukumades Honey doughnuts · next doo" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Lunch: why here" | 32 | fold opens; shows: "…" | general rules |  |
| "Lütfen LEWT-fen Please" | 2 | speaks: Lütfen; lookup: helper/voyage | general rules |  |
| "Lycabettus Hill" | 4 | screen: plan → guide; folds redrawn | general rules |  |
| "Lyceum" | 20 | screen: plan → guide; folds redrawn | general rules | 2 |
| "Ma Che Vuoi? Italian · 0.2 mi from M" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Machi machi Café · 0.2 mi from Palau" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Madrid Atocha station Madrid Chamart" | 14 | shows: "…" "…" "…"; removes: "…" | general rules |  |
| "Madrid-Barajas Airport, Terminal 4 M" | 17 | removes: "…"; a field value changes | general rules |  |
| "Make my storybook" | 19 | shows: "…" "…" "…"; removes: "…" "…" | general rules | 18 |
| "Mama Tierra Greek · 0.3 mi from Nati" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Mani Mani Peloponnese cooking · 0.3 " | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Map" | 39 | opens a new page: https://www.google.com/maps/search/?api=#& | general rules |  |
| "Mar 1 · New day" | 8 | already the current choice: nothing to change | general rules |  |
| "Mar 1 · Our summer trip" | 24 | already the current choice: nothing to change | general rules |  |
| "Mar 1 ↗ Lisbon Leaving · Flight leav" | 2 | the page scrolls | general rules |  |
| "Mar 1 ↗ New day Leaving · Flight lea" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 1 ↘ Lisbon Arriving · Flight arr" | 2 | the page scrolls | general rules |  |
| "Mar 1 ↘ New day Arriving · Flight ar" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 1 ⌂ Lisbon Land day · 9:00 am–6:" | 4 | removes: "…" | general rules |  |
| "Mar 1 ⌂ Lisbon Land day · 9:00 am–6:" | 11 | shows: "…"; removes: "…" | general rules |  |
| "Mar 1 ⌂ New day Land day · 9:00 am–1" | 4 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Mar 1 ⌂ New day Land day · 9:00 am–6" | 20 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Mar 1 ⚓ Lisbon Boarding · All aboard" | 2 | the page scrolls | general rules |  |
| "Mar 1 ⚓ Lisbon In port · Ashore 10:3" | 2 | the page scrolls | general rules |  |
| "Mar 1 ⚓ New day Boarding · All aboar" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 1 ⚓ New day In port · Ashore (ti" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Mar 2 · Athens" | 2 | lookup: helper/transit; lookup: tiles.openfreemap.org/planet/#_#_pt/#/#/#.pb | general rules |  |
| "Mar 2 · Lisbon" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 2 ⌂ Lisbon Land day · 9:00 am–9:" | 12 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 1 |
| "Mar 2 ⌂ Lisbon Land day · 9:00 am–9:" | 21 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 2 |
| "Mar 2 ⚓ Athens In port · Ashore 8:00" | 2 | the page scrolls | general rules |  |
| "Mar 3 〰 At sea At sea · No stops" | 24 | the page scrolls | general rules |  |
| "Mar 3 · At sea" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 3 ↗ At sea Leaving · Flight leav" | 16 | shows: "…" "…"; removes: "…" | general rules |  |
| "Mar 3 ↘ At sea Arriving · Flight arr" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 4 |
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
| "Mar 7 ↘ Vienna Arriving · Flight arr" | 46 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Mar 7 ↘ Vienna Arriving · Ship arriv" | 4 | the page scrolls | general rules |  |
| "Mar 7 ↘ Vienna Arriving · Train arri" | 4 | shows: "…"; removes: "…" | general rules |  |
| "Match my device" | 34 | already the current choice: nothing to change | general rules |  |
| "Maya Woman, American, bright" | 8 | its mark changes | general rules |  |
| "Medicines, valuables and chargers in" | 14 | shows: "…"; removes: "…" | general rules |  |
| "Mercado de San Miguel Tapas market ·" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Merhaba MEHR-hah-bah Hello" | 2 | speaks: Merhaba; lookup: helper/voyage | general rules |  |
| "Messina Cathedral and the astronomic" | 14 | screen: plan → guide; folds redrawn | general rules |  |
| "Messina cruise terminal" | 14 | shows: "…" "…" "…" | general rules |  |
| "Metro · 1 h 9 min" | 27 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Metro L1 · 26 min" | 1 | shows: "…"; removes: "…" | general rules |  |
| "Metro L1, Atocha to Sol · about 14 m" | 26 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/-#.#,#.#;-# | general rules |  |
| "Metro L1, Catalunya to Espanya, then" | 41 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2, Banco de España to Sol · a" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2, Banco de España to Sol · a" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Metro L2, Retiro to Sol · about 20 m" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2, Santo Domingo to Banco de " | 24 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2, Sol to Ópera · about 15 mi" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Metro L2, Sol to Retiro · about 20 m" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L2: Paral·lel => Badalona Pomp" | 25 | already the current choice: nothing to change | general rules |  |
| "Metro L3, Catalunya to Passeig de Gr" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L3, Passeig de Gràcia to Catal" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L3, Plaza de España to Sol · a" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L3: Trinitat Nova => Zona Univ" | 26 | already the current choice: nothing to change | general rules |  |
| "Metro L4 · 30 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L4, Barceloneta to Urquinaona " | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L4, Guinardó / Hospital de San" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L4, Jaume I to Passeig de Gràc" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L4, Jaume I to Urquinaona · ab" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L4, Jaume I to Urquinaona · ab" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Metro L5, Diagonal to Sant Pau / Dos" | 2 | already the current choice: nothing to change | general rules |  |
| "Metro L5, Sagrada Família to Sant Pa" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L5, Sant Pau / Dos de Maig to " | 21 | already the current choice: nothing to change | general rules |  |
| "Metro L5, Sant Pau / Dos de Maig to " | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro L7 + 1 change · 54 min" | 23 | already the current choice: nothing to change | general rules |  |
| "Metro Line 1, Municipio to Dante · a" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M1, Omonia to Monastiraki · ab" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M1: Kifissia → Piraeus · 1 h 1" | 1 | shows: "…"; lookup: helper/route | general rules |  |
| "Metro M1: Kifissia → Piraeus · 1 h 8" | 40 | shows: "…" "…"; removes: "…" | general rules |  |
| "Metro M1: Piraeus → Kifissia · 48 mi" | 1 | already the current choice: nothing to change | general rules |  |
| "Metro M2 · 25 min" | 1 | lookup: overpass.private.coffee/api/interpreter; lookup: overpass.kumi.systems/api/interpreter | general rules |  |
| "Metro M2 · 27 min" | 9 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Metro M2 · 28 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M2, Akropoli to Syntagma · abo" | 1 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Metro M2, Akropoli to Syntagma · abo" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M2, Akropoli to Syntagma · abo" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Metro M2, Akropoli to Syntagma · abo" | 1 | shows: "…"; removes: "…" | general rules |  |
| "Metro M2, Syntagma to Akropoli · abo" | 2 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Metro M3, Monastiraki to Syntagma · " | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M3, Monastiraki to Syntagma · " | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M3, Syntagma to Evangelismos ·" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M3: Airport → Dimotiko Theatro" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Metro M3: Dimotiko Theatro → Airport" | 5 | already the current choice: nothing to change | general rules |  |
| "Metro R, Príncipe Pío to Ópera · abo" | 1 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| "Metropolitan Cathedral of Athens" | 1 | lookup: helper/landing; lookup: helper/transit | general rules |  |
| "Miles" | 17 | already the current choice: nothing to change | general rules |  |
| "Mirch Indian · 0.1 mi from Monastira" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Mirch Indian · 0.3 mi from Areopagus" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Moll Adossat cruise terminals World " | 15 | shows: "…" "…" "…" (+# lines); removes: "…" | general rules |  |
| "Monastiraki and the flea market" | 22 | screen: plan → guide; folds redrawn | general rules |  |
| "Monegros Desert Festival" | 3 | (nothing) | general rules | 1 |
| "Money, manners and safety" | 55 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Montserrat monastery" | 26 | screen: plan → guide; folds redrawn | general rules |  |
| "More" | 70 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "More about today" | 63 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "More nearby (17)" | 40 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "More options for this day" | 35 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Move Acropolis and Parthenon: drag, " | 4 | (nothing) | general rules | 4 |
| "Move Acropolis promenade (Dionysiou " | 4 | (nothing) | general rules | 4 |
| "Move Agia Ekaterini (St Catherine's " | 4 | (nothing) | general rules | 4 |
| "Move Ancient Agora: drag, or use the" | 4 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 4 |
| "Move Areopagus (Mars Hill): drag, or" | 4 | (nothing) | general rules | 4 |
| "Move Athens Cathedral and the Little" | 4 | (nothing) | general rules | 4 |
| "Move Chocolatería San Ginés: drag, o" | 1 | (nothing) | general rules | 1 |
| "Move Church of Saint Titus: drag, or" | 1 | (nothing) | general rules | 1 |
| "Move El Born Centre de Cultura: drag" | 1 | (nothing) | general rules | 1 |
| "Move Gothic Quarter & Cathedral: dra" | 1 | (nothing) | general rules | 1 |
| "Move Gran Vía: drag, or use the up a" | 1 | (nothing) | general rules | 1 |
| "Move La Rambla & La Boqueria market:" | 1 | lookup: overpass.private.coffee/api/interpreter | general rules | 1 |
| "Move Lions Square and 25th August St" | 1 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules | 1 |
| "Move Lunch: drag, or use the up and " | 9 | (nothing) | general rules | 9 |
| "Move Monastiraki and the flea market" | 3 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 3 |
| "Move Museu Picasso: drag, or use the" | 1 | (nothing) | general rules | 1 |
| "Move Palau de la Música Catalana: dr" | 1 | (nothing) | general rules | 1 |
| "Move Plaka and Anafiotika: drag, or " | 4 | (nothing) | general rules | 4 |
| "Move Plaza Mayor and Puerta del Sol:" | 1 | (nothing) | general rules | 1 |
| "Move Santa Maria del Mar: drag, or u" | 1 | (nothing) | general rules | 1 |
| "Move Temple of Olympian Zeus and Had" | 3 | (nothing) | general rules | 3 |
| "Move Venetian harbor and Koules fort" | 1 | lookup: overpass.private.coffee/api/interpreter | general rules | 1 |
| "Municipal Market (Agora)" | 6 | screen: plan → guide; folds redrawn | general rules |  |
| "Museo di Capodimonte" | 7 | screen: plan → guide; folds redrawn | general rules |  |
| "Museu Picasso" | 29 | screen: plan → guide; folds redrawn | general rules |  |
| "Museum of Prehistoric Thera" | 5 | screen: plan → guide; folds redrawn | general rules |  |
| "Must-sees" | 39 | folds redrawn; shows: "…" | general rules | 3 |
| "My hotel or rental…" | 10 | shows: "…" "…" "…"; removes: "…" "…" | general rules |  |
| "Mykonos new port (Tourlos)" | 13 | shows: "…" "…" "…" | general rules |  |
| "Mykonos Town (Chora) lanes" | 7 | screen: plan → guide; folds redrawn | general rules |  |
| "Name or address" | 177 | a field value changes | general rules |  |
| "Name or code from your booking" | 157 | a field value changes | general rules |  |
| "Name this day" | 396 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Naples Cathedral and the Chapel of S" | 11 | screen: plan → guide; folds redrawn | general rules |  |
| "National Archaeological Museum" | 33 | screen: plan → guide; folds redrawn | general rules | 1 |
| "National Coach Museum" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "National Garden" | 20 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Natural History Museum of Crete" | 3 | screen: plan → guide; folds redrawn | general rules |  |
| "Ne kadar? neh kah-DAHR How much?" | 2 | speaks: Ne kadar?; lookup: helper/voyage | general rules |  |
| "Next" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: 1866 Street market ›" | 4 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Acrocorinth ›" | 3 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Acropolis and Parthenon ›" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Acropolis Museum ›" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Acropolis promenade (Dionysiou" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Agia Ekaterini (St Catherine's" | 10 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Agios Minas Cathedral ›" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Almudena Cathedral ›" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Ancient Corinth ›" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Areopagus (Mars Hill) ›" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Athens Cathedral and the Littl" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Byzantine and Christian Museum" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Casa Batlló ›" | 12 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Casa Milà (La Pedrera) ›" | 15 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Castel Sant'Angelo ›" | 7 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Chocolatería San Ginés ›" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Church of Saint Titus ›" | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Classical Athens ›" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: El Born Centre de Cultura ›" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Firkas fortress and Maritime M" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Gothic Quarter & Cathedral ›" | 14 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Gràcia squares ›" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Gran Vía ›" | 15 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Heraklion Archaeological Museu" | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: La Rambla & La Boqueria market" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Lions Square and 25th August S" | 2 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Lyceum ›" | 9 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Monastiraki and the flea marke" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Museu Picasso ›" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Mykonos Town (Chora) lanes ›" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: National Archaeological Museum" | 8 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: National Garden ›" | 7 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Oia village ›" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Palace of the Chancellery ›" | 11 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Panagia Paraportiani church ›" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Panathenaic Stadium ›" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Pantheon ›" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Philopappos Hill ›" | 7 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Piazza Navona ›" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Plaza de España ›" | 14 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Prado Museum ›" | 17 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Roman Agora and Tower of the W" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Sant Pau Recinte Modernista ›" | 18 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Santa Maria del Mar ›" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: St Peter's Basilica ›" | 9 | fold closes; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Next: Temple of Debod ›" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Temple of Olympian Zeus and Ha" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Trevi Fountain ›" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Next: Venetian harbor and Koules for" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Nights" | 145 | a field value changes | general rules |  |
| "No special needs" | 9 | already the current choice: nothing to change | general rules |  |
| "No special needs" | 3 | already the current choice: nothing to change | general rules |  |
| "No theme Footsteps of Paul Faith and" | 62 | a field value changes | general rules |  |
| "O Thanasis Kebab and souvlaki · 0.3 " | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "O Thanasis Kebab and souvlaki · next" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Off" | 25 | its mark changes | general rules |  |
| "Off" | 8 | already the current choice: nothing to change | general rules |  |
| "Off the ship at" | 43 | accepts being left empty | general rules |  |
| "Official site ↗" | 11 | (nothing) | general rules | 7 |
| "Offline" | 68 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Oia village" | 5 | screen: plan → guide; folds redrawn | general rules |  |
| "Old town lanes and Topanas" | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "OM Namaste Indian · 0.2 mi from Temp" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "On" | 64 | a field value changes | general rules |  |
| "On" | 8 | already the current choice: nothing to change | general rules |  |
| "On" | 8 | its mark changes | general rules |  |
| "Online check-in done, with any healt" | 15 | shows: "…"; removes: "…" | general rules |  |
| "Open the day plan" | 180 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Open the day plan" | 11 | screen: guide → plan; folds redrawn | general rules |  |
| "Open the guide" | 21 | screen: journal → guide; opens menupanel cdpanel | general rules |  |
| "Open the journal" | 47 | screen: guide → journal; folds redrawn | general rules |  |
| "Or choose what to untick yourself" | 14 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Or take metro · about 1 h 5 min" | 3 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Or the shuttle bus · about 45 min" | 6 | shows: "…"; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Or tour bus · about 45 min" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Orfeó Català" | 2 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Our Lady of the Letter" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "Padrão dos Descobrimentos" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "Palace of Culture" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "Palace of Knossos" | 10 | screen: plan → guide; folds redrawn | general rules |  |
| "Palace of the Chancellery" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "Palace of the Chancellery Frees litt" | 1 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| "Palau de la Música Catalana" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "Palau de la Música Catalana" | 2 | lookup: overpass.private.coffee/api/interpreter; opens a new page: https://en.wikipedia.org/wiki/Palau_de_la_ | general rules |  |
| "Palau de la Música Catalana and Hosp" | 2 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules |  |
| "Panagia Kapnikarea" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Panagia Paraportiani church" | 7 | screen: plan → guide; folds redrawn | general rules |  |
| "Pantheon" | 27 | screen: plan → guide; folds redrawn | general rules |  |
| "Pantheon Must-see Frees little time" | 1 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| "Park Güell" | 26 | screen: plan → guide; folds redrawn | general rules |  |
| "Park Güell" | 7 | opens a new page: https://en.wikipedia.org/wiki/Park_G%C#%BC | general rules |  |
| "Paseo del Prado" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Passport, valid well after the cruis" | 15 | shows: "…"; removes: "…" | general rules |  |
| "Pasta imperiale Pasta · 0.2 mi from " | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "People traveling" | 32 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "Per favore pehr fah-VOH-reh Please" | 32 | speaks: Per favore; lookup: helper/voyage | general rules |  |
| "Per favore pehr fah-VOH-reh Please ▶" | 2 | speaks: Per favore; lookup: helper/voyage | general rules |  |
| "Perdó per-DOH Excuse me (Catalan)" | 32 | speaks: Perdó; lookup: helper/voyage | general rules |  |
| "Perdó per-DOH Excuse me (Catalan) ▶" | 1 | speaks: Perdó | general rules |  |
| "Philopappos Hill" | 19 | screen: plan → guide; folds redrawn | general rules |  |
| "Piazza del Plebiscito and the Royal " | 9 | screen: plan → guide; folds redrawn | general rules | 4 |
| "Piazza Navona" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "Piazza Navona Frees little time" | 1 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| "Pick 1866 Street market" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Acrocorinth" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Acropolis and Parthenon" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Acropolis Museum" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Acropolis promenade (Dionysiou " | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Agia Ekaterini (St Catherine's " | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Agios Minas Cathedral" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Agios Nikolaos" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Akrotiri prehistoric town" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Alcalá de Henares" | 3 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Alcázar of Toledo" | 1 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Almudena Cathedral" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Altare della Patria" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Amatller House" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Amphitheatre of Pompeii" | 7 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Ancient Agora" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Ancient Corinth" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Ancient Ephesus" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Anzio" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Apostolic Palace" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Aquarium Barcelona" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Ara Pacis" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Aragonese Castle" | 35 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Aranjuez" | 3 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Arc de Triomf" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Archaeological Museum of Mykono" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Archbasilica of St. John Latera" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Areopagus (Mars Hill)" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Army Museum" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Athens Cathedral and the Little" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Aurelian Walls" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Badia Vecchia Palace" | 34 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Balos lagoon" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Barceloneta beach" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica dell'Eremo" | 36 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica di Santa Maria Maggior" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica of Saint John" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica of Saint Paul Outside " | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica of Sant'Antonino" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica of St. Dominic" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Basilica of St. Vincent de Paul" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Baths of Caracalla" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Bernabéu" | 2 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Botànic Garden of Barcelona" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Bunkers del Carmel" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Byzantine and Christian Museum" | 1 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Caelian Hill" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Calapaj-d'Alcontres Palace" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Camp Nou" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Canet de Mar" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Capitoline Hill" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Capitoline Museums" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Capri" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Casa Batlló" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Casa Milà (La Pedrera)" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Casa Vicens" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Caserta" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Castel dell'Ovo" | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Castel Nuovo" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Castel Sant'Angelo" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Castelldefels" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Catacombs of Saint Gaudiosus" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Catacombs of San Gennaro" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Catania" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Certosa di San Martino" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Cerveteri" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Chersonissos" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Chiesa degli Ottimati" | 36 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Chinchón" | 2 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Chocolatería San Ginés" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of Carmel" | 34 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of El Salvador" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Church of Saint Nicholas, Splan" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of Saint Titus" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of San Francesco" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of San Ildefonso, Toledo" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Church of the Gesù" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Church of the Most Holy Annunci" | 37 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Circus Maximus" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Civitavecchia" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Classical Athens" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Colosseum and Roman Forum" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Columbus Monument" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Column of Marcus Aurelius" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Contemporary Art Gallery" | 7 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Corinth Canal" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Cuseni House" | 37 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Delos island" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Delphi" | 1 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Delphi Archaeological Museum" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Delphi Theater" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick El Born Centre de Cultura" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick El Escorial monastery" | 3 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick El Greco Museum" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Falconieri Fountain" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Fira caldera path" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Flavian Amphitheater" | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Fort of the Holy Saviour" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Fortifications of Heraklion" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Fountain of Gennaro" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Fountain of Neptune" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Four Fountains" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Frascati" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Fundació Joan Miró" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Galleria Borghese" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Getafe" | 2 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Girona old town" | 3 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Gothic Quarter & Cathedral" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Gràcia squares" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Gran Teatre del Liceu" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Gran Vía" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Güell Pavilions" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Hash Marihuana & Hemp Museum" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Heraklion Archaeological Museum" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Herculaneum" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Historic Centre of Naples" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Historical Museum of Crete" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Hotel Tramontano" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick House of Campo" | 1 | opens menupanel cdpanel; folds redrawn | general rules |  |
| "Pick House of the Ancient Hunt" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick House of the Faun" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick House of the Tragic Poet" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick House of the Vettii" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick House of the Virgin Mary" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Isola Bella" | 37 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick İzmir" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Kaisariani monastery" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Kali Limenes (Fair Havens)" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Kato Mili windmills" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick La Rambla & La Boqueria market" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Las Ventas" | 1 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Lavrio" | 2 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Lido di Ostia" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Lions Square and 25th August St" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Little Venice" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Lleó Morera House" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Lluís Companys Olympic Stadium" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Local sight (Palazzo Corvaja)" | 35 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Local sight (Sacrario di Cristo" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Local sight (Sanctuary of Athen" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Lupanar" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Lyceum" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick MACBA Barcelona Museum of Conte" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Macellum of Pozzuoli" | 6 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Madrid History Museum" | 1 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Maricel Museum" | 7 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Maritime Museum of Barcelona" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Mausoleum of Augustus" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Mercado de la Cebada" | 1 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Messina Cathedral and the astro" | 33 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick MNAC & Magic Fountain" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Monastery of Pedralbes" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Monastery of San Juan de los Re" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Monastiraki and the flea market" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Montjuïc Castle" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Montserrat monastery" | 7 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Monumental Cemetery of Messina" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Mosque of Cristo de la Luz" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Mount Vesuvius" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Museo di Capodimonte" | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Museu Picasso" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Museum of the Inlaid Wood" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Mykonos Town (Chora) lanes" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Naples Cathedral and the Chapel" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick National Archaeological Museum" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick National Gallery of Athens" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick National Garden" | 2 | opens cardSheet; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Pick National Museum of Archaeology" | 1 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick National Museum of Magna Græcia" | 36 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Natural History Museum of Crete" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Naumachie" | 36 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Nea Kameni" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Neapolis Sotterrata" | 1 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Numismatic Museum of Athens" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Oia village" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Old town lanes and Topanas" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Our Lady of the Letter" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palace of Culture" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palace of Knossos" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palace of the Arts" | 1 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Palace of the Chancellery" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palace of the Mount of Piety" | 15 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palau de la Música Catalana" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palau Güell" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palau Sant Jordi" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palazzo dei Duchi di Santo Stef" | 35 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Palazzo Farnese" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Panagia Kapnikarea" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Panagia Paraportiani church" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Panathenaic Stadium" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Pantheon" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Parc de la Ciutadella" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Park Güell" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Paseo del Prado" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Phaistos palace" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza del Plebiscito and the R" | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza del Popolo" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza IX Aprile" | 37 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza Navona" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza Tasso" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza Venezia" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piazza Vittoria" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Pigeon Island castle" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Piraeus" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Plaça d'Espanya" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Plaka and Anafiotika" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Platonic Academy" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Plaza de Cibeles" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Plaza de España" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Plaza Mayor and Puerta del Sol" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Poble Espanyol" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Pompeii" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Ponte Milvio" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Pozzuoli (ancient Puteoli)" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Pozzuoli Cathedral" | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Prado Museum" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Procida" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Quirinal Palace" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Rafina" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Reggio Calabria (ancient Rhegiu" | 31 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Reggio Calabria Cathedral" | 34 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Regional Museum of Messina" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Rethymno" | 2 | opens menupanel cdpanel,fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Retiro Park" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Rione Terra" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Rocca a Mare" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Roman Agora and Tower of the Wi" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Royal Basilica of Saint Francis" | 3 | opens cardSheet; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Pick Royal Chapel of St. Anthony of " | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Royal Citadel" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Royal Palace" | 3 | opens fitbox,fitSheet; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Pick Sagrada Família" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Saint Charles at the Four Fount" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Saint Peter of the Dominicans, " | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Salerno" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Samnite Palaestra" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick San Francesco di Paola Church" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick San Gregorio Armeno" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick San Lorenzo de El Escorial" | 3 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick San Luigi dei Francesi" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick San Pietro in Vincoli" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sansevero Chapel (Veiled Christ" | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sant Antoni Market" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sant Pau del Camp" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sant Pau Recinte Modernista" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sant'Anna dei Lombardi Church" | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sant'Anna di Palazzo Church" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sant'Eustochia" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Chiara Church" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Coloma de Cervelló" | 5 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Santa Maria Alemanna" | 36 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria del Carmine" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria del Mar" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria del Popolo" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria della Vittoria" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria di Montalto" | 36 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Santa Maria sopra Minerva" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sedil Dominova" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Segovia" | 2 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Shrine of Sant'Antonio" | 35 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Shrine of the Virgin of the Ros" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sitges" | 2 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Small Port" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sorrento" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Sorrento Cathedral" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Souda Bay War Cemetery" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Spaccanapoli and the historic c" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Spanish Steps" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Spata" | 2 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick St Peter's Basilica" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Stadio Olimpico" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Stadium of Delphi" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Synagogue of El Transito" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Synagogue of Santa María la Bla" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Syntagma Square and the changin" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Taormina" | 32 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Tàpies Museum" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Tarquinia" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Tarragona" | 2 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Teatro di San Carlo" | 21 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Temple of Apollo" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Temple of Apollo in Delphi" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Temple of Artemis" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Temple of Debod" | 3 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Temple of Olympian Zeus and Had" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Terrassa" | 3 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Territorial Archaeological Muse" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick The Burial of the Count of Orga" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Thyssen-Bornemisza Museum" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" | general rules |  |
| "Pick Tibidabo" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Toledo" | 2 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Toledo Cathedral" | 4 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Torre dell'Orologio/ Porta di M" | 36 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Torre Glòries" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Tossa de Mar" | 6 | opens fitbox,fitSheet; folds redrawn | general rules |  |
| "Pick Tower of Collserola" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Trajan's Forum" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Trevi Fountain" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Vatican Museums" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Venetian harbor and Koules fort" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Venetian harbor and lighthouse" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Via San Cesareo" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Villa Comunale" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Villa de Pasquale" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Villa Genoese Zerbi" | 35 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Villa of the Mysteries" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Villa Pollio" | 17 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Vittorio Emanuele III Gallery" | 16 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pick Zanca Palace" | 14 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Pigeon Island castle" | 8 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Piraeus cruise terminals" | 23 | shows: "…" "…" "…" (+# lines) | general rules |  |
| "Pizza Academy Pizza · 0.2 mi from Pl" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Plaça de Catalunya" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Plaka" | 7 | lookup: helper/route; lookup: helper/transit | general rules |  |
| "Plaka and Anafiotika" | 29 | screen: plan → guide; folds redrawn | general rules |  |
| "Platonic Academy" | 23 | screen: plan → guide; folds redrawn | general rules |  |
| "Plaza de Cibeles" | 7 | screen: plan → guide; folds redrawn | general rules |  |
| "Plaza de España" | 27 | screen: plan → guide; folds redrawn | general rules |  |
| "Plaza de Olavide" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Plaza Mayor and Puerta del Sol" | 26 | screen: plan → guide; folds redrawn | general rules |  |
| "Por favor por fah-VOR Please ▶" | 1 | speaks: Por favor | general rules |  |
| "Port agent's phone" | 2 | fold opens; shows: "…" | general rules |  |
| "Port name, e.g. Kotor" | 102 | a field value changes | general rules | 1 |
| "Port shuttle bus · about 49 min" | 29 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Prado Museum" | 25 | screen: plan → guide; folds redrawn | general rules |  |
| "Privacy" | 68 | screen: terms → settings; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Pyrgos village" | 5 | screen: plan → guide; folds redrawn | general rules |  |
| "Quanto costa? KWAHN-toh KOH-stah How" | 31 | speaks: Quanto costa?; lookup: helper/voyage | general rules |  |
| "Quanto costa? KWAHN-toh KOH-stah How" | 2 | speaks: Quanto costa? | general rules |  |
| "Rainy day: plan indoor sights" | 41 | its mark changes; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Rate Dionisos Zonar's" | 5 | fold opens; shows: "…" "…" | general rules |  |
| "Rate Karyatides" | 2 | fold opens; shows: "…" "…" | general rules |  |
| "Rate Microulee" | 1 | fold opens; shows: "…" "…" | general rules |  |
| "Rate O glykyz" | 4 | fold opens; shows: "…" "…" | general rules |  |
| "Rate Scholarchion" | 4 | fold opens; shows: "…" "…" | general rules | 1 |
| "Rate Soltee" | 1 | fold opens; shows: "…" "…" | general rules |  |
| "Rate Tavern Kalokerinos" | 1 | fold opens; shows: "…" "…" | general rules |  |
| "Regional Museum of Messina" | 12 | screen: plan → guide; folds redrawn | general rules |  |
| "Relaxed" | 9 | its mark changes; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Relaxed" | 3 | its mark changes | general rules |  |
| "Remove" | 43 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| "Remove port" | 60 | removes: "…" "…" (+# lines); a field value changes | general rules |  |
| "Restaurant Montserrat Mediterranean " | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Restaurante Costa Vicentina Seafood " | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Retiro Park" | 12 | screen: plan → guide; folds redrawn | general rules |  |
| "Rocca a Mare" | 3 | screen: plan → guide; folds redrawn | general rules |  |
| "Roman Agora and Tower of the Winds" | 6 | screen: plan → guide; folds redrawn | general rules |  |
| "Route and traffic in Google Maps" | 83 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Royal Chapel of St. Anthony of La Fl" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Royal Palace" | 26 | screen: plan → guide; folds redrawn | general rules |  |
| "Sagrada Família" | 27 | screen: plan → guide; folds redrawn | general rules | 1 |
| "Saint Peter of the Dominicans, Herak" | 3 | screen: plan → guide; folds redrawn | general rules |  |
| "Sansevero Chapel (Veiled Christ)" | 9 | screen: plan → guide; folds redrawn | general rules |  |
| "Sant Pau Recinte Modernista" | 25 | screen: plan → guide; folds redrawn | general rules |  |
| "Sant'Eustochia" | 13 | screen: plan → guide; folds redrawn | general rules |  |
| "Santa Maria Alemanna" | 12 | screen: plan → guide; folds redrawn | general rules |  |
| "Santa Maria del Mar" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "Save" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Search" | 155 | shows: "…"; cursor in INPUT#gtQ | general rules |  |
| "See it all" | 9 | its mark changes | general rules |  |
| "See it all" | 3 | its mark changes | general rules |  |
| "See photos" | 19 | lookup: tiles.openfreemap.org/styles/positron; lookup: tiles.openfreemap.org/planet | general rules | 9 |
| "See the day plan" | 29 | screen: trip → plan; opens menupanel cdpanel | general rules |  |
| "See what fits" | 68 | screen: plan → sites; folds redrawn | general rules |  |
| "Share or rebuild the trip" | 37 | fold opens; shows: "…" "…" | general rules |  |
| "Share this trip" | 18 | shows: "…"; a field value changes | general rules |  |
| "Share with my group" | 16 | screen: lobby → settings; folds redrawn | general rules |  |
| "Shifu Ramen · 0.1 mi from Hotel near" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Ship" | 34 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Ship arrives" | 60 | a field value changes | general rules |  |
| "Ship docks" | 68 | a field value changes | general rules |  |
| "Ship's time" | 12 | a field value changes | general rules |  |
| "Ship's tour vs Kairoute" | 24 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Shopping" | 9 | its mark changes; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Shopping" | 3 | its mark changes | general rules |  |
| "Short walks only" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Short walks only" | 3 | its mark changes | general rules |  |
| "Show" | 17 | its mark changes | general rules |  |
| "Show where I am on the map" | 55 | (nothing) | general rules | 36 |
| "Sì / No see / noh Yes / No" | 34 | speaks: Sì / No; lookup: helper/voyage | general rules | 1 |
| "Si us plau see oos PLOW Please (Cata" | 32 | speaks: Si us plau; lookup: helper/voyage | general rules |  |
| "Si us plau see oos PLOW Please (Cata" | 2 | speaks: Si us plau | general rules |  |
| "Sightseeing from my hotel Arriving (" | 180 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Sinathina Breakfast · 0.1 mi from An" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Sinathina Breakfast · 0.3 mi from Ar" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Skip them" | 8 | its mark changes; lookup: helper/route | general rules |  |
| "Small notes for porter tips" | 16 | shows: "…"; removes: "…" | general rules |  |
| "Sobrino de Botín Castilian roast · 0" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Souda Bay cruise port" | 13 | shows: "…" "…" "…" | general rules |  |
| "Spaccanapoli and the historic center" | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "St Peter's Basilica" | 28 | screen: plan → guide; folds redrawn | general rules |  |
| "Standard" | 16 | already the current choice: nothing to change | general rules |  |
| "Start" | 34 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Start time" | 58 | a field value changes | general rules |  |
| "Station name on your ticket" | 125 | a field value changes | general rules |  |
| "Staying on board this day (not going" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Stazione Marittima (Naples cruise te" | 14 | shows: "…" "…" "…" | general rules |  |
| "Steady" | 9 | already the current choice: nothing to change | general rules |  |
| "Steady" | 3 | already the current choice: nothing to change | general rules |  |
| "Stoa of Attalos" | 3 | opens a new page: https://en.wikipedia.org/wiki/Stoa_of_Atta | general rules |  |
| "Sun Jul 18 · Barcelona LEAVE BY to y" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Syntagma Square and the changing of " | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "Ta Karamanlidika tou Fani Deli and m" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taken off this day 1" | 27 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Tapas 'n' Friends Tapas · next door " | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Tàpies Museum" | 1 | screen: plan → guide; folds redrawn | general rules |  |
| "Taxi or car · about 1 h 18 min" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 19 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 19 min" | 41 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 12 |
| "Taxi or car · about 1 h 19 min" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 2 min · leav" | 23 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 1 h 23 min" | 24 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 3 |
| "Taxi or car · about 1 h 35 min" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 45 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 52 min" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 52 min" | 4 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 54 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 1 h 55 min" | 12 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min" | 19 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 12 min" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min" | 4 | lookup: overpass.private.coffee/api/interpreter; already the current choice: nothing to change | general rules |  |
| "Taxi or car · about 12 min" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 12 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 12 min · leave b" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 23 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 35 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 29 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 13 min" | 55 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 13 min" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 13 min" | 5 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 3 |
| "Taxi or car · about 13 min" | 9 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 13 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 2 | shows: "…"; lookup: helper/route | general rules |  |
| "Taxi or car · about 13 min" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 3 | already the current choice: nothing to change | general rules |  |
| "Taxi or car · about 13 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 13 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 14 min" | 4 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 14 min" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 14 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 15 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 15 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 15 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 15 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 15 min" | 1 | closes menupanel cdpanel; folds redrawn | general rules |  |
| "Taxi or car · about 16 min" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 16 min" | 2 | lookup: overpass-api.de/api/interpreter; already the current choice: nothing to change | general rules | 1 |
| "Taxi or car · about 16 min" | 1 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Taxi or car · about 17 min" | 26 | already the current choice: nothing to change | general rules |  |
| "Taxi or car · about 17 min" | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 17 min" | 12 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 17 min" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 2 |
| "Taxi or car · about 17 min" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 3 |
| "Taxi or car · about 17 min" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 17 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 18 min" | 1 | lookup: helper/route; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Taxi or car · about 19 min" | 18 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 19 min" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 20 min" | 29 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 3 |
| "Taxi or car · about 20 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 20 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 22 min" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 22 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 23 min" | 79 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 6 |
| "Taxi or car · about 24 min" | 7 | already the current choice: nothing to change | general rules |  |
| "Taxi or car · about 27 min" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 31 min" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 34 min" | 7 | lookup: overpass.private.coffee/api/interpreter; already the current choice: nothing to change | general rules |  |
| "Taxi or car · about 38 min" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 45 min · leave b" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Taxi or car · about 54 min" | 70 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi or car · about 55 min" | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Taxi, after a 6-min walk to the road" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Teatro di San Carlo" | 6 | screen: plan → guide; folds redrawn | general rules |  |
| "Temple of Artemis" | 8 | screen: plan → guide; folds redrawn | general rules |  |
| "Temple of Debod" | 27 | screen: plan → guide; folds redrawn | general rules |  |
| "Temple of Hephaestus" | 3 | opens a new page: https://en.wikipedia.org/wiki/Temple_of_He | general rules |  |
| "Temple of Olympian Zeus and Hadrian'" | 26 | screen: plan → guide; folds redrawn | general rules |  |
| "Tender port (small boats take you as" | 31 | its mark changes; cursor in INPUT# | general rules |  |
| "Tender port (small boats take you as" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Terms of use" | 66 | screen: terms → settings | general rules |  |
| "Teşekkür ederim teh-shek-KEWR eh-deh" | 2 | speaks: Teşekkür ederim; lookup: helper/voyage | general rules |  |
| "The credit card for your onboard acc" | 13 | shows: "…"; removes: "…" | general rules |  |
| "The story" | 21 | fold closes; removes: "…" | general rules | 1 |
| "Ticket site ↗" | 46 | opens a new page: https://duckduckgo.com/static-pages/home-e | general rules | 5 |
| "Time" | 37 | a field value changes | general rules |  |
| "Train" | 142 | shows: "…" "…"; removes: "…" | general rules |  |
| "Train" | 34 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train · 1 h 24 min · leave by 5:10 p" | 5 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Train · 1 h 25 min · leave by 5:09 p" | 12 | already the current choice: nothing to change | general rules |  |
| "Train · 1 h 29 min" | 22 | already the current choice: nothing to change | general rules |  |
| "Train · 1 h 30 min · leave by 5:04 p" | 2 | lookup: helper/route; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Train · 1 h 7 min" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Train · 2 h 3 min · leave by 5:42 pm" | 2 | shows: "…" | general rules |  |
| "Train · 46 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train · 54 min · leave by 2:31 pm" | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Train · 8 min · leave by 12:00 pm" | 13 | already the current choice: nothing to change | general rules |  |
| "Train A4: Kiato → Piraeus · 2 h 37 m" | 5 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Train A4: Kiato → Piraeus · 2 h 46 m" | 1 | shows: "…"; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Train A4: Piraeus → Kiato · 2 h 31 m" | 6 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Train at" | 32 | a field value changes | general rules |  |
| "Train C1 + 1 change · 35 min · leave" | 24 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Train C10 · 48 min" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train C3 · 18 min" | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train R1 + 1 change · 38 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train R4 + 2 changes · 2 h 15 min" | 38 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train R5 + 2 changes · 2 h 13 min" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train R5 + 2 changes · 2 h 13 min" | 20 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Train R5 + 2 changes · 2 h 8 min" | 13 | already the current choice: nothing to change | general rules |  |
| "Tram · 29 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Tram Line 28, Brasile / Imbarchi Car" | 10 | lookup: helper/route; already the current choice: nothing to change | general rules |  |
| "Tram Line 28, Canottieri / Boccetta " | 2 | lookup: helper/voyage; already the current choice: nothing to change | general rules |  |
| "Tram Line 28, Municipio to Brasile /" | 12 | lookup: overpass.private.coffee/api/interpreter; already the current choice: nothing to change | general rules |  |
| "Tram Line 28, Municipio to Canottier" | 2 | lookup: helper/route; already the current choice: nothing to change | general rules |  |
| "Trevi Fountain" | 28 | screen: plan → guide; folds redrawn | general rules | 2 |
| "Trevi Fountain Must-see Frees little" | 1 | shows: "…" "…"; removes: "…" "…" | general rules |  |
| "Trip" | 148 | screen: plan → trip; closes menupanel cdpanel | general rules |  |
| "Trip" | 3 | screen: settings → trip; folds redrawn | general rules |  |
| "Trip name" | 131 | a field value changes | general rules |  |
| "Trip preferences" | 67 | screen: terms → settings; folds redrawn | general rules |  |
| "Tue Mar 2 · Athens 🚢 LEAVE BY all a" | 1 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Una caña, por favor OO-nah KAN-yah A" | 1 | speaks: Una caña, por favor | general rules |  |
| "Una mesa para dos OO-nah MEH-sah PAH" | 33 | speaks: Una mesa para dos | general rules |  |
| "Una mesa para dos OO-nah MEH-sah PAH" | 2 | speaks: Una mesa para dos | general rules |  |
| "Up to 30 minutes" | 9 | already the current choice: nothing to change | general rules |  |
| "Up to 30 minutes" | 3 | already the current choice: nothing to change | general rules |  |
| "Venetian harbor and Koules fortress" | 11 | screen: plan → guide; folds redrawn | general rules |  |
| "Venetian harbor and lighthouse" | 5 | screen: plan → guide; folds redrawn | general rules |  |
| "Vienna International Airport" | 2 | shows: "…"; removes: "…" "…" | general rules |  |
| "Views & nature" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Views & nature" | 3 | its mark changes | general rules |  |
| "Walk · 1 h" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 1 h 6 min" | 29 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Walk · 1 h 7 min" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Walk · 1 h 8 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 1 h 8 min" | 1 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Walk · 10 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 11 min" | 28 | already the current choice: nothing to change | general rules |  |
| "Walk · 11 min" | 8 | lookup: tiles.openfreemap.org/planet/#_#_pt/#/#/#.; lookup: tiles.openfreemap.org/planet/#_#_pt/#/#/#. | general rules |  |
| "Walk · 12 min" | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 12 min" | 1 | lookup: helper/route; already the current choice: nothing to change | general rules |  |
| "Walk · 12 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 13 min" | 27 | already the current choice: nothing to change | general rules |  |
| "Walk · 13 min" | 7 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 13 min" | 1 | already the current choice: nothing to change | general rules |  |
| "Walk · 13 min" | 1 | already the current choice: nothing to change | general rules |  |
| "Walk · 13 min" | 1 | lookup: helper/route; lookup: helper/transit | general rules |  |
| "Walk · 13 min" | 1 | lookup: helper/route; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Walk · 14 min" | 2 | lookup: helper/route; already the current choice: nothing to change | general rules |  |
| "Walk · 15 min" | 18 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Walk · 15 min" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 15 min" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 15 min" | 1 | lookup: helper/route; already the current choice: nothing to change | general rules |  |
| "Walk · 16 min" | 21 | already the current choice: nothing to change | general rules |  |
| "Walk · 16 min" | 37 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 16 min" | 1 | already the current choice: nothing to change | general rules |  |
| "Walk · 16 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 16 min" | 2 | lookup: overpass.private.coffee/api/interpreter; already the current choice: nothing to change | general rules |  |
| "Walk · 17 min" | 27 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules |  |
| "Walk · 17 min · leave by 3:28 pm" | 1 | already the current choice: nothing to change | general rules |  |
| "Walk · 18 min" | 14 | already the current choice: nothing to change | general rules |  |
| "Walk · 18 min" | 8 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Walk · 18 min" | 2 | lookup: helper/route; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Walk · 18 min" | 12 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/-#.#,#.#;-# | general rules |  |
| "Walk · 18 min" | 7 | already the current choice: nothing to change | general rules |  |
| "Walk · 18 min" | 2 | lookup: helper/route; already the current choice: nothing to change | general rules |  |
| "Walk · 19 min" | 10 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/-#.#,#.#;-# | general rules |  |
| "Walk · 19 min" | 2 | already the current choice: nothing to change | general rules |  |
| "Walk · 19 min" | 1 | already the current choice: nothing to change | general rules |  |
| "Walk · 20 min" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 20 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 20 min" | 2 | already the current choice: nothing to change | general rules |  |
| "Walk · 22 min" | 6 | already the current choice: nothing to change | general rules |  |
| "Walk · 23 min" | 10 | already the current choice: nothing to change | general rules |  |
| "Walk · 24 min" | 4 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 25 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 25 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Walk · 28 min" | 2 | folds redrawn; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Walk · 30 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 30 min" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 31 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Walk · 31 min · leave by 7:14 pm" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 32 min" | 25 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 33 min" | 6 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 33 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 33 min · leave by 3:12 pm" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 34 min" | 22 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 1 |
| "Walk · 34 min" | 10 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 34 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 35 min" | 53 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 35 min · leave by 9:55 am" | 3 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 40 min" | 27 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 41 min" | 13 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 41 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 42 min" | 26 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 44 min" | 3 | shows: "…"; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Walk · 45 min" | 11 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 45 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 47 min" | 23 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 48 min" | 1 | shows: "…"; lookup: overpass-api.de/api/interpreter | general rules |  |
| "Walk · 49 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 49 min" | 1 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 54 min" | 10 | shows: "…"; lookup: overpass.private.coffee/api/interpreter | general rules |  |
| "Walk · 54 min" | 2 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 55 min" | 45 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules | 4 |
| "Walk · 55 min · leave by 11:35 am" | 8 | shows: "…" "…" "…" (+# lines); removes: "…" "…" (+# lines) | general rules |  |
| "Walk · 59 min" | 27 | shows: "…"; lookup: overpass.private.coffee/api/interpreter | general rules | 1 |
| "Walking route in Google Maps" | 331 | lookup: overpass-api.de/api/interpreter; lookup: router.project-osrm.org/table/v#/driving/#.#,#.#;#.# | general rules | 5 |
| "Warm" | 8 | already the current choice: nothing to change | general rules |  |
| "What did you think? Anything to reme" | 74 | a field value changes; lookup: tiles.openfreemap.org/styles/positron | general rules |  |
| "What to have on you · 0 of 9 ready" | 28 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "What to look for" | 48 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "What we checked for this day 1 thing" | 2 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "What we checked for this day 2 thing" | 19 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "What we checked for this day All che" | 10 | fold opens; shows: "…" "…" "…" | general rules |  |
| "What's saved, day by day" | 9 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Wheelchair or scooter" | 9 | its mark changes; lookup: helper/route | general rules |  |
| "Wheelchair or scooter" | 3 | its mark changes | general rules |  |
| "When you leave Lisbon to go home" | 1 | the page scrolls | general rules | 1 |
| "Where do you want to go?" | 389 | shows: "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Wherever the plan says" | 6 | cursor in SELECT#cdWhere | general rules |  |
| "Wherever the plan says Palace of Kno" | 2 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Wherever the plan says Park Güell" | 4 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Wherever the plan says St Peter's Ba" | 1 | shows: "…" "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Which airport? Choose yours Barcelon" | 8 | shows: "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Which ferry terminal? Choose yours M" | 10 | shows: "…"; removes: "…" "…" | general rules |  |
| "Which place? Choose yours Moll Adoss" | 10 | shows: "…" "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Which port? Choose yours Moll Adossa" | 4 | shows: "…"; removes: "…" "…" | general rules |  |
| "Which station? Choose yours Barcelon" | 8 | shows: "…"; removes: "…" "…" (+# lines) | general rules |  |
| "Works of Antoni Gaudí - UNESCO World" | 7 | opens a new page: https://whc.unesco.org/en/list/#/?__cf_chl | general rules |  |
| "wovenleafapps@gmail.com" | 26 | hands over to the phone's mail app: mailto:wovenleafapps@gma | general rules |  |
| "Young kids or a stroller" | 9 | its mark changes | general rules |  |
| "Young kids or a stroller" | 3 | its mark changes | general rules |  |
| "Your data" | 67 | screen: terms → settings; shows: "…" "…" "…" | general rules |  |
| "Your days: 4 days" | 12 | fold opens; shows: "…" "…" "…" (+# lines) | general rules |  |
| "Your guide's voice" | 8 | already the current choice: nothing to change | general rules |  |
| "Your journal" | 24 | fold opens; shows: "…" "…" "…" | general rules |  |
| "Your journal · ★" | 12 | fold closes; removes: "…" "…" (+# lines) | general rules | 8 |
| "Your journal · ★★" | 15 | fold closes; removes: "…" "…" (+# lines) | general rules | 10 |
| "Your journal · ★★★" | 14 | fold closes; removes: "…" "…" (+# lines) | general rules | 11 |
| "Your journal · ★★★★" | 15 | fold closes; removes: "…" "…" (+# lines) | general rules | 12 |
| "Your journal · ★★★★★" | 14 | fold closes; removes: "…" "…" (+# lines) | general rules | 9 |
| "Your trip ready for offline on this " | 14 | shows: "…"; removes: "…" | general rules |  |
| "Zanca Palace" | 2 | screen: plan → guide; folds redrawn | general rules |  |
| "Zoom in" | 55 | (nothing) | general rules | 38 |
| "Zoom out" | 54 | shows: "…"; removes: "…" | general rules | 35 |
| "Γειά σας YAH-sas Hello (polite) ▶" | 8 | speaks: Γειά σας | general rules |  |
| "Ευχαριστώ ef-khah-ree-STOH Thank you" | 9 | speaks: Ευχαριστώ | general rules |  |
| "Καλημέρα kah-lee-MEH-rah Good mornin" | 9 | speaks: Καλημέρα | general rules |  |
| "Ναι / Όχι neh / OH-hee Yes / No ▶" | 7 | speaks: Ναι / Όχι | general rules |  |
| "Παρακαλώ pah-rah-kah-LOH Please / Yo" | 8 | speaks: Παρακαλώ | general rules |  |
| "Πόσο κάνει; POH-soh KAH-nee How much" | 9 | speaks: Πόσο κάνει; | general rules |  |
| "Στην υγειά μας! steen ee-YAH mas Che" | 9 | speaks: Στην υγειά μας! | general rules |  |
| "Τον λογαριασμό, παρακαλώ ton loh-gha" | 8 | speaks: Τον λογαριασμό, παρακαλώ | general rules |  |
