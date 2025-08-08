// Data management utilities for Urbanza

export interface Complaint {
  id: string;
  type: string;
  location: string;
  description: string;
  urgency: string;
  attachments: number;
  dateTime: string;
  status: string;
  userLocation: any;
  citizenId: string;
  citizenName: string;
  citizenPhone: string;
}

export interface ChatMessage {
  id: string;
  content: string;
  sender: 'citizen' | 'admin';
  timestamp: string;
  senderName: string;
}

export interface ChatSession {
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
  messages: ChatMessage[];
  lastActivity: string;
}

// Storage keys
const STORAGE_KEYS = {
  COMPLAINTS: 'urbanza-complaints',
  CHAT_SESSIONS: 'urbanza-chat-sessions',
  CITIZENS: 'urbanza-citizens',
  CURRENT_CITIZEN: 'urbanza-citizen'
};

// Complaint management
export const complaintManager = {
  // Save a new complaint
  saveComplaint: (complaint: Complaint): void => {
    const complaints = complaintManager.getAllComplaints();
    complaints.push(complaint);
    localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(complaints));
    console.log('Complaint saved:', complaint.id);
  },

  // Get all complaints
  getAllComplaints: (): Complaint[] => {
    const data = localStorage.getItem(STORAGE_KEYS.COMPLAINTS);
    return data ? JSON.parse(data) : [];
  },

  // Get complaints for a specific citizen
  getCitizenComplaints: (citizenId: string): Complaint[] => {
    const allComplaints = complaintManager.getAllComplaints();
    return allComplaints.filter(complaint => complaint.citizenId === citizenId);
  },

  // Update complaint status
  updateComplaintStatus: (complaintId: string, status: string): void => {
    const complaints = complaintManager.getAllComplaints();
    const updatedComplaints = complaints.map(complaint => 
      complaint.id === complaintId ? { ...complaint, status } : complaint
    );
    localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(updatedComplaints));
    console.log('Complaint status updated:', complaintId, status);
  }
};

// Chat session management
export const chatManager = {
  // Save a new chat session
  saveChatSession: (session: ChatSession): void => {
    const sessions = chatManager.getAllChatSessions();
    const existingIndex = sessions.findIndex(s => s.id === session.id);
    
    if (existingIndex >= 0) {
      sessions[existingIndex] = session;
    } else {
      sessions.push(session);
    }
    
    localStorage.setItem(STORAGE_KEYS.CHAT_SESSIONS, JSON.stringify(sessions));
    console.log('Chat session saved:', session.id);
  },

  // Get all chat sessions
  getAllChatSessions: (): ChatSession[] => {
    const data = localStorage.getItem(STORAGE_KEYS.CHAT_SESSIONS);
    return data ? JSON.parse(data) : [];
  },

  // Get chat sessions for a specific citizen
  getCitizenChatSessions: (citizenId: string): ChatSession[] => {
    const allSessions = chatManager.getAllChatSessions();
    return allSessions.filter(session => session.citizenId === citizenId);
  },

  // Add message to chat session
  addMessageToSession: (sessionId: string, message: ChatMessage): void => {
    const sessions = chatManager.getAllChatSessions();
    const updatedSessions = sessions.map(session => {
      if (session.id === sessionId) {
        return {
          ...session,
          messages: [...session.messages, message],
          lastActivity: new Date().toISOString()
        };
      }
      return session;
    });
    
    localStorage.setItem(STORAGE_KEYS.CHAT_SESSIONS, JSON.stringify(updatedSessions));
    console.log('Message added to session:', sessionId);
  },

  // Create initial chat session for a complaint
  createChatSession: (complaint: Complaint, departmentName: string): ChatSession => {
    const session: ChatSession = {
      id: `chat_${complaint.id}`,
      complaintId: complaint.id,
      citizenId: complaint.citizenId,
      citizenName: complaint.citizenName,
      citizenPhone: complaint.citizenPhone,
      department: getDepartmentFromType(complaint.type),
      complaintType: complaint.type,
      complaintDescription: complaint.description,
      location: complaint.location,
      status: complaint.status,
      messages: [
        {
          id: `welcome_${complaint.id}`,
          content: `Hello ${complaint.citizenName}! I'm the ${departmentName} admin. I've received your complaint about "${complaint.type}". I'm here to help resolve this issue. Please feel free to ask any questions or provide additional details.`,
          sender: 'admin',
          timestamp: new Date().toISOString(),
          senderName: `${departmentName} Admin`
        }
      ],
      lastActivity: new Date().toISOString()
    };

    chatManager.saveChatSession(session);
    return session;
  }
};

// Utility functions
export const getDepartmentFromType = (complaintType: string): string => {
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

export const getDepartmentName = (complaintType: string): string => {
  const typeMapping: Record<string, string> = {
    'Water Supply Issues': 'Water Supply Department',
    'Garbage Collection': 'Waste Management Department',
    'Road Repair Needed': 'Public Works Department',
    'Street Light Problem': 'Street Light Department',
    'Drainage Issues': 'Drainage Department',
    'Traffic Signal Problem': 'Traffic Department',
    'Noise Pollution': 'Pollution Control Board',
    'Illegal Construction': 'Building Department'
  };
  return typeMapping[complaintType] || 'General Administration';
};

// Debug utilities
export const debugStorage = {
  logAllData: (): void => {
    console.log('=== URBANZA STORAGE DEBUG ===');
    console.log('Complaints:', complaintManager.getAllComplaints());
    console.log('Chat Sessions:', chatManager.getAllChatSessions());
    console.log('Current Citizen:', JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_CITIZEN) || '{}'));
    console.log('Citizens:', JSON.parse(localStorage.getItem(STORAGE_KEYS.CITIZENS) || '[]'));
  },

  clearAllData: (): void => {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    console.log('All Urbanza data cleared');
  }
};
