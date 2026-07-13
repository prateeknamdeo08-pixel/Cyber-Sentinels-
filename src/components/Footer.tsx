import React from 'react';
import { Shield, Phone, Heart, Github, Linkedin, ExternalLink } from 'lucide-react';

interface FooterProps {
  language: 'en' | 'hi';
}

const FOOTER_TRANSLATIONS = {
  en: {
    aboutTitle: "About SCAMWATCHHQ",
    aboutDesc: "SCAMWATCHHQ is a community-driven decentralized cyber fraud tracking and mapping platform. We empower citizens to report scam activities, visualize fraud hotspots, and access critical support resources in real-time.",
    disclaimer: "Disclaimer: This platform is a hackathon prototype developed for educational and awareness purposes. Always report actual financial cyber crimes directly to the official government portal at cybercrime.gov.in or dial 1930.",
    quickNav: "Quick Navigation",
    reportFraud: "Report Fraud",
    hotspotMap: "Hotspot Map",
    liveTrends: "Live Trends / Analytics",
    emergencyContacts: "Emergency Contacts",
    cyberHelpline: "National Cyber Helpline",
    womenHelpline: "Women Helpline",
    developerInfo: "Developer Info",
    builtWith: "Built with",
    byTeam: "by Team Cyber Sentinels",
    poweredBy: "Powered by MERN Stack & React Leaflet",
    allRightsReserved: "All rights reserved. Protect your credentials, stay safe, and report scams.",
  },
  hi: {
    aboutTitle: "SCAMWATCHHQ के बारे में",
    aboutDesc: "SCAMWATCHHQ एक समुदाय-संचालित विकेंद्रीकृत साइबर धोखाधड़ी ट्रैकिंग और मैपिंग प्लेटफॉर्म है। हम नागरिकों को घोटाले की गतिविधियों की रिपोर्ट करने, धोखाधड़ी के हॉटस्पॉट देखने और वास्तविक समय में महत्वपूर्ण सहायता संसाधनों तक पहुंचने के लिए सशक्त बनाते हैं।",
    disclaimer: "अस्वीकरण: यह प्लेटफ़ॉर्म एक हैकाथॉन प्रोटोटाइप है जिसे शैक्षिक और जागरूकता उद्देश्यों के लिए विकसित किया गया है। वास्तविक वित्तीय साइबर अपराधों की रिपोर्ट हमेशा सीधे cybercrime.gov.in पर या 1930 पर कॉल करके करें।",
    quickNav: "त्वरित नेविगेशन",
    reportFraud: "धोखाधड़ी की रिपोर्ट करें",
    hotspotMap: "हॉटस्पॉट मानचित्र",
    liveTrends: "लाइव रुझान / विश्लेषण",
    emergencyContacts: "आपातकालीन संपर्क",
    cyberHelpline: "राष्ट्रीय साइबर हेल्पलाइन",
    womenHelpline: "महिला हेल्पलाइन",
    developerInfo: "डेवलपर जानकारी",
    builtWith: "प्रेमपूर्वक",
    byTeam: "टीम साइबर सेंटिनल्स द्वारा निर्मित",
    poweredBy: "MERN स्टैक और रिएक्ट लीफलेट द्वारा संचालित",
    allRightsReserved: "सर्वाधिकार सुरक्षित। अपने क्रेडेंशियल्स सुरक्षित रखें, सतर्क रहें और घोटालों की रिपोर्ट करें।",
  }
};

export const Footer: React.FC<FooterProps> = ({ language }) => {
  const t = FOOTER_TRANSLATIONS[language] || FOOTER_TRANSLATIONS.en;

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer id="app-footer" className="bg-slate-900 text-slate-300 py-12 px-6 border-t border-slate-800 shrink-0 transition-colors duration-200">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        
        {/* Column 1: Brand & About */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-red-600 rounded flex items-center justify-center shadow-lg shadow-red-900/30">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-white font-display">
              SCAMWATCH<span className="text-red-500">HQ</span>
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            {t.aboutDesc}
          </p>
          <div className="p-2.5 rounded bg-slate-950/40 border border-slate-800 text-[10px] text-slate-500 leading-normal">
            {t.disclaimer}
          </div>
        </div>

        {/* Column 2: Quick Navigation */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider border-l-2 border-red-500 pl-2">
            {t.quickNav}
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button 
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="hover:text-red-400 transition flex items-center gap-1.5 cursor-pointer text-left"
              >
                🛡️ {t.reportFraud}
              </button>
            </li>
            <li>
              <button 
                onClick={() => scrollToSection('map-section')}
                className="hover:text-red-400 transition flex items-center gap-1.5 cursor-pointer text-left"
              >
                📍 {t.hotspotMap}
              </button>
            </li>
            <li>
              <button 
                onClick={() => scrollToSection('feed-section')}
                className="hover:text-red-400 transition flex items-center gap-1.5 cursor-pointer text-left"
              >
                📊 {t.liveTrends}
              </button>
            </li>
          </ul>
        </div>

        {/* Column 3: Emergency Contacts */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider border-l-2 border-red-500 pl-2">
            {t.emergencyContacts}
          </h4>
          <div className="space-y-3">
            <div className="p-3 bg-red-950/20 border border-red-900/40 rounded-lg flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
                <Phone className="h-4 w-4 text-red-500 animate-pulse" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">{t.cyberHelpline}</p>
                <a 
                  href="tel:1930" 
                  className="text-base font-black text-red-500 hover:text-red-400 transition tracking-wider flex items-center gap-1 font-mono"
                >
                  1930
                </a>
              </div>
            </div>

            <div className="p-3 bg-slate-950/20 border border-slate-800 rounded-lg flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                <Phone className="h-4 w-4 text-blue-400" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">{t.womenHelpline}</p>
                <a 
                  href="tel:1091" 
                  className="text-sm font-bold text-blue-400 hover:text-blue-300 transition tracking-wider flex items-center gap-1 font-mono"
                >
                  1091
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Column 4: Developer Info */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider border-l-2 border-red-500 pl-2">
            {t.developerInfo}
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-1">
              <span>{t.builtWith}</span>
              <Heart className="h-3.5 w-3.5 text-red-500 fill-red-500" />
              <span className="font-semibold text-white">{t.byTeam}</span>
            </div>
            <p className="text-slate-400 text-[11px] font-medium italic">
              {t.poweredBy}
            </p>
            
            {/* Social/Repo Links */}
            <div className="flex items-center gap-3 pt-2">
              <a 
                href="https://github.com" 
                target="_blank" 
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-slate-600 flex items-center justify-center text-slate-300 hover:text-white transition"
                title="GitHub Repository"
              >
                <Github className="h-4 w-4" />
              </a>
              <a 
                href="https://linkedin.com" 
                target="_blank" 
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-slate-600 flex items-center justify-center text-slate-300 hover:text-white transition"
                title="LinkedIn Profile"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a 
                href="https://cybercrime.gov.in" 
                target="_blank" 
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-slate-600 flex items-center justify-center text-slate-300 hover:text-white transition"
                title="Official Portal"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

      </div>

      {/* Subtle Horizontal Divider */}
      <hr className="my-8 border-slate-800" />

      {/* Absolute Bottom Copyright Text */}
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-[10px] text-slate-500 gap-4">
        <div>
          &copy; {new Date().getFullYear()} SCAMWATCHHQ. {t.allRightsReserved}
        </div>
        <div className="flex gap-4">
          <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="hover:text-slate-400 transition font-medium">
            National Cyber Crime Reporting Portal
          </a>
          <span>•</span>
          <span className="font-mono">SECURE SHA-256</span>
        </div>
      </div>
    </footer>
  );
};
