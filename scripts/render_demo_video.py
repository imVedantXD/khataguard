"""
Renders KhataGuard_Demo_Video.mp4 (1280x720 HD, 24fps, ~2m11s)
A kinetic, Apple/Stripe-editorial product launch & live demo film with:
- Real synced voiceover narration (assets/video/vo_01..06.mp3)
- Subtle warm ambient musical bed (synthesized cleanly at -24 dB)
- Smooth cubic ease-out typography, animated mouse cursor + click ripples,
  live sequential 5-stage SSE progress bars, animated counters, and smooth transitions.
"""

import math
import os
import subprocess
import textwrap
import wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720
FPS = 24

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
FONT_MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
FONT_MONO_B = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"

_FONT_CACHE = {}


def font(path, size):
    key = (path, size)
    if key not in _FONT_CACHE:
        _FONT_CACHE[key] = ImageFont.truetype(path, size)
    return _FONT_CACHE[key]


# Palette — Editorial Warm Ivory + Deep Ink + Pine Emerald + Vermilion + Obsidian
LINEN = (246, 243, 236)
PAPER = (255, 255, 255)
INK = (17, 19, 21)
MUTED = (96, 93, 86)
RULE = (224, 219, 208)
PINE = (5, 122, 85)
PINE_BRIGHT = (16, 185, 129)
PINE_SOFT = (232, 246, 240)
MINT = (110, 231, 183)
CORAL = (217, 56, 30)
CORAL_SOFT = (253, 236, 233)
AMBER = (217, 119, 6)
AMBER_SOFT = (254, 243, 224)
OBSIDIAN = (14, 17, 22)
OBS_CARD = (22, 27, 36)
OBS_BORDER = (38, 46, 60)
OBS_MUTED = (145, 155, 170)


def clamp01(x):
    return 0.0 if x < 0.0 else (1.0 if x > 1.0 else x)


def ease_out(t):
    t = clamp01(t)
    return 1.0 - (1.0 - t) ** 3


def ease_in_out(t):
    t = clamp01(t)
    return 3 * t * t - 2 * t * t * t


def lerp(a, b, t):
    return a + (b - a) * clamp01(t)


def blend_rgb(c1, c2, t):
    t = clamp01(t)
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))


def get_audio_duration(path):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", path],
        text=True,
    ).strip()
    return float(out)


def draw_subtle_grid(draw, bg_color, step=48, shift_x=0, dark=False):
    dot_col = (30, 38, 48) if dark else (228, 223, 212)
    off = int(shift_x) % step
    for x in range(off, W, step):
        for y in range(24, H, step):
            draw.ellipse((x - 1, y - 1, x + 1, y + 1), fill=dot_col)


def draw_rrect(draw, box, r=12, fill=None, outline=None, width=1):
    draw.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


def draw_cursor(draw, x, y, clicking=False, ripple=0.0):
    if ripple > 0.01:
        rad = int(12 + 34 * ease_out(ripple))
        col = blend_rgb(PINE_BRIGHT, PAPER, ripple)
        draw.ellipse((x - rad, y - rad, x + rad, y + rad), outline=col, width=3)
    # Crisp vector pointer arrow
    scale = 0.88 if clicking else 1.0
    pts = [
        (x, y),
        (x, y + int(24 * scale)),
        (x + int(6 * scale), y + int(19 * scale)),
        (x + int(11 * scale), y + int(28 * scale)),
        (x + int(15 * scale), y + int(26 * scale)),
        (x + int(10 * scale), y + int(17 * scale)),
        (x + int(17 * scale), y + int(17 * scale)),
    ]
    draw.polygon(pts, fill=INK, outline=PAPER)


# =============================================================================
# SCENE 1: THE HOOK (Editorial Warm Linen + Animated Margin Waterfall)
# =============================================================================
def render_scene_1(t, dur):
    img = Image.new("RGB", (W, H), LINEN)
    draw = ImageDraw.Draw(img)
    draw_subtle_grid(draw, LINEN, shift_x=t * 10, dark=False)

    # Top editorial masthead bar
    draw.text((64, 34), "RACK IT UP 2026  ·  INDIA MSME REALITY", font=font(FONT_MONO_B, 14), fill=PINE)
    draw.line((64, 62, W - 64, 62), fill=RULE, width=1)

    # Phase A (0..7.5s): Big Kinetic Editorial Numbers & Headline
    p1 = ease_out(t / 0.9)
    y_off = int((1 - p1) * 32)
    draw.text((64, 100 + y_off), "13M Kiranas.", font=font(FONT_SERIF, 50), fill=INK)

    p2 = ease_out((t - 1.4) / 0.9)
    if p2 > 0:
        draw.text((64, 162 + int((1 - p2) * 28)), "63M MSMEs.", font=font(FONT_SERIF, 50), fill=PINE)

    p3 = ease_out((t - 3.2) / 0.9)
    if p3 > 0:
        cr_val = int(30 * ease_out((t - 3.2) / 1.4))
        draw_rrect(draw, (64, 248 + int((1 - p3) * 20), 618, 348 + int((1 - p3) * 20)), r=14, fill=CORAL_SOFT, outline=(245, 196, 188), width=2)
        draw.text((86, 264 + int((1 - p3) * 20)), f"₹{cr_val} Lakh Crore", font=font(FONT_MONO_B, 32), fill=CORAL)
        draw.text((86, 310 + int((1 - p3) * 20)), "MSME credit gap worsened by blocked GST ITC", font=font(FONT_REG, 15), fill=INK)

    # Bottom left editorial bullets fading in cleanly (strictly within x=64..620)
    bullets = [
        (6.0, "8–12% retail margins leave zero room for bill errors"),
        (9.5, "Wrong HSN slabs & fake GSTINs block GSTR-2B credit"),
        (13.0, "Silent rate hikes & missed schemes cut profit by 40%"),
    ]
    by = 406
    for start_t, text in bullets:
        bp = ease_out((t - start_t) / 0.7)
        if bp > 0:
            x_shift = int((1 - bp) * 24)
            col = blend_rgb(LINEN, INK, bp)
            draw.ellipse((68 + x_shift, by + 6, 78 + x_shift, by + 16), fill=PINE)
            draw.text((90 + x_shift, by), text, font=font(FONT_REG, 16), fill=col)
        by += 52

    # Right Card: Animated Margin Erosion Waterfall (enters at t=5.5s)
    wp = ease_out((t - 5.5) / 0.9)
    if wp > 0:
        cx1 = int(668 + (1 - wp) * 60)
        draw_rrect(draw, (cx1, 102, cx1 + 548, 640), r=18, fill=PAPER, outline=RULE, width=2)
        draw.text((cx1 + 32, 130), "KIRANA PROFIT PER ₹100 REVENUE", font=font(FONT_MONO_B, 14), fill=PINE)
        draw.text((cx1 + 32, 156), "Watch 40% of net margin vanish on one bad bill", font=font(FONT_REG, 16), fill=MUTED)

        base_y = 540
        scale = 28.0  # 10% = 280px
        # Horizontal gridlines
        for pct in (0, 5, 10):
            gy = int(base_y - pct * scale)
            draw.line((cx1 + 56, gy, cx1 + 530, gy), fill=RULE, width=1)
            draw.text((cx1 + 22, gy - 8), f"{pct}%", font=font(FONT_MONO, 13), fill=MUTED)

        bars = [
            (7.2, 0, 10.0, PINE, "10.0%", "Gross\nMargin", INK),
            (10.5, 7.8, 2.2, CORAL, "-2.2%", "GST ITC &\nHSN Errors", CORAL),
            (13.2, 6.0, 1.8, AMBER, "-1.8%", "Rate Creep\n& Schemes", AMBER),
            (15.6, 0, 6.0, (52, 148, 114), "6.0%", "Net Profit\nLeft", PINE),
        ]
        bx = cx1 + 88
        for start_t, bottom_p, height_p, col, val_lbl, cat_lbl, lbl_col in bars:
            bp = ease_out((t - start_t) / 0.85)
            cur_h = height_p * bp
            y2 = int(base_y - bottom_p * scale)
            y1 = int(base_y - (bottom_p + cur_h) * scale)
            if cur_h > 0.05:
                draw_rrect(draw, (bx, y1, bx + 76, y2), r=8, fill=col)
                if bp > 0.7:
                    draw.text((bx + 6, y1 - 30), val_lbl, font=font(FONT_MONO_B, 18), fill=lbl_col)
            for li, line in enumerate(cat_lbl.split("\n")):
                draw.text((bx - 4, base_y + 12 + li * 19), line, font=font(FONT_BOLD, 14), fill=INK)
            bx += 112

        # Final red impact badge
        fp = ease_out((t - 17.2) / 0.6)
        if fp > 0:
            draw_rrect(draw, (cx1 + 278, 212, cx1 + 522, 258), r=10, fill=CORAL)
            draw.text((cx1 + 296, 226), "−40% PROFIT WIPED OUT", font=font(FONT_MONO_B, 14), fill=PAPER)

    return img


# =============================================================================
# SCENE 2: BRAND REVEAL (Deep Obsidian + Mint Kinetic Lockup)
# =============================================================================
def render_scene_2(t, dur):
    img = Image.new("RGB", (W, H), OBSIDIAN)
    draw = ImageDraw.Draw(img)
    draw_subtle_grid(draw, OBSIDIAN, shift_x=-t * 14, dark=True)

    # Expanding soft ring behind logo
    pulse = ease_out(t / 1.4)
    cx, cy = W // 2, 240
    for rad_mult, col in [(1.0, (20, 48, 40)), (0.68, (24, 68, 54))]:
        rad = int(120 * pulse * rad_mult)
        if rad > 5:
            draw.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), outline=col, width=2)

    # Geometric Shield Box
    lp = ease_out(t / 0.7)
    sz = int(42 * lp)
    if sz > 4:
        draw_rrect(draw, (cx - sz, cy - sz, cx + sz, cy + sz), r=18, fill=OBS_CARD, outline=PINE_BRIGHT, width=3)
        draw.text((cx - 17, cy - 26), "K", font=font(FONT_BOLD, 44), fill=MINT)

    # Title reveal
    tp = ease_out((t - 0.6) / 0.8)
    if tp > 0:
        title = "KhataGuard"
        tw = draw.textlength(title, font=font(FONT_SERIF, 78))
        draw.text(((W - tw) / 2, 312 + int((1 - tp) * 26)), title, font=font(FONT_SERIF, 78), fill=PAPER)

    sp = ease_out((t - 1.5) / 0.8)
    if sp > 0:
        sub = "Autonomous AI Invoice Auditor & GST ITC Shield for Bharat"
        sw = draw.textlength(sub, font=font(FONT_REG, 22))
        draw.text(((W - sw) / 2, 408 + int((1 - sp) * 18)), sub, font=font(FONT_REG, 22), fill=MINT)

    # Team badge
    bp = ease_out((t - 2.6) / 0.8)
    if bp > 0:
        team_txt = "TEAM INFINITE INNOVATORS  ·  VEDANT PANDEY & SIDDHANT PANDEY  ·  RACK IT UP 2026"
        tw2 = draw.textlength(team_txt, font=font(FONT_MONO_B, 14))
        draw_rrect(draw, ((W - tw2) / 2 - 22, 464, (W + tw2) / 2 + 22, 502), r=20, fill=OBS_CARD, outline=OBS_BORDER, width=1)
        draw.text(((W - tw2) / 2, 474), team_txt, font=font(FONT_MONO_B, 14), fill=OBS_MUTED)

    # 3 Pillars sliding in
    pillars = [
        (4.5, "01 · ZERO-HALLUCINATION GST", "Official CBIC Mod-36 & HSN Math"),
        (6.2, "02 · ADAPTION VENDOR MEMORY", "Learns Store Rates & Schemes Live"),
        (7.9, "03 · AUTONOMOUS RECOVERY", "Hinglish WhatsApp + GSTR-2B CSV"),
    ]
    px = 110
    for st, hdr, desc in pillars:
        pp = ease_out((t - st) / 0.7)
        if pp > 0:
            dy = int((1 - pp) * 26)
            draw_rrect(draw, (px, 550 + dy, px + 332, 646 + dy), r=14, fill=OBS_CARD, outline=PINE if st > 5 else OBS_BORDER, width=2)
            draw.text((px + 20, 568 + dy), hdr, font=font(FONT_MONO_B, 13), fill=MINT)
            draw.text((px + 20, 600 + dy), desc, font=font(FONT_REG, 16), fill=PAPER)
        px += 364

    return img


# =============================================================================
# SCENE 3: LIVE ANIMATED PRODUCT WALKTHROUGH (Cursor Click + SSE + Rollups!)
# =============================================================================
def render_scene_3(t, dur):
    img = Image.new("RGB", (W, H), LINEN)
    draw = ImageDraw.Draw(img)

    # App Top Navbar
    draw.rectangle((0, 0, W, 62), fill=PAPER)
    draw.line((0, 62, W, 62), fill=RULE, width=1)
    draw_rrect(draw, (28, 14, 62, 48), r=8, fill=INK)
    draw.text((37, 19), "K", font=font(FONT_BOLD, 20), fill=MINT)
    draw.text((74, 18), "KhataGuard", font=font(FONT_BOLD, 20), fill=INK)
    draw_rrect(draw, (222, 18, 356, 44), r=6, fill=PINE_SOFT, outline=(167, 243, 208), width=1)
    draw.text((236, 24), "● Adaption AI", font=font(FONT_MONO_B, 12), fill=PINE)

    # Instant Judge Demo Button (press animation at t=3.2..3.6s)
    btn_box = (1030, 13, 1250, 49)
    is_clicking = 3.2 <= t <= 3.6
    btn_col = (4, 100, 70) if is_clicking else PINE
    draw_rrect(draw, btn_box, r=9, fill=btn_col)
    draw.text((1054, 23), "⚡ Instant Judge Demo", font=font(FONT_BOLD, 15), fill=PAPER)

    # Top 4 KPI Cards (animated roll-ups after t=15.5s!)
    kpi_prog = ease_out((t - 15.5) / 2.2)
    caught_val = int(1264 + (4460) * kpi_prog)
    itc_val = int(2602 * kpi_prog)
    lat_val = int(849 * ease_out((t - 8.5) / 7.2))
    kpis = [
        ("TOTAL LEAKAGE CAUGHT", f"₹{caught_val:,}", PINE),
        ("GST ITC SHIELDED", f"₹{itc_val:,}", INK),
        ("PIPELINE LATENCY", f"{lat_val} ms", INK),
        ("MEMORY CONFIDENCE", "96.0%", PINE),
    ]
    kx = 28
    for lbl, val, col in kpis:
        draw_rrect(draw, (kx, 78, kx + 294, 154), r=12, fill=PAPER, outline=RULE, width=1)
        draw.text((kx + 18, 92), lbl, font=font(FONT_MONO_B, 11), fill=MUTED)
        draw.text((kx + 18, 114), val, font=font(FONT_MONO_B, 24), fill=col)
        kx += 309

    # LEFT MAIN STUDIO (x=28..800, y=170..692)
    draw_rrect(draw, (28, 170, 800, 286), r=14, fill=PAPER, outline=RULE, width=1)
    draw.text((48, 184), "HINGLISH SHOPKEEPER INPUT  ·  SHARMA FMCG DISTRIBUTORS (#SFD/26-27/1842)", font=font(FONT_MONO_B, 11), fill=PINE)

    full_note = '"Bhaiya Sharma Distributors ne Aashirvaad 10kg 415 pe lagaya jabki pichli baar 392 tha, aur atta pe 18% GST daal diya. Maggi ke 2 free cases bhi invoice mein nahi hain."'
    if t >= 3.6:
        chars = int(len(full_note) * clamp01((t - 3.6) / 4.2))
        shown = full_note[:chars]
        wrapped = textwrap.wrap(shown, width=72)[:3]
        for wi, wline in enumerate(wrapped):
            draw.text((48, 208 + wi * 24), wline, font=font(FONT_REG, 15), fill=INK)
    else:
        draw.text((48, 224), "Ready — click Instant Judge Demo to audit a live Delhi Kirana bill...", font=font(FONT_REG, 16), fill=MUTED)

    # Audit Results Card (appears smoothly at t=14.8s!)
    res_p = ease_out((t - 14.8) / 0.8)
    if res_p > 0:
        ry = int(302 + (1 - res_p) * 30)
        draw_rrect(draw, (28, ry, 800, 692), r=14, fill=PAPER, outline=RULE, width=1)
        draw.text((48, ry + 16), "VERIFIED AUDIT REPORT  ·  AUD-75C779", font=font(FONT_MONO_B, 12), fill=MUTED)

        # Risk Badge
        risk_val = int(92 * ease_out((t - 15.2) / 1.4))
        draw_rrect(draw, (644, ry + 12, 780, ry + 48), r=8, fill=CORAL_SOFT, outline=(248, 180, 170), width=1)
        draw.text((660, ry + 22), f"RISK {risk_val}/100", font=font(FONT_MONO_B, 14), fill=CORAL)

        # 4 Financial Summary Tiles
        f_prog = ease_out((t - 15.2) / 1.6)
        tiles = [
            ("Total Recoverable", f"₹{int(4460 * f_prog):,}", PINE),
            ("Direct Overbilled", f"₹{int(1562 * f_prog):,}", INK),
            ("GST ITC Blocked", f"₹{int(2602 * f_prog):,}", CORAL),
            ("Scheme Shortfall", f"₹{int(296 * f_prog):,}", AMBER),
        ]
        tx = 48
        for tl, tv, tc in tiles:
            draw_rrect(draw, (tx, ry + 56, tx + 174, ry + 116), r=10, fill=LINEN, outline=RULE, width=1)
            draw.text((tx + 12, ry + 66), tl, font=font(FONT_REG, 12), fill=MUTED)
            draw.text((tx + 12, ry + 86), tv, font=font(FONT_MONO_B, 19), fill=tc)
            tx += 184

        # 4 Verifiable Findings with narrator-synced active highlight!
        findings = [
            (18.5, 23.0, "CRITICAL", CORAL_SOFT, CORAL, "Invalid Supplier GSTIN Mod-36 Checksum", "Expected '5', billed '9' → Blocks GSTR-2B ITC", "-₹2,602"),
            (23.0, 27.5, "CRITICAL", CORAL_SOFT, CORAL, "Wrong GST Slab: 18% on 5% HSN 1101 Atta", "CBIC Official HSN 1101 slab is 5%, not 18%", "-₹1,079"),
            (27.5, 31.8, "HIGH", AMBER_SOFT, AMBER, "Silent Rate Creep (+5.9%) on Atta 10kg", "Adaption Vendor Memory: ₹415 billed vs ₹392 agreed", "-₹483"),
            (31.8, 37.0, "MEDIUM", PINE_SOFT, PINE, "Missing Scheme: 2 Free Maggi Cases Omitted", "Active scheme: Buy 12 Cases Get 1 Free (Qty 24)", "-₹296"),
        ]
        fy = ry + 126
        for f_start, f_end, sev, sbg, scol, title, proof, amt in findings:
            fp = ease_out((t - (f_start - 2.0)) / 0.6)
            if fp > 0:
                is_spot = f_start <= t <= f_end
                border_c = PINE if is_spot else RULE
                bg_c = (244, 251, 248) if is_spot else (252, 251, 249)
                draw_rrect(draw, (48, fy, 780, fy + 52), r=10, fill=bg_c, outline=border_c, width=2 if is_spot else 1)
                draw_rrect(draw, (60, fy + 13, 142, fy + 35), r=5, fill=sbg)
                draw.text((69, fy + 18), sev, font=font(FONT_MONO_B, 11), fill=scol)
                draw.text((156, fy + 8), title, font=font(FONT_BOLD, 14), fill=INK)
                draw.text((156, fy + 29), proof, font=font(FONT_MONO, 11), fill=MUTED)
                draw.text((682, fy + 16), amt, font=font(FONT_MONO_B, 17), fill=CORAL)
            fy += 60

    # RIGHT OBSIDIAN PANEL: Live Streaming "Under the Hood · Adaption Engine"
    draw_rrect(draw, (818, 170, 1252, 692), r=14, fill=OBSIDIAN, outline=OBS_BORDER, width=2)
    draw.text((840, 190), "Under the Hood · Adaption Engine", font=font(FONT_BOLD, 16), fill=PAPER)
    status_txt = f"● SSE STREAMING  ·  {lat_val} ms" if t >= 8.2 else "● READY FOR PIPELINE"
    draw.text((840, 216), status_txt, font=font(FONT_MONO_B, 12), fill=MINT if t >= 8.2 else OBS_MUTED)
    draw.line((840, 244, 1230, 244), fill=OBS_BORDER, width=1)

    stages = [
        (8.4, "01", "Vernacular Ingest", 162, "4 SKUs · 3 Hinglish cues"),
        (9.8, "02", "CBIC Mod-36 & HSN", 184, "GSTIN FAIL · HSN 1101=5%"),
        (11.3, "03", "Adaption Memory", 218, "Atta +5.9% · Maggi 2 free"),
        (12.9, "04", "Leakage Scoring", 149, "Risk 92/100 · SQLite WAL"),
        (14.1, "05", "WhatsApp Dispatch", 136, "Debit Note + GSTR-2B CSV"),
    ]
    sy = 262
    for st_t, num, name, ms, sub in stages:
        sp = ease_out((t - st_t) / 1.1)
        active = sp > 0
        draw_rrect(draw, (840, sy, 1230, sy + 64), r=10, fill=OBS_CARD, outline=PINE_BRIGHT if sp >= 0.99 else OBS_BORDER, width=1)
        draw.text((856, sy + 10), f"{num}  {name}", font=font(FONT_BOLD, 14), fill=PAPER if active else OBS_MUTED)
        if active:
            draw.text((1154, sy + 11), f"{int(ms * sp)}ms", font=font(FONT_MONO_B, 13), fill=MINT)
            draw.text((856, sy + 32), sub, font=font(FONT_MONO, 11), fill=OBS_MUTED)
        # Progress bar
        draw_rrect(draw, (856, sy + 50, 1212, sy + 56), r=3, fill=(10, 13, 18))
        if sp > 0.02:
            draw_rrect(draw, (856, sy + 50, 856 + int(356 * sp), sy + 56), r=3, fill=PINE_BRIGHT)
        sy += 74

    # Live JSON snippet box at bottom of right panel
    if t >= 12.0:
        draw_rrect(draw, (840, 634, 1230, 678), r=8, fill=(9, 11, 15), outline=OBS_BORDER, width=1)
        draw.text((852, 648), 'mod36:"FAIL(5!=9)" · drift:"+5.87%" · save:4460', font=font(FONT_MONO, 11), fill=MINT)

    # Animated Cursor gliding to Instant Judge Demo button (0..4.5s)
    if t < 4.6:
        move_p = ease_in_out((t - 0.8) / 2.2)
        cx = int(lerp(560, 1135, move_p))
        cy = int(lerp(420, 31, move_p))
        rip = clamp01((t - 3.25) / 0.8) if t >= 3.25 else 0.0
        draw_cursor(draw, cx, cy, clicking=is_clicking, ripple=rip)

    return img


# =============================================================================
# SCENE 4: CONTINUAL MEMORY LOCK + HINGLISH WHATSAPP DEBIT NOTE
# =============================================================================
def render_scene_4(t, dur):
    img = Image.new("RGB", (W, H), OBSIDIAN)
    draw = ImageDraw.Draw(img)
    draw_subtle_grid(draw, OBSIDIAN, shift_x=t * 10, dark=True)

    draw.text((64, 38), "LIVE CONTINUAL LEARNING  +  AUTONOMOUS RECOVERY", font=font(FONT_MONO_B, 14), fill=MINT)
    draw.line((64, 68, W - 64, 68), fill=OBS_BORDER, width=1)

    # Left Card: Teach Adaption Memory Interaction
    lp = ease_out(t / 0.7)
    draw_rrect(draw, (64, 102, 590, 620), r=18, fill=OBS_CARD, outline=OBS_BORDER, width=2)
    draw.text((92, 132), "TEACH ADAPTION AI MEMORY", font=font(FONT_MONO_B, 13), fill=MINT)
    draw.text((92, 162), "Aashirvaad Atta 10kg", font=font(FONT_BOLD, 26), fill=PAPER)
    draw.text((92, 198), "Sharma FMCG Distributors  ·  HSN 1101", font=font(FONT_REG, 15), fill=OBS_MUTED)

    # Rate comparison pill
    draw_rrect(draw, (92, 240, 560, 326), r=12, fill=(14, 18, 24), outline=OBS_BORDER, width=1)
    draw.text((114, 256), "LEARNED CONTRACT", font=font(FONT_MONO, 11), fill=OBS_MUTED)
    draw.text((114, 278), "₹392 / bag", font=font(FONT_MONO_B, 24), fill=MINT)
    draw.text((346, 256), "BILLED TODAY", font=font(FONT_MONO, 11), fill=OBS_MUTED)
    draw.text((346, 278), "₹415 (+5.9%)", font=font(FONT_MONO_B, 24), fill=(248, 113, 113))

    # Lock Contract Button (clicked at t=3.2s!)
    locked = t >= 3.4
    btn_bg = PINE if locked else (26, 52, 44)
    draw_rrect(draw, (92, 360, 560, 422), r=12, fill=btn_bg, outline=PINE_BRIGHT, width=2)
    btn_txt = "✓ Contract Ceiling Locked at ₹392 (±1.5%)" if locked else "Lock Contract Rate ₹392 in Adaption Memory"
    draw.text((114, 382), btn_txt, font=font(FONT_BOLD, 16), fill=PAPER)

    # Toast / Event Log confirming live update
    if locked:
        tp = ease_out((t - 3.4) / 0.7)
        ty = int(456 + (1 - tp) * 24)
        draw_rrect(draw, (92, ty, 560, ty + 128), r=12, fill=(15, 42, 34), outline=PINE_BRIGHT, width=1)
        draw.text((114, ty + 16), "POST /api/adaption/feedback  ·  200 OK", font=font(FONT_MONO_B, 12), fill=MINT)
        draw.text((114, ty + 46), "Policy weight updated live in SQLite + Adaption", font=font(FONT_REG, 15), fill=PAPER)
        draw.text((114, ty + 74), "Zero model redeploy · Next bill auto-enforced", font=font(FONT_REG, 14), fill=OBS_MUTED)

    # Right Card: Hinglish WhatsApp Debit Note (typing smoothly from t=6.2s!)
    rp = ease_out((t - 5.5) / 0.8)
    if rp > 0:
        rx = int(630 + (1 - rp) * 40)
        draw_rrect(draw, (rx, 102, rx + 586, 620), r=18, fill=PAPER, outline=RULE, width=2)
        draw_rrect(draw, (rx, 102, rx + 586, 162), r=16, fill=PINE)
        draw.text((rx + 28, 122), "WhatsApp Hinglish Debit Note  ·  1-Click Dispatch", font=font(FONT_BOLD, 17), fill=PAPER)

        wa_lines = [
            "Namaste Sharma FMCG Distributors ji,",
            "",
            "Bill #SFD/26-27/1842 ko KhataGuard AI se audit",
            "kiya gaya hai. Kripya in 4 corrections ke liye",
            "Credit Note / Revised Invoice issue karein:",
            "",
            "1. Invalid GSTIN Mod-36 — ₹2,602 ITC Blocked",
            "2. HSN 1101 Atta 18% vs 5% — ₹1,079",
            "3. Atta Rate ₹415 vs ₹392 — ₹483",
            "4. Maggi 2 Free Cases Omitted — ₹296",
            "",
            "Total Financial Impact: ₹4,460",
            "Adjusted payment turant release hoga. Dhanyavaad!",
        ]
        # Reveal line by line cleanly between t=6.4 and t=12.8s
        lines_to_show = int(len(wa_lines) * clamp01((t - 6.2) / 6.2))
        wy = 186
        for idx in range(lines_to_show):
            ln = wa_lines[idx]
            is_bold = ln.startswith(("1.", "2.", "3.", "4.", "Total"))
            draw.text((rx + 28, wy), ln, font=font(FONT_BOLD if is_bold else FONT_REG, 15), fill=PINE if ln.startswith("Total") else INK)
            wy += 26

        # Bottom GSTR-2B CSV badge
        if t >= 13.0:
            gp = ease_out((t - 13.0) / 0.6)
            draw_rrect(draw, (rx + 28, 548, rx + 296, 594), r=10, fill=INK)
            draw.text((rx + 50, 563), "✓ Ready to Send on WhatsApp", font=font(FONT_BOLD, 14), fill=MINT)
            draw_rrect(draw, (rx + 314, 548, rx + 558, 594), r=10, fill=PINE_SOFT, outline=PINE, width=1)
            draw.text((rx + 340, 563), "↓ Export GSTR-2B CSV", font=font(FONT_BOLD, 14), fill=PINE)

    # Cursor clicking Lock Contract at t=3.2s
    if t < 4.5:
        mp = ease_in_out((t - 0.6) / 2.2)
        cx = int(lerp(420, 310, mp))
        cy = int(lerp(560, 390, mp))
        rip = clamp01((t - 3.2) / 0.8) if t >= 3.2 else 0.0
        draw_cursor(draw, cx, cy, clicking=3.1 <= t <= 3.4, ripple=rip)

    return img


# =============================================================================
# SCENE 5: UNDER THE HOOD ARCHITECTURE + OXCODE COMMITS
# =============================================================================
def render_scene_5(t, dur):
    img = Image.new("RGB", (W, H), OBSIDIAN)
    draw = ImageDraw.Draw(img)
    draw_subtle_grid(draw, OBSIDIAN, shift_x=-t * 12, dark=True)

    draw.text((64, 38), "PRODUCTION ARCHITECTURE  ·  ADAPTION AI + OXCODE PROOF", font=font(FONT_MONO_B, 14), fill=MINT)
    draw.line((64, 68, W - 64, 68), fill=OBS_BORDER, width=1)

    # 5 Architecture Nodes across top half
    nodes = [
        ("01 CLIENT", "React 19 + Vite\nTailwind Bento\nSSE Telemetry", OBS_BORDER, PAPER),
        ("02 API SSE", "Node 22 Express\n/audit/stream\nRate Limiter", OBS_BORDER, PAPER),
        ("03 ADAPTION AI", "Continual Memory\nHinglish Parser\n/adaption/feedback", PINE_BRIGHT, MINT),
        ("04 GUARDRAILS", "CBIC Mod-36 Math\nOfficial HSN Slab\nIGST & MRP Guard", AMBER, (251, 191, 36)),
        ("05 LEDGER", "SQLite WAL Mode\n4 Tables + CSV\nRack'Em / .xyz", OBS_BORDER, PAPER),
    ]

    nx = 64
    nw = 204
    gap = 33
    # Connecting rail + animated mint data pulse BEHIND the architecture boxes!
    draw.line((166, 200, 1114, 200), fill=OBS_BORDER, width=3)
    pulse_x = int(lerp(166, 1114, (t * 0.28) % 1.0))
    draw.ellipse((pulse_x - 8, 192, pulse_x + 8, 208), fill=MINT)

    for idx, (hdr, body, ec, hcol) in enumerate(nodes):
        np_p = ease_out((t - idx * 0.35) / 0.65)
        if np_p > 0:
            dy = int((1 - np_p) * 20)
            fc = (18, 46, 38) if idx == 2 else OBS_CARD
            draw_rrect(draw, (nx, 114 + dy, nx + nw, 286 + dy), r=14, fill=fc, outline=ec, width=2)
            draw.text((nx + 16, 132 + dy), hdr, font=font(FONT_MONO_B, 13), fill=hcol)
            draw.line((nx + 16, 158 + dy, nx + nw - 16, 158 + dy), fill=OBS_BORDER, width=1)
            for li, ln in enumerate(body.split("\n")):
                draw.text((nx + 16, 174 + dy + li * 28), ln, font=font(FONT_REG, 15), fill=OBS_MUTED if idx != 2 else PAPER)
        nx += nw + gap

    # Orthogonal dashed amber continual feedback return rail
    draw.line((1114, 286, 1114, 332), fill=AMBER, width=2)
    draw.line((1114, 332, 640, 332), fill=AMBER, width=2)
    draw.line((640, 332, 640, 290), fill=AMBER, width=2)
    fb_x = int(lerp(1114, 640, (t * 0.32) % 1.0))
    draw.ellipse((fb_x - 6, 326, fb_x + 6, 338), fill=(251, 191, 36))
    draw.text((700, 344), "Continual Merchant Feedback Loop → Live Adaption Policy Updates", font=font(FONT_MONO_B, 13), fill=(251, 191, 36))

    # Bottom Terminal Window: Live OxCode Incremental Git Commits
    tp = ease_out((t - 5.5) / 0.8)
    if tp > 0:
        draw_rrect(draw, (64, 392, W - 64, 668), r=14, fill=(9, 12, 17), outline=OBS_BORDER, width=2)
        draw.text((92, 412), "OXCODE AGENT  ·  INCREMENTAL GIT COMMIT LOG", font=font(FONT_MONO_B, 13), fill=(251, 191, 36))
        draw.line((92, 440, W - 92, 440), fill=OBS_BORDER, width=1)

        commits = [
            (6.5, "16c33c2", "feat(core): scaffold SQLite WAL ledger, CBIC Mod-36 guardrails & Adaption AI pipeline"),
            (8.2, "89098fb", "feat(ui): build Linear/Stripe Bento Audit Studio, SSE Adaption trace panel & memory UI"),
            (9.9, "3ed96a6", "docs(submission): add architecture README, official 7-slide Rack It Up deck & Unstop pack"),
            (11.6, "b42cf53", "design(deck): upgrade PPT visuals + deploy single-port Node 22 production server"),
        ]
        cy = 460
        for ct, sha, msg in commits:
            cp = ease_out((t - ct) / 0.5)
            if cp > 0:
                draw.text((92, cy), f"$ git commit  {sha}", font=font(FONT_MONO_B, 14), fill=MINT)
                draw.text((294, cy), msg, font=font(FONT_MONO, 14), fill=PAPER)
            cy += 46

    return img


# =============================================================================
# SCENE 6: IMPACT, 26x ROI & INFINITE INNOVATORS CLOSING FINALE
# =============================================================================
def render_scene_6(t, dur):
    img = Image.new("RGB", (W, H), LINEN)
    draw = ImageDraw.Draw(img)
    draw_subtle_grid(draw, LINEN, shift_x=t * 10, dark=False)

    # First 13.5 seconds: Unit Economics + National Impact
    if t < 13.5:
        draw.text((64, 38), "FEASIBILITY, UNIT ECONOMICS & NATIONAL IMPACT", font=font(FONT_MONO_B, 14), fill=PINE)
        draw.line((64, 68, W - 64, 68), fill=RULE, width=1)

        draw.text((64, 96), "26× Day-1 ROI per Kirana.", font=font(FONT_SERIF, 54), fill=INK)
        draw.text((64, 162), "₹0.12 per audited bill  ·  >85% gross margin  ·  WhatsApp-native scale", font=font(FONT_REG, 19), fill=MUTED)

        # Left Card: Animated Horizontal ROI Bars
        draw_rrect(draw, (64, 224, 660, 560), r=18, fill=PAPER, outline=RULE, width=2)
        draw.text((94, 254), "MONTHLY STORE ECONOMICS", font=font(FONT_MONO_B, 13), fill=PINE)

        bar_p = ease_out((t - 1.2) / 1.5)
        draw.text((94, 308), "KhataGuard SaaS Cost", font=font(FONT_BOLD, 16), fill=MUTED)
        draw_rrect(draw, (94, 338, 94 + max(18, int(44 * bar_p)), 376), r=8, fill=(168, 162, 152))
        draw.text((152, 346), "₹199 / mo", font=font(FONT_MONO_B, 18), fill=INK)

        draw.text((94, 412), "Avg Leakage & ITC Saved", font=font(FONT_BOLD, 16), fill=INK)
        draw_rrect(draw, (94, 442, 94 + max(18, int(410 * bar_p)), 488), r=8, fill=PINE)
        if bar_p > 0.5:
            draw.text((94 + int(410 * bar_p) + 14, 452), "₹5,200/mo", font=font(FONT_MONO_B, 20), fill=PINE)

        if t > 3.2:
            draw_rrect(draw, (440, 246, 628, 286), r=10, fill=PINE_SOFT, outline=PINE, width=1)
            draw.text((462, 257), "26× DAY-1 ROI", font=font(FONT_MONO_B, 15), fill=PINE)

        # Right Card: National Counter Rollup
        draw_rrect(draw, (696, 224, 1216, 560), r=18, fill=OBSIDIAN, outline=OBS_BORDER, width=2)
        draw.text((730, 256), "AT JUST 1% OF INDIA'S KIRANAS", font=font(FONT_MONO_B, 13), fill=MINT)

        cr_p = ease_out((t - 4.8) / 2.2)
        cr_num = int(5400 * cr_p)
        draw.text((730, 310), f"₹{cr_num:,}+ Cr", font=font(FONT_MONO_B, 56), fill=MINT)
        draw.text((730, 386), "Working capital unlocked every year", font=font(FONT_REG, 20), fill=PAPER)
        draw.line((730, 434, 1180, 434), fill=OBS_BORDER, width=1)
        draw.text((730, 456), "Day 30: WhatsApp Bot + 50 Pilot Kiranas", font=font(FONT_REG, 15), fill=OBS_MUTED)
        draw.text((730, 486), "Day 60: Tally / GSTN GSTR-2B Sync (800 Stores)", font=font(FONT_REG, 15), fill=OBS_MUTED)
        draw.text((730, 516), "Day 90: Regional Mandi Intel (5,000+ MSMEs)", font=font(FONT_REG, 15), fill=MINT)

        # Bottom quote strip (clean fit inside margins)
        q = "“Turning every distributor bill from a silent leak into instant working capital.”"
        qw = draw.textlength(q, font=font(FONT_SERIF, 23))
        draw.text(((W - qw) / 2, 612), q, font=font(FONT_SERIF, 23), fill=PINE)
    else:
        # Final Clean Editorial Lockup (13.5s .. end)
        ft = t - 13.5
        fp = ease_out(ft / 0.9)
        img = Image.new("RGB", (W, H), OBSIDIAN)
        draw = ImageDraw.Draw(img)
        draw_subtle_grid(draw, OBSIDIAN, shift_x=ft * 8, dark=True)

        title = "KhataGuard"
        tw = draw.textlength(title, font=font(FONT_SERIF, 86))
        draw.text(((W - tw) / 2, 180 + int((1 - fp) * 24)), title, font=font(FONT_SERIF, 86), fill=PAPER)

        sub = "Try Instant Judge Demo live in 15 seconds."
        sw = draw.textlength(sub, font=font(FONT_REG, 26))
        draw.text(((W - sw) / 2, 294 + int((1 - fp) * 18)), sub, font=font(FONT_REG, 26), fill=MINT)

        draw.line((W // 2 - 220, 368, W // 2 + 220, 368), fill=OBS_BORDER, width=1)

        t1 = "TEAM INFINITE INNOVATORS"
        t1w = draw.textlength(t1, font=font(FONT_MONO_B, 16))
        draw.text(((W - t1w) / 2, 404), t1, font=font(FONT_MONO_B, 16), fill=(251, 191, 36))

        t2 = "Vedant Pandey (Leader)   ·   Siddhant Pandey"
        t2w = draw.textlength(t2, font=font(FONT_BOLD, 22))
        draw.text(((W - t2w) / 2, 444), t2, font=font(FONT_BOLD, 22), fill=PAPER)

        t3 = "Rack It Up 2026  ·  Local Business & Commerce  ·  Adaption AI + OxCode"
        t3w = draw.textlength(t3, font=font(FONT_MONO, 14))
        draw.text(((W - t3w) / 2, 502), t3, font=font(FONT_MONO, 14), fill=OBS_MUTED)

    return img


def generate_ambient_bed(total_dur, out_wav):
    """Creates a warm, subtle, non-distracting minimalist chord bed at low volume."""
    sr = 44100
    n = int(total_dur * sr)
    t = np.linspace(0, total_dur, n, endpoint=False)
    # Soft warm major-9th ambient drone chords rotating gently every 16 seconds
    freqs = [130.81, 164.81, 196.00, 246.94, 293.66]  # C3 E3 G3 B3 D4
    sig = np.zeros(n, dtype=np.float32)
    for i, f in enumerate(freqs):
        lfo = 0.55 + 0.45 * np.sin(2 * np.pi * (0.06 + i * 0.017) * t)
        sig += (0.16 / len(freqs)) * lfo * np.sin(2 * np.pi * f * t)
    # Smooth 2s fade-in and 3s fade-out
    fi = int(2.0 * sr)
    fo = int(3.0 * sr)
    sig[:fi] *= np.linspace(0, 1, fi)
    sig[-fo:] *= np.linspace(1, 0, fo)
    # Soft low level (-24 dB equivalent) so voiceover stays 100% crisp
    pcm = np.int16(np.clip(sig * 0.22, -1.0, 1.0) * 32767)
    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def main():
    vo_files = [
        "assets/video/vo_01_hook.mp3",
        "assets/video/vo_02_reveal.mp3",
        "assets/video/vo_03_demo.mp3",
        "assets/video/vo_04_action.mp3",
        "assets/video/vo_05_tech.mp3",
        "assets/video/vo_06_close.mp3",
    ]
    renderers = [
        render_scene_1,
        render_scene_2,
        render_scene_3,
        render_scene_4,
        render_scene_5,
        render_scene_6,
    ]

    durs = [get_audio_duration(p) + 0.65 for p in vo_files]
    durs[-1] += 1.2  # Extra breathing tail on closing lockup
    starts = []
    acc = 0.0
    for d in durs:
        starts.append(acc)
        acc += d
    total_dur = acc
    print(f"Scene durations: {[round(d, 2) for d in durs]} -> Total: {total_dur:.2f}s")

    # 1. Build synced master audio (6 voiceover clips placed cleanly + subtle ambient bed)
    bed_wav = "assets/video/ambient_bed.wav"
    master_audio = "assets/video/master_audio.m4a"
    generate_ambient_bed(total_dur, bed_wav)

    inputs = ["-i", bed_wav]
    for p in vo_files:
        inputs += ["-i", p]

    filter_parts = ["[0:a]volume=0.35[bed]"]
    mix_labels = ["[bed]"]
    for idx, st in enumerate(starts):
        ms = int((st + 0.25) * 1000)
        lbl = f"[v{idx}]"
        filter_parts.append(f"[{idx + 1}:a]adelay={ms}|{ms},volume=1.18{lbl}")
        mix_labels.append(lbl)

    filter_complex = ";".join(filter_parts) + f";{''.join(mix_labels)}amix=inputs={len(mix_labels)}:normalize=0:duration=first,alimiter=limit=0.95[outa]"
    subprocess.run(
        ["ffmpeg", "-y", *inputs, "-filter_complex", filter_complex, "-map", "[outa]", "-c:a", "aac", "-b:a", "192k", "-ac", "2", master_audio],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    print("Master audio track built:", master_audio)

    # 2. Stream rendered kinetic frames directly into ffmpeg H.264 encoder + mux master audio
    out_mp4 = "KhataGuard_Demo_Video.mp4"
    cmd = [
        "ffmpeg", "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-s", f"{W}x{H}",
        "-pix_fmt", "rgb24",
        "-r", str(FPS),
        "-i", "-",
        "-i", master_audio,
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "19",
        "-pix_fmt", "yuv420p",
        "-c:a", "copy",
        "-movflags", "+faststart",
        "-shortest",
        out_mp4,
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)

    total_frames = int(total_dur * FPS)
    trans_sec = 0.45

    for f_idx in range(total_frames):
        gt = f_idx / FPS
        # Find active scene
        s_idx = 0
        for i in range(len(starts)):
            if gt >= starts[i]:
                s_idx = i
        local_t = gt - starts[s_idx]
        frame = renderers[s_idx](local_t, durs[s_idx])

        # Smooth cross-fade transition at start of scenes 1..5
        if s_idx > 0 and local_t < trans_sec:
            prev_t = durs[s_idx - 1] - 0.01
            prev_frame = renderers[s_idx - 1](prev_t, durs[s_idx - 1])
            alpha = ease_in_out(local_t / trans_sec)
            frame = Image.blend(prev_frame, frame, alpha)

        proc.stdin.write(frame.tobytes())
        if f_idx % 240 == 0:
            print(f"  Rendered {f_idx}/{total_frames} frames ({100 * f_idx / total_frames:.0f}%)")

    proc.stdin.close()
    err = proc.stderr.read().decode("utf-8", errors="ignore")
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"FFmpeg failed ({ret}): {err[-500:]}")
    print(f"Rendered HD video -> {out_mp4} ({os.path.getsize(out_mp4):,} bytes)")


if __name__ == "__main__":
    main()
