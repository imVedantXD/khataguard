// Authentic Indian GST Statutory Compliance & Deterministic Guardrail Engine
// Implements official CBIC GSTIN Mod-36 check-digit verification, State Code registry,
// HSN-to-GST slab lookup, Interstate/Intrastate tax validation, and arithmetic guardrails.

export const INDIAN_STATE_CODES = {
  '01': 'Jammu & Kashmir',
  '02': 'Himachal Pradesh',
  '03': 'Punjab',
  '04': 'Chandigarh',
  '05': 'Uttarakhand',
  '06': 'Haryana',
  '07': 'Delhi',
  '08': 'Rajasthan',
  '09': 'Uttar Pradesh',
  '10': 'Bihar',
  '11': 'Sikkim',
  '12': 'Arunachal Pradesh',
  '13': 'Nagaland',
  '14': 'Manipur',
  '15': 'Mizoram',
  '16': 'Tripura',
  '17': 'Meghalaya',
  '18': 'Assam',
  '19': 'West Bengal',
  '20': 'Jharkhand',
  '21': 'Odisha',
  '22': 'Chhattisgarh',
  '23': 'Madhya Pradesh',
  '24': 'Gujarat',
  '26': 'Dadra & Nagar Haveli and Daman & Diu',
  '27': 'Maharashtra',
  '29': 'Karnataka',
  '30': 'Goa',
  '31': 'Lakshadweep',
  '32': 'Kerala',
  '33': 'Tamil Nadu',
  '34': 'Puducherry',
  '35': 'Andaman & Nicobar Islands',
  '36': 'Telangana',
  '37': 'Andhra Pradesh',
  '38': 'Ladakh',
};

const PAN_ENTITY_MAP = {
  P: 'Individual / Proprietorship',
  C: 'Private / Public Company',
  F: 'Partnership Firm / LLP',
  H: 'Hindu Undivided Family (HUF)',
  T: 'Trust',
  A: 'Association of Persons',
};

// Official Indian GST HSN Rate Registry (FMCG, Staples, Kirana, Personal Care, OTC Pharma)
export const HSN_GST_REGISTRY = {
  '1101': { description: 'Wheat or Meslin Flour (Pre-packaged Atta)', gstRate: 5, category: 'Staples' },
  '1006': { description: 'Rice (Pre-packaged & Labelled)', gstRate: 5, category: 'Staples' },
  '0713': { description: 'Dried Leguminous Vegetables / Pulses (Packaged)', gstRate: 5, category: 'Staples' },
  '1507': { description: 'Soyabean Oil & Edible Oils', gstRate: 5, category: 'Edible Oil' },
  '1512': { description: 'Sunflower / Safflower Edible Oil', gstRate: 5, category: 'Edible Oil' },
  '1514': { description: 'Mustard / Rapeseed Oil', gstRate: 5, category: 'Edible Oil' },
  '1701': { description: 'Cane or Beet Sugar (Packaged)', gstRate: 5, category: 'Staples' },
  '0902': { description: 'Tea Leaves & Packaged Tea', gstRate: 5, category: 'Beverages' },
  '0901': { description: 'Coffee (Roasted / Ground)', gstRate: 5, category: 'Beverages' },
  '0405': { description: 'Butter, Ghee & Dairy Spreads', gstRate: 12, category: 'Dairy' },
  '0402': { description: 'Milk Powder / Condensed Milk', gstRate: 5, category: 'Dairy' },
  '1902': { description: 'Instant Noodles, Pasta & Vermicelli', gstRate: 18, category: 'Packaged Foods' },
  '1905': { description: 'Biscuits, Bread, Rusks & Bakery Snacks', gstRate: 18, category: 'Snacks' },
  '2106': { description: 'Food Preparations / Namkeen / Health Drinks', gstRate: 12, category: 'Packaged Foods' },
  '2103': { description: 'Sauces, Ketchup & Mixed Condiments', gstRate: 12, category: 'Condiments' },
  '3401': { description: 'Bathing Soaps & Organic Surface-Active Bars', gstRate: 18, category: 'Personal Care' },
  '3402': { description: 'Detergent Powder, Washing Liquid & Cleaners', gstRate: 18, category: 'Home Care' },
  '3305': { description: 'Shampoos & Hair Care Preparations', gstRate: 18, category: 'Personal Care' },
  '3306': { description: 'Toothpaste & Oral Hygiene Products', gstRate: 18, category: 'Personal Care' },
  '2202': { description: 'Aerated / Sweetened Beverages', gstRate: 28, category: 'Beverages' },
  '2201': { description: 'Packaged Drinking Water', gstRate: 18, category: 'Beverages' },
  '3004': { description: 'Medicaments / OTC Formulations & ORS', gstRate: 12, category: 'OTC Pharma' },
  '3005': { description: 'Bandages, Cotton Wool & First-Aid Dressings', gstRate: 12, category: 'OTC Pharma' },
  '1702': { description: 'Glucose Powder (Glucon-D / Dextrose)', gstRate: 18, category: 'OTC & Nutrition' },
  '3808': { description: 'Mosquito Coils, Liquid Vaporizers & Disinfectants', gstRate: 18, category: 'Home Care' },
  '0401': { description: 'Fresh Milk & Cream (Unflavoured)', gstRate: 0, category: 'Dairy' },
  '2501': { description: 'Common Salt / Iodized Table Salt', gstRate: 0, category: 'Staples' },
};

const MOD36_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Computes the official CBIC Mod-36 GSTIN check digit for the first 14 characters.
 */
export function computeGstinCheckDigit(gstin14) {
  const input = String(gstin14 || '').toUpperCase().trim();
  if (input.length !== 14) return null;
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const codePoint = MOD36_CHARS.indexOf(input[i]);
    if (codePoint === -1) return null;
    const factor = i % 2 === 0 ? 1 : 2;
    const product = codePoint * factor;
    const quotient = Math.floor(product / 36);
    const remainder = product % 36;
    sum += quotient + remainder;
  }
  const checkCodePoint = (36 - (sum % 36)) % 36;
  return MOD36_CHARS[checkCodePoint];
}

/**
 * Validates an Indian 15-character GSTIN using structural regex, state registry,
 * PAN entity check, and official Mod-36 check-digit verification.
 */
export function validateGstin(rawGstin) {
  const gstin = String(rawGstin || '').toUpperCase().replace(/\s+/g, '');
  const formatRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

  if (!gstin) {
    return {
      valid: false,
      gstin: '',
      stateCode: null,
      stateName: null,
      pan: null,
      entityType: null,
      expectedCheckDigit: null,
      actualCheckDigit: null,
      reason: 'Missing supplier GSTIN — Input Tax Credit (ITC) cannot be claimed under GSTR-2B.',
    };
  }

  const stateCode = gstin.slice(0, 2);
  const stateName = INDIAN_STATE_CODES[stateCode] || null;
  const pan = gstin.slice(2, 12);
  const entityType = PAN_ENTITY_MAP[pan[3]] || 'Registered Entity';

  if (gstin.length !== 15 || !formatRegex.test(gstin)) {
    return {
      valid: false,
      gstin,
      stateCode,
      stateName,
      pan,
      entityType,
      expectedCheckDigit: null,
      actualCheckDigit: gstin[14] || null,
      reason: `Malformed GSTIN structure (${gstin.length} chars) — fails CBIC 15-char PAN-linked pattern.`,
    };
  }

  if (!stateName) {
    return {
      valid: false,
      gstin,
      stateCode,
      stateName: null,
      pan,
      entityType,
      expectedCheckDigit: null,
      actualCheckDigit: gstin[14],
      reason: `Unrecognized Indian State Code "${stateCode}" in GSTIN prefix.`,
    };
  }

  const expectedCheckDigit = computeGstinCheckDigit(gstin.slice(0, 14));
  const actualCheckDigit = gstin[14];
  const checksumOk = expectedCheckDigit === actualCheckDigit;

  return {
    valid: checksumOk,
    gstin,
    stateCode,
    stateName,
    pan,
    entityType,
    expectedCheckDigit,
    actualCheckDigit,
    reason: checksumOk
      ? `Valid CBIC GSTIN (${stateName} · ${entityType} · Mod-36 check digit '${actualCheckDigit}' verified)`
      : `Invalid GSTIN Mod-36 checksum: expected '${expectedCheckDigit}', found '${actualCheckDigit}'. Invoice will be rejected in GSTR-2B ITC matching!`,
  };
}

/**
 * Looks up official GST slab by 4-digit HSN prefix.
 */
export function lookupHsn(rawHsn) {
  const cleaned = String(rawHsn || '').replace(/\D/g, '');
  const hsn4 = cleaned.slice(0, 4);
  if (HSN_GST_REGISTRY[hsn4]) {
    return { found: true, hsn: hsn4, ...HSN_GST_REGISTRY[hsn4] };
  }
  return { found: false, hsn: hsn4 || 'UNKNOWN', description: 'Unlisted HSN', gstRate: null, category: 'General' };
}

/**
 * Runs deterministic compliance & math guardrails across an entire parsed invoice.
 */
export function runDeterministicGuardrails(invoice, { isDuplicate = false, duplicateAuditId = null } = {}) {
  const supplierCheck = validateGstin(invoice.supplierGstin);
  const buyerCheck = validateGstin(invoice.buyerGstin);
  const isInterstate =
    supplierCheck.stateCode &&
    buyerCheck.stateCode &&
    supplierCheck.stateCode !== buyerCheck.stateCode;

  const findings = [];
  let overbilledRs = 0;
  let itcAtRiskRs = 0;
  let schemeShortfallRs = 0;

  // Compute total invoice GST first for ITC risk calculations
  const totalBilledGst = invoice.items.reduce((acc, item) => {
    const lineTaxable = Number(item.billedTaxable ?? item.qty * item.billedRate);
    const rate = Number(item.billedGstRate || 0);
    return acc + (lineTaxable * rate) / 100;
  }, 0);

  // 1. Duplicate Invoice Guardrail
  if (isDuplicate) {
    const grandTotal = invoice.items.reduce((acc, it) => {
      const taxable = Number(it.billedTaxable ?? it.qty * it.billedRate);
      return acc + taxable * (1 + Number(it.billedGstRate || 0) / 100);
    }, 0);
    findings.push({
      id: 'dup-invoice',
      category: 'DUPLICATE_INVOICE',
      severity: 'CRITICAL',
      sku: 'INVOICE_HEADER',
      title: `Duplicate Invoice #${invoice.invoiceNumber} Already Audited`,
      explanation: `Invoice ${invoice.invoiceNumber} from ${invoice.supplierName} already exists in your KhataGuard ledger (${duplicateAuditId}). Paying twice causes immediate working-capital leakage.`,
      deterministicProof: `SQLite unique index check matched invoice_number='${invoice.invoiceNumber}' + supplier='${invoice.supplierName}'`,
      amountRs: Math.round(grandTotal),
      impactType: 'OVERBILLED',
      canTeachMemory: false,
    });
    overbilledRs += Math.round(grandTotal);
  }

  // 2. Supplier GSTIN Mod-36 Checksum Guardrail
  if (!supplierCheck.valid) {
    const blockedItc = Math.round(totalBilledGst);
    findings.push({
      id: 'gstin-checksum',
      category: 'GSTIN_ITC_BLOCK',
      severity: 'CRITICAL',
      sku: 'SUPPLIER_GSTIN',
      title: `Invalid Supplier GSTIN — ₹${blockedItc.toLocaleString('en-IN')} ITC Blocked`,
      explanation: supplierCheck.reason,
      deterministicProof: supplierCheck.expectedCheckDigit
        ? `CBIC Mod-36 Checksum: GSTIN[0..13]='${supplierCheck.gstin.slice(0, 14)}' → expected '${supplierCheck.expectedCheckDigit}', billed '${supplierCheck.actualCheckDigit}'`
        : `CBIC Regex / State-Code validation failed for '${supplierCheck.gstin}'`,
      amountRs: blockedItc,
      impactType: 'ITC_RISK',
      canTeachMemory: false,
    });
    itcAtRiskRs += blockedItc;
  }

  // 3. Interstate vs Intrastate Tax Head Guardrail
  const billedTaxType = String(invoice.taxType || 'CGST_SGST').toUpperCase();
  if (supplierCheck.stateCode && buyerCheck.stateCode) {
    if (isInterstate && billedTaxType !== 'IGST') {
      const wrongHeadItc = Math.round(totalBilledGst);
      findings.push({
        id: 'tax-head-mismatch',
        category: 'TAX_HEAD_MISMATCH',
        severity: 'CRITICAL',
        sku: 'TAX_STRUCTURE',
        title: `Wrong Tax Head: CGST+SGST Charged on Interstate Supply`,
        explanation: `Supplier is in ${supplierCheck.stateName} (${supplierCheck.stateCode}) and buyer is in ${buyerCheck.stateName} (${buyerCheck.stateCode}). Section 7 of IGST Act mandates IGST — CGST/SGST credit is inadmissible under GSTR-2B.`,
        deterministicProof: `supplier_state(${supplierCheck.stateCode}) ≠ buyer_state(${buyerCheck.stateCode}) ⇒ required='IGST', billed='${billedTaxType}'`,
        amountRs: wrongHeadItc,
        impactType: 'ITC_RISK',
        canTeachMemory: false,
      });
      itcAtRiskRs += wrongHeadItc;
    } else if (!isInterstate && billedTaxType === 'IGST') {
      const wrongHeadItc = Math.round(totalBilledGst);
      findings.push({
        id: 'tax-head-mismatch',
        category: 'TAX_HEAD_MISMATCH',
        severity: 'HIGH',
        sku: 'TAX_STRUCTURE',
        title: `Wrong Tax Head: IGST Charged on Intrastate Supply`,
        explanation: `Both parties are in ${supplierCheck.stateName} (${supplierCheck.stateCode}). Intrastate bills must split equally into CGST + SGST.`,
        deterministicProof: `supplier_state(${supplierCheck.stateCode}) === buyer_state(${buyerCheck.stateCode}) ⇒ required='CGST_SGST', billed='IGST'`,
        amountRs: wrongHeadItc,
        impactType: 'ITC_RISK',
        canTeachMemory: false,
      });
      itcAtRiskRs += wrongHeadItc;
    }
  }

  // 4. Line-Item HSN, Arithmetic & MRP Guardrails
  const verifiedItems = invoice.items.map((item, idx) => {
    const qty = Number(item.qty || 0);
    const billedRate = Number(item.billedRate || 0);
    const mrp = item.mrp ? Number(item.mrp) : null;
    const expectedTaxable = Number((qty * billedRate).toFixed(2));
    const billedTaxable = item.billedTaxable != null ? Number(item.billedTaxable) : expectedTaxable;
    const billedGstRate = Number(item.billedGstRate || 0);
    const hsnInfo = lookupHsn(item.hsn);
    const itemFlags = [];

    // 4a. Arithmetic mismatch check
    const mathDiff = Number((billedTaxable - expectedTaxable).toFixed(2));
    if (Math.abs(mathDiff) > 1) {
      const taxImpact = mathDiff * (1 + billedGstRate / 100);
      const excessRs = Math.round(Math.max(0, taxImpact));
      if (excessRs > 0) {
        overbilledRs += excessRs;
        itemFlags.push('MATH_PADDING');
        findings.push({
          id: `math-${idx}`,
          category: 'ARITHMETIC_ERROR',
          severity: 'HIGH',
          sku: item.skuName,
          title: `Line-Total Padding on ${item.skuName}`,
          explanation: `${qty} × ₹${billedRate} = ₹${expectedTaxable.toLocaleString('en-IN')}, but distributor billed ₹${billedTaxable.toLocaleString('en-IN')} (+₹${mathDiff} taxable + GST).`,
          deterministicProof: `qty(${qty}) * rate(${billedRate}) = ${expectedTaxable} ≠ billed_taxable(${billedTaxable})`,
          amountRs: excessRs,
          impactType: 'OVERBILLED',
          canTeachMemory: false,
        });
      }
    }

    // 4b. HSN GST Slab Overcharge check
    if (hsnInfo.found && billedGstRate > hsnInfo.gstRate) {
      const excessRate = billedGstRate - hsnInfo.gstRate;
      const excessTaxRs = Math.round((expectedTaxable * excessRate) / 100);
      overbilledRs += excessTaxRs;
      itemFlags.push('HSN_OVERCHARGE');
      findings.push({
        id: `hsn-${idx}`,
        category: 'HSN_SLAB_OVERCHARGE',
        severity: 'CRITICAL',
        sku: item.skuName,
        title: `Wrong GST Slab (${billedGstRate}% vs ${hsnInfo.gstRate}%) on HSN ${hsnInfo.hsn}`,
        explanation: `${item.skuName} (${hsnInfo.description}) falls under the official ${hsnInfo.gstRate}% GST slab, not ${billedGstRate}%. Excess GST of ₹${excessTaxRs.toLocaleString('en-IN')} cannot be recovered cleanly.`,
        deterministicProof: `CBIC HSN ${hsnInfo.hsn} (${hsnInfo.category}) official_slab=${hsnInfo.gstRate}% < billed_slab=${billedGstRate}%`,
        amountRs: excessTaxRs,
        impactType: 'OVERBILLED',
        canTeachMemory: false,
      });
    }

    // 4c. MRP Breach check (Wholesale rate >= MRP kills retailer margin!)
    if (mrp && billedRate >= mrp) {
      const breachPerUnit = billedRate - mrp * 0.88; // standard 12% kirana retail margin baseline
      const breachRs = Math.round(qty * Math.max(billedRate - mrp, breachPerUnit));
      overbilledRs += breachRs;
      itemFlags.push('MRP_BREACH');
      findings.push({
        id: `mrp-${idx}`,
        category: 'MRP_BREACH',
        severity: 'HIGH',
        sku: item.skuName,
        title: `Wholesale Rate Breaches MRP on ${item.skuName}`,
        explanation: `Distributor billed ₹${billedRate}/unit while printed MRP is ₹${mrp}. Selling above MRP violates India Legal Metrology Act — forcing a direct margin loss.`,
        deterministicProof: `billed_rate(₹${billedRate}) ≥ printed_MRP(₹${mrp}) on ${qty} units`,
        amountRs: breachRs,
        impactType: 'OVERBILLED',
        canTeachMemory: false,
      });
    }

    return {
      ...item,
      qty,
      billedRate,
      mrp,
      expectedTaxable,
      billedTaxable,
      billedGstRate,
      officialGstRate: hsnInfo.found ? hsnInfo.gstRate : billedGstRate,
      hsnDescription: hsnInfo.description,
      hsnCategory: hsnInfo.category,
      flags: itemFlags,
    };
  });

  return {
    supplierCheck,
    buyerCheck,
    isInterstate,
    expectedTaxType: isInterstate ? 'IGST' : 'CGST_SGST',
    billedTaxType,
    totalBilledGst: Math.round(totalBilledGst),
    verifiedItems,
    findings,
    summary: {
      overbilledRs: Math.round(overbilledRs),
      itcAtRiskRs: Math.round(itcAtRiskRs),
      schemeShortfallRs: Math.round(schemeShortfallRs),
    },
  };
}
