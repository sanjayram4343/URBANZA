import React, { useState, useEffect } from 'react';
import { Search, Clock, MapPin, AlertCircle, CheckCircle, X } from 'lucide-react';

interface ComplaintTrackerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Complaint {
  id: string;
  type: string;
  location: string;
  description: string;
  urgency: string;
  attachments: number;
  dateTime: string;
  status: string;
  userLocation: {
    state: string;
    city: string;
  };
}

export function ComplaintTracker({ isOpen, onClose }: ComplaintTrackerProps) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [searchId, setSearchId] = useState('');
  const [filteredComplaints, setFilteredComplaints] = useState<Complaint[]>([]);

  useEffect(() => {
    if (isOpen) {
      const loadComplaints = () => {
        // Load complaints from localStorage - get current user's complaints only
        const savedComplaints = JSON.parse(localStorage.getItem('urbanza-complaints') || '[]');
        const currentUser = JSON.parse(localStorage.getItem('urbanza-citizen') || '{}');

        // Filter complaints for current user
        const userComplaints = savedComplaints.filter((complaint: any) =>
          complaint.citizenId === currentUser.aadhaar
        );

        console.log('Loading complaints for user:', currentUser.aadhaar);
        console.log('Found user complaints:', userComplaints.length);

        setComplaints(userComplaints);
        setFilteredComplaints(userComplaints);
      };

      // Load initially
      loadComplaints();

      // Poll for updates every 3 seconds to catch status changes
      const interval = setInterval(loadComplaints, 3000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  useEffect(() => {
    if (searchId.trim()) {
      const filtered = complaints.filter(complaint => 
        complaint.id.toLowerCase().includes(searchId.toLowerCase())
      );
      setFilteredComplaints(filtered);
    } else {
      setFilteredComplaints(complaints);
    }
  }, [searchId, complaints]);

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'resolved':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'in progress':
        return <Clock className="w-5 h-5 text-blue-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-orange-600" />;
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-green-100 text-green-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-orange-500 to-orange-600">
          <div className="flex items-center space-x-3">
            <Search className="w-6 h-6 text-white" />
            <div>
              <h2 className="text-xl font-semibold text-white">Track Your Complaints</h2>
              <p className="text-orange-100 text-sm">Government of India - Civic Portal</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-orange-600 transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="p-6">
          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Enter Complaint ID (e.g., GOI-CB-1234567890)"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>
          </div>

          {/* Complaints List */}
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {filteredComplaints.length === 0 ? (
              <div className="text-center py-8">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">
                  {searchId ? 'No complaints found with this ID' : 'No complaints filed yet'}
                </p>
                <p className="text-sm text-gray-400 mt-2">
                  File a complaint using the "Report Issue" button to track it here
                </p>
              </div>
            ) : (
              filteredComplaints.map((complaint) => (
                <div key={complaint.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(complaint.status)}
                      <div>
                        <h3 className="font-semibold text-gray-900">{complaint.type}</h3>
                        <p className="text-sm text-gray-500">ID: {complaint.id}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(complaint.urgency)}`}>
                        {complaint.urgency.toUpperCase()}
                      </span>
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                        {complaint.status}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{complaint.location}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span>{formatDate(complaint.dateTime)}</span>
                    </div>
                  </div>

                  <p className="text-sm text-gray-700 mb-3">{complaint.description}</p>

                  {complaint.attachments > 0 && (
                    <p className="text-xs text-gray-500">
                      📎 {complaint.attachments} attachment(s) uploaded
                    </p>
                  )}

                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Location: {complaint.userLocation.city}, {complaint.userLocation.state}</span>
                      <span>Expected resolution: 7-15 working days</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Info */}
          <div className="mt-6 p-4 bg-orange-50 rounded-lg">
            <h4 className="font-medium text-orange-800 mb-2">📞 Need Help?</h4>
            <div className="text-sm text-orange-700 space-y-1">
              <p>• Helpline: <strong>1800-11-3456</strong> (Toll Free)</p>
              <p>• SMS: Send "STATUS [Complaint ID]" to <strong>56070</strong></p>
              <p>• Email: <strong>complaints@gov.in</strong></p>
              <p>• Portal: <strong>pgportal.gov.in</strong></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
