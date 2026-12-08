"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { AffiliateProduct, PRODUCTS } from "@/data/products";

const STORAGE_KEY = "catastrophy_saved_finds_v1";

interface ToastMessage {
  id: number;
  text: string;
  tone?: "default" | "amazon" | "saved";
}

interface SavedFindsContextValue {
  savedIds: string[];
  savedProducts: AffiliateProduct[];
  isSaved: (id: string) => boolean;
  toggleSaved: (product: AffiliateProduct) => void;
  removeSaved: (id: string) => void;
  clearSaved: () => void;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  activeCategory: string;
  setActiveCategory: (category: string) => void;
  triggerAmazonToast: (productName?: string) => void;
  showToast: (text: string, tone?: ToastMessage["tone"]) => void;
  toasts: ToastMessage[];
}

const SavedFindsContext = createContext<SavedFindsContextValue | null>(null);

export function SavedFindsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Load persisted wishlist from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const validIds = parsed.filter(
            (id): id is string =>
              typeof id === "string" && PRODUCTS.some((p) => p.id === id)
          );
          setSavedIds(validIds);
        }
      }
    } catch {
      // Ignore storage errors in restricted browsing modes
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore quota errors
    }
  }, [savedIds, hydrated]);

  // Global keyboard shortcut: Cmd/Ctrl+K for search, Escape to close overlays
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsSearchOpen(false);
        setIsDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const showToast = useCallback(
    (text: string, tone: ToastMessage["tone"] = "default") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2800);
    },
    []
  );

  const triggerAmazonToast = useCallback(
    (productName?: string) => {
      showToast(
        productName
          ? `Opening Amazon for ${productName}...`
          : "Opening Amazon...",
        "amazon"
      );
    },
    [showToast]
  );

  const isSaved = useCallback(
    (id: string) => savedIds.includes(id),
    [savedIds]
  );

  const toggleSaved = useCallback(
    (product: AffiliateProduct) => {
      setSavedIds((prev) => {
        const exists = prev.includes(product.id);
        if (exists) {
          showToast(`Removed "${product.name}" from Saved Finds`, "default");
          return prev.filter((item) => item !== product.id);
        } else {
          showToast(`Saved "${product.name}" to your finds`, "saved");
          return [product.id, ...prev];
        }
      });
    },
    [showToast]
  );

  const removeSaved = useCallback(
    (id: string) => {
      const target = PRODUCTS.find((p) => p.id === id);
      setSavedIds((prev) => prev.filter((item) => item !== id));
      if (target) {
        showToast(`Removed "${target.name}"`, "default");
      }
    },
    [showToast]
  );

  const clearSaved = useCallback(() => {
    setSavedIds([]);
    showToast("Cleared Saved Finds", "default");
  }, [showToast]);

  const savedProducts = savedIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is AffiliateProduct => Boolean(p));

  return (
    <SavedFindsContext.Provider
      value={{
        savedIds,
        savedProducts,
        isSaved,
        toggleSaved,
        removeSaved,
        clearSaved,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        isSearchOpen,
        openSearch: () => setIsSearchOpen(true),
        closeSearch: () => setIsSearchOpen(false),
        activeCategory,
        setActiveCategory,
        triggerAmazonToast,
        showToast,
        toasts,
      }}
    >
      {children}
    </SavedFindsContext.Provider>
  );
}

export function useSavedFinds() {
  const ctx = useContext(SavedFindsContext);
  if (!ctx) {
    throw new Error("useSavedFinds must be used within a SavedFindsProvider");
  }
  return ctx;
}
