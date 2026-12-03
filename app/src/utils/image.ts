/** Taille max d'une image en base64 : un document Firestore est limité à 1 Mio. */
export const TAILLE_MAX = 700_000;

function chargerImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image illisible"));
    img.src = dataUrl;
  });
}

/**
 * Redimensionne (côté le plus long ≤ largeurMax) et recompresse en JPEG.
 * Baisse la qualité puis la taille tant que le résultat dépasse TAILLE_MAX.
 */
export async function compresser(dataUrl: string, largeurMax = 1080, qualite = 0.7): Promise<string> {
  const img = await chargerImage(dataUrl);
  let cote = largeurMax;
  let q = qualite;

  for (let essai = 0; essai < 8; essai++) {
    const echelle = Math.min(1, cote / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * echelle);
    canvas.height = Math.round(img.height * echelle);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas indisponible");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const resultat = canvas.toDataURL("image/jpeg", q);
    if (resultat.length <= TAILLE_MAX) return resultat;

    if (q > 0.4) q -= 0.15; // d'abord la qualité
    else cote = Math.round(cote * 0.8); // puis la taille
  }
  throw new Error("Photo trop lourde, même compressée");
}
