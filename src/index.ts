import { runDay01 } from "./day01-intuition.ts";
import { runDay02 } from "./day02-classes.ts";
import { runDay03 } from "./day03-construction.ts";
import { runDay04 } from "./day04-design.ts";
import { runDay05 } from "./day05-mini-domain.ts";

const selected = process.argv[2];
const runAll = selected === undefined;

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

if (selected !== undefined && !["1", "2", "3", "4", "5"].includes(selected)) {
  console.error("Usage: npm start | npm run day1 … day5");
  process.exit(1);
}
