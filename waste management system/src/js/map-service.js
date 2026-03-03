/**
 * Map Service
 * Handles Google Maps initialization and marker management
 */

import MarkerClusterService from './marker-cluster.js';

class MapService {
  constructor() {
    this.map = null;
    this.markers = new Map(); // Store markers by bin ID
    this.infoWindow = null;
    this.markerCluster = null;
    this.mapConfiguration = {
      zoom: 15,
      center: { lat: 40.7128, lng: -74.0060 }, // Default: New York
      mapTypeId: google.maps.MapTypeId.ROADMAP,
      styles: this.getMapStyles()
    };
  }

  /**
   * Initialize Google Map
   * @param {string} elementId - HTML element ID for map container
   * @param {Object} initialCenter - Initial map center {lat, lng}
   * @returns {google.maps.Map} Map instance
   */
  initializeMap(elementId, initialCenter = null) {
    if (initialCenter) {
      this.mapConfiguration.center = initialCenter;
    }

    this.map = new google.maps.Map(
      document.getElementById(elementId),
      this.mapConfiguration
    );

    // Initialize info window
    this.infoWindow = new google.maps.InfoWindow();

    // Initialize marker clustering
    this.markerCluster = new MarkerClusterService(this.map);

    return this.map;
  }

  /**
   * Add or update a marker for a bin
   * @param {Object} binData - Bin data object
   * @param {Function} onMarkerClick - Callback when marker is clicked
   */
  updateMarker(binData, onMarkerClick) {
    const markerId = binData.id;
    const position = {
      lat: parseFloat(binData.latitude),
      lng: parseFloat(binData.longitude)
    };

    // Remove old marker if exists
    if (this.markers.has(markerId)) {
      const oldMarker = this.markers.get(markerId);
      this.markerCluster.removeMarker(oldMarker);
      oldMarker.setMap(null);
    }

    // Determine marker color based on fill level and temperature
    const markerColor = this.getMarkerColor(binData);

    // Create new marker
    const marker = new google.maps.Marker({
      position: position,
      map: this.map,
      title: `${binData.binId} - ${binData.areaName}`,
      icon: this.createMarkerIcon(markerColor),
      binData: binData // Store bin data on marker
    });

    // Add click listener
    marker.addListener('click', () => {
      this.showInfoWindow(marker, binData, onMarkerClick);
    });

    // Store marker
    this.markers.set(markerId, marker);
    
    // Add to cluster
    this.markerCluster.addMarker(marker);
  }

  /**
   * Get marker color based on bin status
   * @param {Object} binData - Bin data object
   * @returns {string} Color code
   */
  getMarkerColor(binData) {
    // Orange if temperature exceeds threshold
    if (binData.temperature > 50) { // Adjust threshold as needed
      return '#FFA500'; // Orange
    }

    // Color based on fill level
    const fillLevel = parseFloat(binData.fillLevel);
    
    if (fillLevel < 40) {
      return '#00CC00'; // Green
    } else if (fillLevel >= 40 && fillLevel < 80) {
      return '#FFFF00'; // Yellow
    } else {
      return '#FF0000'; // Red
    }
  }

  /**
   * Create custom marker icon
   * @param {string} color - Color code
   * @returns {google.maps.Symbol} Marker icon
   */
  createMarkerIcon(color) {
    return {
      path: google.maps.SymbolPath.CIRCLE,
      fillColor: color,
      fillOpacity: 0.9,
      strokeColor: '#fff',
      strokeWeight: 2,
      scale: 10
    };
  }

  /**
   * Show info window with bin details
   * @param {google.maps.Marker} marker - The marker
   * @param {Object} binData - Bin data object
   * @param {Function} onActionClick - Callback for info window actions
   */
  showInfoWindow(marker, binData, onActionClick) {
    const content = this.createInfoWindowContent(binData, onActionClick);
    
    this.infoWindow.setContent(content);
    this.infoWindow.open(this.map, marker);
  }

  /**
   * Create info window HTML content
   * @param {Object} binData - Bin data object
   * @param {Function} onActionClick - Callback for actions
   * @returns {HTMLElement} Info window content element
   */
  createInfoWindowContent(binData, onActionClick) {
    const container = document.createElement('div');
    container.className = 'info-window-content';
    container.style.cssText = `
      padding: 15px;
      font-family: Arial, sans-serif;
      max-width: 300px;
    `;

    const fillPercentage = parseFloat(binData.fillLevel);
    const statusColor = this.getMarkerColor(binData);

    container.innerHTML = `
      <div style="margin-bottom: 10px;">
        <h3 style="margin: 0 0 10px 0; color: #333;">Bin Details</h3>
      </div>
      
      <div style="margin-bottom: 8px;">
        <strong>Bin ID:</strong> ${binData.binId}
      </div>
      
      <div style="margin-bottom: 8px;">
        <strong>Area:</strong> ${binData.areaName}
      </div>
      
      <div style="margin-bottom: 8px;">
        <strong>Fill Level:</strong> ${fillPercentage.toFixed(1)}%
        <div style="
          width: 100%;
          height: 20px;
          background-color: #ddd;
          border-radius: 4px;
          margin-top: 5px;
          overflow: hidden;
        ">
          <div style="
            width: ${fillPercentage}%;
            height: 100%;
            background-color: ${statusColor};
            transition: width 0.3s ease;
          "></div>
        </div>
      </div>
      
      <div style="margin-bottom: 8px;">
        <strong>Temperature:</strong> ${binData.temperature}°C
      </div>
      
      <div style="margin-bottom: 8px;">
        <strong>Status:</strong> <span style="
          display: inline-block;
          padding: 4px 8px;
          border-radius: 4px;
          background-color: ${statusColor};
          color: white;
          font-size: 12px;
        ">${binData.status}</span>
      </div>
      
      <div style="margin-bottom: 12px; font-size: 12px; color: #666;">
        <strong>Last Updated:</strong> ${this.formatDate(binData.lastUpdated)}
      </div>
      
      <div style="display: flex; gap: 10px;">
        <button id="view-details-btn" style="
          flex: 1;
          padding: 8px 12px;
          background-color: #4285f4;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
        ">View Details</button>
        
        <button id="assign-task-btn" style="
          flex: 1;
          padding: 8px 12px;
          background-color: #00cc00;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
        ">Assign Task</button>
      </div>
    `;

    // Add event listeners
    container.querySelector('#view-details-btn').addEventListener('click', () => {
      if (onActionClick) {
        onActionClick('view-details', binData);
      }
    });

    container.querySelector('#assign-task-btn').addEventListener('click', () => {
      if (onActionClick) {
        onActionClick('assign-task', binData);
      }
    });

    return container;
  }

  /**
   * Format timestamp for display
   * @param {number|Object} timestamp - Timestamp
   * @returns {string} Formatted date string
   */
  formatDate(timestamp) {
    if (!timestamp) return 'N/A';
    
    let date;
    if (timestamp.toDate) {
      // Firestore Timestamp
      date = timestamp.toDate();
    } else if (typeof timestamp === 'number') {
      date = new Date(timestamp);
    } else {
      date = new Date(timestamp);
    }

    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;

    return date.toLocaleDateString();
  }

  /**
   * Clear all markers from map
   */
  clearMarkers() {
    this.markers.forEach((marker) => {
      marker.setMap(null);
    });
    this.markers.clear();
    this.markerCluster.clearMarkers();
  }

  /**
   * Fit map bounds to all markers
   */
  fitBoundsToMarkers() {
    if (this.markers.size === 0) return;

    const bounds = new google.maps.LatLngBounds();
    
    this.markers.forEach((marker) => {
      bounds.extend(marker.getPosition());
    });

    this.map.fitBounds(bounds, {
      top: 100,
      right: 100,
      bottom: 100,
      left: 100
    });
  }

  /**
   * Center map on specific location
   * @param {Object} location - {lat, lng}
   * @param {number} zoom - Zoom level
   */
  centerMapOn(location, zoom = 15) {
    this.map.setCenter(location);
    this.map.setZoom(zoom);
  }

  /**
   * Get map styles for better visualization
   * @returns {Array} Map style array
   */
  getMapStyles() {
    return [
      {
        featureType: 'all',
        elementType: 'all',
        stylers: [{ saturation: -100 }, { lightness: 50 }]
      },
      {
        featureType: 'water',
        elementType: 'geometry',
        stylers: [{ color: '#c7d4df' }]
      },
      {
        featureType: 'landscape',
        elementType: 'geometry',
        stylers: [{ color: '#eef3f8' }]
      }
    ];
  }

  /**
   * Get marker cluster instance
   * @returns {MarkerClusterService} Marker cluster service
   */
  getMarkerCluster() {
    return this.markerCluster;
  }

  /**
   * Get all markers
   * @returns {Map} Map of markers by bin ID
   */
  getMarkers() {
    return this.markers;
  }

  /**
   * Close info window
   */
  closeInfoWindow() {
    this.infoWindow.close();
  }
}

export default MapService;
