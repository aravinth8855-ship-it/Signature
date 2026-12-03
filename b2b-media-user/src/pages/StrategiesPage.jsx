import { articleIndustry } from "../utils/articleCategory";
import ArticleMeta from "../components/common/ArticleMeta";
import {publicationDate} from "../utils/text";
import React from "react";
import { Link, useParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { strategiesApi } from "../api/endpoints";
import { fileUrl } from "../api/client";
import { excerpt, formatDate, readingTime, toParagraphs } from "../utils/text";
import ArticleBody from "../components/common/ArticleBody";
import ShareButton from "../components/Share/ShareButton";
import { useLanguage } from "../context/LanguageContext";
import useSectionTranslator from "../hooks/useSectionTranslator";
import { Loading, ErrorMessage } from "../components/common/StateMessage";
import { StrategiesGrid } from "../components/Strategies/Strategies";
import "../styles/article.css";

function StrategyDetail({ id }) {
  const { t, lang } = useLanguage();
  const { tr, pending } = useSectionTranslator(); // this article's own translator
  const { data: strategy, loading, error, refetch } = useFetch(() => strategiesApi.getOne(id), [id]);
  if (loading) return <div className="page-shell container" style={{ paddingTop: "28px" }}><Loading /></div>;
  if (error) return <div className="page-shell container" style={{ paddingTop: "28px" }}><ErrorMessage error={error} onRetry={refetch} /></div>;
  if (!strategy) return null;

  const paragraphs = toParagraphs(strategy.content);

  return (
    <article className={`page-shell article${pending ? " is-translating" : ""}`}>
      <div className="container article__head">
        <p className="eyebrow">{t("strategies.eyebrowDetail")}{articleIndustry(strategy) ? ` · ${tr(articleIndustry(strategy))}` : ""}</p>
        <h1 className="article__headline">{tr(strategy.title)}</h1>
        <p className="article__dek">{tr(excerpt(strategy.content, 160))}</p>

      </div>
      {strategy.coverImage && (
        <div className="article__hero-image"><img src={fileUrl(strategy.coverImage)} alt={(strategy.business?.companyName || "Signature")} /></div>
      )}
      <div className="container article__body">
        <ArticleBody
          paragraphs={paragraphs.length ? paragraphs : [strategy.content]}
          image2={fileUrl(strategy.coverImage2)}
          alt={tr(strategy.title)}
          caption={(strategy.business?.companyName || "Signature")}
          variant="strategy"
        />
        {/* <div className="article__footer-actions">
          <Link to={`/businesses/${strategy.business.slug}`} className="btn btn-outline">
            View {(strategy.business?.companyName || "Signature")}'s Profile
          </Link>
        </div> */}
        <ArticleMeta item={strategy}><ShareButton
            title={tr(strategy.title)}
            text={tr(excerpt(strategy.content, 160))}
            images={[fileUrl(strategy.coverImage), fileUrl(strategy.coverImage2)]}
          /></ArticleMeta>
      </div>
    </article>
  );
}

function StrategiesIndex() {
  const { t } = useLanguage();
  return (
    <div className="page-shell container" style={{ paddingTop: "28px", paddingBottom: 42 }}>
      <p className="eyebrow">{t("strategies.eyebrow")}</p>
      <h1 className="section-heading" style={{ fontSize: "clamp(30px,3.6vw,46px)", marginBottom: 30 }}>{t("strategies.title")}</h1>
      <StrategiesGrid />
    </div>
  );
}

export default function StrategiesPage() {
  const { id } = useParams();
  return id ? <StrategyDetail id={id} /> : <StrategiesIndex />;
}
