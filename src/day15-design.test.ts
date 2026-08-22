import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CardPayment,
  CashPayment,
  FineDesk,
  LibraryCredit,
  type PaymentMethod,
  ReceiptPrinter,
} from "./day15-design.ts";

class RecordingPrinter extends ReceiptPrinter {
  readonly calls: Array<{ patron: string; methodName: string; amount: number; detail: string }> = [];

  override print(patron: string, method: PaymentMethod, amount: number, detail: string): string {
    this.calls.push({ patron, methodName: method.name(), amount, detail });
    return super.print(patron, method, amount, detail);
  }
}

function collectReceipts(desk: FineDesk, patron: string, methods: PaymentMethod[], amount: number): string[] {
  const receipts: string[] = [];
  for (const method of methods) {
    receipts.push(desk.takePayment(patron, method, amount));
  }
  return receipts;
}

test("Cash, Card, and LibraryCredit satisfy PaymentMethod", () => {
  const methods: PaymentMethod[] = [
    new CashPayment(),
    new CardPayment("4242"),
    new LibraryCredit(20),
  ];
  assert.equal(methods[0]?.name(), "cash");
  assert.equal(methods[1]?.name(), "card •••• 4242");
  assert.equal(methods[2]?.name(), "library credit");
});

test("mixed PaymentMethod list is processed by one polymorphic caller", () => {
  const desk = new FineDesk(new ReceiptPrinter());
  const methods: PaymentMethod[] = [
    new CashPayment(),
    new CardPayment("4242"),
    new LibraryCredit(20),
  ];
  const receipts = collectReceipts(desk, "Ada", methods, 8);
  assert.equal(receipts.length, 3);
});

test("FineDesk produces three payment results in order", () => {
  const desk = new FineDesk(new ReceiptPrinter());
  const methods: PaymentMethod[] = [
    new CashPayment(),
    new CardPayment("4242"),
    new LibraryCredit(20),
  ];
  const receipts = collectReceipts(desk, "Ada", methods, 8);
  assert.match(receipts[0] ?? "", /cash/);
  assert.match(receipts[1] ?? "", /4242/);
  assert.match(receipts[2] ?? "", /library credit/);
});

test("FineDesk caller works without knowing concrete implementations", () => {
  const desk = new FineDesk(new ReceiptPrinter());
  const methods: PaymentMethod[] = [new CashPayment(), new CardPayment("9999")];
  for (const method of methods) {
    const receipt = desk.takePayment("Grace", method, 5);
    assert.match(receipt, /Grace/);
    assert.ok(receipt.includes(method.name()));
  }
});

test("ReceiptPrinter is used through composition", () => {
  const printer = new RecordingPrinter();
  const desk = new FineDesk(printer);
  const methods: PaymentMethod[] = [new CashPayment(), new CardPayment("4242")];
  collectReceipts(desk, "Ada", methods, 8);
  assert.equal(printer.calls.length, 2);
  assert.equal(printer.calls[0]?.methodName, "cash");
  assert.equal(printer.calls[1]?.methodName, "card •••• 4242");
});

test("FineDesk does not inherit from ReceiptPrinter", () => {
  assert.notEqual(Object.getPrototypeOf(FineDesk.prototype), ReceiptPrinter.prototype);
});

test("LibraryCredit fails fast when amount exceeds balance", () => {
  const credit = new LibraryCredit(5);
  assert.throws(() => credit.collect(8), /cannot cover/);
  assert.equal(credit.remaining(), 5);
});
