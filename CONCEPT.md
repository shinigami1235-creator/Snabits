# Snabits concept

Written 29 Nov 2026 with the game-concept skill, for a game that already plays. Snabits has grown a lot of systems since it started, so this pins down what it is for and what to test first. Anything marked assumed is Claude's guess and waits for Gid.

**Problem statement:** Make a game that gives phone players the feeling that something they photographed in their own room became a creature they raise, fight with and take into the unknown, within one developer building with AI, a browser game on GitHub Pages played on a phone and checked on a laptop.
**Assumed limits loosened:** "Monster Rancher with photos instead of CDs" was the starting solution. The problem underneath it is making the ordinary world feel full of hidden creatures, which is why the Snaboscope, camera hunts and colour eggs matter more than the ranch weeks copied from MR2.
**Worked when:** a first-timer scans a second thing on their own to see what comes out, and plays a second week without being asked.

**Essential experience:** I pointed my phone at something in my room and it turned into my Snabit.

| Part of the experience | Essential? | How the game carries it |
|---|---|---|
| The photo's colours become the Snabit | Essential | the scan reveal with the colours read out; the family, element and mark taken from the photo |
| Finding things nobody told you about | Essential | colour eggs and costumes that are never explained; Pattern Stones in expeditions |
| Raising it week by week | Essential | drills, food, likes and dislikes, loyalty that changes how it obeys |
| Fights you can win with a weaker Snabit | Essential | turn-based duels with reach and position; the face-off card |
| The cosy home and petting | Incidental (Gid, 29 Nov 2026) | the barn, petting and play |
| The Rift story | For the competitive players, while kids get the casual raising (Gid, 29 Nov 2026) | Helena's pages, Walt's guilt, Rook's mother |
| Collecting all 96 families | Incidental | the Bestiary and the colour atlas |

**Toy:** pointing the Snaboscope at things to see what each one makes. It's fun with no goal, which is the best sign the game has. Tested yet: by Gid only, never with a first-timer.

**Theme:** the ordinary world is full of hidden life, and what you notice decides what you find. Its opposite is the League, which keeps regions closed until a ranch proves itself, and that pull between curiosity and permission runs through the cups, the permits and Victor's seat on the board.

**Player:** 10 to 35 (Gid, 29 Nov 2026), plays on a phone in 5 to 15 minute sessions (assumed), already plays Pokémon GO or a Pokémon game, and some remember Monster Rancher. Kids come for the casual raising and the competitive players for the Rift, the cups and the Battle Tower.
**Built from:** Pokémon, Final Fantasy and Monster Rancher, combined so it feels familiar while playing its own way (Gid, 29 Nov 2026).
**Main type:** explorer | **Second type:** achiever (grades, cups, the Battle Tower) | **Strongest pleasures:** discovery, possibility, fantasy, challenge | **Unusual pleasure:** my photo became this monster

**Tetrad:** mechanics: scan, raise, duel, expedition / story: the League, the Rift and two missing explorers / aesthetics: soft chibi Snabits, wood and parchment UI, own move animations for every family / technology: one HTML page with plain JS, the camera, localStorage saves, friend fights over PeerJS. All four point at the essential experience, with the camera as the one only this game has.

**Hooks:** question: what will this thing make? / problem: how do I beat a stronger Snabit, and what's behind this region's gate? / surprise: a colour egg, a costume, a mythic stone, a Snabit that disobeys / value: bits buy upgrades and supplies; treasures extend prime and raise stats; stones unlock specials.

**Hidden rules and where the player sees their result:** loyalty shows when the Snabit disobeys in a fight; likes and dislikes show as a heart on the drill and Josie's line; personality only changes stat growth by 10% and shows nowhere except Dr. Ines's growth read (see STORY/CAST.md); colour eggs show only when one hatches.

**Filters:**

| Filter | Score | Reason |
|---|---|---|
| Feels right to Gid | Pass | he keeps pushing it further and has rebuilt fights twice to get them right |
| The player likes it | Shaky | testers aged 30 to 35 found the designs cute and 25 to 30 liked the picture concept; nobody has been watched playing yet |
| Holds up under steps 2 to 7 | Pass | every essential part has at least two ways the game carries it |
| New enough | Pass | testers aged 25 to 30 called the picture concept unique and interesting; the stores still weren't searched |
| Can be explained in one sentence and one screenshot | Pass | "Monster Rancher with your phone camera" and the scan reveal |
| Can he build it | Shaky | 96 families with their own animations, fights rebuilt twice and a growing list of modes; every new mode adds testing he can't do alone |
| Kid-safe (project filter) | Pass | art rules are in place; the horrors are friendly with myth reasons |
| Playtesters enjoy it | Shaky | reactions to the look and the idea are good; a played session hasn't been logged yet |

**Top risks and first tests:**

| Risk | Test question | Cheapest prototype | Time box |
|---|---|---|---|
| A first-timer drowns in systems before the toy lands | Does a first-timer scan twice and finish their first week inside 15 minutes without help? | the current build with the playtest log, one session | 1 hour |
| The turn-based duel only feels good to Gid | Do first-timers use steps and reach, or only Attack and Wait? | the duel_pick events in the log over 5 fights | 1 hour |
| Money stops mattering by mid-game | Does a ranch run out of things to buy before grade B? | balance.py plus deep expedition pay (REVIEW.md) | half a day |

Run the first one first, since a first-timer who stalls before the second scan makes the other two questions moot.

**Worth it:** months already in, and it's the one game of his built around something only a phone can do. Comparable games and their review counts weren't looked up this time.

**Confirmed by Gid, 29 Nov 2026:** the age band, the cosy home as incidental, and the Rift story as the competitive players' part while kids get the casual raising.
**Still assumed:** the 5 to 15 minute session length.
