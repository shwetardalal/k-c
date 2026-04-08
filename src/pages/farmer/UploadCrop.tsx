import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Bot, Upload, RefreshCw, CheckCircle2, AlertTriangle, Wand2, Loader2 } from 'lucide-react';
import { calculatePricingAndQuality, getLiveMarketPrice } from '../../utils/aiPricing';
import type { PricingSuggestions } from '../../utils/aiPricing';
import { useAuth } from '../../context/AuthContext';
import { db, storage } from '../../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { toast } from 'react-hot-toast';
import { detectCropFromImage } from '../../utils/visionAI';

/** Compress image using canvas before upload — reduces file size by 60-80% */
function compressImage(file: File, maxPx = 800, quality = 0.8): Promise<Blob> {
    return new Promise((resolve) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
            const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
            const canvas = document.createElement('canvas');
            canvas.width = img.width * scale;
            canvas.height = img.height * scale;
            canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            canvas.toBlob(blob => resolve(blob || file), 'image/jpeg', quality);
        };
        img.src = url;
    });
}


export default function UploadCrop() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string>('');

    const [cropName, setCropName] = useState('');
    const [quantity, setQuantity] = useState('');
    const [freshness, setFreshness] = useState<'High' | 'Medium' | 'Low'>('High');
    const [size, setSize] = useState<'Small' | 'Medium' | 'Large'>('Medium');

    const [suggestions, setSuggestions] = useState<PricingSuggestions | null>(null);
    const [qualityScore, setQualityScore] = useState<number>(0);
    const [selectedPrice, setSelectedPrice] = useState<number>(0);

    const [analyzing, setAnalyzing] = useState(false);
    const [visionAnalyzing, setVisionAnalyzing] = useState(false);
    const [visionResult, setVisionResult] = useState<{ detectedCrop: string, confidence: number } | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedInfo = e.target.files[0];
            setFile(selectedInfo);
            setPreview(URL.createObjectURL(selectedInfo));

            // Trigger Vision AI
            setVisionAnalyzing(true);
            setVisionResult(null); // Clear previous result
            try {
                const res = await detectCropFromImage(selectedInfo);
                setVisionResult(res);

                // Alert if name is already entered and mismatches
                if (cropName && res.detectedCrop.toLowerCase() !== cropName.toLowerCase()) {
                    toast.error(`Wait! This looks like a ${res.detectedCrop}.`, { icon: '🤖' });
                }
            } catch (err) {
                console.error("Vision Error:", err);
            } finally {
                setVisionAnalyzing(false);
            }
        }
    };

    const handleAnalyze = async () => {
        if (!cropName || !quantity) {
            toast.error('Please enter Crop Name and Quantity first.');
            return;
        }
        setAnalyzing(true);

        try {
            const livePrice = await getLiveMarketPrice(cropName);
            const qNum = parseInt(quantity);
            const res = calculatePricingAndQuality(cropName, freshness, size, qNum, livePrice);

            setQualityScore(res.qualityScore);
            setSuggestions(res.pricing);
            setSelectedPrice(res.pricing.balanced);

            if (livePrice) {
                toast.success(`Fetched live Mandi price: ₹${livePrice}/kg`);
            } else {
                toast.success('Market Analysis complete');
            }
        } catch (err) {
            console.error(err);
            toast.error('Error during market analysis');
        } finally {
            setAnalyzing(false);
        }
    };

    const handleSubmit = async () => {
        if (!user) return;
        if (!selectedPrice) {
            toast.error('Please get AI pricing and select a price first.');
            return;
        }

        setSubmitting(true);
        try {
            let imageUrl = '';
            if (file) {
                // Compress image before upload (max 800px, 80% quality)
                const compressed = await compressImage(file, 800, 0.80);
                const fileRef = ref(storage, `crops/${user.uid}/${Date.now()}.jpg`);
                const snapshot = await uploadBytes(fileRef, compressed);
                imageUrl = await getDownloadURL(snapshot.ref);
            }

            await addDoc(collection(db, 'crops'), {
                farmerId: user.uid,
                cropName,
                quantity: parseInt(quantity),
                price: selectedPrice,
                qualityScore,
                freshness,
                size,
                imageUrl,
                status: 'active',
                createdAt: new Date()
            });

            toast.success('Crop listed successfully!');
            navigate('/farmer');
        } catch (err: any) {
            console.error(err);
            toast.error('Error listing crop: ' + err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const isMismatch = visionResult && cropName && visionResult.detectedCrop.toLowerCase() !== cropName.toLowerCase();

    return (
        <div className="py-8 max-w-3xl mx-auto px-4">
            <h1 className="text-3xl font-bold text-gray-900 mb-8 tracking-tight">Upload New Crop</h1>

            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 space-y-8">

                {/* Image Upload Area */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 font-mono uppercase tracking-tighter">1. Crop Verification Photo</label>
                    <div className="relative border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors overflow-hidden h-64">
                        {preview ? (
                            <>
                                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                                {visionAnalyzing && (
                                    <div className="absolute inset-0 bg-primary-600/30 backdrop-blur-[2px] flex flex-col items-center justify-center text-white animate-pulse">
                                        <Loader2 size={40} className="animate-spin mb-2" />
                                        <p className="font-black uppercase tracking-widest text-xs">AI Vision Detecting...</p>
                                    </div>
                                )}
                                {visionResult && !visionAnalyzing && (
                                    <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm p-3 rounded-xl border border-primary-100 flex items-center justify-between shadow-lg animate-in fade-in zoom-in slide-in-from-bottom-2 duration-300">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-primary-600 p-2 rounded-lg text-white">
                                                <Bot size={18} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">AI Result</p>
                                                <p className="text-sm font-black text-gray-900 leading-none">Detected: {visionResult.detectedCrop}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-bold text-primary-600 uppercase tracking-widest">Confidence</p>
                                            <p className="text-sm font-black text-primary-700">{(visionResult.confidence * 100).toFixed(0)}%</p>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <>
                                <Camera size={48} className="text-gray-400 mb-3" />
                                <p className="font-medium text-gray-600">Tap to Take Photo</p>
                                <p className="text-sm text-gray-500 mt-1">or select from gallery</p>
                            </>
                        )}
                        <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                    </div>
                </div>

                {/* Mismatch Alert */}
                {isMismatch && (
                    <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-center justify-between animate-in bounce-in duration-500">
                        <div className="flex items-center gap-3">
                            <AlertTriangle className="text-red-600" size={24} />
                            <div>
                                <p className="text-sm font-black text-red-900 leading-tight">Crop Type Mismatch Detected!</p>
                                <p className="text-xs text-red-700 mt-0.5 font-medium">This looks like a {visionResult.detectedCrop}, but you named it {cropName}.</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setCropName(visionResult.detectedCrop)}
                            className="bg-white text-red-600 px-4 py-2 rounded-lg text-xs font-black shadow-sm border border-red-200 hover:bg-red-600 hover:text-white transition-all flex items-center gap-2"
                        >
                            <Wand2 size={14} /> Auto-Fix Name
                        </button>
                    </div>
                )}

                {/* Basic Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2 font-mono uppercase tracking-tighter">2. Crop Name</label>
                        <input
                            type="text"
                            value={cropName}
                            onChange={e => setCropName(e.target.value)}
                            placeholder="Enter crop name"
                            className={`w-full px-4 py-4 border rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none font-bold transition-all ${isMismatch ? 'border-red-300 bg-red-50 text-red-900' : 'border-gray-200 bg-white shadow-sm'}`}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2 font-mono uppercase tracking-tighter">3. Quantity (Kg)</label>
                        <input
                            type="number"
                            value={quantity}
                            onChange={e => setQuantity(e.target.value)}
                            placeholder="E.g. 50"
                            className="w-full px-4 py-4 border border-gray-200 rounded-2xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500 outline-none font-bold"
                        />
                    </div>
                </div>

                {/* Quality Scoring Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2 font-mono uppercase tracking-tighter">4. Freshness</label>
                        <div className="flex bg-gray-100 p-1.5 rounded-2xl">
                            {['High', 'Medium', 'Low'].map((f) => (
                                <button
                                    key={f}
                                    onClick={() => setFreshness(f as any)}
                                    className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${freshness === f ? 'bg-white shadow-md text-primary-700' : 'text-gray-500 hover:bg-gray-200'}`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2 font-mono uppercase tracking-tighter">5. Size Grading</label>
                        <div className="flex bg-gray-100 p-1.5 rounded-2xl">
                            {['Large', 'Medium', 'Small'].map((s) => (
                                <button
                                    key={s}
                                    onClick={() => setSize(s as any)}
                                    className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${size === s ? 'bg-white shadow-md text-primary-700' : 'text-gray-500 hover:bg-gray-200'}`}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <hr className="border-gray-100 my-4" />

                {/* AI Action Button */}
                {!suggestions ? (
                    <button
                        onClick={handleAnalyze}
                        disabled={analyzing || visionAnalyzing}
                        className="w-full bg-primary-600 hover:bg-primary-700 text-white p-5 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all shadow-xl active:scale-[0.98] disabled:opacity-70 group"
                    >
                        {analyzing ? (
                            <><RefreshCw className="animate-spin" /> Fetching Mandi Data...</>
                        ) : (
                            <><Bot className="group-hover:rotate-12 transition-transform" /> AI Mandi Price Analysis</>
                        )}
                    </button>
                ) : (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-indigo-50 border border-indigo-100 p-5 rounded-2xl flex gap-4 items-start shadow-sm">
                            <Bot className="text-indigo-600 mt-1 flex-shrink-0" />
                            <div>
                                <p className="font-black text-indigo-900 uppercase tracking-widest text-xs">AI Recommendation</p>
                                <p className="text-sm font-bold text-indigo-800 mt-1">{suggestions.aiMessage}</p>
                                <p className="mt-3 inline-block bg-white px-3 py-1 text-xs font-black text-indigo-700 border border-indigo-200 rounded-lg shadow-sm">EST. QUALITY SCORE: {qualityScore}/10</p>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-black text-gray-400 mb-3 text-center uppercase tracking-tighter font-mono">Select Final Listing Price</label>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {[
                                    { key: 'quick', label: 'Quick Sale', val: suggestions.quickSale, color: 'text-orange-600 border-orange-200 bg-orange-50 ring-orange-400' },
                                    { key: 'balanced', label: 'Balanced', val: suggestions.balanced, color: 'text-primary-600 border-primary-200 bg-primary-50 ring-primary-400' },
                                    { key: 'profit', label: 'Max Profit', val: suggestions.maxProfit, color: 'text-purple-600 border-purple-200 bg-purple-50 ring-purple-400' }
                                ].map(opt => (
                                    <div
                                        key={opt.key}
                                        onClick={() => setSelectedPrice(opt.val)}
                                        className={`cursor-pointer border-2 rounded-2xl p-5 text-center transition-all ${selectedPrice === opt.val ? opt.color + ' ring-2 shadow-inner scale-[1.02]' : 'border-gray-100 hover:border-gray-200 bg-white shadow-sm'}`}
                                    >
                                        <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">{opt.label}</p>
                                        <p className="text-4xl font-black tracking-tighter leading-none">₹{opt.val}</p>
                                        {selectedPrice === opt.val && <CheckCircle2 size={24} className="mx-auto mt-3 opacity-80" />}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="w-full bg-primary-600 hover:bg-primary-700 text-white p-5 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all shadow-2xl active:scale-[0.98] mt-8 outline-none focus:ring-2 focus:ring-primary-500"
                        >
                            {submitting ? <RefreshCw className="animate-spin" size={20} /> : <Upload size={20} />}
                            {submitting ? 'Authenticating & Listing...' : 'Confirm Listing Now'}
                        </button>
                    </div>
                )}

            </div>
        </div>
    );
}
