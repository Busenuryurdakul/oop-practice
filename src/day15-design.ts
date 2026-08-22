/**
 * Day 15 — contract + polymorphism + composition
 *
 * Library fine payments. One PaymentMethod contract, mixed implementations,
 * a shared ReceiptPrinter by composition — not a payment-class tower.
 */

export interface PaymentMethod {
  name(): string;
  collect(amount: number): string;
}

export class CashPayment implements PaymentMethod {
  name(): string {
    return "cash";
  }

  collect(amount: number): string {
    return `received $${amount.toFixed(2)} in cash`;
  }
}

export class CardPayment implements PaymentMethod {
  constructor(private readonly lastFour: string) {}

  name(): string {
    return `card •••• ${this.lastFour}`;
  }

  collect(amount: number): string {
    return `charged $${amount.toFixed(2)} to ${this.name()}`;
  }
}

export class LibraryCredit implements PaymentMethod {
  constructor(private balance: number) {}

  name(): string {
    return "library credit";
  }

  remaining(): number {
    return this.balance;
  }

  collect(amount: number): string {
    if (amount > this.balance) {
      throw new Error(`Credit $${this.balance.toFixed(2)} cannot cover $${amount.toFixed(2)}.`);
    }
    this.balance -= amount;
    return `applied $${amount.toFixed(2)} from library credit (left $${this.balance.toFixed(2)})`;
  }
}

/** Shared behavior via composition — payments are not printers. */
export class ReceiptPrinter {
  print(patron: string, method: PaymentMethod, amount: number, detail: string): string {
    return `RECEIPT ${patron} / ${method.name()} / $${amount.toFixed(2)} / ${detail}`;
  }
}

export class FineDesk {
  constructor(private readonly printer: ReceiptPrinter) {}

  takePayment(patron: string, method: PaymentMethod, amount: number): string {
    const detail = method.collect(amount);
    return this.printer.print(patron, method, amount, detail);
  }
}

export function runDay15(): void {
  console.log("=== Day 15: Payments — contract, polymorphic loop, composition ===\n");

  const desk = new FineDesk(new ReceiptPrinter());
  const methods: PaymentMethod[] = [
    new CashPayment(),
    new CardPayment("4242"),
    new LibraryCredit(20),
  ];

  const fine = 8;
  console.log("Polymorphic loop — one desk, mixed PaymentMethod values:");
  for (const method of methods) {
    console.log(" ", desk.takePayment("Ada", method, fine));
  }

  console.log(`
Critique — where deep inheritance was skipped
- Cash / Card / Credit all implement PaymentMethod. None extends another.
- Receipt text lives on ReceiptPrinter, held by FineDesk. A payment is not a printer.
- One-level contract + composition is enough. No Payment → CardPayment → ChipCard → VisaChipCard tower.
`);
}
