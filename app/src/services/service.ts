import { app } from "./firebase";
import {
  getFirestore,
  collection,
  addDoc,
  doc,
  setDoc,
  updateDoc,
  getDocs,
  deleteDoc,
} from "firebase/firestore";

export const db = getFirestore(app);


export async function ajouterUtilisateur() {
  const ref = await addDoc(collection(db, "evenements"), {
    titre: "Alice",
    type: 25,
  });
  console.log("Document créé :", ref.id);
}