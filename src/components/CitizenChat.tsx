import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Shield, MessageCircle, Phone, MapPin, ArrowLeft, Clock, CheckCircle } from 'lucide-react';

interface Message {
  id: string;
  content: string;
  sender: 'citizen' | 'admin' | 'system';
  timestamp: Date;
  senderName: string;
}

interface ChatSession {
  id: string;
  complaintId: string;
  citizenId: string;
  citizenName: string;
  citizenPhone: string;
  department: string;
  complaintType: string;
  complaintDescription: string;
  location: string;
  status: string;
  messages: Message[];
  lastActivity: Date;
}

interface CitizenChatProps {
  citizenData: { aadhaar: string; name: string; phone: string };
  onBack: () => void;
}

export function CitizenChat({ citizenData, onBack }: CitizenChatProps) {
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [showScrollButton, setShowScrollButton] = useState(false);
  const hasInitiallySelectedRef = useRef(false);
  const userHasManuallySelectedRef = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Debug: Log citizen data on component mount
  useEffect(() => {
    console.log('CitizenChat mounted for:', citizenData);
  }, []);

  // Custom function to handle manual chat selection
  const handleManualChatSelection = (chatId: string) => {
    console.log('🖱️ USER MANUALLY SELECTED CHAT:', chatId);
    setSelectedChat(chatId);
    userHasManuallySelectedRef.current = true;
    hasInitiallySelectedRef.current = true;
  };

  useEffect(() => {
    // Load chat sessions for this citizen
    loadChatSessions();

    // Set up polling for new messages every 3 seconds for real-time updates
    const interval = setInterval(loadChatSessions, 3000);
    return () => clearInterval(interval);
  }, [citizenData.aadhaar]);

  // Get current session
  const currentSession = chatSessions.find(s => s.id === selectedChat);

  // Scroll to bottom when switching to a different chat (one-time)
  useEffect(() => {
    if (currentSession && selectedChat) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 200);
    }
  }, [selectedChat]);

  // Handle scroll detection for scroll-to-bottom button
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100;
      setShowScrollButton(!isNearBottom);
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [currentSession]);

  // Auto-scroll only when new messages arrive and user is near bottom
  useEffect(() => {
    if (currentSession?.messages && currentSession.messages.length > 0) {
      const container = messagesContainerRef.current;
      if (container) {
        const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100;

        // Only auto-scroll if user is near bottom
        if (isNearBottom) {
          setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }
      }
    }
  }, [currentSession?.messages?.length]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    setShowScrollButton(false);
  };

  const loadChatSessions = () => {
    try {
      console.log('Loading chat sessions for citizen:', citizenData.aadhaar);

      // Get all data from localStorage
      const allComplaints = JSON.parse(localStorage.getItem('urbanza-complaints') || '[]');
      const allChatSessions = JSON.parse(localStorage.getItem('urbanza-chat-sessions') || '[]');

      // Filter for this citizen
      const citizenComplaints = allComplaints.filter((complaint: any) =>
        complaint.citizenId === citizenData.aadhaar
      );
      const citizenSessions = allChatSessions.filter((session: any) =>
        session.citizenId === citizenData.aadhaar
      );

      console.log('Citizen complaints:', citizenComplaints.length);
      console.log('Found chat sessions for citizen:', citizenSessions.length);
      console.log('Citizen sessions data:', citizenSessions);

      // If no chat sessions but there are complaints, create them
      if (citizenSessions.length === 0 && citizenComplaints.length > 0) {
        console.log('Creating missing chat sessions for complaints...');

        citizenComplaints.forEach((complaint: any) => {
          const newChatSession = {
            id: `chat_${complaint.id}`,
            complaintId: complaint.id,
            citizenId: complaint.citizenId,
            citizenName: complaint.citizenName,
            citizenPhone: complaint.citizenPhone,
            department: getDepartmentFromType(complaint.type),
            complaintType: complaint.type,
            complaintDescription: complaint.description,
            location: complaint.location,
            status: complaint.status || 'Under Review',
            messages: [
              {
                id: `welcome_${complaint.id}`,
                content: `Hello ${complaint.citizenName}! I'm the ${getDepartmentName(getDepartmentFromType(complaint.type))} admin. I've received your complaint and will review it shortly. Please feel free to provide any additional information or ask questions.`,
                sender: 'admin',
                timestamp: new Date(complaint.dateTime).toISOString(),
                senderName: `${getDepartmentName(getDepartmentFromType(complaint.type))} Admin`
              }
            ],
            lastActivity: new Date(complaint.dateTime).toISOString()
          };

          allChatSessions.push(newChatSession);
          citizenSessions.push(newChatSession);
        });

        // Save updated chat sessions
        localStorage.setItem('urbanza-chat-sessions', JSON.stringify(allChatSessions));
        console.log('Created chat sessions for', citizenComplaints.length, 'complaints');
      }

      // Convert to proper format with Date objects
      const sessions: ChatSession[] = citizenSessions.map((session: any) => ({
        ...session,
        messages: session.messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        })),
        lastActivity: new Date(session.lastActivity)
      }));

      // Sort by last activity (most recent first)
      sessions.sort((a, b) => new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime());

      console.log('Final sessions to display:', sessions.length);
      setChatSessions(sessions);

      // Auto-select logic with detailed debugging
      console.log('=== SELECTION LOGIC DEBUG ===');
      console.log('Sessions count:', sessions.length);
      console.log('Current selectedChat:', selectedChat);
      console.log('hasInitiallySelected:', hasInitiallySelectedRef.current);
      console.log('userHasManuallySelected:', userHasManuallySelectedRef.current);

      if (sessions.length > 0) {
        const currentlySelectedExists = selectedChat &&
          sessions.find(s => s.id === selectedChat);

        console.log('Currently selected exists:', currentlySelectedExists);
        console.log('Available session IDs:', sessions.map(s => s.id));

        // NEVER auto-select if user has manually selected a chat and it still exists
        if (userHasManuallySelectedRef.current && currentlySelectedExists) {
          console.log('🚫 SKIPPING AUTO-SELECTION - User has manually selected and chat exists');
          return; // Exit early, don't change selection
        }

        if (!selectedChat && !hasInitiallySelectedRef.current) {
          // No chat selected and haven't done initial selection, select the first one
          console.log('🔄 SELECTING FIRST CHAT (initial selection)');
          setSelectedChat(sessions[0].id);
          hasInitiallySelectedRef.current = true;
        } else if (selectedChat && !currentlySelectedExists) {
          // Currently selected chat no longer exists, select first available
          console.log('🔄 SELECTING FIRST CHAT (selected chat no longer exists)');
          setSelectedChat(sessions[0].id);
          userHasManuallySelectedRef.current = false; // Reset manual selection flag
        } else {
          // Keep current selection - DO NOT CHANGE
          console.log('✅ KEEPING CURRENT SELECTION:', selectedChat);
        }
      } else if (selectedChat) {
        // No chat sessions available, clear selection
        console.log('🔄 CLEARING SELECTION (no sessions available)');
        setSelectedChat(null);
        hasInitiallySelectedRef.current = false;
        userHasManuallySelectedRef.current = false;
      }
      console.log('=== END SELECTION LOGIC ===');
    } catch (error) {
      console.error('Error loading chat sessions:', error);
      setChatSessions([]);
    }
  };

  const getDepartmentFromType = (type: string): string => {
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
    return typeMapping[type] || 'other';
  };

  const getDepartmentName = (dept: string): string => {
    const names: Record<string, string> = {
      water: 'Water Supply Department',
      garbage: 'Waste Management Department',
      roads: 'Public Works Department',
      streetlights: 'Street Light Department',
      drainage: 'Drainage Department',
      traffic: 'Traffic Department',
      noise: 'Pollution Control Board',
      construction: 'Building Department',
      other: 'General Administration'
    };
    return names[dept] || 'General Administration';
  };

  const sendMessage = () => {
    if (!message.trim() || !selectedChat) return;

    try {
      const newMessage: Message = {
        id: `citizen_${Date.now()}`,
        content: message.trim(),
        sender: 'citizen',
        timestamp: new Date(),
        senderName: citizenData.name
      };

      // Update local chat sessions state
      const updatedSessions = chatSessions.map(session =>
        session.id === selectedChat
          ? {
              ...session,
              messages: [...session.messages, newMessage],
              lastActivity: new Date()
            }
          : session
      );

      setChatSessions(updatedSessions);

      // Save to localStorage directly
      const allChatSessions = JSON.parse(localStorage.getItem('urbanza-chat-sessions') || '[]');
      const globalUpdatedSessions = allChatSessions.map((session: any) => {
        if (session.id === selectedChat) {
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

      localStorage.setItem('urbanza-chat-sessions', JSON.stringify(globalUpdatedSessions));
      setMessage('');

    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex">
      {/* Chat List Sidebar */}
      <div className="w-80 bg-white shadow-lg flex flex-col">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <button
                onClick={onBack}
                className="flex items-center space-x-2 px-3 py-1.5 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg text-sm transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                onClick={() => {
                  console.log('=== DEBUG: Reloading chat data ===');
                  const complaints = JSON.parse(localStorage.getItem('urbanza-complaints') || '[]');
                  const chatSessions = JSON.parse(localStorage.getItem('urbanza-chat-sessions') || '[]');
                  console.log('All Complaints:', complaints);
                  console.log('All Chat Sessions:', chatSessions);
                  console.log('Current Citizen:', citizenData.aadhaar);
                  console.log('Citizen Complaints:', complaints.filter((c: any) => c.citizenId === citizenData.aadhaar));
                  console.log('Citizen Chat Sessions:', chatSessions.filter((s: any) => s.citizenId === citizenData.aadhaar));
                  loadChatSessions();
                }}
                className="px-2 py-1 bg-white bg-opacity-20 hover:bg-opacity-30 rounded text-xs transition-colors"
                title="Debug: Reload data"
              >
                🔄
              </button>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold">{citizenData.name}</h2>
              <p className="text-blue-100 text-sm">My Complaints & Chats</p>
            </div>
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto">
          {chatSessions.length === 0 ? (
            <div className="p-6 text-center">
              <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-700 mb-2">No Complaints Yet</h3>
              <p className="text-gray-500 text-sm mb-4">
                File a complaint to start chatting with department officials
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-blue-700 mb-2">
                  No complaints found for your account.
                </p>
                <p className="text-xs text-blue-600 mb-2">
                  ID: {citizenData.aadhaar}
                </p>
                <button
                  onClick={() => {
                    loadChatSessions();
                  }}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                >
                  🔄 Refresh
                </button>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    // Create a test complaint for debugging
                    const testComplaint = {
                      id: `GOI-CB-TEST-${Date.now()}`,
                      type: 'Water Supply Issues',
                      location: 'Test Location',
                      description: 'Test complaint for debugging chat functionality',
                      urgency: 'medium',
                      attachments: 0,
                      dateTime: new Date().toISOString(),
                      status: 'Under Review',
                      userLocation: null,
                      citizenId: citizenData.aadhaar,
                      citizenName: citizenData.name,
                      citizenPhone: citizenData.phone
                    };

                    // Save test complaint
                    const complaints = JSON.parse(localStorage.getItem('urbanza-complaints') || '[]');
                    complaints.push(testComplaint);
                    localStorage.setItem('urbanza-complaints', JSON.stringify(complaints));

                    console.log('Created test complaint:', testComplaint.id);
                    loadChatSessions();
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                >
                  🧪 Create Test Complaint
                </button>
                <button
                  onClick={onBack}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  ← Back to Main Chat
                </button>
              </div>
            </div>
          ) : (
            <div className="p-2 space-y-2">
              {chatSessions.map((session) => (
                <button
                  key={session.id}
                  onClick={() => handleManualChatSelection(session.id)}
                  className={`w-full p-3 rounded-xl text-left transition-all ${
                    selectedChat === session.id
                      ? 'bg-blue-100 border-2 border-blue-300 shadow-sm'
                      : 'hover:bg-gray-50 border-2 border-transparent'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                      session.status === 'Resolved' ? 'bg-green-100' :
                      session.status === 'In Progress' ? 'bg-blue-100' :
                      'bg-orange-100'
                    }`}>
                      {session.status === 'Resolved' ? (
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      ) : session.status === 'In Progress' ? (
                        <Clock className="w-6 h-6 text-blue-600" />
                      ) : (
                        <Shield className="w-6 h-6 text-orange-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-semibold text-gray-900 text-sm truncate">
                          {getDepartmentName(session.department)}
                        </p>
                        <span className="text-xs text-gray-500">
                          {formatTime(session.lastActivity)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 truncate mb-1">{session.complaintType}</p>
                      <p className="text-xs text-gray-500 truncate">
                        {session.messages.length > 0
                          ? (session.messages[session.messages.length - 1].sender === 'citizen' ? 'You: ' : 'Admin: ') +
                            session.messages[session.messages.length - 1].content.substring(0, 40) + '...'
                          : 'No messages yet'
                        }
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          session.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                          session.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                          'bg-orange-100 text-orange-700'
                        }`}>
                          {session.status}
                        </span>
                        <span className="text-xs text-gray-400">
                          {session.messages.length} messages
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col bg-white">
        {currentSession ? (
          <>
            {/* Chat Header */}
            <div className="p-4 bg-white border-b border-gray-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    currentSession.status === 'Resolved' ? 'bg-green-100' :
                    currentSession.status === 'In Progress' ? 'bg-blue-100' :
                    'bg-orange-100'
                  }`}>
                    {currentSession.status === 'Resolved' ? (
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    ) : currentSession.status === 'In Progress' ? (
                      <Clock className="w-6 h-6 text-blue-600" />
                    ) : (
                      <Shield className="w-6 h-6 text-orange-600" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">
                      {getDepartmentName(currentSession.department)}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {currentSession.complaintType}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1.5 rounded-full text-sm font-semibold ${
                    currentSession.status === 'Resolved' ? 'bg-green-100 text-green-800' :
                    currentSession.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                    'bg-orange-100 text-orange-800'
                  }`}>
                    {currentSession.status}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">ID: {currentSession.complaintId}</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto p-4 bg-gradient-to-b from-gray-50 to-white relative"
            >
              {/* Complaint Details Card */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 mb-6 shadow-sm">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <MessageCircle className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-blue-900 mb-2">Original Complaint</h4>
                    <p className="text-sm text-blue-800 mb-3">{currentSession.complaintDescription}</p>
                    <div className="flex items-center justify-between text-xs text-blue-600">
                      <span className="flex items-center bg-blue-100 px-2 py-1 rounded-full">
                        <MapPin className="w-3 h-3 mr-1" />
                        {currentSession.location}
                      </span>
                      <span className="bg-blue-100 px-2 py-1 rounded-full">
                        Filed: {formatTime(new Date(currentSession.lastActivity))}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="space-y-4">
                {currentSession.messages.map((msg, index) => (
                  <div key={msg.id}>
                    {msg.sender === 'system' ? (
                      // System message - hidden from citizen view or shown as info
                      <div className="mb-4">
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-center">
                          <p className="text-xs text-gray-500">
                            Your complaint has been forwarded to the department admin
                          </p>
                        </div>
                      </div>
                    ) : (
                      // Regular chat message
                      <div className={`flex ${msg.sender === 'citizen' ? 'justify-end' : 'justify-start'} mb-4`}>
                        <div className={`flex items-end space-x-2 max-w-xs lg:max-w-md ${
                          msg.sender === 'citizen' ? 'flex-row-reverse space-x-reverse' : ''
                        }`}>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                            msg.sender === 'citizen'
                              ? 'bg-blue-500'
                              : 'bg-orange-500'
                          }`}>
                            {msg.sender === 'citizen' ? (
                              <User className="w-4 h-4 text-white" />
                            ) : (
                              <Shield className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <div className={`rounded-2xl px-4 py-3 shadow-sm ${
                            msg.sender === 'citizen'
                              ? 'bg-blue-500 text-white rounded-br-md'
                              : 'bg-white border border-gray-200 text-gray-900 rounded-bl-md'
                          }`}>
                            <p className="text-sm leading-relaxed whitespace-pre-line">{msg.content}</p>
                            <p className={`text-xs mt-2 ${
                              msg.sender === 'citizen' ? 'text-blue-100' : 'text-gray-500'
                            }`}>
                              {formatTime(msg.timestamp)}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div ref={messagesEndRef} />

              {/* Scroll to Bottom Button */}
              {showScrollButton && (
                <button
                  onClick={scrollToBottom}
                  className="absolute bottom-4 right-4 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg transition-all duration-200 z-10"
                  title="Scroll to bottom"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </button>
              )}
            </div>

            {/* Message Input */}
            <div className="p-4 bg-white border-t border-gray-200">
              <div className="flex items-end space-x-3">
                <div className="flex-1">
                  <div className="relative">
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type your message to the department admin..."
                      className="w-full px-4 py-3 pr-12 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition-all"
                      rows={1}
                      style={{ minHeight: '44px', maxHeight: '120px' }}
                      onInput={(e) => {
                        const target = e.target as HTMLTextAreaElement;
                        target.style.height = 'auto';
                        target.style.height = Math.min(target.scrollHeight, 120) + 'px';
                      }}
                    />
                  </div>
                </div>
                <button
                  onClick={sendMessage}
                  disabled={!message.trim()}
                  className={`p-3 rounded-full transition-all ${
                    message.trim()
                      ? 'bg-blue-500 hover:bg-blue-600 text-white shadow-lg hover:shadow-xl'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
              <div className="flex items-center justify-between mt-3">
                <p className="text-xs text-gray-500 flex items-center">
                  <User className="w-3 h-3 mr-1" />
                  {citizenData.name}
                </p>
                <p className="text-xs text-gray-400">
                  Press Enter to send
                </p>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-50 to-white">
            <div className="text-center max-w-md">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <MessageCircle className="w-12 h-12 text-blue-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Select a Conversation</h3>
              <p className="text-gray-600 mb-4">
                Choose a complaint from the sidebar to start chatting with the department admin
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-700">
                  💡 <strong>Tip:</strong> Your chat history is automatically saved and will be available even after you log out and return.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
