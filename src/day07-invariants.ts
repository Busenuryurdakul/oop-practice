/**
 * Day 7 — invariants
 *
 * Three promises a CatalogBook must always keep. Every public mutation checks them first.
 */

export class CatalogBook {
  private bookTitle: string;
  private replacementCost: number;
  private copies: number;

  constructor(title: string, replacementCost: number, copies: number) {
    this.bookTitle = CatalogBook.requireTitle(title);
    this.replacementCost = CatalogBook.requireCost(replacementCost);
    this.copies = CatalogBook.requireCopies(copies);
  }

  /**
   * Invariants (always true if the object exists):
   * 1. Title is non-empty after trim.
   * 2. Replacement cost is a finite number >= 0.
   * 3. Copies is an integer >= 0.
   */
  title(): string {
    return this.bookTitle;
  }

  cost(): number {
    return this.replacementCost;
  }

  availableCopies(): number {
    return this.copies;
  }

  rename(nextTitle: string): void {
    this.bookTitle = CatalogBook.requireTitle(nextTitle);
  }

  reprice(nextCost: number): void {
    this.replacementCost = CatalogBook.requireCost(nextCost);
  }

  addCopies(count: number): void {
    if (!Number.isInteger(count) || count < 1) {
      throw new Error("Must add at least one copy.");
    }
    this.copies = CatalogBook.requireCopies(this.copies + count);
  }

  lendCopy(): void {
    if (this.copies < 1) {
      throw new Error(`"${this.bookTitle}" has no copies left.`);
    }
    this.copies = CatalogBook.requireCopies(this.copies - 1);
  }

  private static requireTitle(title: string): string {
    const trimmed = title.trim();
    if (trimmed.length === 0) {
      throw new Error("Invariant: title must be non-empty.");
    }
    return trimmed;
  }

  private static requireCost(cost: number): number {
    if (!Number.isFinite(cost) || cost < 0) {
      throw new Error("Invariant: replacement cost must be >= 0.");
    }
    return cost;
  }

  private static requireCopies(copies: number): number {
    if (!Number.isInteger(copies) || copies < 0) {
      throw new Error("Invariant: copies must be an integer >= 0.");
    }
    return copies;
  }
}

function assert(label: string, condition: boolean): void {
  console.log(condition ? `  PASS ${label}` : `  FAIL ${label}`);
}

function throws(label: string, action: () => void, match: string): void {
  try {
    action();
    console.log(`  FAIL ${label}: expected an error`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const ok = message.includes(match);
    console.log(ok ? `  PASS ${label}` : `  FAIL ${label}: got "${message}"`);
  }
}

export function runDay07(): void {
  console.log("=== Day 7: Invariants — promises, fail fast, tests ===\n");

  console.log("Rules a CatalogBook must always satisfy:");
  console.log("  1. Title is never empty.");
  console.log("  2. Replacement cost is never negative.");
  console.log("  3. Copies is never a negative number.\n");

  const book = new CatalogBook("Dune", 18.5, 2);
  book.rename("Dune Messiah");
  book.reprice(20);
  book.lendCopy();
  book.addCopies(1);

  console.log("Happy path still holds the promises:");
  assert("title present", book.title() === "Dune Messiah");
  assert("cost is 20", book.cost() === 20);
  assert("copies is 2 (lent 1, added 1)", book.availableCopies() === 2);

  console.log("\nFail fast on operations that would break a rule:");
  throws("construct empty title", () => new CatalogBook("  ", 18.5, 1), "title");
  throws("construct negative cost", () => new CatalogBook("Dune", -1, 1), "cost");
  throws("construct negative copies", () => new CatalogBook("Dune", 18.5, -1), "copies");
  throws("rename blank", () => book.rename(" "), "title");
  throws("reprice negative", () => book.reprice(-0.01), "cost");
  throws("lend when none left", () => {
    const last = new CatalogBook("Kindred", 12, 1);
    last.lendCopy();
    last.lendCopy();
  }, "no copies left");
}
