const STORE_KEY = "bc.storeId";
const GUIDE_KEY = "bc.guideId";

export const defaultStoreId = "store-001";
export const defaultGuideId = "guide-001";

export function getStoreId(): string {
  return localStorage.getItem(STORE_KEY) || defaultStoreId;
}

export function getGuideId(): string {
  return localStorage.getItem(GUIDE_KEY) || defaultGuideId;
}

export function setStoreContext(storeId: string, guideId = getGuideId()): void {
  localStorage.setItem(STORE_KEY, storeId);
  localStorage.setItem(GUIDE_KEY, guideId);
}

export function contextHeaders(): Record<string, string> {
  return {
    "X-Store-Id": getStoreId(),
    "X-Guide-Id": getGuideId(),
  };
}