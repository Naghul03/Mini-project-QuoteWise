export type AppLocale = 'en' | 'ta' | 'hi';

export const TRANSLATIONS: Record<AppLocale, Record<string, string>> = {
  en: {
    heroTitle: 'Your ideas. The right company. The right quote.',
    heroSubtitle:
      'Discover trusted Indian service organizations, refine requirements with AI, and receive transparent INR quotations.',
    findCompany: 'Find a Company',
    registerCompany: 'Register Your Company',
    exploreCompanies: 'Explore Companies',
    aiDemoBadge: 'Simulated AI Mode',
  },
  ta: {
    heroTitle: 'உங்கள் யோசனைகள். சரியான நிறுவனம். சரியான விலைப்பட்டியல்.',
    heroSubtitle:
      'நம்பகமான இந்திய சேவை நிறுவனங்களைக் கண்டறிந்து, AI உதவியுடன் தேவைகளைத் தெளிவுபடுத்தி வெளிப்படையான INR மேற்கோள்களைப் பெறுங்கள்.',
    findCompany: 'நிறுவனத்தைக் கண்டறியவும்',
    registerCompany: 'உங்கள் நிறுவனத்தைப் பதிவு செய்யுங்கள்',
    exploreCompanies: 'நிறுவனங்களை ஆராயுங்கள்',
    aiDemoBadge: 'AI செயல்முறை (மாதிரி)',
  },
  hi: {
    heroTitle: 'आपके विचार। सही कंपनी। सही कोटेशन।',
    heroSubtitle:
      'विश्वसनीय भारतीय सेवा कंपनियों को खोजें, AI के साथ आवश्यकताएं तय करें, और पारदर्शी INR कोटेशन प्राप्त करें।',
    findCompany: 'कंपनी खोजें',
    registerCompany: 'अपनी कंपनी पंजीकृत करें',
    exploreCompanies: 'कंपनियां देखें',
    aiDemoBadge: 'सिम्युलेटेड AI मोड',
  },
};

export function t(locale: AppLocale, key: string): string {
  return TRANSLATIONS[locale]?.[key] || TRANSLATIONS.en[key] || key;
}
