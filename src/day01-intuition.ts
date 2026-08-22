/**
 * Day 1 — intuition
 *
 * Same tiny feature twice: late fee for a returned library book.
 * Then: candidate objects, vocabulary, language choice.
 */

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function wholeDaysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / MS_PER_DAY);
}

// --- Procedural: data and functions live apart ---

interface LoanRecord {
  title: string;
  dueOn: Date;
  returnedOn: Date;
  dailyFee: number;
}

function proceduralLateFee(loan: LoanRecord): number {
  const overdue = Math.max(0, wholeDaysBetween(loan.dueOn, loan.returnedOn));
  return overdue * loan.dailyFee;
}

// --- With a class: the loan answers questions about itself ---

class SimpleLoan {
  constructor(
    readonly title: string,
    private readonly dueOn: Date,
    private readonly returnedOn: Date,
    private readonly dailyFee: number,
  ) {}

  lateFee(): number {
    const overdue = Math.max(0, wholeDaysBetween(this.dueOn, this.returnedOn));
    return overdue * this.dailyFee;
  }
}

export function runDay01(): void {
  console.log("=== Day 1: Compare styles, objects, vocabulary ===\n");

  const due = new Date("2026-08-01");
  const returned = new Date("2026-08-04"); // 3 days late

  const record: LoanRecord = {
    title: "Dune",
    dueOn: due,
    returnedOn: returned,
    dailyFee: 2,
  };
  const loan = new SimpleLoan("Dune", due, returned, 2);

  console.log("Procedural late fee:", proceduralLateFee(record));
  console.log("Class late fee:     ", loan.lateFee());

  console.log(`
Differences
- Procedural: a plain record plus a free function. Any code can read or rewrite the fields.
- Class: due date, return date, and fee live with the method that uses them.
- The class call is "ask this loan for its fee." The procedural call is "pass this data into a calculator."
- Functions are enough for a one-off formula. A class pays off when the same bundle of data is used in several operations (overdue?, receipt, return).

Identify objects — neighborhood library
- Book: title, author, how many copies are on the shelf. Hands a copy out / takes one back.
- Member: who is borrowing. Knows their name and whether they may borrow.
- Loan: one borrowing of one book by one member. Knows the due date, can be returned, can compute a late fee.
- Catalog (later, if needed): find a book; not required for the mini model.

Vocabulary
- Class: a blueprint that names the data and the actions that belong together.
  Example: class Book is the idea of "a library book," not any specific title.
- Object: one living instance built from that blueprint, with its own values.
  Example: the Book object whose title is "Dune".
- Attribute: one piece of state the object remembers.
  Example: title on that Book.
- Method: an action the object can perform using its own data.
  Example: lateFee() on SimpleLoan.

Language choice
- TypeScript for the rest of this track: classes, constructors, private fields, static factories, and a type checker that makes attributes explicit.
`);
}
