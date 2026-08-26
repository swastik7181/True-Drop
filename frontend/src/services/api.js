import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('truedrop_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('truedrop_token');
      localStorage.removeItem('truedrop_user');
    }
    return Promise.reject(err);
  }
);

export default api;

// --- Auth ---
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const fetchMe = () => api.get('/auth/me');

// --- Users ---
export const updateProfile = (data) => api.put('/users/me', data);
export const checkEligibilityApi = (data) => api.post('/users/eligibility-check', data);
export const listDonors = (params) => api.get('/users/donors', { params });

// --- Requests ---
export const createRequest = (data) => api.post('/requests', data);
export const listRequests = (params) => api.get('/requests', { params });
export const getRequest = (id) => api.get(`/requests/${id}`);
export const myMatchedRequests = () => api.get('/requests/matches/mine');
export const updateRequestStatus = (id, data) => api.patch(`/requests/${id}/status`, data);

// --- Bookings ---
export const createBooking = (data) => api.post('/bookings', data);
export const myBookings = () => api.get('/bookings/mine');
export const updateBookingStatus = (id, data) => api.patch(`/bookings/${id}/status`, data);

// --- Notifications ---
export const listNotifications = () => api.get('/notifications');
export const markNotificationRead = (id) => api.patch(`/notifications/${id}/read`);
export const markAllNotificationsRead = () => api.patch('/notifications/read-all');

// --- Analytics ---
export const getAnalytics = () => api.get('/analytics/dashboard');

// --- Chatbot ---
export const sendChatMessage = (message) => api.post('/chatbot', { message });
