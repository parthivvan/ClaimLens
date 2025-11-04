// API Configuration and Endpoints

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// API Endpoints
export const ENDPOINTS = {
  // Health check
  health: '/health',
  
  // Authentication endpoints
  auth: {
    register: '/api/auth/register',
    login: '/api/auth/login',
    verify: '/api/auth/verify',
  },
  
  // Claims endpoints
  claims: {
    create: '/api/claims/create',
    list: '/api/claims', // For customer - their own claims
  },
  
  // Admin endpoints
  admin: {
    claims: {
      list: '/api/admin/claims',
      getById: (id: string) => `/api/admin/claims/${id}`,
      updateStatus: (id: string) => `/api/admin/claims/${id}/status`,
    },
    analytics: '/api/admin/analytics',
    users: '/api/admin/users',
  },
} as const;

// Request timeout (30 seconds)
export const REQUEST_TIMEOUT = 30000;

// Max file size for uploads (10MB)
export const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Allowed file types for document upload
export const ALLOWED_FILE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'application/pdf',
  'image/tiff',
];

export const ALLOWED_FILE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'pdf', 'tiff'];

// Max number of files per claim
export const MAX_FILES_PER_CLAIM = 5;

// LocalStorage keys
export const STORAGE_KEYS = {
  JWT_TOKEN: 'jwt_token',
  USER: 'user',
  REMEMBER_ME: 'remember_me',
} as const;

// Default pagination
export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

// Status colors mapping
export const STATUS_COLORS = {
  pending: 'warning',
  approved: 'success',
  rejected: 'error',
  under_review: 'info',
} as const;

// Risk level colors mapping
export const RISK_COLORS = {
  LOW: 'success',
  MEDIUM: 'warning',
  HIGH: 'error',
} as const;

// Claim type icons mapping (Lucide icon names)
export const CLAIM_TYPE_ICONS = {
  Health: 'Heart',
  Motor: 'Car',
  Property: 'Home',
} as const;
