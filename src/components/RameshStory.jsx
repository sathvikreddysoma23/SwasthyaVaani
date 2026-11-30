import React from 'react';
import { usePatient } from '../context/PatientContext';
import { LANGUAGES, RAMESH_STORY_NARRATION } from '../data/swasthyaData';
import { useVoiceEngine } from '../hooks/useVoiceEngine';
import { RameshStoryVisual } from './SwasthyaArtwork';

export default function RameshStory() {
  const { language, t } = usePatient();
  const { isSpeaking, speak, stopSpeaking } = useVoiceEngine(language);

  const activeLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];
  const narration = RAMESH_STORY_NARRATION[language] || RAMESH_STORY_NARRATION['en-IN'];

  const handleToggleNarration = () => {
    if (isSpeaking) {
      stopSpeaking();
    } else {
      speak(narration, language);
    }
  };

  return (
    <section id="rameshs-story" data-aos="fade-up" className="who-we-helped">
      <div className="container">
        <div className="who-we-helped__inner">
          <div className="who-we-helped__row-top" style={{ marginBottom: '42px' }}>
            <h2 className="title__heading m0">{t('storyTitle')}</h2>
          </div>

          <div className="who-we-helped__row-bottom">
            <div className="who-we-helped__video">
              <button
                type="button"
                className="who-we-helped__video-play-btn"
                onClick={handleToggleNarration}
              >
                {isSpeaking ? (
                  <>
                    <span>■</span> {t('storyStop')}
                  </>
                ) : (
                  <>
                    <span>▶</span> {t('storyListen')} ({activeLang.short})
                  </>
                )}
              </button>

              <div className="who-we-helped__video-background">
                <RameshStoryVisual />
              </div>
            </div>

            <div className="who-we-helped-video__text">
              <h3 className="who-we-helped-video__text__heading">{t('storyQuote')}</h3>
              <div className="who-we-helped-video__text__paragraph">
                <p>{narration}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
