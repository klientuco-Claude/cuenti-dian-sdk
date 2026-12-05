# cuenti-dian-sdk

Lightweight, zero-dependency Node.js SDK and pre-flight payload validator for **Cuenti Electronic Invoicing** and **Colombian DIAN** tax compliance.

## Why this project exists
Small businesses, legal-tech platforms, and service startups in Colombia and Latin America face a steep integration barrier when automating electronic invoicing. Most open-source ERPs lack native connectors for local DIAN validation rules (such as NIT verification digits, municipal tax codes, and exact IVA rounding), forcing developers into brittle no-code workarounds or expensive enterprise suites.

`cuenti-dian-sdk` extracts the core billing and validation layer we built for high-volume service operations into a clean, reusable open-source package.

## Features
- **Zero-dependency core** built on native Node.js `fetch`.
- **Pre-flight DIAN validation** for customer records (`CC`, `NIT` + verification digit) to prevent rejected electronic invoices.
- **Exact tax & line-item calculation** (`IVA 19%`, `5%`, `0%`) with deterministic rounding.
- **Webhook & SLA-ready architecture** designed to plug into automated billing triggers.

## Quick Start

```javascript
const { CuentiClient } = require('cuenti-dian-sdk');

const cuenti = new CuentiClient({
  apiKey: process.env.CUENTI_API_KEY,
  environment: 'production'
});

const invoice = await cuenti.createElectronicInvoice({
  customer: {
    documentType: 'NIT',
    documentNumber: '901555123',
    verificationDigit: '4',
    fullName: 'Acme Colombia S.A.S.',
    email: 'billing@acme.co'
  },
  items: [
    { quantity: 1, unitPrice: 250000, taxRate: 0.19 }
  ]
});
## Roadmap
- [ ] TypeScript strict type definitions (`.d.ts`)
- [ ] Webhook signature verification for asynchronous DIAN CUFE responses
- [ ] Credit note (`Nota Crédito`) and debit note (`Nota Débito`) builders
- [ ] Multi-country tax adapter pattern for LATAM e-invoicing

## License
MIT
