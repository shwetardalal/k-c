import React, { useState, useEffect } from 'react';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import type { ConfirmationResult } from 'firebase/auth';
import { auth } from '../firebase';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

declare global {
    interface Window {
        recaptchaVerifier: any;
    }
}

export default function Login() {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState<1 | 2>(1);
    const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (!window.recaptchaVerifier) {
            window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
                'size': 'invisible',
                'callback': () => { }
            });
        }
        return () => {
            if (window.recaptchaVerifier) {
                window.recaptchaVerifier.clear();
                window.recaptchaVerifier = null;
            }
        }
    }, []);

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!phoneNumber || phoneNumber.length < 10) {
            toast.error('Please enter a valid 10-digit phone number');
            return;
        }

        setLoading(true);
        try {
            // Re-initialize if it was cleared somehow
            if (!window.recaptchaVerifier) {
                window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
                    'size': 'invisible'
                });
            }

            const appVerifier = window.recaptchaVerifier;
            const formatPhone = phoneNumber.startsWith('+91') ? phoneNumber : `+91${phoneNumber}`;
            const result = await signInWithPhoneNumber(auth, formatPhone, appVerifier);
            setConfirmationResult(result);
            setStep(2);
            toast.success('OTP sent successfully!');
        } catch (error: any) {
            console.error('reCAPTCHA / OTP Error:', error);
            // If it fails because of element removal, reset it
            if (window.recaptchaVerifier) {
                window.recaptchaVerifier.clear();
                window.recaptchaVerifier = null;
            }
            toast.error(error.message || 'Error sending OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!otp) return;

        setLoading(true);
        try {
            if (confirmationResult) {
                await confirmationResult.confirm(otp);
                toast.success('Logged in successfully!');
                navigate('/onboarding');
            }
        } catch (error: any) {
            console.error('OTP Verification Error:', error);
            toast.error('Invalid OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <h1 className="text-2xl font-bold text-primary-600">KC</h1>
                    </div>
                    <h2 className="text-2xl font-extrabold text-gray-900">Sign in to Kisan Connect</h2>
                    <p className="mt-2 text-sm text-gray-600">Phone number authentication</p>
                </div>

                <div id="recaptcha-container"></div>

                {step === 1 ? (
                    <form className="space-y-6" onSubmit={handleSendOtp}>
                        <div>
                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
                            <div className="relative border border-gray-300 rounded-lg shadow-sm flex items-center overflow-hidden focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-primary-500 transition-all">
                                <span className="pl-4 text-gray-500 font-medium">+91</span>
                                <input
                                    id="phone"
                                    type="tel"
                                    required
                                    className="w-full px-3 py-3 outline-none text-gray-900 text-lg tracking-wide"
                                    placeholder="00000 00000"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').substring(0, 10))}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || phoneNumber.length < 10}
                            className="w-full py-3.5 px-4 rounded-xl text-white font-semibold flex justify-center items-center bg-primary-600 hover:bg-primary-700 active:bg-primary-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : 'Get OTP'}
                        </button>
                    </form>
                ) : (
                    <form className="space-y-6" onSubmit={handleVerifyOtp}>
                        <div>
                            <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-1">Enter OTP</label>
                            <input
                                id="otp"
                                type="text"
                                required
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-center text-2xl tracking-[0.5em] outline-none transition-all font-mono"
                                placeholder="------"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').substring(0, 6))}
                            />
                            <p className="mt-2 text-sm text-gray-500 text-center">
                                OTP sent to +91 {phoneNumber}
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || otp.length < 6}
                            className="w-full py-3.5 px-4 rounded-xl text-white font-semibold flex justify-center items-center bg-primary-600 hover:bg-primary-700 active:bg-primary-800 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : 'Verify & Continue'}
                        </button>

                        <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="mt-4 w-full py-2 text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors"
                        >
                            Change phone number
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
