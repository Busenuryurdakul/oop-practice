/**
 * Day 14 — composition over a forced hierarchy
 *
 * A book is not a logger. Reuse the log by holding one, not by extending one.
 */

/** Awkward inheritance: PrintBook "is-a" AuditLog only to steal write(). */
export class AuditLog {
  private lines: string[] = [];

  write(event: string): void {
    this.lines.push(event);
  }

  history(): readonly string[] {
    return this.lines;
  }
}

/** Forced: the book inherits logging machinery it is not. */
export class LoggingBook extends AuditLog {
  constructor(private readonly title: string) {
    super();
  }

  checkout(): void {
    this.write(`checkout ${this.title}`);
  }
}

/** Composed: the book has a log and asks it to record events. */
export class PrintBook {
  constructor(
    private readonly title: string,
    private readonly audit: AuditLog = new AuditLog(),
  ) {}

  checkout(): void {
    this.audit.write(`checkout ${this.title}`);
  }

  history(): readonly string[] {
    return this.audit.history();
  }
}

/** Shared behavior via a helper, not another subclass. */
export class FeeRule {
  constructor(private readonly daily: number) {}

  charge(daysOverdue: number): number {
    return Math.max(0, daysOverdue) * this.daily;
  }
}

export class CirculatingTitle {
  constructor(
    private readonly title: string,
    private readonly fees: FeeRule,
  ) {}

  lateFee(daysOverdue: number): number {
    return this.fees.charge(daysOverdue);
  }

  label(): string {
    return this.title;
  }
}

export function runDay14(): void {
  console.log("=== Day 14: Composition instead of a forced hierarchy ===\n");

  console.log("Spot misuse — LoggingBook extends AuditLog:");
  console.log("  - A print book is not a log. is-a is false.");
  console.log("  - Callers can treat the book as an AuditLog and write random lines.");
  console.log("  - You cannot give two books the same shared log without more inheritance tricks.");

  const awkward = new LoggingBook("Dune");
  awkward.checkout();
  awkward.write("sneaky extra line");
  console.log("  Forced hierarchy history:", [...awkward.history()]);

  console.log("\nCompose instead — PrintBook holds an AuditLog:");
  const log = new AuditLog();
  const dune = new PrintBook("Dune", log);
  const kindred = new PrintBook("Kindred", log);
  dune.checkout();
  kindred.checkout();
  console.log("  Shared helper history:", [...log.history()]);

  console.log("\nBehavior sharing via FeeRule (not a LateFeeBook subclass tree):");
  const print = new CirculatingTitle("Dune", new FeeRule(3));
  const audio = new CirculatingTitle("Kindred", new FeeRule(1));
  console.log(`  ${print.label()} 4 days: $${print.lateFee(4).toFixed(2)}`);
  console.log(`  ${audio.label()} 4 days: $${audio.lateFee(4).toFixed(2)}`);

  console.log(`
Rule of thumb
- Inheritance: a true is-a, one level, same public contract (PrintBook is a LibraryItem).
- Composition: you want reuse, a helper, or a strategy (logging, fee rules, printers).
- If you are about to subclass so you can copy a method, stop and hold a field instead.
`);
}
