const USER_DATA_CHANGED_EVENT = "helpdesk:user-data-changed";

export function notifyUserDataChanged() {
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event(USER_DATA_CHANGED_EVENT));
}

export function onUserDataChanged(callback: () => void) {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(USER_DATA_CHANGED_EVENT, callback);
  return () => window.removeEventListener(USER_DATA_CHANGED_EVENT, callback);
}
