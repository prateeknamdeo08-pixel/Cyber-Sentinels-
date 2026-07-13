import React from 'react';

interface ThreatTickerProps {
  language: 'en' | 'hi';
}

const ALERTS = {
  en: [
    "🚨 ALERT: Beware of 'Electricity Bill update' SMS containing fishy APK download links.",
    "⚠️ HIGH RISK: Fake part-time job offers originating from international virtual numbers on WhatsApp.",
    "🚨 ALERT: UPI 'Money Received' request scams target retail shop owners in Indore.",
    "⚠️ ALERT: Impersonators calling citizens pretending to be police officers from Mumbai cyber wing.",
    "🚨 WARNING: High density phishing campaigns mimicking SBI/HDFC Netbanking login screens.",
  ],
  hi: [
    "🚨 अलर्ट: संदिग्ध एपीके (APK) डाउनलोड लिंक वाले 'बिजली बिल अपडेट' एसएमएस से सावधान रहें।",
    "⚠️ उच्च जोखिम: व्हाट्सएप पर अंतरराष्ट्रीय वर्चुअल नंबरों से आ रहे नकली पार्ट-टाइम जॉब के ऑफर।",
    "🚨 अलर्ट: इंदौर में खुदरा दुकान मालिकों को निशाना बनाने वाले यूपीआई 'पैसे प्राप्त हुए' वाले फर्जी अनुरोध स्कैम।",
    "⚠️ अलर्ट: मुंबई साइबर विंग के पुलिस अधिकारी बनकर नागरिकों को कॉल करने वाले जालसाज सक्रिय हैं।",
    "🚨 चेतावनी: एसबीआई/एचडीएफसी नेटबैंकिंग लॉगिन स्क्रीन की नकल करने वाले उच्च घनत्व वाले फ़िशिंग अभियान।"
  ]
};

export const ThreatTicker: React.FC<ThreatTickerProps> = ({ language }) => {
  const items = ALERTS[language] || ALERTS.en;
  
  // Create a continuous list by duplicating items
  const tickerContent = [...items, ...items].join('  |  ');

  return (
    <div className="w-full bg-red-600 dark:bg-red-950 text-white border-y border-red-700/50 overflow-hidden py-2 select-none relative z-30">
      <div className="flex items-center min-w-full">
        {/* Fixed Title Label */}
        <div className="absolute left-0 top-0 bottom-0 px-3 flex items-center bg-red-700 dark:bg-red-900 font-bold text-xs uppercase tracking-wider z-10 shadow-lg border-r border-red-800">
          <span>{language === 'en' ? 'Live Alerts' : 'लाइव अलर्ट'}</span>
        </div>
        
        {/* Scrolling Area */}
        <div className="flex overflow-hidden w-full pl-32 whitespace-nowrap">
          <div className="animate-marquee font-medium text-xs md:text-sm tracking-wide py-0.5 space-x-12 flex">
            <span>{tickerContent}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
