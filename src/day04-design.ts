/**
 * Day 4 — responsibilities, tell-don't-ask, commands vs queries, collaboration
 *
 * Split a god object. Put decisions on the object that owns the data.
 * Loan collaborates with Member instead of storing a raw name string.
 */

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function wholeDaysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / MS_PER_DAY);
}

// ---------------------------------------------------------------------------
// Before: one object that stores everything and decides everything
// ---------------------------------------------------------------------------

class GodLibrary {
  books: { title: string; copies: number }[] = [];
  members: { name: string }[] = [];
  loans: {
    memberName: string;
    title: string;
    dueOn: Date;
    returnedOn: Date | null;
    dailyFee: number;
  }[] = [];

  checkout(memberName: string, title: string, dueOn: Date): void {
    const book = this.books.find((item) => item.title === title);
    if (!book || book.copies < 1) {
      throw new Error("No copy available.");
    }
    book.copies -= 1;
    this.loans.push({
      memberName,
      title,
      dueOn,
      returnedOn: null,
      dailyFee: 2,
    });
  }

  /** Ask: pull fields out, decide overdue/fee out here. */
  feeIfReturnedToday(title: string, today: Date): number {
    const loan = this.loans.find((item) => item.title === title && item.returnedOn === null);
    if (!loan) {
      return 0;
    }
    if (today <= loan.dueOn) {
      return 0;
    }
    return wholeDaysBetween(loan.dueOn, today) * loan.dailyFee;
  }
}

// ---------------------------------------------------------------------------
// After: Catalog owns inventory. Loan owns due dates and fees.
// Member is a colleague Loan can ask for a display name.
// ---------------------------------------------------------------------------

export class Member {
  constructor(readonly name: string) {
    if (name.trim().length === 0) {
      throw new Error("Member name cannot be empty.");
    }
  }
}

export class Catalog {
  private copies = new Map<string, number>();

  add(title: string, copies: number): void {
    this.copies.set(title, copies);
  }

  /** Command: changes shelf count. */
  takeCopy(title: string): void {
    const available = this.copies.get(title) ?? 0;
    if (available < 1) {
      throw new Error(`No copy of "${title}" on the shelf.`);
    }
    this.copies.set(title, available - 1);
  }

  /** Command: changes shelf count. */
  returnCopy(title: string): void {
    this.copies.set(title, (this.copies.get(title) ?? 0) + 1);
  }

  /** Query: derived info, no change. */
  availableCopies(title: string): number {
    return this.copies.get(title) ?? 0;
  }
}

export class Loan {
  private returnedOn: Date | null = null;

  constructor(
    private readonly member: Member,
    readonly title: string,
    private readonly dueOn: Date,
    private readonly dailyFee = 2,
  ) {}

  /** Query: does not change state. */
  isOverdue(today: Date): boolean {
    return this.returnedOn === null && today > this.dueOn;
  }

  /** Query: derived money, no change. */
  lateFee(today: Date): number {
    const end = this.returnedOn ?? today;
    if (end <= this.dueOn) {
      return 0;
    }
    return wholeDaysBetween(this.dueOn, end) * this.dailyFee;
  }

  /** Query: uses the collaborating Member. */
  receiptLine(today: Date): string {
    return `${this.member.name} / "${this.title}" / fee $${this.lateFee(today).toFixed(2)}`;
  }

  /** Command: records the return. */
  markReturned(on: Date): void {
    if (this.returnedOn !== null) {
      throw new Error("Loan is already returned.");
    }
    this.returnedOn = on;
  }
}

export function runDay04(): void {
  console.log("=== Day 4: SRP, tell-don't-ask, commands/queries, collaboration ===\n");

  console.log("Single responsibility: GodLibrary mixed inventory, members, and fee math.");
  console.log("Split: Catalog (shelf counts) and Loan (one borrowing). Member is who borrowed.\n");

  const catalog = new Catalog();
  catalog.add("Dune", 1);
  const ada = new Member("Ada");

  catalog.takeCopy("Dune");
  const loan = new Loan(ada, "Dune", new Date("2026-08-01"));

  const today = new Date("2026-08-04");
  console.log("Tell, don't ask:");
  console.log("  Before: if (loan.returnedOn === null && today > loan.dueOn) { days * loan.dailyFee }");
  console.log("  After:  loan.lateFee(today) — the loan already knows how to compute that.");
  console.log("  Fee:", loan.lateFee(today));
  console.log("  Receipt (Loan calls Member):", loan.receiptLine(today));

  loan.markReturned(today);
  catalog.returnCopy("Dune");

  console.log(`
Side effects
- Commands (change state): Catalog.takeCopy, Catalog.returnCopy, Loan.markReturned
- Queries (return derived info): Catalog.availableCopies, Loan.isOverdue, Loan.lateFee, Loan.receiptLine

Collaboration
- Loan holds a Member, not a leftover name string. receiptLine() asks the member for the name.
`);

  const leftoverGod = new GodLibrary();
  leftoverGod.books.push({ title: "The Hobbit", copies: 1 });
  leftoverGod.checkout("Ada", "The Hobbit", new Date("2026-08-01"));
  console.log(
    "God object still 'works' but every new rule (limits, receipts) piles into one class. Fee:",
    leftoverGod.feeIfReturnedToday("The Hobbit", today),
  );
}
