export function speakBlock(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'id-ID';
  utterance.rate = 0.92;
  utterance.pitch = 1.12;

  const voices = window.speechSynthesis.getVoices();
  const indonesianVoice = voices.find((voice) =>
    voice.lang.toLowerCase().startsWith('id'),
  );
  if (indonesianVoice !== undefined) {
    utterance.voice = indonesianVoice;
  }

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  window.speechSynthesis.cancel();
}
