import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { UserCircle, MapPin, Phone, Star, Package } from 'lucide-react';

export default function FarmerProfile() {
    const { userProfile } = useAuth();
    const [crops, setCrops] = useState<any[]>([]);

    useEffect(() => {
        if (userProfile) {
            const fetchCrops = async () => {
                try {
                    const q = query(collection(db, 'crops'), where('farmerId', '==', userProfile.uid));
                    const snaps = await getDocs(q);
                    setCrops(snaps.docs.map(d => ({ id: d.id, ...d.data() })));
                } catch (e) {
                    console.error("No permission to fetch crops or they dont exist yet", e);
                }
            };
            // eslint-disable-next-line
            fetchCrops();
        }
    }, [userProfile]);

    if (!userProfile) return null;

    return (
        <div className="py-8 max-w-4xl mx-auto px-4 space-y-6">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-center md:items-start gap-6">
                <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 border border-primary-200">
                    <UserCircle size={64} />
                </div>
                <div className="flex-1 text-center md:text-left">
                    <h1 className="text-3xl font-bold text-gray-900">{userProfile.name}</h1>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-4 text-gray-600">
                        <span className="flex items-center gap-1 font-medium"><MapPin size={18} className="text-primary-500" /> {userProfile.district}, {userProfile.state}</span>
                        <span className="flex items-center gap-1 font-medium"><Phone size={18} className="text-primary-500" /> +91 {userProfile.phone}</span>
                        <span className="flex items-center gap-1 text-yellow-500 font-bold"><Star size={18} className="fill-current" /> 4.8 Rating</span>
                    </div>
                </div>
            </div>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4 tracking-tight">Your Custom Listings</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {crops.length > 0 ? crops.map(crop => (
                    <div key={crop.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center transition-all hover:shadow-md cursor-pointer">
                        <div className="flex items-center gap-4">
                            {crop.imageUrl ? (
                                <img src={crop.imageUrl} alt={crop.cropName} className="w-14 h-14 object-cover rounded-xl shadow-sm border border-gray-100" />
                            ) : (
                                <div className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center border border-gray-100">
                                    <Package size={24} className="text-gray-400" />
                                </div>
                            )}
                            <div>
                                <p className="font-bold text-gray-900 text-lg">{crop.cropName} <span className="text-sm font-medium text-gray-500">({crop.quantity}kg)</span></p>
                                <p className="text-sm text-primary-700 font-bold">Listed at ₹{crop.price}/kg</p>
                            </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${crop.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{crop.status?.toUpperCase() || 'ACTIVE'}</span>
                    </div>
                )) : (
                    <div className="col-span-2 text-center py-12 bg-white rounded-2xl border border-gray-100 text-gray-500 font-medium tracking-wide">
                        You haven't listed any crops yet.
                    </div>
                )}
            </div>
        </div>
    );
}
