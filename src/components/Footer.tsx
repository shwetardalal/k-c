import { useLanguage } from '../context/LanguageContext';
import { Heart } from 'lucide-react';

export default function Footer() {
    const { t } = useLanguage();

    return (
        <footer className="bg-white border-t border-gray-100 py-6 mt-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center text-sm text-gray-500">
                <p>© {new Date().getFullYear()} {t('app_name')}. All rights reserved.</p>
                <p className="flex items-center gap-1 mt-2 sm:mt-0 font-medium tracking-wide">
                    Made with <Heart size={16} className="text-red-500 fill-red-500" /> for Farmers
                </p>
            </div>
        </footer>
    );
}
