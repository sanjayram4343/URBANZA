import React, { useState, useRef } from 'react';
import { ReportData } from '../types';
import { AlertTriangle, Upload, Send, X, FileText, Image, MapPin, Satellite } from 'lucide-react';
import { GoogleMapsStyleMap } from './GoogleMapsStyleMap';

interface ReportBuilderProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (report: ReportData) => void;
}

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

export function ReportBuilder({ isOpen, onClose, onSubmit }: ReportBuilderProps) {
  const [reportData, setReportData] = useState<ReportData>({
    type: '',
    location: '',
    description: '',
    urgency: 'medium',
    attachments: []
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [showGoogleMap, setShowGoogleMap] = useState(false);
  const [selectedMapLocation, setSelectedMapLocation] = useState<MapLocation | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reportTypes = [
    'Water Supply Issues',
    'Road Repair Needed',
    'Garbage Collection',
    'Street Light Problem',
    'Noise Pollution',
    'Drainage Issues',
    'Traffic Signal Problem',
    'Public Toilet Maintenance',
    'Illegal Construction',
    'Air Pollution',
    'Other'
  ];

  // Handle advanced map location selection
  const handleMapLocationSelect = (location: MapLocation) => {
    setSelectedMapLocation(location);
    setReportData(prev => ({
      ...prev,
      location: location.address
    }));
    console.log('Selected map location:', location);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log('ReportBuilder: Form submitted with data:', reportData);

    // Validate required fields
    if (!reportData.type.trim()) {
      alert('Please select the type of issue');
      return;
    }

    if (!reportData.location.trim()) {
      alert('Please enter the location of the issue');
      return;
    }

    if (!reportData.description.trim()) {
      alert('Please provide a description of the issue');
      return;
    }

    try {
      setIsSubmitting(true);
      console.log('ReportBuilder: Validation passed, calling onSubmit');

      await onSubmit(reportData);

      // Reset form
      setReportData({
        type: '',
        location: '',
        description: '',
        urgency: 'medium',
        attachments: []
      });

      console.log('ReportBuilder: Form reset, closing modal');
      onClose();

    } catch (error) {
      console.error('ReportBuilder: Error submitting report:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = (files: File[]) => {
    const validFiles = files.filter(file => {
      const isValidType = file.type.startsWith('image/') || file.type === 'application/pdf';
      const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB
      return isValidType && isValidSize;
    });

    setReportData(prev => ({
      ...prev,
      attachments: [...(prev.attachments || []), ...validFiles]
    }));
  };

  const removeFile = (index: number) => {
    setReportData(prev => ({
      ...prev,
      attachments: prev.attachments?.filter((_, i) => i !== index) || []
    }));
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return <Image className="w-4 h-4" />;
    }
    return <FileText className="w-4 h-4" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <AlertTriangle className="w-6 h-6 mr-3 text-orange-600" />
              Report Civic Issue
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <p className="text-gray-600 mt-2">
            Help us build better communities by reporting civic issues
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="space-y-6">
            {/* Issue Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type of Issue *
              </label>
              <select
                value={reportData.type}
                onChange={(e) => setReportData({ ...reportData, type: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select issue type</option>
                {reportTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location in Coimbatore *
              </label>
              <div className="space-y-3">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={reportData.location}
                    onChange={(e) => setReportData({ ...reportData, location: e.target.value })}
                    placeholder="Enter specific location or use map to select area"
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowGoogleMap(true)}
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-green-500 text-white rounded-lg hover:from-blue-600 hover:to-green-600 transition-all flex items-center space-x-2 shadow-lg"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>📍 Select Ward</span>
                  </button>
                </div>

                {selectedMapLocation && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-start space-x-3">
                      <MapPin className="w-5 h-5 text-blue-500 mt-0.5" />
                      <div className="flex-1">
                        <h4 className="font-medium text-blue-900">📍 Pinned Location</h4>
                        <p className="text-sm text-blue-700 mb-2">{selectedMapLocation.address}</p>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="font-medium text-blue-800">Area:</span>
                            <span className="text-blue-600 ml-1">{selectedMapLocation.area}</span>
                          </div>
                          <div>
                            <span className="font-medium text-blue-800">Ward:</span>
                            <span className="text-blue-600 ml-1">{selectedMapLocation.ward}</span>
                          </div>
                          <div>
                            <span className="font-medium text-blue-800">Zone:</span>
                            <span className="text-blue-600 ml-1">{selectedMapLocation.zone}</span>
                          </div>
                          <div>
                            <span className="font-medium text-blue-800">Pincode:</span>
                            <span className="text-blue-600 ml-1">{selectedMapLocation.pincode}</span>
                          </div>
                        </div>
                        {selectedMapLocation.landmarks.length > 0 && (
                          <p className="text-xs text-blue-600 mt-2">
                            <span className="font-medium">Nearby:</span> {selectedMapLocation.landmarks.slice(0, 3).join(', ')}
                          </p>
                        )}
                        <p className="text-xs text-blue-500 mt-1">
                          📍 GPS: {selectedMapLocation.lat.toFixed(6)}, {selectedMapLocation.lng.toFixed(6)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={reportData.description}
                onChange={(e) => setReportData({ ...reportData, description: e.target.value })}
                placeholder="Provide detailed description of the issue"
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* Urgency */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Urgency Level
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(['low', 'medium', 'high'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setReportData({ ...reportData, urgency: level })}
                    className={`p-3 rounded-lg border-2 transition-colors text-sm font-medium ${
                      reportData.urgency === level
                        ? level === 'high'
                          ? 'border-red-500 bg-red-50 text-red-700'
                          : level === 'medium'
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-green-500 bg-green-50 text-green-700'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Attachments (Optional)
              </label>
              <div
                className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                  dragActive 
                    ? 'border-blue-400 bg-blue-50' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">
                  Drop photos or documents here, or{' '}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    browse
                  </button>
                </p>
                <p className="text-xs text-gray-500 mt-1">PNG, JPG, PDF up to 10MB</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,.pdf"
                  onChange={handleFileInput}
                  className="hidden"
                />
              </div>

              {/* File List */}
              {reportData.attachments && reportData.attachments.length > 0 && (
                <div className="mt-4 space-y-2">
                  {reportData.attachments.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="text-gray-500">
                          {getFileIcon(file)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{file.name}</p>
                          <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!reportData.type || !reportData.location || !reportData.description || isSubmitting}
              className={`px-6 py-2 rounded-lg transition-all flex items-center space-x-2 ${
                !reportData.type || !reportData.location || !reportData.description || isSubmitting
                  ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800'
              }`}
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Report'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Google Maps Style Map Modal */}
      <GoogleMapsStyleMap
        isOpen={showGoogleMap}
        onClose={() => setShowGoogleMap(false)}
        onLocationSelect={handleMapLocationSelect}
        selectedLocation={selectedMapLocation}
      />
    </div>
  );
}