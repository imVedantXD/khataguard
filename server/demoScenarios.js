// Realistic Pre-loaded Indian Kirana & MSME Judge Demo Scenarios
// Designed for 15-second 1-click evaluation with genuine GSTIN Mod-36 errors,
// HSN tax slab violations, interstate tax-head errors, and Adaption Vendor Memory drift.

import { computeGstinCheckDigit } from './gstValidator.js';

function makeValidGstin(prefix14) {
  return `${prefix14}${computeGstinCheckDigit(prefix14)}`;
}

// Compute real valid buyer/supplier GSTINs and one intentionally corrupted GSTIN
const DELHI_BUYER_GSTIN = makeValidGstin('07AAJCG8821K1Z');
const DELHI_SUPPLIER_VALID = makeValidGstin('07AABCS1429B1Z');
// Corrupt the check digit by shifting last char so CBIC Mod-36 catches it deterministically!
const DELHI_SUPPLIER_BAD_CHECKSUM =
  DELHI_SUPPLIER_VALID.slice(0, 14) + (DELHI_SUPPLIER_VALID[14] === '9' ? '4' : '9');

const GUJARAT_SUPPLIER_GSTIN = makeValidGstin('24AAECP7812D1Z');
const MAHARASHTRA_BUYER_GSTIN = makeValidGstin('27ABCKM4190R1Z');

const KARNATAKA_SUPPLIER_GSTIN = makeValidGstin('29AABCL4512N1Z');
const KARNATAKA_BUYER_GSTIN = makeValidGstin('29AAJCG8821K1Z');

export const DEMO_SCENARIOS = [
  {
    id: 'sharma-delhi-kirana',
    badge: 'Flagship Demo · Hinglish + GST ITC',
    title: 'Sharma FMCG Distributors (Delhi Kirana)',
    subtitle: 'Wrong 18% GST on 5% Atta, Fake GSTIN Checksum, +5.9% Rate Creep & Missing Maggi Freebie',
    storeName: 'Gupta Super Mart · Karol Bagh, Delhi',
    hinglishNote:
      'Bhaiya Sharma Distributors ka aaj ka bill check karo — Aashirvaad 10kg 415 pe lagaya hai jabki pichli baar 392 tha, aur atta pe 18% GST laga diya. Maggi 24 case liye the, "Buy 12 Get 1 Free" ke 2 free case bhi invoice mein nahi dikh rahe.',
    rawInvoiceText: `TAX INVOICE — SHARMA FMCG DISTRIBUTORS PVT LTD
Invoice No: SFD/26-27/1842 | Date: 13-12-2026 | Tax Type: CGST_SGST
Supplier GSTIN: ${DELHI_SUPPLIER_BAD_CHECKSUM} | Buyer GSTIN: ${DELHI_BUYER_GSTIN}
------------------------------------------------------------------------
1. Aashirvaad Shudh Chakki Atta 10kg | HSN: 1101 | Qty: 20 | Rate: 415 | MRP: 445 | Taxable: 8300 | GST: 18%
2. Maggi 2-Min Masala Noodles (12-Pack Case) | HSN: 1902 | Qty: 24 | Rate: 148 | MRP: 168 | FreeQty: 0 | Taxable: 3552 | GST: 18%
3. Tata Tea Gold 500g Pouch | HSN: 0902 | Qty: 15 | Rate: 245 | MRP: 285 | Taxable: 3675 | GST: 5%
4. Dettol Original Bathing Soap (4x125g) | HSN: 3401 | Qty: 12 | Rate: 132 | MRP: 160 | Taxable: 1584 | GST: 18%`,
    structuredPayload: {
      invoiceNumber: 'SFD/26-27/1842',
      invoiceDate: '2026-12-13',
      supplierName: 'Sharma FMCG Distributors',
      supplierGstin: DELHI_SUPPLIER_BAD_CHECKSUM,
      buyerName: 'Gupta Super Mart, Karol Bagh',
      buyerGstin: DELHI_BUYER_GSTIN,
      taxType: 'CGST_SGST',
      items: [
        {
          skuName: 'Aashirvaad Shudh Chakki Atta 10kg',
          hsn: '1101',
          qty: 20,
          billedRate: 415,
          mrp: 445,
          freeQtyBilled: 0,
          billedTaxable: 8300,
          billedGstRate: 18,
        },
        {
          skuName: 'Maggi 2-Min Masala Noodles (12-Pack Case)',
          hsn: '1902',
          qty: 24,
          billedRate: 148,
          mrp: 168,
          freeQtyBilled: 0,
          billedTaxable: 3552,
          billedGstRate: 18,
        },
        {
          skuName: 'Tata Tea Gold 500g Pouch',
          hsn: '0902',
          qty: 15,
          billedRate: 245,
          mrp: 285,
          freeQtyBilled: 0,
          billedTaxable: 3675,
          billedGstRate: 5,
        },
        {
          skuName: 'Dettol Original Bathing Soap (4x125g)',
          hsn: '3401',
          qty: 12,
          billedRate: 132,
          mrp: 160,
          freeQtyBilled: 0,
          billedTaxable: 1584,
          billedGstRate: 18,
        },
      ],
    },
  },
  {
    id: 'patel-interstate-agro',
    badge: 'Interstate IGST · Math Padding',
    title: 'Patel Agro & Oils Wholesale (GJ → MH)',
    subtitle: 'CGST+SGST Wrongly Billed Interstate, Line-Total Padding on Oil & MRP Breach on Surf Excel',
    storeName: 'Kulkarni Kirana Bazaar · Pune, Maharashtra',
    hinglishNote:
      'Surat se Patel Agro ka maal aaya Pune mein — unhone IGST ke bajay CGST+SGST kaat diya. Fortune Oil ka total bhi zyada lag raha hai aur Surf Excel MRP se upar bill kar diya.',
    rawInvoiceText: `TAX INVOICE — PATEL AGRO & OILS WHOLESALE (SURAT, GUJARAT)
Invoice No: PAO/26-27/9012 | Date: 13-12-2026 | Tax Type: CGST_SGST
Supplier GSTIN: ${GUJARAT_SUPPLIER_GSTIN} | Buyer GSTIN: ${MAHARASHTRA_BUYER_GSTIN}
------------------------------------------------------------------------
1. Fortune Refined Soyabean Oil 15L Tin | HSN: 1507 | Qty: 10 | Rate: 1940 | MRP: 2150 | Taxable: 20450 | GST: 5%
2. Surf Excel Matic Front Load 2kg | HSN: 3402 | Qty: 10 | Rate: 465 | MRP: 455 | FreeQty: 0 | Taxable: 4650 | GST: 18%
3. Daawat Rozana Basmati Rice 5kg | HSN: 1006 | Qty: 15 | Rate: 410 | MRP: 475 | Taxable: 6150 | GST: 5%`,
    structuredPayload: {
      invoiceNumber: 'PAO/26-27/9012',
      invoiceDate: '2026-12-13',
      supplierName: 'Patel Agro & Oils Wholesale',
      supplierGstin: GUJARAT_SUPPLIER_GSTIN,
      buyerName: 'Kulkarni Kirana Bazaar, Pune',
      buyerGstin: MAHARASHTRA_BUYER_GSTIN,
      taxType: 'CGST_SGST',
      items: [
        {
          skuName: 'Fortune Refined Soyabean Oil 15L Tin',
          hsn: '1507',
          qty: 10,
          billedRate: 1940,
          mrp: 2150,
          freeQtyBilled: 0,
          billedTaxable: 20450, // Deliberate ₹1,050 line padding (10 * 1940 = 19400)
          billedGstRate: 5,
        },
        {
          skuName: 'Surf Excel Matic Front Load 2kg',
          hsn: '3402',
          qty: 10,
          billedRate: 465, // Breaches MRP 455 AND exceeds contract rate 395
          mrp: 455,
          freeQtyBilled: 0,
          billedTaxable: 4650,
          billedGstRate: 18,
        },
        {
          skuName: 'Daawat Rozana Basmati Rice 5kg',
          hsn: '1006',
          qty: 15,
          billedRate: 410,
          mrp: 475,
          freeQtyBilled: 0,
          billedTaxable: 6150,
          billedGstRate: 5,
        },
      ],
    },
  },
  {
    id: 'lakshmi-bengaluru-duplicate',
    badge: 'Duplicate Bill · Pharma HSN',
    title: 'Lakshmi Medicos & Kirana (Bengaluru)',
    subtitle: 'Duplicate Invoice Re-Submission Caught in SQLite Ledger + 18% GST on 12% ORS + Scheme Miss',
    storeName: 'Sri Sai Provisions & Wellness · Indiranagar, Bengaluru',
    hinglishNote:
      'Lakshmi Medicos ne phir se bill bheja hai — check karo kya LMK/26-27/4419 pehle hi clear ho chuka tha? Electral ORS pe 18% GST laga diya hai.',
    rawInvoiceText: `TAX INVOICE — LAKSHMI MEDICOS & KIRANA SUPPLY
Invoice No: LMK/26-27/4419 | Date: 13-12-2026 | Tax Type: CGST_SGST
Supplier GSTIN: ${KARNATAKA_SUPPLIER_GSTIN} | Buyer GSTIN: ${KARNATAKA_BUYER_GSTIN}
------------------------------------------------------------------------
1. Electral ORS Powder (Box of 20 Sachets) | HSN: 3004 | Qty: 12 | Rate: 365 | MRP: 440 | Taxable: 4380 | GST: 18%
2. Glucon-D Tangy Orange 500g Jar | HSN: 1702 | Qty: 15 | Rate: 152 | MRP: 185 | FreeQty: 0 | Taxable: 2280 | GST: 18%
3. Good Knight Gold Flash Refill (Pack of 4) | HSN: 3808 | Qty: 10 | Rate: 268 | MRP: 310 | Taxable: 2680 | GST: 18%`,
    structuredPayload: {
      invoiceNumber: 'LMK/26-27/4419',
      invoiceDate: '2026-12-13',
      supplierName: 'Lakshmi Medicos & Kirana Supply',
      supplierGstin: KARNATAKA_SUPPLIER_GSTIN,
      buyerName: 'Sri Sai Provisions & Wellness, Bengaluru',
      buyerGstin: KARNATAKA_BUYER_GSTIN,
      taxType: 'CGST_SGST',
      items: [
        {
          skuName: 'Electral ORS Powder (Box of 20 Sachets)',
          hsn: '3004',
          qty: 12,
          billedRate: 365,
          mrp: 440,
          freeQtyBilled: 0,
          billedTaxable: 4380,
          billedGstRate: 18, // Official HSN 3004 is 12%
        },
        {
          skuName: 'Glucon-D Tangy Orange 500g Jar',
          hsn: '1702',
          qty: 15,
          billedRate: 152,
          mrp: 185,
          freeQtyBilled: 0, // Missing Buy 15 Get 2 Free scheme
          billedTaxable: 2280,
          billedGstRate: 18,
        },
        {
          skuName: 'Good Knight Gold Flash Refill (Pack of 4)',
          hsn: '3808',
          qty: 10,
          billedRate: 268,
          mrp: 310,
          freeQtyBilled: 0,
          billedTaxable: 2680,
          billedGstRate: 18,
        },
      ],
    },
  },
];
