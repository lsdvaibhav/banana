import axios, { AxiosResponse, AxiosError } from 'axios';
import toast from 'react-hot-toast';

// Create axios instance
export const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError) => {
    const message = (error.response?.data as any)?.message || error.message;
    
    // Handle specific error cases
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
      
      // Don't show toast for auth routes
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        toast.error('Session expired. Please login again.');
        window.location.href = '/login';
      }
    } else if (error.response?.status === 403) {
      toast.error('You are not authorized to perform this action');
    } else if (error.response?.status === 404) {
      toast.error('Resource not found');
    } else if (error.response?.status === 429) {
      toast.error('Too many requests. Please try again later.');
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.');
    } else if (error.code === 'NETWORK_ERROR') {
      toast.error('Network error. Please check your connection.');
    } else if (error.code === 'ECONNABORTED') {
      toast.error('Request timeout. Please try again.');
    }
    
    return Promise.reject(error);
  }
);

// API endpoints
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  register: (userData: any) =>
    api.post('/auth/register', userData),
  
  logout: () =>
    api.post('/auth/logout'),
  
  getProfile: () =>
    api.get('/auth/profile'),
  
  updateProfile: (userData: any) =>
    api.put('/auth/profile', userData),
  
  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),
  
  resetPassword: (token: string, password: string) =>
    api.post('/auth/reset-password', { token, password }),
  
  verifyEmail: (token: string) =>
    api.get(`/auth/verify-email/${token}`),
  
  requestPhoneVerification: () =>
    api.post('/auth/request-phone-verification'),
  
  verifyPhone: (otp: string) =>
    api.post('/auth/verify-phone', { otp }),
};

export const menuAPI = {
  getMenuItems: (params?: any) =>
    api.get('/menu', { params }),
  
  getMenuItem: (id: string) =>
    api.get(`/menu/${id}`),
  
  searchMenu: (query: string, filters?: any) =>
    api.get('/menu/search', { params: { q: query, ...filters } }),
  
  getCategories: () =>
    api.get('/menu/categories'),
};

export const orderAPI = {
  calculatePrice: (orderData: any) =>
    api.post('/orders/calculate-price', orderData),
  
  createOrder: (orderData: any) =>
    api.post('/orders', orderData),
  
  getOrders: (params?: any) =>
    api.get('/orders', { params }),
  
  getOrder: (id: string) =>
    api.get(`/orders/${id}`),
  
  cancelOrder: (id: string, reason?: string) =>
    api.patch(`/orders/${id}/cancel`, { reason }),
  
  rateOrder: (id: string, rating: any) =>
    api.post(`/orders/${id}/rate`, { rating }),
  
  repeatOrder: (id: string, deliveryDetails: any) =>
    api.post(`/orders/${id}/repeat`, deliveryDetails),
  
  getOrderTracking: (id: string) =>
    api.get(`/orders/${id}/tracking`),
};

export const subscriptionAPI = {
  getPlans: () =>
    api.get('/subscriptions/plans'),
  
  createSubscription: (subscriptionData: any) =>
    api.post('/subscriptions', subscriptionData),
  
  getSubscriptions: () =>
    api.get('/subscriptions'),
  
  getSubscription: (id: string) =>
    api.get(`/subscriptions/${id}`),
  
  pauseSubscription: (id: string, until: string) =>
    api.patch(`/subscriptions/${id}/pause`, { until }),
  
  resumeSubscription: (id: string) =>
    api.patch(`/subscriptions/${id}/resume`),
  
  cancelSubscription: (id: string, reason?: string) =>
    api.patch(`/subscriptions/${id}/cancel`, { reason }),
  
  updateSubscription: (id: string, data: any) =>
    api.patch(`/subscriptions/${id}`, data),
};

export const userAPI = {
  getWishlist: () =>
    api.get('/users/wishlist'),
  
  addToWishlist: (menuItemId: string) =>
    api.post('/users/wishlist', { menuItemId }),
  
  removeFromWishlist: (menuItemId: string) =>
    api.delete(`/users/wishlist/${menuItemId}`),
  
  getRecentOrders: () =>
    api.get('/users/recent-orders'),
  
  updateNotificationSettings: (settings: any) =>
    api.put('/users/notifications', settings),
  
  getDeliveryAddresses: () =>
    api.get('/users/addresses'),
  
  addDeliveryAddress: (address: any) =>
    api.post('/users/addresses', address),
  
  updateDeliveryAddress: (id: string, address: any) =>
    api.put(`/users/addresses/${id}`, address),
  
  deleteDeliveryAddress: (id: string) =>
    api.delete(`/users/addresses/${id}`),
};

export const adminAPI = {
  getDashboardStats: () =>
    api.get('/admin/dashboard'),
  
  getUsers: (params?: any) =>
    api.get('/admin/users', { params }),
  
  updateUserStatus: (userId: string, isActive: boolean) =>
    api.patch(`/admin/users/${userId}`, { isActive }),
  
  getOrders: (params?: any) =>
    api.get('/admin/orders', { params }),
  
  updateOrderStatus: (orderId: string, status: string, note?: string) =>
    api.patch(`/admin/orders/${orderId}/status`, { status, note }),
  
  createMenuItem: (menuItem: any) =>
    api.post('/admin/menu', menuItem),
  
  updateMenuItem: (id: string, menuItem: any) =>
    api.put(`/admin/menu/${id}`, menuItem),
  
  deleteMenuItem: (id: string) =>
    api.delete(`/admin/menu/${id}`),
  
  getSystemMetrics: () =>
    api.get('/admin/metrics'),
};

export default api; 