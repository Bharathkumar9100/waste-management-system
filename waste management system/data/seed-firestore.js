/**
 * Firebase Seed Script
 * Upload sample data to Firestore database
 * 
 * Usage:
 * 1. Install Firebase CLI: npm install -g firebase-tools
 * 2. Initialize: firebase init
 * 3. Deploy functions: firebase deploy --only functions
 * 4. Or manually add data through Firebase Console
 */

import { db } from '../src/js/firebase-config.js';
import { collection, doc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebaselibs/9.23.0/firebase-firestore.js';

/**
 * Seed sample bins data
 */
export async function seedBinsData() {
  const binsData = [
    {
      binId: "BIN001",
      areaName: "Downtown District",
      latitude: 40.7128,
      longitude: -74.0060,
      fillLevel: 45.5,
      temperature: 28.0,
      humidity: 65,
      status: "Half",
      assignedDriver: null,
      currentTask: null
    },
    {
      binId: "BIN002",
      areaName: "Downtown District",
      latitude: 40.7150,
      longitude: -74.0080,
      fillLevel: 85.3,
      temperature: 32.5,
      humidity: 58,
      status: "Full",
      assignedDriver: null,
      currentTask: null
    },
    {
      binId: "BIN003",
      areaName: "Midtown",
      latitude: 40.7580,
      longitude: -73.9855,
      fillLevel: 22.1,
      temperature: 26.0,
      humidity: 72,
      status: "Empty",
      assignedDriver: null,
      currentTask: null
    },
    {
      binId: "BIN004",
      areaName: "Midtown",
      latitude: 40.7614,
      longitude: -73.9776,
      fillLevel: 60.7,
      temperature: 29.5,
      humidity: 61,
      status: "Half",
      assignedDriver: null,
      currentTask: null
    },
    {
      binId: "BIN005",
      areaName: "Upper West Side",
      latitude: 40.7870,
      longitude: -73.9841,
      fillLevel: 92.4,
      temperature: 35.2,
      humidity: 55,
      status: "Full",
      assignedDriver: null,
      currentTask: null
    }
  ];

  try {
    const binsCollection = collection(db, 'bins');
    
    for (const binData of binsData) {
      const docRef = doc(binsCollection);
      await setDoc(docRef, {
        ...binData,
        lastUpdated: serverTimestamp(),
        createdAt: serverTimestamp()
      });
      console.log(`Added bin: ${binData.binId}`);
    }
    
    console.log('Sample bins data seeded successfully!');
  } catch (error) {
    console.error('Error seeding bins data:', error);
  }
}

/**
 * Seed users data
 */
export async function seedUsersData() {
  const usersData = [
    {
      email: "admin@wastemanagement.com",
      name: "Admin User",
      role: "admin"
    },
    {
      email: "driver1@wastemanagement.com",
      name: "John Driver",
      role: "driver"
    },
    {
      email: "driver2@wastemanagement.com",
      name: "Jane Driver",
      role: "driver"
    }
  ];

  try {
    const usersCollection = collection(db, 'users');
    
    for (const userData of usersData) {
      const docRef = doc(usersCollection);
      await setDoc(docRef, {
        ...userData,
        createdAt: serverTimestamp()
      });
      console.log(`Added user: ${userData.email}`);
    }
    
    console.log('Users data seeded successfully!');
  } catch (error) {
    console.error('Error seeding users data:', error);
  }
}

/**
 * Seed all data
 */
export async function seedAllData() {
  console.log('Starting data seeding...');
  await seedBinsData();
  await seedUsersData();
  console.log('Data seeding completed!');
}

// Export for use in Firestore Cloud Functions
export default { seedBinsData, seedUsersData, seedAllData };
