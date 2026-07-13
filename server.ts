import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

// Define a type that matches our frontend needs (simplified version of IScamReport)
interface ClientScamReport {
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

interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  role: string;
  reportCount: number;
  badge: 'Sentry' | 'Cyber Sentinel' | 'Scam Buster' | 'General Contributor';
}

// In-memory User database matching Mongoose models/interfaces
let mockUsers: UserProfile[] = [
  {
    name: 'Prateek Namdeo',
    email: 'prateeknamdeo08@gmail.com',
    avatar: 'PN',
    role: 'Community Admin',
    reportCount: 12,
    badge: 'Cyber Sentinel'
  }
];

// Seed initial mock reports across different geographic locations in India
let reports: ClientScamReport[] = [
  {
    id: '1',
    title: 'Fake BSES Electricity Bill Payment SMS',
    category: 'Phone Call/SMS',
    locationName: 'New Delhi, Delhi',
    location: { lat: 28.6139, lng: 77.2090 },
    description: 'Received an SMS claiming that my electricity connection would be disconnected by 9:30 PM because my previous month\'s bill was unpaid. It provided a contact number (+91 98765-43210) to reach the "electricity officer" immediately. When I called, they tried to make me download the AnyDesk app to process an instant payment.',
    reporterName: 'Rahul S.',
    dateOccurred: '2026-07-01',
    status: 'verified',
    upvotes: 24,
    createdAt: '2026-07-01T14:30:00.000Z'
  },
  {
    id: '2',
    title: 'Part-Time "YouTube Video Like" Job Scam',
    category: 'Crypto/Investment',
    locationName: 'Mumbai, Maharashtra',
    location: { lat: 19.0760, lng: 72.8777 },
    description: 'Approached on WhatsApp with an offer to earn ₹5,000 per day simply by liking YouTube videos. They initially paid ₹150 as a trial to build trust. Then, they moved me to a Telegram group and demanded I perform "prepaid tasks" (crypto investment options) to unlock larger commissions. Lost ₹25,000 after my account was blocked.',
    reporterName: 'Priya K.',
    dateOccurred: '2026-06-30',
    status: 'verified',
    upvotes: 18,
    createdAt: '2026-06-30T18:15:00.000Z'
  },
  {
    id: '3',
    title: 'OLX Laptop Buyback Deposit Fraud',
    category: 'Online Marketplace',
    locationName: 'Bengaluru, Karnataka',
    location: { lat: 12.9716, lng: 77.5946 },
    description: 'Listed my old laptop on OLX for ₹18,000. A buyer claiming to be an Army Officer contact called and said he wants to buy it immediately. He sent a QR code on WhatsApp claiming to "send money," but the scan actually initiated a UPI auto-debit request of ₹18,000 from my account instead of crediting it.',
    reporterName: 'Vikram M.',
    dateOccurred: '2026-07-02',
    status: 'pending',
    upvotes: 7,
    createdAt: '2026-07-02T09:00:00.000Z'
  },
  {
    id: '4',
    title: 'Urgent Aadhaar Card KYC Update Pop-Up',
    category: 'Tech Support',
    locationName: 'Kolkata, West Bengal',
    location: { lat: 22.5726, lng: 88.3639 },
    description: 'A pop-up appeared on a utility website stating my Aadhaar card is suspended and must be re-verified immediately to keep my bank accounts functional. The link took me to a spoofed UIDAI website asking for my Aadhaar number, OTP, and net banking password.',
    reporterName: 'Amit L.',
    dateOccurred: '2026-07-02',
    status: 'verified',
    upvotes: 12,
    createdAt: '2026-07-02T16:45:00.000Z'
  },
  {
    id: '5',
    title: 'SBI Credit Card Reward Points Scam',
    category: 'Impersonation',
    locationName: 'Hyderabad, Telangana',
    location: { lat: 17.3850, lng: 78.4867 },
    description: 'Got a phone call from someone pretending to be an SBI bank executive. They told me my credit card reward points worth ₹9,850 were expiring today. To redeem them to cash, they asked for my credit card number, CVV, and the OTP sent to my mobile. Fortunately, I realized it was a scam and hung up.',
    reporterName: 'Anonymous',
    dateOccurred: '2026-06-28',
    status: 'verified',
    upvotes: 31,
    createdAt: '2026-06-28T11:20:00.000Z'
  },
  {
    id: '6',
    title: 'Fake FedEx Customs Package Alert',
    category: 'Phishing/Email',
    locationName: 'Chennai, Tamil Nadu',
    location: { lat: 13.0827, lng: 80.2707 },
    description: 'Received an SMS and email claiming a package sent by me containing illegal substances was seized by Customs at Mumbai Airport. They requested me to join a Skype video call with "Mumbai Police officers" to clear my name. They pressured me to transfer ₹1,50,000 to a "verification account" which they said would be refunded. Realized it was a scam after checking with FedEx.',
    reporterName: 'Marcus T.',
    dateOccurred: '2026-07-03',
    status: 'pending',
    upvotes: 5,
    createdAt: '2026-07-03T08:10:00.000Z'
  }
];

// Initialize Gemini client lazily to handle missing API keys gracefully at module load time
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("GEMINI_API_KEY is not defined in the environment. Running in mock/fallback AI mode.");
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

interface ScamAnalysis {
  aiCategory: string;
  riskLevel: 'High' | 'Medium' | 'Low';
  aiSummary: string;
  actionableAdvice: string[];
}

async function analyzeScamReport(description: string, initialCategory: string): Promise<ScamAnalysis> {
  const ai = getAiClient();
  if (!ai) {
    // Return fallback mock data if no key is present
    return {
      aiCategory: initialCategory || "Uncategorized Fraud",
      riskLevel: "Medium",
      aiSummary: `An incident involving potential cyber fraud. The user reports: "${description.substring(0, 80)}..."`,
      actionableAdvice: [
        "Do not click on any suspicious links or share OTPs.",
        "Contact your bank immediately to freeze affected cards or accounts.",
        "Report this incident to the National Cyber Crime portal (cybercrime.gov.in) or call 1930."
      ]
    };
  }

  try {
    // 1. Risk Level and Categorization
    const prompt1 = `You are an expert cybersecurity analyst. Analyze the following user-reported scam description. Categorize the scam type (e.g., UPI Fraud, Phishing, Job Scam, Identity Theft) and assign a Risk Level (High, Medium, Low). Return ONLY a valid JSON object with the keys 'category', 'risk_level', and a 2-sentence 'summary'. User Report: ${description}`;

    const res1 = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt1,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text1 = res1.text || "{}";
    const parsed1 = JSON.parse(text1.trim());

    const category = parsed1.category || initialCategory || "Cyber Fraud";
    const riskLevel = (parsed1.risk_level || "Medium") as 'High' | 'Medium' | 'Low';
    const summary = parsed1.summary || "This report details a suspected fraudulent activity requiring user vigilance and potential remediation steps.";

    // 2. Actionable Advice
    const prompt2 = `A user has just reported a scam categorized as '${category}'. Provide 3 immediate, practical, and highly actionable steps the user must take right now to secure their finances or identity. Return the response as a valid JSON array of strings.`;

    const res2 = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt2,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text2 = res2.text || "[]";
    const actionableAdvice = JSON.parse(text2.trim()) || [];

    return {
      aiCategory: category,
      riskLevel: riskLevel,
      aiSummary: summary,
      actionableAdvice: Array.isArray(actionableAdvice) ? actionableAdvice.slice(0, 3) : []
    };
  } catch (error: any) {
    console.error("Gemini analysis failed:", error);
    return {
      aiCategory: initialCategory || "Uncategorized Cyber Fraud",
      riskLevel: "Medium",
      aiSummary: `Analysis failed due to standard API constraints. Original Report: ${description.substring(0, 100)}...`,
      actionableAdvice: [
        "Immediately contact your bank or credit card provider to block affected services.",
        "Keep screenshot evidence of all transactions, chats, and numbers.",
        "File a formal complaint on the official National Cyber Crime portal at cybercrime.gov.in."
      ]
    };
  }
}

async function extractScamReport(text: string): Promise<any> {
  const ai = getAiClient();
  if (!ai) {
    // Return fallback mock data if no key is present
    return {
      scamCategory: "Unknown",
      location: null,
      amountLost: 0,
      summary: "सर्वर वर्तमान में ऑफ़लाइन है या एपीआई कुंजी उपलब्ध नहीं है। विवरण निकाला नहीं जा सका।",
      originalText: text
    };
  }

  try {
    const prompt = `You are a data extraction assistant for a community scam reporting dashboard. Users will provide unstructured scam reports, primarily in conversational Hindi or Hinglish. 

Your task is to analyze the text and extract the details into a strictly formatted JSON object. 

Extract the following keys:
- "scamCategory": The type of scam. Choose exactly one from: [Financial, Phishing, Job Fraud, Lottery/Prize, Social Media, Unknown].
- "location": The city, village, or area mentioned (e.g., Bhopal, Sagar). If no location is mentioned, return null.
- "amountLost": The monetary value lost as a number. If no money was mentioned, return 0.
- "summary": A brief, professional 1-2 sentence summary of the incident in Hindi.
- "originalText": The exact raw text provided by the user.

Strict Rules:
1. Output MUST be a valid JSON object.
2. Do NOT include markdown formatting tags like \`\`\`json or \`\`\`.
3. Do NOT include any conversational text, greetings, or explanations. Just the raw JSON.

User Report: ${text}`;

    const res = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const resultText = res.text || "{}";
    let cleaned = resultText.trim();
    if (cleaned.startsWith("```json")) {
      cleaned = cleaned.slice(7);
    } else if (cleaned.startsWith("```")) {
      cleaned = cleaned.slice(3);
    }
    if (cleaned.endsWith("```")) {
      cleaned = cleaned.slice(0, -3);
    }
    return JSON.parse(cleaned.trim());
  } catch (error) {
    console.error("Extraction failed:", error);
    return {
      scamCategory: "Unknown",
      location: null,
      amountLost: 0,
      summary: "विवरण निकालने में त्रुटि हुई। कृपया फ़ॉर्म मैन्युअल रूप से भरें।",
      originalText: text
    };
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse incoming request bodies
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // CORS headers
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
    next();
  });

  // Logging middleware
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // --- API ENDPOINTS ---

  // GET: Fetch all reported scams
  app.get('/api/reports', (req, res) => {
    try {
      res.status(200).json({
        success: true,
        count: reports.length,
        data: reports
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve scam reports',
        error: error.message
      });
    }
  });

  // POST: Extract details from unstructured conversational Hindi/Hinglish reports
  app.post('/api/extract-scam', async (req, res) => {
    try {
      const { text } = req.body;
      if (!text || !text.trim()) {
        return res.status(400).json({ success: false, message: 'Text input is required' });
      }

      const extracted = await extractScamReport(text);
      res.status(200).json({ success: true, data: extracted });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to extract scam details',
        error: error.message
      });
    }
  });

  // GET: Fetch or auto-create user profile based on email
  app.get('/api/users/:email', (req, res) => {
    try {
      const email = req.params.email.trim().toLowerCase();
      let user = mockUsers.find(u => u.email.toLowerCase() === email);
      if (!user) {
        // Auto-create a contributor if not existing
        const namePart = email.split('@')[0];
        const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
        const initials = namePart.substring(0, 2).toUpperCase() || 'GC';
        user = {
          name: formattedName,
          email,
          avatar: initials,
          role: 'Verified Contributor',
          reportCount: 0,
          badge: 'General Contributor'
        };
        mockUsers.push(user);
      }
      res.status(200).json({ success: true, data: user });
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Failed to manage user profile', error: error.message });
    }
  });

  // POST: Receive a new scam report and increment user reportCount & badge
  app.post('/api/reports', async (req, res) => {
    try {
      const { title, category, locationName, location, description, reporterName, reporterEmail, dateOccurred } = req.body;

      // Basic validation
      if (!title || !category || !locationName || !location || !location.lat || !location.lng || !description) {
        return res.status(400).json({
          success: false,
          message: 'Please provide all required fields: title, category, locationName, location (lat/lng), and description.'
        });
      }

      // Check lat/lng ranges
      const latNum = parseFloat(location.lat);
      const lngNum = parseFloat(location.lng);
      if (isNaN(latNum) || latNum < -90 || latNum > 90 || isNaN(lngNum) || lngNum < -180 || lngNum > 180) {
        return res.status(400).json({
          success: false,
          message: 'Invalid latitude or longitude coordinates.'
        });
      }

      // Perform AI Analysis using Gemini
      let aiAnalysisResult = undefined;
      try {
        aiAnalysisResult = await analyzeScamReport(description, category);
      } catch (err) {
        console.error("AI analysis during submission failed:", err);
      }

      const newReport: ClientScamReport = {
        id: String(reports.length + 1),
        title: title.trim(),
        category,
        locationName: locationName.trim(),
        location: {
          lat: latNum,
          lng: lngNum
        },
        description: description.trim(),
        reporterName: reporterName ? reporterName.trim() : 'Anonymous',
        dateOccurred: dateOccurred || new Date().toISOString().split('T')[0],
        status: 'pending',
        upvotes: 0,
        createdAt: new Date().toISOString(),
        aiAnalysis: aiAnalysisResult
      };

      reports.unshift(newReport); // Add to the beginning of the list

      // Gamification increment
      let updatedUser = null;
      if (reporterEmail) {
        const email = reporterEmail.trim().toLowerCase();
        let user = mockUsers.find(u => u.email.toLowerCase() === email);
        if (!user) {
          const namePart = email.split('@')[0];
          const formattedName = reporterName || (namePart.charAt(0).toUpperCase() + namePart.slice(1));
          const initials = namePart.substring(0, 2).toUpperCase() || 'GC';
          user = {
            name: formattedName,
            email,
            avatar: initials,
            role: 'Verified Contributor',
            reportCount: 0,
            badge: 'General Contributor'
          };
          mockUsers.push(user);
        }
        
        user.reportCount += 1;
        
        // Recalculate badge
        if (user.reportCount >= 50) {
          user.badge = 'Scam Buster';
        } else if (user.reportCount >= 10) {
          user.badge = 'Cyber Sentinel';
        } else if (user.reportCount >= 1) {
          user.badge = 'Sentry';
        } else {
          user.badge = 'General Contributor';
        }
        updatedUser = user;
      }

      res.status(201).json({
        success: true,
        message: 'Scam report registered successfully!',
        data: newReport,
        user: updatedUser
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to register the scam report',
        error: error.message
      });
    }
  });

  // POST: Trigger AI Analysis on an existing report
  app.post('/api/reports/:id/analyze', async (req, res) => {
    try {
      const { id } = req.params;
      const report = reports.find(r => r.id === id);
      if (!report) {
        return res.status(404).json({ success: false, message: 'Report not found' });
      }

      // Perform analysis
      const analysis = await analyzeScamReport(report.description, report.category);
      report.aiAnalysis = analysis;

      res.status(200).json({
        success: true,
        data: report
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to run cyber analyst insights',
        error: error.message
      });
    }
  });

  // POST: Upvote a report (Interactive touch!)
  app.post('/api/reports/:id/upvote', (req, res) => {
    const { id } = req.params;
    const report = reports.find(r => r.id === id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    report.upvotes += 1;
    res.status(200).json({ success: true, upvotes: report.upvotes });
  });

  // Serve static content or Vite Dev Server
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`=================================================`);
    console.log(`🚀 Scam Reporting Server running on port ${PORT}`);
    console.log(`👉 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`=================================================`);
  });
}

startServer().catch((err) => {
  console.error('Error starting server:', err);
});
