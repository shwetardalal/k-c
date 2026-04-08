export const translations = {
    en: {
        app_name: 'Kisan Connect',
        login: 'Login',
        logout: 'Logout',
        farmer_dashboard: 'Farmer Dashboard',
        buyer_marketplace: 'Buyer Marketplace',
        language: 'Language',
        select_role: 'Select Role',
        home: 'Home',
        upload_crop: 'Upload Crop',
        orders: 'Orders',
        cart: 'Cart',
    },
    kn: {
        app_name: 'ಕಿಸಾನ್ ಕನೆಕ್ಟ್',
        login: 'ಲಾಗಿನ್',
        logout: 'ಲಾಗ್ ಔಟ್',
        farmer_dashboard: 'ರೈತರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
        buyer_marketplace: 'ಖರೀದಿದಾರರ ಮಾರುಕಟ್ಟೆ',
        language: 'ಭಾಷೆ',
        select_role: 'ಪಾತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
        home: 'ಮುಖಪುಟ',
        upload_crop: 'ಬೆಳೆ ಅಪ್‌ಲೋಡ್',
        orders: 'ಆದೇಶಗಳು',
        cart: 'ಕಾರ್ಟ್',
    }
} as const;

export type TranslationKey = keyof typeof translations.en;
