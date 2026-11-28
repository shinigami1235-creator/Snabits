# Snabits cast

The design view of the cast, written 29 Nov 2026 with the game-cast skill. Names, canon and lines stay in STORY/WORLD.md and STORY/REGISTRY.md, and this file only covers what each character and Snabit does in the design. Anything marked proposed waits for Gid's yes.

## Gaps

Gid answered all six on 29 Nov 2026 and they're built. What's left open:

1. **Mr. Pell's name** is a proposal. Gid said yes to a League clerk who resents the ranch and hasn't seen the name.
2. **Nora and Helena.** Nora's grade C and S lines don't mention Helena, since the web line saying she knew her is still a proposal.
3. **Victor and the final threat** are still holes in WORLD.md.

## Jobs

| Job | Character | Second job | Notes |
|---|---|---|---|
| Tutor | Josie | keeps the ranch running and holds the loan | Gid kept her as the teacher on 18 Nov 2026 |
| Guide | Walt | expedition warnings; the hidden guilt of the last Rift trip | has the most jobs in the cast |
| Rival | Rook | wants his mother back | changes the most over the story |
| Quest givers | Nora, Walt, Dr. Ines, Benji, Mira (notice board hunts) | each has a main job in town | |
| Shopkeeper | Nora | buys relics | |
| Science and secrets | Dr. Ines | reads the Pattern Stones and the Rift signal | |
| Comic relief | nobody | | still open |
| Someone to protect | Josie's ranch | | the loan makes it real |
| Someone to resent | Mr. Pell (name proposed), the League's permit clerk | | built 29 Nov 2026: speaks on the pack screen where the permit is paid |
| Minions | wild Snabits and patrols | | |
| Mid bosses | guardians, lairs, Rook's team | | |
| Final threat | Victor (proposed) and whatever is at the Rift's heart | | a hole in WORLD.md |

## Traits

The Snabits are generated units, so this covers the traits every Snabit can draw.

| Trait | What it is | Where it shows | Trait check result |
|---|---|---|---|
| Personality (8) | a stat growing 10% faster and another 10% slower, plus one behaviour each (below) | duels, drills, praise and scolding, cups, expeditions and the ranch idle | changes behaviour since 29 Nov 2026 (`persOf` in monster.js, checked by tools/tests/audit/persona.py) |
| Likes and dislikes | one meal, drill or fights it loves and one it hates | heart on the drill, its reaction, better or worse results | changes behaviour |
| Loyalty | from care and praise | disobeys in fights below 40 | changes behaviour |
| Raised style | spoiled, strict or balanced, from praise and scolding | the info page; Mega forms branch on it | changes behaviour |
| Ability | one per family or element | in every fight, with the duel wording | changes behaviour |

Each personality's behaviour, built 29 Nov 2026 after Gid picked the full list:

| Personality | Behaviour |
|---|---|
| Bold | steps forward on its own in a duel when the player takes more than 7 seconds to pick; walks out in front of the leader on expeditions |
| Calm | stress from drills, trips, missions and expeditions is 20% lower; sits down more often in its idle |
| Hasty | its Speed gauge fills 8% faster; the quickest walker in the party and runs laps in its idle |
| Careful | 20% more likely to sense a trap, and it's the one who points it out; hangs back in the party |
| Cheerful | a scolding costs it no stress or affection; hops about in its idle |
| Gloomy | drills 15% worse the week after a cup loss and mopes more that week; the droopy idle |
| Proud | the drill after praise gains 10% more and the drill after a scold 10% less; stands with its chin up (the new proud pose) |
| Timid | ignores calls half as often again when loyalty is under 40; walks at the back of the party |

## Web

| From | To | What they think and why | Flag in the registry |
|---|---|---|---|
| Josie | Victor | owes him 30,000 bits and won't let him have her mother's notes | the loan |
| Victor | Josie | a loan she can't pay gets him the land and the notes | proposed |
| Rook | the player | a rival to beat, and later the one who might reach his mother | rival meetings |
| Rook | Victor | does what his father wants, until the Legend Cup | proposed |
| Walt | Helena | came back from the Rift without her and never says so | proposed |
| Walt | the player | the first ranch he's trusted with the Rift since | permit lines |
| Dr. Ines | Walt | proposed: doesn't believe his story of the last trip, since the signal readings don't match it | none yet |
| Nora | Josie | proposed: knew her mother and quietly keeps prices low for the ranch | none yet |
| Benji | Dr. Ines | wants her to let him run a reading on his own, and she does from grade C | `townTier()` |
| Mira | Rook | calls Rook like the favourite since the Grand Ranch sponsors the cups, until the ranch reaches grade C | `townTier()` |
| Mr. Pell | the ranch | thinks the permits belong to the Grand Ranch's teams, and admits he was wrong at grade S | `townTier()` |

## Status

| Pair | Who is higher, where | How it shows | Reversal event |
|---|---|---|---|
| Josie and Victor | Victor everywhere, while the loan stands | Josie's short lines when he's mentioned | paying off the loan (proposed scene) |
| Rook and the player | Rook at grade E | Rook's cup lines | the first cup the player beats him in |
| Walt and the player | Walt on every trip | Walt gives the orders | grade A, when Walt admits he turned back |
| Dr. Ines and Benji | Dr. Ines in the lab | proposed: Benji fidgets and talks fast around her | proposed: a reading Benji gets right that she got wrong |

## Change

| Character | Grade E | Grade C | Grade S | What the player sees |
|---|---|---|---|---|
| Josie | worried about the loan | proposed: finds her mother's pages | proposed: decides what she wants from the Rift | her lines only |
| Walt | a cheerful guide | the pages disagree with him | tells the truth about the last trip | his lines |
| Rook | a rival | sent after the stones | the Legend Cup choice | his team and lines |
| Nora | a friendly shopkeeper | says half the town talks about the ranch | has the ranch's cup photo behind her counter | her greeting |
| Dr. Ines | runs every reading | notes the grade | says the League asks her how the ranch trains | her lab greeting |
| Benji | wants to run a reading | runs readings with Dr. Ines checking | runs all of them | his Freezer line and who gives the reading |
| Mira | calls Rook the favourite | calls a Rook match a toss-up | calls the player's Snabit the favourite | her match intros |
| Mr. Pell | resents the ranch's permits | grudging | admits he was wrong | his line on the pack screen |
| A Snabit | Bit | Byte | Mega, branching on how it was raised | its body, size and Mega form |

## Player character

The player never appears on screen, so the Snabits carry the projection. The player names each Snabit now (built 29 Nov 2026: Josie asks after a scan, a first hatch or a fusion, and the info page has Rename), and faces that change with mood and HP, which the chibi Snabits already show in fights and on the ranch.
