import { articleIndustry } from "../utils/articleCategory";
import ArticleMeta from "../components/common/ArticleMeta";
import {publicationDate} from "../utils/text";
import React from "react";
import { Link, useParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { storiesApi } from "../api/endpoints";
import { fileUrl } from "../api/client";
import { excerpt, formatDate, readingTime, toParagraphs } from "../utils/text";
import ArticleBody from "../components/common/ArticleBody";
import ShareButton from "../components/Share/ShareButton";
import { useLanguage } from "../context/LanguageContext";
import useSectionTranslator from "../hooks/useSectionTranslator";
import { Loading, ErrorMessage, Empty } from "../components/common/StateMessage";
import "../styles/article.css";

function RelatedStrip({ currentId, items }) {
  const { t, lang } = useLanguage();
  const { tr, pending } = useSectionTranslator(); // this strip's own translator
  const related = items.filter((s) => s.id !== currentId).slice(0, 3);
  if (!related.length) return null;
  return (
    <div className={`related-strip${pending ? " is-translating" : ""}`}>
      <p className="eyebrow">{t("stories.readNext")}</p>
      <div className="related-strip__row">
        {related.map((s) => (
          <Link to={`/stories/${s.id}`} key={s.id} className="related-strip__item">
            {s.coverImage && <img src={fileUrl(s.coverImage)} alt={(s.business?.companyName || "Signature")} />}
            <div>
              {articleIndustry(s) && <span>{tr(articleIndustry(s))}</span>}
              <h4>{tr(s.title)}</h4>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function StoryDetail({ id }) {
  const { t, lang } = useLanguage();
  const { tr, pending } = useSectionTranslator(); // this article's own translator
  const { data: story, loading, error, refetch } = useFetch(() => storiesApi.getOne(id), [id]);
  const { data: more } = useFetch(() => storiesApi.list({ limit: 6 }), []);

  if (loading) return <div className="page-shell container" style={{ paddingTop: "28px" }}><Loading /></div>;
  if (error) return <div className="page-shell container" style={{ paddingTop: "28px" }}><ErrorMessage error={error} onRetry={refetch} /></div>;
  if (!story) return null;

  const displayTitle=lang==="ta"&&story.titleTa?story.titleTa:tr(story.title);
  const displayBody=lang==="ta"&&story.contentTa?story.contentTa:story.content;
  const paragraphs = toParagraphs(displayBody);

  return (
    <article className={`page-shell article${pending ? " is-translating" : ""}`}>
      <div className="container article__head">
        <p className="eyebrow">{[articleIndustry(story), story.business?.location || "Tamil Nadu"].filter(Boolean).map(tr).join(" · ")}</p>
        <h1 className="article__headline">{displayTitle}</h1>
        <p className="article__dek">{tr(excerpt(displayBody, 160))}</p>

      </div>

      {story.coverImage && (
        <div className="article__hero-image">
          <img src={fileUrl(story.coverImage)} alt={(story.business?.companyName || "Signature")} />
        </div>
      )}

      <div className="container article__body">
        <ArticleBody
          paragraphs={paragraphs.length ? paragraphs : [story.content]}
          image2={fileUrl(story.coverImage2)}
          alt={tr(story.title)}
          caption={(story.business?.companyName || "Signature")}
          variant="story"
        />
        {/* <div className="article__footer-actions">
          <Link to={`/businesses/${story.business.slug}`} className="btn btn-outline">
            View {(story.business?.companyName || "Signature")}'s Profile
          </Link>
        </div> */}
        <ArticleMeta item={story}><ShareButton
            title={tr(story.title)}
            text={tr(excerpt(story.content, 160))}
            images={[fileUrl(story.coverImage), fileUrl(story.coverImage2)]}
          /></ArticleMeta>
      </div>

      <div className="container">
        <RelatedStrip currentId={story.id} items={(more && more.items) || []} />
      </div>
    </article>
  );
}

function StoriesIndex() {
  const { t, lang } = useLanguage();
  const { tr, pending } = useSectionTranslator(); // this list's own translator
  const { data, loading, error, refetch } = useFetch(() => storiesApi.list({ limit: 24 }), []);
  const items = (data && data.items) || [];
  return (
    <div className={`page-shell container${pending ? " is-translating" : ""}`} style={{ paddingTop: "28px", paddingBottom: 42 }}>
      <p className="eyebrow">{t("stories.eyebrow")}</p>
      <h1 className="section-heading" style={{ fontSize: "clamp(30px,3.6vw,46px)", marginBottom: 30 }}>{t("stories.title")}</h1>
      {loading && <Loading />}
      {error && <ErrorMessage error={error} onRetry={refetch} />}
      {!loading && !error && !items.length && <Empty>{t("stories.empty")}</Empty>}
      <div className="stories-index-grid">
        {items.map((s) => (
          <Link to={`/stories/${s.id}`} key={s.id} className="stories-index-card">
            {s.coverImage ? (
              <img src={fileUrl(s.coverImage)} alt={(s.business?.companyName || "Signature")} />
            ) : (
              <div className="stories-index-card__placeholder">{(s.business?.companyName || "Signature").charAt(0)}</div>
            )}
            <div>
              {articleIndustry(s) && <p className="eyebrow" style={{ marginBottom: 10 }}>{tr(articleIndustry(s))}</p>}
              <h4>{tr(s.title)}</h4>
              <p className="editorial-summary">{tr(excerpt(s.content,110))}</p>
              <p className="stories-index-card__meta">{(s.business?.companyName || "Signature")} · {readingTime(s.content, t)} · {formatDate(s.publishedAt || s.createdAt, lang)}</p><span className="editorial-more">{t("editorial.more")} →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function StoriesPage() {
  const { id } = useParams();
  return id ? <StoryDetail id={id} /> : <StoriesIndex />;
}
