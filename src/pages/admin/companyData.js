
import {
  collection,
  getDocs,
  addDoc,
  doc,
  getDoc,
  deleteDoc,
} from "firebase/firestore";

import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../../firebase";

// Wait until Firebase restores the login session
const getLoggedInUser = () => {
  if (auth.currentUser) {
    return Promise.resolve(auth.currentUser);
  }

  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(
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

// Get the companies collection of the logged-in admin
const getUserCompaniesCollection = async () => {
  const user = await getLoggedInUser();

  if (!user) {
    throw new Error("Please log in first.");
  }

  return collection(db, "users", user.uid, "companies");
};

// Fetch companies
export const getCompanies = async () => {
  const companiesCollection = await getUserCompaniesCollection();
  const snapshot = await getDocs(companiesCollection);

  return snapshot.docs.map((companyDoc) => ({
    ...companyDoc.data(),
    id: companyDoc.id,
  }));
};

// Add a company
export const addCompany = async (company) => {
  const companiesCollection = await getUserCompaniesCollection();
  const { id, ...companyData } = company;

  const documentRef = await addDoc(
    companiesCollection,
    companyData
  );

  return {
    ...companyData,
    id: documentRef.id,
  };
};

// Get one company
export const getCompanyById = async (id) => {
  const user = await getLoggedInUser();

  if (!user) {
    throw new Error("Please log in first.");
  }

  const documentRef = doc(
    db,
    "users",
    user.uid,
    "companies",
    id
  );

  const snapshot = await getDoc(documentRef);

  if (!snapshot.exists()) {
    return null;
  }

  return {
    ...snapshot.data(),
    id: snapshot.id,
  };
};

// Delete a company
export const deleteCompany = async (id) => {
  const user = await getLoggedInUser();

  if (!user) {
    throw new Error("Please log in first.");
  }

  const documentRef = doc(
    db,
    "users",
    user.uid,
    "companies",
    id
  );

  await deleteDoc(documentRef);
};
