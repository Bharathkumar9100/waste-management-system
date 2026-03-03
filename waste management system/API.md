/**
 * API Documentation
 * Smart Waste Management System
 */

## FirestoreService API

### Real-time Listeners

#### listenToAllBins(callback)
Listen to all bins in real-time (Admin only)
- **Parameters**: 
  - `callback` (Function): Called with array of bins when data updates
- **Returns**: Unsubscribe function
- **Example**:
```javascript
const unsubscribe = FirestoreService.listenToAllBins((bins) => {
  console.log('Bins updated:', bins);
});

// Stop listening
unsubscribe();
```

#### listenToAssignedBins(driverId, callback)
Listen to bins assigned to a specific driver
- **Parameters**:
  - `driverId` (string): Driver's user ID
  - `callback` (Function): Called with array of assigned bins
- **Returns**: Unsubscribe function
- **Example**:
```javascript
FirestoreService.listenToAssignedBins('driver_001', (bins) => {
  console.log('My assigned bins:', bins);
});
```

#### listenToBinsByArea(areaName, callback)
Listen to bins in a specific area
- **Parameters**:
  - `areaName` (string): Area name to filter
  - `callback` (Function): Called with filtered bins
- **Returns**: Unsubscribe function

### CRUD Operations

#### getBinById(binId)
Fetch a specific bin
- **Parameters**:
  - `binId` (string): Bin document ID
- **Returns**: Promise<Object|null>
- **Example**:
```javascript
const bin = await FirestoreService.getBinById('bin_001');
console.log(bin.fillLevel);
```

#### updateBin(binId, updateData)
Update bin information
- **Parameters**:
  - `binId` (string): Bin document ID
  - `updateData` (Object): Data to update
- **Returns**: Promise<void>
- **Example**:
```javascript
await FirestoreService.updateBin('bin_001', {
  fillLevel: 55.5,
  temperature: 28.0
});
```

#### performHealthCheck(binId)
Mark a health check for a bin
- **Parameters**:
  - `binId` (string): Bin document ID
- **Returns**: Promise<void>

### Task Management

#### createCollectionTask(binData)
Create a collection task for a bin
- **Parameters**:
  - `binData` (Object): Bin data including id, areaName, latitude, longitude, fillLevel
- **Returns**: Promise<string> (Task ID)
- **Example**:
```javascript
const taskId = await FirestoreService.createCollectionTask({
  id: 'bin_001',
  binId: 'BIN001',
  areaName: 'Downtown',
  latitude: 40.7128,
  longitude: -74.0060,
  fillLevel: 85.5,
  temperature: 30.0
});
```

#### hasP endingTask(binId)
Check if a pending task exists for a bin
- **Parameters**:
  - `binId` (string): Bin document ID
- **Returns**: Promise<boolean>

#### getPendingTasks()
Get all pending collection tasks
- **Returns**: Promise<Array>
- **Example**:
```javascript
const tasks = await FirestoreService.getPendingTasks();
tasks.forEach(task => {
  console.log(task.binId, task.status);
});
```

#### updateTaskStatus(taskId, newStatus, additionalData)
Update task status
- **Parameters**:
  - `taskId` (string): Task document ID
  - `newStatus` (string): 'pending', 'in-progress', or 'completed'
  - `additionalData` (Object): Optional additional data
- **Returns**: Promise<void>
- **Example**:
```javascript
await FirestoreService.updateTaskStatus('task_001', 'in-progress', {
  assignedDriver: 'driver_001'
});
```

### Data Retrieval

#### getAllAreas()
Get all unique area names
- **Returns**: Promise<Array<string>>

#### getUserRole(userId)
Get user's role
- **Returns**: Promise<string> ('admin' or 'driver')

---

## MapService API

### Initialization

#### initializeMap(elementId, initialCenter)
Initialize the Google Map
- **Parameters**:
  - `elementId` (string): HTML element ID for map container
  - `initialCenter` (Object): Optional {lat, lng}
- **Returns**: google.maps.Map instance
- **Example**:
```javascript
mapService.initializeMap('map', {
  lat: 40.7128,
  lng: -74.0060
});
```

### Marker Management

#### updateMarker(binData, onMarkerClick)
Add or update a marker
- **Parameters**:
  - `binData` (Object): Bin data
  - `onMarkerClick` (Function): Callback for marker clicks
- **Example**:
```javascript
mapService.updateMarker(bin, (action, data) => {
  if (action === 'view-details') {
    showBinDetails(data);
  }
});
```

#### getMarkerColor(binData)
Get marker color based on bin status
- **Parameters**:
  - `binData` (Object): Bin data
- **Returns**: string (Color code)
- **Logic**:
  - Orange (#FFA500): Temperature > 50°C
  - Red (#FF0000): Fill level ≥ 80%
  - Yellow (#FFFF00): Fill level 40-79%
  - Green (#00CC00): Fill level < 40%

#### clearMarkers()
Remove all markers from map
- **Returns**: void

#### getMarkers()
Get all markers
- **Returns**: Map (markers by bin ID)

### Navigation

#### fitBoundsToMarkers()
Fit map view to show all markers
- **Returns**: void

#### centerMapOn(location, zoom)
Center map on specific location
- **Parameters**:
  - `location` (Object): {lat, lng}
  - `zoom` (number): Zoom level (default 15)
- **Returns**: void

### Info Windows

#### showInfoWindow(marker, binData, onActionClick)
Display information window for marker
- **Parameters**:
  - `marker` (google.maps.Marker): The marker
  - `binData` (Object): Bin data
  - `onActionClick` (Function): Callback for button actions

#### closeInfoWindow()
Close the info window
- **Returns**: void

#### formatDate(timestamp)
Format timestamp for display
- **Parameters**:
  - `timestamp` (number|Object): Timestamp
- **Returns**: string (Formatted date)

### Advanced

#### getMarkerCluster()
Get the marker cluster service
- **Returns**: MarkerClusterService

---

## MarkerClusterService API

### Configuration

#### constructor(map, options)
Initialize marker clustering
- **Parameters**:
  - `map` (google.maps.Map): Google Map instance
  - `options` (Object): Configuration options
    - `gridSize` (number): Pixel grid size (default: 50)
    - `maxZoom` (number): Max zoom before unclustering (default: 15)
    - `minimumClusterSize` (number): Min markers to cluster (default: 2)

### Marker Management

#### addMarker(marker)
Add marker to cluster
- **Parameters**:
  - `marker` (google.maps.Marker): Marker to add

#### removeMarker(marker)
Remove marker from cluster
- **Parameters**:
  - `marker` (google.maps.Marker): Marker to remove

#### clearMarkers()
Remove all markers
- **Returns**: void

#### getMarkers()
Get all markers
- **Returns**: Array of markers

### Cluster Control

#### setOptions(options)
Update clustering options
- **Parameters**:
  - `options` (Object): Options to update

#### repaint()
Recalculate and redraw clusters
- **Returns**: void

---

## WasteManagementApp API

### Initialization

#### initialize()
Initialize the application
- Setup authentication
- Initialize map and services
- Load data based on user role

#### async loadBinsData()
Load bins based on user role
- Admin: Load all bins
- Driver: Load assigned bins

### Data Management

#### async createCollectionTask(binData)
Create a collection task
- **Parameters**:
  - `binData` (Object): Bin data

#### async updateStatistics()
Update dashboard statistics
- Calculates totals for each status
- Updates UI elements

### Event Handling

#### handleBinsUpdate(bins)
Called when bins data updates
- Updates all markers
- Recalculates statistics

#### handleMarkerAction(action, binData)
Handle marker click actions
- 'view-details': Show bin details
- 'assign-task': Create collection task

### Filtering

#### applyAreaFilter(areaName)
Filter bins by area
- **Parameters**:
  - `areaName` (string): Area to filter

#### applyStatusFilter(status)
Filter bins by status
- **Parameters**:
  - `status` (string): Status to filter

### Cleanup

#### cleanup()
Cleanup resources
- Unsubscribe from listeners
- Clear intervals

---

## Data Models

### Bin Document
```javascript
{
  binId: string,           // Unique identifier
  areaName: string,        // Geographic area
  latitude: number,        // GPS latitude
  longitude: number,       // GPS longitude
  fillLevel: number,       // 0-100 percentage
  temperature: number,     // Celsius
  humidity: number,        // Percentage (optional)
  status: string,          // Empty, Half, Full, Overheated
  lastUpdated: Timestamp,  // Last sensor reading
  assignedDriver: string,  // Driver user ID (optional)
  currentTask: string,     // Current task ID (optional)
  lastHealthCheck: Timestamp  // Last health check
}
```

### Task Document
```javascript
{
  binId: string,           // Reference to bin ID
  binDocId: string,        // Firestore document ID
  areaName: string,        // Area name
  latitude: number,        // GPS latitude
  longitude: number,       // GPS longitude
  fillLevel: number,       // Fill level when created
  status: string,          // pending, in-progress, completed
  taskType: string,        // collection
  createdAt: Timestamp,    // Creation time
  updatedAt: Timestamp,    // Last update
  assignedDriver: string,  // Assigned driver UID
  priority: string         // high, medium, low
}
```

### User Document
```javascript
{
  email: string,           // User email
  name: string,            // User name
  role: string,            // admin or driver
  createdAt: Timestamp     // Account creation
}
```

---

## Event Listeners

### Map Click Events
```javascript
// Info window button clicks
infoWindow.addEventListener('view-details-btn', (event) => {
  // Handle view details
});

infoWindow.addEventListener('assign-task-btn', (event) => {
  // Handle assign task
});
```

### Filter Changes
```javascript
// Area filter change
areaFilter.addEventListener('change', (event) => {
  const area = event.target.value;
  applyAreaFilter(area);
});

// Status filter change
statusFilter.addEventListener('change', (event) => {
  const status = event.target.value;
  applyStatusFilter(status);
});
```

### Real-time Updates
```javascript
// Automatic updates via Firestore listeners
FirestoreService.listenToAllBins((bins) => {
  // Called whenever bins data changes in Firestore
  handleBinsUpdate(bins);
});
```

---

## Error Handling

All async operations return Promises that may throw errors:

```javascript
try {
  const task = await FirestoreService.createCollectionTask(binData);
  console.log('Task created:', task);
} catch (error) {
  console.error('Failed to create task:', error.message);
  // Show error to user
}
```

Common errors:
- `Permission denied`: Check Firestore security rules
- `Auth error`: User not authenticated
- `Network error`: Check internet connection
- `Invalid data`: Check data format

---

## Best Practices

1. **Always unsubscribe from listeners**:
```javascript
const unsubscribe = FirestoreService.listenToAllBins(callback);
// Later...
unsubscribe();
```

2. **Handle errors in real-time listeners**:
```javascript
onSnapshot(query, (snapshot) => {
  // Handle data
}, (error) => {
  console.error('Listener error:', error);
});
```

3. **Batch updates when possible**:
```javascript
// Good: Single update call
FirestoreService.updateBin(id, {fillLevel: 50, temperature: 28});

// Avoid: Multiple calls
await FirestoreService.updateBin(id, {fillLevel: 50});
await FirestoreService.updateBin(id, {temperature: 28});
```

4. **Cache frequently accessed data**:
```javascript
// Store bins in memory after initial load
const binsCache = new Map();
onSnapshot(query, (snapshot) => {
  snapshot.docs.forEach(doc => {
    binsCache.set(doc.id, doc.data());
  });
});
```

5. **Optimize marker updates**:
```javascript
// Only update markers that changed
const changedBins = compareWithPrevious(currentBins);
changedBins.forEach(bin => {
  mapService.updateMarker(bin, callback);
});
```

---

For more information, see README.md and SETUP.md
