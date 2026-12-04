/**
 * Exact integer-paise financial math utilities (1 INR = 100 paise).
 * All monetary amounts in ORLENA are stored and computed as safe integers
 * to eliminate IEEE-754 floating-point precision drift.
 */

export const PAISE_PER_RUPEE = 100;

const RUPEE_INPUT_REGEX = /^([+-])?(?:(\d+)(?:\.(\d{1,2}))?|\.(\d{1,2}))$/;

const inrFormatterWithPaise = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrFormatterWhole = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const inrCompactFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  notation: "compact",
  maximumFractionDigits: 2,
});

/**
 * Ensures a monetary value is a finite safe integer in paise.
 */
export function assertSafePaise(value: number, label = "amountPaise"): number {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(
      `${label} must be a safe integer in paise; received ${String(value)}`
    );
  }
  return value === 0 ? 0 : value;
}

/**
 * Safely parses a Rupee string or number into integer paise without floating-point arithmetic.
 * Accepts inputs like "1250.50", "₹1,00,000", "250.5", ".75", "-400".
 * Rejects inputs with more than 2 decimal places or non-numeric characters.
 */
export function parseRupeesToPaise(input: string | number): number {
  const raw = typeof input === "number" ? String(input) : input;
  const cleaned = raw.trim().replace(/₹/g, "").replace(/[\s,]/g, "");

  if (cleaned.length === 0) {
    throw new Error("Amount cannot be empty");
  }

  const match = RUPEE_INPUT_REGEX.exec(cleaned);
  if (!match) {
    throw new Error(
      `Invalid rupee amount "${raw}". Use up to 2 decimal places.`
    );
  }

  const sign = match[1] === "-" ? -1 : 1;
  const wholePart = match[2] ?? "0";
  const fracPart = (match[3] ?? match[4] ?? "").padEnd(2, "0");

  const wholeNumber = Number(wholePart);
  const fracNumber = Number(fracPart);

  const magnitude = wholeNumber * PAISE_PER_RUPEE + fracNumber;
  const result = magnitude === 0 ? 0 : sign * magnitude;

  return assertSafePaise(result, "parsedPaise");
}

/**
 * Converts integer paise to an exact decimal rupee string (e.g. 125005 -> "1250.05")
 * for form inputs without using floating-point division.
 */
export function paiseToRupeeString(paise: number): string {
  const safe = assertSafePaise(paise);
  const sign = safe < 0 ? "-" : "";
  const abs = Math.abs(safe);
  const rupees = Math.trunc(abs / PAISE_PER_RUPEE);
  const remainderPaise = abs % PAISE_PER_RUPEE;
  return `${sign}${rupees}.${String(remainderPaise).padStart(2, "0")}`;
}

export interface FormatInrOptions {
  /** Whether to show .00 paise decimals (defaults to true) */
  showPaise?: boolean;
  /** Prefix positive amounts with + */
  signed?: boolean;
  /** Use compact Indian notation when supported */
  compact?: boolean;
}

/**
 * Formats integer paise into Indian Rupee currency string using en-IN grouping (lakhs/crores).
 */
export function formatPaiseToINR(
  paise: number,
  options: FormatInrOptions = {}
): string {
  const safe = assertSafePaise(paise);
  const { showPaise = true, signed = false, compact = false } = options;

  const rupees = safe / PAISE_PER_RUPEE;
  let formatted: string;

  if (compact) {
    formatted = inrCompactFormatter.format(rupees);
  } else if (showPaise) {
    formatted = inrFormatterWithPaise.format(rupees);
  } else {
    formatted = inrFormatterWhole.format(Math.round(rupees));
  }

  if (signed && safe > 0) {
    return `+${formatted}`;
  }

  return formatted;
}

export function addPaise(...values: number[]): number {
  let total = 0;
  for (const val of values) {
    total += assertSafePaise(val);
    assertSafePaise(total, "sum");
  }
  return total === 0 ? 0 : total;
}

export function subtractPaise(minuendPaise: number, subtrahendPaise: number): number {
  const a = assertSafePaise(minuendPaise, "minuendPaise");
  const b = assertSafePaise(subtrahendPaise, "subtrahendPaise");
  return assertSafePaise(a - b, "difference");
}

export function sumPaise(values: readonly number[]): number {
  return addPaise(...values);
}

/**
 * Computes an integer-paise share using basis points (10,000 bps = 100%).
 * Rounds to the nearest paise (half-up for positive amounts).
 */
export function allocateByBasisPoints(
  totalPaise: number,
  basisPoints: number
): number {
  const safeTotal = assertSafePaise(totalPaise, "totalPaise");
  if (!Number.isSafeInteger(basisPoints) || basisPoints < 0) {
    throw new RangeError("basisPoints must be a non-negative safe integer");
  }
  const product = safeTotal * basisPoints;
  if (!Number.isSafeInteger(product)) {
    throw new RangeError("Allocation calculation exceeded safe integer range");
  }
  const result = Math.round(product / 10_000);
  return result === 0 ? 0 : result;
}
