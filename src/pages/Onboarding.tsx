import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Tractor, ShoppingBasket, CheckCircle2 } from 'lucide-react';

export default function Onboarding() {
    const { user, refreshProfile, userProfile } = useAuth();
    const navigate = useNavigate();

    const [roles, setRoles] = useState<UserRole[]>([]);
    const [formData, setFormData] = useState({
        name: '',
        state: '',
        district: '',
        pincode: '',
        fullAddress: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (userProfile && userProfile.roles && userProfile.roles.length > 0) {
            if (userProfile.roles.includes('farmer')) navigate('/farmer');
            else navigate('/buyer');
        }
    }, [userProfile, navigate]);

    const toggleRole = (r: UserRole) => {
        setRoles(prev => prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r]);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        if (roles.length === 0) {
            toast.error('Please select at least one role (Farmer or Buyer)');
            return;
        }

        setLoading(true);
        try {
            await setDoc(doc(db, 'users', user.uid), {
                uid: user.uid,
                roles,                          // array of roles
                role: roles[0],                 // primary role (backward compat)
                phone: user.phoneNumber || '',
                ...formData,
                rating: 0,
                createdAt: new Date().toISOString()
            });

            await refreshProfile();
            toast.success('Profile setup complete!');
            if (roles.includes('farmer')) navigate('/farmer');
            else navigate('/buyer');
        } catch (error: any) {
            console.error('Onboarding Error:', error);
            toast.error(error.message || 'Error saving profile');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-emerald-50 flex items-center justify-center p-4">
            <div className="max-w-2xl w-full">
                <div className="bg-white p-8 rounded-3xl shadow-2xl border border-gray-100">
                    <div className="text-center mb-8">
                        <div className="text-4xl mb-2">🌾</div>
                        <h2 className="text-3xl font-black text-gray-900">Complete Your Profile</h2>
                        <p className="mt-2 text-sm text-gray-500 font-medium">You can select both roles — switch anytime!</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">

                        {/* Role Selection — Multi-Select */}
                        <div>
                            <label className="block text-sm font-black text-gray-700 mb-3 uppercase tracking-widest text-center">Select Your Role(s)</label>
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    type="button"
                                    onClick={() => toggleRole('farmer')}
                                    className={`relative p-6 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-3 ${roles.includes('farmer') ? 'border-primary-600 bg-primary-50 text-primary-700 shadow-inner' : 'border-gray-200 bg-gray-50 hover:border-gray-300 text-gray-600'}`}
                                >
                                    {roles.includes('farmer') && <CheckCircle2 size={20} className="absolute top-3 right-3 text-primary-600" />}
                                    <Tractor size={40} className={roles.includes('farmer') ? 'text-primary-600' : 'text-gray-400'} />
                                    <span className="font-black text-lg">Farmer</span>
                                    <span className="text-xs text-center px-2 opacity-80">Sell crops, set pricing.</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => toggleRole('buyer')}
                                    className={`relative p-6 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-3 ${roles.includes('buyer') ? 'border-orange-500 bg-orange-50 text-orange-700 shadow-inner' : 'border-gray-200 bg-gray-50 hover:border-gray-300 text-gray-600'}`}
                                >
                                    {roles.includes('buyer') && <CheckCircle2 size={20} className="absolute top-3 right-3 text-orange-600" />}
                                    <ShoppingBasket size={40} className={roles.includes('buyer') ? 'text-orange-500' : 'text-gray-400'} />
                                    <span className="font-black text-lg">Buyer</span>
                                    <span className="text-xs text-center px-2 opacity-80">Browse crops, buy wholesale.</span>
                                </button>
                            </div>
                            {roles.length === 2 && (
                                <p className="mt-3 text-center text-sm font-bold text-primary-600 bg-primary-50 py-2 rounded-xl border border-primary-100">
                                    ✅ Both roles selected — you can switch anytime from the Navbar!
                                </p>
                            )}
                        </div>

                        <hr className="my-6 border-gray-100" />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="md:col-span-2">
                                <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-1">Full Name</label>
                                <input name="name" type="text" required value={formData.name} onChange={handleChange}
                                    className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold bg-gray-50 focus:bg-white transition-all"
                                    placeholder="Your Name or Farm Name" />
                            </div>

                            <div>
                                <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-1">State</label>
                                <input name="state" type="text" required value={formData.state} onChange={handleChange}
                                    className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold bg-gray-50 focus:bg-white transition-all"
                                    placeholder="Karnataka" />
                            </div>

                            <div>
                                <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-1">District</label>
                                <input name="district" type="text" required value={formData.district} onChange={handleChange}
                                    className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold bg-gray-50 focus:bg-white transition-all"
                                    placeholder="Bangalore Urban" />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-1">Pincode</label>
                                <input name="pincode" type="text" required value={formData.pincode} onChange={handleChange}
                                    className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold bg-gray-50 focus:bg-white transition-all"
                                    placeholder="560001" />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-1">Address</label>
                                <textarea name="fullAddress" required value={formData.fullAddress} onChange={handleChange} rows={2}
                                    className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none resize-none font-medium bg-gray-50 focus:bg-white transition-all"
                                    placeholder="House No, Village/Street, Landmark" />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-5 px-4 rounded-2xl text-white font-black text-lg bg-primary-600 hover:bg-primary-700 active:bg-primary-800 disabled:opacity-50 transition-all shadow-xl mt-4 uppercase tracking-widest"
                        >
                            {loading ? 'Setting Up...' : 'Complete Registration →'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
