import { Alert, NativeModules, Platform } from "react-native";

interface SpeechDictationNative {
  startDictation: (prompt: string) => Promise<string>;
}

const nativeSpeech: SpeechDictationNative | undefined =
  NativeModules.SpeechDictation;

export async function startVoiceDictation(
  prompt = "Speak your note..."
): Promise<string | null> {
  if (Platform.OS === "android") {
    if (!nativeSpeech?.startDictation) {
      Alert.alert(
        "Voice Input Unavailable",
        "Voice dictation requires Google Speech Services on Android."
      );
      return null;
    }
    try {
      const text = await nativeSpeech.startDictation(prompt);
      const trimmed = (text ?? "").trim();
      return trimmed.length > 0 ? trimmed : null;
    } catch (err) {
      console.warn("Speech dictation error:", err);
      Alert.alert(
        "Voice Input Unavailable",
        "Could not start Android speech recognition on this device."
      );
      return null;
    }
  }

  if (Platform.OS === "web" && typeof window !== "undefined") {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
    };

    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechCtor) {
      Alert.alert(
        "Voice Input Unavailable",
        "This browser does not support Web Speech Recognition."
      );
      return null;
    }

    return new Promise<string | null>((resolve) => {
      let settled = false;
      const done = (val: string | null) => {
        if (!settled) {
          settled = true;
          resolve(val);
        }
      };

      const recognition = new SpeechCtor();
      recognition.lang = navigator.language || "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? "";
        done(transcript || null);
      };
      recognition.onerror = () => done(null);
      recognition.onend = () => done(null);
      try {
        recognition.start();
      } catch {
        done(null);
      }
    });
  }

  Alert.alert(
    "Voice Input",
    "Use your keyboard microphone button for voice dictation on this platform."
  );
  return null;
}
