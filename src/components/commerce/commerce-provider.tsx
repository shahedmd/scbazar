"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import styles from "./commerce-provider.module.css";

const cartStorageKey = "sc-bazar:combo-cart:v1";
const wishlistStorageKey = "sc-bazar:combo-wishlist:v1";
const productCartStorageKey = "sc-bazar:product-cart:v1";
const productWishlistStorageKey = "sc-bazar:product-wishlist:v1";
const storageEventName = "sc-bazar:commerce-storage";
const serverSnapshot = "__server_snapshot__";
const storageUnavailable = "__storage_unavailable__";

export type ComboCartLine = {
  comboDealId: string;
  quantity: number;
};

export type ProductCartLine = {
  productId: string;
  quantity: number;
};

type CommerceContextValue = {
  cartLines: ComboCartLine[];
  wishlistIds: string[];
  productCartLines: ProductCartLine[];
  productWishlistIds: string[];
  isReady: boolean;
  addComboToCart: (comboDealId: string, quantity?: number) => boolean;
  setComboQuantity: (comboDealId: string, quantity: number) => boolean;
  removeComboFromCart: (comboDealId: string) => boolean;
  toggleComboWishlist: (comboDealId: string) => boolean | null;
  removeComboFromWishlist: (comboDealId: string) => boolean;
  addProductToCart: (productId: string, quantity?: number) => boolean;
  setProductQuantity: (productId: string, quantity: number) => boolean;
  removeProductFromCart: (productId: string) => boolean;
  toggleProductWishlist: (productId: string) => boolean | null;
  removeProductFromWishlist: (productId: string) => boolean;
};

const CommerceContext = createContext<CommerceContextValue | null>(null);

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(storageEventName, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(storageEventName, callback);
  };
}

function getStorageSnapshot(key: string) {
  try {
    return window.localStorage.getItem(key) ?? "[]";
  } catch {
    return storageUnavailable;
  }
}

function getServerStorageSnapshot() {
  return serverSnapshot;
}

function parseCart(raw: string): {
  lines: ComboCartLine[];
  invalid: boolean;
} {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return { lines: [], invalid: true };
  }

  if (!Array.isArray(value)) {
    return { lines: [], invalid: true };
  }

  const lines = new Map<string, number>();
  let invalid = false;

  for (const entry of value) {
    if (
      typeof entry !== "object" ||
      entry === null ||
      !("comboDealId" in entry) ||
      !("quantity" in entry) ||
      typeof entry.comboDealId !== "string" ||
      !entry.comboDealId ||
      typeof entry.quantity !== "number" ||
      !Number.isSafeInteger(entry.quantity) ||
      entry.quantity < 1
    ) {
      invalid = true;
      continue;
    }

    lines.set(
      entry.comboDealId,
      (lines.get(entry.comboDealId) ?? 0) + entry.quantity,
    );
  }

  return {
    lines: Array.from(lines, ([comboDealId, quantity]) => ({
      comboDealId,
      quantity,
    })),
    invalid,
  };
}

function parseWishlist(raw: string): {
  ids: string[];
  invalid: boolean;
} {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return { ids: [], invalid: true };
  }

  if (!Array.isArray(value)) {
    return { ids: [], invalid: true };
  }

  const ids = value.filter(
    (entry): entry is string => typeof entry === "string" && entry.length > 0,
  );

  return { ids: Array.from(new Set(ids)), invalid: ids.length !== value.length };
}

function parseProductCart(raw: string): {
  lines: ProductCartLine[];
  invalid: boolean;
} {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return { lines: [], invalid: true };
  }

  if (!Array.isArray(value)) {
    return { lines: [], invalid: true };
  }

  const lines = new Map<string, number>();
  let invalid = false;

  for (const entry of value) {
    if (
      typeof entry !== "object" ||
      entry === null ||
      !("productId" in entry) ||
      !("quantity" in entry) ||
      typeof entry.productId !== "string" ||
      !entry.productId ||
      typeof entry.quantity !== "number" ||
      !Number.isSafeInteger(entry.quantity) ||
      entry.quantity < 1
    ) {
      invalid = true;
      continue;
    }

    lines.set(
      entry.productId,
      (lines.get(entry.productId) ?? 0) + entry.quantity,
    );
  }

  return {
    lines: Array.from(lines, ([productId, quantity]) => ({
      productId,
      quantity,
    })),
    invalid,
  };
}

export function CommerceProvider({ children }: { children: ReactNode }) {
  const cartSnapshot = useSyncExternalStore(
    subscribeToStorage,
    () => getStorageSnapshot(cartStorageKey),
    getServerStorageSnapshot,
  );
  const wishlistSnapshot = useSyncExternalStore(
    subscribeToStorage,
    () => getStorageSnapshot(wishlistStorageKey),
    getServerStorageSnapshot,
  );
  const productCartSnapshot = useSyncExternalStore(
    subscribeToStorage,
    () => getStorageSnapshot(productCartStorageKey),
    getServerStorageSnapshot,
  );
  const productWishlistSnapshot = useSyncExternalStore(
    subscribeToStorage,
    () => getStorageSnapshot(productWishlistStorageKey),
    getServerStorageSnapshot,
  );
  const [writeError, setWriteError] = useState("");
  const isReady =
    cartSnapshot !== serverSnapshot &&
    wishlistSnapshot !== serverSnapshot &&
    productCartSnapshot !== serverSnapshot &&
    productWishlistSnapshot !== serverSnapshot;
  const cartIsUnavailable = cartSnapshot === storageUnavailable;
  const wishlistIsUnavailable = wishlistSnapshot === storageUnavailable;
  const productCartIsUnavailable = productCartSnapshot === storageUnavailable;
  const productWishlistIsUnavailable =
    productWishlistSnapshot === storageUnavailable;
  const parsedCart = parseCart(
    cartIsUnavailable || cartSnapshot === serverSnapshot ? "[]" : cartSnapshot,
  );
  const parsedWishlist = parseWishlist(
    wishlistIsUnavailable || wishlistSnapshot === serverSnapshot
      ? "[]"
      : wishlistSnapshot,
  );
  const parsedProductCart = parseProductCart(
    productCartIsUnavailable || productCartSnapshot === serverSnapshot
      ? "[]"
      : productCartSnapshot,
  );
  const parsedProductWishlist = parseWishlist(
    productWishlistIsUnavailable ||
      productWishlistSnapshot === serverSnapshot
      ? "[]"
      : productWishlistSnapshot,
  );
  const cartLines = parsedCart.lines;
  const wishlistIds = parsedWishlist.ids;
  const productCartLines = parsedProductCart.lines;
  const productWishlistIds = parsedProductWishlist.ids;
  const storageError =
    writeError ||
    (cartIsUnavailable ||
    wishlistIsUnavailable ||
    productCartIsUnavailable ||
    productWishlistIsUnavailable
      ? "Saved cart or wishlist data cannot be accessed in this browser."
      : parsedCart.invalid ||
          parsedWishlist.invalid ||
          parsedProductCart.invalid ||
          parsedProductWishlist.invalid
        ? "Some saved cart or wishlist data could not be read. You can continue, but check your saved items."
        : "");

  const saveStoredValue = useCallback(
    (key: string, value: unknown, errorMessage: string) => {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        setWriteError("");
        window.dispatchEvent(new Event(storageEventName));
        return true;
      } catch {
        setWriteError(errorMessage);
        return false;
      }
    },
    [],
  );

  const addComboToCart = useCallback(
    (comboDealId: string, quantity = 1) => {
      if (!isReady || !Number.isSafeInteger(quantity) || quantity < 1) {
        return false;
      }

      const current = parsedCart.lines;
      const existing = current.find((line) => line.comboDealId === comboDealId);
      const next = existing
        ? current.map((line) =>
            line.comboDealId === comboDealId
                ? { ...line, quantity: line.quantity + quantity }
              : line,
          )
        : [...current, { comboDealId, quantity }];

      return saveStoredValue(
        cartStorageKey,
        next,
        "Your combo cart could not be saved in this browser.",
      );
    },
    [isReady, parsedCart.lines, saveStoredValue],
  );

  const setComboQuantity = useCallback(
    (comboDealId: string, quantity: number) => {
      if (!Number.isSafeInteger(quantity) || quantity < 1) {
        setWriteError("Combo quantity must be a positive whole number.");
        return false;
      }

      return saveStoredValue(
        cartStorageKey,
        parsedCart.lines.map((line) =>
          line.comboDealId === comboDealId ? { ...line, quantity } : line,
        ),
        "Your combo cart could not be saved in this browser.",
      );
    },
    [parsedCart.lines, saveStoredValue],
  );

  const removeComboFromCart = useCallback(
    (comboDealId: string) =>
      saveStoredValue(
        cartStorageKey,
        parsedCart.lines.filter((line) => line.comboDealId !== comboDealId),
        "Your combo cart could not be saved in this browser.",
      ),
    [parsedCart.lines, saveStoredValue],
  );

  const toggleComboWishlist = useCallback(
    (comboDealId: string) => {
      const willAdd = !parsedWishlist.ids.includes(comboDealId);
      const saved = saveStoredValue(
        wishlistStorageKey,
        willAdd
          ? [...parsedWishlist.ids, comboDealId]
          : parsedWishlist.ids.filter((id) => id !== comboDealId),
        "Your combo wishlist could not be saved in this browser.",
      );

      return saved ? willAdd : null;
    },
    [parsedWishlist.ids, saveStoredValue],
  );

  const removeComboFromWishlist = useCallback(
    (comboDealId: string) =>
      saveStoredValue(
        wishlistStorageKey,
        parsedWishlist.ids.filter((id) => id !== comboDealId),
        "Your combo wishlist could not be saved in this browser.",
      ),
    [parsedWishlist.ids, saveStoredValue],
  );

  const addProductToCart = useCallback(
    (productId: string, quantity = 1) => {
      if (!isReady || !Number.isSafeInteger(quantity) || quantity < 1) {
        return false;
      }

      const current = parsedProductCart.lines;
      const existing = current.find((line) => line.productId === productId);
      const next = existing
        ? current.map((line) =>
            line.productId === productId
              ? { ...line, quantity: line.quantity + quantity }
              : line,
          )
        : [...current, { productId, quantity }];

      return saveStoredValue(
        productCartStorageKey,
        next,
        "Your product cart could not be saved in this browser.",
      );
    },
    [isReady, parsedProductCart.lines, saveStoredValue],
  );

  const setProductQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (!Number.isSafeInteger(quantity) || quantity < 1) {
        setWriteError("Product quantity must be a positive whole number.");
        return false;
      }

      return saveStoredValue(
        productCartStorageKey,
        parsedProductCart.lines.map((line) =>
          line.productId === productId ? { ...line, quantity } : line,
        ),
        "Your product cart could not be saved in this browser.",
      );
    },
    [parsedProductCart.lines, saveStoredValue],
  );

  const removeProductFromCart = useCallback(
    (productId: string) =>
      saveStoredValue(
        productCartStorageKey,
        parsedProductCart.lines.filter((line) => line.productId !== productId),
        "Your product cart could not be saved in this browser.",
      ),
    [parsedProductCart.lines, saveStoredValue],
  );

  const toggleProductWishlist = useCallback(
    (productId: string) => {
      const willAdd = !parsedProductWishlist.ids.includes(productId);
      const saved = saveStoredValue(
        productWishlistStorageKey,
        willAdd
          ? [...parsedProductWishlist.ids, productId]
          : parsedProductWishlist.ids.filter((id) => id !== productId),
        "Your product wishlist could not be saved in this browser.",
      );

      return saved ? willAdd : null;
    },
    [parsedProductWishlist.ids, saveStoredValue],
  );

  const removeProductFromWishlist = useCallback(
    (productId: string) =>
      saveStoredValue(
        productWishlistStorageKey,
        parsedProductWishlist.ids.filter((id) => id !== productId),
        "Your product wishlist could not be saved in this browser.",
      ),
    [parsedProductWishlist.ids, saveStoredValue],
  );

  const value = useMemo(
    () => ({
      cartLines,
      wishlistIds,
      productCartLines,
      productWishlistIds,
      isReady,
      addComboToCart,
      setComboQuantity,
      removeComboFromCart,
      toggleComboWishlist,
      removeComboFromWishlist,
      addProductToCart,
      setProductQuantity,
      removeProductFromCart,
      toggleProductWishlist,
      removeProductFromWishlist,
    }),
    [
      addComboToCart,
      addProductToCart,
      cartLines,
      isReady,
      productCartLines,
      productWishlistIds,
      removeComboFromCart,
      removeComboFromWishlist,
      removeProductFromCart,
      removeProductFromWishlist,
      setComboQuantity,
      setProductQuantity,
      toggleComboWishlist,
      toggleProductWishlist,
      wishlistIds,
    ],
  );

  return (
    <CommerceContext.Provider value={value}>
      {children}
      {storageError && (
        <p aria-live="polite" className={styles.storageNotice} role="status">
          {storageError}
        </p>
      )}
    </CommerceContext.Provider>
  );
}

export function useCommerce() {
  const context = useContext(CommerceContext);

  if (!context) {
    throw new Error("useCommerce must be used within a CommerceProvider.");
  }

  return context;
}
