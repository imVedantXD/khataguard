import {
  AlertCircle,
  BrainCircuit,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  History,
  Play,
  RefreshCw,
  Shield,
  SlidersHorizontal,
  Upload,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AdaptionMemoryView } from './components/AdaptionMemoryView.jsx';
import { AdaptionTracePanel } from './components/AdaptionTracePanel.jsx';
import { AuditResultsView } from './components/AuditResultsView.jsx';
import { KpiStrip } from './components/KpiStrip.jsx';
import { LedgerDisputesView } from './components/LedgerDisputesView.jsx';
import { formatINR, streamAuditRequest } from './lib/format.js';

const STEP_LABELS = ['Ingest', 'GST Mod-36', 'Adaption Memory', 'Score', 'Dispatch'];

export default function App() {
  const [activeTab, setActiveTab] = useState('studio'); // 'studio' | 'ledger' | 'memory'
  const [scenarios, setScenarios] = useState([]);
  const [selectedScenarioId, setSelectedScenarioId] = useState('sharma-delhi-kirana');
  const [rawInvoiceText, setRawInvoiceText] = useState('');
  const [hinglishNote, setHinglishNote] = useState('');
  const [showEditor, setShowEditor] = useState(true);

  const [dashboard, setDashboard] = useState(null);
  const [disputes, setDisputes] = useState([]);
  const [memoryData, setMemoryData] = useState({ memory: [], events: [] });
  const [loadingDash, setLoadingDash] = useState(true);

  const [isRunning, setIsRunning] = useState(false);
  const [trace, setTrace] = useState([]);
  const [result, setResult] = useState(null);
  const [disputeLoggedIds, setDisputeLoggedIds] = useState(new Set());
  const [errorMsg, setErrorMsg] = useState(null);
  const [toast, setToast] = useState(null);

  const fileInputRef = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  const refreshAllData = useCallback(async () => {
    try {
      const [dashRes, dispRes, memRes] = await Promise.all([
        fetch('/api/dashboard'),
        fetch('/api/disputes'),
        fetch('/api/memory'),
      ]);
      if (dashRes.ok) setDashboard(await dashRes.json());
      if (dispRes.ok) {
        const d = await dispRes.json();
        setDisputes(d.disputes || []);
        setDisputeLoggedIds(new Set((d.disputes || []).map((x) => x.audit_id)));
      }
      if (memRes.ok) setMemoryData(await memRes.json());
    } catch {
      // Keep previous data gracefully
    } finally {
      setLoadingDash(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const scRes = await fetch('/api/scenarios');
        if (scRes.ok) {
          const data = await scRes.json();
          const list = data.scenarios || [];
          setScenarios(list);
          if (list[0]) {
            setSelectedScenarioId(list[0].id);
            setRawInvoiceText(list[0].rawInvoiceText);
            setHinglishNote(list[0].hinglishNote);
          }
        }
      } catch {
        setErrorMsg('Unable to load demo scenarios. Retrying server connection...');
      }
      await refreshAllData();
    })();
  }, [refreshAllData]);

  const selectScenario = (sc) => {
    setSelectedScenarioId(sc.id);
    setRawInvoiceText(sc.rawInvoiceText);
    setHinglishNote(sc.hinglishNote);
    setErrorMsg(null);
  };

  const executeAudit = useCallback(
    async ({ scenarioId = null, customRaw = null, customNote = null } = {}) => {
      setActiveTab('studio');
      setIsRunning(true);
      setErrorMsg(null);
      setTrace([]);
      setResult(null);

      const activeScenario = scenarioId ? scenarios.find((s) => s.id === scenarioId) : null;
      const isUnmodifiedScenario =
        activeScenario &&
        (customRaw == null || customRaw === activeScenario.rawInvoiceText) &&
        (customNote == null || customNote === activeScenario.hinglishNote);

      const payload = isUnmodifiedScenario
        ? {
            scenarioId: activeScenario.id,
            inputMode: 'JUDGE_DEMO_SCENARIO',
            rawInvoiceText: activeScenario.rawInvoiceText,
            hinglishNote: activeScenario.hinglishNote,
            structuredPayload: activeScenario.structuredPayload,
          }
        : {
            scenarioId: null,
            inputMode: 'CUSTOM_INVOICE_TEXT',
            rawInvoiceText: customRaw ?? rawInvoiceText,
            hinglishNote: customNote ?? hinglishNote,
          };

      try {
        await streamAuditRequest(payload, {
          onStage: (stage) => {
            setTrace((prev) => [...prev, stage]);
          },
          onComplete: async (finalRes) => {
            setResult(finalRes);
            setShowEditor(false);
            showToast(
              `Audit ${finalRes.auditId} complete — ${formatINR(finalRes.totals.totalRecoverableRs)} leakage flagged in ${finalRes.latencyMs}ms`
            );
            await refreshAllData();
          },
          onError: (err) => {
            setErrorMsg(err.message || 'Audit stream interrupted');
          },
        });
      } catch (err) {
        setErrorMsg(err.message || 'Network error while executing Adaption pipeline');
      } finally {
        setIsRunning(false);
      }
    },
    [hinglishNote, rawInvoiceText, refreshAllData, scenarios, showToast]
  );

  const handleInstantJudgeDemo = () => {
    const flagship = scenarios.find((s) => s.id === 'sharma-delhi-kirana') || scenarios[0];
    if (flagship) {
      selectScenario(flagship);
      executeAudit({
        scenarioId: flagship.id,
        customRaw: flagship.rawInvoiceText,
        customNote: flagship.hinglishNote,
      });
    } else {
      executeAudit({ scenarioId: 'sharma-delhi-kirana' });
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setSelectedScenarioId(null);
      setRawInvoiceText(content.slice(0, 6000));
      setShowEditor(true);
      showToast(`Loaded "${file.name}" into KhataGuard parser`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleTeachMemory = async (feedbackPayload) => {
    try {
      const res = await fetch('/api/adaption/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedbackPayload),
      });
      if (!res.ok) throw new Error('Failed to save policy adaptation');
      const data = await res.json();
      showToast(data.policyNote || 'Adaption Vendor Memory updated live');
      await refreshAllData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleLogDispute = async (auditRes) => {
    try {
      const res = await fetch('/api/disputes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auditId: auditRes.auditId,
          invoiceNumber: auditRes.invoice.invoiceNumber,
          supplierName: auditRes.invoice.supplierName,
          claimAmountRs: auditRes.totals.totalRecoverableRs,
          debitNoteText: auditRes.whatsappDraft,
          channel: 'WHATSAPP',
        }),
      });
      if (!res.ok) throw new Error('Unable to create dispute ticket');
      setDisputeLoggedIds((prev) => new Set([...prev, auditRes.auditId]));
      showToast(`Recovery ticket logged for ${formatINR(auditRes.totals.totalRecoverableRs)}`);
      await refreshAllData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleResolveDispute = async (id, status) => {
    try {
      const res = await fetch(`/api/disputes/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update dispute status');
      showToast('Credit note marked settled — ₹ Recovered updated live');
      await refreshAllData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleInspectAudit = async (id) => {
    try {
      const res = await fetch(`/api/audits/${id}`);
      if (!res.ok) return;
      const row = await res.json();
      setResult({
        auditId: row.id,
        executionMode: row.execution_mode,
        latencyMs: row.latency_ms,
        invoice: {
          invoiceNumber: row.invoice_number,
          invoiceDate: row.created_at?.slice(0, 10),
          supplierName: row.supplier_name,
          supplierGstin: row.supplier_gstin,
          buyerGstin: row.buyer_gstin,
          supplierCheck: { valid: row.itc_at_risk_rs === 0 },
          isInterstate: row.supplier_gstin?.slice(0, 2) !== row.buyer_gstin?.slice(0, 2),
        },
        totals: {
          totalInvoiceRs: row.total_invoice_rs,
          overbilledRs: row.overbilled_rs,
          itcAtRiskRs: row.itc_at_risk_rs,
          schemeShortfallRs: row.scheme_shortfall_rs,
          totalRecoverableRs: row.total_recoverable_rs,
          riskScore: row.risk_score,
        },
        items: row.items || [],
        findings: row.findings || [],
        whatsappDraft: row.whatsapp_draft,
        trace: row.trace || [],
      });
      setTrace(row.trace || []);
      setShowEditor(false);
      setActiveTab('studio');
    } catch {
      showToast('Could not load historical audit');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111315] flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-[#E7E5E0]">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 h-14 flex items-center justify-between gap-3">
          {/* Brand Wordmark */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#111315] flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-emerald-400" strokeWidth={2.25} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display font-extrabold text-[15px] tracking-tight text-[#111315]">
                  KhataGuard
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono-num font-medium px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse-dot" />
                  Adaption AI
                </span>
              </div>
              <p className="hidden md:block text-[10.5px] text-[#78716C] leading-none mt-0.5">
                Autonomous Invoice Auditor & GST ITC Shield · India MSMEs
              </p>
            </div>
          </div>

          {/* Center Nav Tabs */}
          <nav className="hidden md:flex items-center bg-[#EFECE6] p-0.5 rounded-lg border border-[#E4E0D8]">
            {[
              { id: 'studio', label: 'Audit Studio', icon: FileSpreadsheet },
              { id: 'ledger', label: 'Ledger & Disputes', icon: History },
              { id: 'memory', label: 'Adaption Memory', icon: BrainCircuit },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-[#111315] shadow-xs'
                      : 'text-[#6B665F] hover:text-[#111315]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right Instant Judge Demo CTA */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isRunning}
              onClick={handleInstantJudgeDemo}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer shrink-0"
            >
              {isRunning ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Zap className="w-3.5 h-3.5 fill-current" />
              )}
              <span>Instant Judge Demo</span>
            </button>
          </div>
        </div>

        {/* Mobile Nav Row */}
        <div className="md:hidden px-4 pb-2 flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'studio', label: 'Audit Studio' },
            { id: 'ledger', label: 'Ledger & Disputes' },
            { id: 'memory', label: 'Adaption Memory' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#111315] text-white'
                  : 'bg-[#EFECE6] text-[#57534E]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 lg:px-6 py-4 space-y-4">
        {/* Global Error Banner (Graceful Demo-Day Fallback) */}
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-2.5 rounded-xl text-xs flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-red-700 font-semibold hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Top 4-Card Bento KPI Telemetry */}
        <KpiStrip kpis={dashboard?.kpis} loading={loadingDash} />

        {/* View Router */}
        {activeTab === 'studio' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left Primary Audit Workspace (7.5 cols -> 7 cols on 12-grid) */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-3.5">
              {/* Input & Scenario Selector Bento Card */}
              <div className="bg-white border border-[#E7E5E0] rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h1 className="text-sm font-bold text-[#111315] tracking-tight">
                      Distributor Invoice & Hinglish Verification Studio
                    </h1>
                    <p className="text-[11px] text-[#78716C]">
                      Select a real Indian MSME bill scenario or paste any distributor invoice + Hinglish note
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".txt,.csv,.json"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1.5 rounded-lg border border-[#D9D6CE] hover:bg-stone-50 text-[11px] font-medium text-[#111315] flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3 h-3" />
                      Upload Bill
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowEditor((v) => !v)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#D9D6CE] hover:bg-stone-50 text-[11px] font-medium text-[#57534E] flex items-center gap-1.5 cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3 h-3" />
                      {showEditor ? 'Compact' : 'Edit Input'}
                    </button>
                  </div>
                </div>

                {/* 3 Pre-loaded Indian Scenario Pills */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {scenarios.map((sc) => {
                    const active = selectedScenarioId === sc.id;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => {
                          selectScenario(sc);
                          setShowEditor(true);
                        }}
                        className={`text-left p-2.5 rounded-lg border transition-all cursor-pointer ${
                          active
                            ? 'bg-emerald-50/60 border-emerald-600/60 ring-1 ring-emerald-600/20'
                            : 'bg-[#FAF9F6] border-[#E7E5E0] hover:border-[#CFCBC2]'
                        }`}
                      >
                        <div className="text-[10px] font-mono-num font-semibold uppercase tracking-wide text-emerald-800 truncate">
                          {sc.badge}
                        </div>
                        <div className="text-xs font-semibold text-[#111315] mt-0.5 truncate">
                          {sc.title}
                        </div>
                        <div className="text-[10.5px] text-[#78716C] mt-0.5 line-clamp-1">
                          {sc.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Collapsible Hinglish Note + Raw Invoice Text Inputs */}
                {showEditor && (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-1">
                    <div className="md:col-span-5">
                      <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                        Shopkeeper Hinglish Voice / Text Note
                      </label>
                      <textarea
                        rows={4}
                        value={hinglishNote}
                        onChange={(e) => setHinglishNote(e.target.value)}
                        placeholder="e.g., Bhaiya Sharma Distributors ne atta 415 pe lagaya jabki pichli baar 392 tha, aur 18% GST daal diya..."
                        className="w-full rounded-lg border border-[#DCD8CF] bg-[#FCFBF9] px-3 py-2 text-xs leading-relaxed text-[#111315] focus:outline-none focus:border-emerald-600 focus:bg-white resize-none"
                      />
                    </div>
                    <div className="md:col-span-7">
                      <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                        Distributor Tax Invoice Payload (OCR / Structured Text)
                      </label>
                      <textarea
                        rows={4}
                        value={rawInvoiceText}
                        onChange={(e) => setRawInvoiceText(e.target.value)}
                        placeholder="Paste distributor bill lines with GSTIN, HSN, Qty, Rate, Taxable, GST %..."
                        className="w-full rounded-lg border border-[#DCD8CF] bg-[#FCFBF9] px-3 py-2 text-[11px] leading-relaxed font-mono-num text-[#111315] focus:outline-none focus:border-emerald-600 focus:bg-white resize-none"
                      />
                    </div>
                  </div>
                )}

                {/* Run Action Bar + Live 5-Step Progress Indicator */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {STEP_LABELS.map((lbl, idx) => {
                      const done = trace.length > idx;
                      const current = isRunning && trace.length === idx;
                      return (
                        <div
                          key={lbl}
                          className={`inline-flex items-center gap-1 text-[10.5px] font-mono-num px-2 py-0.5 rounded-full border transition-all ${
                            done
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : current
                                ? 'bg-amber-50 border-amber-300 text-amber-800 animate-pulse'
                                : 'bg-[#FAF9F6] border-[#E7E5E0] text-[#8C867E]'
                          }`}
                        >
                          <span>{idx + 1}.</span>
                          <span>{lbl}</span>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={isRunning}
                    onClick={() =>
                      executeAudit({
                        scenarioId: selectedScenarioId,
                        customRaw: rawInvoiceText,
                        customNote: hinglishNote,
                      })
                    }
                    className="px-4 py-2 rounded-lg bg-[#111315] hover:bg-[#23272D] disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {isRunning ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                        Auditing Pipeline...
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current text-emerald-400" />
                        Run Adaption Audit
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Empty / Pre-run Welcome State OR Live Structured Audit Results */}
              {!result && !isRunning ? (
                <div className="bg-white border border-[#E7E5E0] rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 max-w-xl">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-num font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      <FileText className="w-3 h-3" />
                      15-SECOND JUDGE WALKTHROUGH READY
                    </div>
                    <h2 className="text-base font-bold text-[#111315] tracking-tight">
                      Catch GSTIN ITC Traps, Wrong HSN Slabs & Silent Wholesale Rate Creep Instantly
                    </h2>
                    <p className="text-xs text-[#57534E] leading-relaxed">
                      India&rsquo;s 63M+ MSMEs & 13M kirana stores lose thin margins to unverified distributor bills and blocked GSTR-2B credits. Click <strong className="text-[#111315]">Instant Judge Demo</strong> above to watch Adaption AI + CBIC Mod-36 guardrails audit a real Hinglish Delhi Kirana bill end-to-end.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleInstantJudgeDemo}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-2 shrink-0 shadow-xs cursor-pointer"
                  >
                    <Zap className="w-4 h-4 fill-current" />
                    Run Instant Judge Demo
                  </button>
                </div>
              ) : isRunning && !result ? (
                <div className="bg-white border border-[#E7E5E0] rounded-xl p-6 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#111315]">
                    <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" />
                    Executing 5-stage Adaption AI + CBIC Deterministic Guardrail Pipeline...
                  </div>
                  <div className="grid grid-cols-4 gap-3">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-16 rounded-lg bg-stone-100 animate-pulse" />
                    ))}
                  </div>
                  <div className="h-24 rounded-lg bg-stone-100 animate-pulse" />
                </div>
              ) : (
                <AuditResultsView
                  result={result}
                  onTeachMemory={handleTeachMemory}
                  onLogDispute={handleLogDispute}
                  onToast={showToast}
                  disputeLogged={disputeLoggedIds.has(result?.auditId)}
                />
              )}
            </div>

            {/* Right Docked Live Telemetry Panel (4-5 cols) */}
            <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-[72px]">
              <AdaptionTracePanel
                trace={trace}
                isRunning={isRunning}
                result={result}
                adaptionStatus={dashboard?.adaption}
                onToast={showToast}
              />
            </div>
          </div>
        )}

        {activeTab === 'ledger' && (
          <LedgerDisputesView
            audits={dashboard?.recentAudits || []}
            disputes={disputes}
            onResolveDispute={handleResolveDispute}
            onOpenAudit={handleInspectAudit}
          />
        )}

        {activeTab === 'memory' && (
          <AdaptionMemoryView
            memory={memoryData.memory || []}
            events={memoryData.events || []}
            onSaveRule={handleTeachMemory}
          />
        )}
      </main>

      {/* Subtle Footer */}
      <footer className="border-t border-[#E7E5E0] bg-white/70 mt-4">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#78716C]">
          <span>
            <strong className="text-[#111315]">KhataGuard</strong> · Built for Rack It Up 2026 (Local Business & Commerce)
          </span>
          <span className="font-mono-num">
            Powered by Adaption AI · Built with OxCode · SQLite WAL Ledger
          </span>
        </div>
      </footer>

      {/* Crisp Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#111315] text-white border border-[#2A2F3A] px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-xs max-w-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
