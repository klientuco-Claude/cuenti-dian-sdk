const assert = require('node:assert');
const { CuentiClient } = require('../src/index');

const client = new CuentiClient({ apiKey: 'test_key_sandbox', environment: 'sandbox' });

// Test 1: Tax calculation (19% IVA)
const line = client.calculateLineItem({ quantity: 2, unitPrice: 100000, taxRate: 0.19 });
assert.strictEqual(line.subtotal, 200000);
assert.strictEqual(line.taxAmount, 38000);
assert.strictEqual(line.total, 238000);

// Test 2: NIT without verification digit must fail
const invalidNit = client.validateCustomerPayload({
  documentType: 'NIT',
  documentNumber: '901555123',
  fullName: 'Molly Aid Service Company S.A.S. BIC',
  email: 'facturacion@klientu.co'
});
assert.strictEqual(invalidNit.valid, false);

// Test 3: Valid NIT payload
const validNit = client.validateCustomerPayload({
  documentType: 'NIT',
  documentNumber: '901555123',
  verificationDigit: '4',
  fullName: 'Molly Aid Service Company S.A.S. BIC',
  email: 'facturacion@klientu.co'
});
assert.strictEqual(validNit.valid, true);

console.log('All DIAN & Cuenti SDK tests passed.');
