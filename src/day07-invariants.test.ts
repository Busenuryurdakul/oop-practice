import assert from "node:assert/strict";
import { test } from "node:test";
import { CatalogBook } from "./day07-invariants.ts";

test("valid construction keeps title, cost, and copies", () => {
  const book = new CatalogBook("Dune", 18.5, 2);
  assert.equal(book.title(), "Dune");
  assert.equal(book.cost(), 18.5);
  assert.equal(book.availableCopies(), 2);
});

test("empty title is rejected", () => {
  assert.throws(() => new CatalogBook("  ", 18.5, 1), /title must be non-empty/);
});

test("negative price is rejected", () => {
  assert.throws(() => new CatalogBook("Dune", -1, 1), /replacement cost must be >= 0/);
});

test("negative copies are rejected", () => {
  assert.throws(() => new CatalogBook("Dune", 18.5, -1), /copies must be an integer >= 0/);
});

test("fractional copies are rejected", () => {
  assert.throws(() => new CatalogBook("Dune", 18.5, 1.5), /copies must be an integer >= 0/);
});

test("invalid rename is rejected", () => {
  const book = new CatalogBook("Dune", 18.5, 2);
  assert.throws(() => book.rename(" "), /title must be non-empty/);
});

test("lend with no stock is rejected", () => {
  const book = new CatalogBook("Kindred", 12, 1);
  book.lendCopy();
  assert.throws(() => book.lendCopy(), /no copies left/);
});

test("failed operations leave state unchanged", () => {
  const named = new CatalogBook("Dune", 18.5, 2);
  assert.throws(() => named.rename(" "));
  assert.equal(named.title(), "Dune");
  assert.equal(named.cost(), 18.5);
  assert.equal(named.availableCopies(), 2);

  const last = new CatalogBook("Kindred", 12, 1);
  last.lendCopy();
  assert.throws(() => last.lendCopy());
  assert.equal(last.title(), "Kindred");
  assert.equal(last.availableCopies(), 0);
});
