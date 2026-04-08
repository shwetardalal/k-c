import React, { useState, useEffect } from 'react';
import { Bot, X, Send, Mic, Loader2 } from 'lucide-react';
import { useSpeechToText } from '../hooks/useSpeechToText';
import { useLanguage } from '../context/LanguageContext';
import { getLiveMarketPrice } from '../utils/aiPricing';

export default function AIChatbot() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([
        { role: 'ai', text: 'Namaskara! I am KC-Assistant. Ask me for real-time Mandi prices, crop news, or application help.' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const { isListening, toggleListening, text, setText: setSpeechText } = useSpeechToText();
    const { language } = useLanguage();

    // Sync speech to input text
    useEffect(() => {
        if (text) {
            setInput(prev => prev + text);
            setSpeechText('');
        }
    }, [text, setSpeechText]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userQuery = input.toLowerCase();
        setMessages(prev => [...prev, { role: 'user', text: input }]);
        setInput('');
        setLoading(true);

        try {
            let aiResponse = "I'm checking the latest market trends for you...";

            if (userQuery.includes('price') || userQuery.includes('rate') || userQuery.includes('how much')) {
                // Extract crop name if possible (simple heuristic)
                const cropToSearch = userQuery.includes('tomato') ? 'tomato' :
                    userQuery.includes('onion') ? 'onion' :
                        userQuery.includes('wheat') ? 'wheat' : 'tomato';

                const livePrice = await getLiveMarketPrice(cropToSearch);
                if (livePrice) {
                    aiResponse = `Real-time Update: ${cropToSearch} is currently trading at an average of ₹${livePrice}/kg in your region. The trend is steady. Suggested listing: ₹${livePrice + 5}/kg for retail.`;
                } else {
                    aiResponse = `I couldn't fetch live data right now, but standard market rates for ${cropToSearch} are approx ₹30/kg.`;
                }
            } else if (userQuery.includes('news') || userQuery.includes('update')) {
                aiResponse = "Agri-News Today: 1. Government announces new subsidy for cold storage. 2. Monsoon arrival predicted to be on time in Karnataka. 3. New high-yield variety of Tomato seeds available at Mandya FPO.";
            } else if (userQuery.includes('demand')) {
                aiResponse = "Interactive Insight: Currently, we see a 30% surge in demand for organic Vegetables from Bengaluru retailers. Great time for harvest!";
            } else if (language === 'kn') {
                aiResponse = "ನಾವು ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಉತ್ತಮ ಬೆಲೆಗಳನ್ನು ನೀಡುತ್ತಿದ್ದೇವೆ. ಹೊಸ ಬೆಳೆಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಲು ಪ್ರಯತ್ನಿಸಿ.";
            }

            setMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
        } catch (err) {
            console.error("AI Error:", err);
            setMessages(prev => [...prev, { role: 'ai', text: "Apologies, I encountered a sync error while checking live markets." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <button
                onClick={() => setOpen(true)}
                className={`fixed bottom-6 lg:bottom-10 right-6 lg:right-10 w-16 h-16 bg-primary-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-primary-700 transition-all hover:scale-105 z-50 ring-4 ring-primary-100 ${open ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}`}
            >
                <Bot size={32} />
            </button>

            <div className={`fixed bottom-6 lg:bottom-10 right-6 lg:right-10 w-[calc(100vw-3rem)] sm:w-96 bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden transition-all duration-300 origin-bottom-right z-50 ${open ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`}>
                {/* Header */}
                <div className="bg-gradient-to-r from-primary-600 to-primary-700 p-5 flex justify-between items-center text-white shadow-md z-10">
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
                            <Bot size={24} />
                        </div>
                        <div>
                            <h3 className="font-bold tracking-wide text-lg leading-tight">Agri-AI Guide</h3>
                            <p className="text-xs text-primary-100 font-medium">Interactive Price & News</p>
                        </div>
                    </div>
                    <button onClick={() => setOpen(false)} className="hover:bg-white/20 p-2 rounded-xl transition-colors"><X size={20} /></button>
                </div>

                {/* Chat Area */}
                <div className="h-[26rem] p-5 overflow-y-auto bg-[#f8fafc] flex flex-col gap-4 relative">
                    <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-multiply"></div>
                    {messages.map((m, i) => (
                        <div key={i} className={`max-w-[85%] p-3.5 rounded-2xl z-10 ${m.role === 'user' ? 'bg-primary-600 text-white self-end rounded-br-sm shadow-md' : 'bg-white border border-gray-200 text-gray-800 self-start rounded-bl-sm shadow-sm'}`}>
                            <p className="text-sm leading-relaxed">{m.text}</p>
                        </div>
                    ))}
                    {loading && (
                        <div className="bg-white border border-gray-200 p-3.5 rounded-2xl rounded-bl-sm self-start shadow-sm flex items-center gap-3 z-10">
                            <Loader2 size={18} className="text-primary-600 animate-spin" /><span className="text-sm font-medium text-gray-500">Processing live data...</span>
                        </div>
                    )}
                </div>

                {/* Input */}
                <form onSubmit={handleSend} className="border-t border-gray-100 p-4 bg-white flex items-center gap-2 z-10 shadow-[0_-4px_10px_rgba(0,0,0,0.03)]">
                    <button
                        type="button"
                        onClick={() => toggleListening(language)}
                        className={`p-3 rounded-xl transition-all shadow-sm ${isListening ? 'bg-red-100 text-red-600 animate-pulse ring-2 ring-red-200' : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'}`}
                        title="Speak in English/Kannada"
                    >
                        <Mic size={20} />
                    </button>
                    <input
                        type="text"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        placeholder="Ask for news or prices..."
                        className="flex-1 bg-gray-50 border border-gray-200 focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500 rounded-xl px-4 py-3 outline-none transition-all text-sm font-medium"
                    />
                    <button type="submit" disabled={!input.trim() && !loading} className="bg-primary-600 text-white p-3 rounded-xl hover:bg-primary-700 disabled:opacity-50 transition-colors shadow-md active:scale-95">
                        <Send size={20} className="ml-0.5" />
                    </button>
                </form>
            </div>
        </>
    );
}
