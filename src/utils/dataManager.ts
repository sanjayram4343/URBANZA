// Enhanced Data management utilities for Urbanza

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
  // Enhanced fields
  ward?: number;
  zone?: string;
  pincode?: string;
  landmarks?: string[];
  department?: string;
  assignedTo?: string;
  estimatedResolution?: string;
  actualResolution?: string;
  satisfactionRating?: number;
  tags?: string[];
  priority?: 'low' | 'medium' | 'high' | 'critical';
  lastUpdated?: string;
  viewCount?: number;
  isPublic?: boolean;
  relatedComplaints?: string[];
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

// Enhanced Storage keys
const STORAGE_KEYS = {
  COMPLAINTS: 'urbanza-complaints',
  CHAT_SESSIONS: 'urbanza-chat-sessions',
  CITIZENS: 'urbanza-citizens',
  CURRENT_CITIZEN: 'urbanza-citizen',
  COMPLAINT_ANALYTICS: 'urbanza-complaint-analytics',
  COMPLAINT_CACHE: 'urbanza-complaint-cache',
  ADMIN_PREFERENCES: 'urbanza-admin-preferences',
  CITIZEN_PREFERENCES: 'urbanza-citizen-preferences'
};

// Enhanced Complaint management with advanced features
export const complaintManager = {
  // Save a new complaint with enhanced data
  saveComplaint: (complaint: Complaint): void => {
    const complaints = complaintManager.getAllComplaints();

    // Enhance complaint with additional metadata
    const enhancedComplaint: Complaint = {
      ...complaint,
      lastUpdated: new Date().toISOString(),
      viewCount: 0,
      isPublic: true,
      priority: complaint.urgency as 'low' | 'medium' | 'high' || 'medium',
      department: getDepartmentFromType(complaint.type),
      estimatedResolution: getEstimatedResolution(complaint.urgency),
      tags: generateTags(complaint.type, complaint.description)
    };

    complaints.push(enhancedComplaint);
    localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(complaints));

    // Update analytics
    complaintManager.updateAnalytics(enhancedComplaint);

    console.log('Enhanced complaint saved:', enhancedComplaint.id);
  },

  // Get all complaints with caching
  getAllComplaints: (): Complaint[] => {
    const data = localStorage.getItem(STORAGE_KEYS.COMPLAINTS);
    const complaints = data ? JSON.parse(data) : [];

    // Update cache
    localStorage.setItem(STORAGE_KEYS.COMPLAINT_CACHE, JSON.stringify({
      timestamp: Date.now(),
      count: complaints.length,
      lastAccess: new Date().toISOString()
    }));

    return complaints;
  },

  // Get complaints for a specific citizen with enhanced filtering
  getCitizenComplaints: (citizenId: string, options?: {
    status?: string;
    type?: string;
    dateRange?: { start: string; end: string };
    sortBy?: 'date' | 'status' | 'priority';
    sortOrder?: 'asc' | 'desc';
  }): Complaint[] => {
    let complaints = complaintManager.getAllComplaints()
      .filter(complaint => complaint.citizenId === citizenId);

    // Apply filters
    if (options?.status) {
      complaints = complaints.filter(c => c.status === options.status);
    }
    if (options?.type) {
      complaints = complaints.filter(c => c.type === options.type);
    }
    if (options?.dateRange) {
      complaints = complaints.filter(c => {
        const date = new Date(c.dateTime);
        return date >= new Date(options.dateRange!.start) &&
               date <= new Date(options.dateRange!.end);
      });
    }

    // Apply sorting
    if (options?.sortBy) {
      complaints.sort((a, b) => {
        let aVal, bVal;
        switch (options.sortBy) {
          case 'date':
            aVal = new Date(a.dateTime).getTime();
            bVal = new Date(b.dateTime).getTime();
            break;
          case 'status':
            aVal = a.status;
            bVal = b.status;
            break;
          case 'priority':
            const priorityOrder = { 'critical': 4, 'high': 3, 'medium': 2, 'low': 1 };
            aVal = priorityOrder[a.priority || 'medium'];
            bVal = priorityOrder[b.priority || 'medium'];
            break;
          default:
            return 0;
        }

        if (options.sortOrder === 'desc') {
          return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
        }
        return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      });
    }

    return complaints;
  },

  // Enhanced complaint status update
  updateComplaintStatus: (complaintId: string, status: string, adminId?: string): void => {
    const complaints = complaintManager.getAllComplaints();
    const updatedComplaints = complaints.map(complaint => {
      if (complaint.id === complaintId) {
        return {
          ...complaint,
          status,
          lastUpdated: new Date().toISOString(),
          assignedTo: adminId || complaint.assignedTo,
          actualResolution: status === 'Resolved' ? new Date().toISOString() : complaint.actualResolution
        };
      }
      return complaint;
    });

    localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(updatedComplaints));

    // Update analytics
    const updatedComplaint = updatedComplaints.find(c => c.id === complaintId);
    if (updatedComplaint) {
      complaintManager.updateAnalytics(updatedComplaint);
    }

    console.log('Complaint status updated:', complaintId, status);
  },

  // Update analytics data
  updateAnalytics: (complaint: Complaint): void => {
    const analytics = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMPLAINT_ANALYTICS) || '{}');
    const today = new Date().toISOString().split('T')[0];

    if (!analytics[today]) {
      analytics[today] = {
        total: 0,
        byType: {},
        byStatus: {},
        byUrgency: {},
        byDepartment: {}
      };
    }

    const dayData = analytics[today];
    dayData.total++;
    dayData.byType[complaint.type] = (dayData.byType[complaint.type] || 0) + 1;
    dayData.byStatus[complaint.status] = (dayData.byStatus[complaint.status] || 0) + 1;
    dayData.byUrgency[complaint.urgency] = (dayData.byUrgency[complaint.urgency] || 0) + 1;
    dayData.byDepartment[complaint.department || 'other'] = (dayData.byDepartment[complaint.department || 'other'] || 0) + 1;

    localStorage.setItem(STORAGE_KEYS.COMPLAINT_ANALYTICS, JSON.stringify(analytics));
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

// Enhanced Utility functions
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

// Get estimated resolution time based on urgency and type
export const getEstimatedResolution = (urgency: string, type?: string): string => {
  const urgencyDays: Record<string, number> = {
    'low': 15,
    'medium': 10,
    'high': 5,
    'critical': 2
  };

  const days = urgencyDays[urgency.toLowerCase()] || 10;
  const resolutionDate = new Date();
  resolutionDate.setDate(resolutionDate.getDate() + days);

  return resolutionDate.toISOString();
};

// Generate tags based on complaint content
export const generateTags = (type: string, description: string): string[] => {
  const tags: string[] = [];

  // Add type-based tags
  if (type.includes('Water')) tags.push('water', 'utility');
  if (type.includes('Garbage')) tags.push('waste', 'sanitation');
  if (type.includes('Road')) tags.push('infrastructure', 'transport');
  if (type.includes('Light')) tags.push('electricity', 'safety');
  if (type.includes('Drainage')) tags.push('water', 'infrastructure');
  if (type.includes('Traffic')) tags.push('transport', 'safety');
  if (type.includes('Noise')) tags.push('pollution', 'environment');
  if (type.includes('Construction')) tags.push('building', 'illegal');

  // Add description-based tags
  const descLower = description.toLowerCase();
  if (descLower.includes('urgent') || descLower.includes('emergency')) tags.push('urgent');
  if (descLower.includes('leak')) tags.push('leak');
  if (descLower.includes('broken')) tags.push('damaged');
  if (descLower.includes('smell') || descLower.includes('odor')) tags.push('odor');
  if (descLower.includes('block') || descLower.includes('clog')) tags.push('blocked');

  return [...new Set(tags)]; // Remove duplicates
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

// Advanced search and analytics
export const searchManager = {
  // Advanced complaint search
  searchComplaints: (query: string, filters?: {
    department?: string;
    status?: string;
    dateRange?: { start: string; end: string };
    location?: string;
    tags?: string[];
  }): Complaint[] => {
    let complaints = complaintManager.getAllComplaints();

    // Text search in multiple fields
    if (query.trim()) {
      const searchTerm = query.toLowerCase();
      complaints = complaints.filter(complaint =>
        complaint.id.toLowerCase().includes(searchTerm) ||
        complaint.type.toLowerCase().includes(searchTerm) ||
        complaint.description.toLowerCase().includes(searchTerm) ||
        complaint.location.toLowerCase().includes(searchTerm) ||
        complaint.citizenName.toLowerCase().includes(searchTerm) ||
        (complaint.tags && complaint.tags.some(tag => tag.toLowerCase().includes(searchTerm)))
      );
    }

    // Apply filters
    if (filters?.department) {
      complaints = complaints.filter(c => c.department === filters.department);
    }
    if (filters?.status) {
      complaints = complaints.filter(c => c.status === filters.status);
    }
    if (filters?.location) {
      complaints = complaints.filter(c =>
        c.location.toLowerCase().includes(filters.location!.toLowerCase())
      );
    }
    if (filters?.tags && filters.tags.length > 0) {
      complaints = complaints.filter(c =>
        c.tags && filters.tags!.some(tag => c.tags!.includes(tag))
      );
    }
    if (filters?.dateRange) {
      complaints = complaints.filter(c => {
        const date = new Date(c.dateTime);
        return date >= new Date(filters.dateRange!.start) &&
               date <= new Date(filters.dateRange!.end);
      });
    }

    return complaints;
  },

  // Get complaint statistics
  getComplaintStats: (department?: string): {
    total: number;
    byStatus: Record<string, number>;
    byType: Record<string, number>;
    byUrgency: Record<string, number>;
    avgResolutionTime: number;
    satisfactionAvg: number;
    trendsLast30Days: Array<{ date: string; count: number }>;
  } => {
    let complaints = complaintManager.getAllComplaints();

    if (department) {
      complaints = complaints.filter(c => c.department === department);
    }

    const stats = {
      total: complaints.length,
      byStatus: {} as Record<string, number>,
      byType: {} as Record<string, number>,
      byUrgency: {} as Record<string, number>,
      avgResolutionTime: 0,
      satisfactionAvg: 0,
      trendsLast30Days: [] as Array<{ date: string; count: number }>
    };

    // Calculate statistics
    complaints.forEach(complaint => {
      stats.byStatus[complaint.status] = (stats.byStatus[complaint.status] || 0) + 1;
      stats.byType[complaint.type] = (stats.byType[complaint.type] || 0) + 1;
      stats.byUrgency[complaint.urgency] = (stats.byUrgency[complaint.urgency] || 0) + 1;
    });

    // Calculate average resolution time for resolved complaints
    const resolvedComplaints = complaints.filter(c =>
      c.status === 'Resolved' && c.actualResolution
    );
    if (resolvedComplaints.length > 0) {
      const totalResolutionTime = resolvedComplaints.reduce((sum, complaint) => {
        const created = new Date(complaint.dateTime).getTime();
        const resolved = new Date(complaint.actualResolution!).getTime();
        return sum + (resolved - created);
      }, 0);
      stats.avgResolutionTime = totalResolutionTime / resolvedComplaints.length / (1000 * 60 * 60 * 24); // Convert to days
    }

    // Calculate satisfaction average
    const ratedComplaints = complaints.filter(c => c.satisfactionRating);
    if (ratedComplaints.length > 0) {
      stats.satisfactionAvg = ratedComplaints.reduce((sum, c) => sum + (c.satisfactionRating || 0), 0) / ratedComplaints.length;
    }

    // Generate 30-day trend data
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    stats.trendsLast30Days = last30Days.map(date => ({
      date,
      count: complaints.filter(c => c.dateTime.startsWith(date)).length
    }));

    return stats;
  }
};

// Enhanced Debug utilities
export const debugStorage = {
  logAllData: (): void => {
    console.log('=== ENHANCED URBANZA STORAGE DEBUG ===');
    console.log('Complaints:', complaintManager.getAllComplaints());
    console.log('Chat Sessions:', chatManager.getAllChatSessions());
    console.log('Current Citizen:', JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_CITIZEN) || '{}'));
    console.log('Citizens:', JSON.parse(localStorage.getItem(STORAGE_KEYS.CITIZENS) || '[]'));
    console.log('Analytics:', JSON.parse(localStorage.getItem(STORAGE_KEYS.COMPLAINT_ANALYTICS) || '{}'));
    console.log('Cache:', JSON.parse(localStorage.getItem(STORAGE_KEYS.COMPLAINT_CACHE) || '{}'));
    console.log('Stats:', searchManager.getComplaintStats());
  },

  clearAllData: (): void => {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    console.log('All Enhanced Urbanza data cleared');
  },

  exportData: (): string => {
    const data = {
      complaints: complaintManager.getAllComplaints(),
      chatSessions: chatManager.getAllChatSessions(),
      analytics: JSON.parse(localStorage.getItem(STORAGE_KEYS.COMPLAINT_ANALYTICS) || '{}'),
      exportDate: new Date().toISOString()
    };
    return JSON.stringify(data, null, 2);
  },

  importData: (jsonData: string): void => {
    try {
      const data = JSON.parse(jsonData);
      if (data.complaints) {
        localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(data.complaints));
      }
      if (data.chatSessions) {
        localStorage.setItem(STORAGE_KEYS.CHAT_SESSIONS, JSON.stringify(data.chatSessions));
      }
      if (data.analytics) {
        localStorage.setItem(STORAGE_KEYS.COMPLAINT_ANALYTICS, JSON.stringify(data.analytics));
      }
      console.log('Data imported successfully');
    } catch (error) {
      console.error('Failed to import data:', error);
    }
  }
};
