/**
 * Main Application
 * Smart Waste Management System
 */

import MapService from './map-service.js';
import FirestoreService from './firestore-service.js';
import { auth } from './firebase-config.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebaselibs/9.23.0/firebase-auth.js';

class WasteManagementApp {
  constructor() {
    this.mapService = null;
    this.firestoreService = FirestoreService;
    this.currentUser = null;
    this.userRole = null;
    this.unsubscribeBins = null;
    this.binCheckIntervals = new Map();
    this.taskCheckInterval = null;
    
    this.config = {
      temperatureThreshold: 50, // Celsius
      fillLevelThreshold: 80, // Percentage
      taskCheckInterval: 30000, // 30 seconds
      markerUpdateInterval: 5000 // 5 seconds
    };
  }

  /**
   * Initialize the application
   */
  async initialize() {
    console.log('Initializing Waste Management System...');
    
    // Check authentication
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        this.currentUser = user;
        this.userRole = await this.firestoreService.getUserRole(user.uid);
        console.log(`User authenticated as ${this.userRole}`);
        
        await this.initializeApp();
      } else {
        console.log('No user authenticated. Please login.');
        this.showLoginPrompt();
      }
    });
  }

  /**
   * Initialize the application after authentication
   */
  async initializeApp() {
    // Initialize map service
    this.mapService = new MapService();
    
    const mapElement = document.getElementById('map');
    if (!mapElement) {
      console.error('Map element not found');
      return;
    }

    // Initialize map with default center
    this.mapService.initializeMap('map', {
      lat: 40.7128,
      lng: -74.0060
    });

    // Load and display bins
    await this.loadBinsData();

    // Setup automatic task creation for high fill levels
    this.setupAutomaticTaskCreation();

    // Setup UI event listeners
    this.setupUIEventListeners();

    // Show initial statistics
    await this.updateStatistics();
  }

  /**
   * Load bins data based on user role
   */
  async loadBinsData() {
    if (this.unsubscribeBins) {
      this.unsubscribeBins();
    }

    if (this.userRole === 'admin') {
      console.log('Loading all bins for admin...');
      this.unsubscribeBins = this.firestoreService.listenToAllBins(
        (bins) => this.handleBinsUpdate(bins)
      );
    } else if (this.userRole === 'driver') {
      console.log('Loading assigned bins for driver...');
      this.unsubscribeBins = this.firestoreService.listenToAssignedBins(
        this.currentUser.uid,
        (bins) => this.handleBinsUpdate(bins)
      );
    }
  }

  /**
   * Handle bins data update
   * @param {Array} bins - Array of bin data
   */
  handleBinsUpdate(bins) {
    console.log(`Updating ${bins.length} bins on map...`);
    
    // Clear and update markers
    this.mapService.clearMarkers();

    bins.forEach((binData) => {
      this.mapService.updateMarker(binData, (action, data) => {
        this.handleMarkerAction(action, data);
      });
    });

    // Fit bounds to all markers if map is empty
    if (bins.length > 0) {
      this.mapService.fitBoundsToMarkers();
    }

    // Update statistics
    this.updateStatistics();
  }

  /**
   * Handle marker click actions
   * @param {string} action - Action type
   * @param {Object} binData - Bin data
   */
  handleMarkerAction(action, binData) {
    if (action === 'view-details') {
      this.showBinDetails(binData);
    } else if (action === 'assign-task') {
      if (this.userRole === 'admin') {
        this.showAssignTaskDialog(binData);
      }
    }
  }

  /**
   * Show bin details modal
   * @param {Object} binData - Bin data
   */
  showBinDetails(binData) {
    const modal = this.createDetailsModal(binData);
    document.body.appendChild(modal);

    modal.querySelector('.close-btn').addEventListener('click', () => {
      modal.remove();
    });
  }

  /**
   * Create details modal HTML
   * @param {Object} binData - Bin data
   * @returns {HTMLElement} Modal element
   */
  createDetailsModal(binData) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    `;

    const content = document.createElement('div');
    content.style.cssText = `
      background-color: white;
      padding: 30px;
      border-radius: 8px;
      max-width: 500px;
      width: 90%;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    `;

    const fillPercentage = parseFloat(binData.fillLevel);
    const temperatureCritical = binData.temperature > this.config.temperatureThreshold;

    content.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <h2 style="margin: 0;">Bin Details</h2>
        <button class="close-btn" style="
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #999;
        ">&times;</button>
      </div>

      <div style="margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid #ddd;">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
          <div>
            <strong>Bin ID:</strong><br>${binData.binId}
          </div>
          <div>
            <strong>Status:</strong><br><span style="
              display: inline-block;
              padding: 4px 8px;
              border-radius: 4px;
              background-color: ${this.mapService.getMarkerColor(binData)};
              color: white;
              font-size: 12px;
            ">${binData.status}</span>
          </div>
          <div>
            <strong>Area:</strong><br>${binData.areaName}
          </div>
          <div>
            <strong>Location:</strong><br>${binData.latitude.toFixed(4)}, ${binData.longitude.toFixed(4)}
          </div>
        </div>
      </div>

      <div style="margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid #ddd;">
        <h3 style="margin-top: 0;">Capacity</h3>
        <div style="margin-bottom: 10px;">
          <strong>Fill Level:</strong> ${fillPercentage.toFixed(1)}%
        </div>
        <div style="
          width: 100%;
          height: 30px;
          background-color: #ddd;
          border-radius: 4px;
          overflow: hidden;
        ">
          <div style="
            width: ${fillPercentage}%;
            height: 100%;
            background-color: ${this.mapService.getMarkerColor(binData)};
            display: flex;
            align-items: center;
            justify-content: center;
            color: ${fillPercentage > 50 ? 'white' : 'black'};
            font-weight: bold;
          ">${fillPercentage.toFixed(1)}%</div>
        </div>
      </div>

      <div style="margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid #ddd;">
        <h3 style="margin-top: 0;">Environment</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
          <div>
            <strong>Temperature:</strong><br>
            <span style="${temperatureCritical ? 'color: #ff6b00; font-weight: bold;' : ''}">
              ${binData.temperature}°C
            </span>
            ${temperatureCritical ? '<br><small style="color: #ff6b00;">⚠️ Warning: High temperature</small>' : ''}
          </div>
          <div>
            <strong>Humidity:</strong><br>${binData.humidity || 'N/A'}%
          </div>
        </div>
      </div>

      <div style="margin-bottom: 20px;">
        <h3 style="margin-top: 0;">Metadata</h3>
        <div>
          <strong>Last Updated:</strong><br>${this.mapService.formatDate(binData.lastUpdated)}
        </div>
        ${binData.lastHealthCheck ? `
          <div style="margin-top: 10px;">
            <strong>Last Health Check:</strong><br>${this.mapService.formatDate(binData.lastHealthCheck)}
          </div>
        ` : ''}
      </div>

      ${this.userRole === 'admin' ? `
        <div style="display: flex; gap: 10px; margin-top: 20px;">
          <button id="assign-collection-btn" style="
            flex: 1;
            padding: 10px;
            background-color: #00cc00;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
          ">Create Collection Task</button>
          <button id="health-check-btn" style="
            flex: 1;
            padding: 10px;
            background-color: #4285f4;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
          ">Health Check</button>
        </div>
      ` : ''}
    `;

    modal.appendChild(content);

    // Add event listeners
    if (this.userRole === 'admin') {
      content.querySelector('#assign-collection-btn').addEventListener('click', async () => {
        await this.createCollectionTask(binData);
        modal.remove();
      });

      content.querySelector('#health-check-btn').addEventListener('click', async () => {
        await this.firestoreService.performHealthCheck(binData.id);
        alert('Health check performed successfully');
        modal.remove();
      });
    }

    return modal;
  }

  /**
   * Show assign task dialog
   * @param {Object} binData - Bin data
   */
  async showAssignTaskDialog(binData) {
    // This is a placeholder for assign task functionality
    alert(`Assign collection task for ${binData.binId}?`);
    await this.createCollectionTask(binData);
  }

  /**
   * Setup automatic task creation for high fill levels
   */
  setupAutomaticTaskCreation() {
    this.taskCheckInterval = setInterval(async () => {
      const markers = this.mapService.getMarkers();
      
      for (const [binId, marker] of markers) {
        const binData = marker.binData;
        
        if (parseFloat(binData.fillLevel) >= this.config.fillLevelThreshold) {
          // Check if task already exists
          const hasPendingTask = await this.firestoreService.hasPendingTask(binId);
          
          if (!hasPendingTask) {
            console.log(`Creating task for high fill level on bin ${binData.binId}`);
            await this.firestoreService.createCollectionTask(binData);
          }
        }
      }
    }, this.config.taskCheckInterval);
  }

  /**
   * Create collection task
   * @param {Object} binData - Bin data
   */
  async createCollectionTask(binData) {
    const hasPendingTask = await this.firestoreService.hasPendingTask(binData.id);
    
    if (hasPendingTask) {
      alert('A pending collection task already exists for this bin.');
      return;
    }

    const taskId = await this.firestoreService.createCollectionTask(binData);
    if (taskId) {
      alert(`Collection task created successfully:\nTask ID: ${taskId}`);
    } else {
      alert('Failed to create collection task.');
    }
  }

  /**
   * Setup UI event listeners
   */
  setupUIEventListeners() {
    const filterElements = {
      areaFilter: document.getElementById('area-filter'),
      statusFilter: document.getElementById('status-filter'),
      zoomFitBtn: document.getElementById('zoom-fit-btn'),
      refreshBtn: document.getElementById('refresh-btn'),
      userRoleDisplay: document.getElementById('user-role')
    };

    // Display user role
    if (filterElements.userRoleDisplay) {
      filterElements.userRoleDisplay.textContent = this.userRole.toUpperCase();
    }

    // Area filter
    if (filterElements.areaFilter) {
      filterElements.areaFilter.addEventListener('change', async (e) => {
        if (e.target.value) {
          this.applyAreaFilter(e.target.value);
        } else {
          await this.loadBinsData();
        }
      });

      // Load areas
      this.loadAreaOptions();
    }

    // Status filter
    if (filterElements.statusFilter) {
      filterElements.statusFilter.addEventListener('change', (e) => {
        this.applyStatusFilter(e.target.value);
      });
    }

    // Zoom fit
    if (filterElements.zoomFitBtn) {
      filterElements.zoomFitBtn.addEventListener('click', () => {
        this.mapService.fitBoundsToMarkers();
      });
    }

    // Refresh
    if (filterElements.refreshBtn) {
      filterElements.refreshBtn.addEventListener('click', async () => {
        await this.loadBinsData();
      });
    }
  }

  /**
   * Load area options for filter
   */
  async loadAreaOptions() {
    const areas = await this.firestoreService.getAllAreas();
    const filterElement = document.getElementById('area-filter');
    
    if (filterElement) {
      areas.forEach(area => {
        const option = document.createElement('option');
        option.value = area;
        option.textContent = area;
        filterElement.appendChild(option);
      });
    }
  }

  /**
   * Apply area filter
   * @param {string} areaName - Area name to filter
   */
  applyAreaFilter(areaName) {
    if (this.unsubscribeBins) {
      this.unsubscribeBins();
    }

    this.unsubscribeBins = this.firestoreService.listenToBinsByArea(
      areaName,
      (bins) => this.handleBinsUpdate(bins)
    );
  }

  /**
   * Apply status filter
   * @param {string} status - Status to filter
   */
  applyStatusFilter(status) {
    const markers = this.mapService.getMarkers();
    
    markers.forEach((marker) => {
      const binData = marker.binData;
      if (status && binData.status !== status) {
        marker.setMap(null);
      } else {
        marker.setMap(this.mapService.map);
      }
    });
  }

  /**
   * Update statistics display
   */
  async updateStatistics() {
    const markers = this.mapService.getMarkers();
    
    let totalBins = markers.size;
    let emptyBins = 0;
    let halfBins = 0;
    let fullBins = 0;
    let overheatedBins = 0;

    markers.forEach((marker) => {
      const binData = marker.binData;
      const fillLevel = parseFloat(binData.fillLevel);

      if (fillLevel < 40) emptyBins++;
      else if (fillLevel < 80) halfBins++;
      else fullBins++;

      if (binData.temperature > this.config.temperatureThreshold) {
        overheatedBins++;
      }
    });

    // Update statistics display
    const statsElements = {
      total: document.getElementById('stat-total'),
      empty: document.getElementById('stat-empty'),
      half: document.getElementById('stat-half'),
      full: document.getElementById('stat-full'),
      overheated: document.getElementById('stat-overheated')
    };

    if (statsElements.total) statsElements.total.textContent = totalBins;
    if (statsElements.empty) statsElements.empty.textContent = emptyBins;
    if (statsElements.half) statsElements.half.textContent = halfBins;
    if (statsElements.full) statsElements.full.textContent = fullBins;
    if (statsElements.overheated) statsElements.overheated.textContent = overheatedBins;
  }

  /**
   * Show login prompt
   */
  showLoginPrompt() {
    const loginPrompt = document.createElement('div');
    loginPrompt.className = 'login-prompt';
    loginPrompt.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background-color: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      z-index: 2000;
      text-align: center;
    `;

    loginPrompt.innerHTML = `
      <h2>Authentication Required</h2>
      <p>Please log in to access the Waste Management System.</p>
      <button id="login-btn" style="
        padding: 10px 20px;
        background-color: #4285f4;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 16px;
      ">Go to Login</button>
    `;

    document.body.appendChild(loginPrompt);

    document.getElementById('login-btn').addEventListener('click', () => {
      // Navigate to login page
      window.location.href = '/login.html';
    });
  }

  /**
   * Cleanup on app close
   */
  cleanup() {
    if (this.unsubscribeBins) {
      this.unsubscribeBins();
    }
    if (this.taskCheckInterval) {
      clearInterval(this.taskCheckInterval);
    }
    this.binCheckIntervals.forEach((interval) => {
      clearInterval(interval);
    });
  }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const app = new WasteManagementApp();
  app.initialize();

  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    app.cleanup();
  });
});

export default WasteManagementApp;
