export function subscribeToHash(callback: () => void) {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

export function getHashSnapshot() {
  return window.location.hash.startsWith('#/admin');
}

export function getHashServerSnapshot() {
  return false;
}
