import { useState, useCallback, useEffect } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface VoiceSearchProps {
  onResult: (transcript: string) => void;
  className?: string;
}

// Minimal typings to avoid "any" usage
interface SpeechRecognitionErrorEvent {
  error: string;
}
interface SpeechRecognitionResultItem {
  transcript: string;
}
type SpeechRecognitionResult = SpeechRecognitionResultItem[];
interface SpeechRecognitionEvent {
  results: SpeechRecognitionResult[];
}
interface ISpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
}
type SpeechRecognitionConstructor = new () => ISpeechRecognition;

// Check if browser supports SpeechRecognition
const SpeechRecognition: SpeechRecognitionConstructor | null =
  typeof window !== 'undefined'
    ? (
        window as unknown as {
          SpeechRecognition?: SpeechRecognitionConstructor;
          webkitSpeechRecognition?: SpeechRecognitionConstructor;
        }
      ).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: SpeechRecognitionConstructor })
        .webkitSpeechRecognition ||
      null
    : null;

const VoiceSearch = ({ onResult, className }: VoiceSearchProps) => {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    setIsSupported(!!SpeechRecognition);
  }, []);

  const startListening = useCallback(() => {
    if (!SpeechRecognition) {
      toast.error('Seu navegador não suporta busca por voz');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'pt-BR';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      toast.info('Fale o nome da empresa...', { duration: 2000 });
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
      toast.success(`Buscando: "${transcript}"`);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);

      if (event.error === 'not-allowed') {
        toast.error('Permissão de microfone negada');
      } else if (event.error === 'no-speech') {
        toast.info('Nenhuma fala detectada');
      } else {
        toast.error('Erro na busca por voz');
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  }, [onResult]);

  if (!isSupported) {
    return null;
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={startListening}
      disabled={isListening}
      className={cn(
        'h-9 w-9 rounded-full transition-all',
        isListening
          ? 'bg-primary/20 text-primary animate-pulse'
          : 'text-muted-foreground hover:text-primary hover:bg-primary/10',
        className,
      )}
      title="Busca por voz"
    >
      {isListening ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
    </Button>
  );
};

export default VoiceSearch;
