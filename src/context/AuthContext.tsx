import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

export type UserRole = 'farmer' | 'buyer';

export interface UserProfile {
    uid: string;
    roles: UserRole[];          // supports both roles
    role: UserRole;             // current active role
    name: string;
    phone: string;
    state: string;
    district: string;
    pincode: string;
    fullAddress: string;
    rating?: number;
}

interface AuthContextType {
    user: User | null;
    userProfile: UserProfile | null;
    activeRole: UserRole | null;
    loading: boolean;
    logout: () => Promise<void>;
    refreshProfile: () => Promise<void>;
    switchRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    userProfile: null,
    activeRole: null,
    loading: true,
    logout: async () => { },
    refreshProfile: async () => { },
    switchRole: () => { },
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [activeRole, setActiveRole] = useState<UserRole | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchProfile = async (uid: string, silent = false) => {
        const CACHE_KEY = `kc_profile_${uid}`;
        try {
            // 1. Load from cache immediately (zero latency)
            if (!silent) {
                const cached = localStorage.getItem(CACHE_KEY);
                if (cached) {
                    const data = JSON.parse(cached) as UserProfile;
                    if (!data.roles && data.role) data.roles = [data.role];
                    setUserProfile(data);
                    const savedRole = sessionStorage.getItem(`kc_role_${uid}`) as UserRole;
                    setActiveRole(savedRole && data.roles?.includes(savedRole) ? savedRole : (data.roles?.[0] ?? data.role ?? null));
                }
            }

            // 2. Fetch latest from Firestore in background (updates cache silently)
            const docRef = doc(db, 'users', uid);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data() as UserProfile;
                if (!data.roles && data.role) data.roles = [data.role];
                localStorage.setItem(CACHE_KEY, JSON.stringify(data)); // update cache
                setUserProfile(data);
                const savedRole = sessionStorage.getItem(`kc_role_${uid}`) as UserRole;
                if (savedRole && data.roles?.includes(savedRole)) {
                    setActiveRole(savedRole);
                } else {
                    setActiveRole(data.roles?.[0] ?? data.role ?? null);
                }
            } else {
                localStorage.removeItem(CACHE_KEY);
                setUserProfile(null);
                setActiveRole(null);
            }
        } catch (error: any) {
            console.error('Error fetching user profile:', error);
            // Don't clear profile if we already loaded from cache
            if (!localStorage.getItem(CACHE_KEY)) {
                setUserProfile(null);
                setActiveRole(null);
            }
        }
    };

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setUser(currentUser);
            if (currentUser) {
                await fetchProfile(currentUser.uid);
            } else {
                setUserProfile(null);
                setActiveRole(null);
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const logout = async () => {
        await signOut(auth);
    };

    const refreshProfile = async () => {
        if (user) await fetchProfile(user.uid);
    };

    const switchRole = (role: UserRole) => {
        if (user) sessionStorage.setItem(`kc_role_${user.uid}`, role);
        setActiveRole(role);
        if (userProfile) setUserProfile({ ...userProfile, role });
    };

    return (
        <AuthContext.Provider value={{ user, userProfile, activeRole, loading, logout, refreshProfile, switchRole }}>
            {!loading ? children : <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div></div>}
        </AuthContext.Provider>
    );
};
