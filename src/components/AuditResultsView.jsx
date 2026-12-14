import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Copy,
  Download,
  FileCheck2,
  Lock,
  MessageSquareShare,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '../lib/format.js';

const SEVERITY_STYLE = {
  CRITICAL: 'bg-red-50 text-red-700 border-red-200',
  HIGH: 'bg-amber-50 text-amber-800 border-amber-200',
  MEDIUM: 'bg-stone-100 text-stone-700 border-stone-200',
};

export function AuditResultsView({ result, onTeachMemory, onLogDispute, onToast, disputeLogged }) {
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [teachingId, setTeachingId] = useState(null);

  if (!result) return null;

  const { totals, invoice, findings, items, whatsappDraft, auditId } = result;
  const isClean = findings.length === 0;

  const handleTeach = async (finding, action) => {
    setTeachingId(`${finding.id}-${action}`);
    try {
      const targetRate = action === 'ACCEPT_NEW_RATE' ? finding.billedRate : finding.contractRate;
      await onTeachMemory({
        vendorName: finding.vendorName || invoice.supplierName,
        skuLabel: finding.sku,
        skuKey: finding.skuKey,
        action,
        newRate: targetRate,
        maxVariancePct: action === 'LOCK_CONTRACT' ? 1.5 : 3.0,
      });
    } finally {
      setTeachingId(null);
    }
  };

  const handleCopyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(whatsappDraft);
      onToast?.('Copied Hinglish WhatsApp Debit Note');
    } catch {
      onToast?.('Clipboard permission unavailable');
    }
  };

  const waUrl = `https://wa.me/?text=${encodeURIComponent(whatsappDraft)}`;

  return (
    <div className="space-y-3.5">
      {/* Financial Exposure Summary Banner */}
      <div className="bg-white border border-[#E7E5E0] rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EFECE6]">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-mono-num px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-200">
                {auditId}
              </span>
              <h3 className="text-sm font-bold text-[#111315]">{invoice.supplierName}</h3>
              <span className="text-xs text-[#78716C] font-mono-num">
                #{invoice.invoiceNumber}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1 text-[11px] text-[#6B665F] font-mono-num flex-wrap">
              <span>GSTIN: {invoice.supplierGstin}</span>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                  invoice.supplierCheck?.valid
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {invoice.supplierCheck?.valid ? 'MOD-36 VALID' : 'MOD-36 INVALID'}
              </span>
              <span>·</span>
              <span>
                {invoice.isInterstate ? 'Interstate (IGST Required)' : 'Intrastate (CGST+SGST)'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`px-3 py-1.5 rounded-lg border text-right ${
                totals.riskScore >= 60
                  ? 'bg-red-50/70 border-red-200 text-red-800'
                  : totals.riskScore > 0
                    ? 'bg-amber-50/70 border-amber-200 text-amber-800'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              <div className="text-[10px] uppercase tracking-wider font-semibold opacity-80">
                Audit Risk Score
              </div>
              <div className="text-base font-bold font-mono-num leading-tight">
                {totals.riskScore} / 100
              </div>
            </div>
          </div>
        </div>

        {/* 4 Financial Breakdown Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3">
          <div className="rounded-lg bg-[#FAF9F6] border border-[#ECEAE4] px-3 py-2">
            <div className="text-[10.5px] text-[#6B665F] font-medium">Total Recoverable</div>
            <div className="text-lg font-bold font-mono-num text-emerald-700 mt-0.5">
              {formatINR(totals.totalRecoverableRs)}
            </div>
          </div>
          <div className="rounded-lg bg-[#FAF9F6] border border-[#ECEAE4] px-3 py-2">
            <div className="text-[10.5px] text-[#6B665F] font-medium">Direct Overbilled</div>
            <div className="text-lg font-bold font-mono-num text-[#111315] mt-0.5">
              {formatINR(totals.overbilledRs)}
            </div>
          </div>
          <div className="rounded-lg bg-[#FAF9F6] border border-[#ECEAE4] px-3 py-2">
            <div className="text-[10.5px] text-[#6B665F] font-medium">GST ITC at Risk</div>
            <div className="text-lg font-bold font-mono-num text-red-700 mt-0.5">
              {formatINR(totals.itcAtRiskRs)}
            </div>
          </div>
          <div className="rounded-lg bg-[#FAF9F6] border border-[#ECEAE4] px-3 py-2">
            <div className="text-[10.5px] text-[#6B665F] font-medium">Scheme Shortfall</div>
            <div className="text-lg font-bold font-mono-num text-amber-700 mt-0.5">
              {formatINR(totals.schemeShortfallRs)}
            </div>
          </div>
        </div>

        {/* Autonomous Action Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-3 mt-3 border-t border-[#EFECE6]">
          <button
            type="button"
            onClick={() => setShowWhatsAppModal(true)}
            className="px-3 py-1.5 rounded-lg bg-[#111315] hover:bg-[#24282E] text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <MessageSquareShare className="w-3.5 h-3.5 text-emerald-400" />
            WhatsApp Hinglish Debit Note
          </button>

          <button
            type="button"
            disabled={disputeLogged || isClean}
            onClick={() => onLogDispute?.(result)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-default ${
              disputeLogged
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-white hover:bg-stone-50 border-[#D9D6CE] text-[#111315] disabled:opacity-45'
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            {disputeLogged ? 'Recovery Ticket Logged' : 'Log Recovery Ticket'}
          </button>

          <a
            href={`/api/audits/${auditId}/export`}
            className="px-3 py-1.5 rounded-lg bg-white hover:bg-stone-50 border border-[#D9D6CE] text-[#111315] text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export GSTR-2B CSV
          </a>
        </div>
      </div>

      {/* Findings Cards */}
      <div className="bg-white border border-[#E7E5E0] rounded-xl overflow-hidden">
        <div className="px-4 py-2.5 border-b border-[#EFECE6] flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isClean ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-red-600" />
            )}
            <h4 className="text-xs font-bold uppercase tracking-[0.06em] text-[#111315]">
              {isClean
                ? '100% Compliant Invoice — Zero Leakage Found'
                : `Verifiable Leakage & Compliance Flags (${findings.length})`}
            </h4>
          </div>
          <span className="text-[11px] font-mono-num text-[#78716C]">
            Bill Value: {formatINR(totals.totalInvoiceRs)}
          </span>
        </div>

        {isClean ? (
          <div className="p-5 text-center text-xs text-[#57534E]">
            All GSTIN Mod-36 checksums, CBIC HSN slabs, arithmetic totals, and Adaption Vendor Memory rates matched cleanly. Safe to release payment!
          </div>
        ) : (
          <div className="divide-y divide-[#F0EDE7]">
            {findings.map((f) => (
              <div key={f.id} className="p-3.5 hover:bg-[#FCFBF9] transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wide ${
                          SEVERITY_STYLE[f.severity] || SEVERITY_STYLE.MEDIUM
                        }`}
                      >
                        {f.severity}
                      </span>
                      <span className="text-xs font-semibold text-[#111315]">{f.title}</span>
                    </div>
                    <p className="text-xs text-[#57534E] mt-1 leading-relaxed">{f.explanation}</p>
                    <div className="mt-1.5 inline-flex items-center gap-1.5 text-[10.5px] font-mono-num bg-[#F5F4F0] text-[#44403C] px-2 py-0.5 rounded border border-[#E7E5E0] max-w-full overflow-x-auto">
                      <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                      <span className="truncate">{f.deterministicProof}</span>
                    </div>

                    {/* Continual Learning Action: Teach KhataGuard Live */}
                    {f.canTeachMemory && (
                      <div className="flex flex-wrap items-center gap-2 mt-2.5">
                        <span className="text-[10.5px] text-emerald-800 font-medium flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          Teach Adaption Memory:
                        </span>
                        <button
                          type="button"
                          disabled={Boolean(teachingId)}
                          onClick={() => handleTeach(f, 'ACCEPT_NEW_RATE')}
                          className="text-[11px] px-2 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-medium transition-colors cursor-pointer"
                        >
                          {teachingId === `${f.id}-ACCEPT_NEW_RATE`
                            ? 'Adapting...'
                            : `Accept New Rate (₹${f.billedRate})`}
                        </button>
                        <button
                          type="button"
                          disabled={Boolean(teachingId)}
                          onClick={() => handleTeach(f, 'LOCK_CONTRACT')}
                          className="text-[11px] px-2 py-1 rounded-md bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 font-medium flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Lock className="w-3 h-3" />
                          {teachingId === `${f.id}-LOCK_CONTRACT`
                            ? 'Locking...'
                            : `Lock Contract ₹${f.contractRate}`}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold font-mono-num text-red-700">
                      -{formatINR(f.amountRs)}
                    </div>
                    <div className="text-[10px] font-mono-num uppercase text-[#78716C]">
                      {f.impactType.replace('_', ' ')}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Line-Item Verification Table */}
      <div className="bg-white border border-[#E7E5E0] rounded-xl overflow-hidden">
        <div className="px-4 py-2.5 border-b border-[#EFECE6] flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-[0.06em] text-[#111315]">
            Line-Item HSN & Adaption Rate Matrix
          </h4>
          <span className="text-[11px] text-[#78716C]">{items.length} SKUs verified</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#EFECE6] text-[10.5px] uppercase tracking-wider text-[#6B665F]">
                <th className="py-2 px-3 font-semibold">SKU & HSN</th>
                <th className="py-2 px-2.5 font-semibold text-right">Qty</th>
                <th className="py-2 px-2.5 font-semibold text-right">Billed Rate</th>
                <th className="py-2 px-2.5 font-semibold text-right">Memory Rate</th>
                <th className="py-2 px-2.5 font-semibold text-right">GST Slab</th>
                <th className="py-2 px-3 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EFE9]">
              {items.map((it, idx) => {
                const hasIssue = it.flags && it.flags.length > 0;
                return (
                  <tr key={`${it.skuName}-${idx}`} className="hover:bg-[#FCFBF9]">
                    <td className="py-2 px-3">
                      <div className="font-medium text-[#111315]">{it.skuName}</div>
                      <div className="text-[10.5px] font-mono-num text-[#78716C]">
                        HSN {it.hsn} · {it.hsnCategory}
                      </div>
                    </td>
                    <td className="py-2 px-2.5 text-right font-mono-num text-[#111315]">{it.qty}</td>
                    <td className="py-2 px-2.5 text-right font-mono-num font-medium text-[#111315]">
                      ₹{it.billedRate}
                    </td>
                    <td className="py-2 px-2.5 text-right font-mono-num text-[#57534E]">
                      {it.memoryMatch ? (
                        <div>
                          <span>₹{it.memoryMatch.contractRate}</span>
                          {it.rateVariancePct !== 0 && (
                            <span
                              className={`ml-1 text-[10px] ${
                                it.rateVariancePct > it.memoryMatch.maxVariancePct
                                  ? 'text-red-600 font-semibold'
                                  : 'text-emerald-700'
                              }`}
                            >
                              ({it.rateVariancePct > 0 ? '+' : ''}
                              {it.rateVariancePct}%)
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-stone-400">New</span>
                      )}
                    </td>
                    <td className="py-2 px-2.5 text-right font-mono-num">
                      <span
                        className={
                          it.billedGstRate > it.officialGstRate
                            ? 'text-red-700 font-semibold'
                            : 'text-[#111315]'
                        }
                      >
                        {it.billedGstRate}%
                      </span>
                      {it.billedGstRate !== it.officialGstRate && (
                        <span className="block text-[10px] text-emerald-700">
                          Official {it.officialGstRate}%
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-3 text-right">
                      {hasIssue ? (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-red-50 text-red-700 border border-red-200">
                          {it.flags[0].replace('_', ' ')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          VERIFIED
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* WhatsApp Hinglish Debit Note Modal */}
      {showWhatsAppModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#E7E5E0] rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#EFECE6] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#111315]">
                  Autonomous Hinglish WhatsApp Debit Note
                </h3>
                <p className="text-[11px] text-[#78716C]">
                  Ready to dispatch to {invoice.supplierName} · Bill #{invoice.invoiceNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowWhatsAppModal(false)}
                className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <pre className="whitespace-pre-wrap text-xs leading-relaxed font-sans bg-[#F4F9F6] border border-emerald-200/80 text-[#15241D] p-4 rounded-xl max-h-72 overflow-y-auto">
                {whatsappDraft}
              </pre>
              <div className="flex items-center justify-end gap-2 mt-4">
                <button
                  type="button"
                  onClick={handleCopyWhatsApp}
                  className="px-3.5 py-2 rounded-lg border border-[#D9D6CE] text-xs font-medium text-[#111315] hover:bg-stone-50 flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Message
                </button>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  Open in WhatsApp
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
