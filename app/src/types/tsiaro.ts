import { Timestamp } from "firebase/firestore";

export const TYPEEVENEMENTS = [ 
    {value : 'anniversaire', label : 'Anniversaire'},
    {value : 'mariage', label : 'Mariage'},
    {value : 'bapteme', label : 'Baptême'},
    {value : 'soiree', label : 'Soirée'},
    {value : 'autre', label : 'Autre'},
] as const ;

export type TypeEvenement = (typeof TYPEEVENEMENTS)[number]['value'];

export interface Evenement {
  id: string; // id du document Firestore (pas stocké dans le document)
  titre: string;
  type: TypeEvenement;
  date: Timestamp;
  description: string;
  lieu: string;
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
  id: string; // id du document Firestore (pas stocké dans le document)
  auteurUid: string;
  auteurNom: string;
  image: string; // data URL JPEG base64
  creeLe: Timestamp;
}

export interface NouvelleEvenement {
  titre: string;
  type: TypeEvenement;
  description: string;
  lieu: string;
  nomUser: string;
  date: string;
}


/** Photos d'une même personne, pour la vue « Par personne ». */
export interface PhotosDePersonne {
  auteurUid: string;
  auteurNom: string;
  photos: Photo[];
}

export type TypeNotification = 'participant' | 'photo';

/** Notification pour le créateur : quelqu'un a rejoint son événement ou envoyé une photo. */
export interface Notification {
  id: string; // id du document Firestore (pas stocké dans le document)
  destinataireUid: string; // le créateur de l'événement
  evenementId: string;
  evenementTitre: string; // dupliqué exprès : la liste s'affiche sans relire chaque événement
  type: TypeNotification;
  auteurUid: string;
  auteurNom: string;
  creeLe: Timestamp;
  lue: boolean;
}

export interface ErreurFormulaire {
  value: Partial<Record<keyof NouvelleEvenement, string>>;
  url?: string;
}
