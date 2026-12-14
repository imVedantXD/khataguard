"""
Generates the clean, editorial 7-slide Rack It Up 2026 submission deck on top of
the official template using 100% universal crisp fonts (Arial + Courier New),
seamless Swiss-editorial high-DPI visuals, and real team details:
  Team: Infinite Innovators
  Leader: Vedant Pandey
  Members: Vedant Pandey, Siddhant Pandey
"""

import os
from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt

TEMPLATE_PATH = "google_drive/6b16e6c942c78_rackitup-2026-ppt-template (1).pptx"
OUTPUT_PATH = "KhataGuard_RackItUp_2026_Submission.pptx"

SURFACE = RGBColor(0x15, 0x2C, 0x26)
SUB_BG = RGBColor(0x11, 0x25, 0x20)
CARD_HI = RGBColor(0x19, 0x3A, 0x31)
MINT = RGBColor(0x7E, 0xE0, 0xB8)
WHITE = RGBColor(0xF4, 0xF4, 0xEF)
MUTED = RGBColor(0xAC, 0xC4, 0xBA)
HAIRLINE = RGBColor(0x29, 0x4D, 0x43)
AMBER = RGBColor(0xEA, 0xB3, 0x54)

# 100% universal crisp geometric fonts that render cleanly in PowerPoint, Google Slides, Keynote & web viewers
FONT_CLEAN = "Arial"
FONT_CODE = "Arial"


def remove_shape(shape):
    sp = shape._element
    sp.getparent().remove(sp)


def delete_slide(prs, slide_index):
    slide_id_list = prs.slides._sldIdLst
    slide_ids = list(slide_id_list)
    rId = slide_ids[slide_index].rId
    prs.part.drop_rel(rId)
    slide_id_list.remove(slide_ids[slide_index])


def add_hairline(slide, left, top, width, height=0.012, color=HAIRLINE):
    s = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
    s.fill.solid()
    s.fill.fore_color.rgb = color
    s.line.fill.background()
    return s


def add_card(slide, left, top, width, height, fill=SUB_BG, border=HAIRLINE, radius=0.04):
    s = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
    s.adjustments[0] = radius
    s.fill.solid()
    s.fill.fore_color.rgb = fill
    if border:
        s.line.color.rgb = border
        s.line.width = Pt(0.85)
    else:
        s.line.fill.background()
    return s


def add_text(slide, left, top, width, height, text, font=FONT_CLEAN, size=12, bold=False, color=WHITE, align=PP_ALIGN.LEFT, valign=MSO_ANCHOR.TOP):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = valign
    tf.margin_left = Pt(3)
    tf.margin_right = Pt(3)
    tf.margin_top = Pt(2)
    tf.margin_bottom = Pt(2)
    p = tf.paragraphs[0]
    p.alignment = align
    r = p.add_run()
    r.text = text
    r.font.name = font
    r.font.size = Pt(size)
    r.font.bold = bold
    r.font.color.rgb = color
    return tb


def add_editorial_points(slide, left, top, width, height, items, size=11.5, space_after=13):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Pt(3)
    tf.margin_right = Pt(3)
    tf.margin_top = Pt(2)
    tf.margin_bottom = Pt(2)

    for idx, (lead, body) in enumerate(items):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.space_after = Pt(space_after)
        p.line_spacing = 1.24

        r0 = p.add_run()
        r0.text = "—  "
        r0.font.name = FONT_CLEAN
        r0.font.size = Pt(size)
        r0.font.bold = True
        r0.font.color.rgb = MINT

        r1 = p.add_run()
        r1.text = lead + " "
        r1.font.name = FONT_CLEAN
        r1.font.size = Pt(size)
        r1.font.bold = True
        r1.font.color.rgb = WHITE

        r2 = p.add_run()
        r2.text = body
        r2.font.name = FONT_CLEAN
        r2.font.size = Pt(size)
        r2.font.bold = False
        r2.font.color.rgb = MUTED
    return tb


def add_pic_fit(slide, path, left, top, max_w, max_h):
    with Image.open(path) as im:
        iw, ih = im.size
    ratio = iw / ih
    if max_w / max_h > ratio:
        h = max_h
        w = h * ratio
    else:
        w = max_w
        h = w / ratio
    x = left + (max_w - w) / 2
    y = top + (max_h - h) / 2
    return slide.shapes.add_picture(path, Inches(x), Inches(y), width=Inches(w), height=Inches(h))


def build_deck():
    prs = Presentation(TEMPLATE_PATH)

    # =========================================================================
    # SLIDE 1: COVER — Real Team Details (Infinite Innovators / Vedant & Siddhant)
    # =========================================================================
    s1 = prs.slides[0]
    rows = [
        (3.72, 4.07, 3.55, 0.28, "KhataGuard", True, MINT),
        (3.72, 4.48, 3.55, 0.28, "Infinite Innovators", True, WHITE),
        (3.72, 4.89, 3.55, 0.28, "Vedant Pandey", False, WHITE),
        (3.72, 5.30, 3.55, 0.28, "Vedant Pandey, Siddhant Pandey", False, WHITE),
        (3.72, 5.71, 3.55, 0.28, "Local Business & Commerce", False, WHITE),
        (3.72, 6.12, 3.55, 0.28, "Adaption AI  +  OxCode", True, MINT),
    ]
    for l, t, w, h, val, b, c in rows:
        add_text(s1, l, t, w, h, val, font=FONT_CLEAN, size=11.5, bold=b, color=c)

    # =========================================================================
    # SLIDE 2: 01 Problem statement & existing solutions
    # =========================================================================
    s2 = prs.slides[1]
    remove_shape(s2.shapes[14])

    add_text(s2, 0.96, 2.86, 5.80, 0.28, "INDIA'S HIDDEN KIRANA PROFIT LEAK", font=FONT_CLEAN, size=9.5, bold=True, color=MINT)
    add_hairline(s2, 0.96, 3.16, 5.60)

    add_editorial_points(
        s2,
        left=0.96,
        top=3.32,
        width=5.75,
        height=3.20,
        size=11.5,
        space_after=14,
        items=[
            ("13M Kiranas & 63M+ MSMEs:", "Process 15–40 messy distributor bills weekly on razor-thin 8–12% retail margins."),
            ("Silent Margin Wipeout:", "Wrong HSN tax slabs, invalid GSTINs, rate creep & missed freebies erase 40% of net profit."),
            ("Verified Indian Metric:", "₹30 Lakh Crore MSME credit gap deepened by blocked GST ITC & GSTR-2B mismatches (FICCI / BW)."),
            ("Why Existing Apps Fail:", "Tally/Vyapar log bills post-payment; OCR chatbots hallucinate math & lack vendor price memory."),
        ],
    )

    add_pic_fit(s2, "assets/deck_v2/s2_editorial_chart.png", left=6.92, top=2.82, max_w=5.52, max_h=3.74)

    # =========================================================================
    # SLIDE 3: 02 Your solution
    # =========================================================================
    s3 = prs.slides[2]
    remove_shape(s3.shapes[14])

    add_pic_fit(s3, "assets/deck_v2/s3_editorial_pipeline.png", left=0.90, top=2.80, max_w=11.52, max_h=1.58)
    add_hairline(s3, 0.96, 4.46, 11.40)

    # Bottom Left: Crisp editorial takeaways (no heavy boxes!)
    add_text(s3, 0.96, 4.62, 5.10, 0.26, "WHAT MAKES KHATAGUARD DIFFERENT", font=FONT_CLEAN, size=9.5, bold=True, color=MINT)
    add_editorial_points(
        s3,
        left=0.96,
        top=4.96,
        width=5.20,
        height=1.55,
        size=11.0,
        space_after=9,
        items=[
            ("Zero-Hallucination Math:", "Deterministic CBIC Mod-36 GSTIN & HSN rules."),
            ("Continual Store Memory:", "Adaption AI learns agreed SKU rates & schemes."),
            ("1-Click Recovery:", "Polite Hinglish WhatsApp Debit Note + GSTR-2B CSV."),
        ],
    )

    # Bottom Right: Clean minimal comparison table
    tbl_shape = s3.shapes.add_table(4, 3, Inches(6.42), Inches(4.62), Inches(5.96), Inches(1.88))
    table = tbl_shape.table
    table.columns[0].width = Inches(2.24)
    table.columns[1].width = Inches(1.74)
    table.columns[2].width = Inches(1.98)

    matrix = [
        ("CAPABILITY", "TALLY / VYAPAR", "KHATAGUARD AI"),
        ("GSTIN & HSN Audit", "Manual / Post-facto", "CBIC Mod-36 (<1s)"),
        ("Rate & Scheme Drift", "Static ERP Entry", "Adaption Memory"),
        ("Vendor Recovery", "Manual Follow-up", "1-Click WhatsApp"),
    ]
    for r_i, row_v in enumerate(matrix):
        for c_i, val in enumerate(row_v):
            cell = table.cell(r_i, c_i)
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            cell.margin_left = Inches(0.10)
            cell.margin_right = Inches(0.08)
            cell.fill.solid()
            cell.fill.fore_color.rgb = CARD_HI if r_i == 0 else (SUB_BG if r_i % 2 == 1 else SURFACE)
            p = cell.text_frame.paragraphs[0]
            run = p.add_run()
            run.text = val
            run.font.name = FONT_CLEAN
            run.font.size = Pt(9.0 if r_i == 0 else 10.5)
            run.font.bold = (r_i == 0 or c_i == 2)
            run.font.color.rgb = MINT if (r_i == 0 or c_i == 2) else (MUTED if c_i == 1 else WHITE)

    # =========================================================================
    # SLIDE 4: 03 Live demo
    # =========================================================================
    s4 = prs.slides[3]
    remove_shape(s4.shapes[14])

    add_pic_fit(s4, "assets/deck_v2/s4_product_frame.png", left=0.84, top=2.76, max_w=7.02, max_h=3.42)

    add_hairline(s4, 0.90, 6.22, 6.90)
    add_text(
        s4,
        0.88,
        6.27,
        6.94,
        0.30,
        "1. Click Instant Demo   →   2. Live 849ms SSE Trace   →   3. Flag ₹4,460   →   4. WhatsApp + CSV",
        font=FONT_CLEAN,
        size=9.8,
        bold=True,
        color=MINT,
        align=PP_ALIGN.CENTER,
        valign=MSO_ANCHOR.MIDDLE,
    )

    live_url = "https://khataguard.onrender.com/"
    repo_url = "https://github.com/imVedantXD/khataguard"
    video_url = "https://drive.google.com/file/d/17bjbzUkfwPwP0bNJjv1T6rjj-GNiADoh/view?usp=sharing"

    tb_live = add_text(s4, 8.65, 3.80, 3.65, 0.28, "https://khataguard.onrender.com/", font=FONT_CODE, size=9.2, bold=True, color=MINT)
    tb_live.text_frame.paragraphs[0].runs[0].hyperlink.address = live_url

    tb_repo = add_text(s4, 8.65, 4.80, 3.65, 0.28, "https://github.com/imVedantXD/khataguard", font=FONT_CODE, size=8.8, bold=True, color=MINT)
    tb_repo.text_frame.paragraphs[0].runs[0].hyperlink.address = repo_url

    tb_vid = add_text(s4, 8.65, 5.80, 3.65, 0.28, "Google Drive Demo Video (Click to Watch)", font=FONT_CODE, size=9.2, bold=True, color=MINT)
    tb_vid.text_frame.paragraphs[0].runs[0].hyperlink.address = video_url

    # =========================================================================
    # SLIDE 5: 04 Tech stack & partner tools
    # =========================================================================
    s5 = prs.slides[4]
    remove_shape(s5.shapes[14])

    add_pic_fit(s5, "assets/deck_v2/s5_clean_arch.png", left=0.90, top=2.76, max_w=11.52, max_h=2.34)
    add_hairline(s5, 0.96, 5.18, 11.40)

    # Clean 2-column Partner Proof (understated editorial typography, no bulky boxes)
    add_text(s5, 0.96, 5.30, 5.40, 0.24, "SPONSOR TRACK  ·  BEST USE OF ADAPTION AI", font=FONT_CLEAN, size=9.2, bold=True, color=MINT)
    add_editorial_points(
        s5,
        left=0.96,
        top=5.60,
        width=5.45,
        height=0.96,
        size=10.2,
        space_after=5,
        items=[
            ("server/adaptionService.js:", "5-stage SSE pipeline + zero-downtime hybrid fallback."),
            ("POST /api/adaption/feedback:", "Live vendor-rate & scheme learning without redeploy."),
        ],
    )

    add_hairline(s5, 6.62, 5.32, 0.012, height=1.18)

    add_text(s5, 6.86, 5.30, 5.45, 0.24, "SPONSOR TRACK  ·  OXCODE  +  RACK'EM / .XYZ", font=FONT_CLEAN, size=9.2, bold=True, color=AMBER)
    add_editorial_points(
        s5,
        left=6.86,
        top=5.60,
        width=5.45,
        height=0.96,
        size=10.2,
        space_after=5,
        items=[
            ("OxCode Agent Commits:", "Modular incremental git history across DB, GST, AI & UI."),
            ("Rack'Em & .xyz Ready:", "Single-port Node 22 + React bundle for live Demo Day URL."),
        ],
    )

    # =========================================================================
    # SLIDE 6: 05 Feasibility, impact & conclusion
    # =========================================================================
    s6 = prs.slides[5]
    remove_shape(s6.shapes[14])

    add_pic_fit(s6, "assets/deck_v2/s6_roi_trajectory.png", left=0.90, top=2.76, max_w=11.52, max_h=2.56)
    add_hairline(s6, 0.96, 5.46, 11.40, color=MINT)

    add_text(
        s6,
        1.05,
        5.62,
        11.20,
        0.86,
        "“KhataGuard turns every distributor bill from a silent margin leak\ninto instant, verifiable working capital for Bharat’s 13 million kiranas.”",
        font=FONT_CLEAN,
        size=14.0,
        bold=True,
        color=WHITE,
        align=PP_ALIGN.CENTER,
        valign=MSO_ANCHOR.MIDDLE,
    )

    # =========================================================================
    # SLIDE 7: THANK YOU — Infinite Innovators
    # =========================================================================
    s7 = prs.slides[6]
    contact = s7.shapes[12]
    if contact.has_text_frame and contact.text_frame.paragraphs:
        p = contact.text_frame.paragraphs[0]
        if p.runs:
            p.runs[0].text = "Infinite Innovators  (Vedant Pandey & Siddhant Pandey)   ·   https://khataguard.onrender.com/"
            p.runs[0].font.name = FONT_CLEAN
            p.runs[0].hyperlink.address = "https://khataguard.onrender.com/"
            for r in p.runs[1:]:
                r.text = ""
        else:
            p.text = "Infinite Innovators  (Vedant Pandey & Siddhant Pandey)   ·   https://khataguard.onrender.com/"

    # Delete Slide 8 ("DELETE THIS SLIDE BEFORE YOU UPLOAD")
    if len(prs.slides) >= 8:
        delete_slide(prs, 7)

    prs.save(OUTPUT_PATH)
    print(f"Saved clean editorial 7-slide PPT -> {OUTPUT_PATH} ({os.path.getsize(OUTPUT_PATH)} bytes, {len(prs.slides)} slides)")


if __name__ == "__main__":
    build_deck()
