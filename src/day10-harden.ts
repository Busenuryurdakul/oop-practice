/**
 * Day 10 — harden the Day 5 library
 *
 * Same three roles (Book, Member, Loan). Every field is private. Mutations speak
 * domain language and refuse illegal work.
 */

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const DEFAULT_LOAN_DAYS = 14;
const DAILY_FEE = 2;
const MAX_OPEN_LOANS = 3;

function wholeDaysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / MS_PER_DAY);
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export class Book {
  private readonly bookTitle: string;
  private readonly bookAuthor: string;
  private copies: number;

  constructor(title: string, author: string, copies = 1) {
    this.bookTitle = Book.requireText("title", title);
    this.bookAuthor = Book.requireText("author", author);
    this.copies = Book.requireCopies(copies, 1);
  }

  catalogTitle(): string {
    return this.bookTitle;
  }

  authorName(): string {
    return this.bookAuthor;
  }

  remainingCopies(): number {
    return this.copies;
  }

  /** Command used by Loan.checkout — not a public copies field. */
  releaseCopy(): void {
    if (this.copies < 1) {
      throw new Error(`"${this.bookTitle}" is not on the shelf.`);
    }
    this.copies = Book.requireCopies(this.copies - 1, 0);
  }

  /** Command used by Loan.returnLoan. */
  shelveCopy(): void {
    this.copies = Book.requireCopies(this.copies + 1, 0);
  }

  private static requireText(field: string, value: string): string {
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      throw new Error(`Book ${field} cannot be empty.`);
    }
    return trimmed;
  }

  private static requireCopies(copies: number, minimum: number): number {
    if (!Number.isInteger(copies) || copies < minimum) {
      throw new Error(`Copies must be an integer >= ${minimum} (got ${copies}).`);
    }
    return copies;
  }
}

export class Member {
  private memberName: string;
  private openLoans = 0;

  constructor(name: string) {
    this.memberName = Member.requireName(name);
  }

  displayName(): string {
    return this.memberName;
  }

  openLoanCount(): number {
    return this.openLoans;
  }

  canBorrow(): boolean {
    return this.openLoans < MAX_OPEN_LOANS;
  }

  rename(nextName: string): void {
    this.memberName = Member.requireName(nextName);
  }

  beginLoan(): void {
    if (!this.canBorrow()) {
      throw new Error(`${this.memberName} already has ${MAX_OPEN_LOANS} open loans.`);
    }
    this.openLoans += 1;
  }

  endLoan(): void {
    if (this.openLoans === 0) {
      throw new Error(`${this.memberName} has no open loans to return.`);
    }
    this.openLoans -= 1;
  }

  private static requireName(name: string): string {
    const trimmed = name.trim();
    if (trimmed.length === 0) {
      throw new Error("Member name cannot be empty.");
    }
    return trimmed;
  }
}

export class Loan {
  private returnedOn: Date | null = null;

  private constructor(
    private readonly borrower: Member,
    private readonly title: Book,
    private readonly dueOn: Date,
  ) {}

  static checkout(member: Member, book: Book, today: Date, loanDays = DEFAULT_LOAN_DAYS): Loan {
    if (Number.isNaN(today.getTime())) {
      throw new Error("Checkout date is invalid.");
    }
    if (!Number.isInteger(loanDays) || loanDays < 0) {
      throw new Error("Due date cannot be before checkout.");
    }
    if (!member.canBorrow()) {
      throw new Error(`${member.displayName()} already has ${MAX_OPEN_LOANS} open loans.`);
    }
    const dueOn = addDays(today, loanDays);
    if (dueOn.getTime() < today.getTime()) {
      throw new Error("Due date cannot be before checkout.");
    }
    book.releaseCopy();
    try {
      member.beginLoan();
    } catch (error) {
      book.shelveCopy();
      throw error;
    }
    return new Loan(member, book, dueOn);
  }

  patronName(): string {
    return this.borrower.displayName();
  }

  bookTitle(): string {
    return this.title.catalogTitle();
  }

  dueDate(): Date {
    return new Date(this.dueOn);
  }

  isOpen(): boolean {
    return this.returnedOn === null;
  }

  lateFee(today: Date): number {
    const end = this.returnedOn ?? today;
    if (end <= this.dueOn) {
      return 0;
    }
    return Math.max(0, wholeDaysBetween(this.dueOn, end) * DAILY_FEE);
  }

  returnLoan(on: Date): number {
    if (!this.isOpen()) {
      throw new Error(`"${this.title.catalogTitle()}" was already returned.`);
    }
    this.returnedOn = on;
    this.title.shelveCopy();
    this.borrower.endLoan();
    return this.lateFee(on);
  }
}

function tryAction(label: string, action: () => string): void {
  try {
    console.log(`  OK  ${label}: ${action()}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`  ERR ${label}: ${message}`);
  }
}

export function runDay10(): void {
  console.log("=== Day 10: Harden the library — private fields, invariants, domain words ===\n");

  const dune = new Book("Dune", "Frank Herbert", 1);
  const ada = new Member("Ada");
  const monday = new Date("2026-08-03");
  const late = new Date("2026-08-24");

  const loan = Loan.checkout(ada, dune, monday);
  console.log(
    `  ${loan.patronName()} checked out "${loan.bookTitle()}", due ${loan.dueDate().toISOString().slice(0, 10)}, copies left ${dune.remainingCopies()}`,
  );

  ada.rename("Ada Lovelace");
  console.log(`  Member now goes by ${loan.patronName()} (loan reads the same Member).`);

  const fee = loan.returnLoan(late);
  console.log(`  Returned late. Fee $${fee.toFixed(2)}. Copies on shelf: ${dune.remainingCopies()}`);

  console.log("\nInvariant suite:");
  tryAction("empty book title", () => {
    new Book(" ", "Frank Herbert");
    return "should not happen";
  });
  tryAction("rename member blank", () => {
    ada.rename("  ");
    return "should not happen";
  });
  tryAction("return the same loan twice", () => {
    loan.returnLoan(late);
    return "should not happen";
  });
  tryAction("checkout with nothing on the shelf", () => {
    Loan.checkout(new Member("Grace"), dune, monday);
    Loan.checkout(ada, dune, monday);
    return "should not happen";
  });

  console.log(`
Before / after — illegal actions that are now impossible
- Assign loan.dueOn or book.copies from outside (fields are private; only getters).
- Hand Ada an empty display name later (rename validates like the constructor).
- Mark a loan returned twice and still shelve extra copies.
- Drive copies below zero or past the member's three-loan cap without an error.
- Treat checkout as "decrement a public number": callers say Loan.checkout / returnLoan.
`);
}
