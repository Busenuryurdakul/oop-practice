/**
 * Day 3 — constructors, validation, defaults, factory
 *
 * If a Book exists, it is already usable: required fields are present, invalid
 * values never became an object.
 */

export class Book {
  readonly title: string;
  readonly author: string;
  readonly replacementCost: number;
  readonly copies: number;

  constructor(title: string, author: string, replacementCost: number, copies = 1) {
    const trimmedTitle = title.trim();
    const trimmedAuthor = author.trim();

    if (trimmedTitle.length === 0) {
      throw new Error("Book title cannot be empty.");
    }
    if (trimmedAuthor.length === 0) {
      throw new Error("Book author cannot be empty.");
    }
    if (replacementCost < 0) {
      throw new Error(`Replacement cost cannot be negative (got ${replacementCost}).`);
    }
    if (!Number.isInteger(copies) || copies < 1) {
      throw new Error(`Copies must be an integer of at least 1 (got ${copies}).`);
    }

    this.title = trimmedTitle;
    this.author = trimmedAuthor;
    this.replacementCost = replacementCost;
    this.copies = copies;
  }

  /** Common case: a donated copy has no replacement cost. */
  static donated(title: string, author: string, copies = 1): Book {
    return new Book(title, author, 0, copies);
  }

  describe(): string {
    return `"${this.title}" by ${this.author} — ${this.copies} cop${this.copies === 1 ? "y" : "ies"}, replacement $${this.replacementCost.toFixed(2)}`;
  }
}

function tryConstruct(label: string, build: () => Book): void {
  try {
    const book = build();
    console.log(`  OK  ${label}: ${book.describe()}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`  ERR ${label}: ${message}`);
  }
}

export function runDay03(): void {
  console.log("=== Day 3: Constructor, validation, defaults, factory ===\n");

  console.log("Valid construction:");
  tryConstruct("required fields + explicit copies", () => new Book("Dune", "Frank Herbert", 18.5, 3));
  tryConstruct("optional copies defaults to 1", () => new Book("The Hobbit", "J.R.R. Tolkien", 12));
  tryConstruct("factory Book.donated(...)", () => Book.donated("Kindred", "Octavia E. Butler"));

  console.log("\nRejected construction:");
  tryConstruct("empty title", () => new Book("   ", "Frank Herbert", 18.5));
  tryConstruct("empty author", () => new Book("Dune", "", 18.5));
  tryConstruct("negative price", () => new Book("Dune", "Frank Herbert", -1));
}
