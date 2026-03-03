/**
 * Marker Cluster Service
 * Handles marker clustering for optimized performance with 100+ markers
 */

class MarkerClusterService {
  constructor(map, options = {}) {
    this.map = map;
    this.markers = [];
    this.clusters = [];
    
    this.options = {
      gridSize: options.gridSize || 50, // Pixel grid size
      maxZoom: options.maxZoom || 15,
      minimumClusterSize: options.minimumClusterSize || 2,
      ...options
    };

    this.clusterManager = new MarkerClusterer({
      map: map,
      markers: [],
      gridSize: this.options.gridSize,
      maxZoom: this.options.maxZoom,
      minimumClusterSize: this.options.minimumClusterSize,
      renderer: {
        render: ({ count, position }) => {
          // Create custom cluster marker
          return new google.maps.Marker({
            label: {
              text: String(count),
              color: 'white',
              fontSize: '14px',
              fontWeight: 'bold'
            },
            position,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              scale: 15,
              fillColor: '#2196F3',
              fillOpacity: 0.9,
              strokeColor: 'white',
              strokeWeight: 2
            },
            title: `${count} bins`
          });
        }
      }
    });
  }

  /**
   * Add a marker to the cluster
   * @param {google.maps.Marker} marker - Marker to add
   */
  addMarker(marker) {
    this.markers.push(marker);
    this.clusterManager.addMarker(marker);
  }

  /**
   * Remove a marker from the cluster
   * @param {google.maps.Marker} marker - Marker to remove
   */
  removeMarker(marker) {
    const index = this.markers.indexOf(marker);
    if (index > -1) {
      this.markers.splice(index, 1);
      this.clusterManager.removeMarker(marker);
    }
  }

  /**
   * Clear all markers
   */
  clearMarkers() {
    this.clusterManager.clearMarkers();
    this.markers = [];
  }

  /**
   * Get all markers
   * @returns {Array} Array of markers
   */
  getMarkers() {
    return this.markers;
  }

  /**
   * Set clustering options
   * @param {Object} options - Clustering options
   */
  setOptions(options) {
    this.options = { ...this.options, ...options };
    if (this.clusterManager.setOptions) {
      this.clusterManager.setOptions(options);
    }
  }

  /**
   * Repaint clusters
   */
  repaint() {
    if (this.clusterManager.repaint) {
      this.clusterManager.repaint();
    }
  }
}

/**
 * MarkerClusterer Implementation
 * Advanced clustering for optimal performance
 */
class MarkerClusterer {
  constructor(options) {
    this.map = options.map;
    this.markers = options.markers || [];
    this.clusterMarkers = [];
    this.gridSize = options.gridSize || 50;
    this.maxZoom = options.maxZoom || 15;
    this.minimumClusterSize = options.minimumClusterSize || 2;
    this.renderer = options.renderer;

    if (this.map) {
      this.map.addListener('zoom_changed', () => this.repaint());
      this.map.addListener('bounds_changed', () => this.repaint());
    }
  }

  /**
   * Add marker to clusterer
   * @param {google.maps.Marker} marker - Marker to add
   */
  addMarker(marker) {
    if (!this.markers.includes(marker)) {
      this.markers.push(marker);
      this.repaint();
    }
  }

  /**
   * Remove marker from clusterer
   * @param {google.maps.Marker} marker - Marker to remove
   */
  removeMarker(marker) {
    const index = this.markers.indexOf(marker);
    if (index > -1) {
      this.markers.splice(index, 1);
      this.repaint();
    }
  }

  /**
   * Clear all markers
   */
  clearMarkers() {
    // Clear cluster markers
    this.clusterMarkers.forEach(marker => {
      marker.setMap(null);
    });
    this.clusterMarkers = [];
    
    // Clear all markers
    this.markers = [];
  }

  /**
   * Get pixel coordinates for a position
   * @param {Object} latLng - {lat, lng}
   * @returns {Object} {x, y}
   */
  getPixelCoordinates(latLng) {
    const projection = this.map.getProjection();
    const point = projection.fromLatLngToPoint(
      new google.maps.LatLng(latLng.lat || latLng.latitude, latLng.lng || latLng.longitude)
    );
    return { x: point.x, y: point.y };
  }

  /**
   * Calculate clusters
   */
  calculateClusters() {
    const clusters = [];
    const usedMarkers = new Set();

    const currentZoom = this.map.getZoom();
    
    // Skip clustering if zoom is too high
    if (currentZoom > this.maxZoom) {
      this.markers.forEach(marker => {
        marker.setMap(this.map);
      });
      return clusters;
    }

    // Calculate scale based on zoom
    const numTiles = 1 << (28 - currentZoom);
    const scale = numTiles / this.gridSize;

    this.markers.forEach(marker => {
      if (usedMarkers.has(marker)) return;

      const markerPixel = this.getPixelCoordinates(marker.getPosition());
      const gridX = Math.floor(markerPixel.x * scale);
      const gridY = Math.floor(markerPixel.y * scale);

      const cluster = [marker];
      usedMarkers.add(marker);

      // Find nearby markers in the same grid cell
      this.markers.forEach(otherMarker => {
        if (usedMarkers.has(otherMarker)) return;

        const otherPixel = this.getPixelCoordinates(otherMarker.getPosition());
        const otherGridX = Math.floor(otherPixel.x * scale);
        const otherGridY = Math.floor(otherPixel.y * scale);

        if (gridX === otherGridX && gridY === otherGridY) {
          cluster.push(otherMarker);
          usedMarkers.add(otherMarker);
        }
      });

      if (cluster.length >= this.minimumClusterSize) {
        clusters.push(cluster);
      } else {
        cluster.forEach(m => {
          m.setMap(this.map);
        });
      }
    });

    return clusters;
  }

  /**
   * Repaint clusters on map
   */
  repaint() {
    // Clear existing cluster markers
    this.clusterMarkers.forEach(marker => {
      marker.setMap(null);
    });
    this.clusterMarkers = [];

    // Hide all individual markers
    this.markers.forEach(marker => {
      marker.setMap(null);
    });

    // Calculate and render clusters
    const clusters = this.calculateClusters();

    clusters.forEach(cluster => {
      if (cluster.length >= this.minimumClusterSize) {
        // Calculate cluster center
        let totalLat = 0;
        let totalLng = 0;
        
        cluster.forEach(marker => {
          const pos = marker.getPosition();
          totalLat += pos.lat();
          totalLng += pos.lng();
        });

        const clusterCenter = {
          lat: totalLat / cluster.length,
          lng: totalLng / cluster.length
        };

        // Create cluster marker
        const clusterMarker = this.renderer.render({
          count: cluster.length,
          position: clusterCenter
        });

        clusterMarker.setMap(this.map);
        this.clusterMarkers.push(clusterMarker);

        // Expand cluster on click
        clusterMarker.addListener('click', () => {
          const bounds = new google.maps.LatLngBounds();
          cluster.forEach(marker => {
            bounds.extend(marker.getPosition());
          });
          this.map.fitBounds(bounds);
        });
      }
    });
  }

  /**
   * Set options
   * @param {Object} options - Options to set
   */
  setOptions(options) {
    if (options.gridSize !== undefined) this.gridSize = options.gridSize;
    if (options.maxZoom !== undefined) this.maxZoom = options.maxZoom;
    if (options.minimumClusterSize !== undefined) this.minimumClusterSize = options.minimumClusterSize;
    this.repaint();
  }
}

export default MarkerClusterService;
