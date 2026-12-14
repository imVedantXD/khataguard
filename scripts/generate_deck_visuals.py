"""
Generates 5 publication-grade, high-DPI visual graphics & charts tailored to the
official Rack It Up 2026 dark-emerald palette (#0D1F1B, #152C26, #7EE0B8, #F6C15A, #F3F3EE)
for embedding into KhataGuard_RackItUp_2026_Submission.pptx.
"""

import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Circle, FancyArrowPatch

os.makedirs("assets/deck", exist_ok=True)

BG = "#10241F"
CARD = "#163029"
CARD_LIGHT = "#1C3D34"
BORDER = "#2B564A"
MINT = "#7EE0B8"
AMBER = "#F6C15A"
CORAL = "#F87171"
WHITE = "#F3F3EE"
MUTED = "#A6C2B7"
DARK_INK = "#0D1F1B"

plt.rcParams["font.sans-serif"] = ["DejaVu Sans"]


def draw_rounded_box(ax, x, y, w, h, fc=CARD, ec=BORDER, lw=1.2, r=0.04, zorder=2):
    box = FancyBboxPatch(
        (x, y), w, h,
        boxstyle=f"round,pad=0,rounding_size={r}",
        facecolor=fc, edgecolor=ec, linewidth=lw, zorder=zorder
    )
    ax.add_patch(box)
    return box


# =============================================================================
# 1. SLIDE 2 VISUAL: Kirana Margin Erosion Waterfall Infographic
# =============================================================================
def build_slide2_chart():
    fig = plt.figure(figsize=(5.4, 4.1), dpi=300, facecolor=BG)
    ax = fig.add_axes([0.10, 0.25, 0.85, 0.56], facecolor=BG)

    labels = ["Gross\nMargin", "GST ITC &\nHSN Errors", "Rate Creep\n& Schemes", "Net Margin\nLeft"]
    starts = [0, 7.8, 6.0, 0]
    heights = [10.0, 2.2, 1.8, 6.0]
    colors = [MINT, CORAL, AMBER, "#4EA88A"]

    ax.bar(range(4), heights, bottom=starts, width=0.50, color=colors, edgecolor="none", zorder=3)

    ax.plot([0.25, 0.75], [10.0, 10.0], color=MUTED, ls="--", lw=0.9, alpha=0.6)
    ax.plot([1.25, 1.75], [7.8, 7.8], color=MUTED, ls="--", lw=0.9, alpha=0.6)
    ax.plot([2.25, 2.75], [6.0, 6.0], color=MUTED, ls="--", lw=0.9, alpha=0.6)

    for idx, (s, h, txt, vc) in enumerate(zip(starts, heights, ["10.0%", "-2.2%", "-1.8%", "6.0%"], [WHITE, CORAL, AMBER, MINT])):
        ax.text(idx, s + h + 0.35, txt, ha="center", va="bottom", fontsize=11.5, fontweight="bold", color=vc)

    ax.set_ylim(0, 12.2)
    ax.set_xticks(range(4))
    ax.set_xticklabels(labels, fontsize=8.8, color=WHITE, fontweight="bold")
    ax.set_yticks([0, 4, 8, 12])
    ax.set_yticklabels(["0%", "4%", "8%", "12%"], fontsize=8.5, color=MUTED)
    ax.yaxis.grid(True, color=BORDER, linestyle=":", linewidth=0.8, alpha=0.7, zorder=0)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_color(BORDER)
    ax.spines["bottom"].set_color(BORDER)
    ax.tick_params(axis="x", length=0, pad=6)
    ax.tick_params(axis="y", colors=MUTED, length=0)

    fig.text(0.06, 0.91, "KIRANA MARGIN EROSION PER ₹100 REVENUE", fontsize=10, fontweight="bold", color=MINT)
    fig.text(0.06, 0.85, "Unchecked distributor leakage wipes out 40% of net profit", fontsize=8.5, color=MUTED)

    # Bottom 3 Crisp Stat Cards
    bax = fig.add_axes([0, 0, 1, 0.17], facecolor="none")
    bax.set_xlim(0, 10)
    bax.set_ylim(0, 1.8)
    bax.axis("off")

    pills = [
        (0.35, "13M", "Kirana Stores (FICCI)", MINT),
        (3.60, "₹30L Cr", "MSME Credit & ITC Gap", CORAL),
        (6.85, "₹4,460", "Caught on 1 Bill (Demo)", AMBER),
    ]
    for px, num, sub, col in pills:
        draw_rounded_box(bax, px, 0.22, 2.85, 1.32, fc=CARD, ec=col, lw=1.1, r=0.14)
        bax.text(px + 1.425, 1.06, num, ha="center", va="center", fontsize=11.5, fontweight="bold", color=col)
        bax.text(px + 1.425, 0.52, sub, ha="center", va="center", fontsize=7.2, color=WHITE)

    fig.savefig("assets/deck/slide2_leakage_chart.png", dpi=300, facecolor=BG)
    plt.close(fig)


# =============================================================================
# 2. SLIDE 3 VISUAL: 4-Stage Autonomous Solution Flow Infographic
# =============================================================================
def build_slide3_flow():
    fig = plt.figure(figsize=(11.2, 1.55), dpi=300, facecolor=BG)
    ax = fig.add_axes([0, 0, 1, 1], facecolor=BG)
    ax.set_xlim(0, 11.2)
    ax.set_ylim(0, 1.55)
    ax.axis("off")

    nodes = [
        ("01", "HINGLISH + BILL INGEST", "Invoice OCR / CSV +\nShopkeeper Voice Note", CARD, BORDER, MINT),
        ("02", "CBIC GST GUARDRAIL", "Mod-36 GSTIN, HSN Slabs\n& Zero-Hallucination Math", CARD, BORDER, MINT),
        ("03", "ADAPTION AI MEMORY", "Vendor Contract Rates &\nFreebie Scheme Learning", CARD_LIGHT, MINT, MINT),
        ("04", "AUTONOMOUS DISPATCH", "Hinglish WhatsApp Debit\nNote + GSTR-2B CSV", CARD, AMBER, AMBER),
    ]

    x = 0.12
    w = 2.48
    gap = 0.34
    for idx, (num, title, desc, fc, ec, accent) in enumerate(nodes):
        draw_rounded_box(ax, x, 0.14, w, 1.26, fc=fc, ec=ec, lw=1.6 if idx == 2 else 1.1, r=0.14)
        circ = Circle((x + 0.30, 1.07), 0.17, facecolor=accent, edgecolor="none", zorder=4)
        ax.add_patch(circ)
        ax.text(x + 0.30, 1.07, num, ha="center", va="center", fontsize=8.5, fontweight="bold", color=DARK_INK, zorder=5)
        ax.text(x + 0.56, 1.07, title, ha="left", va="center", fontsize=8.3, fontweight="bold", color=WHITE, zorder=5)
        ax.text(x + 0.16, 0.50, desc, ha="left", va="center", fontsize=8.5, color=MUTED, linespacing=1.35, zorder=5)

        if idx < 3:
            arr = FancyArrowPatch(
                (x + w + 0.04, 0.77), (x + w + gap - 0.04, 0.77),
                arrowstyle="-|>,head_length=6,head_width=4",
                color=MINT, lw=1.8, zorder=6
            )
            ax.add_patch(arr)
        x += w + gap

    fig.savefig("assets/deck/slide3_solution_flow.png", dpi=300, facecolor=BG)
    plt.close(fig)


# =============================================================================
# 3. SLIDE 4 VISUAL: High-Res Product UI Preview (Zero Overlap, Crisp Polish)
# =============================================================================
def build_slide4_ui_preview():
    fig = plt.figure(figsize=(6.8, 3.6), dpi=300, facecolor="#0A1714")
    ax = fig.add_axes([0, 0, 1, 1], facecolor="#0A1714")
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 5.3)
    ax.axis("off")

    # Outer browser window frame
    draw_rounded_box(ax, 0.12, 0.12, 9.76, 5.06, fc="#FAF9F6", ec="#2D564A", lw=1.6, r=0.14)
    # Top App Navbar
    draw_rounded_box(ax, 0.12, 4.60, 9.76, 0.58, fc="#FFFFFF", ec="#E7E5E0", lw=0.8, r=0.12)
    draw_rounded_box(ax, 0.34, 4.73, 0.32, 0.32, fc="#111315", ec="none", r=0.06, zorder=4)
    ax.text(0.50, 4.89, "K", ha="center", va="center", fontsize=9, fontweight="bold", color=MINT, zorder=5)
    ax.text(0.76, 4.90, "KhataGuard", ha="left", va="center", fontsize=9.8, fontweight="bold", color="#111315", zorder=5)
    draw_rounded_box(ax, 2.34, 4.77, 1.32, 0.25, fc="#ECFDF5", ec="#A7F3D0", lw=0.8, r=0.06, zorder=4)
    ax.text(3.00, 4.895, "● Adaption AI", ha="center", va="center", fontsize=6.9, fontweight="bold", color="#065F46", zorder=5)

    draw_rounded_box(ax, 7.62, 4.73, 2.04, 0.33, fc="#059669", ec="none", r=0.08, zorder=4)
    ax.text(8.64, 4.895, "⚡ Instant Judge Demo", ha="center", va="center", fontsize=7.6, fontweight="bold", color="#FFFFFF", zorder=5)

    # 4 Mini KPI Cards across top
    kpis = [
        ("LEAKAGE CAUGHT", "₹22,785", "#047857"),
        ("GST ITC SHIELDED", "₹4,769", "#111315"),
        ("AVG LATENCY", "849 ms", "#111315"),
        ("MEMORY ACCURACY", "96.0%", "#047857"),
    ]
    kx = 0.32
    for lbl, val, col in kpis:
        draw_rounded_box(ax, kx, 3.84, 2.24, 0.64, fc="#FFFFFF", ec="#E7E5E0", lw=0.9, r=0.09, zorder=3)
        ax.text(kx + 0.14, 4.30, lbl, ha="left", va="center", fontsize=6.0, fontweight="bold", color="#78716C", zorder=4)
        ax.text(kx + 0.14, 4.03, val, ha="left", va="center", fontsize=10.8, fontweight="bold", color=col, zorder=4)
        kx += 2.38

    # LEFT PANEL: Audit Results Card
    draw_rounded_box(ax, 0.32, 0.28, 5.62, 3.42, fc="#FFFFFF", ec="#E7E5E0", lw=1.0, r=0.11, zorder=3)
    ax.text(0.50, 3.48, "Sharma FMCG Distributors  ·  #SFD/1842", ha="left", va="center", fontsize=8.0, fontweight="bold", color="#111315", zorder=4)
    draw_rounded_box(ax, 4.66, 3.35, 1.10, 0.26, fc="#FEF2F2", ec="#FECACA", lw=0.8, r=0.06, zorder=4)
    ax.text(5.21, 3.48, "RISK 92/100", ha="center", va="center", fontsize=6.6, fontweight="bold", color="#B91C1C", zorder=5)

    fin = [
        ("Recoverable", "₹4,460", "#047857"),
        ("Overbilled", "₹1,562", "#111315"),
        ("ITC Blocked", "₹2,602", "#B91C1C"),
        ("Scheme Miss", "₹296", "#B45309"),
    ]
    fx = 0.50
    for fl, fv, fc_txt in fin:
        draw_rounded_box(ax, fx, 2.66, 1.24, 0.56, fc="#FAF9F6", ec="#ECEAE4", lw=0.8, r=0.08, zorder=4)
        ax.text(fx + 0.10, 3.06, fl, ha="left", va="center", fontsize=6.1, color="#6B665F", zorder=5)
        ax.text(fx + 0.10, 2.83, fv, ha="left", va="center", fontsize=9.0, fontweight="bold", color=fc_txt, zorder=5)
        fx += 1.32

    flags = [
        ("CRITICAL", "Invalid Supplier GSTIN Mod-36", "-₹2,602", "#FEE2E2", "#B91C1C"),
        ("CRITICAL", "Wrong Slab: 18% vs 5% (HSN 1101)", "-₹1,079", "#FEE2E2", "#B91C1C"),
        ("HIGH", "Rate Creep: ₹415 vs ₹392 Memory", "-₹483", "#FEF3C7", "#B45309"),
        ("MEDIUM", "Missing Scheme: 2 Free Maggi Cases", "-₹296", "#F5F5F4", "#57534E"),
    ]
    fy = 2.24
    for sev, txt, amt, sbg, scol in flags:
        draw_rounded_box(ax, 0.50, fy, 5.26, 0.34, fc="#FCFBF9", ec="#EFECE6", lw=0.7, r=0.06, zorder=4)
        draw_rounded_box(ax, 0.60, fy + 0.08, 0.86, 0.19, fc=sbg, ec="none", r=0.04, zorder=5)
        ax.text(1.03, fy + 0.175, sev, ha="center", va="center", fontsize=5.5, fontweight="bold", color=scol, zorder=6)
        ax.text(1.56, fy + 0.175, txt, ha="left", va="center", fontsize=6.6, fontweight="bold", color="#1C1917", zorder=6)
        ax.text(5.64, fy + 0.175, amt, ha="right", va="center", fontsize=7.2, fontweight="bold", color="#B91C1C", zorder=6)
        fy -= 0.40

    # Bottom Action Buttons (spacious fit)
    draw_rounded_box(ax, 0.50, 0.40, 1.88, 0.30, fc="#111315", ec="none", r=0.07, zorder=4)
    ax.text(1.44, 0.55, "WhatsApp Debit Note", ha="center", va="center", fontsize=6.1, fontweight="bold", color="#FFFFFF", zorder=5)
    draw_rounded_box(ax, 2.50, 0.40, 1.54, 0.30, fc="#ECFDF5", ec="#A7F3D0", lw=0.8, r=0.07, zorder=4)
    ax.text(3.27, 0.55, "Lock Contract ₹392", ha="center", va="center", fontsize=6.1, fontweight="bold", color="#065F46", zorder=5)
    draw_rounded_box(ax, 4.16, 0.40, 1.60, 0.30, fc="#FFFFFF", ec="#D6D3CC", lw=0.8, r=0.07, zorder=4)
    ax.text(4.96, 0.55, "Export GSTR-2B CSV", ha="center", va="center", fontsize=6.1, fontweight="bold", color="#111315", zorder=5)

    # RIGHT PANEL: Obsidian "Under the Hood · Adaption Engine" SSE Panel
    draw_rounded_box(ax, 6.12, 0.28, 3.56, 3.42, fc="#0E1116", ec="#242A36", lw=1.1, r=0.11, zorder=3)
    ax.text(6.30, 3.48, "Under the Hood · Adaption Engine", ha="left", va="center", fontsize=7.7, fontweight="bold", color="#FFFFFF", zorder=4)
    ax.text(6.30, 3.26, "● SSE LIVE STREAM  ·  849 ms TOTAL", ha="left", va="center", fontsize=6.2, fontweight="bold", color=MINT, zorder=4)

    stages = [
        ("01", "Vernacular Ingest", "162ms", 0.55),
        ("02", "CBIC Mod-36 & HSN", "184ms", 0.68),
        ("03", "Adaption Memory", "218ms", 0.85),
        ("04", "Leakage Scoring", "149ms", 0.52),
        ("05", "WhatsApp Dispatch", "136ms", 0.48),
    ]
    sy = 2.74
    for snum, slbl, sms, frac in stages:
        draw_rounded_box(ax, 6.26, sy, 3.26, 0.40, fc="#151B24", ec="#232B38", lw=0.8, r=0.07, zorder=4)
        ax.text(6.38, sy + 0.25, f"{snum}  {slbl}", ha="left", va="center", fontsize=6.7, fontweight="bold", color="#E6E8EC", zorder=5)
        ax.text(9.40, sy + 0.25, sms, ha="right", va="center", fontsize=6.5, fontweight="bold", color=MINT, zorder=5)
        draw_rounded_box(ax, 6.38, sy + 0.07, 3.00, 0.06, fc="#0A0D12", ec="none", r=0.03, zorder=5)
        draw_rounded_box(ax, 6.38, sy + 0.07, 3.00 * frac, 0.06, fc="#10B981", ec="none", r=0.03, zorder=6)
        sy -= 0.47

    draw_rounded_box(ax, 6.26, 0.39, 3.26, 0.44, fc="#090B0F", ec="#1F2937", lw=0.8, r=0.06, zorder=4)
    ax.text(6.36, 0.61, 'mod36: expected="5" != billed="9"\nrate_drift: +5.9% (₹415 vs ₹392)', ha="left", va="center", fontsize=5.9, family="monospace", color="#A7F3D0", zorder=5)

    fig.savefig("assets/deck/slide4_ui_preview.png", dpi=300, facecolor="#0A1714")
    plt.close(fig)


# =============================================================================
# 4. SLIDE 5 VISUAL: Layered System Architecture Diagram (Clean Orthogonal Feedback)
# =============================================================================
def build_slide5_architecture():
    fig = plt.figure(figsize=(11.3, 2.35), dpi=300, facecolor=BG)
    ax = fig.add_axes([0, 0, 1, 1], facecolor=BG)
    ax.set_xlim(0, 11.3)
    ax.set_ylim(0, 2.35)
    ax.axis("off")

    boxes = [
        (0.12, 0.62, 1.95, 1.58, "CLIENT LAYER", "React 19 + Vite\nTailwind v4 Bento\nSSE Trace Panel\n1-Click Judge Demo", CARD, BORDER, WHITE),
        (2.42, 0.62, 2.00, 1.58, "API & STREAMING", "Node 22 + Express 5\nPOST /audit/stream\nRate Limiter Guard\nGSTR-2B CSV Export", CARD, BORDER, WHITE),
        (4.78, 0.62, 2.22, 1.58, "ADAPTION AI ENGINE", "★ Continual Memory\nHinglish Intent Parse\nPOST /adaption/feedback\nCloud + Hybrid Local", CARD_LIGHT, MINT, MINT),
        (7.36, 0.62, 1.82, 1.58, "CBIC GUARDRAILS", "GSTIN Mod-36 Math\nOfficial HSN Slabs\nIGST vs CGST Split\nMRP & Dup Check", CARD, AMBER, AMBER),
        (9.52, 0.62, 1.66, 1.58, "PERSISTENCE", "SQLite WAL Mode\n4 Relational Tables\nDispute Recovery\nRack'Em / .xyz", CARD, BORDER, WHITE),
    ]

    for x, y, w, h, hdr, body, fc, ec, hcol in boxes:
        draw_rounded_box(ax, x, y, w, h, fc=fc, ec=ec, lw=1.8 if ec in (MINT, AMBER) else 1.1, r=0.14)
        ax.text(x + w / 2, y + h - 0.27, hdr, ha="center", va="center", fontsize=8.3, fontweight="bold", color=hcol)
        ax.plot([x + 0.16, x + w - 0.16], [y + h - 0.45, y + h - 0.45], color=BORDER, lw=0.8)
        ax.text(x + w / 2, y + 0.56, body, ha="center", va="center", fontsize=8.2, color=MUTED, linespacing=1.42)

    for x1, x2 in [(2.09, 2.40), (4.44, 4.76), (7.02, 7.34), (9.20, 9.50)]:
        arr = FancyArrowPatch(
            (x1, 1.41), (x2, 1.41),
            arrowstyle="-|>,head_length=5.5,head_width=3.8",
            color=MINT, lw=1.7, zorder=6
        )
        ax.add_patch(arr)

    # Clean orthogonal U-shaped dashed feedback connector with zero text overlap!
    ax.plot([10.35, 10.35, 5.89], [0.60, 0.34, 0.34], color=AMBER, lw=1.4, ls="--", zorder=5)
    up_arr = FancyArrowPatch(
        (5.89, 0.34), (5.89, 0.60),
        arrowstyle="-|>,head_length=5,head_width=3.5",
        color=AMBER, lw=1.5, zorder=6
    )
    ax.add_patch(up_arr)
    ax.text(8.12, 0.14, "Continual Merchant Feedback Loop  ·  Live Adaption Vendor Policy Updates", ha="center", va="center", fontsize=7.8, fontweight="bold", color=AMBER)

    fig.savefig("assets/deck/slide5_architecture.png", dpi=300, facecolor=BG)
    plt.close(fig)


# =============================================================================
# 5. SLIDE 6 VISUAL: ROI Bar Comparison + 30-60-90 Day Scaling Trajectory
# =============================================================================
def build_slide6_impact():
    fig = plt.figure(figsize=(11.3, 2.55), dpi=300, facecolor=BG)

    # Left Subplot: Unit Economics ROI (Generous left margin for clean labels!)
    ax1 = fig.add_axes([0.145, 0.24, 0.30, 0.56], facecolor=BG)
    cats = ["KhataGuard\nSaaS Cost", "Avg Leakage\nSaved / Mo"]
    vals = [199, 5200]
    cols = [MUTED, MINT]
    bars = ax1.barh(cats, vals, height=0.46, color=cols, zorder=3)
    ax1.set_xlim(0, 7400)
    ax1.spines["top"].set_visible(False)
    ax1.spines["right"].set_visible(False)
    ax1.spines["left"].set_color(BORDER)
    ax1.spines["bottom"].set_visible(False)
    ax1.set_xticks([])
    ax1.tick_params(axis="y", colors=WHITE, labelsize=8.8, length=0, pad=8)
    for idx, (bar, v) in enumerate(zip(bars, vals)):
        ax1.text(v + 200, bar.get_y() + bar.get_height() / 2, f"₹{v:,}/mo", va="center", ha="left", fontsize=10.0, fontweight="bold", color=WHITE if idx == 0 else MINT)
    ax1.set_title("STORE UNIT ECONOMICS  (26× DAY-1 ROI)", loc="left", fontsize=9.2, fontweight="bold", color=MINT, pad=10)
    fig.text(0.03, 0.07, "Audit cost: ₹0.12/bill  ·  Gross Margin: >85%  ·  12 hrs/mo saved", fontsize=8.0, color=MUTED)

    # Right Subplot: 30-60-90 Day Rollout Trajectory (Generous right padding!)
    ax2 = fig.add_axes([0.52, 0.27, 0.44, 0.53], facecolor=BG)
    days = [10, 35, 62, 88]
    stores = [15, 50, 800, 5000]
    ax2.plot(days, stores, color=MINT, lw=2.5, marker="o", markersize=7.5, markerfacecolor=DARK_INK, markeredgewidth=2.2, zorder=4)
    ax2.fill_between(days, stores, color=MINT, alpha=0.14, zorder=2)
    ax2.set_xlim(4, 98)
    ax2.set_ylim(-250, 6400)
    ax2.set_xticks([35, 62, 88])
    ax2.set_xticklabels(["DAY 30\nWhatsApp Bot\n50 Kiranas", "DAY 60\nTally + GSTN\n800 Stores", "DAY 90\nMandi Intel\n5,000+ MSMEs"], fontsize=7.8, color=WHITE, fontweight="bold")
    ax2.set_yticks([])
    ax2.spines["top"].set_visible(False)
    ax2.spines["right"].set_visible(False)
    ax2.spines["left"].set_visible(False)
    ax2.spines["bottom"].set_color(BORDER)
    ax2.tick_params(axis="x", length=0, pad=6)

    for d, s, lbl in [(35, 50, "50"), (62, 800, "800"), (88, 5000, "5,000+")]:
        ax2.text(d, s + 450, lbl, ha="center", va="bottom", fontsize=9.2, fontweight="bold", color=AMBER if d == 88 else MINT)

    ax2.set_title("30 – 60 – 90 DAY ROLLOUT  (1% INDIA = ₹5,400+ Cr/YR)", loc="left", fontsize=9.2, fontweight="bold", color=AMBER, pad=10)

    fig.savefig("assets/deck/slide6_impact_roadmap.png", dpi=300, facecolor=BG)
    plt.close(fig)


if __name__ == "__main__":
    build_slide2_chart()
    build_slide3_flow()
    build_slide4_ui_preview()
    build_slide5_architecture()
    build_slide6_impact()
    print("Regenerated all 5 polished high-DPI deck visuals.")
