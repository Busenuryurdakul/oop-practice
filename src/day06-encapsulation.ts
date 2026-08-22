/**
 * Day 6 — encapsulation
 *
 * Hide fields. Callers use a small API. Outside code cannot assign junk into state.
 */

/** Before: anyone can write the fields, including empty names and negative prices. */
class OpenListing {
  title: string;
  price: number;

  constructor(title: string, price: number) {
    this.title = title;
    this.price = price;
  }
}

/** After: private fields; rename / applyDiscount are the only writers. */
export class CatalogListing {
  private listingTitle: string;
  private listingPrice: number;

  constructor(title: string, price: number) {
    this.listingTitle = CatalogListing.requireTitle(title);
    this.listingPrice = CatalogListing.requirePrice(price);
  }

  /** Controlled update — outcome: the listing has a new title. */
  rename(nextTitle: string): void {
    this.listingTitle = CatalogListing.requireTitle(nextTitle);
  }

  /** Controlled update — outcome: the price drops by a percent, never below zero. */
  applyDiscount(percent: number): void {
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
      throw new Error("Discount percent must be between 0 and 100.");
    }
    this.listingPrice = CatalogListing.requirePrice(this.listingPrice * (1 - percent / 100));
  }

  /** Safe read-only views. */
  title(): string {
    return this.listingTitle;
  }

  price(): number {
    return this.listingPrice;
  }

  describe(): string {
    return `"${this.listingTitle}" — $${this.listingPrice.toFixed(2)}`;
  }

  private static requireTitle(title: string): string {
    const trimmed = title.trim();
    if (trimmed.length === 0) {
      throw new Error("Title cannot be empty.");
    }
    return trimmed;
  }

  private static requirePrice(price: number): number {
    if (!Number.isFinite(price) || price < 0) {
      throw new Error("Price cannot be negative.");
    }
    return price;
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

export function runDay06(): void {
  console.log("=== Day 6: Encapsulation — private state, API, reads ===\n");

  console.log("Break external writes (open fields):");
  const open = new OpenListing("Dune", 18.5);
  open.title = "";
  open.price = -99;
  console.log(`  After outside assignment: title="${open.title}", price=${open.price}`);
  console.log("  The object still exists, but its data is now nonsense.\n");

  console.log("Encapsulated listing (fields are private — listingTitle = ... does not compile):");
  const listing = new CatalogListing("Dune", 18.5);
  console.log(" ", listing.describe());
  listing.rename("Dune (anniversary)");
  listing.applyDiscount(20);
  console.log("  After rename + 20% discount:", listing.describe());
  console.log("  Read access: title() =", listing.title(), "/ price() =", listing.price().toFixed(2));

  console.log("\nRules on the API:");
  tryAction("rename to blank", () => {
    listing.rename("   ");
    return "should not happen";
  });
  tryAction("discount 150%", () => {
    listing.applyDiscount(150);
    return "should not happen";
  });
}
