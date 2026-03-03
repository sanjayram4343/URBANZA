import React, { useState, useEffect } from 'react';
import { Search, Filter, Download, TrendingUp, Clock, Users, CheckCircle, AlertTriangle } from 'lucide-react';
import { complaintManager, searchManager, Complaint } from '../utils/dataManager';

interface EnhancedComplaintDashboardProps {
  userType: 'admin' | 'citizen';
  department?: string;
  citizenId?: string;
}

export function EnhancedComplaintDashboard({ userType, department, citizenId }: EnhancedComplaintDashboardProps) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [filteredComplaints, setFilteredComplaints] = useState<Complaint[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    status: '',
    type: '',
    urgency: '',
    dateRange: { start: '', end: '' }
  });
  const [stats, setStats] = useState<any>(null);
  const [activeView, setActiveView] = useState<'list' | 'analytics' | 'trends'>('list');

  useEffect(() => {
    loadComplaints();
    loadStats();
    
    // Refresh every 5 seconds
    const interval = setInterval(() => {
      loadComplaints();
      loadStats();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [userType, department, citizenId]);

  useEffect(() => {
    applyFilters();
  }, [complaints, searchQuery, selectedFilters]);

  const loadComplaints = () => {
    let loadedComplaints: Complaint[];
    
    if (userType === 'citizen' && citizenId) {
      loadedComplaints = complaintManager.getCitizenComplaints(citizenId, {
        sortBy: 'date',
        sortOrder: 'desc'
      });
    } else if (userType === 'admin' && department) {
      loadedComplaints = complaintManager.getAllComplaints()
        .filter(c => c.department === department)
        .sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());
    } else {
      loadedComplaints = complaintManager.getAllComplaints()
        .sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());
    }
    
    setComplaints(loadedComplaints);
  };

  const loadStats = () => {
    const statistics = searchManager.getComplaintStats(department);
    setStats(statistics);
  };

  const applyFilters = () => {
    let filtered = searchManager.searchComplaints(searchQuery, {
      department: userType === 'admin' ? department : undefined,
      status: selectedFilters.status || undefined,
      dateRange: selectedFilters.dateRange.start && selectedFilters.dateRange.end 
        ? selectedFilters.dateRange 
        : undefined
    });

    // Additional filtering for citizen view
    if (userType === 'citizen' && citizenId) {
      filtered = filtered.filter(c => c.citizenId === citizenId);
    }

    // Filter by type and urgency
    if (selectedFilters.type) {
      filtered = filtered.filter(c => c.type === selectedFilters.type);
    }
    if (selectedFilters.urgency) {
      filtered = filtered.filter(c => c.urgency === selectedFilters.urgency);
    }

    setFilteredComplaints(filtered);
  };

  const exportData = () => {
    const dataToExport = userType === 'citizen' 
      ? filteredComplaints 
      : filteredComplaints;
    
    const csvContent = [
      ['ID', 'Type', 'Status', 'Urgency', 'Location', 'Date', 'Description'].join(','),
      ...dataToExport.map(c => [
        c.id,
        c.type,
        c.status,
        c.urgency,
        c.location,
        new Date(c.dateTime).toLocaleDateString(),
        `"${c.description.replace(/"/g, '""')}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `complaints-${userType}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'in progress': return 'bg-blue-100 text-blue-800';
      case 'under review': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency.toLowerCase()) {
      case 'high': case 'critical': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {userType === 'admin' ? 'Admin Dashboard' : 'My Complaints'}
            </h1>
            <p className="text-gray-600 mt-1">
              {userType === 'admin' 
                ? `Managing ${department} department complaints` 
                : 'Track and manage your submitted complaints'}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={exportData}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Complaints</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.byStatus['Under Review'] || 0}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">In Progress</p>
                <p className="text-3xl font-bold text-blue-600">{stats.byStatus['In Progress'] || 0}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Resolved</p>
                <p className="text-3xl font-bold text-green-600">{stats.byStatus['Resolved'] || 0}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search complaints by ID, type, description, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="flex gap-3">
            <select
              value={selectedFilters.status}
              onChange={(e) => setSelectedFilters(prev => ({ ...prev, status: e.target.value }))}
              className="px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Status</option>
              <option value="Under Review">Under Review</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
            
            <select
              value={selectedFilters.urgency}
              onChange={(e) => setSelectedFilters(prev => ({ ...prev, urgency: e.target.value }))}
              className="px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Urgency</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>
      </div>

      {/* Complaints List */}
      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              Complaints ({filteredComplaints.length})
            </h3>
            <div className="text-sm text-gray-500">
              Last updated: {new Date().toLocaleTimeString()}
            </div>
          </div>
        </div>
        
        <div className="divide-y divide-gray-200">
          {filteredComplaints.length === 0 ? (
            <div className="p-12 text-center">
              <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No complaints found</p>
              <p className="text-gray-400 text-sm mt-2">
                {searchQuery || Object.values(selectedFilters).some(v => v) 
                  ? 'Try adjusting your search or filters' 
                  : 'No complaints have been submitted yet'}
              </p>
            </div>
          ) : (
            filteredComplaints.map((complaint) => (
              <div key={complaint.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="font-semibold text-gray-900">{complaint.type}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(complaint.status)}`}>
                        {complaint.status}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(complaint.urgency)}`}>
                        {complaint.urgency.toUpperCase()}
                      </span>
                      {complaint.tags && complaint.tags.map(tag => (
                        <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    
                    <p className="text-gray-700 mb-3">{complaint.description}</p>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>ID: {complaint.id}</span>
                      <span>📍 {complaint.location}</span>
                      <span>📅 {new Date(complaint.dateTime).toLocaleDateString()}</span>
                      {complaint.estimatedResolution && (
                        <span>⏱️ Est: {new Date(complaint.estimatedResolution).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                  
                  {userType === 'admin' && (
                    <div className="ml-4">
                      <select
                        value={complaint.status}
                        onChange={(e) => complaintManager.updateComplaintStatus(complaint.id, e.target.value)}
                        className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="Under Review">Under Review</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
