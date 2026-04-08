import { useState, useEffect } from 'react';

export const useSpeechToText = () => {
    const [text, setText] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [error, setError] = useState('');

    let recognition: any = null;

    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = 'en-US';

            recognition.onresult = (event: any) => {
                let currentTranscript = '';
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        currentTranscript += transcript + ' ';
                    }
                }
                if (currentTranscript) {
                    setText(prev => prev + currentTranscript);
                }
            };

            recognition.onerror = (event: any) => setError(event.error);
        } else {
            setError('Speech recognition not supported in this browser.');
        }

        return () => {
            if (recognition) recognition.stop();
        };
    }, []);

    const toggleListening = (lang: 'en' | 'kn' = 'en') => {
        if (!recognition) return;
        if (isListening) {
            recognition.stop();
            setIsListening(false);
        } else {
            recognition.lang = lang === 'kn' ? 'kn-IN' : 'en-US';
            recognition.start();
            setIsListening(true);
            setError('');
        }
    };

    return { text, isListening, toggleListening, error, setText };
};
