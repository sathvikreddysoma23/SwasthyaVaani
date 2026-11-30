import { useCallback, useEffect, useRef, useState } from 'react';

export type SupportedLang = 'en-IN' | 'hi-IN' | 'te-IN' | 'ta-IN' | 'kn-IN';

export interface VoiceState {
  isListening: boolean;
  isTranscribing: boolean;
  isSpeaking: boolean;
  mediaStream: MediaStream | null;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  didNotCatch: boolean;
  speechSupported: boolean;
}

function cleanBaseMime(raw = 'audio/webm'): string {
  const base = String(raw || 'audio/webm').split(';')[0].trim().toLowerCase();
  return base || 'audio/webm';
}

async function convertToWavBlob(chunks: BlobPart[], rawMime: string): Promise<Blob> {
  const safeMime = cleanBaseMime(rawMime);
  const rawBlob = new Blob(chunks, { type: safeMime });
  if (typeof window === 'undefined') return rawBlob;

  const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
  if (!AudioCtx) return rawBlob;

  let ctx: AudioContext | null = null;
  try {
    const arrayBuffer = await rawBlob.arrayBuffer();
    ctx = new AudioCtx();
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const targetRate = 16000;
    const OfflineCtx = (window as any).OfflineAudioContext || (window as any).webkitOfflineAudioContext;

    let rendered = decoded;
    if (OfflineCtx && decoded.sampleRate !== targetRate) {
      const length = Math.max(1, Math.ceil(decoded.duration * targetRate));
      const offline = new OfflineCtx(1, length, targetRate);
      const src = offline.createBufferSource();
      src.buffer = decoded;
      src.connect(offline.destination);
      src.start(0);
      rendered = await offline.startRendering();
    }

    const channelData = rendered.getChannelData(0);
    const numSamples = channelData.length;
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);
    const writeStr = (offset: number, str: string) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };
    const sampleRate = rendered.sampleRate || targetRate;

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, 'WAVEfmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, numSamples * 2, true);

    let offset = 44;
    for (let i = 0; i < numSamples; i++) {
      const s = Math.max(-1, Math.min(1, channelData[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }

    return new Blob([buffer], { type: 'audio/wav' });
  } catch {
    return rawBlob;
  } finally {
    if (ctx && ctx.state !== 'closed') {
      ctx.close().catch(() => { });
    }
  }
}

export function useVoiceEngine(defaultLang: SupportedLang = 'en-IN') {
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [didNotCatch, setDidNotCatch] = useState(false);

  const recognitionRef = useRef<any>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recordingTimeoutRef = useRef<number | null>(null);
  const silenceRafRef = useRef<number>(0);
  const silenceCtxRef = useRef<AudioContext | null>(null);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      : null;

  const speechSupported = Boolean(SpeechRecognitionCtor);

  const cleanupSilenceWatcher = useCallback(() => {
    if (silenceRafRef.current) {
      cancelAnimationFrame(silenceRafRef.current);
      silenceRafRef.current = 0;
    }
    if (silenceCtxRef.current && silenceCtxRef.current.state !== 'closed') {
      silenceCtxRef.current.close().catch(() => { });
    }
    silenceCtxRef.current = null;
  }, []);

  const stopListening = useCallback(() => {
    cleanupSilenceWatcher();
    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.stop();
      return;
    }
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore already stopped
    }
    setIsListening(false);
  }, [cleanupSilenceWatcher]);

  const stopSpeaking = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string, lang: SupportedLang = defaultLang, onEnd?: () => void) => {
      if (!text || typeof window === 'undefined') {
        onEnd?.();
        return;
      }
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      audioRef.current?.pause();
      audioRef.current = null;

      const speakInBrowser = () => {
        if (!('speechSynthesis' in window)) {
          setIsSpeaking(false);
          onEnd?.();
          return;
        }
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = 0.96;
        utterance.pitch = 1;

        const voices = window.speechSynthesis.getVoices();
        const exactVoice =
          voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ||
          voices.find((v) => v.lang.toLowerCase().startsWith(lang.split('-')[0].toLowerCase()));
        if (exactVoice) utterance.voice = exactVoice;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => {
          setIsSpeaking(false);
          onEnd?.();
        };
        utterance.onerror = () => {
          setIsSpeaking(false);
          onEnd?.();
        };
        window.speechSynthesis.speak(utterance);
      };

      fetch('/api/health')
        .then((response) => response.json())
        .then(async (health) => {
          if (!health?.providers?.sarvamSpeech) {
            speakInBrowser();
            return;
          }
          try {
            const response = await fetch('/api/voice/speak', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text, language: lang }),
            });
            if (!response.ok) throw new Error('Speech service unavailable');
            const data = await response.json();
            const audio = new Audio(`data:audio/wav;base64,${data.audio}`);
            audioRef.current = audio;
            audio.onplay = () => setIsSpeaking(true);
            audio.onended = () => { setIsSpeaking(false); onEnd?.(); };
            audio.onerror = () => { setIsSpeaking(false); onEnd?.(); };
            await audio.play();
          } catch {
            speakInBrowser();
          }
        })
        .catch(speakInBrowser);
    },
    [defaultLang]
  );

  const startBrowserSpeechFallback = useCallback(
    (lang: SupportedLang, onFinalResult?: (text: string) => void) => {
      if (!SpeechRecognitionCtor) {
        setError('Microphone permission is required for speech recognition.');
        setDidNotCatch(true);
        return;
      }

      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }

      const recognition = new SpeechRecognitionCtor();
      recognition.lang = lang;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      let gotFinal = false;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        let finalText = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalText += piece;
          } else {
            interim += piece;
          }
        }
        if (interim) setInterimTranscript(interim);
        if (finalText.trim()) {
          gotFinal = true;
          const clean = finalText.trim();
          setTranscript(clean);
          setInterimTranscript('');
          setDidNotCatch(false);
          onFinalResult?.(clean);
        }
      };

      recognition.onerror = (event: any) => {
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setError('Microphone access blocked in browser settings.');
        } else {
          setError("Didn't catch that — speak clearly and try again.");
        }
        setDidNotCatch(true);
      };

      recognition.onend = () => {
        setIsListening(false);
        if (!gotFinal) {
          setDidNotCatch((prev) => prev || !interimTranscript);
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch {
        setIsListening(false);
        setDidNotCatch(true);
      }
    },
    [SpeechRecognitionCtor, interimTranscript]
  );

  const startListening = useCallback(
    async (lang: SupportedLang = defaultLang, onFinalResult?: (text: string) => void) => {
      setError(null);
      setDidNotCatch(false);
      setInterimTranscript('');

      if (isTranscribing) return;

      try {
        const healthResponse = await fetch('/api/health');
        const health = healthResponse.ok ? await healthResponse.json() : null;

        if (health?.providers?.sarvamSpeech && navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
          const chosenType = preferredTypes.find((type) =>
            typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(type)
          );
          const recorder = chosenType ? new MediaRecorder(stream, { mimeType: chosenType }) : new MediaRecorder(stream);
          const chunks: BlobPart[] = [];

          mediaStreamRef.current = stream;
          setMediaStream(stream);
          recorderRef.current = recorder;

          recorder.ondataavailable = (event) => {
            if (event.data && event.data.size > 0) chunks.push(event.data);
          };

          recorder.onerror = () => {
            cleanupSilenceWatcher();
            stream.getTracks().forEach((track) => track.stop());
            mediaStreamRef.current = null;
            setMediaStream(null);
            setIsListening(false);
            setDidNotCatch(true);
            setError('Microphone recording interrupted. Please try again.');
          };

          recorder.onstop = async () => {
            cleanupSilenceWatcher();
            if (recordingTimeoutRef.current) window.clearTimeout(recordingTimeoutRef.current);
            recordingTimeoutRef.current = null;
            setIsListening(false);
            stream.getTracks().forEach((track) => track.stop());
            mediaStreamRef.current = null;
            setMediaStream(null);

            if (!chunks.length) {
              setDidNotCatch(true);
              setError("No audio captured — hold or speak a moment before tapping stop.");
              return;
            }

            setIsTranscribing(true);
            try {
              const rawMime = recorder.mimeType || chosenType || 'audio/webm';
              const uploadBlob = await convertToWavBlob(chunks, rawMime);
              const contentType = cleanBaseMime(uploadBlob.type || rawMime);
              const response = await fetch(`/api/voice/transcribe?language=${encodeURIComponent(lang)}`, {
                method: 'POST',
                headers: { 'Content-Type': contentType },
                body: uploadBlob,
              });
              const result = await response.json().catch(() => ({}));
              if (!response.ok) {
                throw new Error(result?.detail || result?.error || 'Speech-to-text conversion failed');
              }
              const clean = String(result.transcript || '').trim();
              if (!clean) {
                throw new Error("Didn't catch clear speech — speak closer to the mic and try again.");
              }
              setTranscript(clean);
              setDidNotCatch(false);
              onFinalResult?.(clean);
            } catch (recognitionError) {
              setDidNotCatch(true);
              setError(
                recognitionError instanceof Error
                  ? recognitionError.message
                  : "Didn't catch that — speak again."
              );
            } finally {
              setIsTranscribing(false);
            }
          };

          // Start collecting chunks periodically + detect natural end-of-speech pause
          recorder.start(250);
          setIsListening(true);

          try {
            const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
            if (AudioCtx) {
              const actx = new AudioCtx();
              silenceCtxRef.current = actx;
              const src = actx.createMediaStreamSource(stream);
              const analyser = actx.createAnalyser();
              analyser.fftSize = 512;
              src.connect(analyser);
              const timeData = new Uint8Array(analyser.fftSize);
              let heardSpeech = false;
              let silenceStart = 0;

              const tickSilence = () => {
                if (recorder.state !== 'recording') return;
                analyser.getByteTimeDomainData(timeData);
                let sumSq = 0;
                for (let i = 0; i < timeData.length; i++) {
                  const norm = (timeData[i] - 128) / 128;
                  sumSq += norm * norm;
                }
                const rms = Math.sqrt(sumSq / timeData.length);
                const now = performance.now();
                if (rms > 0.022) {
                  heardSpeech = true;
                  silenceStart = 0;
                } else if (heardSpeech) {
                  if (!silenceStart) silenceStart = now;
                  else if (now - silenceStart > 1900) {
                    recorder.stop();
                    return;
                  }
                }
                silenceRafRef.current = requestAnimationFrame(tickSilence);
              };
              silenceRafRef.current = requestAnimationFrame(tickSilence);
            }
          } catch {
            // Silence auto-stop optional; manual stop button & max timeout still work.
          }

          recordingTimeoutRef.current = window.setTimeout(() => {
            if (recorder.state === 'recording') recorder.stop();
          }, 22000);
          return;
        }
      } catch (micErr) {
        if (micErr instanceof DOMException && micErr.name === 'NotAllowedError') {
          setDidNotCatch(true);
          setError('Microphone permission denied — allow mic access in your browser.');
          return;
        }
        // Fall through to browser Web Speech API when Sarvam path is unavailable
      }

      startBrowserSpeechFallback(lang, onFinalResult);
    },
    [cleanupSilenceWatcher, defaultLang, isTranscribing, startBrowserSpeechFallback]
  );

  const triggerRetryHint = useCallback(() => {
    setDidNotCatch(true);
    setError("Didn't catch that — speak again.");
  }, []);

  useEffect(() => {
    return () => {
      cleanupSilenceWatcher();
      if (recordingTimeoutRef.current) window.clearTimeout(recordingTimeoutRef.current);
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
      try { if (recorderRef.current?.state === 'recording') recorderRef.current.stop(); } catch { /* already stopped */ }
      audioRef.current?.pause();
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [cleanupSilenceWatcher]);

  return {
    isListening,
    isTranscribing,
    isSpeaking,
    mediaStream,
    transcript,
    interimTranscript,
    error,
    didNotCatch,
    speechSupported,
    setTranscript,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    triggerRetryHint,
  };
}
