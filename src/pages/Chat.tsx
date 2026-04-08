import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Send, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { collection, query, onSnapshot, addDoc, orderBy, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

export default function Chat() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [messages, setMessages] = useState<any[]>([]);
    const [text, setText] = useState('');

    useEffect(() => {
        // Fetch real messages from Firestore (Shared demo room for simplicity)
        const q = query(collection(db, 'messages'), orderBy('timestamp', 'asc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const msgs = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                timestamp: doc.data().timestamp?.toDate().toISOString() || new Date().toISOString()
            }));
            setMessages(msgs);
        }, (error) => {
            console.error("Chat Error:", error);
        });

        return () => unsubscribe();
    }, []);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim() || !user) return;

        try {
            await addDoc(collection(db, 'messages'), {
                text,
                senderId: user.uid,
                senderName: user.displayName || 'User',
                timestamp: serverTimestamp()
            });
            setText('');
        } catch (err) {
            console.error("Send error:", err);
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-white min-h-[85vh] flex flex-col border-x border-gray-100 shadow-xl sm:mt-6 sm:rounded-3xl overflow-hidden relative z-10">
            <div className="bg-primary-600 text-white p-4 flex items-center justify-between shadow-md z-20">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate(-1)} className="p-2 hover:bg-primary-700 rounded-xl transition-colors"><ArrowLeft size={22} /></button>
                    <div>
                        <h2 className="font-bold text-lg leading-tight tracking-wide">Market Chat Support</h2>
                        <p className="text-xs text-primary-100 font-medium">● Real-time Sync Active</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 p-5 overflow-y-auto bg-[#f8fafc] flex flex-col gap-4">
                <div className="text-center my-4">
                    <span className="bg-gray-200 text-gray-500 font-bold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">Live Messages</span>
                </div>
                {messages.map(m => {
                    const isMe = m.senderId === user?.uid;
                    return (
                        <div key={m.id} className={`max-w-[80%] p-4 rounded-2xl shadow-sm ${isMe ? 'bg-primary-600 text-white self-end rounded-tr-sm' : 'bg-white border border-gray-100 text-gray-800 self-start rounded-tl-sm'}`}>
                            <p className="leading-relaxed font-medium">{m.text}</p>
                            <span className={`text-[10px] block mt-1.5 font-bold ${isMe ? 'text-primary-200 text-right' : 'text-gray-400'}`}>
                                {m.senderName} • {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    );
                })}
                {messages.length === 0 && (
                    <div className="text-center py-10 text-gray-400 italic">No messages yet. Start the conversation!</div>
                )}
            </div>

            <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100 flex gap-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                <input
                    type="text"
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="Type your real message..."
                    className="flex-1 bg-gray-100 border border-transparent focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500 rounded-full px-6 py-3.5 outline-none transition-all shadow-inner font-medium"
                />
                <button type="submit" disabled={!text.trim()} className="bg-primary-600 text-white w-14 h-14 flex items-center justify-center rounded-full hover:bg-primary-700 disabled:opacity-50 transition-all shadow-md active:scale-95">
                    <Send size={20} className="ml-1" />
                </button>
            </form>
        </div>
    );
}
