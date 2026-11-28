# Snabits playtests

## Plan 29 Nov 2026, build 63e5443 (turn-based duels on)

**Kind of test:** a playtest of the experience. Bugs and button sizes are a different test.

**Questions:**
1. Does a first-timer see that the photo's colours decide the Snabit without being told? (Claude's prediction: most do by their second scan.)
2. Does a first-timer scan a second thing on their own within 5 minutes? (Claude's prediction: yes.)
3. In their first five duels, do they use steps and reach, or only Attack and Wait? (Claude's prediction: Attack and Wait for the first two fights, steps after a move says "Nothing in reach".)
4. Where do they stop on their own in the first 20 minutes? (Claude's prediction: the first week of drills, at the info page.)
5. With a grade C save, do they take three Snabits on every expedition? (Claude's prediction: yes, every time, see REVIEW.md.)

Gid, swap these predictions for your own before the first session, since a surprise only shows against what you expected.

**Testers:**
- Two or three first-timers who play Pokémon GO or a Pokémon game: questions 1 to 4.
- One player who knows Monster Rancher: question 5, from a grade C save.
- Gid himself: only to check the build works before each session.

**Where:** in person where possible, since the face shows when they get lost. A remote tester sends a screen recording with their voice.

**Logging:** prototype/playtest-log.js keeps a log in the browser while they play. Ctrl+Shift+L saves it on a laptop, and opening the game with `#playtest` at the end of the link shows a Save log button for a phone.

| Event | Answers |
|---|---|
| new_snabit (family, element, special) | 1, 2 |
| wild_scan (foe, hunt) | 2 |
| menu, info, notice_board | 4 |
| drill, rest, week_end (week, grade, level, bits) | 4 |
| fight_start, fight_end (title, winner, turns, HP left) | 3 |
| duel_pick (move or step, range) | 3 |
| deep_pick, deep_start (region, team size, packed), deep_end (bits earned) | 5 |
| cup_start, cup_end (place) | 4 |
| quit | 4 |

Read the files with `python tools/playtest_summary.py <folder>`.

**Speech v1:** "This is an early version of a game I'm making. When something is confusing, that's the game's fault. Play however you like, and I'll stay quiet until you're done."

**Interview, straight after:**
- This game has problems I can't see. Help me find them.
- What were your three least favourite moments? Your three favourite?
- Were any parts boring? Which?
- What decides what Snabit you get?
- Would you play another week right now?

**Form, each item terrible, pretty bad, so-so, good, excellent:** the first scan; your Snabit; the first fight; the ranch weeks; the menus; wanting to play again. Note the tester's age band and the games they play.

**Interest curve:** give them this list and ask them to draw how interested they were through it: title, first scan, the Snabit hatching, the ranch, first drill, first fight, first cup or wild fight, stopping.

**Message for a remote tester:**

Hi! I'm making a phone game called Snabits, where your camera finds little monsters hidden in the things around you. Could you play it for 20 minutes on your phone? Open this link: <link>#playtest. Record your screen with your voice on while you play, and say whatever comes to mind. When you stop, tap Save log at the bottom left and send me the file it saves along with the recording.

## Results

### Early reactions, reported by Gid on 29 Nov 2026 (before this plan)

| Finding | Saw / said | How many | Severity | Change | Retest |
|---|---|---|---|---|---|
| Testers aged 30 to 35 found the Snabit designs quite cute | said | some | good news | keep the art direction | question 1 sessions |
| Testers aged 25 to 30 found the picture concept unique and interesting | said | some | good news | keep the scan as the hook | question 2 sessions |

These are what people said about the look and the idea. Nobody has been watched playing yet, so the five questions above are still open.
