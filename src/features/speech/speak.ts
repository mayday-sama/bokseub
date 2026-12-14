import * as Speech from 'expo-speech';

/**
 * Reads Korean text with the phone's text-to-speech voice. Works offline
 * when a Korean voice is installed (most phones have one).
 * A slightly slower rate is easier to follow for learners.
 */
export function speakKorean(text: string) {
  Speech.stop();
  Speech.speak(text, { language: 'ko-KR', rate: 0.85 });
}
