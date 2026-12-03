// Same unofficial Google GTX provider, through the existing server (no database writes).
let active = 0;
async function translateMalayalam(text, fetcher = globalThis.fetch) {
  if (active >= 8) throw new Error('Translation busy');
  active++;
  try {
    const params = new URLSearchParams({client:'gtx', sl:'auto', tl:'ml', dt:'t', q:text});
    const response = await fetcher('https://translate.googleapis.com/translate_a/single?' + params, {signal: AbortSignal.timeout(12000)});
    if (!response.ok) throw new Error('Translation upstream ' + response.status);
    const data = await response.json();
    const result = (data[0] || []).map(segment => segment?.[0] || '').join('');
    if (!result.trim() || !/[\u0D00-\u0D7F]/.test(result)) throw new Error('Missing Malayalam translation');
    return result;
  } finally { active--; }
}
module.exports = translateMalayalam;
