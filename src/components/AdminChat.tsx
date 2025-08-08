import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Shield, MessageCircle } from 'lucide-react';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'admin';
  timestamp: Date;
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
  messages: Message[];
}

interface AdminChatProps {
  complaints: Complaint[];
  selectedComplaint: string | null;
  onSelectComplaint: (complaintId: string) => void;
  onSendMessage: (complaintId: string, message: string) => void;
  departmentName: string;
}

export function AdminChat({ 
  complaints, 
  selectedComplaint, 
  onSelectComplaint, 
  onSendMessage, 
  departmentName 
}: AdminChatProps) {
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentComplaint = complaints.find(c => c.id === selectedComplaint);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentComplaint?.messages]);

  // Load chat sessions from localStorage
  useEffect(() => {
    const loadChatSessions = () => {
      const sessions = JSON.parse(localStorage.getItem('urbanza-chat-sessions') || '[]');
      // Update complaints with chat data
      // This would sync with the parent component in a real app
    };

    loadChatSessions();
    const interval = setInterval(loadChatSessions, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSendMessage = () => {
    if (message.trim() && selectedComplaint) {
      // The parent component (AdminDashboard) handles saving to localStorage
      onSendMessage(selectedComplaint, message.trim());
      setMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="flex h-full">
      {/* Chat List */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">Active Chats</h3>
          <p className="text-sm text-gray-500">{complaints.length} conversations</p>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {complaints.length === 0 ? (
            <div className="p-6 text-center">
              <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No complaints yet</p>
              <p className="text-sm text-gray-400 mt-1">
                Complaints will appear here when citizens file them
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {complaints.map((complaint) => (
                <button
                  key={complaint.id}
                  onClick={() => onSelectComplaint(complaint.id)}
                  className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                    selectedComplaint === complaint.id ? 'bg-orange-50 border-r-2 border-orange-500' : ''
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium text-gray-900 truncate">{complaint.userName}</p>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          complaint.urgency === 'high' ? 'bg-red-100 text-red-700' :
                          complaint.urgency === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {complaint.urgency}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 truncate">{complaint.type}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {complaint.messages.length > 0 
                          ? complaint.messages[complaint.messages.length - 1].content.substring(0, 50) + '...'
                          : 'No messages yet'
                        }
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatTime(new Date(complaint.dateTime))}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col">
        {currentComplaint ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200 bg-white">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{currentComplaint.userName}</h3>
                  <p className="text-sm text-gray-500">
                    {currentComplaint.type} • {currentComplaint.location}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    currentComplaint.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                    currentComplaint.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                    'bg-orange-100 text-orange-700'
                  }`}>
                    {currentComplaint.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
              {/* Complaint Details */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <h4 className="font-medium text-blue-900 mb-2">Original Complaint</h4>
                <p className="text-sm text-blue-800 mb-2">{currentComplaint.description}</p>
                <div className="flex items-center justify-between text-xs text-blue-600">
                  <span>ID: {currentComplaint.id}</span>
                  <span>{new Date(currentComplaint.dateTime).toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="space-y-4">
                {currentComplaint.messages.map((msg) => (
                  <div key={msg.id}>
                    {msg.sender === 'system' ? (
                      // System message (complaint details)
                      <div className="mb-6">
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
                          <div className="flex items-center space-x-2 mb-2">
                            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                              <span className="text-white text-xs">📋</span>
                            </div>
                            <span className="text-sm font-medium text-blue-900">New Complaint Details</span>
                          </div>
                          <div className="text-sm text-blue-800 whitespace-pre-line">
                            {msg.content}
                          </div>
                          <div className="text-xs text-blue-600 mt-2">
                            {formatTime(msg.timestamp)}
                          </div>
                        </div>
                      </div>
                    ) : (
                      // Regular chat message
                      <div className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'} mb-4`}>
                        <div className={`flex items-start space-x-2 max-w-xs lg:max-w-md ${
                          msg.sender === 'admin' ? 'flex-row-reverse space-x-reverse' : ''
                        }`}>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                            msg.sender === 'admin'
                              ? 'bg-orange-100'
                              : 'bg-blue-100'
                          }`}>
                            {msg.sender === 'admin' ? (
                              <Shield className="w-4 h-4 text-orange-600" />
                            ) : (
                              <User className="w-4 h-4 text-blue-600" />
                            )}
                          </div>
                          <div className={`rounded-lg px-4 py-2 ${
                            msg.sender === 'admin'
                              ? 'bg-orange-500 text-white'
                              : 'bg-white border border-gray-200 text-gray-900'
                          }`}>
                            <p className="text-sm whitespace-pre-line">{msg.content}</p>
                            <p className={`text-xs mt-1 ${
                              msg.sender === 'admin' ? 'text-orange-100' : 'text-gray-500'
                            }`}>
                              {msg.senderName} • {formatTime(msg.timestamp)}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-gray-200 bg-white">
              <div className="flex items-center space-x-3">
                <div className="flex-1">
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={`Reply to ${currentComplaint.userName}...`}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 resize-none"
                    rows={2}
                  />
                </div>
                <button
                  onClick={handleSendMessage}
                  disabled={!message.trim()}
                  className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Responding as: {departmentName} Admin
              </p>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Conversation</h3>
              <p className="text-gray-500">
                Choose a complaint from the left to start chatting with the citizen
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
