/**
 * Day 5 — mini domain: library loans
 *
 * Three classes. Book owns copies. Member is the borrower. Loan is one checkout.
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
  readonly title: string;
  readonly author: string;
  private copies: number;

  constructor(title: string, author: string, copies = 1) {
    if (title.trim().length === 0) {
      throw new Error("Book title cannot be empty.");
    }
    if (author.trim().length === 0) {
      throw new Error("Book author cannot be empty.");
    }
    if (!Number.isInteger(copies) || copies < 1) {
      throw new Error("A new book must start with at least one copy.");
    }
    this.title = title.trim();
    this.author = author.trim();
    this.copies = copies;
  }

  /** Query */
  availableCopies(): number {
    return this.copies;
  }

  /** Command */
  lendCopy(): void {
    if (this.copies < 1) {
      throw new Error(`"${this.title}" has no copies left on the shelf.`);
    }
    this.copies -= 1;
  }

  /** Command */
  receiveCopy(): void {
    this.copies += 1;
  }
}

export class Member {
  readonly name: string;
  private openLoans = 0;

  constructor(name: string) {
    if (name.trim().length === 0) {
      throw new Error("Member name cannot be empty.");
    }
    this.name = name.trim();
  }

  /** Query */
  canBorrow(): boolean {
    return this.openLoans < MAX_OPEN_LOANS;
  }

  /** Command */
  noteCheckout(): void {
    if (!this.canBorrow()) {
      throw new Error(`${this.name} already has ${MAX_OPEN_LOANS} open loans.`);
    }
    this.openLoans += 1;
  }

  /** Command */
  noteReturn(): void {
    if (this.openLoans === 0) {
      throw new Error(`${this.name} has no open loans to return.`);
    }
    this.openLoans -= 1;
  }
}

export class Loan {
  private returnedOn: Date | null = null;

  private constructor(
    readonly member: Member,
    readonly book: Book,
    readonly dueOn: Date,
  ) {}

  /** Factory: only way to open a loan — book and member agree first. */
  static checkout(member: Member, book: Book, today: Date): Loan {
    if (!member.canBorrow()) {
      throw new Error(`${member.name} already has ${MAX_OPEN_LOANS} open loans.`);
    }
    book.lendCopy();
    member.noteCheckout();
    return new Loan(member, book, addDays(today, DEFAULT_LOAN_DAYS));
  }

  /** Query */
  isOpen(): boolean {
    return this.returnedOn === null;
  }

  /** Query */
  lateFee(today: Date): number {
    const end = this.returnedOn ?? today;
    if (end <= this.dueOn) {
      return 0;
    }
    return wholeDaysBetween(this.dueOn, end) * DAILY_FEE;
  }

  /** Command */
  returnBook(on: Date): number {
    if (!this.isOpen()) {
      throw new Error(`"${this.book.title}" was already returned.`);
    }
    this.returnedOn = on;
    this.book.receiveCopy();
    this.member.noteReturn();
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

export function runDay05(): void {
  console.log("=== Day 5: Mini domain, scenarios, creation rules, checklist ===\n");

  const dune = new Book("Dune", "Frank Herbert", 1);
  const kindred = new Book("Kindred", "Octavia E. Butler", 2);
  const ada = new Member("Ada");
  const grace = new Member("Grace");

  const monday = new Date("2026-08-03");
  const onTime = new Date("2026-08-10");
  const late = new Date("2026-08-24"); // due 17 Aug if checked out 3 Aug (14 days)

  console.log("Scenarios:");

  const adaDune = Loan.checkout(ada, dune, monday);
  console.log(`  1. Ada checks out Dune. Due ${adaDune.dueOn.toISOString().slice(0, 10)}. Shelf copies: ${dune.availableCopies()}`);

  const adaKindred = Loan.checkout(ada, kindred, monday);
  console.log(`  2. Ada checks out Kindred. Kindred copies left: ${kindred.availableCopies()}`);

  const duneFee = adaDune.returnBook(onTime);
  console.log(`  3. Ada returns Dune on time. Fee $${duneFee.toFixed(2)}. Dune on shelf: ${dune.availableCopies()}`);

  const kindredFee = adaKindred.returnBook(late);
  console.log(`  4. Ada returns Kindred late. Fee $${kindredFee.toFixed(2)}.`);

  console.log("\nCreation / operation rules:");
  tryAction("empty member name", () => {
    new Member("  ");
    return "should not happen";
  });
  tryAction("empty book title", () => {
    new Book("", "Frank Herbert");
    return "should not happen";
  });
  tryAction("Grace takes the last Dune after Ada already returned it", () => {
    const loan = Loan.checkout(grace, dune, monday);
    return `checked out, due ${loan.dueOn.toISOString().slice(0, 10)}`;
  });
  tryAction("second checkout of Dune while Grace still has it", () => {
    Loan.checkout(ada, dune, monday);
    return "should not happen";
  });

  console.log(`
Review checklist
- Book: owns title, author, copy count. lendCopy / receiveCopy / availableCopies — not a public copies field.
- Member: owns name and how many loans are open. canBorrow / noteCheckout / noteReturn.
- Loan: owns the due date and return. checkout() factory is the only constructor; returnBook() updates book and member.
- Invalid Book/Member never construct. A loan cannot open if the shelf is empty or the member is at the limit.
- Each class has a job; none is a bag of public fields with logic elsewhere.
`);
}
