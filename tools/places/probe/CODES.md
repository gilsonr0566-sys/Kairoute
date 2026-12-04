# Wikidata codes used by the sight rules (read Dec 4, 2026)

Read by `tools/places/kind-probe.mjs` on GitHub run 47244276372 (the cloud machine cannot reach Wikidata). Labels are Wikidata English labels.

## Codes added to the helper (worker/worker.js SIGHT_KINDS)
- Q2385804 = educational institution
- Q1244442 = school building
- Q728937 = railway line
- Q2516436 = transportation system
- Q2806437 = transport service
- Q142031 = funicular

## Looked at, covered or not used
- Q19844914 = university building (under Q1244442 school building)
- Q38723 = higher education institution (under Q2385804 educational institution)
- Q12284 = canal and Q924286 = transport network (not used, see below)

## The known cases

- Q17650211 = Netley Castle: instance of Q23413 = castle, Q1785071 = fort
- Q214654 = Sorbonne: instance of Q38723 = higher education institution, Q1244442 = school building
- Q83259 = École Normale Supérieure: instance of Q43229 = organization, Q135436 = école normale supérieure
- Q1189954 = Mines ParisTech: instance of Q847027 = grande école, Q1663017 = engineering school
- Q859363 = Paris Institute of Political Studies: instance of Q43229 = organization, Q847027 = grande école, Q875538 = public university, Q1542938 = grand établissement, Q96888669 = academic publisher
- Q999763 = University of Paris 1 Pantheon-Sorbonne: instance of Q875538 = public university, Q3551775 = university in France
- Q161741 = 1st arrondissement of Paris: instance of Q702842 = municipal arrondissement of France, Q4286337 = city district
- Q497844 = Marmaray: instance of Q728937 = railway line, Q15141321 = train service, Q124130081 = commuter rail network; state of use Q55654238 = in use

Netley Castle: Wikidata says only castle and fort (no state of use, no use). The English encyclopedia opening lines say it was "converted into nine residential flats". Of 2,207 saved places with English articles, the home-now words match Netley Castle alone.

Canals are a transport network in Wikidata (Q12284 canal is under Q924286), so the network code is NOT used: the Grand Canal stays a sight.

The Ecole Normale Superieure, Mines ParisTech, Sciences Po, Paris 1 and the 1st arrondissement were already refused by the app's rules whenever the helper sent their facts; they reached saved test trips because those guides were saved without facts (PR 270 keeps the facts with saved guides).
