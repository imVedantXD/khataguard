import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { applyAdaptiveFeedback, getAdaptionStatus, runAdaptionAuditPipeline } from './adaptionService.js';
import { db } from './db.js';
import { DEMO_SCENARIOS } from './demoScenarios.js';

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Demo-Day resilience: rate limit audit endpoints gently so judges never get blocked
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Rate limit reached — please wait a few seconds before running another audit.' },
});
app.use('/api/', apiLimiter);

// Health & Adaption status
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'KhataGuard API',
    version: '1.0.0',
    adaption: getAdaptionStatus(),
    timestamp: new Date().toISOString(),
  });
});

// Pre-loaded Judge Demo Scenarios
app.get('/api/scenarios', (_req, res) => {
  res.json({ scenarios: DEMO_SCENARIOS });
});

// Real SQLite-backed Dashboard Telemetry & KPIs
app.get('/api/dashboard', (_req, res) => {
  const agg = db
    .prepare(`
      SELECT
        COUNT(*) as auditsCount,
        COALESCE(SUM(total_recoverable_rs), 0) as totalLeakageCaughtRs,
        COALESCE(SUM(itc_at_risk_rs), 0) as itcShieldedRs,
        COALESCE(SUM(overbilled_rs + scheme_shortfall_rs), 0) as directOverchargeRs,
        COALESCE(AVG(latency_ms), 920) as avgLatencyMs
      FROM audits
    `)
    .get();

  const disputeAgg = db
    .prepare(`
      SELECT
        COUNT(*) as totalDisputes,
        COALESCE(SUM(CASE WHEN status = 'RECOVERED' THEN claim_amount_rs ELSE 0 END), 0) as recoveredRs,
        COALESCE(SUM(CASE WHEN status = 'OPEN' THEN claim_amount_rs ELSE 0 END), 0) as pendingDisputesRs
      FROM disputes
    `)
    .get();

  const recentAudits = db
    .prepare(`
      SELECT id, invoice_number, supplier_name, total_invoice_rs, overbilled_rs,
             itc_at_risk_rs, scheme_shortfall_rs, total_recoverable_rs, risk_score,
             latency_ms, execution_mode, created_at
      FROM audits
      ORDER BY created_at DESC
      LIMIT 15
    `)
    .all();

  const memoryStats = db
    .prepare('SELECT COUNT(*) as skuCount, COALESCE(AVG(confidence), 0.96) as avgConfidence FROM sku_price_memory')
    .get();

  res.json({
    kpis: {
      auditsCount: agg.auditsCount,
      totalLeakageCaughtRs: Math.round(agg.totalLeakageCaughtRs),
      itcShieldedRs: Math.round(agg.itcShieldedRs),
      directOverchargeRs: Math.round(agg.directOverchargeRs),
      recoveredRs: Math.round(disputeAgg.recoveredRs),
      pendingDisputesRs: Math.round(disputeAgg.pendingDisputesRs),
      avgLatencyMs: Math.round(agg.avgLatencyMs),
      accuracyPct: Number((memoryStats.avgConfidence * 100).toFixed(1)),
      memorySkusCount: memoryStats.skuCount,
    },
    adaption: getAdaptionStatus(),
    recentAudits,
  });
});

// SSE Streaming Audit Endpoint (Powers Live "Under the Hood / Adaption Engine" Trace)
app.post('/api/audit/stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (payload) => {
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  try {
    const body = req.body || {};
    let input = {
      scenarioId: body.scenarioId || null,
      inputMode: body.inputMode || 'INVOICE_TEXT',
      rawInvoiceText: body.rawInvoiceText || '',
      hinglishNote: body.hinglishNote || '',
      structuredPayload: body.structuredPayload || null,
    };

    if (body.scenarioId && !body.structuredPayload) {
      const scenario = DEMO_SCENARIOS.find((s) => s.id === body.scenarioId);
      if (scenario) {
        input = {
          scenarioId: scenario.id,
          inputMode: 'JUDGE_DEMO_SCENARIO',
          rawInvoiceText: scenario.rawInvoiceText,
          hinglishNote: scenario.hinglishNote,
          structuredPayload: scenario.structuredPayload,
        };
      }
    }

    await runAdaptionAuditPipeline(input, (evt) => sendEvent(evt));
    res.end();
  } catch (err) {
    sendEvent({ type: 'error', error: err.message || 'Audit pipeline failed cleanly' });
    res.end();
  }
});

// Synchronous JSON Audit Endpoint
app.post('/api/audit', async (req, res) => {
  try {
    const body = req.body || {};
    let input = body;
    if (body.scenarioId && !body.structuredPayload) {
      const scenario = DEMO_SCENARIOS.find((s) => s.id === body.scenarioId);
      if (scenario) {
        input = {
          scenarioId: scenario.id,
          inputMode: 'JUDGE_DEMO_SCENARIO',
          rawInvoiceText: scenario.rawInvoiceText,
          hinglishNote: scenario.hinglishNote,
          structuredPayload: scenario.structuredPayload,
        };
      }
    }
    const result = await runAdaptionAuditPipeline(input);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to execute audit pipeline' });
  }
});

// Fetch Single Audit Detail
app.get('/api/audits/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM audits WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Audit not found' });
  res.json({
    ...row,
    findings: JSON.parse(row.findings_json || '[]'),
    items: JSON.parse(row.items_json || '[]'),
    trace: JSON.parse(row.trace_json || '[]'),
  });
});

// Real Downloadable GSTR-2B Reconciliation CSV Export
app.get('/api/audits/:id/export', (req, res) => {
  const row = db.prepare('SELECT * FROM audits WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Audit not found' });

  const items = JSON.parse(row.items_json || '[]');
  const headers = [
    'Audit_ID',
    'Invoice_No',
    'Supplier_Name',
    'Supplier_GSTIN',
    'Buyer_GSTIN',
    'SKU_Description',
    'HSN',
    'Qty',
    'Billed_Rate_INR',
    'Contract_Rate_INR',
    'Taxable_Value_INR',
    'Billed_GST_Pct',
    'Official_HSN_GST_Pct',
    'GSTR2B_Flags',
  ];

  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const csvRows = [headers.join(',')];

  for (const it of items) {
    csvRows.push(
      [
        row.id,
        row.invoice_number,
        row.supplier_name,
        row.supplier_gstin,
        row.buyer_gstin,
        it.skuName,
        it.hsn,
        it.qty,
        it.billedRate,
        it.memoryMatch?.contractRate ?? '',
        it.billedTaxable,
        it.billedGstRate,
        it.officialGstRate,
        (it.flags || []).join('|') || 'CLEAN',
      ]
        .map(escapeCsv)
        .join(',')
    );
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="KhataGuard_GSTR2B_${row.id}.csv"`);
  res.send(csvRows.join('\n'));
});

// Disputes Ledger APIs
app.get('/api/disputes', (_req, res) => {
  const disputes = db.prepare('SELECT * FROM disputes ORDER BY created_at DESC').all();
  res.json({ disputes });
});

app.post('/api/disputes', (req, res) => {
  const { auditId, invoiceNumber, supplierName, claimAmountRs, debitNoteText, channel = 'WHATSAPP' } = req.body || {};
  if (!auditId || !invoiceNumber || !supplierName) {
    return res.status(400).json({ error: 'auditId, invoiceNumber, and supplierName are required' });
  }
  const existing = db.prepare('SELECT * FROM disputes WHERE audit_id = ?').get(auditId);
  if (existing) {
    return res.json({ dispute: existing, alreadyExists: true });
  }
  const id = `DSP-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  db.prepare(`
    INSERT INTO disputes (id, audit_id, invoice_number, supplier_name, claim_amount_rs, status, channel, debit_note_text)
    VALUES (?, ?, ?, ?, ?, 'OPEN', ?, ?)
  `).run(id, auditId, invoiceNumber, supplierName, Number(claimAmountRs || 0), channel, debitNoteText || '');

  const dispute = db.prepare('SELECT * FROM disputes WHERE id = ?').get(id);
  res.status(201).json({ dispute });
});

app.patch('/api/disputes/:id', (req, res) => {
  const { status } = req.body || {};
  if (!['OPEN', 'RECOVERED', 'DISMISSED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid dispute status' });
  }
  const resolvedAt = status === 'RECOVERED' ? new Date().toISOString() : null;
  const info = db
    .prepare('UPDATE disputes SET status = ?, resolved_at = ? WHERE id = ?')
    .run(status, resolvedAt, req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Dispute not found' });
  const updated = db.prepare('SELECT * FROM disputes WHERE id = ?').get(req.params.id);
  res.json({ dispute: updated });
});

// Adaption AI Continual Context Memory APIs
app.get('/api/memory', (_req, res) => {
  const memory = db.prepare('SELECT * FROM sku_price_memory ORDER BY vendor_name, sku_label').all();
  const events = db.prepare('SELECT * FROM adaption_events ORDER BY created_at DESC LIMIT 20').all();
  res.json({ memory, events, status: getAdaptionStatus() });
});

app.post('/api/adaption/feedback', (req, res) => {
  const { vendorName, skuLabel, skuKey, action, newRate, maxVariancePct, schemeLabel } = req.body || {};
  if (!vendorName || !skuLabel || newRate == null || Number.isNaN(Number(newRate))) {
    return res.status(400).json({ error: 'vendorName, skuLabel, and numeric newRate are required' });
  }
  const result = applyAdaptiveFeedback({
    vendorName,
    skuLabel,
    skuKey,
    action,
    newRate: Number(newRate),
    maxVariancePct: maxVariancePct != null ? Number(maxVariancePct) : 2.5,
    schemeLabel: schemeLabel || null,
  });
  res.json({ ok: true, ...result });
});

// Serve built frontend in production (single-port deploy ready for Render / Railway / Rack'Em)
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`KhataGuard server listening on http://0.0.0.0:${PORT}`);
});
