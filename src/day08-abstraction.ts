/**
 * Day 8 — abstraction
 *
 * Named methods express the outcome. Callers talk to a small interface, not a checklist of steps.
 */

/** What the front desk needs from anything that can leave the shelf. */
export interface Circulating {
  label(): string;
  checkout(): void;
  returnItem(): void;
}

export class Book implements Circulating {
  private copies: number;

  constructor(
    private readonly bookTitle: string,
    copies: number,
  ) {
    this.copies = copies;
  }

  label(): string {
    return this.bookTitle;
  }

  checkout(): void {
    if (this.copies < 1) {
      throw new Error(`"${this.bookTitle}" is not on the shelf.`);
    }
    this.copies -= 1;
  }

  returnItem(): void {
    this.copies += 1;
  }

  remainingCopies(): number {
    return this.copies;
  }
}

export class Magazine implements Circulating {
  private onShelf: boolean;

  constructor(
    private readonly issue: string,
    onShelf = true,
  ) {
    this.onShelf = onShelf;
  }

  label(): string {
    return this.issue;
  }

  checkout(): void {
    if (!this.onShelf) {
      throw new Error(`${this.issue} is already out.`);
    }
    this.onShelf = false;
  }

  returnItem(): void {
    this.onShelf = true;
  }
}

/** Intent-level API: checkout / returnItem — not "decrement copies then bump member count". */
export class FrontDesk {
  checkout(item: Circulating): string {
    item.checkout();
    return `Checked out: ${item.label()}`;
  }

  returnItem(item: Circulating): string {
    item.returnItem();
    return `Returned: ${item.label()}`;
  }
}

function lowLevelCheckout(title: string, copies: { count: number }): string {
  if (copies.count < 1) {
    throw new Error("none left");
  }
  copies.count -= 1;
  const slip = `Checked out: ${title}`;
  return slip;
}

export function runDay08(): void {
  console.log("=== Day 8: Abstraction — intent methods, interface, simpler callers ===\n");

  console.log("Raise the level:");
  console.log("  Before: if (copies.count < 1) throw; copies.count -= 1; print slip");
  const bag = { count: 1 };
  console.log(" ", lowLevelCheckout("Dune", bag), `(copies now ${bag.count})`);
  console.log("  After:  desk.checkout(item) — the name is the outcome.\n");

  const desk = new FrontDesk();
  const dune = new Book("Dune", 1);
  const wired = new Magazine("Wired — August 2026");

  console.log("Caller depends on Circulating, not on Book vs Magazine steps:");
  const items: Circulating[] = [dune, wired];
  for (const item of items) {
    console.log(" ", desk.checkout(item));
  }
  console.log(" ", desk.returnItem(dune));
  console.log("  Dune back on shelf, copies:", dune.remainingCopies());

  console.log(`
Document intent
- checkout / returnItem: the outcome for the patron and the Circulating item.
- Circulating: any item the desk can hand out. Book and Magazine both satisfy it.
- FrontDesk talks only to Circulating — never to Book, Magazine, copies, or onShelf.
`);
}
