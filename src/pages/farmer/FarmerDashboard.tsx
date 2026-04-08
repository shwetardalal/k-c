import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { IndianRupee, Sprout, ShoppingBag, TrendingUp, PlusCircle } from 'lucide-react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';

export default function FarmerDashboard() {
    const { user, userProfile } = useAuth();
    const navigate = useNavigate();

    const [stats, setStats] = useState({ revenue: 0, activeListings: 0, orders: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        // Query active listings for this farmer
        const qCrops = query(
            collection(db, 'crops'),
            where('farmerId', '==', user.uid)
        );

        const unsubscribe = onSnapshot(qCrops, (snapshot) => {
            const active = snapshot.docs.filter(d => d.data().status === 'active').length;
            // For now, revenue and orders are placeholders until 'orders' collection is populated
            setStats(prev => ({
                ...prev,
                activeListings: active,
                revenue: 0,
                orders: 0
            }));
            setLoading(false);
        }, (error) => {
            console.error("Farmer Stats Error:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    return (
        <div className="py-6 sm:py-8 space-y-8">

            {/* Header section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Farmer Dashboard</h1>
                    <p className="text-gray-500 mt-1 font-medium">Welcome back, {userProfile?.name || 'Farmer'}!</p>
                </div>
                <button
                    onClick={() => navigate('/farmer/upload')}
                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-5 py-3 rounded-xl font-semibold shadow-md transition-all active:scale-[0.98] outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                >
                    <PlusCircle size={20} />
                    <span>Upload New Crop</span>
                </button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                <StatsCard icon={<IndianRupee />} label="Total Revenue" value={`₹${stats.revenue.toLocaleString()}`} color="bg-green-100 text-green-700" loading={loading} />
                <StatsCard icon={<Sprout />} label="Active Listings" value={stats.activeListings} color="bg-blue-100 text-blue-700" loading={loading} />
                <StatsCard icon={<ShoppingBag />} label="Total Orders" value={stats.orders} color="bg-orange-100 text-orange-700" loading={loading} />
                <StatsCard icon={<TrendingUp />} label="Demand Score" value="High" color="bg-purple-100 text-purple-700" loading={loading} />
            </div>

            {/* Government Schemes & Insights placeholder */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 xl:p-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2"><TrendingUp size={24} className="text-gray-400" /> Market Demand Insights</h2>
                    <div className="space-y-4">
                        <div className="p-5 rounded-xl border border-primary-100 bg-primary-50 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 flex h-full bg-primary-400"></div>
                            <p className="font-semibold text-primary-800 text-lg">🍅 Tomatoes are in high demand!</p>
                            <p className="text-sm text-primary-700 mt-1">Average market rate currently at ₹30/kg. Good time to list your harvest.</p>
                        </div>
                        <div className="p-5 rounded-xl border border-gray-200 bg-gray-50">
                            <p className="font-semibold text-gray-800 text-lg">🧅 Onion supply is high</p>
                            <p className="text-sm text-gray-600 mt-1">Consider storing if you can afford to, prices may dip this week.</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 xl:p-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Govt. Schemes & Subsidies</h2>
                    <div className="space-y-4 overflow-y-auto max-h-72 pr-2">
                        <div className="p-5 rounded-xl border border-gray-100 hover:border-primary-300 hover:shadow-sm transition-all cursor-pointer group">
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="font-bold text-gray-900 group-hover:text-primary-600 transition-colors">PM-KISAN Samman Nidhi</h3>
                                <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-md font-bold">Active</span>
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-2">Direct income support of ₹6,000 per year for eligible farmer families across the country.</p>
                        </div>
                        <div className="p-5 rounded-xl border border-gray-100 hover:border-primary-300 hover:shadow-sm transition-all cursor-pointer group">
                            <h3 className="font-bold text-gray-900 mb-1 group-hover:text-primary-600 transition-colors">Crop Insurance (PMFBY)</h3>
                            <p className="text-sm text-gray-600 line-clamp-2">Get comprehensive insurance cover against failure of the crop helping in stabilizing the income of farmers.</p>
                        </div>
                        <div className="p-5 rounded-xl border border-gray-100 hover:border-primary-300 hover:shadow-sm transition-all cursor-pointer group">
                            <h3 className="font-bold text-gray-900 mb-1 group-hover:text-primary-600 transition-colors">Kisan Credit Card (KCC)</h3>
                            <p className="text-sm text-gray-600 line-clamp-2">Timely and adequate credit support under a single window scheme for agricultural operations.</p>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
}

function StatsCard({ icon, label, value, color, loading }: { icon: React.ReactNode, label: string, value: string | number, color: string, loading: boolean }) {
    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-5 transition-all hover:shadow-md hover:-translate-y-1">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center ${color}`}>
                {icon}
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500 tracking-wide">{label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1 font-mono tracking-tight">
                    {loading ? <span className="inline-block w-16 h-6 bg-gray-200 animate-pulse rounded"></span> : value}
                </p>
            </div>
        </div>
    );
}
