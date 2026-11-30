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

export default function LandingPage() {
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
                <p>Need voice assistance inside the hospital right now?</p>
                <p>
                  Call the 24/7 Voice Desk on <span>1800-204-8226</span> or tap any module above to speak in your own
                  language.
                </p>
                <p style={{ marginTop: '12px', fontSize: '20px', fontWeight: 700 }}>
                  Email Support:{' '}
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
