# Snabits review: the expedition economy and team choice before any balance work

Written 29 Nov 2026 with the game-design-review skill. Gid gave no new complaint this time, so this is the check the skill runs before balance work on loot, odds and currency, aimed at the parts built most recently: deep expeditions, treasures, hunts and the team-size choice.

**Stretch:** grade C onwards, a deep expedition from packing to the League's pay | **Evidence:** read deep.js, deep-pack.js and hunts.js; 180 generated maps (12 regions, 15 seasons each) counted for treasure spots; tools/balance_check.py run on those counts; the money figures from docs/AUDIT-2026-11.md (balance.py, 39 lives, run before expeditions and duels existed); one full expedition from deep.py paid 4,200 bits.

| Symptom | Cause | Element | Lens | Change | Checked by script or guess | Effort | How to test it |
|---|---|---|---|---|---|---|---|
| Going alone or as two is never the right call | Rations cost 30 bits against about 4,200 bits of pay, so fewer mouths saves nothing that matters, while three Snabits carry more and have backup in fights. Three beats two and two beats solo on every trait | Mechanics | #32 dominant strategy, #33 triangularity | Make a small team the risky big-reward option: patrols on each floor scale with team size (solo 1, 2, 2; two 2, 2, 3; three 2, 3, 3 as now), and the League pays 1.3 times for a solo trip and 1.15 times for two | Script: the dominance check finds three beats both others on every trait | Small | Rerun the dominance check with the new pay and patrols, then log team size on expeditions in the playtest |
| Bits pile up with nothing left to buy | A life ends with a median of 47,775 bits unspent, and that was before expeditions, which pay about 3,600 a trip after supplies | Mechanics | #46 economy, #5 value | A sink that keeps paying back: Nora's back room with one rare thing a week (a costume piece, a lantern that lasts all trip, a ration pack) at 2,000 to 6,000 bits | Guess | Medium | balance.py with the shop added: bits in hand at week 100 should fall under 10,000 |
| Star shards can pile up forever | A full trip gives 0.78 treasures on average and 60% of trips give at least one. Amber stops at three per Snabit while Star shards have no limit, at +5 to all six stats each | Mechanics | #28 expected value | Cap Star shards at three per Snabit the way amber is | Script: 0.78 treasures a trip, a quarter of them shards | Small | A life in balance.py with expeditions every 4 weeks: stats from shards stay at or under 15 each |
| A Snabit's personality does nothing anyone sees | The eight personalities only change stat growth by 10% up and down | Story | #77 traits | See STORY/CAST.md: give each personality one behaviour in drills, fights and expeditions | Trait check | Medium | Two Snabits with different personalities side by side: can a first-timer tell them apart? |

**Do first:** make a small team the risky big-reward option, with patrols scaled to team size and the League paying 1.3 times for a solo trip and 1.15 times for two.

**Done 29 Nov 2026 (Gid picked it):** patrols per floor are now 1, 2, 2 for a solo trip, 2, 2, 3 for two and 2, 3, 3 for three (DEEP_PATROLS in deep.js), and the League pays 1.3 times for a solo trip and 1.15 times for two (DEEP_SHARE). Rerun of the team check with the new pay and patrols: sums 11.5, 12.8 and 14.1, and no team beats another on every trait.

**Done 29 Nov 2026, the bits sink (Gid picked all four):** Nora's back room sells one treasure a week at its full price (5,000 to 10,000 bits), the barn has three new upgrades (Bookshelf 4,000, Fish tank 5,000, Feather quilt 6,000), every deep trip needs a League permit (500 bits at grade D up to 2,500 at S, plus 500 in the Rift), and fusion costs 3,000 bits and a growth reading 800.

**Done 29 Nov 2026, Star shards (Gid picked smaller each time):** the first shard a Snabit uses gives +5 to every stat, the second +3, the third +2 and every one after +1. The count and the amber count are saved with the Snabit now (KEEP in game.js), since amber's limit of three used to reset on a reload.

**Done 29 Nov 2026, personalities:** each one now changes what the Snabit does. The list is in STORY/CAST.md, and tools/tests/audit/persona.py checks every behaviour.

**Leave alone:**
- The duel family balance (41 to 56% for every family in the duel sim).
- The hunt odds. A close scan's chance climbs from 30% to 50% to 70% after each wrong fight, which feels fair without making the clues pointless.
- Grade pacing. Grade S is reachable in a normal lifespan, at a median of week 132.
- Every move and ability lining up with the duel rules (checked the same day, see claude/snabits-duel.md).

**Numbers:**

```
Treasures per full trip (guardian's first clear not counted): 0.78
Chance of at least one treasure on a full trip: 0.6
Hunt after 0 misses: hot scan 0.30, warm scan 0.00, three warm scans in a row 0.00
Hunt after 1 misses: hot scan 0.50, warm scan 0.10, three warm scans in a row 0.27
Hunt after 2 misses: hot scan 0.70, warm scan 0.20, three warm scans in a row 0.49
Team value sums, rations weighted by what they cost against the pay: {'Solo': 7.3, 'Two': 10.2, 'Three': 13.1}
Team dominance with rations at 30 bits against ~3,000 bits of pay: Two beats Solo, Three beats Solo, Three beats Two on every trait
```

Map counts behind the treasure figure: 0.99 hidden relic rooms a map (40% treasure each), 1.26 chests on the last floor (15%) and 0.77 stone-chest events (25%). The script is in tools/balance_check.py.
