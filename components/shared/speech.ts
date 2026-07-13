// ===================================================================
// Tiện ích giọng nói cho môn Tiếng Anh (Web Speech API)
// - speak(): Đọc văn bản thành tiếng (dùng cho phần Nghe)
// - createRecognizer(): Nhận diện giọng nói (dùng cho phần Nói)
// ===================================================================

export function speak(text: string, lang = 'en-US', rate = 0.95) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  utter.rate = rate;
  window.speechSynthesis.speak(utter);
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && !!window.speechSynthesis;
}

// --- Nhận diện giọng nói (Speaking) ---
type SpeechRecognitionType = any;

export function isRecognitionSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
  );
}

export function createRecognizer(
  lang: string,
  onResult: (text: string) => void,
  onEnd: () => void,
): SpeechRecognitionType | null {
  const SR =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SR) return null;
  const rec = new SR();
  rec.lang = lang;
  rec.continuous = true;
  rec.interimResults = true;
  let finalText = '';
  rec.onresult = (event: any) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) finalText += transcript + ' ';
      else interim += transcript;
    }
    onResult((finalText + interim).trim());
  };
  rec.onend = onEnd;
  return rec;
}
