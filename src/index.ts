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

const selected = process.argv[2];
const runAll = selected === undefined;
const days = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"] as const;

if (runAll || selected === "1") {
  runDay01();
}
if (runAll || selected === "2") {
  if (runAll) console.log("\n");
  runDay02();
}
if (runAll || selected === "3") {
  if (runAll) console.log("\n");
  runDay03();
}
if (runAll || selected === "4") {
  if (runAll) console.log("\n");
  runDay04();
}
if (runAll || selected === "5") {
  if (runAll) console.log("\n");
  runDay05();
}
if (runAll || selected === "6") {
  if (runAll) console.log("\n");
  runDay06();
}
if (runAll || selected === "7") {
  if (runAll) console.log("\n");
  runDay07();
}
if (runAll || selected === "8") {
  if (runAll) console.log("\n");
  runDay08();
}
if (runAll || selected === "9") {
  if (runAll) console.log("\n");
  runDay09();
}
if (runAll || selected === "10") {
  if (runAll) console.log("\n");
  runDay10();
}

if (selected !== undefined && !days.includes(selected as (typeof days)[number])) {
  console.error("Usage: npm start | npm run day1 … day10");
  process.exit(1);
}
