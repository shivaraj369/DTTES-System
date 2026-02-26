import axios, { AxiosInstance } from 'axios';

// Prefer environment variable (set via .env). Fallback to current machine IP.
// Normalize so `API_BASE_URL` always ends with `/api` to match backend mount points.
const rawBase = process.env.REACT_APP_API_URL || 'http://192.168.1.118:5000';
const API_BASE_URL = rawBase.replace(/\/$/, '') + (rawBase.endsWith('/api') ? '' : '/api');

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 60000, // Increased to 60 seconds for mobile/slow connections
    });

    // Add token to requests
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
      return config;
    });

    // Handle responses
    this.client.interceptors.response.use(
      (response) => {
        console.log(`API Response: ${response.status}`, response.data);
        return response;
      },
      (error) => {
        console.error('API Error:', error.message, error.response?.data);
        
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        
        // Add more helpful error info
        if (error.code === 'ECONNABORTED') {
          error.message = `Request timeout - API server at ${API_BASE_URL} is not responding. Make sure backend is running on port 5000.`;
        } else if (!error.response) {
          error.message = `Cannot connect to API at ${API_BASE_URL}. Check your network connection and that the server is running.`;
        }
        
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints (baseURL already contains /api)
  login(email: string, password: string) {
    return this.client.post('/auth/login', { email, password });
  }

  getProfile() {
    return this.client.get('/auth/profile');
  }

  // Analytics endpoints
  getAnalyticsDashboard(startDate?: string, endDate?: string) {
    return this.client.get('/admin/analytics/dashboard', {
      params: { startDate, endDate },
    });
  }

  getBehaviorAnalytics(officerId: string, startDate?: string, endDate?: string) {
    return this.client.get('/admin/analytics/behavior', {
      params: { officerId, startDate, endDate },
    });
  }

  getSuspiciousOfficers() {
    return this.client.get('/admin/suspicious-officers');
  }

  getChallanAnalytics(vehicleId?: string, startDate?: string, endDate?: string) {
    return this.client.get('/admin/analytics/challans', {
      params: { vehicleId, startDate, endDate },
    });
  }

  // Challan endpoints
  getChallan(challanId: string) {
    return this.client.get(`/challans/${challanId}`);
  }

  // Payment endpoints
  getPaymentStatus(challanId: string) {
    return this.client.get(`/payments/${challanId}/status`);
  }

  // BEHAVIORAL ANALYTICS ENDPOINTS - Officer Anomaly Detection
  getOfficerAnomalies() {
    return this.client.get('/analytics/officer-anomalies');
  }

  getTransparencyReport() {
    return this.client.get('/analytics/transparency-report');
  }

  compareOfficers(officerId: string) {
    return this.client.get(`/analytics/compare/${officerId}`);
  }

  getIntegrityCheck() {
    return this.client.get('/analytics/integrity-check');
  }
}

export default new ApiClient();
