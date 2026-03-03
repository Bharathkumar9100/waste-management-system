/**
 * Configuration Template
 * Copy and customize these values for your deployment
 */

// ==========================================
// FIREBASE CONFIGURATION
// ==========================================

export const FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY_HERE",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};

// ==========================================
// GOOGLE MAPS CONFIGURATION
// ==========================================

export const MAPS_CONFIG = {
  // Get from: https://console.cloud.google.com/
  API_KEY: "YOUR_GOOGLE_MAPS_API_KEY_HERE",
  
  // Default map center
  DEFAULT_CENTER: {
    lat: 40.7128,
    lng: -74.0060
  },
  
  // Initial zoom level (1-21, higher = closer)
  DEFAULT_ZOOM: 15,
  
  // Marker clustering
  CLUSTERING: {
    enabled: true,
    gridSize: 50,
    maxZoom: 15,
    minimumClusterSize: 2
  }
};

// ==========================================
// APPLICATION CONFIGURATION
// ==========================================

export const APP_CONFIG = {
  // Temperature threshold for warnings (Celsius)
  TEMPERATURE_THRESHOLD: 50,
  
  // Fill level threshold for auto task creation (0-100)
  FILL_LEVEL_THRESHOLD: 80,
  
  // How often to check for high fill levels (milliseconds)
  TASK_CHECK_INTERVAL: 30000, // 30 seconds
  
  // Map update frequency (milliseconds)
  MARKER_UPDATE_INTERVAL: 5000, // 5 seconds
  
  // Maximum number of markers before mandatory clustering
  MAX_MARKERS_BEFORE_CLUSTER: 100,
  
  // Info window auto-close timeout (milliseconds)
  INFO_WINDOW_AUTO_CLOSE: 0 // 0 = never auto-close
};

// ==========================================
// FIRESTORE CONFIGURATION
// ==========================================

export const FIRESTORE_CONFIG = {
  // Collection names
  COLLECTIONS: {
    BINS: 'bins',
    TASKS: 'tasks',
    USERS: 'users',
    LOGS: 'logs',
    NOTIFICATIONS: 'notifications'
  },
  
  // Query limits
  PAGE_SIZE: 50,
  MAX_RESULTS: 1000,
  
  // Real-time listener configuration
  PERSISTENCE: true, // Enable offline persistence
  CACHE_SIZE: 100 // MB
};

// ==========================================
// MARKER COLOR CONFIGURATION
// ==========================================

export const MARKER_COLORS = {
  EMPTY: '#00CC00',      // Green (< 40%)
  HALF: '#FFFF00',       // Yellow (40-79%)
  FULL: '#FF0000',       // Red (≥ 80%)
  OVERHEATED: '#FFA500'  // Orange (temp > threshold)
};

// ==========================================
// STATUS CONFIGURATION
// ==========================================

export const BIN_STATUSES = {
  EMPTY: 'Empty',
  HALF: 'Half',
  FULL: 'Full',
  OVERHEATED: 'Overheated',
  MAINTENANCE: 'Maintenance'
};

export const TASK_STATUSES = {
  PENDING: 'pending',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

export const TASK_PRIORITIES = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
};

// ==========================================
// UI CONFIGURATION
// ==========================================

export const UI_CONFIG = {
  // Sidebar
  SIDEBAR_WIDTH: 300,
  SIDEBAR_COLLAPSIBLE: true,
  
  // Statistics refresh interval (milliseconds)
  STATS_REFRESH_INTERVAL: 10000,
  
  // Filter options
  ENABLE_AREA_FILTER: true,
  ENABLE_STATUS_FILTER: true,
  ENABLE_DATE_FILTER: false,
  
  // Pagination
  ITEMS_PER_PAGE: 20,
  ENABLE_VIRTUAL_SCROLL: true
};

// ==========================================
// AUTHENTICATION CONFIGURATION
// ==========================================

export const AUTH_CONFIG = {
  // Authentication providers
  PROVIDERS: {
    EMAIL_PASSWORD: true,
    GOOGLE: false,
    FACEBOOK: false
  },
  
  // Session timeout (milliseconds)
  SESSION_TIMEOUT: 3600000, // 1 hour
  
  // Remember user
  REMEMBER_USER: true,
  
  // Password requirements
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_REQUIRE_UPPERCASE: true,
  PASSWORD_REQUIRE_NUMBERS: true,
  PASSWORD_REQUIRE_SPECIAL: false
};

// ==========================================
// NOTIFICATION CONFIGURATION
// ==========================================

export const NOTIFICATION_CONFIG = {
  ENABLED: true,
  
  // Notification types
  TYPES: {
    BIN_FULL: true,
    TEMPERATURE_WARNING: true,
    TASK_ASSIGNED: true,
    TASK_COMPLETED: true,
    SYSTEM_ERROR: true
  },
  
  // Notification channels
  CHANNELS: {
    WEB: true,
    EMAIL: false,
    SMS: false,
    PUSH: false
  },
  
  // Notification timeout (milliseconds)
  TIMEOUT: 5000,
  
  // Sound notification
  SOUND_ENABLED: true,
  SOUND_FILE: '/audio/notification.mp3'
};

// ==========================================
// PERFORMANCE CONFIGURATION
// ==========================================

export const PERFORMANCE_CONFIG = {
  // Rendering
  LAZY_LOAD_IMAGES: true,
  IMAGE_LAZY_LOAD_THRESHOLD: 300,
  
  // Database queries
  BATCH_QUERY_SIZE: 100,
  DEBOUNCE_DELAY: 300,
  THROTTLE_DELAY: 1000,
  
  // Memory optimization
  CACHE_ENABLED: true,
  CACHE_MAX_SIZE: 100000,
  CACHE_TTL: 3600000, // 1 hour
  
  // Network
  ENABLE_COMPRESSION: true,
  TIMEOUT: 30000 // 30 seconds
};

// ==========================================
// LOGGING CONFIGURATION
// ==========================================

export const LOGGING_CONFIG = {
  ENABLED: true,
  
  // Log levels
  LEVEL: 'info', // 'debug', 'info', 'warn', 'error'
  
  // Console logging
  CONSOLE: true,
  
  // File logging (requires backend)
  FILE: false,
  LOG_FILE: '/logs/app.log',
  
  // Firestore logging
  FIRESTORE: false,
  LOG_COLLECTION: 'logs',
  
  // Remote logging
  REMOTE: false,
  REMOTE_URL: 'https://api.example.com/logs'
};

// ==========================================
// API ENDPOINTS
// ==========================================

export const API_ENDPOINTS = {
  // Backend API (if using)
  BASE_URL: 'https://api.example.com',
  
  // Auth endpoints
  AUTH_LOGIN: '/auth/login',
  AUTH_LOGOUT: '/auth/logout',
  AUTH_REFRESH: '/auth/refresh',
  
  // Bin endpoints
  BINS_LIST: '/bins',
  BINS_DETAIL: '/bins/:id',
  BINS_UPDATE: '/bins/:id',
  
  // Task endpoints
  TASKS_LIST: '/tasks',
  TASKS_CREATE: '/tasks',
  TASKS_UPDATE: '/tasks/:id'
};

// ==========================================
// FEATURE FLAGS
// ==========================================

export const FEATURE_FLAGS = {
  // Features
  ENABLE_ADMIN_PANEL: true,
  ENABLE_DRIVER_PANEL: true,
  ENABLE_NOTIFICATIONS: true,
  ENABLE_TASK_CREATION: true,
  ENABLE_HEALTH_CHECKS: true,
  ENABLE_BULK_OPERATIONS: false,
  
  // Experimental features
  ENABLE_ML_PREDICTIONS: false,
  ENABLE_ADVANCED_ANALYTICS: false,
  ENABLE_ROUTE_OPTIMIZATION: false,
  ENABLE_MOBILE_APP: false
};

// ==========================================
// ENVIRONMENT DETECTION
// ==========================================

export const ENVIRONMENT = {
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isStaging: process.env.NODE_ENV === 'staging',
  
  // Build info
  VERSION: '1.0.0',
  BUILD_DATE: new Date().toISOString(),
  BUILD_NUMBER: '1'
};

// ==========================================
// EXPORT FOR USE
// ==========================================

export default {
  FIREBASE_CONFIG,
  MAPS_CONFIG,
  APP_CONFIG,
  FIRESTORE_CONFIG,
  MARKER_COLORS,
  BIN_STATUSES,
  TASK_STATUSES,
  TASK_PRIORITIES,
  UI_CONFIG,
  AUTH_CONFIG,
  NOTIFICATION_CONFIG,
  PERFORMANCE_CONFIG,
  LOGGING_CONFIG,
  API_ENDPOINTS,
  FEATURE_FLAGS,
  ENVIRONMENT
};
