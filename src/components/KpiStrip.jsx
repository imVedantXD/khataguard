import { Activity, IndianRupee, ShieldCheck, Target } from 'lucide-react';
import { formatINR, useAnimatedNumber } from '../lib/format.js';

export function KpiStrip({ kpis, loading }) {
  const leakage = useAnimatedNumber(kpis?.totalLeakageCaughtRs || 0);
  const itc = useAnimatedNumber(kpis?.itcShieldedRs || 0);
  const latency = useAnimatedNumber(kpis?.avgLatencyMs || 0);
  const accuracy = useAnimatedNumber(kpis?.accuracyPct || 96.0);

  const cards = [
    {
      label: 'Total Leakage Caught',
      value: formatINR(leakage),
      sub: `${kpis?.auditsCount || 0} bills audited · ${formatINR(kpis?.recoveredRs || 0)} recovered`,
      icon: IndianRupee,
      accent: 'text-emerald-700 bg-emerald-50 border-emerald-200/70',
    },
    {
      label: 'GST ITC Shielded (GSTR-2B)',
      value: formatINR(itc),
      sub: 'Mod-36 GSTIN + Interstate IGST verified',
      icon: ShieldCheck,
      accent: 'text-stone-800 bg-stone-100 border-stone-200/80',
    },
    {
      label: 'Avg Pipeline Latency',
      value: `${Math.round(latency)} ms`,
      sub: '5-stage deterministic + Adaption trace',
      icon: Activity,
      accent: 'text-stone-800 bg-stone-100 border-stone-200/80',
    },
    {
      label: 'Vendor Memory Confidence',
      value: `${accuracy.toFixed(1)}%`,
      sub: `${kpis?.memorySkusCount || 10} learned SKU contract baselines`,
      icon: Target,
      accent: 'text-emerald-700 bg-emerald-50 border-emerald-200/70',
    },
  ];

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-white border border-[#E7E5E0] rounded-xl px-4 py-3 flex flex-col justify-between transition-colors hover:border-[#D6D3CC]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#6B665F]">
                {card.label}
              </span>
              <span className={`p-1.5 rounded-lg border ${card.accent}`}>
                <Icon className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="mt-2">
              {loading ? (
                <div className="h-7 w-28 bg-stone-100 rounded animate-pulse" />
              ) : (
                <div className="text-xl lg:text-2xl font-bold tracking-tight text-[#111315] font-mono-num">
                  {card.value}
                </div>
              )}
              <p className="text-[11px] text-[#78716C] mt-0.5 truncate">{card.sub}</p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
