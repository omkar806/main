// Generic API error formatting helper used across forms
export function formatApiError(err: any, fallback: string): string {
  const data = err?.response?.data;
  const detail = data?.detail ?? data?.message ?? data?.error;
  if (!detail) return fallback;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail.map((d) => {
      if (!d) return '';
      if (typeof d === 'string') return d;
      // Pydantic style {loc, msg, type}
      if (d.msg) {
        const loc = Array.isArray(d.loc) ? d.loc.join('.') : d.loc;
        return loc ? `${loc}: ${d.msg}` : d.msg;
      }
      return JSON.stringify(d);
    }).filter(Boolean).join('; ');
  }
  if (typeof detail === 'object') {
    if (detail.msg) return detail.msg;
    try { return JSON.stringify(detail); } catch { return fallback; }
  }
  return fallback;
}
