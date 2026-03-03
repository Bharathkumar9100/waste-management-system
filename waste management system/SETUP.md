# Setup Instructions

## Prerequisites

Before starting, ensure you have:
- A Google account
- A project deployed on Firebase
- Node.js installed (optional, for deployment)
- A web server or localhost setup

## Step 1: Firebase Project Setup

### 1.1 Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Enter project name: `waste-management-system`
4. Follow the setup wizard
5. Select "Use the default settings for this region"
6. Create the project

### 1.2 Enable Firestore Database

1. In Firebase Console, go to **Build** → **Firestore Database**
2. Click "Create Database"
3. Select testing mode (for development)
4. Choose your region
5. Create database

### 1.3 Enable Authentication

1. In Firebase Console, go to **Build** → **Authentication**
2. Click "Get Started"
3. Enable "Email/Password" sign-in method
4. Add test users or use Google Sign-in

### 1.4 Get Firebase Web Config

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Under "Your apps", select or create Web app
3. Copy the Firebase config object
4. Paste it in `src/js/firebase-config.js`

Example:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC...",
  authDomain: "waste-management-abc123.firebaseapp.com",
  projectId: "waste-management-abc123",
  storageBucket: "waste-management-abc123.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

## Step 2: Google Maps API Setup

### 2.1 Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project: `waste-management-system`
3. Enable billing (required for Maps API)

### 2.2 Enable Maps JavaScript API

1. Go to **APIs & Services** → **Library**
2. Search for "Maps JavaScript API"
3. Click on it and press "Enable"

### 2.3 Get API Key

1. Go to **APIs & Services** → **Credentials**
2. Click "Create Credentials" → "API Key"
3. Copy the API key
4. Update `index.html`:

```html
<script async
    src="https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY_HERE&libraries=marker">
</script>
```

### 2.4 Restrict API Key (Recommended)

1. In Credentials page, click your API key
2. Go to "Application restrictions"
3. Select "HTTP referrers (web sites)"
4. Add your domain(s)

## Step 3: Firestore Database Structure

Create the following collections and documents:

### 3.1 Create `bins` Collection

1. In Firestore, click "Create collection"
2. Name: `bins`
3. Add first document with sample data:

```
Document ID: (auto-generated)
{
  binId: "BIN001",
  areaName: "Downtown District",
  latitude: 40.7128,
  longitude: -74.0060,
  fillLevel: 45.5,
  temperature: 28.0,
  humidity: 65,
  status: "Half",
  lastUpdated: (server timestamp),
  assignedDriver: (null),
  currentTask: (null)
}
```

4. Add more bins using `data/sample-bins.json`

### 3.2 Create `tasks` Collection

1. Create collection: `tasks`
2. This will be auto-populated by the app when bins reach 80% capacity

Sample task document:
```
{
  binId: "BIN001",
  binDocId: "doc_id",
  areaName: "Downtown",
  latitude: 40.7128,
  longitude: -74.0060,
  fillLevel: 85.0,
  status: "pending",
  taskType: "collection",
  createdAt: (server timestamp),
  updatedAt: (server timestamp),
  assignedDriver: (null),
  priority: "high"
}
```

### 3.3 Create `users` Collection

1. Create collection: `users`
2. Add user documents:

Admin user:
```
Document ID: admin_001
{
  email: "admin@wastemanagement.com",
  name: "Admin User",
  role: "admin",
  createdAt: (server timestamp)
}
```

Driver users:
```
Document ID: driver_001
{
  email: "driver1@wastemanagement.com",
  name: "John Driver",
  role: "driver",
  createdAt: (server timestamp)
}
```

## Step 4: Firestore Security Rules

Update Firestore security rules:

1. In Firestore, go to **Rules** tab
2. Replace with:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Bins collection
    match /bins/{binId} {
      allow read: if request.auth != null;
      allow write: if request.auth.token.admin == true;
      allow create: if request.auth.token.admin == true;
      allow update: if request.auth.token.admin == true;
    }

    // Tasks collection
    match /tasks/{taskId} {
      allow read: if request.auth != null;
      allow write: if request.auth.token.admin == true;
      allow create: if request.auth.token.admin == true;
      allow update: if request.auth != null &&
                       (request.auth.token.admin == true ||
                        resource.data.assignedDriver == request.auth.uid);
    }

    // Users collection
    match /users/{userId} {
      allow read: if request.auth.uid == userId;
      allow write: if request.auth.uid == userId;
      allow create: if request.auth.uid == userId;
    }

    // Default deny
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

3. Publish rules

## Step 5: Upload Sample Data

### Option A: Manual Upload

1. Use `data/sample-bins.json`
2. In Firestore Console, manually add each bin
3. Copy data from JSON and paste in Firestore

### Option B: Use Firebase Functions (Advanced)

1. Create Cloud Function to seed data
2. Deploy using Firebase CLI
3. Call function to populate database

## Step 6: Host the Application

### Option A: Local Development

1. Install a simple HTTP server:
```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx http-server

# Using PHP
php -S localhost:8000
```

2. Visit: `http://localhost:8000`

### Option B: Firebase Hosting

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Initialize project:
```bash
firebase init hosting
```

3. Deploy:
```bash
firebase deploy
```

### Option C: Other Hosting Platforms

- Netlify
- Vercel
- GitHub Pages
- AWS S3 + CloudFront
- Google Cloud Storage

## Step 7: Test the Application

1. Open the application in browser
2. Log in with test credentials
3. View bins on map
4. Click markers to see details
5. Create sample tasks
6. Monitor real-time updates

## Firestore Cloud Functions (Optional)

For advanced features, create Cloud Functions:

### Example: Auto Cleanup Completed Tasks

```javascript
exports.cleanupCompletedTasks = functions.pubsub
  .schedule('every 24 hours')
  .onRun(async (context) => {
    const db = admin.firestore();
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const snapshot = await db.collection('tasks')
      .where('status', '==', 'completed')
      .where('updatedAt', '<', cutoff)
      .get();
    
    const batch = db.batch();
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });
    
    await batch.commit();
  });
```

## Environment Variables

Create `.env` file (for production):

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_GOOGLE_MAPS_API_KEY=your_maps_key
```

## Troubleshooting

### Issue: "Map not showing"
- Check API key is valid
- Verify Maps JavaScript API is enabled
- Check browser console for errors

### Issue: "Bins not loading"
- Verify Firebase credentials
- Check Firestore has collections
- Ensure latitude/longitude are numbers
- Check network in browser DevTools

### Issue: "Authentication fails"
- Enable Email/Password in Firebase Auth
- Create test users in Firebase Console
- Check security rules allow reads

### Issue: "Real-time updates not working"
- Verify onSnapshot listeners are active
- Check network connection
- Review Firestore rules
- Check browser console for errors

## Security Checklist

- [ ] Firebase credentials in secure location
- [ ] API keys restricted to your domain
- [ ] Firestore security rules configured
- [ ] HTTPS enabled
- [ ] No sensitive data in frontend code
- [ ] Rate limiting enabled
- [ ] Regular security audits

## Performance Tips

1. **Optimize Markers**: Use clustering for 100+ bins
2. **Lazy Load**: Only fetch visible data
3. **Debounce**: Limit update frequency
4. **Index Queries**: Create Firestore indexes for filters
5. **Cache**: Cache frequently accessed data

## Next Steps

1. Add more sample bins
2. Test with real sensors
3. Create driver assignment interface
4. Add route optimization
5. Setup notifications
6. Create admin dashboard
7. Add historical analytics

## Support Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Google Maps API Docs](https://developers.google.com/maps/documentation)
- [Firestore Best Practices](https://firebase.google.com/docs/firestore/best-practices)

---

For questions or issues, refer to the main README.md file.
