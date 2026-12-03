import { articleIndustry } from "../../utils/articleCategory";
import React,{useRef,useState,useEffect} from "react";
import { Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import useSectionTranslator from "../../hooks/useSectionTranslator";
import { useLanguage } from "../../context/LanguageContext";
import { storiesApi, strategiesApi, achievementsApi, productsApi } from "../../api/endpoints";
import { fileUrl } from "../../api/client";
import { excerpt } from "../../utils/text";
import { Loading, ErrorMessage } from "../common/StateMessage";
import NewsletterForm from "../Newsletter/NewsletterForm";
import { TopPicksTitle, PlaybookTitle } from "../Home/YsTitles";
import "./hero.css";

function Thumb({ src, label }) {
  return src ? (
    <img src={fileUrl(src)} alt="" loading="lazy" />
  ) : (
    <span className="ys-thumb-fallback">{label}</span>
  );
}

/* Top of the home page: Top Picks headlines, lead story, The Playbook column and newsletter card. */
export default function Hero() {
  const { t } = useLanguage();
  const track=useRef(null);const [slide,setSlide]=useState(0);
  // This section's own translator — only API text (titles, excerpts, industries) goes through tr().
  const { tr, pending } = useSectionTranslator();
  const stories = useFetch(() => storiesApi.list({ limit: 12 }), []);
  const achievements = useFetch(() => achievementsApi.list({ limit: 4 }), []);
  const products = useFetch(() => productsApi.list({ limit: 4 }), []);
  const strategies = useFetch(() => strategiesApi.list({ limit: 3 }), []);

  const count = Math.min(3, Math.max(0, (stories.data?.items?.length || 0) - 1));
  const [paused, setPaused] = useState(false);
  const [autoplay, setAutoplay] = useState(true);
  function goTo(index) {
    const el = track.current;
    const card = el?.children[index];
    if (card) el.scrollTo({left: el.scrollLeft + card.getBoundingClientRect().left - el.getBoundingClientRect().left, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
  }
  useEffect(() => {
    if (count < 2 || paused || !autoplay || !window.matchMedia("(max-width: 700px)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (!document.hidden) goTo((slide + 1) % count);
    }, 6500);
    return () => clearInterval(timer);
  }, [count, paused, autoplay, slide]);

  if (stories.loading)
    return (
      <section className="ys-hero">
        <div className="container">
          <Loading label={t("home.loadingStories")} />
        </div>
      </section>
    );
  if (stories.error)
    return (
      <section className="ys-hero container">
        <ErrorMessage error={stories.error} onRetry={stories.refetch} />
      </section>
    );

  const items = (stories.data && stories.data.items) || [];
  const playbook = (strategies.data && strategies.data.items) || [];

  if (!items.length) {
    return (
      <section className="ys-hero">
        <div className="container hero__empty">
          <p className="eyebrow">{t("stories.title")}</p>
          <h1 className="ys-lead__headline">{t("home.noStoriesTitle")}</h1>
          <p className="ys-lead__dek">{t("home.noStoriesBody")}</p>
        </div>
      </section>
    );
  }

  const [lead, ...picks] = items;
  const moreStories = [...picks.slice(3).map(s => ({...s, route: "stories"})), ...(achievements.data?.items || []).map(s => ({...s, route: "achievements"})), ...(products.data?.items || []).map(s => ({...s, route: "products"}))].slice(0, 4);

  return (
    <section className={`ys-hero${pending ? " is-translating" : ""}`}>
      <div className="container">
        {picks.length > 0 && (
          <div className="top-picks" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocus={()=>setPaused(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setPaused(false);}}>
            <TopPicksTitle />
            <div className="top-picks__list" ref={track} onScroll={e=>{const el=e.currentTarget;const first=el.firstElementChild;if(first&&window.innerWidth<=700)setSlide(Math.min(count-1,Math.max(0,Math.round(el.scrollLeft/(first.getBoundingClientRect().width+12)))));}}>
              {picks.slice(0, 3).map((s) => (
                <Link
                  to={`/stories/${s.id}`}
                  key={s.id}
                  className="top-picks__item"
                >
                  <div className="top-picks__thumb">
                    {s.coverImage ? (
                      <img src={fileUrl(s.coverImage)} alt="" loading="lazy" />
                    ) : (
                      <span className="top-picks__placeholder">
                        {(s.business?.companyName || "Signature").charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="top-picks__body"><span className="mobile-pick-kicker">◆ Signature / TOP PICKS</span>
                    <h3 className="top-picks__title">{tr(s.title)}</h3><p className="editorial-summary">{tr(excerpt(s.content,110))}</p><span className="editorial-more">{t("editorial.more")} →</span>
                    {/* <span className="top-picks__author">{(s.business?.companyName || "Signature")}</span> */}
                  </div>
                </Link>
              ))}
            </div><div className="picks-dots">{picks.slice(0,3).map((s,i)=><button key={s.id} type="button" aria-label={`Top pick ${i+1}`} aria-pressed={i===slide} onClick={()=>goTo(i)}/>) }<button className="picks-pause" type="button" aria-label={autoplay?"Pause carousel":"Play carousel"} onClick={()=>setAutoplay(v=>!v)}>{autoplay?"Ⅱ":"▶"}</button></div>
          </div>
        )}

        <div className="ys-hero__grid">
          <div className="ys-hero__main">
          <Link to={`/stories/${lead.id}`} className="ys-lead">
            <div className="ys-lead__image">
              {lead.coverImage ? (
                <img
                  src={fileUrl(lead.coverImage)}
                  alt={(lead.business?.companyName || "Signature")}
                />
              ) : (
                <div className="ys-lead__placeholder">
                  {(lead.business?.companyName || "Signature").charAt(0)}
                </div>
              )}
            </div>
            {articleIndustry(lead) && <span className="eyebrow">{tr(articleIndustry(lead))}</span>}
            <h1 className="ys-lead__headline">{tr(lead.title)}</h1>
            <p className="ys-lead__dek">{tr(excerpt(lead.content, 450))}</p>
            <div className="ys-news-meta"><span className="ys-author">{(lead.business?.companyName || "Signature")}</span><span className="editorial-more">{t("editorial.more")} →</span></div>
          </Link>

          {moreStories.length > 0 && <div className="ys-more-news">
            {moreStories.map(s => <Link key={`${s.route}-${s.id}`} to={`/${s.route}/${s.id}`} className="ys-more-news__item">
              <div className="ys-more-news__thumb"><Thumb src={s.coverImage || s.image} label="Signature" /></div>
              <div className="ys-more-news__body">
                <h3>{tr(s.title)}</h3>
                <p>{tr(excerpt(s.content || s.description || "", 200))}</p>
                <div className="ys-news-meta"><span className="ys-author">{s.business?.companyName}</span><span className="editorial-more">{t("editorial.more")} →</span></div>
              </div>
            </Link>)}
          </div>}
          </div>
          <aside className="ys-side">
            {playbook.length > 0 && (
              <>
                <PlaybookTitle />
                <div className="ys-side__list">
                  {playbook.map((s) => (
                    <Link
                      to={`/strategies/${s.id}`}
                      key={s.id}
                      className="ys-side__item"
                    >
                      <div className="ys-side__text">
                        <h3>{tr(s.title)}</h3><p className="editorial-summary">{tr(excerpt(s.content,120))}</p>
                        <span className="ys-author">
                          {(s.business?.companyName || "Signature")}
                        </span>
                      </div>
                      <div className="ys-side__thumb">
                        <Thumb
                          src={s.coverImage}
                          label={(s.business?.companyName || "Signature").charAt(0)}
                        />
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            )}

          </aside>
        </div>
        <div className="ys-hero__newsletter">
            <div className="ys-signup">
              <div className="ys-signup__head">
                {/* <h3>{t("home.signupNewsletter")}</h3> */}
                <h3>{t("home.signupNewsletter")}</h3>
                <svg
                  viewBox="0 0 60 56"
                  aria-hidden="true"
                  className="ys-signup__art"
                >
                  <path
                    d="M8 40l14-10 8 12 14-18 8 10M6 50h48M18 10l22-4 4 20-22 4z"
                    stroke="#111"
                    strokeWidth="1.6"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M20 12l20-3 3 16-20 3z"
                    fill="#ED1C24"
                    opacity=".85"
                  />
                </svg>
              </div>
              <NewsletterForm variant="card" />
            </div>
        </div>
      </div>
    </section>
  );
}
