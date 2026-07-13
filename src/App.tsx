import React, { useState, useEffect } from 'react';
import { 
  AlertTriangle, 
  MapPin, 
  PlusCircle, 
  TrendingUp, 
  ShieldCheck, 
  BarChart3, 
  Search, 
  ChevronRight, 
  Layers, 
  ThumbsUp, 
  Calendar, 
  RefreshCw, 
  ExternalLink,
  Info,
  User,
  LogOut,
  LogIn,
  ChevronDown,
  Sun,
  Moon,
  Share2,
  Bot,
  X,
  CheckCircle,
  Sparkles,
  Mic,
  MicOff
} from 'lucide-react';
import { 
  MapContainer, 
  TileLayer, 
  Marker, 
  Popup, 
  useMapEvents,
  useMap
} from 'react-leaflet';
import L from 'leaflet';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell, 
  PieChart, 
  Pie
} from 'recharts';

import { ThreatTicker } from './components/ThreatTicker';
import { HelplinePanel } from './components/HelplinePanel';
import { ScamCharts } from './components/ScamCharts';
import { MapWidget } from './components/MapWidget';
import { Footer } from './components/Footer';

// --- Types ---
interface ScamReport {
  id: string;
  title: string;
  category: string;
  locationName: string;
  location: {
    lat: number;
    lng: number;
  };
  description: string;
  reporterName: string;
  dateOccurred: string;
  status: 'pending' | 'verified' | 'flagged';
  upvotes: number;
  createdAt: string;
  aiAnalysis?: {
    aiCategory: string;
    riskLevel: 'High' | 'Medium' | 'Low';
    aiSummary: string;
    actionableAdvice: string[];
  };
}


const CATEGORY_COLORS: Record<string, string> = {
  'Phishing/Email': '#9333ea', // Purple
  'Phone Call/SMS': '#0891b2', // Cyan
  'Online Marketplace': '#d97706', // Amber
  'Crypto/Investment': '#059669', // Emerald
  'Impersonation': '#e11d48', // Rose
  'Tech Support': '#2563eb', // Blue
  'Identity Theft': '#db2777', // Pink
  'Other': '#4b5563', // Gray
};

// Custom Marker Generator
const createPulsingIcon = (category: string) => {
  let colorClass = 'bg-red-600';
  let ringClass = 'bg-red-400';
  
  switch(category) {
    case 'Phishing/Email':
      colorClass = 'bg-purple-600'; ringClass = 'bg-purple-400';
      break;
    case 'Phone Call/SMS':
      colorClass = 'bg-cyan-600'; ringClass = 'bg-cyan-400';
      break;
    case 'Online Marketplace':
      colorClass = 'bg-amber-600'; ringClass = 'bg-amber-400';
      break;
    case 'Crypto/Investment':
      colorClass = 'bg-emerald-600'; ringClass = 'bg-emerald-400';
      break;
    case 'Impersonation':
      colorClass = 'bg-rose-600'; ringClass = 'bg-rose-400';
      break;
    case 'Tech Support':
      colorClass = 'bg-blue-600'; ringClass = 'bg-blue-400';
      break;
    case 'Identity Theft':
      colorClass = 'bg-pink-600'; ringClass = 'bg-pink-400';
      break;
    default:
      colorClass = 'bg-gray-600'; ringClass = 'bg-gray-400';
  }

  return L.divIcon({
    html: `<div class="relative w-8 h-8 flex items-center justify-center">
             <span class="absolute inline-flex h-full w-full rounded-full ${ringClass} opacity-40 animate-ping"></span>
             <div class="relative rounded-full ${colorClass} border-2 border-white w-4.5 h-4.5 shadow-lg flex items-center justify-center">
               <div class="w-1.5 h-1.5 rounded-full bg-white"></div>
             </div>
           </div>`,
    className: 'custom-div-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
};

const renderUserBadge = (badge: string) => {
  switch (badge) {
    case 'Scam Buster':
      return (
        <span className="inline-flex items-center gap-1 text-[9px] bg-red-100 text-red-700 border border-red-300 dark:bg-red-950/80 dark:text-red-400 dark:border-red-800 px-2 py-0.5 rounded-full font-extrabold uppercase">
          🔥 Scam Buster
        </span>
      );
    case 'Cyber Sentinel':
      return (
        <span className="inline-flex items-center gap-1 text-[9px] bg-purple-100 text-purple-700 border border-purple-300 dark:bg-purple-950/80 dark:text-purple-400 dark:border-purple-800 px-2 py-0.5 rounded-full font-extrabold uppercase">
          ⚡ Cyber Sentinel
        </span>
      );
    case 'Sentry':
      return (
        <span className="inline-flex items-center gap-1 text-[9px] bg-blue-100 text-blue-700 border border-blue-300 dark:bg-blue-950/80 dark:text-blue-400 dark:border-blue-800 px-2 py-0.5 rounded-full font-extrabold uppercase">
          🛡️ Sentry
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 text-[9px] bg-slate-100 text-slate-600 border border-slate-300 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700 px-2 py-0.5 rounded-full font-bold uppercase">
          General Contributor
        </span>
      );
  }
};

// Map click listener to select coordinates
function MapEventsHelper({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
}

// Map standard navigation controller
function MapFlyTo({ center, zoom }: { center: [number, number] | null; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom, { animate: true, duration: 1.5 });
    }
  }, [center, zoom, map]);
  return null;
}

interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  role: string;
  reportCount: number;
  badge: 'Sentry' | 'Cyber Sentinel' | 'Scam Buster' | 'General Contributor';
}

const TRANSLATIONS = {
  en: {
    dashboard: "Dashboard",
    mapView: "Map View",
    communityFeed: "Community Feed",
    adminPortal: "Admin Portal",
    reportNewScam: "Report New Scam",
    incidentTitle: "Incident Title",
    category: "Category",
    dateOccurred: "Date Occurred",
    locationName: "Location Name",
    presets: "Presets:",
    coordinates: "Geographic Coordinates",
    clickToAutoFill: "Click map to auto-fill",
    detailedDescription: "Detailed Description",
    detailedPlaceholder: "Provide precise details of the scam operating methods...",
    yourName: "Your Name (Optional)",
    anonymous: "Anonymous",
    submitIncident: "Submit Incident",
    savingReport: "Saving Report...",
    threatAlert: "Active Threat Alert",
    threatDesc: "Increased 'Phone Impersonation' phishing detected. Do not share codes. Plot reports by clicking anywhere on map.",
    totalReports: "Total Reports",
    verifiedCases: "Verified Cases",
    communityConfidence: "Community Confidence",
    realtimeActive: "✓ Real-time feed active",
    verifiedByAgents: "Verified by community safety agents",
    votes: "Votes",
    noReportsVoted: "No reports voted",
    regionalMap: "Regional Incident Map",
    livePlots: "LIVE PLOTS",
    clickToSet: "⚡ Click on map to auto-set coordinates for your report.",
    zoomLevel: "Zoom Level:",
    categoryDistribution: "Category Distribution",
    statisticalShares: "Statistical Shares",
    noDataPoints: "No data points available to compute charts.",
    communityStream: "Community Report Stream",
    filterStream: "Filter, query, and verify incoming community reports",
    searchAlerts: "Search alerts...",
    allCategories: "All Categories",
    loadingFeed: "Loading reports feed...",
    noReportsFound: "No scam reports matching criteria found in search registry.",
    tableTitle: "Incident Title & Details",
    tableCategory: "Category",
    tableLocation: "Location",
    tableReportedBy: "Reported By",
    tableStatus: "Verification Status / Votes",
    verified: "Verified",
    pending: "Logged",
    systemTime: "System Time",
    login: "Log In",
    logout: "Log Out",
    communityLogin: "Community Login",
    fullName: "Full Name",
    emailAddress: "Email Address",
    accessPortal: "Access Portal",
    cancel: "Cancel",
    successMsg: "Scam report successfully compiled and plotted.",
    successTitle: "Success!",
    voiceRecordStart: "Start Voice-Fill",
    voiceRecordListening: "Listening... Tap to Stop",
    voiceLangLabel: "Voice Language:",
    voiceClear: "Clear Input",
  },
  hi: {
    dashboard: "डैशबोर्ड",
    mapView: "मानचित्र देखें",
    communityFeed: "कम्युनिटी फ़ीड",
    adminPortal: "एडमिन पोर्टल",
    reportNewScam: "नया स्कैम रिपोर्ट करें",
    incidentTitle: "घटना का शीर्षक",
    category: "श्रेणी",
    dateOccurred: "घटना की तिथि",
    locationName: "स्थान का नाम",
    presets: "प्रीसेट:",
    coordinates: "भौगोलिक निर्देशांक",
    clickToAutoFill: "स्वतः भरने के लिए मानचित्र पर क्लिक करें",
    detailedDescription: "विस्तृत विवरण",
    detailedPlaceholder: "स्कैम के काम करने के तरीकों का सटीक विवरण प्रदान करें...",
    yourName: "आपका नाम (वैकल्पिक)",
    anonymous: "अनाम",
    submitIncident: "घटना सबमिट करें",
    savingReport: "रिपोर्ट सहेज रहे हैं...",
    threatAlert: "सक्रिय खतरा चेतावनी",
    threatDesc: "बढ़ती हुई 'फोन प्रतिरूपण' फ़िशिंग का पता चला है। कोड साझा न करें। मानचित्र पर कहीं भी क्लिक करके रिपोर्ट दर्ज करें।",
    totalReports: "कुल रिपोर्ट",
    verifiedCases: "सत्यापित मामले",
    communityConfidence: "कम्युनिटी का भरोसा",
    realtimeActive: "✓ रीयल-टाइम फ़ीड सक्रिय है",
    verifiedByAgents: "कम्युनिटी सुरक्षा एजेंटों द्वारा सत्यापित",
    votes: "वोट",
    noReportsVoted: "कोई रिपोर्ट वोट नहीं की गई",
    regionalMap: "क्षेत्रीय घटना मानचित्र",
    livePlots: "लाइव प्लॉट",
    clickToSet: "⚡ अपनी रिपोर्ट के लिए निर्देशांक स्वतः सेट करने के लिए मानचित्र पर क्लिक करें।",
    zoomLevel: "ज़ूम स्तर:",
    categoryDistribution: "श्रेणी वितरण",
    statisticalShares: "सांख्यिकीय हिस्सेदारी",
    noDataPoints: "चार्ट की गणना करने के लिए कोई डेटा उपलब्ध नहीं है।",
    communityStream: "कम्युनिटी रिपोर्ट स्ट्रीम",
    filterStream: "आने वाली कम्युनिटी रिपोर्ट को फ़िल्टर करें, खोजें और सत्यापित करें",
    searchAlerts: "अलर्ट खोजें...",
    allCategories: "सभी श्रेणियां",
    loadingFeed: "रिपोर्ट फ़ीड लोड हो रही है...",
    noReportsFound: "खोज रजिस्ट्री में मानदंडों से मेल खाने वाली कोई स्कैम रिपोर्ट नहीं मिली।",
    tableTitle: "घटना का शीर्षक और विवरण",
    tableCategory: "श्रेणी",
    tableLocation: "स्थान",
    tableReportedBy: "रिपोर्टकर्ता",
    tableStatus: "सत्यापन स्थिति / वोट",
    verified: "सत्यापित",
    pending: "लॉग किया गया",
    systemTime: "सिस्टम का समय",
    login: "लॉग इन करें",
    logout: "लॉग आउट",
    communityLogin: "कम्युनिटी लॉगिन",
    fullName: "पूरा नाम",
    emailAddress: "ईमेल पता",
    accessPortal: "पोर्टल एक्सेस करें",
    cancel: "रद्द करें",
    successMsg: "स्कैम रिपोर्ट सफलतापूर्वक संकलित और प्लॉट की गई।",
    successTitle: "सफलता!",
    voiceRecordStart: "बोलना शुरू करें",
    voiceRecordListening: "सुन रहा हूँ... रोकने के लिए क्लिक करें",
    voiceLangLabel: "आवाज की भाषा:",
    voiceClear: "इनपुट साफ करें",
  }
};

const CATEGORY_TRANSLATIONS: Record<string, Record<'en' | 'hi', string>> = {
  'Phishing/Email': { en: 'Phishing/Email', hi: 'फ़िशिंग/ईमेल' },
  'Phone Call/SMS': { en: 'Phone Call/SMS', hi: 'फ़ोन कॉल/एसएमएस' },
  'Online Marketplace': { en: 'Online Marketplace', hi: 'ऑनलाइन मार्केटप्लेस' },
  'Crypto/Investment': { en: 'Crypto/Investment', hi: 'क्रिप्टो/निवेश' },
  'Impersonation': { en: 'Impersonation', hi: 'प्रतिरूपण' },
  'Tech Support': { en: 'Tech Support', hi: 'तकनीकी सहायता' },
  'Identity Theft': { en: 'Identity Theft', hi: 'पहचान की चोरी' },
  'Other': { en: 'Other', hi: 'अन्य' },
};

export default function App() {
  const [reports, setReports] = useState<ScamReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<ScamReport | null>(null);
  const [analyzingReportId, setAnalyzingReportId] = useState<string | null>(null);
  
  // Unstructured Hinglish/Hindi AI extraction states
  const [hinglishText, setHinglishText] = useState<string>('');
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [extractionError, setExtractionError] = useState<string | null>(null);
  const [extractionSuccess, setExtractionSuccess] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Language Options State
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [langDropdown, setLangDropdown] = useState<boolean>(false);
  
  // Dark Mode State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  // Apply dark mode class to html element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Selected map focus point
  const [mapFocus, setMapFocus] = useState<[number, number] | null>([22.9734, 78.6569]); // Centered around Madhya Pradesh by default!
  const [mapZoom, setMapZoom] = useState<number>(6); // Slightly closer to MP

  // Voice Recording / Speech-to-Text States
  const [isVoiceRecording, setIsVoiceRecording] = useState<boolean>(false);
  const [voiceRecordingLang, setVoiceRecordingLang] = useState<'hi-IN' | 'en-IN'>('hi-IN');
  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);

  const toggleVoiceRecording = () => {
    if (isVoiceRecording) {
      if (recognitionInstance) {
        try {
          recognitionInstance.stop();
        } catch (e) {
          console.error(e);
        }
      }
      setIsVoiceRecording(false);
    } else {
      const SpeechRecAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecAPI) {
        setExtractionError(language === 'en' 
          ? "Your browser doesn't support speech recognition. Please use Google Chrome."
          : "आपका ब्राउज़र स्पीच रिकग्निशन का समर्थन नहीं करता है। कृपया गूगल क्रोम का उपयोग करें।"
        );
        return;
      }

      try {
        const rec = new SpeechRecAPI();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = voiceRecordingLang;

        rec.onstart = () => {
          setIsVoiceRecording(true);
          setExtractionError(null);
          setExtractionSuccess(false);
        };

        rec.onresult = (event: any) => {
          let currentTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              currentTranscript += event.results[i][0].transcript;
            }
          }
          if (currentTranscript) {
            setHinglishText(prev => prev + (prev ? ' ' : '') + currentTranscript);
          }
        };

        rec.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error);
          setIsVoiceRecording(false);
          if (event.error === 'not-allowed') {
            setExtractionError(language === 'en'
              ? "Microphone access denied. Please grant permission in browser settings."
              : "माइक्रोफोन एक्सेस अस्वीकार कर दिया गया। कृपया ब्राउज़र सेटिंग्स में अनुमति दें।"
            );
          } else {
            setExtractionError(`Voice Error: ${event.error}`);
          }
        };

        rec.onend = () => {
          setIsVoiceRecording(false);
        };

        rec.start();
        setRecognitionInstance(rec);
      } catch (e: any) {
        console.error("Speech init error:", e);
        setExtractionError(`Init error: ${e.message}`);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (recognitionInstance) {
        try {
          recognitionInstance.stop();
        } catch (e) {
          // ignore
        }
      }
    };
  }, [recognitionInstance]);

  // Form State
  const [formTitle, setFormTitle] = useState<string>('');
  const [formCategory, setFormCategory] = useState<string>('Phishing/Email');
  const [formLocationName, setFormLocationName] = useState<string>('');
  const [formLat, setFormLat] = useState<string>('');
  const [formLng, setFormLng] = useState<string>('');
  const [formDescription, setFormDescription] = useState<string>('');
  const [formReporter, setFormReporter] = useState<string>('');
  const [formDate, setFormDate] = useState<string>(new Date().toISOString().split('T')[0]);
  
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);
  const [submitLoading, setSubmitLoading] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  // User Auth State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const [user, setUser] = useState<UserProfile | null>({
    name: 'Prateek Namdeo',
    email: 'prateeknamdeo08@gmail.com',
    avatar: 'PN',
    role: 'Community Admin',
    reportCount: 12,
    badge: 'Cyber Sentinel'
  });
  const [showUserDropdown, setShowUserDropdown] = useState<boolean>(false);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);

  // Temporary login form state
  const [loginEmail, setLoginEmail] = useState<string>('');
  const [loginName, setLoginName] = useState<string>('');

  // Fetch reports on mount
  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/reports');
      const json = await response.json();
      if (json.success) {
        setReports(json.data);
        setError(null);
      } else {
        setError(json.message || 'Failed to fetch reports.');
      }
    } catch (err: any) {
      console.error(err);
      setError('Could not connect to the Express API backend. Ensure server.ts is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // Handle report upvote
  const handleUpvote = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const response = await fetch(`/api/reports/${id}/upvote`, {
        method: 'POST',
      });
      const json = await response.json();
      if (json.success) {
        setReports(prev => prev.map(r => r.id === id ? { ...r, upvotes: json.upvotes } : r));
        if (selectedReport && selectedReport.id === id) {
          setSelectedReport(prev => prev ? { ...prev, upvotes: json.upvotes } : null);
        }
      }
    } catch (err) {
      console.error('Error upvoting report:', err);
    }
  };

  // Trigger AI Cyber Analysis live for any report on-demand
  const handleTriggerAnalysis = async (id: string) => {
    setAnalyzingReportId(id);
    try {
      const response = await fetch(`/api/reports/${id}/analyze`, {
        method: 'POST',
      });
      const json = await response.json();
      if (json.success) {
        // Update reports list state
        setReports(prev => prev.map(r => r.id === id ? json.data : r));
        // Update currently viewed report state
        setSelectedReport(json.data);
      } else {
        console.error('Failed to trigger AI analysis:', json.message);
      }
    } catch (err) {
      console.error('Error triggering AI analysis:', err);
    } finally {
      setAnalyzingReportId(null);
    }
  };

  const getPresetCoordsForLocation = (loc: string): { lat: string; lng: string; name: string } | null => {
    const clean = loc.toLowerCase().trim();
    if (clean.includes('bhopal')) {
      return { lat: '23.2599', lng: '77.4126', name: 'Bhopal, Madhya Pradesh' };
    }
    if (clean.includes('sagar')) {
      return { lat: '23.8388', lng: '78.7378', name: 'Sagar, Madhya Pradesh' };
    }
    if (clean.includes('indore')) {
      return { lat: '22.7196', lng: '75.8577', name: 'Indore, Madhya Pradesh' };
    }
    if (clean.includes('jabalpur')) {
      return { lat: '23.1815', lng: '79.9864', name: 'Jabalpur, Madhya Pradesh' };
    }
    if (clean.includes('gwalior')) {
      return { lat: '26.2183', lng: '78.1828', name: 'Gwalior, Madhya Pradesh' };
    }
    if (clean.includes('mumbai')) {
      return { lat: '19.0760', lng: '72.8777', name: 'Mumbai, Maharashtra' };
    }
    if (clean.includes('delhi')) {
      return { lat: '28.6139', lng: '77.2090', name: 'New Delhi, Delhi' };
    }
    if (clean.includes('bengaluru') || clean.includes('bangalore')) {
      return { lat: '12.9716', lng: '77.5946', name: 'Bengaluru, Karnataka' };
    }
    return null;
  };

  const handleExtractDetails = async () => {
    if (!hinglishText.trim()) return;
    setIsExtracting(true);
    setExtractionError(null);
    setExtractionSuccess(false);

    try {
      const response = await fetch('/api/extract-scam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: hinglishText })
      });
      const json = await response.json();
      if (json.success && json.data) {
        const ext = json.data;
        // Map category
        let mappedCat = 'Other';
        if (ext.scamCategory === 'Financial') mappedCat = 'Phone Call/SMS';
        else if (ext.scamCategory === 'Phishing') mappedCat = 'Phishing/Email';
        else if (ext.scamCategory === 'Job Fraud') mappedCat = 'Other';
        else if (ext.scamCategory === 'Lottery/Prize') mappedCat = 'Phone Call/SMS';
        else if (ext.scamCategory === 'Social Media') mappedCat = 'Impersonation';
        
        setFormCategory(mappedCat);

        // Fill description with summary or original text, or both
        let desc = ext.summary || '';
        if (ext.amountLost && ext.amountLost > 0) {
          desc += `\n\n[नुकसान राशि / Loss Amount: ₹${ext.amountLost}]`;
        }
        if (ext.originalText) {
          desc += `\n\nमूल विवरण / Original report:\n"${ext.originalText}"`;
        }
        setFormDescription(desc);

        // Fill Title
        const lossStr = ext.amountLost && ext.amountLost > 0 ? ` (₹${ext.amountLost} Loss)` : '';
        const catLabel = ext.scamCategory || 'Cyber';
        const locLabel = ext.location || 'Reported';
        setFormTitle(`${catLabel} Scam reported in ${locLabel}${lossStr}`);

        // Handle Location and Coords
        if (ext.location) {
          setFormLocationName(ext.location);
          const coords = getPresetCoordsForLocation(ext.location);
          if (coords) {
            setFormLocationName(coords.name);
            setFormLat(coords.lat);
            setFormLng(coords.lng);
            setMapFocus([parseFloat(coords.lat), parseFloat(coords.lng)]);
            setMapZoom(12);
          } else {
            setFormLat('22.9734');
            setFormLng('78.6569');
          }
        } else {
          setFormLocationName('Central India');
          setFormLat('22.9734');
          setFormLng('78.6569');
        }

        setExtractionSuccess(true);
      } else {
        setExtractionError(json.message || 'Failed to analyze text.');
      }
    } catch (err) {
      console.error('Error extracting scam details:', err);
      setExtractionError('Connection error to extraction service.');
    } finally {
      setIsExtracting(false);
    }
  };

  // Predefined geographic pins for popular cities in India for easy auto-filling
  const handlePresetLocation = (city: string) => {
    switch (city) {
      case 'Mumbai':
        setFormLocationName('Mumbai, Maharashtra');
        setFormLat('19.0760');
        setFormLng('72.8777');
        break;
      case 'New Delhi':
        setFormLocationName('New Delhi, Delhi');
        setFormLat('28.6139');
        setFormLng('77.2090');
        break;
      case 'Bengaluru':
        setFormLocationName('Bengaluru, Karnataka');
        setFormLat('12.9716');
        setFormLng('77.5946');
        break;
      case 'Kolkata':
        setFormLocationName('Kolkata, West Bengal');
        setFormLat('22.5726');
        setFormLng('88.3639');
        break;
      case 'Hyderabad':
        setFormLocationName('Hyderabad, Telangana');
        setFormLat('17.3850');
        setFormLng('78.4867');
        break;
      case 'Chennai':
        setFormLocationName('Chennai, Tamil Nadu');
        setFormLat('13.0827');
        setFormLng('80.2707');
        break;
    }
  };

  // Map click handler to fill lat/lng coordinates in the form
  const handleMapClick = (lat: number, lng: number) => {
    setFormLat(lat.toFixed(5));
    setFormLng(lng.toFixed(5));
    if (!formLocationName) {
      setFormLocationName(`Pinned coordinates (${lat.toFixed(3)}, ${lng.toFixed(3)})`);
    }
  };

  // Submit new report
  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitSuccess(false);

    if (!formTitle || !formLocationName || !formLat || !formLng || !formDescription) {
      setFormError('All fields marked * are strictly required.');
      return;
    }

    const latNum = parseFloat(formLat);
    const lngNum = parseFloat(formLng);

    if (isNaN(latNum) || latNum < -90 || latNum > 90 || isNaN(lngNum) || lngNum < -180 || lngNum > 180) {
      setFormError('Latitude must be between -90 and 90. Longitude must be between -180 and 180.');
      return;
    }

    setSubmitLoading(true);

    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: formTitle,
          category: formCategory,
          locationName: formLocationName,
          location: {
            lat: latNum,
            lng: lngNum
          },
          description: formDescription,
          reporterName: formReporter || (isLoggedIn && user ? user.name : 'Anonymous'),
          reporterEmail: isLoggedIn && user ? user.email : undefined,
          dateOccurred: formDate
        })
      });

      const json = await response.json();
      if (json.success) {
        setSubmitSuccess(true);
        // Refresh local data
        setReports(prev => [json.data, ...prev]);
        // Focus new report on the map
        setMapFocus([latNum, lngNum]);
        setMapZoom(11);
        
        // Update user state with updated gamification stats from backend!
        if (json.user) {
          setUser(json.user);
        }
        
        // Reset form inputs except date/category
        setFormTitle('');
        setFormLocationName('');
        setFormLat('');
        setFormLng('');
        setFormDescription('');
        setFormReporter('');
      } else {
        setFormError(json.message || 'Submission failed.');
      }
    } catch (err) {
      setFormError('Failed to connect to the backend server to submit the report.');
    } finally {
      setSubmitLoading(false);
    }
  };

  // Filter and search logic
  const filteredReports = reports.filter(r => {
    const matchesSearch = 
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.locationName.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || r.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // Analytics aggregate calculations
  const categoryChartData = Object.keys(CATEGORY_COLORS).map(cat => {
    const count = reports.filter(r => r.category === cat).length;
    return { name: cat, reports: count, fill: CATEGORY_COLORS[cat] };
  }).filter(data => data.reports > 0);

  // Status metrics
  const totalReportsCount = reports.length;
  const pendingReportsCount = reports.filter(r => r.status === 'pending').length;
  const verifiedReportsCount = reports.filter(r => r.status === 'verified').length;
  const upvoteLeader = reports.reduce((max, r) => r.upvotes > (max?.upvotes || 0) ? r : max, null as ScamReport | null);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans antialiased flex flex-col transition-colors duration-200">
      {/* Upper Top Navbar / Header */}
      <header className="h-16 flex items-center justify-between px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0 sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-red-600 rounded flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-800 dark:text-slate-100 font-display">
            SCAMWATCH<span className="text-red-600">HQ</span>
          </span>
        </div>
        
        <nav className="hidden md:flex gap-6 h-full">
          <a href="#" className="flex items-center h-full px-1 border-b-2 border-red-600 text-slate-900 dark:text-slate-100 font-semibold text-sm">
            {TRANSLATIONS[language].dashboard}
          </a>
          <a href="#map-section" className="flex items-center h-full px-1 border-b-2 border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 text-sm">
            {TRANSLATIONS[language].mapView}
          </a>
          <a href="#feed-section" className="flex items-center h-full px-1 border-b-2 border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 text-sm">
            {TRANSLATIONS[language].communityFeed}
          </a>
        </nav>

        <div className="flex items-center gap-3">
          {/* Dark Mode Toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 transition"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            id="btn-dark-mode"
          >
            {isDarkMode ? <Sun className="h-3.5 w-3.5 text-amber-500" /> : <Moon className="h-3.5 w-3.5 text-slate-600" />}
          </button>

          {/* Language Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setLangDropdown(!langDropdown)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 transition"
              id="btn-lang-selector"
            >
              <span>🌐</span>
              <span>{language === 'en' ? 'English' : 'हिंदी'}</span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>
            {langDropdown && (
              <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl py-1 z-[999] animate-fadeIn">
                <button
                  onClick={() => {
                    setLanguage('en');
                    setLangDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-xs transition ${language === 'en' ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'}`}
                >
                  English
                </button>
                <button
                  onClick={() => {
                    setLanguage('hi');
                    setLangDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-xs transition ${language === 'hi' ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'}`}
                >
                  हिंदी
                </button>
              </div>
            )}
          </div>

          <button
            onClick={fetchReports}
            className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 transition"
            title="Refresh database"
            id="btn-refresh-data"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>

          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block"></div>

          {isLoggedIn && user ? (
            <div className="relative">
              <button 
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 p-1.5 rounded-lg transition"
              >
                <div className="text-right leading-none hidden sm:block">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{user.name}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">{user.role}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center text-xs font-bold shadow-sm relative">
                  {user.avatar}
                  <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-500 text-[8px] border border-white dark:border-slate-900 text-white" title="Active badge rank">
                    {user.badge === 'Scam Buster' ? '🔥' : user.badge === 'Cyber Sentinel' ? '⚡' : user.badge === 'Sentry' ? '🛡️' : '👤'}
                  </span>
                </div>
                <ChevronDown className="h-3 w-3 text-slate-400 hidden sm:block" />
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl py-2 z-[999] animate-fadeIn text-left">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700 space-y-1">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{user.name}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                    <div className="flex flex-col gap-1 pt-1.5">
                      <div className="text-[9px] text-slate-400">
                        Total Reports: <strong className="text-slate-700 dark:text-slate-300 font-mono">{user.reportCount || 0}</strong>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] text-slate-400">Rank Badge:</span>
                        {renderUserBadge(user.badge)}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsLoggedIn(false);
                      setUser(null);
                      setShowUserDropdown(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2 transition"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{TRANSLATIONS[language].logout}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => setShowLoginModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 transition shadow-sm"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{TRANSLATIONS[language].login}</span>
            </button>
          )}
        </div>
      </header>

      {/* Live Threat Ticker Component */}
      <ThreatTicker language={language} />

      {/* Main Container Workspace */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-[calc(100vh-4rem)]">
        
        {/* LEFT SIDEBAR: SUBMISSION FORM & HELPLINE */}
        <aside className="w-full lg:w-[340px] bg-white dark:bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 p-6 flex flex-col gap-6 shrink-0 overflow-y-auto transition-colors duration-200">
          
          {/* Emergency Helpline sticky panel */}
          <HelplinePanel language={language} />

          <section className="space-y-4">
            <h2 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
              {TRANSLATIONS[language].reportNewScam}
            </h2>

            {/* AI Hinglish / Hindi Smart Auto-Fill Block */}
            <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-150 dark:border-indigo-900/50 space-y-3 shadow-sm animate-fadeIn">
              <div className="flex items-center gap-2 text-indigo-950 dark:text-indigo-350">
                <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400 animate-pulse" />
                <h3 className="text-xs font-bold tracking-tight uppercase font-display">
                  {language === 'en' ? 'Hinglish AI Smart-Fill' : 'हिंग्लिश एआई स्मार्ट-फिल'}
                </h3>
              </div>
              <p className="text-[10px] text-indigo-750 dark:text-indigo-400 leading-normal">
                {language === 'en' 
                  ? 'Paste unstructured conversational Hindi/Hinglish chat logs or descriptions. Gemini will auto-extract details below!' 
                  : 'अव्यवस्थित हिंदी/हिंग्लिश चैट या विवरण यहाँ पेस्ट करें। जेमिनी एआई स्वचालित रूप से विवरण निकालकर फ़ॉर्म भर देगा!'}
              </p>
              
              <div className="space-y-2">
                <div className="relative">
                  <textarea
                    rows={3}
                    value={hinglishText}
                    onChange={(e) => setHinglishText(e.target.value)}
                    placeholder={language === 'en' 
                      ? "e.g., 'Mere sath Sagar me UPI fraud ho gaya, unhone bank call karke ₹15000 nikalwa liye...'" 
                      : "जैसे: 'मेरे साथ सागर में यूपीआई फ्रॉड हो गया, उन्होंने बैंक कॉल करके ₹15000 निकलवा लिए...'"
                    }
                    className="w-full px-2.5 py-2 text-xs border border-indigo-200 dark:border-indigo-900/65 rounded focus:ring-2 focus:ring-indigo-500 outline-none transition bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-550 resize-none pb-8"
                  />
                  {hinglishText && (
                    <button
                      type="button"
                      onClick={() => setHinglishText('')}
                      className="absolute right-2 bottom-2 text-[10px] font-mono text-slate-400 hover:text-red-500 transition px-1 rounded bg-slate-100 dark:bg-slate-700/60 cursor-pointer"
                      title={TRANSLATIONS[language].voiceClear}
                    >
                      {TRANSLATIONS[language].voiceClear}
                    </button>
                  )}
                </div>

                {/* Voice Input Section */}
                <div className="bg-white dark:bg-slate-900/40 p-2 rounded-lg border border-indigo-100 dark:border-indigo-950/50 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-400 dark:text-slate-500 font-mono">
                      {TRANSLATIONS[language].voiceLangLabel}
                    </span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setVoiceRecordingLang('hi-IN')}
                        className={`px-1.5 py-0.5 rounded transition text-[9px] font-bold ${
                          voiceRecordingLang === 'hi-IN'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-150 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        हिंदी (Hindi)
                      </button>
                      <button
                        type="button"
                        onClick={() => setVoiceRecordingLang('en-IN')}
                        className={`px-1.5 py-0.5 rounded transition text-[9px] font-bold ${
                          voiceRecordingLang === 'en-IN'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-150 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        Hinglish / En
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={toggleVoiceRecording}
                    className={`w-full py-1.5 rounded text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      isVoiceRecording
                        ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse'
                        : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-indigo-950 dark:text-indigo-300'
                    }`}
                  >
                    {isVoiceRecording ? (
                      <>
                        <Mic className="h-3.5 w-3.5 text-white animate-bounce" />
                        <span>{TRANSLATIONS[language].voiceRecordListening}</span>
                      </>
                    ) : (
                      <>
                        <MicOff className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                        <span>{TRANSLATIONS[language].voiceRecordStart}</span>
                      </>
                    )}
                  </button>
                </div>
                
                {extractionSuccess && (
                  <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-medium flex items-center gap-1.5 animate-fadeIn">
                    <CheckCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{language === 'en' ? 'Form successfully auto-populated!' : 'फ़ॉर्म सफलतापूर्वक स्वतः भर दिया गया!'}</span>
                  </div>
                )}

                {extractionError && (
                  <div className="p-2 rounded bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-[10px] font-medium flex items-center gap-1.5 animate-fadeIn">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{extractionError}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleExtractDetails}
                  disabled={isExtracting || !hinglishText.trim()}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 text-white py-2 rounded text-xs font-bold tracking-wider transition-all flex items-center justify-center gap-1.5 shadow cursor-pointer border border-transparent hover:border-indigo-500/30"
                >
                  {isExtracting ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      <span>{language === 'en' ? 'Extracting Details...' : 'विवरण निकाला जा रहा है...'}</span>
                    </>
                  ) : (
                    <>
                      <Bot className="h-3.5 w-3.5" />
                      <span>{language === 'en' ? 'AI Extract & Populate' : 'एआई निकालें और भरें'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            
            <form onSubmit={handleSubmitReport} className="space-y-4">
              
              {submitSuccess && (
                <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-400 text-xs flex items-start space-x-2 animate-fadeIn">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold">{TRANSLATIONS[language].successTitle}</p>
                    <p>{TRANSLATIONS[language].successMsg}</p>
                  </div>
                </div>
              )}

              {formError && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-400 text-xs flex items-start space-x-2 animate-fadeIn">
                  <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
                  <p>{formError}</p>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  {TRANSLATIONS[language].incidentTitle} *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Fake Bank SMS"
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {TRANSLATIONS[language].category} *
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-2 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    {Object.keys(CATEGORY_COLORS).map(cat => (
                      <option key={cat} value={cat}>
                        {CATEGORY_TRANSLATIONS[cat]?.[language] || cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {TRANSLATIONS[language].dateOccurred}
                  </label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-2 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded focus:ring-2 focus:ring-red-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {TRANSLATIONS[language].locationName} *
                  </label>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500">
                    {TRANSLATIONS[language].presets}
                  </span>
                </div>
                <input
                  type="text"
                  required
                  value={formLocationName}
                  onChange={(e) => setFormLocationName(e.target.value)}
                  placeholder="City, State"
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
                <div className="flex flex-wrap gap-1 mt-1">
                  {['Mumbai', 'New Delhi', 'Bengaluru', 'Kolkata', 'Hyderabad', 'Chennai'].map(city => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => handlePresetLocation(city)}
                      className="text-[9px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition font-medium"
                    >
                      {city}
                    </button>
                  ))}
                </div>
              </div>

              {/* Geographic selection fields */}
              <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-red-600 dark:text-red-500" /> {TRANSLATIONS[language].coordinates} *
                  </span>
                  <span className="text-[9px] text-slate-400 dark:text-slate-500">{TRANSLATIONS[language].clickToAutoFill}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    step="any"
                    required
                    value={formLat}
                    onChange={(e) => setFormLat(e.target.value)}
                    placeholder="Latitude"
                    className="w-full text-xs px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-red-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                  <input
                    type="number"
                    step="any"
                    required
                    value={formLng}
                    onChange={(e) => setFormLng(e.target.value)}
                    placeholder="Longitude"
                    className="w-full text-xs px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-red-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  {TRANSLATIONS[language].detailedDescription} *
                </label>
                <textarea
                  required
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder={TRANSLATIONS[language].detailedPlaceholder}
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 resize-none animate-none"
                ></textarea>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  {TRANSLATIONS[language].yourName}
                </label>
                <input
                  type="text"
                  value={formReporter}
                  onChange={(e) => setFormReporter(e.target.value)}
                  placeholder={isLoggedIn && user ? user.name : TRANSLATIONS[language].anonymous}
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded focus:ring-2 focus:ring-red-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <button
                type="submit"
                disabled={submitLoading}
                className="w-full bg-slate-900 dark:bg-slate-800 text-white dark:text-slate-100 py-2.5 rounded font-bold text-sm hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors cursor-pointer shadow flex items-center justify-center gap-2 border border-transparent dark:border-slate-750"
              >
                {submitLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin text-white" />
                    <span>{TRANSLATIONS[language].savingReport}</span>
                  </>
                ) : (
                  <>
                    <PlusCircle className="h-4 w-4" />
                    <span>{TRANSLATIONS[language].submitIncident}</span>
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Quick Safety Guide Checkbox */}
          <section className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-100 dark:border-red-900/40">
              <p className="text-xs font-bold text-red-800 dark:text-red-400 uppercase mb-1">
                {TRANSLATIONS[language].threatAlert}
              </p>
              <p className="text-xs text-red-700 dark:text-red-400 leading-normal font-medium">
                {TRANSLATIONS[language].threatDesc}
              </p>
            </div>
          </section>
        </aside>

        {/* RIGHT WORKSPACE PANELS */}
        <div className="flex-1 flex flex-col p-6 gap-6 overflow-y-auto">
          
          {/* Dashboard Stats Panel */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 shrink-0">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between transition-colors duration-200">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {TRANSLATIONS[language].totalReports}
              </p>
              <h3 className="text-3xl font-bold mt-1 tracking-tight font-display text-slate-800 dark:text-slate-100">{totalReportsCount}</h3>
              <p className="text-xs text-green-600 dark:text-green-400 mt-2 font-medium">{TRANSLATIONS[language].realtimeActive}</p>
            </div>
            
            <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between transition-colors duration-200">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {TRANSLATIONS[language].verifiedCases}
              </p>
              <h3 className="text-3xl font-bold mt-1 tracking-tight font-display text-emerald-600 dark:text-emerald-400">{verifiedReportsCount}</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">{TRANSLATIONS[language].verifiedByAgents}</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between transition-colors duration-200">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {TRANSLATIONS[language].communityConfidence}
              </p>
              <h3 className="text-xl font-bold mt-1.5 text-red-600 dark:text-red-400 truncate font-display">
                {upvoteLeader ? `${upvoteLeader.upvotes} ${TRANSLATIONS[language].votes}` : `0 ${TRANSLATIONS[language].votes}`}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-450 mt-1.5 truncate">
                {upvoteLeader ? upvoteLeader.title : TRANSLATIONS[language].noReportsVoted}
              </p>
            </div>
          </div>

          {/* Advanced Visual Analytics Charts Section (Donut & Trend Graphs) */}
          <ScamCharts reports={reports} language={language} />

          {/* Interactive Mid Row: Interactive Map & Incident Plotter */}
          <div className="grid grid-cols-1 gap-6 min-h-[420px]" id="map-section">
            <MapWidget 
              reports={reports}
              mapFocus={mapFocus}
              mapZoom={mapZoom}
              onMapClick={handleMapClick}
              language={language}
              isDarkMode={isDarkMode}
              categoryColors={CATEGORY_COLORS}
              categoryTranslations={CATEGORY_TRANSLATIONS}
              createPulsingIcon={createPulsingIcon}
              handleUpvote={handleUpvote}
              onSelectReport={setSelectedReport}
            />
          </div>

          {/* Bottom Feed: Live Database Stream */}
          <div id="feed-section" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col shadow-sm transition-colors duration-200">
            <div className="p-4 border-b border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {TRANSLATIONS[language].communityStream}
                </h3>
                <p className="text-[10px] text-slate-400 dark:text-slate-500">
                  {TRANSLATIONS[language].filterStream}
                </p>
              </div>

              {/* Search & Filters */}
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-450 dark:text-slate-500" />
                  <input
                    type="text"
                    placeholder={TRANSLATIONS[language].searchAlerts}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="text-xs pl-8 pr-3.5 py-1.5 w-full sm:w-44 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded focus:ring-1 focus:ring-red-500 outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
                  />
                </div>

                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="text-xs px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded focus:ring-1 focus:ring-red-500 outline-none text-slate-900 dark:text-slate-100"
                >
                  <option value="All">{TRANSLATIONS[language].allCategories}</option>
                  {Object.keys(CATEGORY_COLORS).map(cat => (
                    <option key={cat} value={cat}>
                      {CATEGORY_TRANSLATIONS[cat]?.[language] || cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="py-20 text-center text-slate-450 dark:text-slate-550 text-sm flex flex-col items-center justify-center space-y-2">
                <RefreshCw className="h-6 w-6 animate-spin text-slate-500" />
                <span>{TRANSLATIONS[language].loadingFeed}</span>
              </div>
            ) : filteredReports.length === 0 ? (
              <div className="py-20 text-center text-slate-400 dark:text-slate-500 text-sm">
                {TRANSLATIONS[language].noReportsFound}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-900/40 text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <th className="px-5 py-3">{TRANSLATIONS[language].tableTitle}</th>
                      <th className="px-5 py-3">{TRANSLATIONS[language].tableCategory}</th>
                      <th className="px-5 py-3">{TRANSLATIONS[language].tableLocation}</th>
                      <th className="px-5 py-3">{TRANSLATIONS[language].tableReportedBy}</th>
                      <th className="px-5 py-3 text-right">{TRANSLATIONS[language].tableStatus}</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs divide-y divide-slate-100 dark:divide-slate-850">
                    {filteredReports.map((report) => (
                      <tr 
                        key={report.id}
                        onClick={() => {
                          setMapFocus([report.location.lat, report.location.lng]);
                          setMapZoom(12);
                          setSelectedReport(report);
                        }}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors duration-150 cursor-pointer group border-b border-slate-100 dark:border-slate-850"
                      >
                        <td className="px-5 py-3.5">
                          <div className="space-y-1">
                            <span className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors flex items-center gap-1">
                              {report.title} <ChevronRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity text-red-500" />
                            </span>
                            <p className="text-slate-500 dark:text-slate-400 line-clamp-1 max-w-md">{report.description}</p>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span 
                            className="inline-block text-[10px] font-mono tracking-wider px-2 py-0.5 rounded font-semibold text-white" 
                            style={{ backgroundColor: CATEGORY_COLORS[report.category] || '#6366f1' }}
                          >
                            {CATEGORY_TRANSLATIONS[report.category]?.[language] || report.category}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-slate-650 dark:text-slate-350">
                          📍 {report.locationName}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-slate-500 dark:text-slate-450">
                          {report.reporterName}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end space-x-1.5">
                            {report.status === 'verified' ? (
                              <span className="text-[9px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 px-1.5 py-0.5 rounded font-bold uppercase shrink-0">
                                ✓ {TRANSLATIONS[language].verified}
                              </span>
                            ) : (
                              <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-1.5 py-0.5 rounded font-bold uppercase shrink-0">
                                {TRANSLATIONS[language].pending}
                              </span>
                            )}
                            
                            {/* Upvote Button */}
                            <button
                              onClick={(e) => handleUpvote(report.id, e)}
                              className="flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition text-xs font-bold"
                            >
                              <ThumbsUp className="h-3 w-3 text-slate-500 dark:text-slate-450" />
                              <span>{report.upvotes}</span>
                            </button>

                            {/* WhatsApp Share Button */}
                            <a
                              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                                `🚨 *SCAM ALERT via SCAMWATCHHQ* 🚨\n\n*Incident:* ${report.title}\n📂 *Category:* ${CATEGORY_TRANSLATIONS[report.category]?.[language] || report.category}\n📍 *Location:* ${report.locationName}\n⚠️ *Details:* ${report.description}\n\nStay vigilant and help protect others. Report scam threats live at ScamWatchHQ!`
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center space-x-1 px-2.5 py-1 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 transition text-xs font-bold shrink-0"
                              title="Share on WhatsApp"
                            >
                              <Share2 className="h-3 w-3" />
                              <span className="hidden md:inline">Share</span>
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="bg-slate-50 dark:bg-slate-900/50 px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                {language === 'en' ? (
                  <>Displaying <strong>{filteredReports.length}</strong> of <strong>{reports.length}</strong> community reports</>
                ) : (
                  <><strong>{reports.length}</strong> में से <strong>{filteredReports.length}</strong> कम्युनिटी रिपोर्ट प्रदर्शित हो रही हैं</>
                )}
              </span>
              <span className="text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold px-2 py-0.5 rounded font-mono">POSTGRES COMPATIBLE</span>
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <Footer language={language} />

      {/* Beautiful Simulated Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-[1000] p-4 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-sm overflow-hidden">
            <div className="bg-slate-900 dark:bg-slate-950 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-red-500" />
                <h3 className="font-bold text-sm uppercase tracking-wider">
                  {TRANSLATIONS[language].communityLogin}
                </h3>
              </div>
              <button 
                onClick={() => setShowLoginModal(false)}
                className="text-slate-400 hover:text-white text-xs font-semibold"
              >
                {TRANSLATIONS[language].cancel}
              </button>
            </div>
            
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if (loginName.trim() && loginEmail.trim()) {
                  setIsLoggedIn(true);
                  const initials = loginName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U';
                  setUser({
                    name: loginName,
                    email: loginEmail,
                    avatar: initials,
                    role: 'Verified Contributor'
                    ,
                    reportCount: 0,
                    badge: 'General Contributor'
                  });
                  setShowLoginModal(false);
                  setLoginName('');
                  setLoginEmail('');
                }
              }}
              className="p-5 space-y-4"
            >
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  {TRANSLATIONS[language].fullName}
                </label>
                <input
                  type="text"
                  required
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  placeholder="e.g. Prateek Namdeo"
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded focus:ring-2 focus:ring-red-500 outline-none transition bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  {TRANSLATIONS[language].emailAddress}
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="e.g. prateek@example.com"
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded focus:ring-2 focus:ring-red-500 outline-none transition bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white py-2 rounded font-bold text-xs transition shadow cursor-pointer"
              >
                {TRANSLATIONS[language].accessPortal}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* AI Cyber Analyst Insights Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-[1100] p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] my-8 animate-scaleUp">
            {/* Header */}
            <div className="p-6 bg-slate-950 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-red-600 p-2 rounded-lg">
                  <ShieldCheck className="h-5 w-5 text-white animate-pulse" />
                </div>
                <div>
                  <h3 className="font-bold text-sm md:text-base uppercase tracking-wider font-display">
                    {language === 'en' ? 'Incident Intelligence & Cyber Analysis' : 'घटना इंटेलिजेंस और साइबर विश्लेषण'}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono">
                    ID: #{selectedReport.id} • Registered via Secure Node
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedReport(null)}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content Area */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-900 dark:text-slate-100">
              
              {/* Original Report Details */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span 
                    className="inline-block text-[10px] font-mono tracking-wider px-2 py-0.5 rounded font-bold text-white uppercase" 
                    style={{ backgroundColor: CATEGORY_COLORS[selectedReport.category] || '#6366f1' }}
                  >
                    {CATEGORY_TRANSLATIONS[selectedReport.category]?.[language] || selectedReport.category}
                  </span>
                  {selectedReport.aiAnalysis && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-bold uppercase animate-pulse">
                      <Bot className="h-3 w-3" /> Gemini AI Certified
                    </span>
                  )}
                  {selectedReport.status === 'verified' && (
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold uppercase">
                      ✓ Verified Incident
                    </span>
                  )}
                </div>

                <h4 className="text-lg md:text-xl font-bold tracking-tight text-slate-950 dark:text-white leading-tight font-display">
                  {selectedReport.title}
                </h4>

                {/* Meta details strip */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-3 bg-slate-50 dark:bg-slate-850 rounded-xl border border-slate-150 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <span className="truncate"><strong>Location:</strong> {selectedReport.locationName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    <span><strong>Occurred:</strong> {selectedReport.dateOccurred}</span>
                  </div>
                  <div className="flex items-center gap-2 col-span-2 md:col-span-1">
                    <User className="h-4 w-4 text-slate-400" />
                    <span className="truncate"><strong>Reporter:</strong> {selectedReport.reporterName}</span>
                  </div>
                </div>

                {/* Raw Incident Narrative */}
                <div className="space-y-1.5">
                  <h5 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
                    {language === 'en' ? 'Original Victim Narrative' : 'मूल शिकार विवरण'}
                  </h5>
                  <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-xl border-l-4 border-slate-400 dark:border-slate-700 italic text-sm text-slate-750 dark:text-slate-300 leading-relaxed">
                    "{selectedReport.description}"
                  </div>
                </div>
              </div>

              {/* AI Cyber Analyst Insights */}
              <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h5 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <Bot className="h-4 w-4 text-indigo-500" />
                    {language === 'en' ? 'AI Cybersecurity Analyst Verdict' : 'एआई साइबर सुरक्षा विश्लेषक का फैसला'}
                  </h5>
                  
                  {selectedReport.aiAnalysis && (
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Risk Level:</span>
                      {selectedReport.aiAnalysis.riskLevel === 'High' ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-red-500/10 text-red-500 dark:text-red-400 border border-red-500/25 px-2.5 py-1 rounded-full uppercase font-mono animate-pulse">
                          <AlertTriangle className="h-3 w-3" /> {language === 'en' ? 'High Risk' : 'उच्च जोखिम'}
                        </span>
                      ) : selectedReport.aiAnalysis.riskLevel === 'Medium' ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/25 px-2.5 py-1 rounded-full uppercase font-mono">
                          <AlertTriangle className="h-3 w-3" /> {language === 'en' ? 'Medium Risk' : 'मध्यम जोखिम'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-green-500/10 text-green-500 dark:text-green-400 border border-green-500/25 px-2.5 py-1 rounded-full uppercase font-mono">
                          <CheckCircle className="h-3 w-3" /> {language === 'en' ? 'Low Risk' : 'कम जोखिम'}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {selectedReport.aiAnalysis ? (
                  <div className="space-y-5 animate-fadeIn">
                    
                    {/* Core Categorization and Summary */}
                    <div className="p-4 rounded-xl bg-indigo-500/5 dark:bg-indigo-950/10 border border-indigo-500/10 space-y-3">
                      <div className="flex items-center gap-2 text-xs text-indigo-600 dark:text-indigo-400 font-bold">
                        <TrendingUp className="h-4 w-4" />
                        <span>AI SCAM PROFILE: <span className="underline decoration-indigo-400/50 underline-offset-2 font-mono uppercase">{selectedReport.aiAnalysis.aiCategory}</span></span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                        {selectedReport.aiAnalysis.aiSummary}
                      </p>
                    </div>

                    {/* Actionable Advice Grid */}
                    <div className="space-y-3">
                      <h6 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono flex items-center gap-1.5">
                        <ShieldCheck className="h-4 w-4 text-emerald-500" />
                        {language === 'en' ? 'Immediate Action Plan' : 'तत्काल कार्य योजना (Actionable steps)'}
                      </h6>
                      
                      <div className="grid grid-cols-1 gap-3">
                        {selectedReport.aiAnalysis.actionableAdvice.map((step, idx) => (
                          <div 
                            key={idx} 
                            className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-500/5 dark:bg-emerald-950/5 border border-slate-150 dark:border-slate-800 hover:border-emerald-500/20 dark:hover:border-emerald-500/20 transition-colors"
                          >
                            <span className="flex items-center justify-center h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold font-mono shrink-0 mt-0.5">
                              0{idx + 1}
                            </span>
                            <p className="text-xs md:text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                              {step}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="p-6 rounded-xl border border-dashed border-slate-250 dark:border-slate-800 text-center space-y-4">
                    <p className="text-xs md:text-sm text-slate-500 dark:text-slate-450 font-medium">
                      {analyzingReportId === selectedReport.id 
                        ? (language === 'en' ? 'AI Cybersecurity Analyst is scanning narrative, detecting threat vectors, and compiling actionable advice...' : 'एआई साइबर विश्लेषक घटना का आकलन कर रहा है और तत्काल सुरक्षित कदम उठा रहा है...')
                        : (language === 'en' ? 'AI cyber verdict has not been generated for this incident yet.' : 'इस घटना के लिए अभी तक एआई साइबर फैसला उत्पन्न नहीं हुआ है।')
                      }
                    </p>

                    {analyzingReportId === selectedReport.id ? (
                      <div className="py-4 flex flex-col items-center justify-center space-y-3">
                        {/* Beautiful scanning pulse animation */}
                        <div className="relative flex items-center justify-center">
                          <div className="absolute h-10 w-10 bg-indigo-500/30 rounded-full animate-ping"></div>
                          <div className="relative bg-indigo-600 p-3 rounded-full text-white">
                            <Bot className="h-6 w-6 animate-pulse" />
                          </div>
                        </div>
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest font-mono animate-pulse">
                          Scanning Database Nodes...
                        </span>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleTriggerAnalysis(selectedReport.id)}
                        className="mx-auto bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow cursor-pointer border border-transparent hover:border-indigo-500/30"
                      >
                        <Bot className="h-4 w-4 text-white" />
                        <span>{language === 'en' ? '✨ Execute AI Cyber Analysis' : '✨ एआई साइबर विश्लेषण निष्पादित करें'}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

            </div>

            {/* Footer Status strip */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800 text-[10px] font-mono text-slate-500 dark:text-slate-500 flex justify-between shrink-0">
              <span>CRITICAL DEFENSE PROTOCOL ACTIVE</span>
              <span>PORTAL: SECURE V2</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

