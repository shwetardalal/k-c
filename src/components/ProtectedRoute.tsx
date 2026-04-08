import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Any logged-in user can access any route (role switching is handled in Navbar)
export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const { user, userProfile, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // If no profile yet, go to onboarding
    if (!userProfile) {
        return <Navigate to="/onboarding" replace />;
    }

    return <>{children}</>;
}
