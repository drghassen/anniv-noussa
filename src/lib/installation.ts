// Keep the original key so returning iPhone visitors keep their preference.
export const guideSeen = "monastir-guide-iphone";

type InstallRequest = Event & {
  prompt(): Promise<{ outcome: "accepted" | "dismissed" }>;
};
type Installation = InstallRequest | "installed" | null;
let current: Installation = null;
const listeners = new Set<() => void>();

export function subscribe(listener: () => void) {
  // Also register on hot reload. Identical listeners are ignored by the browser.
  listenForInstallation();
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function getInstallation() {
  return current;
}

function update(next: Installation) {
  current = next;
  for (const listener of listeners) listener();
}

function installed() {
  update("installed");
  try { localStorage.setItem(guideSeen, "oui"); } catch {}
}

function capture(event: Event) {
  event.preventDefault();
  update(event as InstallRequest);
}

export function listenForInstallation() {
  window.addEventListener("beforeinstallprompt", capture);
  window.addEventListener("appinstalled", installed);
}

export async function install() {
  if (current === "installed") return true;
  if (!current) return false;
  const request = current;
  // A prompt can only be used once and needs the original click gesture.
  update(null);
  try {
    const choice = await request.prompt();
    if (choice?.outcome === "accepted") installed();
    return true;
  } catch {
    return false;
  }
}
