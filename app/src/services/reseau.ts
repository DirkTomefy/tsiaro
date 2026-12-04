export function estEnLigne(): boolean {
  return navigator.onLine;
}

export function ecouterReseau(callback: (enLigne: boolean) => void): () => void {
  const connecte = () => callback(true);
  const deconnecte = () => callback(false);
  window.addEventListener('online', connecte);
  window.addEventListener('offline', deconnecte);
  return () => {
    window.removeEventListener('online', connecte);
    window.removeEventListener('offline', deconnecte);
  };
}
