import assert from "node:assert/strict";
import { test } from "node:test";
import { Book, Loan, Member } from "./day10-harden.ts";

const monday = new Date("2026-08-03");
const onTime = new Date("2026-08-10");
const late = new Date("2026-08-24");

test("invalid Book construction is rejected", () => {
  assert.throws(() => new Book(" ", "Frank Herbert"), /title cannot be empty/);
  assert.throws(() => new Book("Dune", " "), /author cannot be empty/);
  assert.throws(() => new Book("Dune", "Frank Herbert", 0), /Copies must be an integer >= 1/);
  assert.throws(() => new Book("Dune", "Frank Herbert", 1.5), /Copies must be an integer >= 1/);
});

test("invalid Member construction is rejected", () => {
  assert.throws(() => new Member("  "), /Member name cannot be empty/);
});

test("checkout with no stock is rejected", () => {
  const dune = new Book("Dune", "Frank Herbert", 1);
  const ada = new Member("Ada");
  Loan.checkout(ada, dune, monday);
  assert.throws(() => Loan.checkout(new Member("Grace"), dune, monday), /not on the shelf/);
});

test("exceeding the member loan limit is rejected", () => {
  const dune = new Book("Dune", "Frank Herbert", 4);
  const ada = new Member("Ada");
  Loan.checkout(ada, dune, monday);
  Loan.checkout(ada, dune, monday);
  Loan.checkout(ada, dune, monday);
  assert.throws(() => Loan.checkout(ada, dune, monday), /already has 3 open loans/);
  assert.equal(dune.remainingCopies(), 1);
  assert.equal(ada.openLoanCount(), 3);
});

test("due date before checkout is rejected", () => {
  const dune = new Book("Dune", "Frank Herbert", 1);
  const ada = new Member("Ada");
  assert.throws(() => Loan.checkout(ada, dune, monday, -1), /Due date cannot be before checkout/);
  assert.equal(dune.remainingCopies(), 1);
  assert.equal(ada.openLoanCount(), 0);
});

test("failed checkout leaves Book and Member unchanged", () => {
  const dune = new Book("Dune", "Frank Herbert", 1);
  const ada = new Member("Ada");
  Loan.checkout(ada, dune, monday);
  const grace = new Member("Grace");
  assert.throws(() => Loan.checkout(grace, dune, monday));
  assert.equal(dune.remainingCopies(), 0);
  assert.equal(ada.openLoanCount(), 1);
  assert.equal(grace.openLoanCount(), 0);
});

test("successful checkout opens a loan and takes a copy", () => {
  const dune = new Book("Dune", "Frank Herbert", 2);
  const ada = new Member("Ada");
  const loan = Loan.checkout(ada, dune, monday);
  assert.equal(loan.patronName(), "Ada");
  assert.equal(loan.bookTitle(), "Dune");
  assert.equal(loan.isOpen(), true);
  assert.equal(dune.remainingCopies(), 1);
  assert.equal(ada.openLoanCount(), 1);
  assert.ok(loan.dueDate().getTime() > monday.getTime());
});

test("on-time return has no late fee", () => {
  const dune = new Book("Dune", "Frank Herbert", 1);
  const ada = new Member("Ada");
  const loan = Loan.checkout(ada, dune, monday);
  assert.equal(loan.returnLoan(onTime), 0);
});

test("late return charges the correct fee", () => {
  const dune = new Book("Dune", "Frank Herbert", 1);
  const ada = new Member("Ada");
  const loan = Loan.checkout(ada, dune, monday);
  assert.equal(loan.returnLoan(late), 14);
  assert.ok(loan.lateFee(late) >= 0);
});

test("returning the same loan twice is rejected", () => {
  const dune = new Book("Dune", "Frank Herbert", 1);
  const ada = new Member("Ada");
  const loan = Loan.checkout(ada, dune, monday);
  loan.returnLoan(onTime);
  assert.throws(() => loan.returnLoan(onTime), /already returned/);
});

test("return restores Book copies and Member open-loan count", () => {
  const dune = new Book("Dune", "Frank Herbert", 1);
  const ada = new Member("Ada");
  const loan = Loan.checkout(ada, dune, monday);
  loan.returnLoan(late);
  assert.equal(dune.remainingCopies(), 1);
  assert.equal(ada.openLoanCount(), 0);
  assert.equal(loan.isOpen(), false);
});
