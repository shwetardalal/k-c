import { useNavigate } from 'react-router-dom';
import { Sprout, ShieldCheck, TrendingUp, Bot, Users, Star, ArrowRight, Globe } from 'lucide-react';

const features = [
    { icon: <TrendingUp className="text-primary-600" size={28} />, title: 'Live Mandi Prices', desc: 'AI-powered real-time market price data for every crop.' },
    { icon: <Bot className="text-indigo-600" size={28} />, title: 'AI Crop Detection', desc: 'Upload a photo — our Vision AI automatically identifies the crop.' },
    { icon: <ShieldCheck className="text-green-600" size={28} />, title: 'Verified Listings', desc: 'Every crop listing is quality-scored and farmer-verified.' },
    { icon: <Users className="text-orange-500" size={28} />, title: 'Direct Farm-to-Market', desc: 'Connect farmers and buyers without middlemen.' },
    { icon: <Globe className="text-blue-500" size={28} />, title: 'Multi-Language', desc: 'Available in English and Kannada for local farmers.' },
    { icon: <Star className="text-yellow-500" size={28} />, title: 'Dual Role Access', desc: 'One account — switch between Farmer and Buyer anytime.' },
];

const stats = [
    { value: '10,000+', label: 'Farmers' },
    { value: '₹2.5Cr+', label: 'Traded Daily' },
    { value: '500+', label: 'Buyers' },
    { value: '99%', label: 'Trust Rate' },
];

export default function LandingPage() {
    const navigate = useNavigate();
    return (
        <div className="flex flex-col min-h-screen">
            {/* Hero */}
            <section className="relative overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-emerald-600 text-white py-24 px-4">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5" />
                <div className="relative max-w-5xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-bold mb-6 border border-white/20">
                        <Sprout size={16} /> India's Smartest Agricultural Marketplace
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-6 leading-none">
                        Kisan<span className="text-yellow-300">Connect</span>
                    </h1>
                    <p className="text-xl md:text-2xl text-white/80 max-w-2xl mx-auto font-medium leading-relaxed mb-10">
                        Real-time crop listings. AI-verified quality. Direct to market.<br />
                        One platform for <strong className="text-white">Farmers</strong> and <strong className="text-white">Buyers</strong>.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button
                            onClick={() => navigate('/login')}
                            className="bg-white text-primary-700 font-black px-10 py-5 rounded-2xl text-lg hover:bg-primary-50 transition-all shadow-2xl hover:shadow-primary-900/30 active:scale-95 flex items-center gap-2 justify-center"
                        >
                            Get Started Free <ArrowRight size={20} />
                        </button>
                        <button
                            onClick={() => navigate('/buyer')}
                            className="bg-white/10 backdrop-blur-sm border border-white/30 text-white font-bold px-10 py-5 rounded-2xl text-lg hover:bg-white/20 transition-all flex items-center gap-2 justify-center"
                        >
                            Browse Marketplace
                        </button>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="bg-white border-b border-gray-100 py-10 px-4">
                <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                    {stats.map(s => (
                        <div key={s.label} className="p-4">
                            <p className="text-3xl font-black text-primary-600">{s.value}</p>
                            <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">{s.label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section className="py-20 px-4 bg-gray-50">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-14">
                        <h2 className="text-4xl font-black text-gray-900 tracking-tight">Everything you need to trade smarter</h2>
                        <p className="text-gray-500 mt-3 text-lg font-medium">Powered by AI, built for Bharat.</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map(f => (
                            <div key={f.title} className="bg-white p-7 rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all group">
                                <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                    {f.icon}
                                </div>
                                <h3 className="font-black text-gray-900 text-lg mb-2">{f.title}</h3>
                                <p className="text-gray-500 text-sm font-medium leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Dual Role CTA */}
            <section className="py-20 px-4 bg-white">
                <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
                    <div className="bg-gradient-to-br from-primary-50 to-emerald-50 border border-primary-100 p-8 rounded-3xl shadow-sm">
                        <div className="text-5xl mb-4">🌾</div>
                        <h3 className="text-2xl font-black text-gray-900 mb-2">I'm a Farmer</h3>
                        <p className="text-gray-600 font-medium mb-5">Upload crops, get AI pricing, sell directly to buyers.</p>
                        <button onClick={() => navigate('/login')} className="bg-primary-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-primary-700 transition-all flex items-center gap-2">
                            Start Selling <ArrowRight size={18} />
                        </button>
                    </div>
                    <div className="bg-gradient-to-br from-orange-50 to-yellow-50 border border-orange-100 p-8 rounded-3xl shadow-sm">
                        <div className="text-5xl mb-4">🛒</div>
                        <h3 className="text-2xl font-black text-gray-900 mb-2">I'm a Buyer</h3>
                        <p className="text-gray-600 font-medium mb-5">Browse verified fresh crops, compare prices, buy in bulk.</p>
                        <button onClick={() => navigate('/login')} className="bg-orange-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-orange-600 transition-all flex items-center gap-2">
                            Browse Market <ArrowRight size={18} />
                        </button>
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="bg-gradient-to-br from-primary-700 to-emerald-600 py-16 px-4 text-white text-center">
                <h2 className="text-4xl font-black tracking-tight mb-4">Ready to transform how India buys and sells crops?</h2>
                <p className="text-white/80 text-lg mb-8 font-medium">Join thousands of farmers and buyers already on KisanConnect.</p>
                <button
                    onClick={() => navigate('/login')}
                    className="bg-white text-primary-700 px-10 py-5 rounded-2xl font-black text-lg hover:bg-primary-50 transition-all shadow-xl active:scale-95 inline-flex items-center gap-2"
                >
                    Create Free Account <ArrowRight size={20} />
                </button>
            </section>
        </div>
    );
}
