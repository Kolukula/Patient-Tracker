// utils/phone.js
export const normalizePhone = (phone) => {
  if (!phone) return null;
  // remove all non-digit characters, but keep leading '+' as indicator for international
  // we'll store just digits for normalized version, prefixed optionally with country code digits.
  // strategy: strip everything except digits, but keep leading + removed and its digits included
  const digits = phone.replace(/[^\d]/g, '');
  return digits; // e.g. +91-987 654 -> "91987654"
};

// Accept comma separated phones string OR array
export const normalizePhonesFromInput = (phonesInput) => {
  if (!phonesInput) return [];
  const arr = Array.isArray(phonesInput)
    ? phonesInput
    : String(phonesInput).split(',').map((s) => s.trim()).filter(Boolean);
  const normalized = arr.map((p) => normalizePhone(p)).filter(Boolean);
  // dedupe
  const dedup = Array.from(new Set(normalized));
  return dedup;
};

