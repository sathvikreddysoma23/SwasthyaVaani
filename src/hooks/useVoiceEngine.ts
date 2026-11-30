import { useCallback, useEffect, useRef, useState } from 'react';

export type SupportedLang = 'en-IN' | 'hi-IN' | 'te-IN' | 'ta-IN' | 'kn-IN';

export interface VoiceState {
  isListening: boolean;
  isSpeaking: boolean;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  didNotCatch: boolean;
  speechSupported: boolean;
}

export function useVoiceEngine(defaultLang: SupportedLang = 'en-IN') {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [didNotCatch, setDidNotCatch] = useState(false);

  const recognitionRef = useRef<any>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recordingTimeoutRef = useRef<number | null>(null);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      : null;

  const speechSupported = Boolean(SpeechRecognitionCtor);

  const stopListening = useCallback(() => {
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
  }, []);

  const stopSpeaking = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string, lang: SupportedLang = defaultLang, onEnd?: () => void) => {
      if (!text || typeof window === 'undefined') {
        onEnd?.();
        return;
      }
      window.speechSynthesis.cancel();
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

  const startListening = useCallback(
    async (lang: SupportedLang = defaultLang, onFinalResult?: (text: string) => void) => {
      setError(null);
      setDidNotCatch(false);
      setInterimTranscript('');

      try {
        const healthResponse = await fetch('/api/health');
        const health = healthResponse.ok ? await healthResponse.json() : null;
        if (health?.providers?.sarvamSpeech && navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const recorder = new MediaRecorder(stream);
          const chunks: BlobPart[] = [];
          mediaStreamRef.current = stream;
          recorderRef.current = recorder;
          recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
          recorder.onerror = () => {
            stream.getTracks().forEach((track) => track.stop());
            mediaStreamRef.current = null;
            setIsListening(false);
            setDidNotCatch(true);
            setError('Voice capture paused. Try again or tap a voice chip.');
          };
          recorder.onstop = async () => {
            if (recordingTimeoutRef.current) window.clearTimeout(recordingTimeoutRef.current);
            recordingTimeoutRef.current = null;
            setIsListening(false);
            stream.getTracks().forEach((track) => track.stop());
            mediaStreamRef.current = null;
            if (!chunks.length) return;
            try {
              const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
              const response = await fetch(`/api/voice/transcribe?language=${encodeURIComponent(lang)}`, {
                method: 'POST',
                headers: { 'Content-Type': blob.type || 'audio/webm' },
                body: blob,
              });
              if (!response.ok) throw new Error('Speech recognition service unavailable');
              const result = await response.json();
              const clean = String(result.transcript || '').trim();
              if (!clean) throw new Error("Didn't catch that — speak again.");
              setTranscript(clean);
              setDidNotCatch(false);
              onFinalResult?.(clean);
            } catch (recognitionError) {
              setDidNotCatch(true);
              setError(recognitionError instanceof Error ? recognitionError.message : "Didn't catch that — speak again.");
            }
          };
          recorder.start();
          recordingTimeoutRef.current = window.setTimeout(() => {
            if (recorder.state === 'recording') recorder.stop();
          }, 24000);
          setIsListening(true);
          return;
        }
      } catch {
        // Fall through to browser speech recognition when the provider path is unavailable.
      }

      if (!SpeechRecognitionCtor) {
        setError('Browser microphone SpeechRecognition is unavailable — tap a simulated voice chip below.');
        setDidNotCatch(true);
        return;
      }

      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
      try {
        if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
        mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
      } catch {
        // ignore already stopped capture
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
        if (event.error === 'no-speech' || event.error === 'audio-capture' || event.error === 'not-allowed') {
          setDidNotCatch(true);
          setError(
            event.error === 'not-allowed'
              ? 'Microphone access blocked — use the simulated voice chips below.'
              : "Didn't catch that — speak again or tap a voice chip."
          );
        } else {
          setDidNotCatch(true);
          setError(`Voice capture paused (${event.error}). Try again or tap a chip.`);
        }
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
    [SpeechRecognitionCtor, defaultLang, interimTranscript]
  );

  const triggerRetryHint = useCallback(() => {
    setDidNotCatch(true);
    setError("Didn't catch that — speak again.");
  }, []);

  useEffect(() => {
    return () => {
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
  }, []);

  return {
    isListening,
    isSpeaking,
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
