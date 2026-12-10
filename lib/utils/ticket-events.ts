const TICKET_DATA_CHANGED_EVENT = "helpdesk:ticket-data-changed";

export function notifyTicketDataChanged() {
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event(TICKET_DATA_CHANGED_EVENT));
}

export function onTicketDataChanged(callback: () => void) {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(TICKET_DATA_CHANGED_EVENT, callback);
  return () => window.removeEventListener(TICKET_DATA_CHANGED_EVENT, callback);
}
