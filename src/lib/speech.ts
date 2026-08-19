// Speech Recognition & Speech Synthesis Web APIs Wrapper

export interface SpeechRecognitionResultState {
  transcript: string;
  isListening: boolean;
  error?: string;
}

export class VoiceInputManager {
  private recognition: any = null;
  private isListening = false;
  private onResultCallback?: (transcript: string, isFinal: boolean) => void;
  private onErrorCallback?: (err: string) => void;
  private onStateChangeCallback?: (listening: boolean) => void;

  constructor() {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = "en-US";

        this.recognition.onstart = () => {
          this.isListening = true;
          this.onStateChangeCallback?.(true);
        };

        this.recognition.onresult = (event: any) => {
          let interimTranscript = "";
          let finalTranscript = "";

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript;
            } else {
              interimTranscript += transcript;
            }
          }

          if (finalTranscript) {
            this.onResultCallback?.(finalTranscript, true);
          } else if (interimTranscript) {
            this.onResultCallback?.(interimTranscript, false);
          }
        };

        this.recognition.onerror = (event: any) => {
          console.warn("Speech recognition error:", event.error);
          this.isListening = false;
          this.onStateChangeCallback?.(false);
          this.onErrorCallback?.(event.error);
        };

        this.recognition.onend = () => {
          this.isListening = false;
          this.onStateChangeCallback?.(false);
        };
      }
    }
  }

  public isSupported(): boolean {
    return Boolean(this.recognition);
  }

  public start(
    onResult: (transcript: string, isFinal: boolean) => void,
    onStateChange: (listening: boolean) => void,
    onError: (err: string) => void
  ): boolean {
    if (!this.recognition) {
      onError("Speech recognition is not supported in this browser.");
      return false;
    }

    this.onResultCallback = onResult;
    this.onStateChangeCallback = onStateChange;
    this.onErrorCallback = onError;

    try {
      this.recognition.start();
      return true;
    } catch (err: any) {
      console.warn("Could not start recognition:", err);
      return false;
    }
  }

  public stop(): void {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (err) {
        console.warn("Error stopping recognition:", err);
      }
    }
    this.isListening = false;
  }
}

export class TextToSpeechManager {
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isSpeaking = false;
  private voices: SpeechSynthesisVoice[] = [];
  private onStateChangeCallback?: (isSpeaking: boolean, speakingId?: string) => void;
  private currentSpeakingMessageId?: string;

  constructor() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      this.loadVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        this.loadVoices();
      };
    }
  }

  private loadVoices(): void {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      this.voices = window.speechSynthesis.getVoices();
    }
  }

  public isSupported(): boolean {
    return typeof window !== "undefined" && "speechSynthesis" in window;
  }

  public getVoices(): SpeechSynthesisVoice[] {
    if (this.voices.length === 0 && typeof window !== "undefined" && "speechSynthesis" in window) {
      this.voices = window.speechSynthesis.getVoices();
    }
    return this.voices;
  }

  public speak(
    text: string,
    messageId: string,
    options: {
      voiceUri?: string;
      rate?: number;
      pitch?: number;
    } = {},
    onStateChange?: (isSpeaking: boolean, speakingId?: string) => void
  ): void {
    if (!this.isSupported()) return;

    // If currently speaking this message, toggle stop
    if (this.isSpeaking && this.currentSpeakingMessageId === messageId) {
      this.stop();
      return;
    }

    this.stop();

    this.onStateChangeCallback = onStateChange;
    this.currentSpeakingMessageId = messageId;

    // Clean markdown symbols for cleaner TTS narration
    const cleanText = text
      .replace(/```[\s\S]*?```/g, " [Code block omitted] ")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_~#]/g, "")
      .replace(/https?:\/\/\S+/g, "link")
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = options.rate ?? 1.0;
    utterance.pitch = options.pitch ?? 1.0;

    const availableVoices = this.getVoices();
    if (options.voiceUri) {
      const selectedVoice = availableVoices.find((v) => v.voiceURI === options.voiceUri);
      if (selectedVoice) utterance.voice = selectedVoice;
    } else {
      // Find a default English voice if possible
      const defaultVoice = availableVoices.find(
        (v) => (v.lang.startsWith("en") && v.name.includes("Natural")) || v.default
      );
      if (defaultVoice) utterance.voice = defaultVoice;
    }

    utterance.onstart = () => {
      this.isSpeaking = true;
      this.onStateChangeCallback?.(true, messageId);
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      this.currentSpeakingMessageId = undefined;
      this.onStateChangeCallback?.(false);
    };

    utterance.onerror = (e) => {
      console.warn("Speech synthesis error:", e);
      this.isSpeaking = false;
      this.currentSpeakingMessageId = undefined;
      this.onStateChangeCallback?.(false);
    };

    this.currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }

  public stop(): void {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.currentSpeakingMessageId = undefined;
      this.onStateChangeCallback?.(false);
    }
  }

  public getSpeakingState(): { isSpeaking: boolean; speakingId?: string } {
    return {
      isSpeaking: this.isSpeaking,
      speakingId: this.currentSpeakingMessageId,
    };
  }
}

export const voiceInputManager = new VoiceInputManager();
export const textToSpeechManager = new TextToSpeechManager();
