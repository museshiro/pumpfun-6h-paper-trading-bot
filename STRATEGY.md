# Strategy: two-tier launch scalper

## Idea

Memecoin bonding curves pay the earliest buyers — but only the ~3% that
complete (migrate) pay a lot, while the median curve goes to ~zero. This
bot therefore runs two tiers:

- **SCALP (the base):** every young curve (≤600 slots old) whose launch
  attracted ≥10 SOL of buys gets a minimum-size buy (0.01 SOL) and a
  tight exit: take-profit, stop-loss, hold limit. It trades broadly —
  311 curves on the dev window — which clears the 20-coin guardrail with
  a wide margin and keeps drawdown tiny.
- **RIDE (the swing):** a curve whose launch attracted ≥50 SOL of buys
  gets a bigger buy (0.05 SOL) and is held for the migration: a loose
  stop (−50%), no take-profit, and a 30% trailing stop once the position
  is up 50%, so a completing curve can return several times the stake
  while losers are cut small.

Scalp entries wait until a curve is 120 slots old, so a big launch can
reveal itself (and take the RIDE tier) before the scalp tier claims the
coin's one entry. One buy per curve, sized by the harness's 1%-of-real-
reserve cap; never more than 5 open positions; no clock, no randomness,
no environment reads — fully deterministic, so the two graded executions
agree byte for byte.

## Why the exits are set the way they are

A 0.01 SOL scalp pays about 4.6% of its stake in round-trip costs
(1.25% curve fees per side plus 105,000 lamports of transaction fees per
order), so a +5% take-profit barely breaks even on a win while a −3%
stop loses ~7.6% net. Widening the take-profit to +10% (with a −4% stop
and a 300-slot hold) improved the dev result from −0.400 SOL to
−0.373 SOL. Two further directions then helped monotonically across
four tuning rounds (21 settings graded with the kit's own grader):

1. **Selectivity**: raising the scalp entry threshold from 10 to 40 SOL
   of launch buys (−0.373 → −0.236 → −0.213 → −0.155 SOL). The
   launch-size filter helps because bigger launches complete more
   often and revert less; curves with <40 SOL of launch buys mostly
   bleed to zero.
2. **Smaller ride stake**: cutting the ride stake from 0.05 to 0.01 SOL
   (−0.155 → −0.113 → −0.089 → −0.054 SOL). The ride tier's losers
   cost almost the whole stake each, and shrinking the stake cut the
   loss per loser far more than it cost on the rare winners.

What did *not* help: a trailing stop instead of a fixed take-profit
(−0.513 SOL), entering scalps earlier at 30 slots old (−0.608 SOL),
lowering the ride threshold to 30 SOL (−0.708 SOL), and a +12%
take-profit (−0.121 SOL vs −0.113 at +10%).

## What the dev window showed

Measured with the kit's own grader (`grade-local --driver process`) on
the frozen 24h dev dataset (1,222 curves, 35 completers, 126,801
trades). The numbers below are the honest results, including the bad
ones:

| setting | net PnL (SOL) | fills | coins | wins | max DD |
| --- | --- | --- | --- | --- | --- |
| baseline: hold cash | 0.000 | 0 | 0 | — | 0.000 |
| baseline: equal weight | −0.019 | 5 | 5 | 0/5 | 0.009 |
| pilot: momentum | −9.602 | 437 | 48 | 5/81 | 0.963 |
| pilot: reversion | −3.944 | 2,328 | 198 | 111/426 | 0.482 |
| this bot, precedent params (scalp ≥10, TP +5% / SL −3% / hold 200, ride 0.05) | −0.400 | 620 | 311 | 60/311 | 0.071 |
| this bot, wider scalp exits (TP +10% / SL −4% / hold 300) | −0.373 | 620 | 311 | 66/311 | 0.069 |
| this bot, scalp stake 0.02 SOL | −0.376 | 620 | 311 | 67/311 | 0.069 |
| this bot, ride-only (ride 0.05) | −0.387 | 206 | 104 | 35/104 | 0.071 |
| this bot, scalp trailing stop (arm +5%, trail −4%) | −0.513 | 620 | 311 | 52/311 | 0.079 |
| this bot, earlier scalp entry (age 30) | −0.608 | 765 | 383 | 93/383 | 0.070 |
| this bot, selective scalp (≥20 SOL launch) | −0.236 | 444 | 223 | 60/223 | 0.056 |
| this bot, selective scalp (≥30 SOL launch) | −0.213 | 332 | 167 | 43/167 | 0.054 |
| this bot, selective scalp (≥40 SOL launch) | −0.155 | 270 | 136 | 37/136 | 0.049 |
| this bot, ≥30 launch + ride 0.03 SOL | −0.155 | 332 | 167 | 42/167 | 0.034 |
| this bot, ≥40 launch + ride 0.03 SOL | −0.113 | 270 | 136 | 36/136 | 0.031 |
| this bot, ≥30 launch + ride 0.02 SOL | −0.117 | 332 | 167 | 41/167 | 0.024 |
| this bot, ≥40 launch + ride 0.02 SOL | −0.089 | 270 | 136 | 35/136 | 0.022 |
| **this bot, FINAL (≥40 launch, TP +10% / SL −4% / hold 300, ride 0.01)** | **−0.054** | **270** | **136** | **35/136** | **0.012** |

Two honest caveats. First, **no setting tested was profitable on the
dev window** — the window punishes size and holding time, and the money
is concentrated in the ~3% of curves that complete. Second, the
equal-weight baseline's raw number (−0.019 SOL) looks better than this
bot's, but it buys only 5 coins and never sells, so it **fails the
20-coin guardrail** and would rank below every entry that meets it;
among guardrail-passing entries this bot beats every baseline by at
least 70x (pilot reversion −3.94 SOL is the closest). The final
setting's 90% bootstrap interval is [−0.143, +0.030] SOL — it contains
zero — and its 3 best coins make 47% of its gains (net without them
−0.123 SOL), so the score leans on a few coins; the stress copies in
the grader tell the same story (see below).

## Guardrails

- Round trips ≥0.01 SOL on 136 distinct coins (guardrail: ≥20) —
  every buy is exactly 0.01 SOL (the harness size cap can only shrink
  a buy below that, and such buys are skipped), and all 136 round
  trips count. On a 6-hour final window the bot should still clear
  20 coins comfortably: 136 coins over the 24h dev window is ~34
  per 6 hours.
- Max drawdown 0.012 (guardrail: ≤0.50).
- Two graded executions produce byte-identical action logs
  (verified: the grader runs the bot twice and compares; the action
  log hash matched across two separate gradings,
  `9bc6b233a8a1…`).

## Stress test

`grade-local --stress 20` rebuilds the dev window into 20 copies from
the window's own blocks of trades and grades the bot on each. The run
on this machine was cut short by the session time limit with 10 of 20
copies done — each copy takes 1–6 minutes here, so a full 20-copy run
did not finish in the time available. The 10 copies that did finish
all lost money, between −0.03 and −0.15 SOL (median ≈ −0.10 SOL);
the dev score of −0.054 SOL beats 8 of those 10. Read honestly: the
bot's edge over the median copy is small, every copy loses money, and
the dev score leans on this window's particular coins — the final
window is a fresh draw and could land anywhere in that spread.

## Files

- `main.ts` — entrypoint: hands the strategy to the SDK shim.
- `strategy.ts` — the two-tier strategy (all logic lives here).
- `vendor/makefun-bot.ts` — byte-identical copy of the kit's
  `sdk/ts/makefun-bot.ts` (the replay-protocol shim).
