import ArticleMeta from "../components/common/ArticleMeta";
import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useParams, useLocation } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { enquiriesApi } from "../api/endpoints";
import { excerpt, formatDate, normalizeText } from "../utils/text";
import ShareButton from "../components/Share/ShareButton";
import { Loading, ErrorMessage } from "../components/common/StateMessage";
import { useLanguage } from "../context/LanguageContext";
import useSectionTranslator from "../hooks/useSectionTranslator";
import { EnquiriesFeed } from "../components/Enquiries/Enquiries";
import "../styles/article.css";

function EnquiryDetail({ id }) {
  const { t, lang } = useLanguage();
  const { tr, pending } = useSectionTranslator(); // this page's own translator
  const { data: enquiry, loading, error, refetch } = useFetch(() => enquiriesApi.getOne(id), [id]);
  if (loading) return <div className="page-shell container" style={{ paddingTop: "28px" }}><Loading /></div>;
  if (error) return <div className="page-shell container" style={{ paddingTop: "28px" }}><ErrorMessage error={error} onRetry={refetch} /></div>;
  if (!enquiry) return null;

  return (
    <article className={`page-shell article${pending ? " is-translating" : ""}`}>
      <div className="container article__head">
        <p className="eyebrow">{t("enquiries.eyebrowDetail")} {enquiry.category ? `· ${enquiry.category}` : ""}</p>
        <h1 className="article__headline">{tr(enquiry.title)}</h1>

      </div>
      <div className="container article__body">
        <p>{tr(normalizeText(enquiry.description))}</p>
        {enquiry.contactInfo && (
          <blockquote className="article__pullquote" style={{ fontSize: 18 }}>
            {t("enquiries.contact")}: {enquiry.contactInfo}
          </blockquote>
        )}
        {/* <div className="article__footer-actions">
          <Link to={`/businesses/${enquiry.business.slug}`} className="btn btn-outline">
            View {(enquiry.business?.companyName || "Signature")}'s Profile
          </Link>
        </div> */}
        <ArticleMeta item={enquiry}><ShareButton
            title={tr(enquiry.title)}
            text={enquiry.description ? tr(excerpt(enquiry.description, 160)) : ""}
          /></ArticleMeta>
      </div>
    </article>
  );
}

const EMPTY_ENQUIRY = {title:"",description:"",category:"",location:"",contactInfo:""};
function EnquiryComposer() {
  const {user,loading} = useAuth();
  const [open,setOpen] = useState(window.location.hash === "#post-enquiry");
  const {hash} = useLocation();
  useEffect(()=>{if(hash === "#post-enquiry") setOpen(true);},[hash]);
  const [form,setForm] = useState(EMPTY_ENQUIRY);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  const [mine,setMine] = useState([]);
  const refresh = () => enquiriesApi.mySubmissions().then(data=>setMine(data.items || [])).catch(()=>{});
  useEffect(()=>{if(user)refresh();else setMine([]);},[user]);
  const submit = async e => {
    e.preventDefault();setBusy(true);setError("");setMessage("");
    try {await enquiriesApi.submit(form);setForm(EMPTY_ENQUIRY);setMessage("Your enquiry has been submitted for admin review.");refresh();}
    catch(err){setError(err.message || "Could not submit enquiry. Please try again.");}
    finally{setBusy(false);}
  };
  return <section id="post-enquiry" className="enquiry-compose">
    <div className="enquiry-compose__head"><strong>Looking for a supplier?</strong>
      {!loading && (user ? <button type="button" className="btn btn-accent" onClick={()=>setOpen(v=>!v)} aria-expanded={open}>{open?"Close form":"Post an enquiry"}</button> : <Link className="btn btn-accent" to="/login" state={{from:"/enquiries#post-enquiry"}}>Login to post an enquiry</Link>)}
    </div>
    <p>Browse enquiries freely. New submissions are reviewed before publication.</p>
    {message && <p role="status">{message}</p>}{error && <p role="alert">{error}</p>}
    {user && open && <form onSubmit={submit} className="enquiry-compose">
      {Object.entries({title:"Title",description:"Description",category:"Category",location:"Location",contactInfo:"Public business contact (optional)"}).map(([key,label])=><label key={key}>{label}{key==="description"?<textarea required rows={5} maxLength={10000} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/>:<input required={key==="title"} maxLength={{title:255,category:120,location:180,contactInfo:500}[key]} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/>}</label>)}
      <button className="btn btn-accent" disabled={busy} type="submit">{busy?"Submitting…":"Submit for review"}</button>
    </form>}
    {user && mine.length>0 && <details><summary>My enquiries ({mine.length})</summary>{mine.map(item=><p key={item.id}>{item.title} — {item.status}{item.reviewReason?" · "+item.reviewReason:""}</p>)}</details>}
  </section>;
}

function EnquiriesIndex() {
  const { t } = useLanguage();
  return (
    <div className="page-shell container" style={{ paddingTop: "28px", paddingBottom: 42 }}>
      <p className="eyebrow">{t("enquiries.eyebrow")}</p>
      <h1 className="section-heading" style={{ fontSize: "clamp(30px,3.6vw,46px)", marginBottom: 12 }}>{t("home.enquiries.heading")}</h1>
      <p className="section-sub" style={{ marginBottom: 30 }}>
        {t("enquiries.sub")}
      </p>
      <EnquiryComposer />
      <EnquiriesFeed />
    </div>
  );
}

export default function EnquiriesPage() {
  const { id } = useParams();
  return id ? <EnquiryDetail id={id} /> : <EnquiriesIndex />;
}
