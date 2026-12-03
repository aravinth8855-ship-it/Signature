import React from 'react';
import {Link} from 'react-router-dom';
import Bookmark,{useBookmarks} from '../components/common/Bookmark';
import {useLanguage} from '../context/LanguageContext';
import {useAuth} from '../context/AuthContext';
import useSectionTranslator from '../hooks/useSectionTranslator';
export function SavedArticles(){const {t}=useLanguage();const {user}=useAuth();const {items,error,loading}=useBookmarks();const {tr}=useSectionTranslator();if(!user)return <Link to="/login">{t('nav.login')}</Link>;return <section><h2 className="section-heading">{t('bookmark.title')}</h2>{loading&&<p>{t('account.loading')}</p>}{error&&<p role="alert">{error}</p>}{!loading&&!error&&!items.length&&<p>{t('bookmark.empty')}</p>}{items.map(x=><div className="saved-row" key={x.path}><div><Link to={x.path}><strong>{tr(x.title)}</strong></Link><br/><Link className="editorial-more" to={x.path}>{t('editorial.more')} →</Link></div><Bookmark {...x}/></div>)}</section>}
export default function BookmarksPage(){return <div className="container page-shell"><SavedArticles/></div>}
