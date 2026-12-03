import React from 'react';
import editorial from '../../data/verifiedEditorial.json';
import { useLanguage } from '../../context/LanguageContext';

export default function ArticleMeta({ item, children }) {
  const { lang } = useLanguage();
  const ml = {"Article information": "ലേഖന വിവരങ്ങൾ", "Published": "പ്രസിദ്ധീകരിച്ചത്", "Publication time unavailable": "പ്രസിദ്ധീകരണ സമയം ലഭ്യമല്ല", "min read": "മിനിറ്റ് വായന", "News Verification": "വാർത്ത പരിശോധന", "Original source": "യഥാർത്ഥ ഉറവിടം", "View Original News": "യഥാർത്ഥ വാർത്ത കാണുക", "Cover image: illustrative unless otherwise credited.": "മുഖചിത്രം: മറ്റുവിധത്തിൽ സൂചിപ്പിച്ചിട്ടില്ലെങ്കിൽ ചിത്രീകരണം മാത്രം.", "Source supplied by contributor": "സംഭാവകൻ നൽകിയ ഉറവിടം", "Original link": "യഥാർത്ഥ ലിങ്ക്", "Not independently verified.": "സ്വതന്ത്രമായി പരിശോധിച്ചിട്ടില്ല.", "Business submission; independent source not provided.": "ബിസിനസ് സമർപ്പണം; സ്വതന്ത്ര ഉറവിടം നൽകിയിട്ടില്ല.", "Independent source not provided.": "സ്വതന്ത്ര ഉറവിടം നൽകിയിട്ടില്ല."};
  const l = (en, ta) => lang === "ml" ? (ml[en] || en) : lang === "ta" ? ta : en;
  const body = item.content || item.description || '';
  const source = editorial.find(r => (r.title === item.title || r.title === item.name || r.ta === item.title) && (r.body === (item.content || item.description) || r.bodyta === (item.content || item.description)));
  const author = item.authorName || (item.businessId ? item.business?.companyName : null) || item.author?.name || 'Signature Editorial Team';
  const date = item.publishedAt;
  const format = (d, withTime = false) => new Date(d).toLocaleString(`${lang}-IN`, { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', ...(withTime ? { hour: 'numeric', minute: '2-digit', hour12: true } : {}) });
  return <section className="premium-byline" aria-label={l('Article information','கட்டுரைத் தகவல்')}>
    <div className="premium-byline__author"><span className="premium-byline__avatar" aria-hidden="true">{author.charAt(0)}</span><div><strong>{author}</strong><p>{date ? `${l('Published','வெளியீடு')} ${format(date,true)} IST` : l('Publication time unavailable','வெளியீட்டு நேரம் கிடைக்கவில்லை')}{body ? ` · ${Math.max(1,Math.ceil(body.trim().split(/\s+/).length/200))} ${l('min read','நிமிட வாசிப்பு')}` : ''}</p></div></div>
    <div className="premium-byline__source"><strong>{l('News Verification','செய்தி சரிபார்ப்பு')}</strong>{source ? <><p>{l('Original source','மூலச் செய்தி')}: {source.source} · {format(source.date)}</p><a href={source.url} target="_blank" rel="noreferrer">{l('View Original News','மூலச் செய்தியைப் பார்க்கவும்')} ↗</a><small>{l('Cover image: illustrative unless otherwise credited.','அட்டைப் படம்: வேறு குறிப்பில்லையெனில் விளக்கப் படம்.')}</small></> : item.sourceUrl && /^https?:\/\//i.test(item.sourceUrl) ? <><p>{l('Source supplied by contributor','பங்களிப்பாளர் வழங்கிய மூலம்')}: {item.sourceName || l('Original link','மூல இணைப்பு')}</p><a href={item.sourceUrl} target="_blank" rel="noreferrer">{l('View Original News','மூலச் செய்தியைப் பார்க்கவும்')} ↗</a><small>{l('Not independently verified.','சுயாதீனமாகச் சரிபார்க்கப்படவில்லை.')}</small></> : <p>{item.businessId ? l('Business submission; independent source not provided.','வணிகச் சமர்ப்பிப்பு; சுயாதீன மூலம் வழங்கப்படவில்லை.') : l('Independent source not provided.','சுயாதீன மூலம் வழங்கப்படவில்லை.')}</p>}</div>
    <div className="premium-byline__actions">{children}</div>
  </section>;
}
