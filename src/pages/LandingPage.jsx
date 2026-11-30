import React from 'react';
import AnnouncementStrip from '../components/AnnouncementStrip';
import Header from '../components/Header';
import Hero from '../components/Hero';
import ModulesGrid from '../components/ModulesGrid';
import ImpactStats from '../components/ImpactStats';
import VoiceSpotlight from '../components/VoiceSpotlight';
import RameshStory from '../components/RameshStory';
import InsightsGrid from '../components/InsightsGrid';
import Footer from '../components/Footer';
import { usePatient } from '../context/PatientContext';

export default function LandingPage() {
  const { t } = usePatient();

  return (
    <div className="page">
      <AnnouncementStrip />
      <Header />
      <main className="main">
        <Hero />
        <ModulesGrid />
        <ImpactStats />
        <VoiceSpotlight />
        <RameshStory />
        <InsightsGrid />

        <section id="reach-out-section" data-aos="fade-up" className="reach-out">
          <div className="reach-out__background" />
          <div className="container">
            <div className="reach-out__inner">
              <div className="reach-out__heading">
                <p>{t('reachOutLine1')}</p>
                <p>
                  {t('reachOutLine2Before')} <span>1800-204-8226</span> {t('reachOutLine2After')}
                </p>
                <p style={{ marginTop: '12px', fontSize: '20px', fontWeight: 700 }}>
                  {t('emailSupportLabel')}{' '}
                  <a
                    href="mailto:support@swasthyavoiceai.gmail.com"
                    style={{ color: '#004540', textDecoration: 'underline' }}
                  >
                    support@swasthyavoiceai.gmail.com
                  </a>
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
