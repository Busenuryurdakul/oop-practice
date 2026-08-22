/**
 * Day 13 — contracts
 *
 * The caller knows "something that can notify," not Email vs DeskSlip.
 */

export interface Notifier {
  deliver(message: string): string;
}

export class EmailNotifier implements Notifier {
  constructor(private readonly address: string) {}

  deliver(message: string): string {
    return `email → ${this.address}: ${message}`;
  }
}

export class DeskSlipNotifier implements Notifier {
  deliver(message: string): string {
    return `desk slip: ${message}`;
  }
}

/** Depends on the contract, not on EmailNotifier or DeskSlipNotifier. */
export function warnOverdue(channel: Notifier, title: string): string {
  return channel.deliver(`"${title}" is overdue.`);
}

export function runDay13(): void {
  console.log("=== Day 13: Contract — interface, two implementations, one caller ===\n");

  const email = new EmailNotifier("ada@library.test");
  const slip = new DeskSlipNotifier();

  console.log("Same warnOverdue(...) with both implementations:");
  console.log(" ", warnOverdue(email, "Dune"));
  console.log(" ", warnOverdue(slip, "Dune"));

  console.log(`
Depend on the contract
- warnOverdue accepts Notifier. Swap EmailNotifier for DeskSlipNotifier without rewriting it.
- Tests can pass a fake Notifier. That is the point of the interface.
`);
}
