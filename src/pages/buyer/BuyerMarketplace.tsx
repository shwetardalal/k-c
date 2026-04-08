import { useEffect, useState } from 'react';
import { db } from '../../firebase';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { useCart } from '../../context/CartContext';
import { Search, Filter, ShoppingCart, Star, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { getLiveMarketPrice } from '../../utils/aiPricing';

export default function BuyerMarketplace() {
    console.log("BuyerMarketplace component mounting...");
    const [crops, setCrops] = useState<any[]>([]);
    const [livePrices, setLivePrices] = useState<Record<string, number>>({});
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const { addToCart, items } = useCart();
    const navigate = useNavigate();

    useEffect(() => {
        console.log("Starting Marketplace Real-time Sync with Live Price Integration...");

        let isMounted = true;

        const q = query(collection(db, 'crops'));
        const unsubscribe = onSnapshot(q, async (snapshot) => {
            console.log(`Real-time Sync Update: ${snapshot.size} crops detected.`);

            const cropsData = snapshot.docs.map(doc => {
                const data = doc.data();
                let finalDate = new Date(0);
                if (data.createdAt) {
                    if (typeof data.createdAt.toDate === 'function') finalDate = data.createdAt.toDate();
                    else if (data.createdAt.seconds) finalDate = new Date(data.createdAt.seconds * 1000);
                    else finalDate = new Date(data.createdAt);
                }

                return {
                    id: doc.id,
                    ...data,
                    sortDate: finalDate
                };
            });

            cropsData.sort((a, b) => b.sortDate.getTime() - a.sortDate.getTime());

            if (isMounted) {
                setCrops(cropsData);
                setLoading(false);

                // Fetch live prices for unique crops found in marketplace
                const uniqueCrops = Array.from(new Set(cropsData.map(c => c.cropName?.toLowerCase().trim()).filter(Boolean)));
                for (const name of uniqueCrops) {
                    if (name && !livePrices[name]) {
                        getLiveMarketPrice(name).then(price => {
                            if (price && isMounted) {
                                setLivePrices(prev => ({ ...prev, [name]: price }));
                            }
                        });
                    }
                }
            }
        }, (error) => {
            console.error("onSnapshot Error:", error);
            if (isMounted) setLoading(false);
        });

        return () => {
            isMounted = false;
            unsubscribe();
        };
    }, []);

    const handleAddCart = (crop: any) => {
        addToCart({
            cropId: crop.id,
            cropName: crop.cropName,
            farmerId: crop.farmerId || 'unknown',
            price: crop.price,
            quantity: 1,
            imageUrl: crop.imageUrl
        });
        toast.success(`${crop.cropName} added to cart!`);
    };

    const filtered = crops.filter(c =>
        c.cropName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.farmerName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    const cartItemCount = items.reduce((acc, item) => acc + item.quantity, 0);

    return (
        <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
                <div className="w-full md:w-1/2 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search crops, regions, or farmers..."
                        className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary-500 shadow-sm outline-none transition-all text-gray-800 bg-white"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex gap-3 w-full md:w-auto">
                    <button className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white border border-gray-200 px-6 py-4 rounded-2xl hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm font-bold text-gray-700">
                        <Filter size={20} /> Filters
                    </button>
                    <button onClick={() => navigate('/buyer/cart')} className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-primary-600 shadow-sm hover:shadow-md px-6 py-4 rounded-2xl text-white hover:bg-primary-700 transition-all font-bold relative active:scale-95">
                        <ShoppingCart size={20} /> View Cart
                        {cartItemCount > 0 && (
                            <span className="absolute -top-2 -right-2 bg-red-500 text-white min-w-6 h-6 px-1 flex items-center justify-center rounded-full text-xs font-black ring-2 ring-white shadow-sm">
                                {cartItemCount}
                            </span>
                        )}
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => <div key={i} className="h-72 bg-gray-200 animate-pulse rounded-2xl"></div>)}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filtered.map(crop => {
                        const marketPrice = livePrices[crop.cropName?.toLowerCase().trim()];
                        return (
                            <div key={crop.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-xl transition-all group flex flex-col">
                                <div
                                    className="relative h-50 bg-gray-50 cursor-pointer overflow-hidden border-b border-gray-100 p-1"
                                    onClick={() => navigate(`/buyer/product/${crop.id}`)}
                                >
                                    {crop.imageUrl ? (
                                        <img src={crop.imageUrl} alt={crop.cropName} className="w-full h-full object-cover rounded-t-xl group-hover:scale-110 transition-transform duration-700 ease-out" />
                                    ) : (
                                        <div className="w-full h-full flex justify-center items-center text-gray-400 bg-green-50/50 rounded-t-xl text-xs font-bold">IMAGE DISPLAY</div>
                                    )}
                                    <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-black flex items-center gap-1 shadow-sm border border-gray-100">
                                        <Star size={12} className="text-yellow-500 fill-current" /> {crop.qualityScore || 0}/10
                                    </div>
                                    {marketPrice && (
                                        <div className="absolute bottom-3 left-3 bg-primary-600 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1.5 shadow-lg animate-bounce">
                                            <TrendingUp size={12} /> Live Market: ₹{marketPrice}
                                        </div>
                                    )}
                                </div>

                                <div className="p-5 flex-grow flex flex-col justify-between">
                                    <div>
                                        <h3 className="font-bold text-gray-900 text-lg hover:text-primary-600 transition-colors cursor-pointer" onClick={() => navigate(`/buyer/product/${crop.id}`)}>{crop.cropName}</h3>
                                        <div className="flex items-center text-[10px] text-gray-500 mt-1 gap-2 font-bold uppercase tracking-wider">
                                            <span>Stock: {crop.quantity} Kg</span>
                                            <span>•</span>
                                            <span>{crop.farmerName || 'Farmer'}</span>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-4">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-tighter mb-0.5">Farmer Price</span>
                                            <p className="text-2xl font-black text-primary-600 tracking-tight leading-none">₹{crop.price}</p>
                                        </div>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleAddCart(crop); }}
                                            title="Add to Cart"
                                            className="bg-primary-50 text-primary-700 hover:bg-primary-600 hover:text-white p-3 rounded-xl transition-all shadow-sm active:scale-95 border border-primary-100 hover:border-primary-600"
                                        >
                                            <ShoppingCart size={22} className="fill-current" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                    {filtered.length === 0 && (
                        <div className="col-span-full flex flex-col items-center justify-center py-32 bg-white rounded-3xl border border-gray-100 border-dashed text-gray-500 text-lg font-medium shadow-sm">
                            <ShoppingCart size={48} className="text-gray-300 mb-4" />
                            Marketplace is empty right now. Active Listings: {crops.length}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
