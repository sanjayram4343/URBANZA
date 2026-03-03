import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Search, Locate, X, Map, Target, Crosshair } from 'lucide-react';

interface GoogleMapsLocation {
  lat: number;
  lng: number;
  address: string;
  placeId?: string;
  area: string;
  ward: number;
  zone: string;
  pincode: string;
  landmarks: string[];
}

interface GoogleMapsIntegrationProps {
  isOpen: boolean;
  onClose: () => void;
  onLocationSelect: (location: GoogleMapsLocation) => void;
  selectedLocation?: GoogleMapsLocation | null;
}

// Mock Google Maps functionality (in real implementation, you'd use Google Maps API)
export function GoogleMapsIntegration({ isOpen, onClose, onLocationSelect, selectedLocation }: GoogleMapsIntegrationProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [pinnedLocation, setPinnedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [nearbyPlaces, setNearbyPlaces] = useState<any[]>([]);
  const mapRef = useRef<HTMLDivElement>(null);

  // Coimbatore places database for search
  const coimbatoreDatabase = [
    // Major landmarks and areas
    { name: 'Gandhipuram Bus Stand', lat: 11.0168, lng: 76.9558, area: 'Gandhipuram', ward: 1, zone: 'Central', pincode: '641012', type: 'transport' },
    { name: 'Brookefields Mall', lat: 11.0175, lng: 76.9565, area: 'Gandhipuram', ward: 1, zone: 'Central', pincode: '641012', type: 'shopping' },
    { name: 'Coimbatore Airport', lat: 11.0311, lng: 76.9269, area: 'Peelamedu', ward: 16, zone: 'North', pincode: '641004', type: 'transport' },
    { name: 'Coimbatore Railway Station', lat: 11.0018, lng: 76.9628, area: 'Central', ward: 4, zone: 'Central', pincode: '641003', type: 'transport' },
    { name: 'PSG College of Technology', lat: 11.0234, lng: 76.9456, area: 'Saibaba Colony', ward: 15, zone: 'North', pincode: '641011', type: 'education' },
    { name: 'Coimbatore Medical College', lat: 11.0102, lng: 76.9653, area: 'Race Course', ward: 3, zone: 'Central', pincode: '641018', type: 'education' },
    { name: 'KMCH Hospital', lat: 10.9795, lng: 76.9020, area: 'Vadavalli', ward: 26, zone: 'South', pincode: '641041', type: 'hospital' },
    { name: 'Sri Ramakrishna Hospital', lat: 11.0510, lng: 76.9730, area: 'Ganapathy', ward: 17, zone: 'North', pincode: '641006', type: 'hospital' },
    { name: 'Marudamalai Temple', lat: 10.9855, lng: 76.9745, area: 'Podanur', ward: 25, zone: 'South', pincode: '641023', type: 'religious' },
    { name: 'Perur Temple', lat: 11.0123, lng: 77.0234, area: 'Hope College Area', ward: 36, zone: 'East', pincode: '641028', type: 'religious' },
    { name: 'VOC Park', lat: 11.0095, lng: 76.9660, area: 'Race Course', ward: 3, zone: 'Central', pincode: '641018', type: 'park' },
    { name: 'Singanallur Lake', lat: 11.0089, lng: 77.0331, area: 'Singanallur', ward: 35, zone: 'East', pincode: '641005', type: 'nature' },
    { name: 'CODISSIA Trade Fair Complex', lat: 11.0095, lng: 77.0340, area: 'Singanallur', ward: 35, zone: 'East', pincode: '641005', type: 'business' },
    { name: 'Fun Mall', lat: 11.0160, lng: 76.9550, area: 'Gandhipuram', ward: 1, zone: 'Central', pincode: '641012', type: 'shopping' },
    { name: 'R.S. Puram Market', lat: 11.0041, lng: 76.9515, area: 'R.S. Puram', ward: 2, zone: 'Central', pincode: '641002', type: 'market' },
    { name: 'Ukkadam Market', lat: 11.0160, lng: 77.0095, area: 'Hope College Area', ward: 36, zone: 'East', pincode: '641028', type: 'market' },
    
    // Residential areas
    { name: 'Saibaba Colony', lat: 11.0271, lng: 76.9369, area: 'Saibaba Colony', ward: 15, zone: 'North', pincode: '641011', type: 'residential' },
    { name: 'R.S. Puram', lat: 11.0041, lng: 76.9515, area: 'R.S. Puram', ward: 2, zone: 'Central', pincode: '641002', type: 'residential' },
    { name: 'Vadavalli', lat: 10.9789, lng: 76.9011, area: 'Vadavalli', ward: 26, zone: 'South', pincode: '641041', type: 'residential' },
    { name: 'Ganapathy', lat: 11.0503, lng: 76.9722, area: 'Ganapathy', ward: 17, zone: 'North', pincode: '641006', type: 'residential' },
    { name: 'Kuniyamuthur', lat: 10.9911, lng: 76.9156, area: 'Kuniyamuthur', ward: 45, zone: 'West', pincode: '641008', type: 'residential' },
    
    // IT and Business areas
    { name: 'Tidel Park', lat: 11.0267, lng: 77.0456, area: 'Ondipudur', ward: 37, zone: 'East', pincode: '641016', type: 'business' },
    { name: 'ELCOT IT Park', lat: 11.0234, lng: 77.0123, area: 'Singanallur', ward: 35, zone: 'East', pincode: '641005', type: 'business' },
    { name: 'Coimbatore IT Park', lat: 11.0456, lng: 76.9234, area: 'Ganapathy', ward: 17, zone: 'North', pincode: '641006', type: 'business' },
  ];

  // Search functionality
  const handleSearch = (term: string) => {
    setSearchTerm(term);
    if (term.length > 2) {
      const results = coimbatoreDatabase.filter(place =>
        place.name.toLowerCase().includes(term.toLowerCase()) ||
        place.area.toLowerCase().includes(term.toLowerCase()) ||
        place.type.toLowerCase().includes(term.toLowerCase())
      ).slice(0, 10);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  // Get current location using GPS
  const getCurrentLocation = () => {
    setIsDetecting(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const newLocation = { lat: latitude, lng: longitude };
          setCurrentLocation(newLocation);
          setPinnedLocation(newLocation);
          findNearbyPlaces(latitude, longitude);
          reverseGeocode(latitude, longitude);
          setIsDetecting(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setIsDetecting(false);
          
          // Provide helpful error messages
          let errorMessage = 'Unable to get your location. ';
          switch(error.code) {
            case error.PERMISSION_DENIED:
              errorMessage += 'Please allow location access in your browser settings.';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage += 'Location information is unavailable.';
              break;
            case error.TIMEOUT:
              errorMessage += 'Location request timed out. Please try again.';
              break;
            default:
              errorMessage += 'Please select location manually.';
              break;
          }
          alert(errorMessage);
        },
        { 
          enableHighAccuracy: true, 
          timeout: 15000, 
          maximumAge: 300000 // 5 minutes
        }
      );
    } else {
      setIsDetecting(false);
      alert('Geolocation is not supported by this browser. Please select location manually.');
    }
  };

  // Find nearby places
  const findNearbyPlaces = (lat: number, lng: number) => {
    const nearby = coimbatoreDatabase
      .map(place => ({
        ...place,
        distance: calculateDistance(lat, lng, place.lat, place.lng)
      }))
      .filter(place => place.distance <= 3) // Within 3km
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 8);
    
    setNearbyPlaces(nearby);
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

  // Reverse geocoding (find address from coordinates)
  const reverseGeocode = (lat: number, lng: number) => {
    // Find the closest known location
    const closest = coimbatoreDatabase.reduce((prev, curr) => {
      const prevDistance = calculateDistance(lat, lng, prev.lat, prev.lng);
      const currDistance = calculateDistance(lat, lng, curr.lat, curr.lng);
      return currDistance < prevDistance ? curr : prev;
    });

    const distance = calculateDistance(lat, lng, closest.lat, closest.lng);
    let address = '';
    
    if (distance < 0.5) {
      address = `${closest.name}, ${closest.area}, Ward ${closest.ward}, ${closest.zone} Zone, Coimbatore - ${closest.pincode}`;
    } else {
      address = `Near ${closest.name}, ${closest.area}, Ward ${closest.ward}, ${closest.zone} Zone, Coimbatore - ${closest.pincode}`;
    }
    
    setSelectedAddress(address);
  };

  // Handle map click to pin location
  const handleMapClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // Convert pixel coordinates to lat/lng (Coimbatore bounds)
    const mapWidth = rect.width;
    const mapHeight = rect.height;
    
    const bounds = {
      north: 11.1,
      south: 10.9,
      east: 77.1,
      west: 76.8
    };
    
    const lng = bounds.west + (x / mapWidth) * (bounds.east - bounds.west);
    const lat = bounds.north - (y / mapHeight) * (bounds.north - bounds.south);
    
    setPinnedLocation({ lat, lng });
    findNearbyPlaces(lat, lng);
    reverseGeocode(lat, lng);
  };

  // Select current pinned location
  const selectPinnedLocation = () => {
    if (pinnedLocation && selectedAddress) {
      const nearestPlace = nearbyPlaces[0];
      const locationData: GoogleMapsLocation = {
        lat: pinnedLocation.lat,
        lng: pinnedLocation.lng,
        address: selectedAddress,
        area: nearestPlace?.area || 'Coimbatore',
        ward: nearestPlace?.ward || 0,
        zone: nearestPlace?.zone || 'Central',
        pincode: nearestPlace?.pincode || '641001',
        landmarks: nearbyPlaces.slice(0, 3).map(place => place.name)
      };
      onLocationSelect(locationData);
      onClose();
    }
  };

  // Select a specific place from search or nearby
  const selectPlace = (place: any) => {
    const locationData: GoogleMapsLocation = {
      lat: place.lat,
      lng: place.lng,
      address: `${place.name}, ${place.area}, Ward ${place.ward}, ${place.zone} Zone, Coimbatore - ${place.pincode}`,
      area: place.area,
      ward: place.ward,
      zone: place.zone,
      pincode: place.pincode,
      landmarks: [place.name]
    };
    onLocationSelect(locationData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-7xl max-h-[95vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Map className="w-6 h-6" />
              <div>
                <h2 className="text-xl font-bold">📍 Precise Location Picker</h2>
                <p className="text-green-100 text-sm">Search, pin exact location, or use GPS in Coimbatore</p>
              </div>
            </div>
            <button onClick={onClose} className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex h-[85vh]">
          {/* Left Panel - Search and Controls */}
          <div className="w-1/3 border-r border-gray-200 flex flex-col bg-gray-50">
            {/* Search Section */}
            <div className="p-4 bg-white border-b border-gray-200">
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search places in Coimbatore..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={getCurrentLocation}
                  disabled={isDetecting}
                  className="px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center space-x-1 text-sm disabled:opacity-50"
                >
                  {isDetecting ? (
                    <Navigation className="w-4 h-4 animate-spin" />
                  ) : (
                    <Locate className="w-4 h-4" />
                  )}
                  <span>{isDetecting ? 'Finding...' : 'GPS'}</span>
                </button>
                
                <button
                  onClick={selectPinnedLocation}
                  disabled={!pinnedLocation}
                  className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center space-x-1 text-sm disabled:opacity-50"
                >
                  <Target className="w-4 h-4" />
                  <span>Use Pin</span>
                </button>
              </div>
            </div>

            {/* Current Selection Display */}
            {selectedAddress && (
              <div className="p-4 bg-green-50 border-b border-gray-200">
                <h3 className="font-medium text-green-900 mb-2 flex items-center">
                  <Crosshair className="w-4 h-4 mr-2" />
                  Pinned Location
                </h3>
                <p className="text-sm text-green-700 mb-2">{selectedAddress}</p>
                {pinnedLocation && (
                  <p className="text-xs text-green-600">
                    📍 {pinnedLocation.lat.toFixed(6)}, {pinnedLocation.lng.toFixed(6)}
                  </p>
                )}
              </div>
            )}

            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="p-4 border-b border-gray-200 bg-white">
                <h3 className="font-medium text-gray-900 mb-3">🔍 Search Results</h3>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {searchResults.map((place, index) => (
                    <div
                      key={index}
                      onClick={() => selectPlace(place)}
                      className="p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-blue-50 hover:border-blue-200 border border-transparent transition-all"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium text-sm text-gray-900">{place.name}</h4>
                          <p className="text-xs text-gray-600">{place.area} • {place.zone} Zone</p>
                          <p className="text-xs text-gray-500">Ward {place.ward} • {place.pincode}</p>
                        </div>
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                          {place.type}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Nearby Places */}
            {nearbyPlaces.length > 0 && (
              <div className="flex-1 p-4 bg-white overflow-y-auto">
                <h3 className="font-medium text-gray-900 mb-3">📍 Nearby Places</h3>
                <div className="space-y-2">
                  {nearbyPlaces.map((place, index) => (
                    <div
                      key={index}
                      onClick={() => selectPlace(place)}
                      className="p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-green-50 hover:border-green-200 border border-transparent transition-all"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-medium text-sm text-gray-900">{place.name}</h4>
                          <p className="text-xs text-gray-600">{place.area} • Ward {place.ward}</p>
                          <p className="text-xs text-gray-500">{place.type}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-green-600 font-medium">
                            {place.distance.toFixed(1)}km
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Panel - Interactive Map */}
          <div className="flex-1 relative bg-gradient-to-br from-green-50 to-blue-50">
            <div
              ref={mapRef}
              onClick={handleMapClick}
              className="w-full h-full cursor-crosshair relative"
              style={{
                backgroundImage: `
                  radial-gradient(circle at 25% 25%, rgba(34, 197, 94, 0.1) 0%, transparent 50%),
                  radial-gradient(circle at 75% 75%, rgba(59, 130, 246, 0.1) 0%, transparent 50%),
                  radial-gradient(circle at 50% 50%, rgba(168, 85, 247, 0.05) 0%, transparent 50%)
                `
              }}
            >
              {/* Map Grid */}
              <div className="absolute inset-0 opacity-10">
                {Array.from({ length: 30 }).map((_, i) => (
                  <div key={`v-${i}`} className="absolute border-gray-400" style={{
                    left: `${i * 3.33}%`,
                    top: 0,
                    bottom: 0,
                    borderLeft: '1px solid currentColor'
                  }} />
                ))}
                {Array.from({ length: 30 }).map((_, i) => (
                  <div key={`h-${i}`} className="absolute border-gray-400" style={{
                    top: `${i * 3.33}%`,
                    left: 0,
                    right: 0,
                    borderTop: '1px solid currentColor'
                  }} />
                ))}
              </div>

              {/* Place Markers */}
              {(searchResults.length > 0 ? searchResults : coimbatoreDatabase.slice(0, 20)).map((place, index) => {
                const x = ((place.lng - 76.8) / (77.1 - 76.8)) * 100;
                const y = ((11.1 - place.lat) / (11.1 - 10.9)) * 100;
                
                return (
                  <div
                    key={index}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                    style={{ left: `${x}%`, top: `${y}%` }}
                    onClick={(e) => {
                      e.stopPropagation();
                      selectPlace(place);
                    }}
                  >
                    <div className="w-3 h-3 bg-red-500 rounded-full border-2 border-white shadow-lg group-hover:scale-150 transition-transform" />
                    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-80 text-white text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10">
                      {place.name}
                    </div>
                  </div>
                );
              })}

              {/* Current Location Marker */}
              {currentLocation && (
                <div
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20"
                  style={{
                    left: `${((currentLocation.lng - 76.8) / (77.1 - 76.8)) * 100}%`,
                    top: `${((11.1 - currentLocation.lat) / (11.1 - 10.9)) * 100}%`
                  }}
                >
                  <div className="w-4 h-4 bg-blue-500 rounded-full border-3 border-white shadow-lg animate-pulse" />
                  <div className="absolute -top-1 -left-1 w-6 h-6 bg-blue-500 bg-opacity-30 rounded-full animate-ping" />
                  <div className="absolute top-6 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                    Your Location
                  </div>
                </div>
              )}

              {/* Pinned Location Marker */}
              {pinnedLocation && (
                <div
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 z-30"
                  style={{
                    left: `${((pinnedLocation.lng - 76.8) / (77.1 - 76.8)) * 100}%`,
                    top: `${((11.1 - pinnedLocation.lat) / (11.1 - 10.9)) * 100}%`
                  }}
                >
                  <MapPin className="w-8 h-8 text-green-600 drop-shadow-lg animate-bounce" />
                  <div className="absolute top-10 left-1/2 transform -translate-x-1/2 bg-green-600 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                    Pinned Location
                  </div>
                </div>
              )}

              {/* Instructions Overlay */}
              <div className="absolute top-4 left-4 bg-white bg-opacity-95 p-4 rounded-lg shadow-lg max-w-xs">
                <h4 className="font-medium text-sm text-gray-900 mb-2">📍 How to use:</h4>
                <ul className="text-xs text-gray-600 space-y-1">
                  <li>• <strong>Click anywhere</strong> to pin exact location</li>
                  <li>• <strong>Use GPS button</strong> for current location</li>
                  <li>• <strong>Search places</strong> in the left panel</li>
                  <li>• <strong>Click red dots</strong> for known landmarks</li>
                  <li>• <strong>Use "Use Pin"</strong> to select pinned location</li>
                </ul>
              </div>

              {/* Coordinates Display */}
              {pinnedLocation && (
                <div className="absolute bottom-4 right-4 bg-white bg-opacity-95 p-3 rounded-lg shadow-lg">
                  <p className="text-xs text-gray-600 mb-1">Pinned Coordinates:</p>
                  <p className="text-sm font-mono text-gray-900">
                    {pinnedLocation.lat.toFixed(6)}, {pinnedLocation.lng.toFixed(6)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
