import React from 'react';
import {Link} from 'react-router-dom';
import {fileUrl} from '../../api/client';
import {formatDate,excerpt} from '../../utils/text';
import {useLanguage} from '../../context/LanguageContext';
import useSectionTranslator from '../../hooks/useSectionTranslator';
import './achievements.css';
export default function AchievementRow({achievement:a}){const {t,lang}=useLanguage();const {tr}=useSectionTranslator();return <Link className="achv-row editorial-achievement" to={`/achievements/${a.id}`}><div className="achievement-visual">{a.image&&<img src={fileUrl(a.image)} alt={tr(a.title)} loading="lazy"/>}</div><div className="achievement-summary"><h3>{tr(a.title)}</h3><p className="eyebrow">{a.business?.companyName||'Signature'}</p><p>{tr(excerpt(a.description,350))}</p><small>{formatDate(a.awardDate||a.createdAt,lang)}</small><span className="editorial-more">{t('editorial.more')} →</span></div></Link>}
