import { app,DB } from "./firebase";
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



export async function ajouterUtilisateur() {
  const ref = await addDoc(collection(DB, "evenements"), {
    titre: "Alice",
    type: 25,
  });
  console.log("Document créé :", ref.id);
}