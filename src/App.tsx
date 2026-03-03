import React, { useState, useEffect } from 'react';
import { Menu, MapPin, BookOpen, AlertTriangle, Search, MessageCircle, LogOut, X } from 'lucide-react';
import { Message, CivicTopic, ReportData, Location } from './types';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { ChatInput } from './components/ChatInput';
import { ResourceHub } from './components/ResourceHub';
import { ReportBuilder } from './components/ReportBuilder';
import { LocationPicker } from './components/LocationPicker';
import { ComplaintTracker } from './components/ComplaintTracker';
import { LoginPage } from './components/LoginPage';
import { AdminDashboard } from './components/AdminDashboard';
import { CitizenChat } from './components/CitizenChat';
import { IndianEmblem } from './components/IndianEmblem';
// Import only the response function, not suggestions
import { getGeminiResponse } from './services/gemini';

function App() {
  console.log('App component loading...');

  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  // Remove suggestions-related state
  // const [suggestions, setSuggestions] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [resourceHubOpen, setResourceHubOpen] = useState(false);
  const [reportBuilderOpen, setReportBuilderOpen] = useState(false);
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [complaintTrackerOpen, setComplaintTrackerOpen] = useState(false);
  const [location, setLocation] = useState({ state: '', city: '' });

  // Authentication state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userType, setUserType] = useState<'user' | 'admin' | null>(null);
  const [adminDepartment, setAdminDepartment] = useState<string>('');
  const [citizenData, setCitizenData] = useState<{ aadhaar: string; name: string; phone: string } | null>(null);
  const [showCitizenChat, setShowCitizenChat] = useState(false);
  const [showLandingPage, setShowLandingPage] = useState(true);

  // Load messages and location from localStorage on mount
  useEffect(() => {
    const savedMessages = localStorage.getItem('urbanza-messages');
    if (savedMessages) {
      const parsed = JSON.parse(savedMessages);
      setMessages(parsed.map((msg) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      })));
    } else {
      // Add welcome message
      const welcomeMessage = {
        id: '1',
        content: 'Welcome to URBANZA - Coimbatore Smart City Portal! 🏙️ I\'m your AI assistant for civic services in Coimbatore. I can help you file complaints, track issues, understand civic processes, and connect with the right departments. How can I assist you today?',
        sender: 'bot',
        timestamp: new Date(),
        type: 'text'
      };
      setMessages([welcomeMessage]);
    }

    // Load saved location
    const savedLocation = localStorage.getItem('urbanza-location');
    if (savedLocation) {
      setLocation(JSON.parse(savedLocation));
    }

    // Check for saved login state but don't auto-login
    const savedCitizen = localStorage.getItem('urbanza-citizen');
    if (savedCitizen) {
      const citizenInfo = JSON.parse(savedCitizen);
      setCitizenData(citizenInfo);
      // Don't auto-login, let user choose
      setShowLandingPage(true);
    }

    setIsLoading(false);
  }, []);

  // Save messages to localStorage whenever messages change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('urbanza-messages', JSON.stringify(messages));
    }
  }, [messages]);

  const handleSpecificComplaintQuery = async (content: string): Promise<string | null> => {
    if (!citizenData) return null;

    const trimmedContent = content.trim().toLowerCase();

    // Check if user is asking for complaint status by number or ID
    const numberMatch = trimmedContent.match(/^(\d+)$/);
    const idMatch = trimmedContent.match(/^(goi-cb-\d+)$/i);

    if (!numberMatch && !idMatch) return null;

    // Get user's unresolved complaints
    const allComplaints = JSON.parse(localStorage.getItem('urbanza-complaints') || '[]');
    const userComplaints = allComplaints.filter((complaint: any) =>
      complaint.citizenId === citizenData.aadhaar &&
      complaint.status !== 'Resolved'
    );

    let targetComplaint = null;

    if (numberMatch) {
      const complaintNumber = parseInt(numberMatch[1]) - 1; // Convert to 0-based index
      if (complaintNumber >= 0 && complaintNumber < userComplaints.length) {
        targetComplaint = userComplaints[complaintNumber];
      } else {
        return `❌ **Invalid Complaint Number**\n\nPlease enter a number between 1 and ${userComplaints.length}. You have ${userComplaints.length} active complaints.`;
      }
    }

    if (idMatch) {
      const complaintId = idMatch[1].toUpperCase();
      targetComplaint = userComplaints.find((complaint: any) => complaint.id === complaintId);
      if (!targetComplaint) {
        return `❌ **Complaint Not Found**\n\nComplaint ID "${complaintId}" was not found in your active complaints. Please check the ID and try again.`;
      }
    }

    if (targetComplaint) {
      const timeSinceSubmission = Math.floor((Date.now() - new Date(targetComplaint.dateTime).getTime()) / (1000 * 60 * 60 * 24));
      return `📋 **Detailed Complaint Status**\n\n**Complaint ID:** ${targetComplaint.id}\n**Type:** ${targetComplaint.type}\n**Location:** ${targetComplaint.location}\n**Current Status:** ${targetComplaint.status}\n**Priority:** ${targetComplaint.urgency.toUpperCase()}\n**Filed Date:** ${new Date(targetComplaint.dateTime).toLocaleDateString()}\n**Days Since Submission:** ${timeSinceSubmission} days\n\n**Description:**\n${targetComplaint.description}\n\n**Department:** ${getDepartmentName(targetComplaint.type)}\n\n${getStatusDescription(targetComplaint.status)}\n\n💬 **Need Updates?** Click the "Chat" button above to speak directly with the department admin handling your complaint.\n\n📱 **Track All Complaints:** Click the "Track" button above to see all your complaints in one place.`;
    }

    return null;
  };

  const handleSendMessage = async (content) => {
    const userMessage = {
      id: Date.now().toString(),
      content,
      sender: 'user',
      timestamp: new Date(),
      type: 'text'
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    try {
      // Check if user is asking for specific complaint status
      const complaintStatusResponse = await handleSpecificComplaintQuery(content);
      if (complaintStatusResponse) {
        const botResponse = {
          id: (Date.now() + 1).toString(),
          content: complaintStatusResponse,
          sender: 'bot',
          timestamp: new Date(),
          type: 'text'
        };
        setMessages(prev => [...prev, botResponse]);
        setIsTyping(false);
        return;
      }

      // Only get AI response, no suggestions
      const aiResponse = await getGeminiResponse(content);
      const botResponse = {
        id: (Date.now() + 1).toString(),
        content: aiResponse,
        sender: 'bot',
        timestamp: new Date(),
        type: 'text'
      };

      setMessages(prev => [...prev, botResponse]);

      // NO SUGGESTIONS - completely removed

    } catch (error) {
      console.error('Error generating response:', error);
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        content: error.message.includes('Rate limited')
          ? 'I\'m currently receiving too many requests. Please wait a few minutes and try again.'
          : 'I apologize, but I\'m experiencing technical difficulties. Please try again.',
        sender: 'bot',
        timestamp: new Date(),
        type: 'text'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleComplaintStatusCheck = () => {
    if (!citizenData) {
      const errorMessage = {
        id: Date.now().toString(),
        content: '❌ **Please login first to check complaint status.**\n\nYou need to be logged in to view your complaint status. Please login with your Aadhaar details to continue.',
        sender: 'bot',
        timestamp: new Date(),
        type: 'text'
      };
      setMessages(prev => [...prev, errorMessage]);
      return;
    }

    // Get user's unresolved complaints
    const allComplaints = JSON.parse(localStorage.getItem('urbanza-complaints') || '[]');
    const userComplaints = allComplaints.filter((complaint: any) =>
      complaint.citizenId === citizenData.aadhaar &&
      complaint.status !== 'Resolved'
    );

    console.log('Checking complaint status for user:', citizenData.aadhaar);
    console.log('Found unresolved complaints:', userComplaints.length);

    if (userComplaints.length === 0) {
      const noComplaintsMessage = {
        id: Date.now().toString(),
        content: '✅ **No Active Complaints Found**\n\nYou currently have no unresolved complaints. All your previous complaints have been resolved or you haven\'t filed any complaints yet.\n\n📋 **Want to file a new complaint?**\nClick the "Report Issue" button above to submit a new civic complaint.',
        sender: 'bot',
        timestamp: new Date(),
        type: 'text'
      };
      setMessages(prev => [...prev, noComplaintsMessage]);
      return;
    }

    if (userComplaints.length === 1) {
      // Single complaint - show status directly
      const complaint = userComplaints[0];
      const statusMessage = {
        id: Date.now().toString(),
        content: `📋 **Complaint Status Update**\n\n**Complaint ID:** ${complaint.id}\n**Type:** ${complaint.type}\n**Location:** ${complaint.location}\n**Current Status:** ${complaint.status}\n**Filed Date:** ${new Date(complaint.dateTime).toLocaleDateString()}\n\n**Description:** ${complaint.description}\n\n${getStatusDescription(complaint.status)}\n\n💬 **Need to contact the department?** Click the "Chat" button above to speak directly with the assigned department admin.`,
        sender: 'bot',
        timestamp: new Date(),
        type: 'text'
      };
      setMessages(prev => [...prev, statusMessage]);
      return;
    }

    // Multiple complaints - ask user to choose
    const multipleComplaintsMessage = {
      id: Date.now().toString(),
      content: `📋 **Multiple Active Complaints Found**\n\nYou have ${userComplaints.length} unresolved complaints. Please specify which complaint you'd like to check:\n\n${userComplaints.map((complaint: any, index: number) =>
        `**${index + 1}.** ${complaint.type}\n   • ID: ${complaint.id}\n   • Status: ${complaint.status}\n   • Filed: ${new Date(complaint.dateTime).toLocaleDateString()}\n`
      ).join('\n')}\n**How to check specific complaint:**\n• Type the complaint number (1, 2, 3, etc.)\n• Or type the complaint ID\n• Or click "Track" button above for detailed view`,
      sender: 'bot',
      timestamp: new Date(),
      type: 'text'
    };
    setMessages(prev => [...prev, multipleComplaintsMessage]);
  };

  const getStatusDescription = (status: string): string => {
    const statusDescriptions = {
      'Under Review': '🔍 **Under Review:** Your complaint has been received and is being reviewed by the relevant department. They will assess the issue and determine the appropriate action.',
      'In Progress': '🔄 **In Progress:** The department has started working on your complaint. Field teams may be assigned and work is actively being carried out.',
      'Resolved': '✅ **Resolved:** Your complaint has been successfully addressed and resolved by the department.'
    };
    return statusDescriptions[status] || '📋 Your complaint is being processed by the relevant department.';
  };

  const handleTopicSelect = (topic) => {
    setSidebarOpen(false);

    // Special handling for complaint status checking
    if (topic.id === 'complaint-status') {
      handleComplaintStatusCheck();
      return;
    }

    // Special handling for filing new complaint
    if (topic.id === 'new-complaint') {
      setReportBuilderOpen(true);
      return;
    }

    // Special handling for contact department
    if (topic.id === 'contact-department') {
      setShowCitizenChat(true);
      return;
    }

    // Default behavior for other topics
    const topicMessage = `Tell me about ${topic.title.toLowerCase()}`;
    handleSendMessage(topicMessage);
  };

  const handleNewChat = () => {
    setMessages([]);
    // Remove suggestions clearing
    // setSuggestions([]);
    setIsTyping(false);
    localStorage.removeItem('urbanza-messages');
    setSidebarOpen(false);
    
    // Add welcome message
    setTimeout(() => {
      const welcomeMessage = {
        id: Date.now().toString(),
        content: 'Welcome back to URBANZA - Coimbatore Smart City Portal! 🏙️ I\'m here to help you with civic services, complaint filing, and connecting with Coimbatore Corporation departments. What can I help you with today?',
        sender: 'bot',
        timestamp: new Date(),
        type: 'text'
      };
      setMessages([welcomeMessage]);
    }, 100);
  };

  const handleLocationSelect = (newLocation) => {
    setLocation(newLocation);
    localStorage.setItem('urbanza-location', JSON.stringify(newLocation));
    setLocationPickerOpen(false);
  };

  // Authentication handlers
  const handleUserLogin = (userData: { aadhaar: string; name: string; phone: string }) => {
    setIsLoggedIn(true);
    setUserType('user');
    setCitizenData(userData);
    setShowLandingPage(false);
    // Store citizen data in localStorage for persistence
    localStorage.setItem('urbanza-citizen', JSON.stringify(userData));
  };

  const handleAdminLogin = (department: string) => {
    setIsLoggedIn(true);
    setUserType('admin');
    setAdminDepartment(department);
    setShowLandingPage(false);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserType(null);
    setAdminDepartment('');
    setCitizenData(null);
    setShowCitizenChat(false);
    setShowLandingPage(true);
    localStorage.removeItem('urbanza-citizen');
  };

  const handleReportSubmit = (report) => {
    try {
      console.log('=== REPORT SUBMISSION STARTED ===');
      console.log('Report data:', report);
      console.log('Citizen data:', citizenData);

      // Validate required fields
      if (!report.type || !report.location || !report.description) {
        console.error('Missing required fields:', {
          type: report.type,
          location: report.location,
          description: report.description
        });
        alert('Please fill in all required fields (Type, Location, Description)');
        return;
      }

      if (!citizenData) {
        console.error('No citizen data available');
        alert('Please login first to submit a complaint');
        return;
      }

      const complaintId = `GOI-CB-${Date.now()}`;
      const currentDate = new Date();
      const formattedDate = currentDate.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
      const formattedTime = currentDate.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });

    // Save complaint to localStorage for tracking
    const complaintData = {
      id: complaintId,
      type: report.type,
      location: report.location,
      description: report.description,
      urgency: report.urgency,
      attachments: report.attachments?.length || 0,
      dateTime: currentDate.toISOString(),
      status: 'Under Review',
      userLocation: location,
      citizenId: citizenData?.aadhaar || 'anonymous',
      citizenName: citizenData?.name || 'Anonymous User',
      citizenPhone: citizenData?.phone || 'Not provided'
    };

    // Save complaint to localStorage
    const existingComplaints = JSON.parse(localStorage.getItem('urbanza-complaints') || '[]');
    existingComplaints.push(complaintData);
    localStorage.setItem('urbanza-complaints', JSON.stringify(existingComplaints));

    // Create initial chat session for this complaint
    const chatSessions = JSON.parse(localStorage.getItem('urbanza-chat-sessions') || '[]');
    const newChatSession = {
      id: `chat_${complaintId}`,
      complaintId: complaintId,
      citizenId: citizenData?.aadhaar || 'anonymous',
      citizenName: citizenData?.name || 'Anonymous User',
      citizenPhone: citizenData?.phone || 'Not provided',
      department: getDepartmentFromType(report.type),
      complaintType: report.type,
      complaintDescription: report.description,
      location: report.location,
      status: 'Under Review',
      messages: [
        {
          id: `complaint_${complaintId}`,
          content: `📋 **New Complaint Received**\n\n**Complaint ID:** ${complaintId}\n**Citizen:** ${citizenData?.name || 'Anonymous'} (${citizenData?.phone || 'No phone'})\n**Type:** ${report.type}\n**Location:** ${report.location}\n**Priority:** ${report.urgency.toUpperCase()}\n**Date:** ${formattedDate} at ${formattedTime}\n\n**Description:**\n${report.description}\n\n---\n\nThis complaint has been automatically forwarded to your department for review and action.`,
          sender: 'system',
          timestamp: currentDate.toISOString(),
          senderName: 'System'
        },
        {
          id: `welcome_${complaintId}`,
          content: `Hello ${citizenData?.name || 'Citizen'}! I'm the ${getDepartmentName(report.type)} admin. I've received your complaint and will review it shortly. Please feel free to provide any additional information or ask questions.`,
          sender: 'admin',
          timestamp: currentDate.toISOString(),
          senderName: `${getDepartmentName(report.type)} Admin`
        }
      ],
      lastActivity: currentDate.toISOString()
    };

    chatSessions.push(newChatSession);
    localStorage.setItem('urbanza-chat-sessions', JSON.stringify(chatSessions));

    const attachmentText = report.attachments && report.attachments.length > 0
      ? ` with ${report.attachments.length} attachment(s)`
      : '';

    const reportMessage = `🏛️ **COMPLAINT FILED SUCCESSFULLY**

✅ **Your complaint has been registered with the Government of India.**

📋 **COMPLAINT DETAILS:**
• **Complaint ID:** ${complaintId}
• **Issue Type:** ${report.type}
• **Location:** ${report.location}
• **Priority:** ${report.urgency.toUpperCase()}
• **Filed on:** ${formattedDate} at ${formattedTime}
• **Status:** Forwarded to Department${attachmentText}

🏢 **DEPARTMENT ASSIGNED:**
Your complaint has been automatically forwarded to the relevant government department based on the issue type.

💬 **DIRECT COMMUNICATION:**
• Click the "Chat" button above to communicate directly with the department admin
• The department admin can see your complaint details and will respond shortly
• No need to explain your issue again - they have all the information

📱 **NEXT STEPS:**
1. Use the "Chat" button to talk directly with the department admin
2. Track your complaint status in real-time
3. Receive updates and ask questions directly

⚠️ **IMPORTANT:**
• Save your Complaint ID: **${complaintId}**
• For emergencies, call: 100/108/112
• Department admin will contact you via chat soon

🇮🇳 **सत्यमेव जयते**

---
*Government of India - Civic Portal*`;

      console.log('✅ Complaint saved successfully:', complaintId);
      console.log('✅ Chat session created successfully');

      // Create bot response for the main chat
      const botResponse = {
        id: Date.now().toString(),
        content: `✅ **Complaint Filed Successfully!**\n\n**Complaint ID:** ${complaintId}\n**Type:** ${report.type}\n**Location:** ${report.location}\n**Status:** Forwarded to ${getDepartmentName(report.type)}\n**Date:** ${formattedDate} at ${formattedTime}\n\n📋 Your complaint has been registered and forwarded to the relevant department. The department admin will review your complaint and may contact you if additional information is needed.\n\n💬 You can also use the "Chat" button above to communicate directly with the department admin.`,
        sender: 'bot',
        timestamp: new Date(),
        type: 'text'
      };

      // Add bot response to main chat
      setMessages(prev => [...prev, botResponse]);
      setReportBuilderOpen(false);

      console.log('=== REPORT SUBMISSION COMPLETED ===');

    } catch (error) {
      console.error('❌ Error submitting complaint:', error);
      console.error('Error details:', error.message);
      alert(`❌ Error submitting complaint: ${error.message}\n\nPlease try again or contact support.`);
    }
  };

  const getDepartmentFromType = (complaintType: string): string => {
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
    return typeMapping[complaintType] || 'other';
  };

  const getDepartmentName = (complaintType: string): string => {
    const typeMapping: Record<string, string> = {
      'Water Supply Issues': 'Water Supply Department',
      'Garbage Collection': 'Waste Management Department',
      'Road Repair Needed': 'Public Works Department',
      'Street Light Problem': 'Street Light Department',
      'Drainage Issues': 'Drainage Department',
      'Traffic Signal Problem': 'Traffic Department',
      'Noise Pollution': 'Pollution Control Board',
      'Illegal Construction': 'Building Department',
      'Public Toilet Maintenance': 'General Administration',
      'Air Pollution': 'Pollution Control Board',
      'Other': 'General Administration'
    };
    return typeMapping[complaintType] || 'General Administration';
  };

  // Show login page if not logged in or showing landing page
  if (!isLoggedIn || showLandingPage) {
    console.log('Showing login page');
    return (
      <LoginPage
        onUserLogin={handleUserLogin}
        onAdminLogin={handleAdminLogin}
        savedCitizenData={citizenData}
      />
    );
  }

  console.log('User authenticated, showing main app');

  // Show loading screen
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Loading Urbanza</h2>
          <p className="text-gray-500">Your AI Civic Assistant</p>
        </div>
      </div>
    );
  }

  // Show admin dashboard if admin is logged in
  if (userType === 'admin') {
    return (
      <AdminDashboard
        department={adminDepartment}
        onLogout={handleLogout}
      />
    );
  }

  // Show citizen chat if requested
  if (userType === 'user' && showCitizenChat && citizenData) {
    console.log('Showing citizen chat for:', citizenData);
    return (
      <CitizenChat
        citizenData={citizenData}
        onBack={() => setShowCitizenChat(false)}
      />
    );
  }

  // Show user interface if user is logged in
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar
        onTopicSelect={handleTopicSelect}
        onNewChat={handleNewChat}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Menu className="w-5 h-5 text-gray-600" />
              </button>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center lg:hidden">
                  <IndianEmblem className="text-white" size={14} variant="official" />
                </div>
                <div>
                  <h1 className="font-semibold text-gray-900">Government of India</h1>
                  <p className="text-xs text-gray-500">Civic Assistant Portal</p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setLocationPickerOpen(true)}
                className="flex items-center space-x-2 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <MapPin className="w-4 h-4" />
                <span>{location.city ? `${location.city}, ${location.state}` : 'Set Location'}</span>
              </button>
              
              <button
                onClick={() => setResourceHubOpen(true)}
                className="flex items-center space-x-2 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden sm:inline">Resources</span>
              </button>

              <button
                onClick={() => setComplaintTrackerOpen(true)}
                className="flex items-center space-x-2 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Search className="w-4 h-4" />
                <span className="hidden sm:inline">Track</span>
              </button>

              <button
                onClick={() => setShowCitizenChat(true)}
                className="flex items-center space-x-2 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Chat</span>
              </button>

              <button
                onClick={() => {
                  console.log('Report Issue button clicked');
                  setReportBuilderOpen(true);
                }}
                className="flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-sm rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all"
              >
                <AlertTriangle className="w-4 h-4" />
                <span className="hidden sm:inline">Report Issue</span>
              </button>

              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Chat Window */}
        <ChatWindow messages={messages} isTyping={isTyping} />

        {/* Remove SuggestedQuestions component entirely */}

        {/* Chat Input */}
        <ChatInput onSendMessage={handleSendMessage} disabled={isTyping} />
      </div>

      {/* Modals */}
      <ResourceHub
        isOpen={resourceHubOpen}
        onClose={() => setResourceHubOpen(false)}
      />
      
      <ReportBuilder
        isOpen={reportBuilderOpen}
        onClose={() => setReportBuilderOpen(false)}
        onSubmit={handleReportSubmit}
      />

      <LocationPicker
        isOpen={locationPickerOpen}
        onClose={() => setLocationPickerOpen(false)}
        onLocationSelect={handleLocationSelect}
        currentLocation={location}
      />

      <ComplaintTracker
        isOpen={complaintTrackerOpen}
        onClose={() => setComplaintTrackerOpen(false)}
      />
    </div>
  );
}

export default App;