// Generic editorial labels are not useful as article headings. Keep the source data unchanged.
export function isEditorialLabel(value) {
  const label = String(value || '').trim().replace(/\s+/g, ' ').toLowerCase();
  return /^(?:vartha[\s·:-]+)?editorial(?: team| desk| staff)?$/.test(label) || /^(?:vartha[\s·:-]+)?(?:ஆசிரியர் குழு|ஆசிரியர்|தலையங்கம்|பதிப்பாசிரியர் குழு)$/.test(label);
}
export function articleIndustry(item) {
  const value = item?.business?.industry || 'Business';
  return isEditorialLabel(value) ? '' : value;
}
