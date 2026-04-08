import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Globe, Tractor, ShoppingBasket, ArrowLeftRight, ChevronLeft, Store } from 'lucide-react';

export default function Navbar() {
    const { user, userProfile, activeRole, logout, switchRole } = useAuth();
    const { language, setLanguage, t } = useLanguage();
    const navigate = useNavigate();
    const location = useLocation();
    const isRoot = location.pathname === '/' || location.pathname === '/landing';
    const [showLangMenu, setShowLangMenu] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const handleSwitchRole = () => {
        if (!userProfile?.roles) return;
        const otherRole = activeRole === 'farmer' ? 'buyer' : 'farmer';
        if (userProfile.roles.includes(otherRole)) {
            switchRole(otherRole);
            navigate(otherRole === 'farmer' ? '/farmer' : '/buyer');
        } else {
            // Single-role user — navigate anyway (open access)
            navigate(activeRole === 'farmer' ? '/buyer' : '/farmer');
        }
    };

    const hasBothRoles = userProfile?.roles && userProfile.roles.length >= 2;

    return (
        <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    {/* Back button + Logo */}
                    <div className="flex items-center gap-2">
                        {/* Back button — hide on root/landing */}
                        {!isRoot && (
                            <button
                                onClick={() => navigate(-1)}
                                className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                title="Go back"
                            >
                                <ChevronLeft size={20} />
                            </button>
                        )}

                        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
                            <div className="w-10 h-10 bg-primary-600 text-white rounded-xl flex items-center justify-center font-black text-base shadow-sm">
                                KC
                            </div>
                            <span className="font-black text-xl text-gray-900 tracking-tight hidden sm:block">
                                KisanConnect
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        {/* Marketplace quick-link */}
                        <button
                            onClick={() => navigate('/buyer')}
                            className="hidden md:flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-gray-700 hover:bg-primary-50 hover:text-primary-700 border border-gray-100 transition-all"
                        >
                            <Store size={16} />
                            Marketplace
                        </button>
                        {/* Language Toggle */}
                        <div className="relative">
                            <button
                                onClick={() => setShowLangMenu(!showLangMenu)}
                                onBlur={() => setTimeout(() => setShowLangMenu(false), 200)}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                            >
                                <Globe size={16} className="text-primary-600" />
                                <span className="hidden sm:block text-xs font-bold">{language === 'en' ? 'EN' : 'ಕನ್ನಡ'}</span>
                            </button>

                            {showLangMenu && (
                                <div className="absolute right-0 mt-2 w-32 bg-white rounded-xl shadow-xl py-2 border border-gray-100 z-50">
                                    <button onClick={() => { setLanguage('en'); setShowLangMenu(false); }}
                                        className={`w-full text-left px-4 py-2 text-sm transition-colors ${language === 'en' ? 'bg-primary-50 text-primary-700 font-bold' : 'text-gray-700 hover:bg-gray-50'}`}>
                                        English
                                    </button>
                                    <button onClick={() => { setLanguage('kn'); setShowLangMenu(false); }}
                                        className={`w-full text-left px-4 py-2 text-sm transition-colors ${language === 'kn' ? 'bg-primary-50 text-primary-700 font-bold' : 'text-gray-700 hover:bg-gray-50'}`}>
                                        ಕನ್ನಡ
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Not logged in → show Login button */}
                        {!user && (
                            <button
                                onClick={() => navigate('/login')}
                                className="bg-primary-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-primary-700 transition-all shadow-sm active:scale-95"
                            >
                                Login / Sign Up
                            </button>
                        )}

                        {/* Logged in → show profile + role actions */}
                        {userProfile && (
                            <div className="flex items-center gap-2 ml-1 border-l border-gray-100 pl-3">
                                {/* Role badge */}
                                <div className="hidden md:flex items-center gap-2">
                                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-widest ${activeRole === 'farmer' ? 'bg-primary-50 text-primary-700 border border-primary-100' : 'bg-orange-50 text-orange-700 border border-orange-100'}`}>
                                        {activeRole === 'farmer' ? <Tractor size={14} /> : <ShoppingBasket size={14} />}
                                        {userProfile.name?.split(' ')[0]} · {activeRole}
                                    </div>
                                </div>

                                {/* Switch Role — show if user has both roles OR allow switching anyway */}
                                <button
                                    onClick={handleSwitchRole}
                                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wide transition-all border ${hasBothRoles ? 'bg-primary-600 text-white hover:bg-primary-700 border-primary-600' : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border-gray-200'}`}
                                    title={`Switch to ${activeRole === 'farmer' ? 'Buyer' : 'Farmer'} View`}
                                >
                                    <ArrowLeftRight size={14} />
                                    <span className="hidden sm:block">{activeRole === 'farmer' ? 'Buyer View' : 'Farmer View'}</span>
                                </button>

                                {/* Logout */}
                                <button
                                    onClick={handleLogout}
                                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    title={t('logout')}
                                >
                                    <LogOut size={18} />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
