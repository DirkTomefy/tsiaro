import { Timestamp } from "firebase/firestore";

export type TypeEvenement = "anniversaire" | "mariage" | "bapteme" | "soiree" | "autre";

export interface Evenement {
  titre: string;
  type: TypeEvenement;
  date: Timestamp;
  description: string;
  createurUid: string;
  createurNom: string;
  creeLe: Timestamp;
}

export interface Participant {
  nom: string;
  prenom: string;
  rejointLe: Timestamp;
}

export interface Photo {
  auteurUid: string;
  auteurNom: string;
  image: string; // data URL JPEG base64
  creeLe: Timestamp;
}

export interface NouvelleCommande {
  titre: string;
  type: TypeEvenement;
  description: string;
}