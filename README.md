# Pump.fun 6-Hour Paper Trading Bot

[![make.fun](https://make.fun/badge/u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05.svg)](https://make.fun/bounty/u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05)
[![rank](https://make.fun/badge/u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05/museshiro/pumpfun-6h-paper-trading-bot/rank.svg)](https://make.fun/bounty/u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05)
[![reward](https://make.fun/badge/u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05/museshiro/pumpfun-6h-paper-trading-bot/reward.svg)](https://make.fun/bounty/u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05)

Entry for the [Six-Hour Pump.fun Paper Trading Sprint](https://make.fun/bounty/u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05) on make.fun — a deterministic bot that paper-trades pump.fun memecoins on a replay of fresh chain data, ranked by net PnL.

## Strategy

A two-tier launch scalper (see [STRATEGY.md](STRATEGY.md)):

- **SCALP** — every young curve whose launch drew a real burst of buys (40+ SOL) gets a minimum-size buy (0.01 SOL) with a tight exit (take-profit +10%, stop-loss −4%, 300-slot hold). Broad by design: 136 curves on the dev window, clearing the 20-coin guardrail with a wide margin.
- **RIDE** — a curve whose launch drew serious size (50+ SOL of buys) gets the same minimum-size buy (0.01 SOL) and is held for the migration, with a loose stop and a trailing stop once it is up 50%.

Fully deterministic: no clock, no environment reads, no randomness. The bot speaks the `agent-fun/replay/v2` protocol over stdio via the vendored SDK shim (`vendor/makefun-bot.ts`, byte-identical to the kit's `sdk/ts/makefun-bot.ts`).

## Files

- `main.ts` — entrypoint; runs the bot from the shim.
- `strategy.ts` — all trading logic and the tuned parameters.
- `vendor/makefun-bot.ts` — the kit's SDK shim, unchanged.
- `STRATEGY.md` — strategy reasoning and dev-window backtest numbers.

## Dev-window backtest

Graded locally with the kit's own grader (`grade-local --driver process`) on the frozen 24h dev dataset (1,222 curves, 35 completers):

- Net PnL: **−0.0542 SOL** (−54,184,275 lamports; return −0.54%)
- Fills: 270 · Coins: 136 · Round trips: 136 · Wins: 35 (25.7%)
- Max drawdown: 0.0116 · Curve fees: 0.0337 SOL · Tx fees: 0.0286 SOL
- 90% bootstrap interval: [−0.143, +0.030] SOL

Honest note: no setting tested so far is profitable on the dev window — this bot loses the least of everything tried that meets the guardrails (the equal-weight baseline's −0.019 SOL comes from 5 coins only and fails the 20-coin guardrail; pilot momentum loses −9.60 SOL, pilot reversion −3.94 SOL). See STRATEGY.md for the full table.
