import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Search, Locate, X, Map } from 'lucide-react';

interface CoimbatoreLocation {
  id: string;
  name: string;
  zone: string;
  ward: number;
  coordinates: {
    lat: number;
    lng: number;
  };
  landmarks: string[];
  pincode: string;
}

interface CoimbatoreMapProps {
  isOpen: boolean;
  onClose: () => void;
  onLocationSelect: (location: CoimbatoreLocation) => void;
  selectedLocation?: CoimbatoreLocation | null;
}

// Comprehensive Coimbatore areas with zones and coordinates
const coimbatoreAreas: CoimbatoreLocation[] = [
  // Zone 1 - Central Coimbatore
  {
    id: 'gandhipuram',
    name: 'Gandhipuram',
    zone: 'Central',
    ward: 1,
    coordinates: { lat: 11.0168, lng: 76.9558 },
    landmarks: ['Brookefields Mall', 'Fun Mall', 'Gandhipuram Bus Stand'],
    pincode: '641012'
  },
  {
    id: 'rspuram',
    name: 'R.S. Puram',
    zone: 'Central',
    ward: 2,
    coordinates: { lat: 11.0041, lng: 76.9515 },
    landmarks: ['Lakshmi Mills', 'R.S. Puram Market', 'Codissia Trade Fair Complex'],
    pincode: '641002'
  },
  {
    id: 'racecourse',
    name: 'Race Course',
    zone: 'Central',
    ward: 3,
    coordinates: { lat: 11.0089, lng: 76.9654 },
    landmarks: ['Race Course Ground', 'Coimbatore Club', 'VOC Park'],
    pincode: '641018'
  },

  // Zone 2 - North Coimbatore
  {
    id: 'saibaba_colony',
    name: 'Saibaba Colony',
    zone: 'North',
    ward: 15,
    coordinates: { lat: 11.0271, lng: 76.9369 },
    landmarks: ['Koniamman Temple', 'Saibaba Colony Market', 'PSG College of Technology'],
    pincode: '641011'
  },
  {
    id: 'peelamedu',
    name: 'Peelamedu',
    zone: 'North',
    ward: 16,
    coordinates: { lat: 11.0311, lng: 76.9269 },
    landmarks: ['Coimbatore Airport', 'Air Force Station', 'Hope College'],
    pincode: '641004'
  },
  {
    id: 'ganapathy',
    name: 'Ganapathy',
    zone: 'North',
    ward: 17,
    coordinates: { lat: 11.0503, lng: 76.9722 },
    landmarks: ['Ganapathy Market', 'Sri Ramakrishna Hospital', 'Nehru Stadium'],
    pincode: '641006'
  },

  // Zone 3 - South Coimbatore
  {
    id: 'podanur',
    name: 'Podanur',
    zone: 'South',
    ward: 25,
    coordinates: { lat: 10.9847, lng: 76.9736 },
    landmarks: ['Podanur Railway Station', 'Siruvani Dam', 'Marudamalai Temple'],
    pincode: '641023'
  },
  {
    id: 'vadavalli',
    name: 'Vadavalli',
    zone: 'South',
    ward: 26,
    coordinates: { lat: 10.9789, lng: 76.9011 },
    landmarks: ['Vadavalli Bus Stand', 'Amrita Vishwa Vidyapeetham', 'KMCH Hospital'],
    pincode: '641041'
  },
  {
    id: 'thudiyalur',
    name: 'Thudiyalur',
    zone: 'South',
    ward: 27,
    coordinates: { lat: 10.9956, lng: 76.8889 },
    landmarks: ['Thudiyalur Market', 'Government Hospital', 'Annamalai University'],
    pincode: '641034'
  },

  // Zone 4 - East Coimbatore
  {
    id: 'singanallur',
    name: 'Singanallur',
    zone: 'East',
    ward: 35,
    coordinates: { lat: 11.0089, lng: 77.0331 },
    landmarks: ['Singanallur Lake', 'CODISSIA Trade Fair', 'Lakshmi Mills'],
    pincode: '641005'
  },
  {
    id: 'hopes_college',
    name: 'Hope College Area',
    zone: 'East',
    ward: 36,
    coordinates: { lat: 11.0156, lng: 77.0089 },
    landmarks: ['Hope College', 'Ukkadam Market', 'Perur Temple'],
    pincode: '641028'
  },
  {
    id: 'ondipudur',
    name: 'Ondipudur',
    zone: 'East',
    ward: 37,
    coordinates: { lat: 11.0267, lng: 77.0456 },
    landmarks: ['Ondipudur Lake', 'IT Park', 'Sulur Air Base'],
    pincode: '641016'
  },

  // Zone 5 - West Coimbatore
  {
    id: 'kuniyamuthur',
    name: 'Kuniyamuthur',
    zone: 'West',
    ward: 45,
    coordinates: { lat: 10.9911, lng: 76.9156 },
    landmarks: ['Kuniyamuthur Market', 'Government College', 'Cheran Nagar'],
    pincode: '641008'
  },
  {
    id: 'saravanampatty',
    name: 'Saravanampatty',
    zone: 'West',
    ward: 46,
    coordinates: { lat: 11.0778, lng: 76.8889 },
    landmarks: ['Saravanampatty Market', 'PSG Institute', 'Avinashi Road'],
    pincode: '641035'
  },
  {
    id: 'kalapatti',
    name: 'Kalapatti',
    zone: 'West',
    ward: 47,
    coordinates: { lat: 11.0456, lng: 76.8667 },
    landmarks: ['Kalapatti Market', 'Government Hospital', 'Industrial Area'],
    pincode: '641014'
  }
];

// Zone colors for visual distinction
const zoneColors = {
  'Central': '#FF6B6B',
  'North': '#4ECDC4',
  'South': '#45B7D1',
  'East': '#96CEB4',
  'West': '#FFEAA7'
};

export function CoimbatoreMap({ isOpen, onClose, onLocationSelect, selectedLocation }: CoimbatoreMapProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedZone, setSelectedZone] = useState<string>('');
  const [isDetecting, setIsDetecting] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  // Filter areas based on search and zone
  const filteredAreas = coimbatoreAreas.filter(area => {
    const matchesSearch = area.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         area.landmarks.some(landmark => landmark.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesZone = !selectedZone || area.zone === selectedZone;
    return matchesSearch && matchesZone;
  });

  // Get unique zones
  const zones = [...new Set(coimbatoreAreas.map(area => area.zone))];

  // Detect user's current location
  const detectLocation = () => {
    setIsDetecting(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          
          // Find nearest Coimbatore area
          const nearest = findNearestArea(latitude, longitude);
          if (nearest) {
            onLocationSelect(nearest);
            onClose();
          }
          setIsDetecting(false);
        },
        (error) => {
          console.error('Error detecting location:', error);
          setIsDetecting(false);
          alert('Unable to detect location. Please select manually.');
        }
      );
    } else {
      setIsDetecting(false);
      alert('Geolocation is not supported by this browser.');
    }
  };

  // Find nearest area based on coordinates
  const findNearestArea = (lat: number, lng: number): CoimbatoreLocation | null => {
    let nearest = null;
    let minDistance = Infinity;

    coimbatoreAreas.forEach(area => {
      const distance = calculateDistance(lat, lng, area.coordinates.lat, area.coordinates.lng);
      if (distance < minDistance) {
        minDistance = distance;
        nearest = area;
      }
    });

    return nearest;
  };

  // Calculate distance between two coordinates
  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Map className="w-8 h-8" />
              <div>
                <h2 className="text-2xl font-bold">Select Location in Coimbatore</h2>
                <p className="text-orange-100">Choose your exact area for precise complaint routing</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Search and Filters */}
          <div className="mb-6 space-y-4">
            <div className="flex space-x-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search areas or landmarks..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <button
                onClick={detectLocation}
                disabled={isDetecting}
                className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center space-x-2 disabled:opacity-50"
              >
                {isDetecting ? (
                  <Navigation className="w-5 h-5 animate-spin" />
                ) : (
                  <Locate className="w-5 h-5" />
                )}
                <span>{isDetecting ? 'Detecting...' : 'Auto-Detect'}</span>
              </button>
            </div>

            {/* Zone Filter */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedZone('')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  !selectedZone 
                    ? 'bg-orange-500 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All Zones
              </button>
              {zones.map(zone => (
                <button
                  key={zone}
                  onClick={() => setSelectedZone(zone)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedZone === zone
                      ? 'text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  style={{
                    backgroundColor: selectedZone === zone ? zoneColors[zone as keyof typeof zoneColors] : undefined
                  }}
                >
                  {zone} Zone
                </button>
              ))}
            </div>
          </div>

          {/* Areas Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
            {filteredAreas.map(area => (
              <div
                key={area.id}
                onClick={() => {
                  onLocationSelect(area);
                  onClose();
                }}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all hover:shadow-lg ${
                  selectedLocation?.id === area.id
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-200 hover:border-orange-300'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">{area.name}</h3>
                    <p className="text-sm text-gray-600">Ward {area.ward} • {area.pincode}</p>
                  </div>
                  <span
                    className="px-2 py-1 rounded-full text-xs font-medium text-white"
                    style={{ backgroundColor: zoneColors[area.zone as keyof typeof zoneColors] }}
                  >
                    {area.zone}
                  </span>
                </div>
                
                <div className="flex items-center text-sm text-gray-500 mb-2">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span>{area.coordinates.lat.toFixed(4)}, {area.coordinates.lng.toFixed(4)}</span>
                </div>
                
                <div className="text-sm text-gray-600">
                  <p className="font-medium mb-1">Nearby Landmarks:</p>
                  <p className="text-xs">{area.landmarks.slice(0, 2).join(', ')}</p>
                </div>
              </div>
            ))}
          </div>

          {filteredAreas.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <MapPin className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No areas found matching your search.</p>
              <p className="text-sm">Try different keywords or select a different zone.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
