import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { Gavel, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ReverseAuction() {
    const { userProfile } = useAuth();
    const [bids, setBids] = useState<any[]>([]);

    useEffect(() => {
        // Demo implementation
        if (userProfile) {
            setTimeout(() => {
                setBids([
                    { id: '1', cropName: 'Tomato', buyerName: 'Reliance Fresh', amount: 32, quantity: 50, status: 'pending' },
                    { id: '2', cropName: 'Onion', buyerName: 'BigBasket', amount: 45, quantity: 100, status: 'pending' },
                ]);
            }, 800);
        }
    }, [userProfile]);

    const handleAcceptBid = async (bidId: string) => {
        toast.success('Bid Accepted! Buyer will be notified.');
        setBids(bids.map(b => b.id === bidId ? { ...b, status: 'accepted' } : b));
    };

    return (
        <div className="py-8 max-w-5xl mx-auto px-4">
            <div className="flex items-center gap-3 mb-8 border-b border-gray-100 pb-4">
                <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                    <Gavel size={28} />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Active Bids (Reverse Auction)</h1>
                    <p className="text-gray-500 font-medium">Review and accept the highest bids from verified bulk buyers.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {bids.map((bid) => (
                    <div key={bid.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-1">New Bid</p>
                                <h3 className="text-xl font-bold text-gray-900">{bid.cropName} <span className="text-gray-500 font-normal">({bid.quantity}kg)</span></h3>
                                <p className="text-sm font-medium text-gray-600 mt-2">Buyer: <span className="text-gray-900 font-bold">{bid.buyerName}</span></p>
                            </div>
                            <div className="text-right">
                                <p className="text-3xl font-black text-gray-900">₹{bid.amount}<span className="text-lg font-normal text-gray-500">/kg</span></p>
                                <p className="text-sm font-bold text-green-600 border border-green-200 bg-green-50 px-2 py-0.5 rounded mt-2">+₹{bid.amount * bid.quantity} Total</p>
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-gray-100">
                            {bid.status === 'pending' ? (
                                <button
                                    onClick={() => handleAcceptBid(bid.id)}
                                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all shadow-sm flex justify-center items-center gap-2"
                                >
                                    Accept Bid
                                </button>
                            ) : (
                                <button disabled className="w-full bg-green-50 text-green-700 font-bold py-3 rounded-xl border border-green-200 flex justify-center items-center gap-2">
                                    <CheckCircle size={20} /> Bid Accepted
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
