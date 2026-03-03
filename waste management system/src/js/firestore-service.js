/**
 * Firestore Service
 * Handles all Firestore real-time listeners and database operations
 */

import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  serverTimestamp,
  updateDoc,
  doc,
  getDoc,
  getDocs
} from 'https://www.gstatic.com/firebaselibs/9.23.0/firebase-firestore.js';

import { db } from './firebase-config.js';

class FirestoreService {
  /**
   * Listen to all bins in real-time (Admin view)
   * @param {Function} callback - Callback function when bins data updates
   * @returns {Function} Unsubscribe function
   */
  static listenToAllBins(callback) {
    const binsCollection = collection(db, 'bins');
    
    return onSnapshot(binsCollection, (snapshot) => {
      const binsData = [];
      snapshot.forEach((doc) => {
        binsData.push({
          id: doc.id,
          ...doc.data()
        });
      });
      callback(binsData);
    }, (error) => {
      console.error('Error listening to bins:', error);
    });
  }

  /**
   * Listen to assigned bins for a specific driver
   * @param {string} driverId - The driver's user ID
   * @param {Function} callback - Callback function when bins data updates
   * @returns {Function} Unsubscribe function
   */
  static listenToAssignedBins(driverId, callback) {
    const binsCollection = collection(db, 'bins');
    const q = query(binsCollection, where('assignedDriver', '==', driverId));
    
    return onSnapshot(q, (snapshot) => {
      const binsData = [];
      snapshot.forEach((doc) => {
        binsData.push({
          id: doc.id,
          ...doc.data()
        });
      });
      callback(binsData);
    }, (error) => {
      console.error('Error listening to assigned bins:', error);
    });
  }

  /**
   * Listen to bins by area
   * @param {string} areaName - Area name to filter
   * @param {Function} callback - Callback function when bins data updates
   * @returns {Function} Unsubscribe function
   */
  static listenToBinsByArea(areaName, callback) {
    const binsCollection = collection(db, 'bins');
    const q = query(binsCollection, where('areaName', '==', areaName));
    
    return onSnapshot(q, (snapshot) => {
      const binsData = [];
      snapshot.forEach((doc) => {
        binsData.push({
          id: doc.id,
          ...doc.data()
        });
      });
      callback(binsData);
    }, (error) => {
      console.error('Error listening to bins by area:', error);
    });
  }

  /**
   * Get bin details by ID
   * @param {string} binId - The bin document ID
   * @returns {Promise<Object>} Bin data
   */
  static async getBinById(binId) {
    try {
      const binDoc = await getDoc(doc(db, 'bins', binId));
      if (binDoc.exists()) {
        return {
          id: binDoc.id,
          ...binDoc.data()
        };
      }
      return null;
    } catch (error) {
      console.error('Error getting bin:', error);
      return null;
    }
  }

  /**
   * Create a collection task when bin reaches 80% capacity
   * @param {Object} binData - Bin data object
   * @returns {Promise<string>} Task document ID
   */
  static async createCollectionTask(binData) {
    try {
      const taskRef = await addDoc(collection(db, 'tasks'), {
        binId: binData.id,
        binDocId: binData.id,
        areaName: binData.areaName,
        latitude: binData.latitude,
        longitude: binData.longitude,
        fillLevel: binData.fillLevel,
        status: 'pending', // pending, in-progress, completed
        taskType: 'collection',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        assignedDriver: null,
        priority: binData.fillLevel >= 90 ? 'high' : 'medium'
      });

      // Update bin with task reference
      await updateDoc(doc(db, 'bins', binData.id), {
        currentTask: taskRef.id,
        taskCreatedAt: serverTimestamp()
      });

      console.log('Collection task created:', taskRef.id);
      return taskRef.id;
    } catch (error) {
      console.error('Error creating collection task:', error);
      return null;
    }
  }

  /**
   * Check if task already exists for a bin
   * @param {string} binId - Bin ID
   * @returns {Promise<boolean>} True if pending task exists
   */
  static async hasPendingTask(binId) {
    try {
      const tasksCollection = collection(db, 'tasks');
      const q = query(
        tasksCollection,
        where('binDocId', '==', binId),
        where('status', '==', 'pending')
      );
      
      const snapshot = await getDocs(q);
      return !snapshot.empty;
    } catch (error) {
      console.error('Error checking pending tasks:', error);
      return false;
    }
  }

  /**
   * Update bin data
   * @param {string} binId - Bin document ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<void>}
   */
  static async updateBin(binId, updateData) {
    try {
      await updateDoc(doc(db, 'bins', binId), {
        ...updateData,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating bin:', error);
    }
  }

  /**
   * Get all pending tasks
   * @returns {Promise<Array>} Array of pending tasks
   */
  static async getPendingTasks() {
    try {
      const tasksCollection = collection(db, 'tasks');
      const q = query(tasksCollection, where('status', '==', 'pending'));
      
      const snapshot = await getDocs(q);
      const tasks = [];
      snapshot.forEach((doc) => {
        tasks.push({
          id: doc.id,
          ...doc.data()
        });
      });
      return tasks;
    } catch (error) {
      console.error('Error getting pending tasks:', error);
      return [];
    }
  }

  /**
   * Update task status
   * @param {string} taskId - Task document ID
   * @param {string} newStatus - New status (pending, in-progress, completed)
   * @param {Object} additionalData - Additional data to update
   * @returns {Promise<void>}
   */
  static async updateTaskStatus(taskId, newStatus, additionalData = {}) {
    try {
      await updateDoc(doc(db, 'tasks', taskId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
        ...additionalData
      });
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  }

  /**
   * Get all areas
   * @returns {Promise<Array>} Array of unique area names
   */
  static async getAllAreas() {
    try {
      const binsCollection = collection(db, 'bins');
      const snapshot = await getDocs(binsCollection);
      const areas = new Set();
      
      snapshot.forEach((doc) => {
        if (doc.data().areaName) {
          areas.add(doc.data().areaName);
        }
      });
      
      return Array.from(areas);
    } catch (error) {
      console.error('Error getting areas:', error);
      return [];
    }
  }

  /**
   * Get user role
   * @param {string} userId - User ID
   * @returns {Promise<string>} User role (admin or driver)
   */
  static async getUserRole(userId) {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        return userDoc.data().role || 'driver';
      }
      return 'driver'; // Default role
    } catch (error) {
      console.error('Error getting user role:', error);
      return 'driver';
    }
  }

  /**
   * Perform health check on bin
   * @param {string} binId - Bin ID
   * @returns {Promise<void>}
   */
  static async performHealthCheck(binId) {
    try {
      await updateDoc(doc(db, 'bins', binId), {
        lastHealthCheck: serverTimestamp(),
        status: 'Active'
      });
    } catch (error) {
      console.error('Error performing health check:', error);
    }
  }
}

export default FirestoreService;
