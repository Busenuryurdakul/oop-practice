/**
 * Day 11 — inheritance
 *
 * One parent, two children. Shared fields live on the base; each subclass adds
 * its own behavior. One level only — no grandchild classes.
 */

export class LibraryItem {
  constructor(protected readonly title: string) {}

  catalogLabel(): string {
    return this.title;
  }

  /** Shared: every item can print a shelf slip. */
  shelfSlip(): string {
    return `SHELF: ${this.title}`;
  }
}

export class PrintBook extends LibraryItem {
  constructor(
    title: string,
    private readonly pages: number,
  ) {
    super(title);
  }

  isLong(): boolean {
    return this.pages > 400;
  }

  pageCount(): number {
    return this.pages;
  }
}

export class Audiobook extends LibraryItem {
  constructor(
    title: string,
    private readonly minutes: number,
  ) {
    super(title);
  }

  lengthHours(): string {
    const hours = (this.minutes / 60).toFixed(1);
    return `${hours} hours`;
  }
}

export function runDay11(): void {
  console.log("=== Day 11: Inheritance — one parent, two children ===\n");

  const dune = new PrintBook("Dune", 412);
  const kindred = new Audiobook("Kindred", 480);

  console.log("Reuse inherited shelfSlip() from subclass instances:");
  console.log(" ", dune.shelfSlip());
  console.log(" ", kindred.shelfSlip());

  console.log("\nSpecialized behavior (not on the parent):");
  console.log("  PrintBook.isLong():", dune.isLong(), `(${dune.pageCount()} pages)`);
  console.log("  Audiobook.lengthHours():", kindred.lengthHours());

  console.log(`
Hierarchy caution
- PrintBook and Audiobook are both LibraryItems — a true is-a.
- Stop at one level. A tower like LibraryItem → Media → Audio → SpokenWord → Audiobook
  would share code at the cost of a hierarchy nobody can keep in their head.
`);
}
