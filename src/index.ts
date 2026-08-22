import { runDay01 } from "./day01-intuition.ts";
import { runDay02 } from "./day02-classes.ts";
import { runDay03 } from "./day03-construction.ts";
import { runDay04 } from "./day04-design.ts";
import { runDay05 } from "./day05-mini-domain.ts";
import { runDay06 } from "./day06-encapsulation.ts";
import { runDay07 } from "./day07-invariants.ts";
import { runDay08 } from "./day08-abstraction.ts";
import { runDay09 } from "./day09-mutability.ts";
import { runDay10 } from "./day10-harden.ts";
import { runDay11 } from "./day11-inheritance.ts";
import { runDay12 } from "./day12-override.ts";
import { runDay13 } from "./day13-contracts.ts";
import { runDay14 } from "./day14-composition.ts";
import { runDay15 } from "./day15-design.ts";

const selected = process.argv[2];
const runAll = selected === undefined;
const days = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15"] as const;

const runners: Record<(typeof days)[number], () => void> = {
  "1": runDay01,
  "2": runDay02,
  "3": runDay03,
  "4": runDay04,
  "5": runDay05,
  "6": runDay06,
  "7": runDay07,
  "8": runDay08,
  "9": runDay09,
  "10": runDay10,
  "11": runDay11,
  "12": runDay12,
  "13": runDay13,
  "14": runDay14,
  "15": runDay15,
};

if (runAll) {
  for (const [index, day] of days.entries()) {
    if (index > 0) console.log("\n");
    runners[day]();
  }
} else if (days.includes(selected as (typeof days)[number])) {
  runners[selected as (typeof days)[number]]();
} else {
  console.error("Usage: npm start | npm run day1 … day15");
  process.exit(1);
}
