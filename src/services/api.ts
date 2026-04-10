const BASE = 'http://localhost:5001/api';

const getToken = () => localStorage.getItem('urbanza-token');

const req = async (method: string, path: string, body?: object) => {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

// Auth
export const registerCitizen = (payload: object) => req('POST', '/auth/citizen/register', payload);
export const loginCitizen    = (payload: object) => req('POST', '/auth/citizen/login', payload);
export const loginAdmin      = (payload: object) => req('POST', '/auth/admin/login', payload);

// Complaints
export const createComplaint  = (payload: object) => req('POST', '/complaints', payload);
export const getComplaints    = ()                 => req('GET',  '/complaints');
export const updateComplaintStatus = (id: string, payload: object) => req('PATCH', `/complaints/${id}/status`, payload);

// Chat
export const getChatSession = (complaintId: string) => req('GET',  `/chat/${complaintId}`);
export const sendChatMessage = (complaintId: string, payload: object) => req('POST', `/chat/${complaintId}/message`, payload);
export const getAllChatSessions = (department?: string) =>
  req('GET', `/chat/admin/all${department ? `?department=${department}` : ''}`);
