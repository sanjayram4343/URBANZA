import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Users, AlertCircle, CheckCircle, Clock, LogOut, Bell } from 'lucide-react';
import { IndianEmblem } from './IndianEmblem';
import { AdminChat } from './AdminChat';

interface AdminDashboardProps {
  department: string;
  onLogout: () => void;
}

interface Complaint {
  id: string;
  type: string;
  location: string;
  description: string;
  urgency: string;
  status: string;
  dateTime: string;
  userId: string;
  userName: string;
  department: string;
  messages: Array<{
    id: string;
    content: string;
    sender: 'user' | 'admin';
    timestamp: Date;
  }>;
}

export function AdminDashboard({ department, onLogout }: AdminDashboardProps) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [selectedComplaint, setSelectedComplaint] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'complaints' | 'chat'>('overview');
  const [lastComplaintCount, setLastComplaintCount] = useState(0);
  const [showToast, setShowToast] = useState<string | null>(null);
  const hasInitiallySelectedRef = useRef(false);
  const userHasManuallySelectedRef = useRef(false);



  const departmentNames: Record<string, { name: string; icon: string }> = {
    water: { name: 'Water Supply Department', icon: '💧' },
    garbage: { name: 'Waste Management Department', icon: '🗑️' },
    roads: { name: 'Public Works Department', icon: '🛣️' },
    electricity: { name: 'Electricity Board', icon: '⚡' },
    drainage: { name: 'Drainage Department', icon: '🚰' },
    streetlights: { name: 'Street Light Department', icon: '💡' },
    traffic: { name: 'Traffic Department', icon: '🚦' },
    noise: { name: 'Pollution Control Board', icon: '🔊' },
    construction: { name: 'Building Department', icon: '🏗️' },
    other: { name: 'General Administration', icon: '🏛️' }
  };

  const currentDept = departmentNames[department] || departmentNames.other;

  const getDepartmentName = (dept: string): string => {
    const names: Record<string, string> = {
      water: 'Water Supply Department',
      garbage: 'Waste Management Department',
      roads: 'Public Works Department',
      streetlights: 'Street Light Department',
      drainage: 'Drainage Department',
      electricity: 'Electricity Board',
      traffic: 'Traffic Department',
      noise: 'Pollution Control Board',
      construction: 'Building Department',
      other: 'General Administration'
    };
    return names[dept] || 'General Administration';
  };

  // Custom function to handle manual complaint selection
  const handleManualComplaintSelection = (complaintId: string) => {
    console.log('🖱️ ADMIN MANUALLY SELECTED COMPLAINT:', complaintId);
    setSelectedComplaint(complaintId);
    userHasManuallySelectedRef.current = true;
    hasInitiallySelectedRef.current = true;
  };

  useEffect(() => {
    // Request notification permission
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Load complaints for this department
    const loadComplaints = () => {
      console.log(`Admin Dashboard: Loading complaints for department: ${department}`);
      const allComplaints = JSON.parse(localStorage.getItem('urbanza-complaints') || '[]');
      const chatSessions = JSON.parse(localStorage.getItem('urbanza-chat-sessions') || '[]');

      console.log(`Admin Dashboard: Found ${allComplaints.length} total complaints`);
      console.log(`Admin Dashboard: Found ${chatSessions.length} total chat sessions`);
      console.log('Admin Dashboard: All complaints:', allComplaints);
      console.log(`Admin Dashboard: Current department: ${department}`);

      const departmentComplaints = allComplaints
        .filter((complaint: any) => {
          // Map complaint types to departments
          const typeMapping: Record<string, string> = {
            'Water Supply Issues': 'water',
            'Garbage Collection': 'garbage',
            'Road Repair Needed': 'roads',
            'Street Light Problem': 'streetlights',
            'Drainage Issues': 'drainage',
            'Traffic Signal Problem': 'traffic',
            'Noise Pollution': 'noise',
            'Illegal Construction': 'construction',
            'Public Toilet Maintenance': 'other',
            'Air Pollution': 'noise', // Air pollution handled by Pollution Control Board
            'Other': 'other'
          };
          const mappedDept = typeMapping[complaint.type];
          const shouldInclude = mappedDept === department || (department === 'other' && !mappedDept);
          console.log(`Complaint ${complaint.id} (${complaint.type}) -> ${mappedDept}, include: ${shouldInclude}`);
          return shouldInclude;
        })
        .map((complaint: any) => {
          // Find corresponding chat session
          const chatSession = chatSessions.find((chat: any) => chat.complaintId === complaint.id);

          return {
            ...complaint,
            userId: complaint.citizenId || 'anonymous',
            userName: complaint.citizenName || 'Anonymous Citizen',
            department,
            messages: chatSession ? chatSession.messages.map((msg: any) => ({
              ...msg,
              timestamp: new Date(msg.timestamp)
            })) : [
              {
                id: 'complaint_details',
                content: `📋 **New Complaint Received**\n\n**Complaint ID:** ${complaint.id}\n**Citizen:** ${complaint.citizenName} (${complaint.citizenPhone})\n**Type:** ${complaint.type}\n**Location:** ${complaint.location}\n**Priority:** ${complaint.urgency?.toUpperCase() || 'MEDIUM'}\n**Date:** ${new Date(complaint.dateTime).toLocaleString()}\n\n**Description:**\n${complaint.description}\n\n---\n\nThis complaint requires your attention and response.`,
                sender: 'system' as const,
                timestamp: new Date(complaint.dateTime),
                senderName: 'System'
              }
            ]
          };
        });

      console.log(`Admin Dashboard: Filtered ${departmentComplaints.length} complaints for department ${department}`);
      console.log('Admin Dashboard: Department complaints:', departmentComplaints);
      console.log('Department complaints:', departmentComplaints);

      // Check for new complaints
      if (departmentComplaints.length > lastComplaintCount && lastComplaintCount > 0) {
        console.log('🚨 NEW COMPLAINT DETECTED!');
        // Show browser notification if possible
        if (Notification.permission === 'granted') {
          new Notification('New Complaint Received', {
            body: `New complaint for ${currentDept.name}`,
            icon: '/favicon.ico'
          });
        }
      }

      setComplaints(departmentComplaints);
      setLastComplaintCount(departmentComplaints.length);

      // Auto-select logic with detailed debugging
      console.log('=== ADMIN SELECTION LOGIC DEBUG ===');
      console.log('Department complaints count:', departmentComplaints.length);
      console.log('Current selectedComplaint:', selectedComplaint);
      console.log('hasInitiallySelected:', hasInitiallySelectedRef.current);
      console.log('userHasManuallySelected:', userHasManuallySelectedRef.current);

      if (departmentComplaints.length > 0) {
        const currentlySelectedExists = selectedComplaint &&
          departmentComplaints.some(c => c.id === selectedComplaint);

        console.log('Currently selected exists:', currentlySelectedExists);
        console.log('Available complaint IDs:', departmentComplaints.map(c => c.id));

        // NEVER auto-select if user has manually selected a complaint and it still exists
        if (userHasManuallySelectedRef.current && currentlySelectedExists) {
          console.log('🚫 SKIPPING AUTO-SELECTION - User has manually selected and complaint exists');
          return; // Exit early, don't change selection
        }

        if (!selectedComplaint && !hasInitiallySelectedRef.current) {
          // No complaint selected and haven't done initial selection, select the first one
          console.log('🔄 SELECTING FIRST COMPLAINT (initial selection)');
          setSelectedComplaint(departmentComplaints[0].id);
          hasInitiallySelectedRef.current = true;
        } else if (selectedComplaint && !currentlySelectedExists) {
          // Currently selected complaint no longer exists in this department, select first available
          console.log('🔄 SELECTING FIRST COMPLAINT (selected complaint no longer exists)');
          setSelectedComplaint(departmentComplaints[0].id);
          userHasManuallySelectedRef.current = false; // Reset manual selection flag
        } else {
          // Keep current selection - DO NOT CHANGE
          console.log('✅ KEEPING CURRENT SELECTION:', selectedComplaint);
        }
      } else if (selectedComplaint) {
        // No complaints available, clear selection
        console.log('🔄 CLEARING SELECTION (no complaints available)');
        setSelectedComplaint(null);
        hasInitiallySelectedRef.current = false;
        userHasManuallySelectedRef.current = false;
      }
      console.log('=== END ADMIN SELECTION LOGIC ===');
    };

    loadComplaints();

    // Refresh every 3 seconds for real-time updates
    const interval = setInterval(loadComplaints, 3000);
    return () => clearInterval(interval);
  }, [department]);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'resolved': return 'text-green-600 bg-green-100';
      case 'in progress': return 'text-blue-600 bg-blue-100';
      default: return 'text-orange-600 bg-orange-100';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency.toLowerCase()) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-green-600 bg-green-100';
    }
  };

  const updateComplaintStatus = (complaintId: string, newStatus: string) => {
    console.log(`Updating complaint ${complaintId} status to: ${newStatus}`);

    // Get complaint details for personalized message
    const complaint = complaints.find(c => c.id === complaintId);
    const citizenName = complaint?.userName || 'Citizen';

    // Update local state
    setComplaints(prev => prev.map(complaint =>
      complaint.id === complaintId
        ? { ...complaint, status: newStatus }
        : complaint
    ));

    // Update in localStorage
    const allComplaints = JSON.parse(localStorage.getItem('urbanza-complaints') || '[]');
    const updatedComplaints = allComplaints.map((complaint: any) =>
      complaint.id === complaintId
        ? { ...complaint, status: newStatus }
        : complaint
    );
    localStorage.setItem('urbanza-complaints', JSON.stringify(updatedComplaints));

    // Also update chat session status and add automated message
    const allChatSessions = JSON.parse(localStorage.getItem('urbanza-chat-sessions') || '[]');
    const updatedChatSessions = allChatSessions.map((session: any) => {
      if (session.complaintId === complaintId) {
        // Create automated status update message
        const statusMessages = {
          'Under Review': `📋 **Status Update: Under Review**\n\nDear ${citizenName},\n\nYour complaint (ID: ${complaintId}) is currently under review by our team. We are carefully examining the details and will take appropriate action soon.\n\n📋 **What's Happening:**\n• Your complaint has been received and logged\n• Our team is reviewing the details\n• We'll update you once action begins\n\nThank you for bringing this to our attention. We appreciate your patience.`,
          'In Progress': `🔄 **Status Update: In Progress**\n\nDear ${citizenName},\n\nGood news! Your complaint (ID: ${complaintId}) is now being actively worked on by our team. We have assigned the necessary resources and will keep you updated on the progress.\n\n📋 **Next Steps:**\n• Our field team will assess the situation\n• We'll provide regular updates on progress\n• Expected resolution timeframe will be communicated\n\nThank you for your patience as we work to resolve this issue.`,
          'Resolved': `✅ **Status Update: Resolved**\n\nDear ${citizenName},\n\nExcellent news! Your complaint (ID: ${complaintId}) has been successfully resolved. Our team has completed the necessary work to address your concern.\n\n📋 **Resolution Details:**\n• Issue has been fully addressed\n• All necessary actions have been completed\n• Quality check has been performed\n\n🙏 **Thank you for reporting this issue!** Your civic participation helps us maintain and improve our services. If you notice any related issues in the future, please don't hesitate to contact us again.\n\nWe hope you're satisfied with the resolution. Have a great day!`
        };

        const automatedMessage = statusMessages[newStatus as keyof typeof statusMessages];

        if (automatedMessage) {
          // Add the automated message to the chat
          const newMessage = {
            id: `status_update_${Date.now()}`,
            content: automatedMessage,
            sender: 'admin',
            timestamp: new Date().toISOString(),
            senderName: `${getDepartmentName(session.department)} Admin`
          };

          return {
            ...session,
            status: newStatus,
            messages: [...session.messages, newMessage],
            lastActivity: new Date().toISOString()
          };
        }

        return { ...session, status: newStatus };
      }
      return session;
    });
    localStorage.setItem('urbanza-chat-sessions', JSON.stringify(updatedChatSessions));

    console.log(`✅ Status updated successfully for complaint ${complaintId}`);

    // Show success notification
    if (Notification.permission === 'granted') {
      new Notification('Status Updated & Message Sent', {
        body: `Complaint ${complaintId} status changed to: ${newStatus}. Automated message sent to citizen.`,
        icon: '/favicon.ico'
      });
    }

    // Show toast notification
    setShowToast(`Status updated to "${newStatus}" and automated message sent to citizen`);
    setTimeout(() => setShowToast(null), 5000);

    // Force refresh of complaints to update overview stats immediately
    setTimeout(() => {
      const refreshedComplaints = JSON.parse(localStorage.getItem('urbanza-complaints') || '[]');
      const refreshedChatSessions = JSON.parse(localStorage.getItem('urbanza-chat-sessions') || '[]');

      const departmentComplaints = refreshedComplaints
        .filter((complaint: any) => {
          const typeMapping: Record<string, string> = {
            'Water Supply Issues': 'water',
            'Garbage Collection': 'garbage',
            'Road Repair Needed': 'roads',
            'Street Light Problem': 'streetlights',
            'Drainage Issues': 'drainage',
            'Traffic Signal Problem': 'traffic',
            'Noise Pollution': 'noise',
            'Illegal Construction': 'construction',
            'Public Toilet Maintenance': 'other',
            'Air Pollution': 'noise', // Air pollution handled by Pollution Control Board
            'Other': 'other'
          };
          return typeMapping[complaint.type] === department ||
                 (department === 'other' && !typeMapping[complaint.type]);
        })
        .map((complaint: any) => {
          const chatSession = refreshedChatSessions.find((chat: any) => chat.complaintId === complaint.id);
          return {
            ...complaint,
            userId: complaint.citizenId || 'anonymous',
            userName: complaint.citizenName || 'Anonymous Citizen',
            department,
            messages: chatSession ? chatSession.messages.map((msg: any) => ({
              ...msg,
              timestamp: new Date(msg.timestamp)
            })) : []
          };
        });

      setComplaints(departmentComplaints);
    }, 100);
  };

  const addMessageToComplaint = (complaintId: string, message: string) => {
    console.log(`Admin Dashboard: Sending message to complaint ${complaintId}:`, message);

    const newMessage = {
      id: Date.now().toString(),
      content: message,
      sender: 'admin' as const,
      timestamp: new Date(),
      senderName: `${currentDept.name} Admin`
    };

    console.log('Admin Dashboard: Created message:', newMessage);

    // Update local state
    setComplaints(prev => prev.map(complaint =>
      complaint.id === complaintId
        ? {
            ...complaint,
            messages: [...complaint.messages, newMessage]
          }
        : complaint
    ));

    // Update chat sessions in localStorage
    const chatSessions = JSON.parse(localStorage.getItem('urbanza-chat-sessions') || '[]');
    const updatedSessions = chatSessions.map((session: any) => {
      if (session.complaintId === complaintId) {
        return {
          ...session,
          messages: [...session.messages, {
            ...newMessage,
            timestamp: newMessage.timestamp.toISOString()
          }],
          lastActivity: new Date().toISOString()
        };
      }
      return session;
    });

    localStorage.setItem('urbanza-chat-sessions', JSON.stringify(updatedSessions));
    console.log('Admin Dashboard: Message saved to localStorage');
  };

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'Under Review').length,
    inProgress: complaints.filter(c => c.status === 'In Progress').length,
    resolved: complaints.filter(c => c.status === 'Resolved').length
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                <IndianEmblem className="text-white" size={20} variant="official" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {currentDept.icon} {currentDept.name}
                </h1>
                <p className="text-sm text-gray-500">Admin Dashboard - Government of India</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Bell className="w-4 h-4" />
                <span>{stats.pending} pending</span>
              </div>
              <button
                onClick={() => {
                  console.log('Manual refresh clicked');
                  window.location.reload();
                }}
                className="flex items-center space-x-2 px-3 py-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors text-sm"
              >
                <span>🔄</span>
                <span>Refresh</span>
              </button>
              <button
                onClick={onLogout}
                className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-sm border-r">
          <nav className="p-4 space-y-2">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                activeTab === 'overview'
                  ? 'bg-orange-100 text-orange-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <AlertCircle className="w-5 h-5" />
              <span>Overview</span>
            </button>

            <button
              onClick={() => setActiveTab('complaints')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                activeTab === 'complaints'
                  ? 'bg-orange-100 text-orange-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Users className="w-5 h-5" />
              <span>Complaints ({complaints.length})</span>
            </button>
            
            <button
              onClick={() => setActiveTab('chat')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                activeTab === 'chat'
                  ? 'bg-orange-100 text-orange-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <MessageCircle className="w-5 h-5" />
              <span>Chat Support</span>
            </button>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          {activeTab === 'overview' && (
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Department Overview</h2>
              
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Total Complaints</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
                    </div>
                    <AlertCircle className="w-8 h-8 text-gray-400" />
                  </div>
                </div>
                
                <div className="bg-white p-6 rounded-xl shadow-sm border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Pending</p>
                      <p className="text-3xl font-bold text-orange-600">{stats.pending}</p>
                    </div>
                    <Clock className="w-8 h-8 text-orange-400" />
                  </div>
                </div>
                
                <div className="bg-white p-6 rounded-xl shadow-sm border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">In Progress</p>
                      <p className="text-3xl font-bold text-blue-600">{stats.inProgress}</p>
                    </div>
                    <Clock className="w-8 h-8 text-blue-400" />
                  </div>
                </div>
                
                <div className="bg-white p-6 rounded-xl shadow-sm border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Resolved</p>
                      <p className="text-3xl font-bold text-green-600">{stats.resolved}</p>
                    </div>
                    <CheckCircle className="w-8 h-8 text-green-400" />
                  </div>
                </div>
              </div>

              {/* Recent Complaints */}
              <div className="bg-white rounded-xl shadow-sm border">
                <div className="p-6 border-b">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">Recent Complaints</h3>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">Total: {complaints.length}</span>
                      {complaints.length > 0 && (
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                          {complaints.filter(c => c.status === 'Under Review').length} NEW
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="divide-y">
                  {complaints.length === 0 ? (
                    <div className="p-6 text-center">
                      <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-500 mb-2">No complaints for {currentDept.name}</p>
                      <button
                        onClick={() => {
                          console.log('=== ADMIN DEBUG ===');
                          console.log('Department:', department);
                          console.log('All complaints:', JSON.parse(localStorage.getItem('urbanza-complaints') || '[]'));
                          console.log('All chat sessions:', JSON.parse(localStorage.getItem('urbanza-chat-sessions') || '[]'));
                        }}
                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200"
                      >
                        🔍 Debug Data
                      </button>
                    </div>
                  ) : (
                    complaints.slice(0, 5).map((complaint) => (
                    <div key={complaint.id} className="p-6 hover:bg-gray-50">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h4 className="font-medium text-gray-900">{complaint.type}</h4>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(complaint.status)}`}>
                              {complaint.status}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(complaint.urgency)}`}>
                              {complaint.urgency}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{complaint.description}</p>
                          <p className="text-xs text-gray-500">
                            {complaint.location} • {new Date(complaint.dateTime).toLocaleDateString()}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            console.log('Opening chat for complaint:', complaint.id);
                            handleManualComplaintSelection(complaint.id);
                            setActiveTab('chat');
                          }}
                          className="ml-4 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all font-medium"
                        >
                          💬 Open Chat
                        </button>
                      </div>
                    </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'complaints' && (
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">All Complaints</h2>
              
              <div className="bg-white rounded-xl shadow-sm border">
                <div className="divide-y">
                  {complaints.map((complaint) => (
                    <div key={complaint.id} className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h4 className="font-medium text-gray-900">{complaint.type}</h4>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(complaint.status)}`}>
                              {complaint.status}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(complaint.urgency)}`}>
                              {complaint.urgency}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{complaint.description}</p>
                          <p className="text-xs text-gray-500">
                            ID: {complaint.id} • {complaint.location} • {new Date(complaint.dateTime).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <select
                            value={complaint.status}
                            onChange={(e) => updateComplaintStatus(complaint.id, e.target.value)}
                            className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          >
                            <option value="Under Review">Under Review</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                          <button
                            onClick={() => {
                              handleManualComplaintSelection(complaint.id);
                              setActiveTab('chat');
                            }}
                            className="px-3 py-1 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 transition-colors text-sm"
                          >
                            Chat
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'chat' && (
            <AdminChat
              complaints={complaints}
              selectedComplaint={selectedComplaint}
              onSelectComplaint={handleManualComplaintSelection}
              onSendMessage={addMessageToComplaint}
              departmentName={currentDept.name}
            />
          )}
        </div>
      </div>

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 max-w-md">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5" />
            <span className="text-sm font-medium">{showToast}</span>
          </div>
        </div>
      )}
    </div>
  );
}
