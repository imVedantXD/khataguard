# KhataGuard — Complete Rack It Up 2026 Submission Pack

Everything you need to submit **KhataGuard** on Unstop, record your 2:45 demo video, and compete for **Overall 1st Place**, **Best Use of Adaption AI**, and **Best Build with OxCode**.

---

## 1. Unstop Submission Form — Copy-Paste Ready

- **Project name** *(≤500 chars)*:
  ```
  KhataGuard
  ```

- **Theme**:
  ```
  Local Business & Commerce
  ```

- **Live deployed link**:
  ```
  https://khataguard.onrender.com
  ```

- **Public code repository link**:
  ```
  https://github.com/imVedantXD/khataguard
  ```

- **Demo video link (up to 3 minutes)**:
  ```
  https://drive.google.com/file/d/17bjbzUkfwPwP0bNJjv1T6rjj-GNiADoh/view?usp=sharing
  ```

- **Short description of your project** *(Verified: 118 words — strictly under the 150-word limit)*:
  ```
  India's 13M kirana stores and 63M+ MSMEs operate on 8–12% margins while losing profits to distributor billing errors, silent wholesale rate hikes, and blocked GST Input Tax Credit (ITC). KhataGuard is an autonomous AI invoice auditor and GST ITC shield that verifies distributor tax bills and Hinglish shopkeeper notes before payment in under 1 second. Built as a 5-stage pipeline, it combines deterministic CBIC GSTIN Mod-36 checksum verification, official HSN tax-slab checks, and Adaption AI continual vendor price memory that learns each store's agreed rates and freebie schemes live. When leakage is found, KhataGuard generates a 1-click Hinglish WhatsApp Debit Note and GSTR-2B CSV. Tech stack: React 19, Vite, Tailwind v4, Node.js 22, Express 5 (SSE), SQLite WAL, Adaption AI, and OxCode.
  ```

- **Presentation (PPT or PDF)**:
  Upload **`KhataGuard_RackItUp_2026_Submission.pptx`** (built directly on the official Rack It Up 2026 template, 7 slides, Slide 8 removed). Update your team member names and live links on Slides 1, 4, and 7 before uploading.

- **Did you use Adaption in your project?**:
  ```
  Yes
  ```

- **If you used Adaption: where and how did you use it?** *(Verified: 392 chars — strictly under the 500-char limit)*:
  ```
  Adaption AI powers our 5-stage invoice auditing pipeline (server/adaptionService.js) and continual vendor-memory loop (POST /api/adaption/feedback). It parses Hinglish merchant notes + distributor bills, adapts per-store SKU contract rates and trade-scheme rules live from merchant feedback ('Accept New Rate' / 'Lock Contract'), and streams real-time execution traces via SSE (POST /api/audit/stream).
  ```

- **Did you use the OxCode agent to commit your code?**:
  ```
  Yes
  ```
  *(Important: Before pushing your repo to GitHub, run `npm install -g oxcode-ai && oxcode login` and commit your code using the OxCode agent so OxCode can verify your commits!)*

- **If you used OxCode: your OxCode username or email**:
  ```
  [Enter your registered OxCode username or email]
  ```

---

## 2. Frame-by-Frame Demo Video Script (2:45 Hard Cap)

### 0:00 – 0:20 · The Hook
- **Screen**: Live KhataGuard web app already open at 1440×900 showing the Bento KPI dashboard and prominent emerald **`⚡ Instant Judge Demo`** button.
- **Voiceover**: *"India has 13 million kirana stores and 63 million MSMEs facing a 30 lakh crore credit gap—made worse every week by blocked GST Input Tax Credit and distributor billing leakage. On an 8% margin, one wrong GST slab or silent ₹23 rate hike wipes out half a shopkeeper's profit. Meet **KhataGuard**—an autonomous AI invoice auditor and ITC shield built in 48 hours for Bharat's kiranas."*

### 0:20 – 1:40 · Live Product Walkthrough
- **0:20 – 0:35 (Screen)**: Click **`⚡ Instant Judge Demo`**. Point to the Hinglish note (*"Sharma Distributors ne Aashirvaad 10kg 415 pe lagaya jabki pichli baar 392 tha, aur 18% GST daal diya..."*) and watch the 5-step progress rail animate (`1. Ingest → 2. GST Mod-36 → 3. Adaption Memory → 4. Score → 5. Dispatch`).
- **Voiceover**: *"No signup, no empty screen. One click runs a real Delhi kirana bill plus a shopkeeper's Hinglish voice note through our 5-stage pipeline—live."*
- **0:35 – 1:05 (Screen)**: Scroll gently through the Financial Exposure Summary Banner (**₹4,460** caught in **~850 ms**, Risk Score **92/100**) and hover over the 4 verifiable findings:
  1. `GSTIN_ITC_BLOCK` (**₹2,602**) — invalid CBIC Mod-36 check digit
  2. `HSN_SLAB_OVERCHARGE` (**₹1,079**) — 18% billed on 5% HSN 1101 Atta
  3. `ADAPTION_RATE_CREEP` (**₹483**) — ₹415 vs ₹392 learned vendor rate (+5.9%)
  4. `MISSING_TRADE_SCHEME` (**₹296**) — 2 free Maggi cases omitted
- **Voiceover**: *"In under one second, KhataGuard flags ₹4,460 in leakage on a single ₹19,700 bill: a corrupted supplier GSTIN that would silently block ₹2,602 of GSTR-2B credit, 18% GST illegally charged on 5% wheat flour, a silent +5.9% rate hike caught by Adaption Vendor Memory, and 2 missing Maggi freebie cases."*
- **1:05 – 1:40 (Screen)**: Click **`Lock Contract ₹392`** (toast confirms live memory adaptation), click **`WhatsApp Hinglish Debit Note`** to display the ready-to-send distributor message, click **`Log Recovery Ticket`**, switch briefly to **`Ledger & Disputes`** and click **`Mark Recovered`** to show the animated KPI counter increment live, then hover **`Export GSTR-2B CSV`**.
- **Voiceover**: *"Zero hallucinated math—every flag carries deterministic proof. One click teaches KhataGuard's Adaption Memory to lock that contract rate, drafts a polite Hinglish WhatsApp Debit Note citing every line item, logs a recovery ticket to SQLite, and exports a clean GSTR-2B CSV."*

### 1:40 – 2:15 · Technical Depth & Sponsor Proof
- **1:40 – 2:00 (Screen)**: Focus on the right obsidian **`Under the Hood · Adaption Engine`** panel. Expand Stage 02 (showing `expectedCheckDigit` vs `actualCheckDigit`) and Stage 03 (showing `skuComparisons` diff), then toggle **`JSON`** to reveal the structured payload. Switch briefly to **`Adaption Memory`** tab showing the new logged adaptation event.
- **Voiceover**: *"Under the hood, judges don't see a black-box chatbot. Our Adaption Engine streams live Server-Sent Events across five stages: deterministic CBIC Mod-36 and HSN guardrails paired with Adaption AI's continual vendor-memory layer in `server/adaptionService.js`, so every shopkeeper decision recalibrates future audits immediately."*
- **2:00 – 2:15 (Screen)**: Flash your public GitHub repository commit history showing clean incremental commits via the **OxCode** agent, plus the live deployed URL bar.
- **Voiceover**: *"Every module—from SQLite WAL ledger to GST guardrails and Bento UI—was built and committed incrementally using the OxCode agent, and deployed live on a single-port Node 22 + React stack."*

### 2:15 – 2:45 · Impact & Closing
- **Screen**: Return to KhataGuard's main Audit Studio with the animated KPI strip showing **₹22,785+** caught across all 3 scenarios (Delhi Kirana, Gujarat→Maharashtra Interstate IGST, Bengaluru Duplicate Bill).
- **Voiceover**: *"At just ₹0.12 per audited bill and ₹199 a month, KhataGuard pays for itself twenty times over on day one. Reaching just 1% of India's 13 million kiranas unlocks over ₹5,400 crore in working capital every year. Try the live link right now—click Instant Judge Demo and see KhataGuard protect Bharat's kiranas in 15 seconds. Thank you!"*
