/**
 * Cuenti & DIAN Electronic Invoicing SDK
 * Lightweight client for automated invoice generation, tax calculation (IVA/ReteFuente),
 * and payload validation for Colombian SMEs and SaaS platforms.
 */

class CuentiClient {
  constructor({ apiKey, baseUrl = 'https://api.cuenti.com/v1', environment = 'production' }) {
    if (!apiKey) {
      throw new Error('CuentiClient requires an apiKey.');
    }
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
    this.environment = environment;
  }

  /**
   * Calculates Colombian VAT (IVA) and validates line item totals before API dispatch.
   */
  calculateLineItem({ quantity, unitPrice, taxRate = 0.19 }) {
    if (quantity <= 0 || unitPrice < 0) {
      throw new Error('Invalid quantity or unit price.');
    }
    const subtotal = Number((quantity * unitPrice).toFixed(2));
    const taxAmount = Number((subtotal * taxRate).toFixed(2));
    const total = Number((subtotal + taxAmount).toFixed(2));

    return {
      quantity,
      unitPrice,
      taxRate,
      subtotal,
      taxAmount,
      total
    };
  }

  /**
   * Validates required DIAN customer identification fields (NIT / Cédula).
   */
  validateCustomerPayload(customer) {
    const required = ['documentType', 'documentNumber', 'fullName', 'email'];
    const missing = required.filter((field) => !customer || !customer[field]);

    if (missing.length > 0) {
      return {
        valid: false,
        errors: `Missing required DIAN customer fields: ${missing.join(', ')}`
      };
    }

    if (customer.documentType === 'NIT' && !customer.verificationDigit) {
      return {
        valid: false,
        errors: 'NIT requires a verificationDigit (Dígito de Verificación).'
      };
    }

    return { valid: true, errors: null };
  }

  /**
   * Dispatches an electronic invoice payload to Cuenti API.
   */
  async createElectronicInvoice({ customer, items, paymentMethod = 'CONTADO', notes = '' }) {
    const validation = this.validateCustomerPayload(customer);
    if (!validation.valid) {
      throw new Error(validation.errors);
    }

    const processedItems = items.map((item) => this.calculateLineItem(item));
    const grandTotal = processedItems.reduce((acc, item) => acc + item.total, 0);

    const payload = {
      environment: this.environment,
      customer,
      items: processedItems,
      paymentMethod,
      grandTotal: Number(grandTotal.toFixed(2)),
      notes
    };

    const response = await fetch(`${this.baseUrl}/invoices/electronic`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Cuenti API Error (${response.status}): ${errorText}`);
    }

    return response.json();
  }
}

module.exports = { CuentiClient };
