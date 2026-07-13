import React from 'react';
import { Phone, ShieldAlert, ArrowRight, Ban, Landmark, AlertTriangle } from 'lucide-react';

interface HelplinePanelProps {
  language: 'en' | 'hi';
}

const TEXTS = {
  en: {
    emergencyTitle: "National Cyber Helpline",
    emergencySubtitle: "Government Cyber Crime Portal",
    helplineNum: "1930",
    actionPlanTitle: "Victim Action Plan (Quick 3-Steps)",
    step1: "1. Call Your Bank immediately to freeze accounts or block credit/debit cards.",
    step2: "2. Disable UPI & Netbanking access through official banking mobile apps.",
    step3: "3. File a Complaint at cybercrime.gov.in or by calling 1930 immediately.",
    warnTime: "⏱️ CRITICAL GOLDEN HOUR: Act within 2 hours of the incident to maximize funds recovery."
  },
  hi: {
    emergencyTitle: "राष्ट्रीय साइबर हेल्पलाइन",
    emergencySubtitle: "सरकारी साइबर अपराध पोर्टल",
    helplineNum: "1930",
    actionPlanTitle: "पीड़ित कार्य योजना (त्वरित 3-चरण)",
    step1: "1. अपने बैंक को तुरंत कॉल करें और खाते फ़्रीज़ करें या क्रेडिट/डेबिट कार्ड ब्लॉक करें।",
    step2: "2. आधिकारिक बैंकिंग मोबाइल ऐप के माध्यम से यूपीआई (UPI) और नेटबैंकिंग पहुंच को अक्षम करें।",
    step3: "3. cybercrime.gov.in पर तुरंत शिकायत दर्ज करें या तुरंत 1930 पर कॉल करें।",
    warnTime: "⏱️ महत्वपूर्ण गोल्डन ऑवर: फंड रिकवरी की संभावना को अधिकतम करने के लिए घटना के 2 घंटे के भीतर कार्रवाई करें।"
  }
};

export const HelplinePanel: React.FC<HelplinePanelProps> = ({ language }) => {
  const t = TEXTS[language] || TEXTS.en;

  return (
    <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-xl p-5 shadow-sm space-y-4">
      {/* Helpline Number Showcase */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-red-600 dark:bg-red-700 text-white rounded-xl animate-pulse">
            <Phone className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-display font-bold text-slate-900 dark:text-red-200 text-base">
              {t.emergencyTitle}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.emergencySubtitle}
            </p>
          </div>
        </div>
        
        <a 
          href="tel:1930" 
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-black text-xl px-5 py-2.5 rounded-xl shadow-md transition hover:scale-105"
          id="btn-dial-helpline"
        >
          <ShieldAlert className="h-5 w-5" />
          <span>{t.helplineNum}</span>
        </a>
      </div>

      <div className="border-t border-red-200/60 dark:border-red-900/40 pt-4 space-y-3">
        <h5 className="text-xs font-bold text-red-800 dark:text-red-400 uppercase tracking-wider flex items-center gap-1.5">
          <AlertTriangle className="h-4 w-4" />
          {t.actionPlanTitle}
        </h5>
        
        <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
          <li className="flex items-start gap-2">
            <Landmark className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
            <span>{t.step1}</span>
          </li>
          <li className="flex items-start gap-2">
            <Ban className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
            <span>{t.step2}</span>
          </li>
          <li className="flex items-start gap-2">
            <ArrowRight className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
            <span>{t.step3}</span>
          </li>
        </ul>
      </div>

      <div className="bg-red-100/50 dark:bg-red-900/20 px-3.5 py-2.5 rounded-lg border border-red-200/40 dark:border-red-900/30 text-[11px] text-red-800 dark:text-red-300 font-semibold leading-normal">
        {t.warnTime}
      </div>
    </div>
  );
};
