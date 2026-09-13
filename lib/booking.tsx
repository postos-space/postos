"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

interface BookingContextValue {
  isOpen: boolean;
  prefillEmail: string;
  openBookingModal: (email?: string) => void;
  closeBookingModal: () => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [prefillEmail, setPrefillEmail] = useState("");

  const openBookingModal = useCallback((email?: string) => {
    if (typeof email === "string") {
      setPrefillEmail(email.trim());
    }
    setIsOpen(true);
  }, []);

  const closeBookingModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Listen to window-level custom events for opening the modal from anywhere
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleOpen = (e: Event) => {
      const customEvent = e as CustomEvent<{ email?: string } | undefined>;
      const email = customEvent.detail?.email;
      openBookingModal(email);
    };

    window.addEventListener("postos:open-booking", handleOpen);
    return () => {
      window.removeEventListener("postos:open-booking", handleOpen);
    };
  }, [openBookingModal]);

  return (
    <BookingContext.Provider
      value={{
        isOpen,
        prefillEmail,
        openBookingModal,
        closeBookingModal,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookingModal(): BookingContextValue {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error("useBookingModal must be used within a BookingProvider");
  }
  return context;
}
