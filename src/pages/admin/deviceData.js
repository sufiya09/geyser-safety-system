
import {
  collection,
  collectionGroup,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

import { auth, db } from "../../firebase";

// Convert Firestore data into a format used by DeviceManagement.jsx
const formatDevice = (snapshot, ownerData = {}) => {
  const data = snapshot.data();

  const rawStatus = String(data.status || "").toLowerCase();

  return {
    id: snapshot.id,
    firestorePath: snapshot.ref.path,
    ownerUid: snapshot.ref.parent.parent?.id,

    serialNumber: data.serialNumber || snapshot.id,
    name: data["geyser name"] || data.name || "Unnamed Geyser",
    company: data.company || data.brand || "—",
    owner: ownerData.name || ownerData.email || "Unknown User",
    location: data.location || "—",
    model: data.model || data.capacity || "—",

    temperature: Number(data.temperature || 0),
    pressure: Number(data.pressure || 0),

    status:
      rawStatus === "on" || rawStatus === "online"
        ? "Online"
        : rawStatus === "off" || rawStatus === "offline"
        ? "Offline"
        : "Unknown",

    health: data.safetyStatus || data.health || "Unknown",
    safetyStatus: data.safetyStatus || "Unknown",

    lastSeen: data.lastSeen || "—",
    installedOn: data.installedOn || "—",
    alerts: Number(data.alerts || 0),
  };
};

// Get all geysers registered by all users
export const getDevices = async () => {
  if (!auth.currentUser) {
    throw new Error("Please log in to view devices.");
  }

  const devicesSnapshot = await getDocs(
    collectionGroup(db, "my geyser")
  );

  const devices = await Promise.all(
    devicesSnapshot.docs.map(async (deviceDoc) => {
      const ownerRef = deviceDoc.ref.parent.parent;

      let ownerData = {};

      if (ownerRef) {
        const ownerSnapshot = await getDoc(ownerRef);

        if (ownerSnapshot.exists()) {
          ownerData = ownerSnapshot.data();
        }
      }

      return formatDevice(deviceDoc, ownerData);
    })
  );

  return devices;
};

// Get one device by its Firestore document ID
export const getDeviceById = async (id) => {
  const allDevices = await getDevices();

  return allDevices.find((device) => device.id === id) || null;
};

// Add a device under the currently logged-in admin account
export const addDevice = async (deviceData) => {
  if (!auth.currentUser) {
    throw new Error("Please log in before adding a device.");
  }

  const deviceCollection = collection(
    db,
    "users",
    auth.currentUser.uid,
    "my geyser"
  );

  const newDevice = {
    brand: deviceData.company || deviceData.brand || "",
    capacity: deviceData.capacity || "",
    "geyser name": deviceData.name || "",
    location: deviceData.location || "",
    status: deviceData.status || "on",
    temperature: Number(deviceData.temperature || 0),
  };

  const result = await addDoc(deviceCollection, newDevice);

  return {
    id: result.id,
    firestorePath: result.path,
    ...deviceData,
  };
};

// Update an existing device
export const updateDevice = async (device, updates) => {
  if (!auth.currentUser) {
    throw new Error("Please log in before updating a device.");
  }

  const deviceRef = device.firestorePath
    ? doc(db, device.firestorePath)
    : doc(
        db,
        "users",
        auth.currentUser.uid,
        "my geyser",
        device.id
      );

  const updatedData = {};

  if (updates.name !== undefined) {
    updatedData["geyser name"] = updates.name;
  }

  if (updates.company !== undefined) {
    updatedData.brand = updates.company;
  }

  if (updates.location !== undefined) {
    updatedData.location = updates.location;
  }

  if (updates.temperature !== undefined) {
    updatedData.temperature = Number(updates.temperature);
  }

  if (updates.status !== undefined) {
    updatedData.status =
      updates.status === "Online" ? "on" : "off";
  }

  await updateDoc(deviceRef, updatedData);

  return {
    ...device,
    ...updates,
  };
};

// Delete an existing device
export const deleteDevice = async (device) => {
  if (!auth.currentUser) {
    throw new Error("Please log in before deleting a device.");
  }

  const deviceRef = device.firestorePath
    ? doc(db, device.firestorePath)
    : doc(
        db,
        "users",
        auth.currentUser.uid,
        "my geyser",
        device.id
      );

  await deleteDoc(deviceRef);

  return true;
};
