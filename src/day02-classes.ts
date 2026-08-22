/**
 * Day 2 — a class, instances, methods, independent state
 *
 * A class is the blueprint. Two Book objects prove each instance keeps its own data.
 */

export class Book {
  constructor(
    readonly title: string,
    readonly author: string,
    readonly pages: number,
  ) {}

  /** Uses this book's own title, author, and length. */
  blurb(): string {
    const length = this.pages > 400 ? "long" : "short";
    return `${this.title} by ${this.author} — a ${length} ${this.pages}-page read.`;
  }
}

export function runDay02(): void {
  console.log("=== Day 2: Class, instances, methods, state ===\n");

  const dune = new Book("Dune", "Frank Herbert", 412);
  const hobbit = new Book("The Hobbit", "J.R.R. Tolkien", 310);

  console.log("Call methods:");
  console.log(" ", dune.blurb());
  console.log(" ", hobbit.blurb());

  console.log("\nInspect state (two instances, two copies of the data):");
  console.log(" ", { title: dune.title, author: dune.author, pages: dune.pages });
  console.log(" ", { title: hobbit.title, author: hobbit.author, pages: hobbit.pages });
  console.log("\nChanging nothing on dune leaves hobbit untouched — each object is independent.");
}
