"""Balance check for Snabits (game-design-review skill, 29 Nov 2026). Edit the tables at the bottom, then run: python balance_check.py"""
import random
from itertools import combinations

def ev(outcomes, cap=None):
    """outcomes: list of (probability, value). cap: most value that can count, e.g. the target's remaining HP."""
    total_p = sum(p for p, _ in outcomes)
    assert abs(total_p - 1) < 1e-9, f"probabilities add to {total_p}, not 1"
    return sum(p * (min(v, cap) if cap is not None else v) for p, v in outcomes)

def at_least_once(p, tries):
    return 1 - (1 - p) ** tries

def monte_carlo(trial, runs=200_000, seed=1):
    rng = random.Random(seed)
    return sum(trial(rng) for _ in range(runs)) / runs

def value_sums(options, weights):
    return {name: sum(weights[t] * lvl for t, lvl in traits.items()) for name, traits in options.items()}

def dominated(options, cost=None):
    hits = []
    for a, b in combinations(options, 2):
        for x, y in ((a, b), (b, a)):
            tx, ty = options[x], options[y]
            if all(tx[t] >= ty[t] for t in tx) and any(tx[t] > ty[t] for t in tx):
                if cost is None or cost[x] <= cost[y]:
                    hits.append(f"{x} beats {y} on every trait" + (" at the same or lower cost" if cost else ""))
    return hits

if __name__ == "__main__":
    # Treasures on one full deep expedition. Counts per map are the average of 180 maps (12 regions x 15 seasons):
    # 0.99 hidden relic rooms (40% treasure each), 1.26 chests on the last floor (15%), 0.77 stone-chest events (25%).
    def trip(rng):
        n = 0
        for count, p in ((0.99, 0.40), (1.26, 0.15), (0.77, 0.25)):
            k = int(count) + (1 if rng.random() < count % 1 else 0)
            n += sum(rng.random() < p for _ in range(k))
        return n
    print("Treasures per full trip (guardian's first clear not counted):", round(monte_carlo(trip), 2))
    print("Chance of at least one treasure on a full trip:", round(monte_carlo(lambda r: 1 if trip(r) else 0), 2))
    # Camera hunts: a close scan's chance to bring the hunted Snabit out, after 0, 1 and 2 wrong fights (huntOdds in hunts.js)
    for misses in range(3):
        hot, warm = min(0.85, 0.3 + 0.2 * misses), min(0.4, 0.1 * misses)
        print(f"Hunt after {misses} misses: hot scan {hot:.2f}, warm scan {warm:.2f}, three warm scans in a row {at_least_once(warm, 3):.2f}")
    # Team size on a deep expedition, scored on each trait (higher is better for the player), after the 29 Nov 2026 change:
    # fewer patrols for a small team (5 / 7 / 8 a trip) and the League paying 1.3x solo, 1.15x for two.
    # food: rations per night (fewer is better), backup: Snabits left to fight after a loss, carry: pack slots,
    # pay: the League's share, quiet: fewer patrols to fight
    teams = {"Solo": {"food": 3, "backup": 1, "carry": 1, "pay": 2.6, "quiet": 3}, "Two": {"food": 2, "backup": 2, "carry": 2, "pay": 2.3, "quiet": 2},
             "Three": {"food": 1, "backup": 3, "carry": 3, "pay": 2, "quiet": 1}}
    print("Team value sums:", value_sums(teams, {"food": 0.1, "backup": 2, "carry": 1, "pay": 2, "quiet": 1}))
    print("Team dominance:", dominated(teams) or "none")
