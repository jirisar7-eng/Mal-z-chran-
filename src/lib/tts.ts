/**
 * Předčítání textu přes Web Speech API (cs-CZ).
 * Když prohlížeč řeč nepodporuje, nedělá nic.
 */
export function speak(text: string, enabled: boolean): void {
  if (!enabled || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "cs-CZ";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  } catch {
    // TTS není k dispozici — tichý fallback.
  }
}

export function stopSpeaking(): void {
  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function ttsSupported(): boolean {
  return "speechSynthesis" in window;
}
