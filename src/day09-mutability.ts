/**
 * Day 9 — mutability vs immutability
 *
 * Same idea twice: a replacement cost that can be discounted.
 * One object updates itself. The other returns a new value.
 */

export class MutablePrice {
  constructor(private amount: number) {
    MutablePrice.requireAmount(amount);
  }

  applyDiscount(percent: number): void {
    this.amount = MutablePrice.requireAmount(this.amount * MutablePrice.factor(percent));
  }

  value(): number {
    return this.amount;
  }

  private static factor(percent: number): number {
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
      throw new Error("Discount percent must be between 0 and 100.");
    }
    return 1 - percent / 100;
  }

  private static requireAmount(amount: number): number {
    if (!Number.isFinite(amount) || amount < 0) {
      throw new Error("Price cannot be negative.");
    }
    return amount;
  }
}

export class ImmutablePrice {
  private constructor(private readonly amount: number) {}

  static of(amount: number): ImmutablePrice {
    return new ImmutablePrice(ImmutablePrice.requireAmount(amount));
  }

  discounted(percent: number): ImmutablePrice {
    return ImmutablePrice.of(this.amount * ImmutablePrice.factor(percent));
  }

  value(): number {
    return this.amount;
  }

  private static factor(percent: number): number {
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
      throw new Error("Discount percent must be between 0 and 100.");
    }
    return 1 - percent / 100;
  }

  private static requireAmount(amount: number): number {
    if (!Number.isFinite(amount) || amount < 0) {
      throw new Error("Price cannot be negative.");
    }
    return amount;
  }
}

export function runDay09(): void {
  console.log("=== Day 9: Mutable vs immutable prices ===\n");

  const mutable = new MutablePrice(20);
  mutable.applyDiscount(25);
  console.log("Mutable path: same object, amount is now", mutable.value().toFixed(2));

  const original = ImmutablePrice.of(20);
  const sale = original.discounted(25);
  console.log("Immutable path: original stays", original.value().toFixed(2), "/ sale is", sale.value().toFixed(2));
  console.log("  original === sale:", original === sale);

  console.log(`
Trade-offs
- Ease of use: mutable is one object to keep around (listing.price.applyDiscount). Immutable means replacing the reference (listing = listing.withPrice(sale)).
- Debugging: immutable history is easier — the old value is still there. Mutable bugs hide in "who changed this last?"
- Sharing: hand the same MutablePrice to two listings and a discount hits both. ImmutablePrice can be shared freely; nothing else changes underneath you.

Choose deliberately
- Mutable: entities with identity that live for a while (this Member, this open Loan, the front-desk queue).
- Immutable: values you pass around (money, dates, a title string wrapped in a type).
- Mixed apps are normal: a mutable Loan holding an immutable due date and an immutable late-fee Money.
`);
}
