import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useCart } from '../../context/CartContext';
import { Star, MapPin, Tractor, ShoppingCart, MessageCircle, PhoneCall, ChevronLeft, TrendingUp, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { getLiveMarketPrice } from '../../utils/aiPricing';

export default function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();

    const [product, setProduct] = useState<any>(null);
    const [farmer, setFarmer] = useState<any>(null);
    const [livePrice, setLivePrice] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [qty, setQty] = useState(1);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                if (!id) return;
                const pSnap = await getDoc(doc(db, 'crops', id));
                if (pSnap.exists()) {
                    const data: any = { id: pSnap.id, ...pSnap.data() };
                    setProduct(data);

                    // Fetch live market benchmark
                    if (data.cropName) {
                        const lp = await getLiveMarketPrice(data.cropName);
                        setLivePrice(lp);
                    }

                    if (data.farmerId) {
                        const fSnap = await getDoc(doc(db, 'users', data.farmerId));
                        if (fSnap.exists()) setFarmer(fSnap.data());
                    }
                } else {
                    setProduct(null);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id]);

    if (loading) return <div className="p-20 flex justify-center"><div className="animate-spin w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full"></div></div>;
    if (!product) return <div className="p-20 text-center text-lg font-bold text-gray-500">Product mapping unavailable.</div>;

    const priceDiff = livePrice ? product.price - livePrice : 0;
    const priceStatus = priceDiff <= 0 ? 'Good Deal' : 'Premium';

    return (
        <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-primary-600 mb-6 font-medium transition-colors">
                <ChevronLeft size={20} /> Back to Marketplace
            </button>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col md:row gap-0">
                <div className="flex flex-col md:flex-row">
                    {/* Media */}
                    <div className="md:w-1/2 bg-gray-50 flex items-center justify-center p-8 border-b md:border-b-0 md:border-r border-gray-200 min-h-[400px]">
                        {product.imageUrl ? (
                            <img src={product.imageUrl} alt={product.cropName} className="rounded-2xl shadow-xl border border-white max-h-[500px] w-full object-cover" />
                        ) : (
                            <div className="text-gray-400 font-bold text-lg">No Image Display</div>
                        )}
                    </div>

                    {/* Information Panel */}
                    <div className="md:w-1/2 p-8 lg:p-12 flex flex-col">
                        <div>
                            <div className="flex justify-between items-start gap-4">
                                <h1 className="text-4xl font-black text-gray-900 leading-tight tracking-tight">{product.cropName}</h1>
                                <div className="bg-green-50 border border-green-200 text-green-700 px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-bold shadow-sm flex-shrink-0">
                                    <Star size={16} className="fill-current" /> {product.qualityScore}/10
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-3 mt-5 text-sm font-semibold">
                                <span className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg border border-gray-200">Available: {product.quantity} Kg</span>
                                <span className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg border border-gray-200">Size: {product.size || 'Medium'}</span>
                                <span className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg border border-gray-200">Freshness: {product.freshness || 'High'}</span>
                                {livePrice && (
                                    <span className="bg-primary-50 text-primary-700 px-3 py-1.5 rounded-lg border border-primary-200 flex items-center gap-1.5 font-bold animate-pulse">
                                        <TrendingUp size={14} /> Live Mandi Rate: ₹{livePrice}/kg
                                    </span>
                                )}
                            </div>

                            <div className="mt-8 border-y border-gray-100 py-6">
                                <div className="flex justify-between items-center mb-2">
                                    <p className="text-sm font-bold text-gray-500 uppercase tracking-widest leading-none">Farmer Pricing</p>
                                    {livePrice && (
                                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${priceDiff <= 0 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                            {priceStatus}
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-end gap-2">
                                    <p className="text-5xl font-black text-primary-600 tracking-tighter">₹{product.price}</p>
                                    <span className="text-gray-500 font-bold mb-2">/ per Kg</span>
                                </div>
                                {livePrice && priceDiff < 0 && (
                                    <p className="text-xs font-bold text-green-600 mt-2 flex items-center gap-1">
                                        <ShieldCheck size={14} /> You're saving ₹{Math.abs(priceDiff)}/kg compared to Mandi rates!
                                    </p>
                                )}
                            </div>

                            {/* Farmer Info Banner */}
                            {farmer ? (
                                <div className="mt-8 bg-gray-50 p-5 rounded-2xl border border-gray-200 flex items-center gap-4 transition-all hover:bg-gray-100">
                                    <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-200 text-primary-600">
                                        <Tractor size={24} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-bold text-gray-900 text-lg">{farmer.name}</p>
                                        <div className="flex items-center gap-3 mt-1 text-sm text-gray-600 font-medium">
                                            <span className="flex items-center gap-1"><MapPin size={14} className="text-primary-500" /> {farmer.district}, {farmer.state}</span>
                                            <span className="flex items-center gap-1 text-yellow-600"><Star size={14} className="fill-current" /> {farmer.rating}</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <button onClick={() => navigate('/chat')} className="bg-white border border-gray-300 p-2.5 rounded-lg hover:border-primary-500 hover:text-primary-600 transition-colors shadow-sm" title="Chat with Farmer"><MessageCircle size={18} /></button>
                                        <button className="bg-white border border-gray-300 p-2.5 rounded-lg hover:border-primary-500 hover:text-primary-600 transition-colors shadow-sm" title="Call Farmer" onClick={() => window.location.href = `tel:+91${farmer.phone}`}><PhoneCall size={18} /></button>
                                    </div>
                                </div>
                            ) : (
                                <p className="mt-8 text-gray-400 italic">Farmer information unavailable.</p>
                            )}
                        </div>

                        {/* Direct Ordering Component */}
                        <div className="mt-10 flex gap-4">
                            <div className="flex items-center bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
                                <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-5 py-4 font-bold text-lg text-gray-600 hover:bg-gray-200 transition-colors">-</button>
                                <div className="px-3 font-black text-xl w-14 text-center">{qty}</div>
                                <button onClick={() => setQty(Math.min(product.quantity, qty + 1))} className="px-5 py-4 font-bold text-lg text-gray-600 hover:bg-gray-200 transition-colors">+</button>
                            </div>
                            <button
                                onClick={() => {
                                    addToCart({ ...product, cropId: product.id, quantity: qty });
                                    toast.success(`Added ${qty}kg to your cart!`);
                                }}
                                className="flex-1 bg-primary-600 hover:bg-primary-700 active:bg-primary-800 text-white font-bold text-lg rounded-xl shadow-lg hover:shadow-xl transition-all flex justify-center items-center gap-3 outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                            >
                                <ShoppingCart size={24} /> Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
