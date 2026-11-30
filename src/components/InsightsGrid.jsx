import React, { useState } from 'react';
import { usePatient } from '../context/PatientContext';
import { INSIGHTS_ARTICLES } from '../data/swasthyaData';
import { ArrowCircleRightIcon } from './Icons';

export default function InsightsGrid() {
  const [activeArticle, setActiveArticle] = useState(null);
  const { t } = usePatient();

  return (
    <>
      <section id="insights" data-aos="fade-up" className="home-news">
        <div className="container">
          <div className="home-news__inner">
            <div className="home-news__row-top">
              <h2 className="title__heading mb0">{t('insightsTitle')}</h2>
            </div>

            <div className="sv-insights-grid">
              {INSIGHTS_ARTICLES.map((article) => (
                <article
                  key={article.id}
                  className="blog__row-bottom__card"
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveArticle(article)}
                  onKeyDown={(e) => e.key === 'Enter' && setActiveArticle(article)}
                >
                  <div className="blog__row-bottom__card__header">
                    {article.tag} • {article.readTime}
                  </div>
                  <div className="blog__row-bottom__card_content">
                    <h2>{article.title}</h2>
                    <div className="text">{article.excerpt}</div>
                    <div className="readmore_link">
                      <p>
                        {t('readInsight')} <ArrowCircleRightIcon />
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {activeArticle && (
        <div className="sv-modal-backdrop" onClick={() => setActiveArticle(null)}>
          <div className="sv-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setActiveArticle(null)}
              aria-label={t('close')}
              style={{
                position: 'absolute',
                top: '18px',
                right: '18px',
                background: '#004540',
                color: '#fff',
                border: 0,
                borderRadius: '8px',
                width: '36px',
                height: '36px',
                fontSize: '20px',
                fontWeight: 700,
              }}
            >
              ×
            </button>
            <div style={{ color: '#ffa737', fontWeight: 700, fontSize: '13px', marginBottom: '10px', textTransform: 'uppercase' }}>
              {activeArticle.tag} • {activeArticle.readTime}
            </div>
            <h2 style={{ fontSize: '28px', fontWeight: 700, lineHeight: 1.25, marginBottom: '20px' }}>
              {activeArticle.title}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '17px', lineHeight: 1.55 }}>
              {activeArticle.body.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
