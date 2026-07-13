import React, { useState, useEffect } from 'react';
import { 
  MapContainer, 
  TileLayer, 
  Marker, 
  Popup, 
  Circle,
  useMapEvents,
  useMap
} from 'react-leaflet';
import L from 'leaflet';
import { ThumbsUp, MapPin, Eye, Flame, Layers } from 'lucide-react';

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

interface MapWidgetProps {
  reports: ScamReport[];
  mapFocus: [number, number] | null;
  mapZoom: number;
  onMapClick: (lat: number, lng: number) => void;
  language: 'en' | 'hi';
  isDarkMode: boolean;
  categoryColors: Record<string, string>;
  categoryTranslations: Record<string, Record<'en' | 'hi', string>>;
  createPulsingIcon: (category: string) => L.DivIcon;
  handleUpvote: (id: string, e: React.MouseEvent) => void;
  onSelectReport?: (report: ScamReport) => void;
}

// Map events helper to listen for clicks
function MapEventsHelper({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
}

// Fly to animated controller
function MapFlyTo({ center, zoom }: { center: [number, number] | null; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom, { animate: true, duration: 1.5 });
    }
  }, [center, zoom, map]);
  return null;
}

// Madhya Pradesh High-density Fraud Zones Dummy Data for Heatmap
const MP_HEAT_ZONES = [
  // Indore: Extremely High UPI/Job scams density
  { center: [22.7196, 75.8577] as [number, number], name: "Indore Fraud Zone", weight: 1.0 },
  // Bhopal: High phishing and KYC scams density
  { center: [23.2599, 77.4126] as [number, number], name: "Bhopal Phishing Hub", weight: 0.8 },
  // Jabalpur: Medium cyber extortion/impersonation density
  { center: [23.1815, 79.9864] as [number, number], name: "Jabalpur Zone", weight: 0.6 },
  // Gwalior: Medium marketplace scams density
  { center: [26.2183, 78.1828] as [number, number], name: "Gwalior Zone", weight: 0.55 },
  // Ujjain: Fake temple donation/travel scam density
  { center: [23.1760, 75.7885] as [number, number], name: "Ujjain Zone", weight: 0.45 }
];

export const MapWidget: React.FC<MapWidgetProps> = ({
  reports,
  mapFocus,
  mapZoom,
  onMapClick,
  language,
  isDarkMode,
  categoryColors,
  categoryTranslations,
  createPulsingIcon,
  handleUpvote,
  onSelectReport
}) => {
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);

  // Choose map style based on dark mode setting
  const tileLayerUrl = isDarkMode 
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

  const attribution = isDarkMode
    ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
    : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

  return (
    <div id="map-section" className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col shadow-sm transition h-full min-h-[400px]">
      
      {/* Map Header Toolbar */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-50 dark:bg-slate-800/30">
        <div>
          <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="h-4 w-4 text-red-600" />
            {language === 'en' ? 'Regional Incident Map & Heatmap' : 'क्षेत्रीय घटना मानचित्र और हीटमैप'}
          </h3>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
            {language === 'en' ? 'Click on map to register coordinate presets' : 'समन्वय प्रीसेट पंजीकृत करने के लिए मानचित्र पर क्लिक करें'}
          </p>
        </div>

        {/* Heatmap Layer Toggle */}
        <button
          onClick={() => setShowHeatmap(!showHeatmap)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm border ${
            showHeatmap 
              ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-600' 
              : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
          }`}
          id="btn-toggle-heatmap"
        >
          <Flame className={`h-4 w-4 ${showHeatmap ? 'animate-pulse text-white' : 'text-amber-500'}`} />
          <span>
            {showHeatmap 
              ? (language === 'en' ? 'Heatmap: ON' : 'हीटमैप: चालू') 
              : (language === 'en' ? 'Heatmap: OFF' : 'हीटमैप: बंद')
            }
          </span>
        </button>
      </div>

      {/* Actual Map Container */}
      <div className="flex-1 relative min-h-[320px] h-full z-10">
        <MapContainer 
          center={mapFocus || [22.9734, 78.6569]} // MP Central area
          zoom={mapZoom} 
          scrollWheelZoom={true}
          className="w-full h-full"
        >
          <TileLayer
            attribution={attribution}
            url={tileLayerUrl}
          />
          
          <MapEventsHelper onMapClick={onMapClick} />
          <MapFlyTo center={mapFocus} zoom={mapZoom} />

          {/* Render Heatmap concentric blur layers centered around Madhya Pradesh major hubs */}
          {showHeatmap && MP_HEAT_ZONES.map((zone, idx) => {
            const baseRadius = 80000 * zone.weight; // adjust radius size based on weights
            return (
              <React.Fragment key={`heatmap-${idx}`}>
                {/* Concentric Circle 1 (Outer - high translucent) */}
                <Circle 
                  center={zone.center}
                  radius={baseRadius * 1.5}
                  pathOptions={{
                    color: 'transparent',
                    fillColor: '#f43f5e',
                    fillOpacity: 0.08,
                    weight: 0
                  }}
                />
                {/* Concentric Circle 2 (Middle - medium translucent) */}
                <Circle 
                  center={zone.center}
                  radius={baseRadius * 1.0}
                  pathOptions={{
                    color: 'transparent',
                    fillColor: '#f97316',
                    fillOpacity: 0.15,
                    weight: 0
                  }}
                />
                {/* Concentric Circle 3 (Inner core - warm yellow-orange highlight) */}
                <Circle 
                  center={zone.center}
                  radius={baseRadius * 0.4}
                  pathOptions={{
                    color: 'transparent',
                    fillColor: '#eab308',
                    fillOpacity: 0.35,
                    weight: 0
                  }}
                />
              </React.Fragment>
            );
          })}

          {/* Dynamic Markers plotting reports from server */}
          {reports.map((report) => (
            <Marker 
              key={report.id}
              position={[report.location.lat, report.location.lng]}
              icon={createPulsingIcon(report.category)}
            >
              <Popup>
                <div className="p-1.5 max-w-[280px] text-slate-800 dark:text-slate-100">
                  <span className="inline-block text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded font-semibold text-white mb-2" style={{ backgroundColor: categoryColors[report.category] || '#6366f1' }}>
                    {categoryTranslations[report.category]?.[language] || report.category}
                  </span>
                  <h4 className="text-sm font-bold text-slate-950 dark:text-white mb-1 leading-snug">{report.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 mb-2.5 bg-slate-50 dark:bg-slate-850 p-2 rounded border border-slate-100 dark:border-slate-800/80 italic">
                    "{report.description}"
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-2 mb-2">
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {report.locationName}</span>
                    <button
                      onClick={(e) => handleUpvote(report.id, e)}
                      className="flex items-center space-x-1 px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition font-bold"
                    >
                      <ThumbsUp className="h-3 w-3 text-red-600" />
                      <span>{report.upvotes}</span>
                    </button>
                  </div>
                  <button
                    onClick={() => onSelectReport?.(report)}
                    className="w-full bg-red-650 hover:bg-red-700 text-white py-1 rounded text-[10px] font-bold tracking-wide shadow transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>{language === 'en' ? '✨ View AI Cyber Analysis' : '✨ एआई साइबर विश्लेषण देखें'}</span>
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      
      {/* Footer Info Strip */}
      <div className="bg-slate-50 dark:bg-slate-800/40 px-4 py-2.5 text-[10px] text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between flex-wrap gap-2">
        <span className="flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
          ⚡ {language === 'en' ? 'Click on map to auto-set coordinates for your report.' : 'अपनी रिपोर्ट के लिए निर्देशांक स्वतः सेट करने के लिए मानचित्र पर क्लिक करें।'}
        </span>
        <span className="font-mono bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded text-[9px] font-bold text-slate-600 dark:text-slate-300 uppercase">
          {language === 'en' ? 'Heatmap Core Enabled' : 'हीटमैप कोर सक्षम है'}
        </span>
      </div>
    </div>
  );
};
