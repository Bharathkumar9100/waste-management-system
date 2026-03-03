# Smart Waste Management System

A real-time municipal garbage monitoring website using Google Maps and Firebase Firestore. The system tracks waste bins across multiple areas, monitors fill levels and temperature, and automatically creates collection tasks when needed.

## Features

### Core Features
- **Real-time Monitoring**: Live bin status updates using Firebase Firestore onSnapshot listeners
- **Interactive Map**: Google Maps API with custom markers for each bin
- **Smart Marker Colors**:
  - 🟢 Green: Fill level < 40%
  - 🟡 Yellow: Fill level 40-79%
  - 🔴 Red: Fill level ≥ 80%
  - 🟠 Orange: Temperature exceeds threshold
- **Advanced Clustering**: Optimized marker clustering for 100+ bins
- **Role-Based Access**:
  - Admin: View all bins
  - Driver: View only assigned bins
- **Automatic Task Creation**: Tasks auto-generated when fill level reaches 80%
- **Smart Markers**: Click markers to view detailed information
- **Area Filtering**: Filter bins by area name
- **Statistics Dashboard**: Real-time statistics on bin status

### Data Monitoring
Each bin tracks:
- `binId`: Unique identifier
- `areaName`: Geographic area
- `latitude` & `longitude`: GPS coordinates
- `fillLevel`: Percentage (0-100)
- `temperature`: Current temperature
- `status`: Empty, Half, Full, Overheated
- `lastUpdated`: Timestamp
- `humidity`: Air humidity percentage (optional)

## Project Structure

```
waste-management-system/
├── index.html                 # Main application page
├── README.md                  # Documentation
├── src/
│   ├── js/
│   │   ├── firebase-config.js     # Firebase initialization
│   │   ├── firestore-service.js   # Firestore operations
│   │   ├── map-service.js         # Google Maps handling
│   │   ├── marker-cluster.js      # Marker clustering logic
│   │   └── app.js                 # Main application
│   └── css/
│       └── styles.css             # Styling
└── data/
    └── sample-bins.json           # Sample bin data
```

## Installation & Setup

### 1. Firebase Configuration

Update `src/js/firebase-config.js` with your Firebase credentials:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

Get these details from Firebase Console:
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click on settings icon → Project settings
4. Copy Web API credentials

### 2. Google Maps API Key

Update the Google Maps script tag in `index.html`:

```html
<script async
    src="https://maps.googleapis.com/maps/api/js?key=YOUR_GOOGLE_MAPS_API_KEY&libraries=marker">
</script>
```

To get a Google Maps API key:
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Maps JavaScript API
4. Create an API key (Credentials → Create Credentials → API Key)

### 3. Firebase Firestore Setup

Create the following collections in Firestore:

#### Collection: `bins`
```
{
  binId: "BIN001",
  areaName: "Downtown",
  latitude: 40.7128,
  longitude: -74.0060,
  fillLevel: 45.5,
  temperature: 28.0,
  status: "Half",
  lastUpdated: Timestamp,
  humidity: 65,
  assignedDriver: "driver_id",
  currentTask: "task_id",
  lastHealthCheck: Timestamp
}
```

#### Collection: `tasks`
```
{
  binId: "BIN001",
  binDocId: "doc_id",
  areaName: "Downtown",
  latitude: 40.7128,
  longitude: -74.0060,
  fillLevel: 85.0,
  status: "pending",  // pending, in-progress, completed
  taskType: "collection",
  createdAt: Timestamp,
  updatedAt: Timestamp,
  assignedDriver: null,
  priority: "high"
}
```

#### Collection: `users`
```
{
  role: "admin",  // admin or driver
  email: "user@example.com",
  name: "John Doe",
  createdAt: Timestamp
}
```

### 4. Load Sample Data

Use the sample data in `data/sample-bins.json` to populate your Firestore database:

```javascript
// In Firebase Console:
// Go to Firestore → Collection → bins → Add Document
// Paste sample data for each bin
```

## Usage

### Running the Application

1. Host the files on a web server (local or cloud)
2. Open `index.html` in a web browser
3. Log in with Firebase authentication
4. View real-time bin data on the map

### Admin Features
- View all bins on map
- Click markers for detailed information
- Create collection tasks manually
- Perform health checks on bins
- Filter bins by area or status
- View statistics

### Driver Features
- View only assigned bins
- Accept collection tasks
- Update task status
- View bin details

## Configuration

Edit the configuration in `src/js/app.js`:

```javascript
this.config = {
  temperatureThreshold: 50,      // Celsius
  fillLevelThreshold: 80,        // Percentage
  taskCheckInterval: 30000,      // 30 seconds
  markerUpdateInterval: 5000     // 5 seconds
};
```

## Key Components

### Firebase Config (`firebase-config.js`)
- Initializes Firebase app
- Sets up Firestore database connection
- Configures authentication

### Firestore Service (`firestore-service.js`)
- `listenToAllBins()`: Real-time listener for admin
- `listenToAssignedBins()`: Real-time listener for drivers
- `createCollectionTask()`: Auto-create tasks
- `getBinById()`: Fetch specific bin data
- `updateBin()`: Update bin information
- `getUserRole()`: Get user role from database

### Map Service (`map-service.js`)
- `initializeMap()`: Initialize Google Map
- `updateMarker()`: Add/update markers
- `getMarkerColor()`: Determine marker color logic
- `showInfoWindow()`: Display bin info
- `fitBoundsToMarkers()`: Auto-fit view to all markers

### Marker Cluster (`marker-cluster.js`)
- Advanced clustering for 100+ markers
- Custom cluster styling
- Dynamic grid-based clustering
- Zoom-aware clustering

### Main App (`app.js`)
- Application initialization
- Real-time data synchronization
- Event handling
- Statistics calculation
- Task automation

## Features in Detail

### Real-time Updates
The system uses Firestore's `onSnapshot` listener to receive instant updates:

```javascript
onSnapshot(collection, (snapshot) => {
  // Update markers when data changes
});
```

### Automatic Task Creation
When a bin reaches 80% capacity, a collection task is automatically created:

```javascript
if (fillLevel >= 80) {
  createCollectionTask(binData);
}
```

### Marker Clustering
Markers are automatically clustered based on:
- Zoom level
- Grid size (50px by default)
- Minimum cluster size (2+ markers)
- Custom clustering renderer

### Responsive Design
- Mobile-friendly layout
- Responsive sidebar
- Touch-friendly controls
- Works on desktop, tablet, and mobile

## API Usage

### Firestore Real-time Listener
```javascript
// Listen to all bins
FirestoreService.listenToAllBins((bins) => {
  console.log('Updated bins:', bins);
});

// Listen to filtered bins
FirestoreService.listenToAssignedBins(driverId, (bins) => {
  console.log('Driver bins:', bins);
});
```

### Marker Operations
```javascript
// Update marker on map
mapService.updateMarker(binData, (action, data) => {
  console.log('Action:', action, 'Data:', data);
});

// Fit all markers in view
mapService.fitBoundsToMarkers();

// Center map on location
mapService.centerMapOn({lat: 40.7128, lng: -74.0060}, 15);
```

### Task Management
```javascript
// Create task
FirestoreService.createCollectionTask(binData);

// Update task status
FirestoreService.updateTaskStatus(taskId, 'completed');

// Get pending tasks
const tasks = await FirestoreService.getPendingTasks();
```

## Performance Optimization

1. **Marker Clustering**: Reduces rendering overhead
2. **Firestore Listeners**: Only listen to needed data
3. **Lazy Loading**: Load areas on demand
4. **Debouncing**: Prevent rapid updates
5. **Efficient Queries**: Filter before display

## Security Considerations

1. Implement Firestore security rules:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /bins/{document=**} {
      allow read: if request.auth != null;
      allow write: if request.auth.token.admin == true;
    }
    match /tasks/{document=**} {
      allow read: if request.auth != null;
      allow write: if request.auth.token.admin == true;
    }
    match /users/{uid} {
      allow read: if request.auth.uid == uid;
      allow write: if request.auth.uid == uid;
    }
  }
}
```

2. Validate user roles server-side
3. Use HTTPS only
4. Store API keys securely
5. Implement rate limiting

## Troubleshooting

### Map Not Showing
- Check Google Maps API key is valid
- Verify API key has Maps JavaScript API enabled
- Check browser console for errors

### Bins Not Appearing
- Verify Firebase credentials
- Check Firestore database has data
- Ensure latitude/longitude are valid numbers
- Check network connectivity

### Clustering Issues
- Adjust grid size in `marker-cluster.js`
- Check minimum cluster size setting
- Verify zoom level interactions

## Future Enhancements

- [ ] Route optimization for drivers
- [ ] Mobile app for drivers
- [ ] SMS notifications for full bins
- [ ] Historical data analytics
- [ ] Predictive fill level forecasting
- [ ] Multiple language support
- [ ] Advanced reporting features
- [ ] Integration with IoT sensors
- [ ] Real-time notifications
- [ ] Export data functionality

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT License - Feel free to use this project

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review Firestore security rules
3. Verify API credentials
4. Check browser console for errors

## Demo Data

The system includes sample bin data for testing. Update the sample data with your real bin locations and sensors.

---

**Version**: 1.0.0  
**Last Updated**: February 2026

For more information about Firebase: https://firebase.google.com/docs  
For more information about Google Maps API: https://developers.google.com/maps
