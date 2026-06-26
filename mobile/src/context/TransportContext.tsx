import React, { createContext, useContext } from "react";
import { useTransportData } from "../hooks/useTransportData";

type TransportContextValue = ReturnType<typeof useTransportData>;

const TransportContext = createContext<TransportContextValue | null>(null);

export function TransportProvider({ children }: { children: React.ReactNode }) {
  const value = useTransportData();
  return (
    <TransportContext.Provider value={value}>{children}</TransportContext.Provider>
  );
}

export function useTransportContext(): TransportContextValue {
  const ctx = useContext(TransportContext);
  if (!ctx) {
    throw new Error("useTransportContext must be used within TransportProvider");
  }
  return ctx;
}
