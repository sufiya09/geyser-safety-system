
import {
  collection,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";

import { auth, db } from "../../firebase";
import { onAuthStateChanged } from "firebase/auth";

// Get the currently logged-in user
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

// Get the managedUsers subcollection
// inside the logged-in admin's users document
const getUsersCollection = async () => {
  const user = await getLoggedInUser();

  if (!user) {
    throw new Error("Please log in first.");
  }

  return collection(
    db,
    "users",
    user.uid,
    "managedUsers"
  );
};

// Get all users
export const getUsers = async () => {
  const usersCollection = await getUsersCollection();

  const snapshot = await getDocs(usersCollection);

  return snapshot.docs.map((userDoc) => ({
    ...userDoc.data(),
    id: userDoc.id,
  }));
};

// Add a new user
export const addUser = async (userData) => {
  const usersCollection = await getUsersCollection();

  const { id, ...data } = userData;

  const documentRef = await addDoc(usersCollection, data);

  return {
    ...data,
    id: documentRef.id,
  };
};

// Update an existing user
export const updateUser = async (id, userData) => {
  const usersCollection = await getUsersCollection();

  const { id: ignoredId, ...data } = userData;

  await updateDoc(
    doc(usersCollection, id),
    data
  );

  return {
    ...data,
    id,
  };
};

// Delete a user
export const deleteUser = async (id) => {
  const usersCollection = await getUsersCollection();

  await deleteDoc(
    doc(usersCollection, id)
  );
};

// Get one user by document ID
export const getUserById = async (id) => {
  const users = await getUsers();

  return users.find((user) => user.id === id);
};
