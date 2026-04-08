import { useCart } from '../../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, ShieldCheck, Tag } from 'lucide-react';
import toast from 'react-hot-toast';
import { db } from '../../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';

export default function Cart() {
    const { items, removeFromCart, totalAmount, clearCart } = useCart();
    const navigate = useNavigate();
    const { user } = useAuth();

    const handleCheckout = async () => {
        if (items.length === 0) return;

        // Abstracted Secure Order creation protocol targeting Firestore mapped objects
        const loadToast = toast.loading('Initiating secure Razorpay checkout gateway...');

        setTimeout(async () => {
            try {
                await addDoc(collection(db, 'orders'), {
                    buyerId: user?.uid,
                    items,
                    totalAmount,
                    status: 'confirmed',
                    paymentMethod: 'razorpay_mock',
                    createdAt: new Date().toISOString()
                });

                toast.success("Payment Received! Your order has been placed securely.", { id: loadToast });
                clearCart();
                navigate('/buyer');
            } catch (e: any) {
                toast.error("Checkout validation failed: " + e.message, { id: loadToast });
            }
        }, 2000);
    };

    return (
        <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Your Cart</h1>
            <p className="text-gray-500 font-medium mb-8">Review items before final Razorpay checkout process.</p>

            {items.length === 0 ? (
                <div className="text-center py-24 bg-white rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
                    <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                        <ShoppingCart size={40} className="text-gray-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Your Cart is Empty</h2>
                    <p className="text-gray-500 mt-2 font-medium">Looks like you haven't added any crops yet.</p>
                    <button onClick={() => navigate('/buyer')} className="mt-8 bg-primary-60 px-6 py-3 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 shadow-md transition-all">Explore Marketplace</button>
                </div>
            ) : (
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Items List */}
                    <div className="flex-1 space-y-4">
                        {items.map(item => (
                            <div key={item.cropId} className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 sm:gap-6 relative group hover:shadow-md transition-all">
                                <div className="w-24 h-24 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                                    {item.imageUrl ? <img src={item.imageUrl} className="w-full h-full object-cover" alt="" /> : <p className="text-xs text-gray-400 text-center mt-10">No Img</p>}
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-xl text-gray-900 line-clamp-1">{item.cropName}</h3>
                                    <p className="text-gray-500 font-semibold text-sm mt-1">₹{item.price}/kg &nbsp; <span className="opacity-50">x</span> &nbsp; {item.quantity} kg</p>
                                    <p className="font-black text-2xl text-primary-600 mt-2 tracking-tight">₹{item.price * item.quantity}</p>
                                </div>
                                <button
                                    onClick={() => removeFromCart(item.cropId)}
                                    className="p-3 text-red-500 bg-red-50 hover:bg-red-500 hover:text-white rounded-xl transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                                    title="Remove from Cart"
                                >
                                    <Trash2 size={22} className="fill-current bg-transparent" />
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Checkout Panel */}
                    <div className="w-full lg:w-96">
                        <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 sticky top-24">
                            <h3 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-4 mb-4">Order Summary</h3>

                            <div className="space-y-4 mb-6 font-medium text-gray-600">
                                <div className="flex justify-between">
                                    <span>Subtotal ({items.length} items)</span>
                                    <span className="font-bold text-gray-900 text-lg">₹{totalAmount}</span>
                                </div>
                                <div className="flex justify-between text-green-600">
                                    <span className="flex items-center gap-1.5"><Tag size={16} /> Applied Discount</span>
                                    <span className="font-bold text-lg">-₹0</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Platform Free Logistics</span>
                                    <span className="font-bold text-green-600 text-lg bg-green-50 px-2 rounded-md">FREE</span>
                                </div>
                            </div>

                            <div className="border-t border-gray-100 pt-5 mb-8 flex justify-between items-center">
                                <span className="text-lg text-gray-900 font-bold">Total Payment</span>
                                <span className="text-4xl font-black text-gray-900 tracking-tighter">₹{totalAmount}</span>
                            </div>

                            <button
                                onClick={handleCheckout}
                                className="w-full bg-gray-900 hover:bg-black text-white font-bold py-4 rounded-2xl shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-all outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
                            >
                                <ShieldCheck size={24} className="text-green-400" /> Secure Checkout
                            </button>

                            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-400 font-semibold font-mono">
                                <ShieldCheck size={14} /> 256-Bit SSL ENCRYPTED PAYMENT
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
