
import {
  collection,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../../firebase";

// ========================================
// WAIT FOR FIREBASE LOGIN
// ========================================

const checkLogin = () => {
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        unsubscribe();

        if (user) {
          resolve(user);
        } else {
          reject(
            new Error("Please log in to manage devices.")
          );
        }
      },
      (error) => {
        unsubscribe();
        reject(error);
      }
    );
  });
};

// ========================================
// FORMAT GEYSER DATA
// ========================================

const formatDevice = (snapshot, ownerData = {}) => {
  const data = snapshot.data();

  const rawStatus = String(data.status || "").toLowerCase();

  return {
    id: snapshot.id,
    firestorePath: snapshot.ref.path,
    ownerUid: snapshot.ref.parent.parent?.id,

    serialNumber: data.serialNumber || snapshot.id,

    name:
      data["geyser name"] ||
      data.geyserName ||
      data.name ||
      "Unnamed Geyser",

    company:
      data.company ||
      data.brand ||
      "—",

    owner:
      ownerData.name ||
      ownerData.displayName ||
      ownerData.email ||
      "Unknown User",

    ownerEmail: ownerData.email || "—",

    location: data.location || "—",

    model:
      data.model ||
      data.capacity ||
      "—",

    temperature: Number(data.temperature || 0),

    pressure: Number(data.pressure || 0),

    status:
      rawStatus === "on" || rawStatus === "online"
        ? "Online"
        : rawStatus === "off" || rawStatus === "offline"
        ? "Offline"
        : "Unknown",

    health:
      data.safetyStatus ||
      data.health ||
      "Unknown",

    safetyStatus: data.safetyStatus || "Unknown",

    lastSeen: data.lastSeen || "—",

    installedOn: data.installedOn || "—",

    alerts: Number(data.alerts || 0),
  };
};

// ========================================
// VALIDATE GEYSER REFERENCE
// ========================================

const getDeviceReference = (device) => {
  if (!device?.id || !device?.ownerUid) {
    throw new Error("Invalid device information.");
  }

  if (device.firestorePath) {
    const parts = device.firestorePath.split("/");

    if (
      parts.length !== 4 ||
      parts[0] !== "users" ||
      parts[1] !== device.ownerUid ||
      parts[2] !== "geysers" ||
      parts[3] !== device.id
    ) {
      throw new Error("Invalid geyser document path.");
    }

    return doc(db, device.firestorePath);
  }

  return doc(
    db,
    "users",
    device.ownerUid,
    "geysers",
    device.id
  );
};

// ========================================
// GET ALL USERS' GEYSERS
// ========================================

export const getDevices = async () => {
  await checkLogin();

  // Read all user documents
  const usersSnapshot = await getDocs(
    collection(db, "users")
  );

  const devices = [];

  // Read each user's geyser collection
  for (const userDoc of usersSnapshot.docs) {
    const ownerData = userDoc.data();

    const geysersSnapshot = await getDocs(
      collection(
        db,
        "users",
        userDoc.id,
        "geysers"
      )
    );

    geysersSnapshot.docs.forEach((geyserDoc) => {
      devices.push(
        formatDevice(geyserDoc, ownerData)
      );
    });
  }

  return devices;
};

// ========================================
// GET ONE GEYSER
// ========================================

export const getDeviceById = async (id, ownerUid = null) => {
  await checkLogin();

  const allDevices = await getDevices();

  return (
    allDevices.find(
      (device) =>
        device.id === id &&
        (!ownerUid || device.ownerUid === ownerUid)
    ) || null
  );
};

// ========================================
// ADMIN MANUAL ADDITION DISABLED
// ========================================

export const addDevice = async () => {
  throw new Error(
    "Manual device registration is disabled. Users must register their own geysers."
  );
};

// ========================================
// UPDATE GEYSER
// ========================================

export const updateDevice = async (device, updates) => {
  await checkLogin();

  if (!updates || Object.keys(updates).length === 0) {
    throw new Error("No changes were provided.");
  }

  const deviceRef = getDeviceReference(device);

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
    const temperature = Number(updates.temperature);

    if (!Number.isFinite(temperature)) {
      throw new Error("Invalid temperature value.");
    }

    updatedData.temperature = temperature;
  }

  if (updates.status !== undefined) {
    const status = String(updates.status).toLowerCase();

    if (status === "online" || status === "on") {
      updatedData.status = "on";
    } else if (status === "offline" || status === "off") {
      updatedData.status = "off";
    } else {
      throw new Error("Please select a valid device status.");
    }
  }

  if (Object.keys(updatedData).length === 0) {
    throw new Error("No valid device changes were provided.");
  }

  await updateDoc(deviceRef, updatedData);

  return {
    ...device,
    ...updates,
  };
};

// ========================================
// DELETE GEYSER
// ========================================

export const deleteDevice = async (device) => {
  await checkLogin();

  const deviceRef = getDeviceReference(device);

  await deleteDoc(deviceRef);

  return true;
};
