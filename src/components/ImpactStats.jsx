import React, { useEffect, useRef, useState } from 'react';
import { IMPACT_STATS } from '../data/swasthyaData';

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
  const gridRef = useRef(null);
  const [started, setStarted] = useState(false);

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
          <h2 className="support-in-numbers__title">Measurable Hospital Impact</h2>
          <div className="support-in-numbers__text">
            <p>
              Designed for high-volume Indian multi-specialty hospitals where every minute at reception and every missed
              red-flag symptom directly impacts patient safety.
            </p>
            <p style={{ marginTop: '14px' }}>
              Supports English (en-IN), Hindi (hi-IN), Telugu (te-IN), Tamil (ta-IN), Kannada (kn-IN), plus natural
              code-switching (Hinglish, Tenglish, Kanglish).
            </p>
          </div>
        </div>

        <div className="sv-stats-grid" ref={gridRef}>
          {IMPACT_STATS.map((stat) => (
            <div key={stat.label} className={`sv-stat-card sv-stat-card--${stat.cardVariant}`}>
              <span className="sv-stat-card__value">
                <CountUpStat target={stat.value} suffix={stat.suffix} started={started} />
              </span>
              <p className="sv-stat-card__label">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
