import React, { useEffect, useRef, useState } from 'react';
import { usePatient } from '../context/PatientContext';
import { IMPACT_STATS } from '../data/swasthyaData';
import { IMPACT_STATS_I18N } from '../i18n/translations';

function CountUpStat({ target, suffix, started }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!started) return;
    let raf;
    const duration = 1800;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [started, target]);

  return (
    <>
      {val}
      {suffix}
    </>
  );
}

export default function ImpactStats() {
  const { language, t } = usePatient();
  const gridRef = useRef(null);
  const [started, setStarted] = useState(false);

  const labels = IMPACT_STATS_I18N[language] || IMPACT_STATS_I18N['en-IN'];

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStarted(true);
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="support-in-numbers" data-aos="fade-up" className="support-in-numbers">
      <div className="container support-in-numbers__container">
        <div className="support-in-numbers__content">
          <h2 className="support-in-numbers__title">{t('impactTitle')}</h2>
          <div className="support-in-numbers__text">
            <p>{t('impactP1')}</p>
            <p style={{ marginTop: '14px' }}>{t('impactP2')}</p>
          </div>
        </div>

        <div className="sv-stats-grid" ref={gridRef}>
          {IMPACT_STATS.map((stat, idx) => (
            <div key={stat.label} className={`sv-stat-card sv-stat-card--${stat.cardVariant}`}>
              <span className="sv-stat-card__value">
                <CountUpStat target={stat.value} suffix={stat.suffix} started={started} />
              </span>
              <p className="sv-stat-card__label">{labels[idx] || stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
