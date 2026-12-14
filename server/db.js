import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DB_PATH = process.env.DB_PATH || path.resolve(process.cwd(), 'data/khataguard.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

// Initialize normalized relational schema
db.exec(`
  CREATE TABLE IF NOT EXISTS sku_price_memory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vendor_name TEXT NOT NULL,
    sku_key TEXT NOT NULL,
    sku_label TEXT NOT NULL,
    hsn TEXT NOT NULL,
    contract_rate REAL NOT NULL,
    max_variance_pct REAL NOT NULL DEFAULT 3.0,
    active_scheme_label TEXT,
    scheme_buy_qty INTEGER DEFAULT 0,
    scheme_free_qty INTEGER DEFAULT 0,
    confidence REAL NOT NULL DEFAULT 0.94,
    adaptations_count INTEGER NOT NULL DEFAULT 1,
    last_updated TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(vendor_name, sku_key)
  );

  CREATE TABLE IF NOT EXISTS audits (
    id TEXT PRIMARY KEY,
    invoice_number TEXT NOT NULL,
    supplier_name TEXT NOT NULL,
    supplier_gstin TEXT NOT NULL,
    buyer_gstin TEXT NOT NULL,
    scenario_id TEXT,
    input_mode TEXT NOT NULL,
    execution_mode TEXT NOT NULL,
    total_invoice_rs REAL NOT NULL,
    overbilled_rs REAL NOT NULL,
    itc_at_risk_rs REAL NOT NULL,
    scheme_shortfall_rs REAL NOT NULL,
    total_recoverable_rs REAL NOT NULL,
    risk_score INTEGER NOT NULL,
    latency_ms INTEGER NOT NULL,
    whatsapp_draft TEXT NOT NULL,
    findings_json TEXT NOT NULL,
    items_json TEXT NOT NULL,
    trace_json TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS disputes (
    id TEXT PRIMARY KEY,
    audit_id TEXT NOT NULL,
    invoice_number TEXT NOT NULL,
    supplier_name TEXT NOT NULL,
    claim_amount_rs REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'OPEN',
    channel TEXT NOT NULL DEFAULT 'WHATSAPP',
    debit_note_text TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    resolved_at TEXT,
    FOREIGN KEY (audit_id) REFERENCES audits(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS adaption_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_type TEXT NOT NULL,
    vendor_name TEXT NOT NULL,
    sku_label TEXT NOT NULL,
    previous_rate REAL,
    new_rate REAL,
    policy_note TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

function seedInitialMemory() {
  const count = db.prepare('SELECT COUNT(*) as c FROM sku_price_memory').get().c;
  if (count > 0) return;

  const seedRows = [
    // Sharma FMCG Distributors (Delhi Kirana)
    ['Sharma FMCG Distributors', 'aashirvaad_atta_10kg', 'Aashirvaad Shudh Chakki Atta 10kg', '1101', 392, 2.5, null, 0, 0, 0.97, 4],
    ['Sharma FMCG Distributors', 'maggi_masala_12pack', 'Maggi 2-Min Masala Noodles (12-Pack Case)', '1902', 148, 3.0, 'Buy 12 Cases Get 1 Case Free', 12, 1, 0.96, 6],
    ['Sharma FMCG Distributors', 'tata_tea_gold_500g', 'Tata Tea Gold 500g Pouch', '0902', 245, 3.0, null, 0, 0, 0.95, 3],
    ['Sharma FMCG Distributors', 'dettol_soap_4pack', 'Dettol Original Bathing Soap (4x125g)', '3401', 132, 3.0, null, 0, 0, 0.94, 2],

    // Patel Agro & Oils Wholesale (Gujarat -> Maharashtra)
    ['Patel Agro & Oils Wholesale', 'fortune_soyabean_15l', 'Fortune Refined Soyabean Oil 15L Tin', '1507', 1940, 3.5, null, 0, 0, 0.96, 5],
    ['Patel Agro & Oils Wholesale', 'surf_excel_matic_2kg', 'Surf Excel Matic Front Load 2kg', '3402', 395, 2.5, 'Buy 10 Packs Get 1 Free', 10, 1, 0.95, 3],
    ['Patel Agro & Oils Wholesale', 'daawat_basmati_5kg', 'Daawat Rozana Basmati Rice 5kg', '1006', 410, 3.0, null, 0, 0, 0.93, 2],

    // Lakshmi Medicos & Kirana Supply (Bengaluru)
    ['Lakshmi Medicos & Kirana Supply', 'electral_ors_box', 'Electral ORS Powder (Box of 20 Sachets)', '3004', 340, 2.0, null, 0, 0, 0.98, 7],
    ['Lakshmi Medicos & Kirana Supply', 'glucon_d_500g', 'Glucon-D Tangy Orange 500g Jar', '1702', 152, 3.0, 'Buy 15 Jars Get 2 Free', 15, 2, 0.95, 4],
    ['Lakshmi Medicos & Kirana Supply', 'good_knight_refill', 'Good Knight Gold Flash Refill (Pack of 4)', '3808', 268, 3.0, null, 0, 0, 0.94, 3],
  ];

  const insert = db.prepare(`
    INSERT INTO sku_price_memory
      (vendor_name, sku_key, sku_label, hsn, contract_rate, max_variance_pct, active_scheme_label, scheme_buy_qty, scheme_free_qty, confidence, adaptations_count)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const row of seedRows) {
    insert.run(...row);
  }

  // Seed one prior historical audit so duplicate detection works authentically for Scenario 3
  // and the dashboard shows realistic store baselines without looking empty.
  const priorAuditCount = db.prepare('SELECT COUNT(*) as c FROM audits').get().c;
  if (priorAuditCount === 0) {
    db.prepare(`
      INSERT INTO audits (
        id, invoice_number, supplier_name, supplier_gstin, buyer_gstin,
        scenario_id, input_mode, execution_mode, total_invoice_rs,
        overbilled_rs, itc_at_risk_rs, scheme_shortfall_rs, total_recoverable_rs,
        risk_score, latency_ms, whatsapp_draft, findings_json, items_json, trace_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '-2 days'))
    `).run(
      'AUD-BLR-8801',
      'LMK/26-27/4419',
      'Lakshmi Medicos & Kirana Supply',
      '29AABCL4512N1Z1',
      '29AAJCG8821K1Z8',
      'lakshmi-duplicate-seed',
      'INVOICE_TEXT',
      'adaption-hybrid-local',
      15240,
      960,
      0,
      304,
      1264,
      48,
      1180,
      'Namaste Lakshmi Medicos, Bill #LMK/26-27/4419 verified via KhataGuard. Credit note of ₹1,264 requested for Glucon-D scheme & rate variance.',
      JSON.stringify([]),
      JSON.stringify([]),
      JSON.stringify([])
    );

    db.prepare(`
      INSERT INTO disputes (id, audit_id, invoice_number, supplier_name, claim_amount_rs, status, channel, debit_note_text, created_at, resolved_at)
      VALUES (?, ?, ?, ?, ?, 'RECOVERED', 'WHATSAPP', ?, datetime('now', '-2 days'), datetime('now', '-1 day'))
    `).run(
      'DSP-8801',
      'AUD-BLR-8801',
      'LMK/26-27/4419',
      'Lakshmi Medicos & Kirana Supply',
      1264,
      'Namaste Lakshmi Medicos, Bill #LMK/26-27/4419 credit note of ₹1,264 settled.'
    );
  }
}

seedInitialMemory();

export function normalizeSkuKey(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

export function findMemoryEntry(vendorName, skuName) {
  const exactKey = normalizeSkuKey(skuName);
  const exact = db
    .prepare('SELECT * FROM sku_price_memory WHERE LOWER(vendor_name) = LOWER(?) AND sku_key = ?')
    .get(vendorName, exactKey);
  if (exact) return exact;

  // Fuzzy token match against vendor's learned SKUs
  const allVendorSkus = db
    .prepare('SELECT * FROM sku_price_memory WHERE LOWER(vendor_name) = LOWER(?)')
    .all(vendorName);

  const tokens = exactKey.split('_').filter((t) => t.length > 2);
  let best = null;
  let bestScore = 0;

  for (const row of allVendorSkus) {
    const targetTokens = row.sku_key.split('_');
    const overlap = tokens.filter((t) => targetTokens.some((tt) => tt.includes(t) || t.includes(tt))).length;
    const score = overlap / Math.max(1, Math.min(tokens.length, targetTokens.length));
    if (score >= 0.45 && score > bestScore) {
      best = row;
      bestScore = score;
    }
  }
  return best;
}

export function findDuplicateInvoice(invoiceNumber, supplierName) {
  return db
    .prepare('SELECT id, created_at FROM audits WHERE LOWER(invoice_number) = LOWER(?) AND LOWER(supplier_name) = LOWER(?) ORDER BY created_at DESC LIMIT 1')
    .get(invoiceNumber, supplierName);
}
