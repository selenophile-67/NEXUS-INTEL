import React, { useState, useEffect } from 'react';
import { 
  APIProvider, 
  Map, 
  AdvancedMarker, 
  Pin, 
  InfoWindow 
} from '@vis.gl/react-google-maps';
import { 
  MapPin, 
  Navigation, 
  Building2, 
  ExternalLink, 
  Compass, 
  Layers, 
  AlertTriangle,
  Search,
  CheckCircle2
} from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';

interface EntityMapLocation {
  id: string;
  name: string;
  category: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  facilityType: string;
  scaleDescription: string;
  sourceUrl?: string;
}

const DEFAULT_MAP_ENTITIES: EntityMapLocation[] = [
  {
    id: 'blinkit-hq',
    name: 'Blinkit National HQ & Operations Node',
    category: 'Quick Commerce',
    city: 'Gurugram',
    country: 'India',
    lat: 28.4595,
    lng: 77.0266,
    facilityType: 'Corporate Headquarters & Northern Dark Store Hub',
    scaleDescription: 'Controls 791+ operational dark stores across India with 9.8 min delivery SLA.',
    sourceUrl: 'https://www.bseindia.com/corporates'
  },
  {
    id: 'zepto-hq',
    name: 'Zepto Headquarters & Tech Campus',
    category: 'Quick Commerce',
    city: 'Bengaluru',
    country: 'India',
    lat: 12.9352,
    lng: 77.6245,
    facilityType: 'Engineering HQ & Zepto Cafe Fulfillment Cluster',
    scaleDescription: 'Manages 505+ dark stores across top-10 metro hubs; valued at $5.0B.',
    sourceUrl: 'https://economictimes.indiatimes.com'
  },
  {
    id: 'swiggy-hq',
    name: 'Swiggy Instamart Corporate Center',
    category: 'Quick Commerce',
    city: 'Bengaluru',
    country: 'India',
    lat: 12.9279,
    lng: 77.6271,
    facilityType: 'Instamart Micro-Fulfillment Operations Center',
    scaleDescription: '605 dark stores across 43 cities with 21% non-grocery SKU composition.',
    sourceUrl: 'https://www.sebi.gov.in/filings/public-issues'
  },
  {
    id: 'sarvam-ai',
    name: 'Sarvam AI Research Lab',
    category: 'Artificial Intelligence',
    city: 'Bengaluru',
    country: 'India',
    lat: 12.9716,
    lng: 77.5946,
    facilityType: 'Foundation Model AI Training Lab',
    scaleDescription: 'Trained Sarvam-1 compact 2B Indic LLM supporting 10 official languages.',
    sourceUrl: 'https://techcrunch.com/sarvam-ai-indic-llm-launch'
  },
  {
    id: 'krutrim-hq',
    name: 'Krutrim SI Designs Campus',
    category: 'Artificial Intelligence',
    city: 'Bengaluru',
    country: 'India',
    lat: 12.9141,
    lng: 77.6109,
    facilityType: 'Sovereign Cloud Data Center & Silicon Design Hub',
    scaleDescription: "First Indian AI Unicorn ($1.0B) operating sovereign GPU compute clusters.",
    sourceUrl: 'https://www.bloomberg.com/news/articles/krutrim-unicorn-funding'
  },
  {
    id: 'catl-hq',
    name: 'CATL Global Gigafactory & R&D Campus',
    category: 'EV Batteries',
    city: 'Ningde',
    country: 'China',
    lat: 26.6656,
    lng: 119.5479,
    facilityType: 'Primary Battery Cell & Pack Manufacturing Hub',
    scaleDescription: 'Commands 37% global EV battery share; produces Shenxing 4C supercharging LFP cells.',
    sourceUrl: 'https://www.reuters.com/business/autos-transportation/catl-battery-launch'
  },
  {
    id: 'byd-hq',
    name: 'BYD FinDreams Blade Battery Headquarters',
    category: 'EV Batteries',
    city: 'Shenzhen',
    country: 'China',
    lat: 22.7001,
    lng: 114.3608,
    facilityType: 'Integrated Automotive & Cell Manufacturing Megasite',
    scaleDescription: 'World second-largest EV cell maker (16% share); produces structural Blade packs.',
    sourceUrl: 'https://about.bnef.com/blog/lithium-ion-battery-pack-prices'
  }
];

export const MapsIntelligenceView: React.FC = () => {
  const [selectedEntity, setSelectedEntity] = useState<EntityMapLocation | null>(DEFAULT_MAP_ENTITIES[0]);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [mapsApiKey, setMapsApiKey] = useState<string>(
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY || firebaseConfig.apiKey || ''
  );

  // Client-Side Quota Defense (Section 8 of google-maps-platform skill)
  useEffect(() => {
    const handleQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);

    // Fetch active API key if available from server
    fetch('/api/config')
      .then(r => r.json())
      .then(d => {
        if (d.mapsApiKey) setMapsApiKey(d.mapsApiKey);
      })
      .catch(() => {});

    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  const filteredEntities = DEFAULT_MAP_ENTITIES.filter(e => 
    categoryFilter === 'all' || e.category === categoryFilter
  );

  const centerPos = selectedEntity 
    ? { lat: selectedEntity.lat, lng: selectedEntity.lng } 
    : { lat: 20.5937, lng: 78.9629 };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Quota Exceeded Sticky Notice Banner as mandated by google-maps-platform Section 8 */}
      {quotaExceeded && (
        <div className="bg-amber-950/80 border border-amber-800 text-amber-200 px-4 py-2.5 rounded-xl text-xs text-center sticky top-0 z-50 shadow-md">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-100 hover:text-white"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
            <span>GOOGLE MAPS PLATFORM</span>
            <span aria-hidden="true">·</span>
            <span>GEOSPATIAL MARKET INTELLIGENCE</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-sans">
            Global Footprint & Facility Mapping
          </h1>
          <p className="text-xs text-slate-400">
            Interactive map visualizing competitor headquarters, dark store fulfillment networks, and gigafactories.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-lg text-xs">
          <button
            onClick={() => setCategoryFilter('all')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
              categoryFilter === 'all' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Entities ({DEFAULT_MAP_ENTITIES.length})
          </button>
          <button
            onClick={() => setCategoryFilter('Quick Commerce')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
              categoryFilter === 'Quick Commerce' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Quick Commerce
          </button>
          <button
            onClick={() => setCategoryFilter('Artificial Intelligence')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
              categoryFilter === 'Artificial Intelligence' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            AI Clusters
          </button>
          <button
            onClick={() => setCategoryFilter('EV Batteries')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
              categoryFilter === 'EV Batteries' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            EV Gigafactories
          </button>
        </div>
      </div>

      {/* Main Grid: Interactive Map + Entity Detail Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Map Viewport (8 Columns) */}
        <div className="lg:col-span-8 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-xl h-[560px] relative">
          <APIProvider apiKey={mapsApiKey} language="en" region="IN">
            <Map
              mapId="DEMO_MAP_ID"
              defaultCenter={{ lat: 20.5937, lng: 78.9629 }}
              defaultZoom={4}
              center={centerPos}
              zoom={selectedEntity ? 6 : 4}
              internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
              style={{ width: '100%', height: '100%' }}
              disableDefaultUI={false}
            >
              {filteredEntities.map((entity) => {
                const isSelected = selectedEntity?.id === entity.id;
                return (
                  <AdvancedMarker
                    key={entity.id}
                    position={{ lat: entity.lat, lng: entity.lng }}
                    onClick={() => setSelectedEntity(entity)}
                  >
                    <Pin
                      background={isSelected ? "#06b6d4" : "#3b82f6"}
                      borderColor="#083344"
                      glyphColor="#ffffff"
                      scale={isSelected ? 1.25 : 1.0}
                    />
                  </AdvancedMarker>
                );
              })}

              {selectedEntity && (
                <InfoWindow
                  position={{ lat: selectedEntity.lat, lng: selectedEntity.lng }}
                  onCloseClick={() => setSelectedEntity(null)}
                >
                  <div className="p-2 text-slate-900 max-w-xs space-y-1">
                    <span className="text-[10px] uppercase font-mono font-bold text-cyan-600 block">
                      {selectedEntity.category}
                    </span>
                    <h4 className="text-xs font-bold leading-tight">
                      {selectedEntity.name}
                    </h4>
                    <p className="text-[11px] text-slate-600">
                      {selectedEntity.city}, {selectedEntity.country}
                    </p>
                  </div>
                </InfoWindow>
              )}
            </Map>
          </APIProvider>
        </div>

        {/* Entity List & Intelligence Inspection Sidebar (4 Columns) */}
        <div className="lg:col-span-4 space-y-3 max-h-[560px] overflow-y-auto pr-1">
          <span className="text-xs font-mono text-slate-400 block px-1">
            LOCATED CORPORATE NODES ({filteredEntities.length})
          </span>

          {filteredEntities.map((entity) => {
            const isSelected = selectedEntity?.id === entity.id;
            return (
              <div
                key={entity.id}
                onClick={() => setSelectedEntity(entity)}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-2 ${
                  isSelected
                    ? 'bg-slate-900 border-cyan-500/80 shadow-md shadow-cyan-950/40'
                    : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-semibold text-cyan-400">{entity.category}</span>
                  <span className="font-mono">{entity.city}, {entity.country}</span>
                </div>

                <h3 className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-slate-200'}`}>
                  {entity.name}
                </h3>

                <p className="text-[11px] text-slate-400 line-clamp-2">
                  {entity.scaleDescription}
                </p>

                <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px]">
                  <span className="font-mono text-slate-500 text-[10px]">
                    {entity.lat.toFixed(2)}°N, {entity.lng.toFixed(2)}°E
                  </span>

                  {entity.sourceUrl && (
                    <a
                      href={entity.sourceUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      onClick={(e) => e.stopPropagation()}
                      className="text-cyan-400 hover:underline flex items-center gap-1"
                    >
                      <span>Filing Source</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
