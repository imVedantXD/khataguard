"""
Generates 5 ultra-clean, Swiss-editorial / Stripe-Press style visuals (300 DPI)
for KhataGuard_RackItUp_2026_Submission.pptx — zero bulky AI boxes, crisp hairlines,
generous whitespace, and seamless dark-emerald template harmony (#0D1F1B / #152C26).
"""

import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Circle, FancyArrowPatch, Rectangle

os.makedirs("assets/deck_v2", exist_ok=True)

# Match exact Slide card background (#152C26) so graphics blend SEAMLESSLY without boxy edges!
SURFACE = "#152C26"
SUB_BG = "#112520"
HAIRLINE = "#294D43"
MINT = "#7EE0B8"
SOFT_MINT = "#4AB88D"
AMBER = "#EAB354"
CORAL = "#EB6F6F"
INK = "#F4F4EF"
MUTED = "#9CB8AD"
DARK = "#0D1F1B"

plt.rcParams["font.sans-serif"] = ["DejaVu Sans"]


# =============================================================================
# 1. SLIDE 2: Economist-Style Minimal Margin Erosion Chart (Seamless Blend)
# =============================================================================
def make_s2():
    fig = plt.figure(figsize=(5.5, 3.85), dpi=300, facecolor=SURFACE)
    ax = fig.add_axes([0.11, 0.30, 0.84, 0.50], facecolor=SURFACE)

    cats = ["Gross\nMargin", "GST ITC &\nHSN Errors", "Rate Creep\n& Schemes", "Net Profit\nLeft"]
    starts = [0, 7.8, 6.0, 0]
    heights = [10.0, 2.2, 1.8, 6.0]
    colors = [MINT, CORAL, AMBER, "#3D8F73"]

    ax.bar(range(4), heights, bottom=starts, width=0.42, color=colors, zorder=3)
    for x1, x2, y in [(0.21, 0.79, 10.0), (1.21, 1.79, 7.8), (2.21, 2.79, 6.0)]:
        ax.plot([x1, x2], [y, y], color=HAIRLINE, ls="--", lw=1.0, zorder=2)

    for i, (s, h, lbl, col) in enumerate(zip(starts, heights, ["10.0%", "−2.2%", "−1.8%", "6.0%"], [INK, CORAL, AMBER, MINT])):
        ax.text(i, s + h + 0.35, lbl, ha="center", va="bottom", fontsize=11, fontweight="bold", color=col)

    ax.set_ylim(0, 12.2)
    ax.set_xticks(range(4))
    ax.set_xticklabels(cats, fontsize=8.5, color=INK)
    ax.set_yticks([0, 5, 10])
    ax.set_yticklabels(["0%", "5%", "10%"], fontsize=8.2, color=MUTED)
    ax.yaxis.grid(True, color=HAIRLINE, lw=0.7, alpha=0.6, zorder=0)
    for sp in ("top", "right", "left"):
        ax.spines[sp].set_visible(False)
    ax.spines["bottom"].set_color(HAIRLINE)
    ax.tick_params(length=0, pad=7)

    # Clean editorial top rule + kicker
    fig.text(0.05, 0.91, "MARGIN EROSION PER ₹100 KIRANA REVENUE", fontsize=9.2, fontweight="bold", color=MINT)
    fig.text(0.05, 0.845, "Unchecked distributor billing cuts net profit by 40%", fontsize=8.5, color=MUTED)

    # Bottom minimal typographic KPI strip (hairline separated, NOT clunky boxes!)
    bax = fig.add_axes([0.04, 0.02, 0.92, 0.15], facecolor=SURFACE)
    bax.set_xlim(0, 3)
    bax.set_ylim(0, 1)
    bax.axis("off")
    bax.plot([0, 3], [0.95, 0.95], color=HAIRLINE, lw=0.9)
    for idx, (num, cap, col) in enumerate([("13M", "Kirana stores (FICCI)", MINT), ("₹30L Cr", "MSME credit & ITC gap", CORAL), ("₹4,460", "Caught on 1 live bill", AMBER)]):
        cx = idx + 0.5
        bax.text(cx, 0.56, num, ha="center", va="center", fontsize=12, fontweight="bold", color=col)
        bax.text(cx, 0.18, cap, ha="center", va="center", fontsize=7.5, color=MUTED)
        if idx < 2:
            bax.plot([idx + 1, idx + 1], [0.12, 0.82], color=HAIRLINE, lw=0.8)

    fig.savefig("assets/deck_v2/s2_editorial_chart.png", dpi=300, facecolor=SURFACE)
    plt.close(fig)


# =============================================================================
# 2. SLIDE 3: Clean Swiss Numbered Timeline Rail (Zero Heavy Boxes)
# =============================================================================
def make_s3():
    fig = plt.figure(figsize=(11.3, 1.55), dpi=300, facecolor=SURFACE)
    ax = fig.add_axes([0, 0, 1, 1], facecolor=SURFACE)
    ax.set_xlim(0, 11.3)
    ax.set_ylim(0, 1.55)
    ax.axis("off")

    # Continuous thin horizontal timeline rail
    ax.plot([0.55, 9.25], [1.14, 1.14], color=HAIRLINE, lw=1.6, zorder=1)
    ax.plot([0.55, 6.35], [1.14, 1.14], color=MINT, lw=1.6, alpha=0.55, zorder=2)

    steps = [
        (0.55, "01", "Ingest & Normalize", "Distributor bill OCR/CSV +\nHinglish voice/text notes", MINT),
        (3.45, "02", "Deterministic GST Guard", "CBIC Mod-36 GSTIN, HSN\nslabs, IGST & MRP checks", MINT),
        (6.35, "03", "Adaption Vendor Memory", "Learns store SKU rates &\nfreebie schemes live", MINT),
        (9.25, "04", "Autonomous Recovery", "1-click Hinglish WhatsApp\nDebit Note + GSTR-2B CSV", AMBER),
    ]

    for x, num, title, desc, col in steps:
        # Clean circular node
        c = Circle((x, 1.14), 0.21, facecolor=SURFACE, edgecolor=col, lw=1.8, zorder=4)
        ax.add_patch(c)
        ax.text(x, 1.14, num, ha="center", va="center", fontsize=8.8, fontweight="bold", color=col, zorder=5)
        ax.text(x - 0.18, 0.72, title, ha="left", va="center", fontsize=9.8, fontweight="bold", color=INK)
        ax.text(x - 0.18, 0.30, desc, ha="left", va="center", fontsize=8.3, color=MUTED, linespacing=1.35)

    fig.savefig("assets/deck_v2/s3_editorial_pipeline.png", dpi=300, facecolor=SURFACE)
    plt.close(fig)


# =============================================================================
# 3. SLIDE 4: Crisp Minimal Product UI Showcase
# =============================================================================
def make_s4():
    fig = plt.figure(figsize=(7.0, 3.55), dpi=300, facecolor=SURFACE)
    ax = fig.add_axes([0, 0, 1, 1], facecolor=SURFACE)
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 5.1)
    ax.axis("off")

    def rbox(x, y, w, h, fc, ec="none", lw=0.8, r=0.08, z=2):
        ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle=f"round,pad=0,rounding_size={r}", facecolor=fc, edgecolor=ec, linewidth=lw, zorder=z))

    # Crisp App Window Shell
    rbox(0.08, 0.08, 9.84, 4.94, fc="#FAF9F6", ec="#2D584B", lw=1.2, r=0.14, z=1)
    # Minimal Top Bar
    rbox(0.08, 4.46, 9.84, 0.56, fc="#FFFFFF", ec="#EAE7E1", lw=0.7, r=0.12, z=2)
    rbox(0.30, 4.59, 0.30, 0.30, fc="#111315", r=0.06, z=3)
    ax.text(0.45, 4.74, "K", ha="center", va="center", fontsize=8.5, fontweight="bold", color=MINT, zorder=4)
    ax.text(0.72, 4.74, "KhataGuard", ha="left", va="center", fontsize=9.6, fontweight="bold", color="#111315", zorder=4)
    rbox(2.26, 4.62, 1.30, 0.24, fc="#ECFDF5", ec="#A7F3D0", lw=0.7, r=0.06, z=3)
    ax.text(2.91, 4.74, "● Adaption AI", ha="center", va="center", fontsize=6.8, fontweight="bold", color="#065F46", zorder=4)
    rbox(7.62, 4.58, 2.08, 0.32, fc="#059669", r=0.07, z=3)
    ax.text(8.66, 4.74, "⚡ Instant Judge Demo", ha="center", va="center", fontsize=7.5, fontweight="bold", color="#FFFFFF", zorder=4)

    # 4 Clean KPI Tiles
    kx = 0.28
    for lbl, val, col in [("LEAKAGE CAUGHT", "₹22,785", "#047857"), ("ITC SHIELDED", "₹4,769", "#111315"), ("LATENCY", "849 ms", "#111315"), ("CONFIDENCE", "96.0%", "#047857")]:
        rbox(kx, 3.74, 2.26, 0.60, fc="#FFFFFF", ec="#E7E5E0", lw=0.8, r=0.08, z=2)
        ax.text(kx + 0.14, 4.18, lbl, ha="left", va="center", fontsize=5.8, fontweight="bold", color="#78716C", zorder=3)
        ax.text(kx + 0.14, 3.92, val, ha="left", va="center", fontsize=10.5, fontweight="bold", color=col, zorder=3)
        kx += 2.39

    # Left: Main Audit Card
    rbox(0.28, 0.24, 5.64, 3.36, fc="#FFFFFF", ec="#E7E5E0", lw=0.9, r=0.10, z=2)
    ax.text(0.46, 3.38, "Sharma FMCG Distributors  ·  #SFD/1842", ha="left", va="center", fontsize=7.9, fontweight="bold", color="#111315", zorder=3)
    rbox(4.68, 3.26, 1.08, 0.24, fc="#FEF2F2", ec="#FECACA", lw=0.7, r=0.05, z=3)
    ax.text(5.22, 3.38, "RISK 92/100", ha="center", va="center", fontsize=6.4, fontweight="bold", color="#B91C1C", zorder=4)

    fx = 0.46
    for fl, fv, fc_t in [("Recoverable", "₹4,460", "#047857"), ("Overbilled", "₹1,562", "#111315"), ("ITC Risk", "₹2,602", "#B91C1C"), ("Scheme", "₹296", "#B45309")]:
        rbox(fx, 2.60, 1.24, 0.54, fc="#FAF9F6", ec="#ECEAE4", lw=0.7, r=0.07, z=3)
        ax.text(fx + 0.10, 2.98, fl, ha="left", va="center", fontsize=6.0, color="#6B665F", zorder=4)
        ax.text(fx + 0.10, 2.76, fv, ha="left", va="center", fontsize=8.8, fontweight="bold", color=fc_t, zorder=4)
        fx += 1.33

    fy = 2.18
    for sev, txt, amt, sbg, scol in [
        ("CRITICAL", "Invalid Supplier GSTIN Mod-36", "-₹2,602", "#FEE2E2", "#B91C1C"),
        ("CRITICAL", "Wrong Slab: 18% vs 5% (HSN 1101)", "-₹1,079", "#FEE2E2", "#B91C1C"),
        ("HIGH", "Rate Creep: ₹415 vs ₹392 Memory", "-₹483", "#FEF3C7", "#B45309"),
        ("MEDIUM", "Missing Scheme: 2 Free Maggi Cases", "-₹296", "#F5F5F4", "#57534E"),
    ]:
        rbox(0.46, fy, 5.28, 0.33, fc="#FCFBF9", ec="#EFECE6", lw=0.6, r=0.05, z=3)
        rbox(0.56, fy + 0.07, 0.84, 0.19, fc=sbg, r=0.04, z=4)
        ax.text(0.98, fy + 0.165, sev, ha="center", va="center", fontsize=5.4, fontweight="bold", color=scol, zorder=5)
        ax.text(1.50, fy + 0.165, txt, ha="left", va="center", fontsize=6.5, fontweight="bold", color="#1C1917", zorder=5)
        ax.text(5.64, fy + 0.165, amt, ha="right", va="center", fontsize=7.0, fontweight="bold", color="#B91C1C", zorder=5)
        fy -= 0.39

    rbox(0.46, 0.36, 1.88, 0.28, fc="#111315", r=0.06, z=3)
    ax.text(1.40, 0.50, "WhatsApp Debit Note", ha="center", va="center", fontsize=6.0, fontweight="bold", color="#FFFFFF", zorder=4)
    rbox(2.46, 0.36, 1.56, 0.28, fc="#ECFDF5", ec="#A7F3D0", lw=0.7, r=0.06, z=3)
    ax.text(3.24, 0.50, "Lock Contract ₹392", ha="center", va="center", fontsize=6.0, fontweight="bold", color="#065F46", zorder=4)
    rbox(4.14, 0.36, 1.60, 0.28, fc="#FFFFFF", ec="#D6D3CC", lw=0.7, r=0.06, z=3)
    ax.text(4.94, 0.50, "Export GSTR-2B CSV", ha="center", va="center", fontsize=6.0, fontweight="bold", color="#111315", zorder=4)

    # Right: Obsidian Live Adaption SSE Trace Panel
    rbox(6.10, 0.24, 3.62, 3.36, fc="#0E1116", ec="#232833", lw=1.0, r=0.10, z=2)
    ax.text(6.28, 3.38, "Under the Hood · Adaption Engine", ha="left", va="center", fontsize=7.6, fontweight="bold", color="#FFFFFF", zorder=3)
    ax.text(6.28, 3.16, "● SSE LIVE STREAM  ·  849 ms TOTAL", ha="left", va="center", fontsize=6.1, fontweight="bold", color=MINT, zorder=3)

    sy = 2.66
    for snum, slbl, sms, frac in [("01", "Vernacular Ingest", "162ms", 0.55), ("02", "CBIC Mod-36 & HSN", "184ms", 0.68), ("03", "Adaption Memory", "218ms", 0.85), ("04", "Leakage Scoring", "149ms", 0.52), ("05", "WhatsApp Dispatch", "136ms", 0.48)]:
        rbox(6.24, sy, 3.34, 0.38, fc="#151B24", ec="#222936", lw=0.7, r=0.06, z=3)
        ax.text(6.36, sy + 0.24, f"{snum}  {slbl}", ha="left", va="center", fontsize=6.6, fontweight="bold", color="#E6E8EC", zorder=4)
        ax.text(9.46, sy + 0.24, sms, ha="right", va="center", fontsize=6.4, fontweight="bold", color=MINT, zorder=4)
        rbox(6.36, sy + 0.06, 3.08, 0.055, fc="#0A0D12", r=0.025, z=4)
        rbox(6.36, sy + 0.06, 3.08 * frac, 0.055, fc="#10B981", r=0.025, z=5)
        sy -= 0.46

    rbox(6.24, 0.35, 3.34, 0.43, fc="#090B0F", ec="#1F2937", lw=0.7, r=0.05, z=3)
    ax.text(6.34, 0.565, 'mod36: expected="5" != billed="9"\nrate_drift: +5.9% (₹415 vs ₹392)', ha="left", va="center", fontsize=5.8, family="monospace", color="#A7F3D0", zorder=4)

    fig.savefig("assets/deck_v2/s4_product_frame.png", dpi=300, facecolor=SURFACE)
    plt.close(fig)


# =============================================================================
# 4. SLIDE 5: Stripe-Engineering Blueprint Architecture Diagram
# =============================================================================
def make_s5():
    fig = plt.figure(figsize=(11.3, 2.30), dpi=300, facecolor=SURFACE)
    ax = fig.add_axes([0, 0, 1, 1], facecolor=SURFACE)
    ax.set_xlim(0, 11.3)
    ax.set_ylim(0, 2.30)
    ax.axis("off")

    nodes = [
        (0.10, 0.62, 1.96, 1.52, "01 · CLIENT", "React 19 + Vite\nTailwind v4 Bento\nLive SSE Drawer", SUB_BG, HAIRLINE, INK),
        (2.40, 0.62, 2.00, 1.52, "02 · API LAYER", "Node 22 + Express 5\nPOST /audit/stream\nRate Limit + CSV", SUB_BG, HAIRLINE, INK),
        (4.74, 0.62, 2.26, 1.52, "03 · ADAPTION AI", "Continual Memory\nHinglish Parser\n/adaption/feedback", "#1A3B32", MINT, MINT),
        (7.34, 0.62, 1.84, 1.52, "04 · GUARDRAILS", "CBIC Mod-36 Math\nOfficial HSN Slabs\nIGST & MRP Checks", SUB_BG, AMBER, AMBER),
        (9.52, 0.62, 1.68, 1.52, "05 · STORAGE", "SQLite WAL Mode\n4 Relational Tables\nRack'Em / .xyz", SUB_BG, HAIRLINE, INK),
    ]

    for x, y, w, h, hdr, body, fc, ec, hcol in nodes:
        ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0,rounding_size=0.08", facecolor=fc, edgecolor=ec, lw=1.5 if ec in (MINT, AMBER) else 0.9, zorder=2))
        ax.text(x + 0.14, y + h - 0.28, hdr, ha="left", va="center", fontsize=8.0, fontweight="bold", color=hcol, family="monospace")
        ax.plot([x + 0.14, x + w - 0.14], [y + h - 0.46, y + h - 0.46], color=HAIRLINE, lw=0.7)
        ax.text(x + 0.14, y + 0.54, body, ha="left", va="center", fontsize=8.3, color=MUTED, linespacing=1.45)

    for x1, x2 in [(2.08, 2.38), (4.42, 4.72), (7.02, 7.32), (9.20, 9.50)]:
        ax.add_patch(FancyArrowPatch((x1, 1.38), (x2, 1.38), arrowstyle="-|>,head_length=5,head_width=3.2", color=MINT, lw=1.4, zorder=5))

    # Clean orthogonal dashed feedback line
    ax.plot([10.36, 10.36, 5.87], [0.60, 0.34, 0.34], color=AMBER, lw=1.2, ls="--", zorder=4)
    ax.add_patch(FancyArrowPatch((5.87, 0.34), (5.87, 0.60), arrowstyle="-|>,head_length=4.5,head_width=3", color=AMBER, lw=1.3, zorder=5))
    ax.text(8.11, 0.13, "Continual Merchant Feedback Loop  —  Live Adaption Vendor Policy Updates", ha="center", va="center", fontsize=7.8, fontweight="bold", color=AMBER)

    fig.savefig("assets/deck_v2/s5_clean_arch.png", dpi=300, facecolor=SURFACE)
    plt.close(fig)


# =============================================================================
# 5. SLIDE 6: Clean Dual Editorial Chart (Unit ROI + 30-60-90 Scaling)
# =============================================================================
def make_s6():
    fig = plt.figure(figsize=(11.3, 2.50), dpi=300, facecolor=SURFACE)

    # Left: Crisp Horizontal Bar ROI
    ax1 = fig.add_axes([0.14, 0.25, 0.30, 0.54], facecolor=SURFACE)
    cats = ["SaaS Cost\n(₹199/mo)", "Avg Saved\n(₹5,200/mo)"]
    vals = [199, 5200]
    bars = ax1.barh(cats, vals, height=0.40, color=[MUTED, MINT], zorder=3)
    ax1.set_xlim(0, 7400)
    for sp in ("top", "right", "bottom"):
        ax1.spines[sp].set_visible(False)
    ax1.spines["left"].set_color(HAIRLINE)
    ax1.set_xticks([])
    ax1.tick_params(axis="y", colors=INK, labelsize=8.6, length=0, pad=8)
    for idx, (bar, v) in enumerate(zip(bars, vals)):
        ax1.text(v + 200, bar.get_y() + bar.get_height() / 2, "1×" if idx == 0 else "26× ROI", va="center", ha="left", fontsize=9.8, fontweight="bold", color=MUTED if idx == 0 else MINT)
    ax1.set_title("UNIT ECONOMICS  ·  ₹0.12 / AUDITED BILL", loc="left", fontsize=9.0, fontweight="bold", color=MINT, pad=10)
    fig.text(0.025, 0.06, "Gross Margin > 85%   ·   12 hrs/month saved per store   ·   WhatsApp-first zero friction", fontsize=8.0, color=MUTED)

    # Vertical hairline divider
    div = fig.add_axes([0.485, 0.14, 0.004, 0.76], facecolor=HAIRLINE)
    div.axis("off")

    # Right: Clean 30-60-90 Stepped Growth Curve
    ax2 = fig.add_axes([0.525, 0.28, 0.44, 0.52], facecolor=SURFACE)
    xs = [12, 36, 62, 88]
    ys = [15, 50, 800, 5000]
    ax2.plot(xs, ys, color=MINT, lw=2.3, marker="o", markersize=7, markerfacecolor=SURFACE, markeredgewidth=2.0, zorder=4)
    ax2.fill_between(xs, ys, color=MINT, alpha=0.11, zorder=2)
    ax2.set_xlim(6, 98)
    ax2.set_ylim(-200, 6400)
    ax2.set_xticks([36, 62, 88])
    ax2.set_xticklabels(["DAY 30\nWhatsApp Bot\n50 Kiranas", "DAY 60\nTally + GSTN\n800 Stores", "DAY 90\nMandi Intel\n5,000+ MSMEs"], fontsize=7.8, color=INK)
    ax2.set_yticks([])
    for sp in ("top", "right", "left"):
        ax2.spines[sp].set_visible(False)
    ax2.spines["bottom"].set_color(HAIRLINE)
    ax2.tick_params(axis="x", length=0, pad=6)
    for d, s, lbl in [(36, 50, "50"), (62, 800, "800"), (88, 5000, "5,000+")]:
        ax2.text(d, s + 460, lbl, ha="center", va="bottom", fontsize=9.2, fontweight="bold", color=AMBER if d == 88 else MINT)
    ax2.set_title("30–60–90 DAY SCALE  ·  1% INDIA = ₹5,400+ Cr / YR", loc="left", fontsize=9.0, fontweight="bold", color=AMBER, pad=10)

    fig.savefig("assets/deck_v2/s6_roi_trajectory.png", dpi=300, facecolor=SURFACE)
    plt.close(fig)


if __name__ == "__main__":
    make_s2()
    make_s3()
    make_s4()
    make_s5()
    make_s6()
    print("Generated all 5 v2 editorial deck visuals.")
