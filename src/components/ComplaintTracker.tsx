import React, { useState, useEffect } from 'react';
import { Search, Clock, MapPin, AlertCircle, CheckCircle, X, Filter, TrendingUp, Star } from 'lucide-react';
import { complaintManager, searchManager, Complaint as EnhancedComplaint } from '../utils/dataManager';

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
  const [complaints, setComplaints] = useState<EnhancedComplaint[]>([]);
  const [searchId, setSearchId] = useState('');
  const [filteredComplaints, setFilteredComplaints] = useState<EnhancedComplaint[]>([]);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [showAnalytics, setShowAnalytics] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const loadComplaints = () => {
        const currentUser = JSON.parse(localStorage.getItem('urbanza-citizen') || '{}');

        if (currentUser.aadhaar) {
          // Use enhanced complaint manager with sorting and filtering
          const userComplaints = complaintManager.getCitizenComplaints(currentUser.aadhaar, {
            sortBy: 'date',
            sortOrder: 'desc'
          });

          console.log('Loading enhanced complaints for user:', currentUser.aadhaar);
          console.log('Found user complaints:', userComplaints.length);

          setComplaints(userComplaints);
          applyFilters(userComplaints);
        }
      };

      // Load initially
      loadComplaints();

      // Poll for updates every 5 seconds to catch status changes
      const interval = setInterval(loadComplaints, 5000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  const applyFilters = (complaintsToFilter = complaints) => {
    let filtered = complaintsToFilter;

    // Search filter
    if (searchId.trim()) {
      filtered = searchManager.searchComplaints(searchId, {}).filter(c =>
        complaints.some(userComplaint => userComplaint.id === c.id)
      );
    }

    // Status filter
    if (selectedStatus) {
      filtered = filtered.filter(c => c.status === selectedStatus);
    }

    // Type filter
    if (selectedType) {
      filtered = filtered.filter(c => c.type === selectedType);
    }

    setFilteredComplaints(filtered);
  };

  useEffect(() => {
    applyFilters();
  }, [searchId, selectedStatus, selectedType, complaints]);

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
              <h2 className="text-xl font-semibold text-white">Enhanced Complaint Tracker</h2>
              <p className="text-orange-100 text-sm">Government of India - Civic Portal • {complaints.length} Total Complaints</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowAnalytics(!showAnalytics)}
              className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition-colors"
              title="Toggle Analytics"
            >
              <TrendingUp className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-orange-600 transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Enhanced Search and Filters */}
          <div className="mb-6 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by ID, type, description, or location..."
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>

            {/* Filter Controls */}
            <div className="flex flex-wrap gap-3">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              >
                <option value="">All Status</option>
                <option value="Under Review">Under Review</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>

              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              >
                <option value="">All Types</option>
                <option value="Water Supply Issues">Water Supply</option>
                <option value="Garbage Collection">Garbage Collection</option>
                <option value="Road Repair Needed">Road Repair</option>
                <option value="Street Light Problem">Street Light</option>
                <option value="Drainage Issues">Drainage</option>
                <option value="Traffic Signal Problem">Traffic Signal</option>
                <option value="Other">Other</option>
              </select>

              {(selectedStatus || selectedType || searchId) && (
                <button
                  onClick={() => {
                    setSelectedStatus('');
                    setSelectedType('');
                    setSearchId('');
                  }}
                  className="px-3 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                >
                  Clear Filters
                </button>
              )}
            </div>

            {/* Quick Stats */}
            <div className="flex items-center justify-between text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
              <span>Showing {filteredComplaints.length} of {complaints.length} complaints</span>
              <div className="flex items-center space-x-4">
                <span className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Resolved: {complaints.filter(c => c.status === 'Resolved').length}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>In Progress: {complaints.filter(c => c.status === 'In Progress').length}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <span>Pending: {complaints.filter(c => c.status === 'Under Review').length}</span>
                </span>
              </div>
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
                        {complaint.department && (
                          <p className="text-xs text-blue-600 capitalize">📋 {complaint.department} Department</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(complaint.urgency)}`}>
                        {complaint.urgency.toUpperCase()}
                      </span>
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                        {complaint.status}
                      </span>
                      {complaint.priority && complaint.priority !== complaint.urgency && (
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                          {complaint.priority.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Tags */}
                  {complaint.tags && complaint.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {complaint.tags.map(tag => (
                        <span key={tag} className="px-2 py-1 bg-blue-50 text-blue-600 rounded text-xs">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{complaint.location}</span>
                      {complaint.ward && (
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">Ward {complaint.ward}</span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span>{formatDate(complaint.dateTime)}</span>
                    </div>
                  </div>

                  <p className="text-sm text-gray-700 mb-3">{complaint.description}</p>

                  {complaint.attachments > 0 && (
                    <p className="text-xs text-gray-500 mb-2">
                      📎 {complaint.attachments} attachment(s) uploaded
                    </p>
                  )}

                  {/* Enhanced Information */}
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-gray-500">
                      <span>Location: {complaint.userLocation.city}, {complaint.userLocation.state}</span>
                      {complaint.estimatedResolution ? (
                        <span>Est. Resolution: {new Date(complaint.estimatedResolution).toLocaleDateString()}</span>
                      ) : (
                        <span>Expected resolution: 7-15 working days</span>
                      )}
                      {complaint.lastUpdated && (
                        <span>Last Updated: {new Date(complaint.lastUpdated).toLocaleDateString()}</span>
                      )}
                      {complaint.satisfactionRating && (
                        <div className="flex items-center space-x-1">
                          <Star className="w-3 h-3 text-yellow-500" />
                          <span>Rating: {complaint.satisfactionRating}/5</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Progress Indicator */}
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                      <span>Progress</span>
                      <span>
                        {complaint.status === 'Resolved' ? '100%' :
                         complaint.status === 'In Progress' ? '60%' :
                         complaint.status === 'Under Review' ? '20%' : '0%'}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${
                          complaint.status === 'Resolved' ? 'bg-green-500 w-full' :
                          complaint.status === 'In Progress' ? 'bg-blue-500 w-3/5' :
                          complaint.status === 'Under Review' ? 'bg-yellow-500 w-1/5' : 'bg-gray-300 w-0'
                        }`}
                      ></div>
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
