/**
 * Day 12 — override, super, substitution
 *
 * Same method name, different runtime behavior. Callers hold the base type.
 */

export class LibraryItem {
  constructor(protected readonly title: string) {}

  label(): string {
    return this.title;
  }

  /**
   * Default late fee: $2 per overdue day.
   * Subclasses override when the medium has a different replacement cost.
   */
  lateFee(daysOverdue: number): number {
    const days = Math.max(0, daysOverdue);
    return days * 2;
  }
}

export class PrintBook extends LibraryItem {
  /**
   * Override: a print copy can be damaged or lost, so the desk charges more.
   * super.lateFee keeps the shared "no negative days" rule; we only change the rate.
   */
  override lateFee(daysOverdue: number): number {
    return super.lateFee(daysOverdue) * 1.5;
  }
}

export class Audiobook extends LibraryItem {
  /**
   * Override: a digital copy is not a physical replacement. Cap the fee
   * so a long overdue stream does not look like a lost hardcover.
   */
  override lateFee(daysOverdue: number): number {
    return Math.min(6, super.lateFee(daysOverdue));
  }
}

export function runDay12(): void {
  console.log("=== Day 12: Override, super, substitution ===\n");

  const items: LibraryItem[] = [new PrintBook("Dune"), new Audiobook("Kindred")];

  console.log("Substitution: a LibraryItem[] of mixed subclasses, same call:");
  for (const item of items) {
    console.log(`  ${item.label()} — 4 days overdue: $${item.lateFee(4).toFixed(2)}`);
  }

  console.log(`
Why override
- PrintBook: physical replacement is expensive → 1.5× the base fee ($12 for 4 days).
- Audiobook: no physical copy to replace → cap at $6.
- Callers never ask "is this a PrintBook?". They call lateFee(); the right one runs.
`);
}
