
import {
  collection,
  getDocs,
  doc,
  updateDoc,
} from "firebase/firestore";

import { auth, db } from "../../firebase";
import { onAuthStateChanged } from "firebase/auth";

// Wait until Firebase restores the logged-in user
const getLoggedInUser = () => {
  if (auth.currentUser) {
    return Promise.resolve(auth.currentUser);
  }

  return new Promise((resolve, reject) => {
    let unsubscribe = () => {};

    unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        unsubscribe();
        resolve(user);
      },
      (error) => {
        unsubscribe();
        reject(error);
      }
    );
  });
};

// Get the main users collection
const getUsersCollection = async () => {
  const user = await getLoggedInUser();

  if (!user) {
    throw new Error("Please log in first.");
  }

  return collection(db, "users");
};

// Get all registered normal users
export const getUsers = async () => {
  const usersCollection = await getUsersCollection();

  const snapshot = await getDocs(usersCollection);

  return snapshot.docs
    .map((userDoc) => {
      const data = userDoc.data();

      return {
        id: userDoc.id,
        uid: data.uid || userDoc.id,
        name: data.name || data.displayName || "Unnamed User",
        email: data.email || "",
        phone: data.phone || "",
        
        // Keep the actual Firebase role separate.
        authRole: data.role || "user",

        // Customer/Manager is a display category,
        // not the Firebase admin permission.
        role: data.accountType || "Customer",

        status: data.isActive === false ? "Inactive" : "Active",
        createdAt: data.createdAt || null,
      };
    })
    // Do not display administrator accounts as normal users.
    .filter((user) => user.authRole.toLowerCase() !== "admin");
};

// Admin can update profile information.
// Firebase authentication role cannot be changed here.
export const updateUser = async (id, userData) => {
  await getLoggedInUser();

  const userRef = doc(db, "users", id);

  const updatedData = {
    name: userData.name?.trim() || "",
    phone: userData.phone?.trim() || "",
    accountType: userData.role || "Customer",
    isActive: userData.status !== "Inactive",
  };

  await updateDoc(userRef, updatedData);

  return {
    id,
    uid: id,
    ...updatedData,
    email: userData.email || "",
    authRole: "user",
    role: updatedData.accountType,
    status: updatedData.isActive ? "Active" : "Inactive",
  };
};

// Public self-registration is responsible for creating accounts.
// Admin cannot create a Firestore-only user through this function.
export const addUser = async () => {
  throw new Error(
    "Users must register through the GeyserGuard registration page."
  );
};

// Do not delete Firebase user profiles through this function.
// Account deletion requires a secure Firebase Admin SDK backend.
export const deleteUser = async () => {
  throw new Error(
    "User deletion is not available yet. Use account deactivation instead."
  );
};

// Get one user by UID
export const getUserById = async (id) => {
  const users = await getUsers();

  return users.find((user) => user.id === id);
};
