import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";

export type SourcePhoto = "camera" | "galerie";

/**
 * Ouvre l'appareil photo ou la galerie et renvoie l'image en data URL.
 * Renvoie null si l'utilisateur annule.
 */
export async function choisirPhoto(source: SourcePhoto): Promise<string | null> {
  try {
    const photo = await Camera.getPhoto({
      source: source === "camera" ? CameraSource.Camera : CameraSource.Photos,
      resultType: CameraResultType.DataUrl,
      quality: 90, // la vraie compression est faite ensuite par utils/image.ts
    });
    return photo.dataUrl ?? null;
  } catch (erreur) {
    // Annulation par l'utilisateur : pas une vraie erreur
    if (erreur instanceof Error && /cancel/i.test(erreur.message)) return null;
    throw erreur;
  }
}
