// Helpers for US-only phone formatting, normalization and validation
export function digitsOnly(s: string) {
  return s.replace(/[^0-9]/g, '');
}

export function normalizeUSPhone(value: string | undefined | null): string | undefined {
  if (!value) return undefined;
  let d = digitsOnly(value);
  // remove leading country code if present
  if (d.length === 11 && d.startsWith('1')) {
    d = d.slice(1);
  }
  if (d.length !== 10) return undefined;
  return `+1${d}`;
}

export function formatUSPhone(value: string | undefined | null): string {
  if (!value) return '';
  // accept either normalized +1XXXXXXXXXX or raw digits
  let d = digitsOnly(value);
  if (d.length === 11 && d.startsWith('1')) d = d.slice(1);
  if (d.length === 0) return '';
  const area = d.slice(0, 3);
  const mid = d.slice(3, 6);
  const last = d.slice(6, 10);
  let out = '+1 ';
  if (area) out += `(${area}`;
  if (area.length === 3) out += ')';
  if (mid) out += ` ${mid}`;
  if (last) out += `-${last}`;
  return out.trim();
}

export function validateUSPhone(value: string | undefined | null): { valid: boolean; reason?: string } {
  if (!value) return { valid: false, reason: 'empty' };
  const d = digitsOnly(value);
  // allow leading 1
  if (d.length === 11 && !d.startsWith('1')) return { valid: false, reason: 'non-us' };
  const core = d.length === 11 ? d.slice(1) : d;
  if (core.length !== 10) return { valid: false, reason: 'incomplete' };
  // reject obviously invalid like all zeros
  if (/^0{10}$/.test(core)) return { valid: false, reason: 'invalid' };
  return { valid: true };
}

export default { digitsOnly, normalizeUSPhone, formatUSPhone, validateUSPhone };
