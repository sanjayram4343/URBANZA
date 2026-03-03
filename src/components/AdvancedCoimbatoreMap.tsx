import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Search, Locate, X, Map, Target, Plus, Minus } from 'lucide-react';

interface MapLocation {
  lat: number;
  lng: number;
  address: string;
  area: string;
  ward: number;
  zone: string;
  pincode: string;
  landmarks: string[];
}

interface AdvancedCoimbatoreMapProps {
  isOpen: boolean;
  onClose: () => void;
  onLocationSelect: (location: MapLocation) => void;
  selectedLocation?: MapLocation | null;
}

// Comprehensive Coimbatore locations with detailed coordinates
const coimbatoreLocations = [
  // Central Coimbatore - High density areas
  { lat: 11.0168, lng: 76.9558, name: 'Gandhipuram Bus Stand', area: 'Gandhipuram', ward: 1, zone: 'Central', pincode: '641012' },
  { lat: 11.0175, lng: 76.9565, name: 'Brookefields Mall', area: 'Gandhipuram', ward: 1, zone: 'Central', pincode: '641012' },
  { lat: 11.0160, lng: 76.9550, name: 'Fun Mall', area: 'Gandhipuram', ward: 1, zone: 'Central', pincode: '641012' },
  { lat: 11.0041, lng: 76.9515, name: 'R.S. Puram Market', area: 'R.S. Puram', ward: 2, zone: 'Central', pincode: '641002' },
  { lat: 11.0050, lng: 76.9520, name: 'Lakshmi Mills', area: 'R.S. Puram', ward: 2, zone: 'Central', pincode: '641002' },
  { lat: 11.0089, lng: 76.9654, name: 'Race Course Ground', area: 'Race Course', ward: 3, zone: 'Central', pincode: '641018' },
  { lat: 11.0095, lng: 76.9660, name: 'VOC Park', area: 'Race Course', ward: 3, zone: 'Central', pincode: '641018' },

  // North Coimbatore
  { lat: 11.0271, lng: 76.9369, name: 'Saibaba Colony Market', area: 'Saibaba Colony', ward: 15, zone: 'North', pincode: '641011' },
  { lat: 11.0280, lng: 76.9375, name: 'Koniamman Temple', area: 'Saibaba Colony', ward: 15, zone: 'North', pincode: '641011' },
  { lat: 11.0311, lng: 76.9269, name: 'Coimbatore Airport', area: 'Peelamedu', ward: 16, zone: 'North', pincode: '641004' },
  { lat: 11.0320, lng: 76.9275, name: 'Air Force Station', area: 'Peelamedu', ward: 16, zone: 'North', pincode: '641004' },
  { lat: 11.0503, lng: 76.9722, name: 'Ganapathy Market', area: 'Ganapathy', ward: 17, zone: 'North', pincode: '641006' },
  { lat: 11.0510, lng: 76.9730, name: 'Sri Ramakrishna Hospital', area: 'Ganapathy', ward: 17, zone: 'North', pincode: '641006' },

  // South Coimbatore
  { lat: 10.9847, lng: 76.9736, name: 'Podanur Railway Station', area: 'Podanur', ward: 25, zone: 'South', pincode: '641023' },
  { lat: 10.9855, lng: 76.9745, name: 'Marudamalai Temple', area: 'Podanur', ward: 25, zone: 'South', pincode: '641023' },
  { lat: 10.9789, lng: 76.9011, name: 'Vadavalli Bus Stand', area: 'Vadavalli', ward: 26, zone: 'South', pincode: '641041' },
  { lat: 10.9795, lng: 76.9020, name: 'KMCH Hospital', area: 'Vadavalli', ward: 26, zone: 'South', pincode: '641041' },
  { lat: 10.9956, lng: 76.8889, name: 'Thudiyalur Market', area: 'Thudiyalur', ward: 27, zone: 'South', pincode: '641034' },

  // East Coimbatore
  { lat: 11.0089, lng: 77.0331, name: 'Singanallur Lake', area: 'Singanallur', ward: 35, zone: 'East', pincode: '641005' },
  { lat: 11.0095, lng: 77.0340, name: 'CODISSIA Trade Fair', area: 'Singanallur', ward: 35, zone: 'East', pincode: '641005' },
  { lat: 11.0156, lng: 77.0089, name: 'Hope College', area: 'Hope College Area', ward: 36, zone: 'East', pincode: '641028' },
  { lat: 11.0160, lng: 77.0095, name: 'Ukkadam Market', area: 'Hope College Area', ward: 36, zone: 'East', pincode: '641028' },
  { lat: 11.0267, lng: 77.0456, name: 'Ondipudur Lake', area: 'Ondipudur', ward: 37, zone: 'East', pincode: '641016' },

  // West Coimbatore
  { lat: 10.9911, lng: 76.9156, name: 'Kuniyamuthur Market', area: 'Kuniyamuthur', ward: 45, zone: 'West', pincode: '641008' },
  { lat: 11.0778, lng: 76.8889, name: 'Saravanampatty Market', area: 'Saravanampatty', ward: 46, zone: 'West', pincode: '641035' },
  { lat: 11.0456, lng: 76.8667, name: 'Kalapatti Market', area: 'Kalapatti', ward: 47, zone: 'West', pincode: '641014' },

  // Additional important locations
  { lat: 11.0102, lng: 76.9653, name: 'Coimbatore Medical College', area: 'Race Course', ward: 3, zone: 'Central', pincode: '641018' },
  { lat: 11.0234, lng: 76.9456, name: 'PSG College of Technology', area: 'Saibaba Colony', ward: 15, zone: 'North', pincode: '641011' },
  { lat: 11.0445, lng: 76.9234, name: 'Government Arts College', area: 'Ganapathy', ward: 17, zone: 'North', pincode: '641006' },
  { lat: 10.9823, lng: 76.9012, name: 'Amrita Vishwa Vidyapeetham', area: 'Vadavalli', ward: 26, zone: 'South', pincode: '641041' },
  { lat: 11.0123, lng: 77.0234, name: 'Perur Temple', area: 'Hope College Area', ward: 36, zone: 'East', pincode: '641028' },
];

export function AdvancedCoimbatoreMap({ isOpen, onClose, onLocationSelect, selectedLocation }: AdvancedCoimbatoreMapProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [pinnedLocation, setPinnedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapCenter, setMapCenter] = useState({ lat: 11.0168, lng: 76.9558 }); // Gandhipuram center
  const [zoomLevel, setZoomLevel] = useState(12);
  const [isDetecting, setIsDetecting] = useState(false);
  const [nearbyLocations, setNearbyLocations] = useState<any[]>([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const mapRef = useRef<HTMLDivElement>(null);

  // Search and filter locations
  const filteredLocations = coimbatoreLocations.filter(location =>
    location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.area.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.zone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get current location
  const getCurrentLocation = () => {
    setIsDetecting(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const newLocation = { lat: latitude, lng: longitude };
          setCurrentLocation(newLocation);
          setMapCenter(newLocation);
          setPinnedLocation(newLocation);
          findNearbyLocations(latitude, longitude);
          reverseGeocode(latitude, longitude);
          setIsDetecting(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setIsDetecting(false);
          alert('Unable to get your location. Please select manually or check location permissions.');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    } else {
      setIsDetecting(false);
      alert('Geolocation is not supported by this browser.');
    }
  };

  // Find nearby locations
  const findNearbyLocations = (lat: number, lng: number) => {
    const nearby = coimbatoreLocations
      .map(location => ({
        ...location,
        distance: calculateDistance(lat, lng, location.lat, location.lng)
      }))
      .filter(location => location.distance <= 2) // Within 2km
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 10);
    
    setNearbyLocations(nearby);
  };

  // Calculate distance between two points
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

  // Reverse geocoding (mock implementation)
  const reverseGeocode = (lat: number, lng: number) => {
    // Find the closest known location
    const closest = coimbatoreLocations.reduce((prev, curr) => {
      const prevDistance = calculateDistance(lat, lng, prev.lat, prev.lng);
      const currDistance = calculateDistance(lat, lng, curr.lat, curr.lng);
      return currDistance < prevDistance ? curr : prev;
    });

    const address = `Near ${closest.name}, ${closest.area}, Ward ${closest.ward}, ${closest.zone} Zone, Coimbatore - ${closest.pincode}`;
    setSelectedAddress(address);
  };

  // Handle map click (pin location)
  const handleMapClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // Convert pixel coordinates to lat/lng (simplified calculation)
    const mapWidth = rect.width;
    const mapHeight = rect.height;
    
    // Coimbatore bounds (approximate)
    const bounds = {
      north: 11.1,
      south: 10.9,
      east: 77.1,
      west: 76.8
    };
    
    const lng = bounds.west + (x / mapWidth) * (bounds.east - bounds.west);
    const lat = bounds.north - (y / mapHeight) * (bounds.north - bounds.south);
    
    setPinnedLocation({ lat, lng });
    findNearbyLocations(lat, lng);
    reverseGeocode(lat, lng);
  };

  // Select location and close
  const selectCurrentLocation = () => {
    if (pinnedLocation) {
      const locationData: MapLocation = {
        lat: pinnedLocation.lat,
        lng: pinnedLocation.lng,
        address: selectedAddress,
        area: nearbyLocations[0]?.area || 'Coimbatore',
        ward: nearbyLocations[0]?.ward || 0,
        zone: nearbyLocations[0]?.zone || 'Central',
        pincode: nearbyLocations[0]?.pincode || '641001',
        landmarks: nearbyLocations.slice(0, 3).map(loc => loc.name)
      };
      onLocationSelect(locationData);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[95vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Map className="w-6 h-6" />
              <div>
                <h2 className="text-xl font-bold">Advanced Coimbatore Map</h2>
                <p className="text-blue-100 text-sm">Pin exact location, search nearby places, or use GPS</p>
              </div>
            </div>
            <button onClick={onClose} className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex h-[80vh]">
          {/* Left Panel - Search and Controls */}
          <div className="w-1/3 border-r border-gray-200 flex flex-col">
            {/* Search */}
            <div className="p-4 border-b border-gray-200">
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search locations in Coimbatore..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={getCurrentLocation}
                  disabled={isDetecting}
                  className="flex-1 px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center space-x-1 text-sm disabled:opacity-50"
                >
                  {isDetecting ? (
                    <Navigation className="w-4 h-4 animate-spin" />
                  ) : (
                    <Locate className="w-4 h-4" />
                  )}
                  <span>{isDetecting ? 'Locating...' : 'My Location'}</span>
                </button>
                
                <button
                  onClick={selectCurrentLocation}
                  disabled={!pinnedLocation}
                  className="flex-1 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center space-x-1 text-sm disabled:opacity-50"
                >
                  <Target className="w-4 h-4" />
                  <span>Select Pin</span>
                </button>
              </div>
            </div>

            {/* Current Selection */}
            {selectedAddress && (
              <div className="p-4 border-b border-gray-200 bg-blue-50">
                <h3 className="font-medium text-blue-900 mb-2 flex items-center">
                  <MapPin className="w-4 h-4 mr-2" />
                  Selected Location
                </h3>
                <p className="text-sm text-blue-700">{selectedAddress}</p>
                {pinnedLocation && (
                  <p className="text-xs text-blue-600 mt-1">
                    📍 {pinnedLocation.lat.toFixed(6)}, {pinnedLocation.lng.toFixed(6)}
                  </p>
                )}
              </div>
            )}

            {/* Nearby Locations */}
            {nearbyLocations.length > 0 && (
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-medium text-gray-900 mb-3">📍 Nearby Locations</h3>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {nearbyLocations.map((location, index) => (
                    <div
                      key={index}
                      onClick={() => {
                        setPinnedLocation({ lat: location.lat, lng: location.lng });
                        setMapCenter({ lat: location.lat, lng: location.lng });
                        reverseGeocode(location.lat, location.lng);
                      }}
                      className="p-2 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="font-medium text-sm text-gray-900">{location.name}</p>
                          <p className="text-xs text-gray-600">{location.area} • Ward {location.ward}</p>
                        </div>
                        <span className="text-xs text-blue-600 font-medium">
                          {location.distance.toFixed(1)}km
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Search Results */}
            <div className="flex-1 overflow-y-auto p-4">
              <h3 className="font-medium text-gray-900 mb-3">🔍 Search Results ({filteredLocations.length})</h3>
              <div className="space-y-2">
                {filteredLocations.map((location, index) => (
                  <div
                    key={index}
                    onClick={() => {
                      setPinnedLocation({ lat: location.lat, lng: location.lng });
                      setMapCenter({ lat: location.lat, lng: location.lng });
                      reverseGeocode(location.lat, location.lng);
                    }}
                    className="p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-blue-300 hover:bg-blue-50 transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm text-gray-900">{location.name}</h4>
                        <p className="text-xs text-gray-600">{location.area} • {location.zone} Zone</p>
                        <p className="text-xs text-gray-500">Ward {location.ward} • {location.pincode}</p>
                      </div>
                      <MapPin className="w-4 h-4 text-blue-500 mt-0.5" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel - Map */}
          <div className="flex-1 relative">
            {/* Map Container */}
            <div
              ref={mapRef}
              onClick={handleMapClick}
              className="w-full h-full bg-gradient-to-br from-green-100 to-blue-100 relative cursor-crosshair"
              style={{
                backgroundImage: `
                  radial-gradient(circle at 20% 20%, rgba(59, 130, 246, 0.1) 0%, transparent 50%),
                  radial-gradient(circle at 80% 80%, rgba(34, 197, 94, 0.1) 0%, transparent 50%),
                  radial-gradient(circle at 40% 60%, rgba(168, 85, 247, 0.1) 0%, transparent 50%)
                `
              }}
            >
              {/* Map Grid */}
              <div className="absolute inset-0 opacity-20">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={i} className="absolute border-gray-300" style={{
                    left: `${i * 5}%`,
                    top: 0,
                    bottom: 0,
                    borderLeft: '1px solid currentColor'
                  }} />
                ))}
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={i} className="absolute border-gray-300" style={{
                    top: `${i * 5}%`,
                    left: 0,
                    right: 0,
                    borderTop: '1px solid currentColor'
                  }} />
                ))}
              </div>

              {/* Location Markers */}
              {filteredLocations.map((location, index) => {
                const x = ((location.lng - 76.8) / (77.1 - 76.8)) * 100;
                const y = ((11.1 - location.lat) / (11.1 - 10.9)) * 100;
                
                return (
                  <div
                    key={index}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                    style={{ left: `${x}%`, top: `${y}%` }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPinnedLocation({ lat: location.lat, lng: location.lng });
                      reverseGeocode(location.lat, location.lng);
                    }}
                  >
                    <div className="w-3 h-3 bg-red-500 rounded-full border-2 border-white shadow-lg hover:scale-125 transition-transform" />
                    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 hover:opacity-100 transition-opacity">
                      {location.name}
                    </div>
                  </div>
                );
              })}

              {/* Current Location Marker */}
              {currentLocation && (
                <div
                  className="absolute transform -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${((currentLocation.lng - 76.8) / (77.1 - 76.8)) * 100}%`,
                    top: `${((11.1 - currentLocation.lat) / (11.1 - 10.9)) * 100}%`
                  }}
                >
                  <div className="w-4 h-4 bg-blue-500 rounded-full border-3 border-white shadow-lg animate-pulse" />
                  <div className="absolute -top-1 -left-1 w-6 h-6 bg-blue-500 bg-opacity-30 rounded-full animate-ping" />
                </div>
              )}

              {/* Pinned Location Marker */}
              {pinnedLocation && (
                <div
                  className="absolute transform -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${((pinnedLocation.lng - 76.8) / (77.1 - 76.8)) * 100}%`,
                    top: `${((11.1 - pinnedLocation.lat) / (11.1 - 10.9)) * 100}%`
                  }}
                >
                  <MapPin className="w-8 h-8 text-red-600 drop-shadow-lg" />
                </div>
              )}

              {/* Map Instructions */}
              <div className="absolute top-4 left-4 bg-white bg-opacity-90 p-3 rounded-lg shadow-lg">
                <h4 className="font-medium text-sm text-gray-900 mb-2">📍 How to use:</h4>
                <ul className="text-xs text-gray-600 space-y-1">
                  <li>• Click anywhere to pin location</li>
                  <li>• Use "My Location" for GPS</li>
                  <li>• Search for specific places</li>
                  <li>• Click red dots for landmarks</li>
                </ul>
              </div>

              {/* Zoom Controls */}
              <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg">
                <button
                  onClick={() => setZoomLevel(prev => Math.min(prev + 1, 18))}
                  className="p-2 hover:bg-gray-100 transition-colors border-b border-gray-200"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoomLevel(prev => Math.max(prev - 1, 8))}
                  className="p-2 hover:bg-gray-100 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
