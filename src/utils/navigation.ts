export const MOBILE_MENU_OPEN_EVENT = "baskit-mobile-menu-open";
export const MOBILE_MENU_STATE_EVENT = "baskit-mobile-menu-state";

export const openMobileMenu = () => {
  if (typeof window === "undefined") return;

  window.dispatchEvent(new Event(MOBILE_MENU_OPEN_EVENT));
};