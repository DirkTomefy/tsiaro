import { Capacitor, type PluginListenerHandle } from '@capacitor/core';

type ScannerPlugin = typeof import('@capacitor-mlkit/barcode-scanning').BarcodeScanner;
type ScannerInstallStates = typeof import('@capacitor-mlkit/barcode-scanning').GoogleBarcodeScannerModuleInstallState;

const DELAI_INSTALLATION_MS = 60_000;

export class ErreurScan extends Error {}

function extraireIdEvenement(valeur: string): string | null {
  let url: URL;
  try {
    url = new URL(valeur, window.location.origin);
  } catch {
    return null;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;

  const correspondance = url.pathname.match(/^\/(?:e|evenements)\/([^/]+)$/);
  if (!correspondance) return null;

  let id: string;
  try {
    id = decodeURIComponent(correspondance[1]);
  } catch {
    return null;
  }

  return /^[A-Za-z0-9_-]+$/.test(id) ? id : null;
}

function installerModuleAndroid(scanner: ScannerPlugin, states: ScannerInstallStates): Promise<void> {
  return new Promise((resolve, reject) => {
    let listener: PluginListenerHandle | undefined;
    let termine = false;
    const timeout = setTimeout(() => {
      terminer(new ErreurScan('Le téléchargement du lecteur QR prend trop de temps. Vérifiez votre connexion, puis réessayez.'));
    }, DELAI_INSTALLATION_MS);

    function terminer(erreur?: ErreurScan) {
      if (termine) return;
      termine = true;
      clearTimeout(timeout);
      if (listener) {
        listener.remove().catch((e) => console.error('Impossible de retirer le suivi du lecteur QR :', e));
      }
      if (erreur) reject(erreur);
      else resolve();
    }

    scanner.addListener('googleBarcodeScannerModuleInstallProgress', ({ state }) => {
      if (state === states.COMPLETED) terminer();
      if (
        state === states.FAILED
        || state === states.CANCELED
      ) {
        terminer(new ErreurScan("Impossible d'installer le lecteur QR. Vérifiez votre connexion, puis réessayez."));
      }
    }).then((handle) => {
      listener = handle;
      if (termine) {
        listener.remove().catch((e) => console.error('Impossible de retirer le suivi du lecteur QR :', e));
        return;
      }
      scanner.installGoogleBarcodeScannerModule().catch((e: unknown) => {
        console.error("Erreur d'installation du lecteur QR :", e);
        terminer(new ErreurScan("Impossible d'installer le lecteur QR. Vérifiez votre connexion, puis réessayez."));
      });
    }).catch((e: unknown) => {
      console.error("Impossible de préparer le lecteur QR :", e);
      terminer(new ErreurScan("Impossible de préparer le lecteur QR. Réessayez."));
    });
  });
}

export function scanDisponible(): boolean {
  return Capacitor.isNativePlatform();
}

/** Ouvre le lecteur natif et retourne l'identifiant de l'événement contenu dans un QR Tsiaro. */
export async function scannerInvitationEvenement(): Promise<string | null> {
  if (!Capacitor.isNativePlatform()) {
    throw new ErreurScan('Le scan QR est disponible dans l’application mobile.');
  }

  const { BarcodeFormat, BarcodeScanner, GoogleBarcodeScannerModuleInstallState } =
    await import('@capacitor-mlkit/barcode-scanning');
  const { supported } = await BarcodeScanner.isSupported();
  if (!supported) throw new ErreurScan('Le scan QR n’est pas pris en charge sur cet appareil.');

  if (Capacitor.getPlatform() === 'android') {
    const { available } = await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable();
    if (!available) {
      await installerModuleAndroid(BarcodeScanner, GoogleBarcodeScannerModuleInstallState);
    }
  }

  let barcodes: Awaited<ReturnType<ScannerPlugin['scan']>>['barcodes'];
  try {
    ({ barcodes } = await BarcodeScanner.scan({
      formats: [BarcodeFormat.QrCode],
      autoZoom: true,
    }));
  } catch (e) {
    if (/cancel/i.test(String((e as { message?: unknown } | null)?.message ?? ''))) return null;
    throw e;
  }
  const valeur = barcodes[0]?.rawValue?.trim();
  if (!valeur) return null;

  const id = extraireIdEvenement(valeur);
  if (!id) throw new ErreurScan('Ce QR code ne contient pas un lien d’invitation Tsiaro valide.');

  return id;
}
