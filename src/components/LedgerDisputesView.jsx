import { CheckCircle2, Clock, Download, ExternalLink, IndianRupee } from 'lucide-react';
import { formatINR } from '../lib/format.js';

export function LedgerDisputesView({ audits, disputes, onResolveDispute, onOpenAudit }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Recovery Tickets / Disputes */}
      <div className="lg:col-span-5 bg-white border border-[#E7E5E0] rounded-xl overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-[#EFECE6] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#111315]">Distributor Recovery Tickets</h3>
            <p className="text-[11px] text-[#78716C]">
              Mark settled credit notes to update store ₹ Recovered live
            </p>
          </div>
          <span className="text-[11px] font-mono-num px-2 py-0.5 rounded bg-stone-100 text-stone-700">
            {disputes.length} tickets
          </span>
        </div>

        <div className="divide-y divide-[#F0EDE7] max-h-[520px] overflow-y-auto">
          {disputes.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#78716C]">
              No disputes logged yet. Run an audit and click &ldquo;Log Recovery Ticket&rdquo;.
            </div>
          ) : (
            disputes.map((d) => {
              const isRecovered = d.status === 'RECOVERED';
              return (
                <div key={d.id} className="p-3.5 hover:bg-[#FCFBF9] transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10.5px] font-mono-num text-[#78716C]">{d.id}</span>
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                            isRecovered
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {isRecovered ? 'CREDIT NOTE SETTLED' : 'PENDING DISTRIBUTOR'}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-[#111315] mt-1 truncate">
                        {d.supplier_name}
                      </div>
                      <div className="text-[11px] font-mono-num text-[#78716C]">
                        Bill #{d.invoice_number} · via {d.channel}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold font-mono-num text-[#111315]">
                        {formatINR(d.claim_amount_rs)}
                      </div>
                      {!isRecovered ? (
                        <button
                          type="button"
                          onClick={() => onResolveDispute(d.id, 'RECOVERED')}
                          className="mt-1.5 text-[11px] px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-medium flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          Mark Recovered
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10.5px] text-emerald-700 mt-1">
                          <IndianRupee className="w-3 h-3" />
                          Added to savings
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Audit History Table */}
      <div className="lg:col-span-7 bg-white border border-[#E7E5E0] rounded-xl overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-[#EFECE6] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#111315]">SQLite Persistent Audit Ledger</h3>
            <p className="text-[11px] text-[#78716C]">
              Every audited invoice is indexed for duplicate detection & GSTR-2B export
            </p>
          </div>
          <span className="text-[11px] font-mono-num text-emerald-700">WAL Persistent</span>
        </div>

        <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#EFECE6] text-[10.5px] uppercase tracking-wider text-[#6B665F]">
                <th className="py-2.5 px-3 font-semibold">Invoice & Vendor</th>
                <th className="py-2.5 px-2.5 font-semibold text-right">Exposure</th>
                <th className="py-2.5 px-2.5 font-semibold text-right">Risk</th>
                <th className="py-2.5 px-2.5 font-semibold text-right">Latency</th>
                <th className="py-2.5 px-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EFE9]">
              {audits.map((a) => (
                <tr key={a.id} className="hover:bg-[#FCFBF9]">
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-[#111315]">{a.supplier_name}</div>
                    <div className="text-[11px] font-mono-num text-[#78716C]">
                      {a.id} · #{a.invoice_number}
                    </div>
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono-num font-bold text-emerald-700">
                    {formatINR(a.total_recoverable_rs)}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono-num">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10.5px] font-semibold ${
                        a.risk_score >= 60
                          ? 'bg-red-50 text-red-700'
                          : a.risk_score > 0
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {a.risk_score}/100
                    </span>
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono-num text-[#6B665F]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {a.latency_ms}ms
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenAudit(a.id)}
                        className="px-2 py-1 rounded border border-[#D9D6CE] hover:bg-stone-50 text-[11px] font-medium text-[#111315] inline-flex items-center gap-1 cursor-pointer"
                      >
                        Inspect
                        <ExternalLink className="w-3 h-3" />
                      </button>
                      <a
                        href={`/api/audits/${a.id}/export`}
                        className="p-1.5 rounded border border-[#D9D6CE] hover:bg-stone-50 text-[#57534E]"
                        title="Download GSTR-2B CSV"
                      >
                        <Download className="w-3 h-3" />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
