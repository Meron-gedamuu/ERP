export interface ConversionRule {
  sourceUom: string;
  targetUom: string;
  conversionFactor: number;
}

export interface UomBalanceItem {
  uomCode: string;
  uomDesc?: string;
  qty?: any;
}

/**
 * Normalizes conversion definition array from various representations:
 * e.g. { fromUom, toUom, toQty }, { fromUOM, toUOM, conversionFactor }, { sourceUom, targetUom, conversionFactor }
 */
export function normalizeConversions(conversionDefinition: any): ConversionRule[] {
  if (!Array.isArray(conversionDefinition)) return [];
  return conversionDefinition
    .map((c: any) => ({
      sourceUom: c?.sourceUom || c?.fromUom || c?.fromUOM,
      targetUom: c?.targetUom || c?.toUom || c?.toUOM,
      conversionFactor: Number(c?.conversionFactor || c?.toQty || 0),
    }))
    .filter(
      (c) =>
        Boolean(c.sourceUom) &&
        Boolean(c.targetUom) &&
        !Number.isNaN(c.conversionFactor) &&
        c.conversionFactor > 0
    );
}

/**
 * Builds a memoized resolver that resolves any UOM code to its terminal base UOM and conversion factor.
 * e.g., if 1 Case = 12 PCS, resolveUom('Case') returns { baseUom: 'PCS', factor: 12 },
 * and resolveUom('PCS') returns { baseUom: 'PCS', factor: 1 }.
 */
export function buildUomResolver(conversions: ConversionRule[]) {
  const memo: Record<string, { baseUom: string; factor: number }> = {};

  const resolve = (uomCode: string, visited = new Set<string>()): { baseUom: string; factor: number } => {
    if (!uomCode) return { baseUom: '', factor: 1 };
    if (memo[uomCode]) return memo[uomCode];
    if (visited.has(uomCode)) {
      return { baseUom: uomCode, factor: 1 };
    }
    visited.add(uomCode);

    const rule = conversions.find((c) => c.sourceUom === uomCode);
    if (rule) {
      const next = resolve(rule.targetUom, visited);
      const result = {
        baseUom: next.baseUom,
        factor: Number(rule.conversionFactor) * next.factor,
      };
      memo[uomCode] = result;
      return result;
    }

    const result = { baseUom: uomCode, factor: 1 };
    memo[uomCode] = result;
    return result;
  };

  return resolve;
}

export interface CalculateMultiUomDifferenceArgs {
  balance: UomBalanceItem[];
  counts: Record<string, string | number> | { uomCode?: string; uom?: string; qty?: any; quantity?: any }[];
  conversionDefinition?: any;
  salesMode?: boolean;
}

export interface MultiUomDifferenceResult {
  diffMap: Record<string, number>;
  isAllMatched: boolean;
  totalDiffByBase: Record<string, number>;
}

/**
 * Calculates multi-UOM difference taking conversion factors into account.
 * When conversion factors are present (e.g. 1 Case = 12 PCS):
 * - Balances and counts are converted to terminal base units to get true net difference.
 * - Net difference is decomposed from largest UOM factor to smallest UOM factor.
 * - When in salesMode, difference represents Sales = System Balance - Count.
 * - When not in salesMode, difference represents Count - System Balance (positive = surplus, negative = shortage).
 */
export function calculateMultiUomDifference(args: CalculateMultiUomDifferenceArgs): MultiUomDifferenceResult {
  const { balance = [], counts, conversionDefinition, salesMode } = args;

  // Extract counts as map of uomCode -> number
  const countMap: Record<string, number> = {};
  if (Array.isArray(counts)) {
    counts.forEach((c: any) => {
      const code = c?.uomCode || c?.uom;
      if (code) {
        const raw = c?.qty !== undefined && c?.qty !== null ? c.qty : c?.quantity;
        countMap[code] = parseFloat(raw || '0') || 0;
      }
    });
  } else if (counts && typeof counts === 'object') {
    Object.keys(counts).forEach((code) => {
      const val = counts[code];
      countMap[code] = parseFloat(String(val || '0')) || 0;
    });
  }

  const validConversions = normalizeConversions(conversionDefinition);
  const diffMap: Record<string, number> = {};
  const totalDiffByBase: Record<string, number> = {};

  if (validConversions.length === 0) {
    // Fallback: no conversions, calculate per UOM independently
    let allMatched = true;
    balance.forEach((b) => {
      const balQty = parseFloat(b.qty || '0') || 0;
      const countQty = countMap[b.uomCode] ?? 0;
      let diff = 0;
      if (salesMode) {
        diff = Math.abs(balQty - countQty);
      } else {
        diff = countQty - balQty;
      }
      diff = Number(diff.toFixed(4));
      diffMap[b.uomCode] = diff;
      totalDiffByBase[b.uomCode] = diff;
      if (Math.abs(diff) > 1e-6) {
        allMatched = false;
      }
    });

    return {
      diffMap,
      isAllMatched: allMatched,
      totalDiffByBase,
    };
  }

  const resolveUom = buildUomResolver(validConversions);

  // Identify all base UOMs
  const baseUoms = new Set<string>();
  balance.forEach((b) => {
    baseUoms.add(resolveUom(b.uomCode).baseUom);
  });
  Object.keys(countMap).forEach((code) => {
    baseUoms.add(resolveUom(code).baseUom);
  });

  let allMatched = true;

  baseUoms.forEach((baseUom) => {
    // 1. Calculate system total in base units
    let systemTotalBase = 0;
    balance.forEach((b) => {
      const resolved = resolveUom(b.uomCode);
      if (resolved.baseUom === baseUom) {
        const balQty = parseFloat(b.qty || '0') || 0;
        systemTotalBase += balQty * resolved.factor;
      }
    });

    // 2. Calculate counted total in base units
    let countedTotalBase = 0;
    balance.forEach((b) => {
      const resolved = resolveUom(b.uomCode);
      if (resolved.baseUom === baseUom) {
        const countQty = countMap[b.uomCode] ?? 0;
        countedTotalBase += countQty * resolved.factor;
      }
    });

    // 3. Net difference in base units
    let netDiffBase = 0;
    if (salesMode) {
      // In salesMode, Sales = Balance - Count
      netDiffBase = systemTotalBase - countedTotalBase;
    } else {
      // In normal mode, Net Diff = Count - Balance
      netDiffBase = countedTotalBase - systemTotalBase;
    }

    if (Math.abs(netDiffBase) < 1e-6) {
      netDiffBase = 0;
    } else {
      allMatched = false;
    }

    totalDiffByBase[baseUom] = Number(netDiffBase.toFixed(4));

    // 4. Decompose net difference into balance UOMs belonging to this base UOM
    const uomsForBase = balance
      .filter((b) => resolveUom(b.uomCode).baseUom === baseUom)
      .map((b) => ({
        uomCode: b.uomCode,
        factor: resolveUom(b.uomCode).factor,
      }));

    // Sort by conversion factor descending: e.g. Case (12), PCS (1)
    uomsForBase.sort((a, b) => b.factor - a.factor);

    let rem = Math.abs(netDiffBase);
    const sign = netDiffBase < 0 ? -1 : 1;

    for (let i = 0; i < uomsForBase.length; i++) {
      const uom = uomsForBase[i];
      const isLast = i === uomsForBase.length - 1;

      if (!isLast && uom.factor > 1) {
        const countInThisUom = Math.floor((rem + 1e-9) / uom.factor);
        diffMap[uom.uomCode] = salesMode ? countInThisUom : countInThisUom * sign;
        rem = Math.max(0, rem - countInThisUom * uom.factor);
      } else {
        const finalQty = Number(rem.toFixed(4));
        diffMap[uom.uomCode] = salesMode ? finalQty : finalQty * sign;
        rem = 0;
      }
    }
  });

  return {
    diffMap,
    isAllMatched: allMatched,
    totalDiffByBase,
  };
}
