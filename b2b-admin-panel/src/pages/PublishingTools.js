import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import { resolveFileUrl as fileUrl } from '../utils/fileUrl';
import { useLanguage } from '../context/LanguageContext';

function StatCard({ label, value, tone }) {
  return <div className={`subscriber-stat ${tone}`}><span>{label}</span><strong>{value ?? '—'}</strong></div>;
}

function MediaLibrary() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    api.get('/admin/media').then(r => { if (live) setData(r.data); }).catch(e => { if (live) setError(e.message); });
    return () => { live = false; };
  }, []);
  return <div><h1>Media Library</h1><p>Browse uploaded assets. Replace or delete images from the associated content editor.</p>{error && <p role="alert">{error}</p>}{!data && !error && <p>Loading…</p>}{data && <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))',gap:16}}>{data.map(f => <div key={f.path} style={{overflowWrap:'anywhere'}}>{['images','thumbnails'].includes(f.type) && <img src={fileUrl(f.path)} alt="" loading="lazy" style={{width:'100%',aspectRatio:'16/9',objectFit:'cover',borderRadius:8}}/>}<a href={fileUrl(f.path)} target="_blank" rel="noreferrer">{f.name}</a></div>)}</div>}</div>;
}

function Subscribers() {
  const { language } = useLanguage();
  const l = (en, ta) => language === 'ta' ? ta : en;
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision(n => n + 1), []);
  useEffect(() => {
    let live = true;
    setLoading(true); setError('');
    api.get('/admin/subscribers', { params: { page, limit: 12, search: query } })
      .then(r => { if (live) { setData(r.data); if (page > Math.max(1, r.data.pagination.totalPages)) setPage(Math.max(1, r.data.pagination.totalPages)); } })
      .catch(e => { if (live) setError(e.message); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [page, query, revision]);
  async function unsubscribe(id) {
    if (!window.confirm(l('Unsubscribe this email?', 'இந்த மின்னஞ்சல் சந்தாவை ரத்து செய்யவா?'))) return;
    setBusyId(id); setError('');
    try { await api.patch(`/admin/subscribers/${id}`, { isActive:false }); reload(); }
    catch (e) { setError(e.message); }
    finally { setBusyId(null); }
  }
  const stats = data?.statistics;
  const pages = Math.max(1, data?.pagination.totalPages || 1);
  return <section className="subscriber-page">
    <header className="subscriber-hero"><p>Signature · {l('Audience','வாசகர்கள்')}</p><h1>{l('Newsletter Subscribers','செய்திமடல் சந்தாதாரர்கள்')}</h1><p>{l('Manage your newsletter audience and subscription preferences.','செய்திமடல் சந்தாக்களை நிர்வகிக்கவும்.')}</p></header>
    <div className="subscriber-stats"><StatCard label={l('Total subscribers','மொத்த சந்தாதாரர்கள்')} value={stats?.total} tone="total"/><StatCard label={l('Active subscribers','செயலில் உள்ளவர்கள்')} value={stats?.active} tone="active"/><StatCard label={l('Unsubscribed','ரத்து செய்தவர்கள்')} value={stats?.inactive} tone="inactive"/></div>
    <form className="subscriber-search" onSubmit={e => { e.preventDefault(); setPage(1); setQuery(search.trim()); }}>
      <label><span>{l('Search by email','மின்னஞ்சல் மூலம் தேடுக')}</span><input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="name@example.com" maxLength={190}/></label>
      <button className="btn btn--primary" type="submit">{l('Search','தேடு')}</button><button className="btn btn--ghost" type="button" onClick={() => { setSearch(''); setQuery(''); setPage(1); }}>{l('Clear','அழி')}</button>
    </form>
    {error && <div role="alert" className="subscriber-error">{error} <button className="btn btn--ghost" onClick={reload}>{l('Retry','மீண்டும் முயல்க')}</button></div>}
    {loading ? <p role="status">{l('Loading subscribers…','சந்தாதாரர்கள் ஏற்றப்படுகின்றனர்…')}</p> : data && <>
      <p className="subscriber-count">{data.pagination.total} {l('matching subscribers','பொருந்தும் சந்தாதாரர்கள்')}</p>
      <div className="subscriber-grid">{data.items.map(s => <article className="subscriber-card" key={s.id}><div className="subscriber-card__head"><span className="subscriber-avatar" aria-hidden="true">{s.email.charAt(0).toUpperCase()}</span><span className={`subscriber-status ${s.isActive?'active':'inactive'}`}>{s.isActive?l('Subscribed','செயலில் உள்ளது'):l('Unsubscribed','ரத்து செய்யப்பட்டது')}</span></div><strong className="subscriber-email">{s.email}</strong><small>{l('Joined','இணைந்த நாள்')}: {new Date(s.createdAt).toLocaleDateString(language === 'ta'?'ta-IN':'en-IN')}</small>{s.isActive && <button type="button" className="btn btn--ghost" disabled={busyId !== null} onClick={() => unsubscribe(s.id)}>{busyId === s.id ? l('Updating…','புதுப்பிக்கப்படுகிறது…') : l('Unsubscribe','சந்தாவை ரத்து செய்')}</button>}</article>)}</div>
      {!data.items.length && <div className="subscriber-empty">{l('No subscribers found.','சந்தாதாரர்கள் இல்லை.')}</div>}
      <nav className="subscriber-pagination" aria-label="Subscriber pages"><button className="btn btn--ghost" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>{l('Previous','முந்தைய')}</button><span>{l('Page','பக்கம்')} {page} / {pages}</span><button className="btn btn--ghost" disabled={page>=pages} onClick={()=>setPage(p=>p+1)}>{l('Next','அடுத்து')}</button></nav>
    </>}
  </section>;
}

export default function PublishingTools({ media = false }) { return media ? <MediaLibrary /> : <Subscribers />; }
