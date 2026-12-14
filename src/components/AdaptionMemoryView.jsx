import { BrainCircuit, Plus, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '../lib/format.js';

export function AdaptionMemoryView({ memory, events, onSaveRule }) {
  const [vendorName, setVendorName] = useState('Sharma FMCG Distributors');
  const [skuLabel, setSkuLabel] = useState('Aashirvaad Shudh Chakki Atta 10kg');
  const [newRate, setNewRate] = useState('392');
  const [maxVariancePct, setMaxVariancePct] = useState('2.5');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!vendorName.trim() || !skuLabel.trim() || !newRate) return;
    setSaving(true);
    try {
      await onSaveRule({
        vendorName: vendorName.trim(),
        skuLabel: skuLabel.trim(),
        action: 'LOCK_CONTRACT',
        newRate: Number(newRate),
        maxVariancePct: Number(maxVariancePct || 2.5),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left: Continual Vendor Price Memory Table */}
      <div className="lg:col-span-8 bg-white border border-[#E7E5E0] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#EFECE6] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#111315]">
              Adaption AI Continual Vendor Price Memory
            </h3>
            <p className="text-[11px] text-[#78716C]">
              Store-specific SKU contract rates & trade schemes updated continuously from merchant feedback
            </p>
          </div>
          <span className="text-[11px] font-mono-num px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
            {memory.length} SKUs Learned
          </span>
        </div>

        <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#EFECE6] text-[10.5px] uppercase tracking-wider text-[#6B665F]">
                <th className="py-2.5 px-3 font-semibold">Distributor & SKU</th>
                <th className="py-2.5 px-2.5 font-semibold text-right">Contract Rate</th>
                <th className="py-2.5 px-2.5 font-semibold text-right">Tolerance</th>
                <th className="py-2.5 px-2.5 font-semibold">Active Trade Scheme</th>
                <th className="py-2.5 px-3 font-semibold text-right">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EFE9]">
              {memory.map((row) => (
                <tr key={row.id} className="hover:bg-[#FCFBF9]">
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-[#111315]">{row.sku_label}</div>
                    <div className="text-[11px] text-[#78716C]">
                      {row.vendor_name} · <span className="font-mono-num">HSN {row.hsn}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono-num font-bold text-[#111315]">
                    {formatINR(row.contract_rate)}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono-num text-[#57534E]">
                    ±{row.max_variance_pct}%
                  </td>
                  <td className="py-2.5 px-2.5">
                    {row.active_scheme_label ? (
                      <span className="text-[10.5px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                        {row.active_scheme_label}
                      </span>
                    ) : (
                      <span className="text-[11px] text-stone-400">—</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono-num">
                    <span className="text-emerald-700 font-semibold">
                      {Math.round(row.confidence * 100)}%
                    </span>
                    <span className="block text-[10px] text-[#78716C]">
                      {row.adaptations_count} updates
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right: Live Trainer + Adaptation Events */}
      <div className="lg:col-span-4 space-y-4">
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E7E5E0] rounded-xl p-4 space-y-3"
        >
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-emerald-700" />
            <h4 className="text-xs font-bold uppercase tracking-[0.06em] text-[#111315]">
              Live Policy Adaptation
            </h4>
          </div>
          <p className="text-[11px] text-[#6B665F]">
            Update a distributor contract rate here — your very next audit reflects it immediately with zero redeployment.
          </p>

          <div>
            <label className="block text-[11px] font-medium text-[#57534E] mb-1">Distributor</label>
            <input
              type="text"
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#D9D6CE] text-xs focus:outline-none focus:border-emerald-600"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#57534E] mb-1">SKU Name</label>
            <input
              type="text"
              value={skuLabel}
              onChange={(e) => setSkuLabel(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#D9D6CE] text-xs focus:outline-none focus:border-emerald-600"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-[#57534E] mb-1">
                Contract Rate (₹)
              </label>
              <input
                type="number"
                step="0.5"
                value={newRate}
                onChange={(e) => setNewRate(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#D9D6CE] text-xs font-mono-num focus:outline-none focus:border-emerald-600"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#57534E] mb-1">
                Max Drift (%)
              </label>
              <input
                type="number"
                step="0.5"
                value={maxVariancePct}
                onChange={(e) => setMaxVariancePct(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#D9D6CE] text-xs font-mono-num focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2 rounded-lg bg-[#111315] hover:bg-[#23272D] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            Commit to Adaption Memory
          </button>
        </form>

        <div className="bg-white border border-[#E7E5E0] rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#EFECE6]">
            <h4 className="text-xs font-bold uppercase tracking-[0.06em] text-[#111315]">
              Recent Adaptation Events ({events.length})
            </h4>
          </div>
          <div className="divide-y divide-[#F2EFE9] max-h-56 overflow-y-auto">
            {events.length === 0 ? (
              <div className="p-4 text-[11px] text-[#78716C]">
                Click &ldquo;Accept New Rate&rdquo; or &ldquo;Lock Contract&rdquo; on any flagged SKU to see live continual adaptation events here.
              </div>
            ) : (
              events.map((ev) => (
                <div key={ev.id} className="p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#111315] truncate">{ev.sku_label}</span>
                    <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 shrink-0">
                      ₹{ev.previous_rate ?? '—'} → ₹{ev.new_rate}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6B665F] mt-0.5 leading-snug">{ev.policy_note}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
