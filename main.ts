// Six-Hour Pump.fun Paper Trading Sprint.
//
// A two-tier launch scalper for the pump.fun bonding-curve replay: a
// broad minimum-size scalp tier that trades many young curves with tight
// exits, plus a selective ride tier that holds big launches for the
// migration. See STRATEGY.md for the reasoning and the dev-window
// numbers.
//
// Tuned parameters (strategy.ts DEFAULT_PARAMS): scalp entries need
// 40+ SOL of launch buys and wait until the curve is 120 slots old,
// then buy 0.01 SOL with take-profit +10%, stop-loss -4% and a 300-slot
// hold limit; ride entries need 50+ SOL of launch buys, buy 0.01 SOL,
// and hold with a -50% stop and a 30% trailing stop after +50%.
//
// Run by the grader as `node /bot/main.ts` with this directory mounted
// at /bot; the SDK shim is vendored beside it (vendor/makefun-bot.ts is
// a byte-identical copy of the kit's sdk/ts/makefun-bot.ts).

import { runBot } from './vendor/makefun-bot.ts';
import { createSnipeBot, DEFAULT_PARAMS } from './strategy.ts';

await runBot(createSnipeBot(DEFAULT_PARAMS));
