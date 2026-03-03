# Quick Start Guide

## 5-Minute Setup

### 1. Get Your Credentials

**Firebase:**
- Go to [Firebase Console](https://console.firebase.google.com/)
- Copy your Web SDK config

**Google Maps:**
- Go to [Google Cloud Console](https://console.cloud.google.com/)
- Enable Maps JavaScript API
- Get your API key

### 2. Update Configuration

Update `src/js/firebase-config.js`:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

Update `index.html` Google Maps script:
```html
<script async src="https://maps.googleapis.com/maps/api/js?key=YOUR_MAPS_KEY&libraries=marker"></script>
```

### 3. Setup Firestore

1. Create Firestore database in Firebase Console
2. Create these collections:
   - `bins` (see SETUP.md for schema)
   - `tasks`
   - `users`

3. Copy security rules from `firestore-rules.txt`:
   - Go to Firebase Console → Firestore → Rules
   - Paste the rules
   - Publish

4. Add sample data from `data/sample-bins.json`

### 4. Run Locally

```bash
# Option 1: Using Python
python -m http.server 8000

# Option 2: Using Node.js
npx http-server

# Option 3: Using npm script
npm install
npm start
```

Visit `http://localhost:8000`

## Key Files

| File | Purpose |
|------|---------|
| `index.html` | Main page |
| `src/js/firebase-config.js` | Firebase credentials |
| `src/js/app.js` | Main application |
| `src/js/map-service.js` | Map functionality |
| `src/js/firestore-service.js` | Database operations |
| `src/js/marker-cluster.js` | Marker clustering |
| `src/css/styles.css` | Styling |

## First Run Checklist

- [ ] Firebase credentials added
- [ ] Google Maps API key added
- [ ] Firestore collections created
- [ ] Sample data loaded
- [ ] Security rules deployed
- [ ] Running on localhost
- [ ] Can see bins on map
- [ ] Can click markers
- [ ] Can create tasks

## Common Tasks

### Add More Bins

1. Go to Firebase Console → Firestore → `bins` collection
2. Click "Add document"
3. Copy format from `data/sample-bins.json`
4. Fill in your data
5. Save

### See Real-time Updates

1. Open app in browser
2. Open second browser tab with same page
3. Update a bin in Firebase Console
4. Watch both tabs update instantly

### Test Role-Based Access

1. Create admin user document
2. Create driver user document
3. Test both roles in app
4. Verify correct data shown for each

### Debug Issues

1. Open browser DevTools (F12)
2. Check Console tab for errors
3. Check Network tab for API calls
4. Check Application tab for stored data

## Production Deployment

### Firebase Hosting

```bash
npm install -g firebase-tools
firebase init hosting
firebase deploy
```

### Other Services

- **Netlify**: Drag and drop `src` folder
- **Vercel**: Connect Git repository
- **AWS S3**: Upload to bucket
- **Google Cloud Storage**: Upload files

## Monitoring

### Check Real-time Connections

```javascript
// In browser console
FirestoreService.listenToAllBins((bins) => {
  console.log('Updated:', bins);
});
```

### View Firestore Activity

Go to Firebase Console → Firestore → Monitoring

### Check API Quota

Go to Google Cloud Console → Quotas and System Limits

## Troubleshooting

| Problem | Solution |
|---------|----------|
| No bins showing | Check coordinates are valid numbers |
| Map not rendering | Verify API key and quota |
| Live updates not working | Check Firestore listeners in console |
| Clusters too large | Adjust gridSize in `marker-cluster.js` |

## Next Steps

1. Add authentication login page
2. Create admin dashboard
3. Implement driver assignment
4. Add push notifications
5. Setup mobile app
6. Optimize performance

## Resources

- [Firebase Docs](https://firebase.google.com/docs)
- [Google Maps Guide](https://developers.google.com/maps)
- [Firestore Best Practices](https://firebase.google.com/docs/firestore/best-practices)
- [Real-world Examples](https://github.com/firebase/quickstart-js)

## Support

Check README.md for detailed documentation and API.md for complete API reference.

---

**You're ready!** Start with the 5-minute setup above and refer to SETUP.md for advanced configuration.
