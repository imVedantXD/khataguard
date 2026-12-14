import { Check, ChevronDown, ChevronRight, Code2, Copy, Cpu, Layers, Terminal } from 'lucide-react';
import { useState } from 'react';

const STAGE_SKELETONS = [
  { step: 1, key: 'vernacular_ingest', label: 'Vernacular Ingestion & Normalization' },
  { step: 2, key: 'gst_guardrails', label: 'CBIC GSTIN Mod-36 & HSN Guardrails' },
  { step: 3, key: 'adaption_memory', label: 'Adaption AI Continual Vendor Memory' },
  { step: 4, key: 'financial_scoring', label: 'Leakage Quantification & Ledger Commit' },
  { step: 5, key: 'autonomous_dispatch', label: 'Autonomous Dispute & GSTR-2B Action Prep' },
];

export function AdaptionTracePanel({ trace, isRunning, result, adaptionStatus, onToast }) {
  const [viewMode, setViewMode] = useState('trace'); // 'trace' | 'json'
  const [expandedStep, setExpandedStep] = useState(2);
  const [copied, setCopied] = useState(false);

  const totalMs = trace.reduce((acc, t) => acc + (t.latencyMs || 0), 0);

  const handleCopyJson = async () => {
    const data = result || { trace };
    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopied(true);
      onToast?.('Copied structured Adaption telemetry JSON');
      setTimeout(() => setCopied(false), 1600);
    } catch {
      onToast?.('Unable to access clipboard');
    }
  };

  return (
    <aside className="bg-[#0E1116] text-[#E6E8EC] border border-[#232730] rounded-xl flex flex-col overflow-hidden h-full min-h-[540px]">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#1E232D] flex items-center justify-between gap-2 bg-[#12161D]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-[13px] font-semibold text-white tracking-tight truncate">
                Under the Hood · Adaption Engine
              </h2>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-[#8E96A4] font-mono-num">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isRunning ? 'bg-amber-400 animate-pulse-dot' : 'bg-emerald-400'
                }`}
              />
              <span className="truncate">
                {result?.executionMode || adaptionStatus?.mode || 'adaption-hybrid-local'}
              </span>
              {totalMs > 0 && <span className="text-emerald-400">· {totalMs}ms</span>}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-[#0B0D12] p-0.5 rounded-lg border border-[#232730] shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('trace')}
            className={`px-2 py-1 rounded text-[11px] font-medium transition-colors flex items-center gap-1 cursor-pointer ${
              viewMode === 'trace'
                ? 'bg-[#1D232E] text-white'
                : 'text-[#8E96A4] hover:text-white'
            }`}
          >
            <Layers className="w-3 h-3" />
            Trace
          </button>
          <button
            type="button"
            onClick={() => setViewMode('json')}
            className={`px-2 py-1 rounded text-[11px] font-medium transition-colors flex items-center gap-1 cursor-pointer ${
              viewMode === 'json'
                ? 'bg-[#1D232E] text-white'
                : 'text-[#8E96A4] hover:text-white'
            }`}
          >
            <Code2 className="w-3 h-3" />
            JSON
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
        {viewMode === 'trace' ? (
          <>
            {trace.length === 0 && !isRunning ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4 py-12 text-[#7D8593]">
                <Terminal className="w-7 h-7 text-emerald-500/60 mb-3" />
                <p className="text-xs font-medium text-[#C9CFD9]">
                  Awaiting Adaption Pipeline Execution
                </p>
                <p className="text-[11px] mt-1 leading-relaxed max-w-[260px]">
                  Click <span className="text-emerald-400 font-medium">Instant Judge Demo</span> or run any invoice to stream live Mod-36 GSTIN proofs, HSN lookups, and vendor-memory diffs.
                </p>
              </div>
            ) : (
              STAGE_SKELETONS.map((skeleton) => {
                const stage = trace.find((t) => t.step === skeleton.step);
                const isActive = isRunning && !stage && trace.length === skeleton.step - 1;
                const isOpen = expandedStep === skeleton.step;
                const widthPct =
                  stage && totalMs > 0 ? Math.max(12, Math.min(100, Math.round((stage.latencyMs / totalMs) * 100))) : 0;

                return (
                  <div
                    key={skeleton.key}
                    className={`rounded-lg border transition-all ${
                      stage
                        ? 'bg-[#141922] border-[#242B38]'
                        : isActive
                          ? 'bg-[#141922]/80 border-emerald-500/40'
                          : 'bg-[#10131A] border-[#1B202B] opacity-55'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={!stage}
                      onClick={() => setExpandedStep(isOpen ? null : skeleton.step)}
                      className="w-full px-3 py-2.5 text-left flex items-start justify-between gap-2 cursor-pointer disabled:cursor-default"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className={`mt-0.5 w-5 h-5 rounded-md text-[10px] font-bold font-mono-num flex items-center justify-center shrink-0 ${
                            stage
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : isActive
                                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 animate-pulse'
                                : 'bg-[#1C212C] text-[#666E7C]'
                          }`}
                        >
                          0{skeleton.step}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-white truncate">
                            {skeleton.label}
                          </div>
                          {stage ? (
                            <p className="text-[11px] text-[#9BA3B1] mt-0.5 leading-snug">
                              {stage.summary}
                            </p>
                          ) : (
                            <p className="text-[11px] text-[#666E7C] mt-0.5">
                              {isActive ? 'Executing stage...' : 'Queued'}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {stage && (
                          <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-[#0B0E14] text-emerald-400 border border-[#232936]">
                            {stage.latencyMs}ms
                          </span>
                        )}
                        {stage &&
                          (isOpen ? (
                            <ChevronDown className="w-3.5 h-3.5 text-[#7C8492]" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5 text-[#7C8492]" />
                          ))}
                      </div>
                    </button>

                    {stage && (
                      <div className="px-3 pb-2">
                        <div className="h-1 w-full bg-[#0C0F14] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500/75 rounded-full transition-all duration-300"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {stage && isOpen && (
                      <div className="px-3 pb-3 pt-1 border-t border-[#1E2430]">
                        <div className="text-[10px] font-mono-num text-[#7B8494] mb-1.5">
                          ENGINE: <span className="text-[#C8D0DC]">{stage.engine}</span>
                        </div>
                        <pre className="text-[10.5px] leading-relaxed font-mono-num bg-[#0A0C10] text-emerald-300/90 p-2.5 rounded-md border border-[#1E2430] overflow-x-auto max-h-44">
                          {JSON.stringify(stage.payload, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </>
        ) : (
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono-num text-[#8E96A4]">
                Structured Output Payload
              </span>
              <button
                type="button"
                onClick={handleCopyJson}
                className="text-[11px] px-2 py-1 rounded bg-[#1B212C] hover:bg-[#252D3B] text-[#DCE1E8] flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied' : 'Copy JSON'}
              </button>
            </div>
            <pre className="flex-1 text-[10.5px] leading-relaxed font-mono-num bg-[#090B0F] text-[#B7F4D8] p-3 rounded-lg border border-[#1E2430] overflow-auto max-h-[450px]">
              {JSON.stringify(
                result
                  ? {
                      auditId: result.auditId,
                      executionMode: result.executionMode,
                      latencyMs: result.latencyMs,
                      totals: result.totals,
                      gstinVerification: result.invoice?.supplierCheck,
                      findings: result.findings,
                    }
                  : { status: 'Run an audit to inspect structured JSON output.' },
                null,
                2
              )}
            </pre>
          </div>
        )}
      </div>

      {/* Footer telemetry badge */}
      <div className="px-4 py-2 border-t border-[#1E232D] bg-[#10141B] flex items-center justify-between text-[10.5px] font-mono-num text-[#7E8796]">
        <span>CBIC Mod-36 · HSN Guard · Continual Memory</span>
        <span className="text-emerald-400">0-Hallucination Math</span>
      </div>
    </aside>
  );
}
