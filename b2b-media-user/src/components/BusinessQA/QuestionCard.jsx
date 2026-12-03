import React,{useState} from "react";
import {Link} from "react-router-dom";
import {questionsApi} from "../../api/endpoints";
import {formatDate} from "../../utils/text";
import {useLanguage} from "../../context/LanguageContext";
import useSectionTranslator from "../../hooks/useSectionTranslator";
import "./qa.css";
export default function QuestionCard({q}){const {t,lang}=useLanguage();const {tr}=useSectionTranslator();const [open,setOpen]=useState(false);const [answers,setAnswers]=useState(null);const [error,setError]=useState(false);async function toggle(){setOpen(!open);if(!open&&answers===null){setError(false);try{const data=await questionsApi.getOne(q.id);setAnswers(data.answers||[])}catch{setError(true)}}}return <div className="qa-card"><div className="qa-card__meta">{q.category&&<span className="tag">{tr(q.category)}</span>}<span>{formatDate(q.createdAt,lang)}</span></div><button className="qa-toggle" type="button" aria-expanded={open} onClick={toggle}>{tr(q.title)} <span>{open?"−":"+"}</span></button><div className="qa-card__foot">{q.answerCount} {t("card.answers")}</div>{open&&<div className="qa-expanded"><p>{tr(q.description)}</p>{error?<p>{t("qa.error")}</p>:answers===null?<p>{t("qa.loading")}</p>:answers.length?answers.map(a=><div className="answer-item" key={a.id}><strong>{a.user?.name}</strong><p>{tr(a.answer)}</p></div>):<p>{t("community.noAnswers")}</p>}<Link className="btn-link" to={`/community/${q.id}`}>{t("qa.discussion")}</Link></div>}</div>}
