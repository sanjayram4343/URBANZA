import React, { useState } from 'react';
import { MapPin, X, Target } from 'lucide-react';

interface GoogleMapsLocation {
  lat: number;
  lng: number;
  address: string;
  area: string;
  ward: number;
  zone: string;
  pincode: string;
  landmarks: string[];
}

interface GoogleMapsStyleMapProps {
  isOpen: boolean;
  onClose: () => void;
  onLocationSelect: (location: GoogleMapsLocation) => void;
  selectedLocation?: GoogleMapsLocation | null;
}

export function GoogleMapsStyleMap({ isOpen, onClose, onLocationSelect, selectedLocation }: GoogleMapsStyleMapProps) {
  const [selectedWard, setSelectedWard] = useState('');
  const [locationDetails, setLocationDetails] = useState('');

  // All 100 wards in Coimbatore
  const coimbatoreWards = [
    { number: 1, name: "Vellalore", zone: "North", pincode: "641004" },
    { number: 2, name: "Kurichi", zone: "North", pincode: "641021" },
    { number: 3, name: "Chinniyampalayam", zone: "North", pincode: "641062" },
    { number: 4, name: "Kurudampalayam", zone: "North", pincode: "641023" },
    { number: 5, name: "Malumichampatti", zone: "North", pincode: "641050" },
    { number: 6, name: "Vadavalli", zone: "North", pincode: "641041" },
    { number: 7, name: "Thudiyalur", zone: "North", pincode: "641034" },
    { number: 8, name: "Vellakinar", zone: "North", pincode: "641035" },
    { number: 9, name: "Selvapuram North", zone: "North", pincode: "641026" },
    { number: 10, name: "Selvapuram South", zone: "North", pincode: "641026" },
    { number: 11, name: "Karumathampatti", zone: "North", pincode: "641049" },
    { number: 12, name: "Othakalmandapam", zone: "North", pincode: "641032" },
    { number: 13, name: "Avinashi Road", zone: "North", pincode: "641037" },
    { number: 14, name: "Peelamedu", zone: "North", pincode: "641004" },
    { number: 15, name: "Kalapatti", zone: "North", pincode: "641014" },
    { number: 16, name: "Veerakeralam", zone: "North", pincode: "641035" },
    { number: 17, name: "Sulur", zone: "North", pincode: "641402" },
    { number: 18, name: "Kanuvai", zone: "North", pincode: "641659" },
    { number: 19, name: "Neelambur", zone: "North", pincode: "641062" },
    { number: 20, name: "Vilankurichi", zone: "North", pincode: "641035" },
    { number: 21, name: "Saravanampatti", zone: "West", pincode: "641035" },
    { number: 22, name: "Karamadai", zone: "West", pincode: "641104" },
    { number: 23, name: "Thondamuthur", zone: "West", pincode: "641109" },
    { number: 24, name: "Madukkarai", zone: "West", pincode: "641105" },
    { number: 25, name: "Perur", zone: "West", pincode: "641010" },
    { number: 26, name: "Narasimhanaickenpalayam", zone: "West", pincode: "641031" },
    { number: 27, name: "Idikarai", zone: "West", pincode: "641025" },
    { number: 28, name: "Marudhamalai", zone: "West", pincode: "641046" },
    { number: 29, name: "Vadavalli West", zone: "West", pincode: "641041" },
    { number: 30, name: "Thudiyalur West", zone: "West", pincode: "641034" },
    { number: 31, name: "Gandhipuram", zone: "Central", pincode: "641012" },
    { number: 32, name: "RS Puram", zone: "Central", pincode: "641002" },
    { number: 33, name: "Ram Nagar", zone: "Central", pincode: "641009" },
    { number: 34, name: "Saibaba Colony", zone: "Central", pincode: "641011" },
    { number: 35, name: "Ganapathy", zone: "Central", pincode: "641006" },
    { number: 36, name: "Ramanathapuram", zone: "Central", pincode: "641045" },
    { number: 37, name: "Pappanaickenpalayam", zone: "Central", pincode: "641037" },
    { number: 38, name: "Kuniamuthur", zone: "Central", pincode: "641008" },
    { number: 39, name: "Cheran Ma Nagar", zone: "Central", pincode: "641035" },
    { number: 40, name: "Lakshmi Mills", zone: "Central", pincode: "641001" },
    { number: 41, name: "Podanur", zone: "South", pincode: "641023" },
    { number: 42, name: "Madukkarai South", zone: "South", pincode: "641105" },
    { number: 43, name: "Pollachi Road", zone: "South", pincode: "641047" },
    { number: 44, name: "Sundarapuram", zone: "South", pincode: "641024" },
    { number: 45, name: "Kavundampalayam", zone: "South", pincode: "641030" },
    { number: 46, name: "Hopes College", zone: "South", pincode: "641008" },
    { number: 47, name: "Peelamedu South", zone: "South", pincode: "641004" },
    { number: 48, name: "Singanallur", zone: "South", pincode: "641005" },
    { number: 49, name: "Ondipudur", zone: "South", pincode: "641016" },
    { number: 50, name: "Saravanampatty South", zone: "South", pincode: "641035" },
    { number: 51, name: "Rathinapuri", zone: "East", pincode: "641027" },
    { number: 52, name: "Gandhimanagar", zone: "East", pincode: "641012" },
    { number: 53, name: "Selvapuram East", zone: "East", pincode: "641026" },
    { number: 54, name: "Krishnarayapuram", zone: "East", pincode: "641015" },
    { number: 55, name: "Bharathi Nagar", zone: "East", pincode: "641043" },
    { number: 56, name: "Koundampalayam", zone: "East", pincode: "641030" },
    { number: 57, name: "Uppilipalayam", zone: "East", pincode: "641015" },
    { number: 58, name: "Siddhapudur", zone: "East", pincode: "641044" },
    { number: 59, name: "Saravanampatti East", zone: "East", pincode: "641035" },
    { number: 60, name: "Coimbatore North", zone: "East", pincode: "641018" },
    { number: 61, name: "Ukkadam", zone: "Central", pincode: "641001" },
    { number: 62, name: "Kottaimedu", zone: "Central", pincode: "641021" },
    { number: 63, name: "Selvapuram Central", zone: "Central", pincode: "641026" },
    { number: 64, name: "Ramnagar Central", zone: "Central", pincode: "641009" },
    { number: 65, name: "Tatabad", zone: "Central", pincode: "641012" },
    { number: 66, name: "Gandhipuram West", zone: "Central", pincode: "641012" },
    { number: 67, name: "Town Hall", zone: "Central", pincode: "641001" },
    { number: 68, name: "Oppanakara Street", zone: "Central", pincode: "641001" },
    { number: 69, name: "Coimbatore South", zone: "Central", pincode: "641018" },
    { number: 70, name: "Race Course", zone: "Central", pincode: "641018" },
    { number: 71, name: "Saibaba Colony East", zone: "East", pincode: "641011" },
    { number: 72, name: "Ganapathy East", zone: "East", pincode: "641006" },
    { number: 73, name: "Ramanathapuram East", zone: "East", pincode: "641045" },
    { number: 74, name: "Pappanaickenpalayam East", zone: "East", pincode: "641037" },
    { number: 75, name: "Kuniamuthur East", zone: "East", pincode: "641008" },
    { number: 76, name: "Cheran Ma Nagar East", zone: "East", pincode: "641035" },
    { number: 77, name: "Lakshmi Mills East", zone: "East", pincode: "641001" },
    { number: 78, name: "Podanur East", zone: "East", pincode: "641023" },
    { number: 79, name: "Madukkarai East", zone: "East", pincode: "641105" },
    { number: 80, name: "Pollachi Road East", zone: "East", pincode: "641047" },
    { number: 81, name: "Kuniyamuthur South", zone: "South", pincode: "641008" },
    { number: 82, name: "Vadavalli South", zone: "South", pincode: "641041" },
    { number: 83, name: "Marudhamalai South", zone: "South", pincode: "641046" },
    { number: 84, name: "Perur South", zone: "South", pincode: "641010" },
    { number: 85, name: "Narasimhanaickenpalayam South", zone: "South", pincode: "641031" },
    { number: 86, name: "Idikarai South", zone: "South", pincode: "641025" },
    { number: 87, name: "Karamadai South", zone: "South", pincode: "641104" },
    { number: 88, name: "Thondamuthur South", zone: "South", pincode: "641109" },
    { number: 89, name: "Sulur South", zone: "South", pincode: "641402" },
    { number: 90, name: "Kanuvai South", zone: "South", pincode: "641659" },
    { number: 91, name: "Neelambur South", zone: "South", pincode: "641062" },
    { number: 92, name: "Vilankurichi South", zone: "South", pincode: "641035" },
    { number: 93, name: "Kurichi South", zone: "South", pincode: "641021" },
    { number: 94, name: "Chinniyampalayam South", zone: "South", pincode: "641062" },
    { number: 95, name: "Kurudampalayam South", zone: "South", pincode: "641023" },
    { number: 96, name: "Malumichampatti South", zone: "South", pincode: "641050" },
    { number: 97, name: "Thudiyalur South", zone: "South", pincode: "641034" },
    { number: 98, name: "Vellakinar South", zone: "South", pincode: "641035" },
    { number: 99, name: "Karumathampatti South", zone: "South", pincode: "641049" },
    { number: 100, name: "Othakalmandapam South", zone: "South", pincode: "641032" }
  ];

  // Handle form submission
  const handleSubmit = () => {
    if (!selectedWard || !locationDetails.trim()) {
      alert('Please select a ward and provide location details');
      return;
    }

    const selectedWardData = coimbatoreWards.find(ward => ward.number.toString() === selectedWard);
    if (!selectedWardData) return;

    const locationData: GoogleMapsLocation = {
      lat: 11.0168, // Default coordinates for Coimbatore
      lng: 76.9558,
      address: `Ward ${selectedWardData.number} - ${selectedWardData.name}, ${selectedWardData.zone} Zone, ${locationDetails}`,
      area: selectedWardData.name,
      ward: selectedWardData.number,
      zone: selectedWardData.zone,
      pincode: selectedWardData.pincode,
      landmarks: [selectedWardData.name] // Use ward name as landmark
    };

    onLocationSelect(locationData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-green-600 text-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <MapPin className="w-6 h-6" />
              <div>
                <h2 className="text-lg font-bold">📍 Select Ward & Location</h2>
                <p className="text-blue-100 text-sm">Choose your ward and provide detailed location information</p>
              </div>
            </div>
            <button onClick={onClose} className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Content */}
        <div className="p-6 space-y-6">
          {/* Ward Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Ward <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedWard}
              onChange={(e) => setSelectedWard(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Choose your ward...</option>
              {coimbatoreWards.map((ward) => (
                <option key={ward.number} value={ward.number.toString()}>
                  Ward {ward.number} - {ward.name} ({ward.zone} Zone)
                </option>
              ))}
            </select>
          </div>

          {/* Location Details */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Detailed Location <span className="text-red-500">*</span>
            </label>
            <textarea
              value={locationDetails}
              onChange={(e) => setLocationDetails(e.target.value)}
              placeholder="Provide specific location details like street name, landmark, building name, etc..."
              rows={4}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              Example: "Near ABC School, Main Road, opposite to XYZ Hospital"
            </p>
          </div>

          {/* Selected Ward Info */}
          {selectedWard && (
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-medium text-blue-900 mb-2">Selected Ward Information</h3>
              {(() => {
                const ward = coimbatoreWards.find(w => w.number.toString() === selectedWard);
                return ward ? (
                  <div className="text-sm text-blue-700">
                    <p><strong>Ward:</strong> {ward.number} - {ward.name}</p>
                    <p><strong>Zone:</strong> {ward.zone}</p>
                  </div>
                ) : null;
              })()}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!selectedWard || !locationDetails.trim()}
              className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              <Target className="w-4 h-4" />
              <span>Confirm Location</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
