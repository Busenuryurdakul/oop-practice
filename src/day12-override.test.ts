import assert from "node:assert/strict";
import { test } from "node:test";
import { Audiobook, LibraryItem, PrintBook } from "./day12-override.ts";

function totalLateFee(items: LibraryItem[], daysOverdue: number): number {
  let total = 0;
  for (const item of items) {
    total += item.lateFee(daysOverdue);
  }
  return total;
}

test("PrintBook and Audiobook are usable as LibraryItem", () => {
  const items: LibraryItem[] = [new PrintBook("Dune"), new Audiobook("Kindred")];
  assert.equal(items.length, 2);
  assert.equal(items[0]?.label(), "Dune");
  assert.equal(items[1]?.label(), "Kindred");
});

test("mixed LibraryItem list runs two different runtime overrides", () => {
  const items: LibraryItem[] = [new PrintBook("Dune"), new Audiobook("Kindred")];
  assert.equal(items[0]?.lateFee(4), 12);
  assert.equal(items[1]?.lateFee(4), 6);
  assert.equal(totalLateFee(items, 4), 18);
});

test("PrintBook lateFee(4) returns 12", () => {
  const book = new PrintBook("Dune");
  assert.equal(book.lateFee(4), 12);
});

test("Audiobook lateFee(4) returns 6", () => {
  const audio = new Audiobook("Kindred");
  assert.equal(audio.lateFee(4), 6);
});

test("PrintBook extends base lateFee through super", () => {
  const book = new PrintBook("Dune");
  assert.equal(book.lateFee(0), 0);
  assert.equal(book.lateFee(2), 6);
});

test("inherited label() works on both subclasses", () => {
  const print = new PrintBook("Dune");
  const audio = new Audiobook("Kindred");
  assert.equal(print.label(), "Dune");
  assert.equal(audio.label(), "Kindred");
});
