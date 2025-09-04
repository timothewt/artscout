import React, { createContext, useContext } from "react";
import { useArtworkManager } from "../hooks/useArtworkManager";
import type {
  ArtworkContextType,
  ArtworkProviderProps,
} from "../types/artwork";

const ArtworkContext = createContext<ArtworkContextType | undefined>(undefined);

export const ArtworkProvider = ({ children }: ArtworkProviderProps) => {
  const artworkManager = useArtworkManager();

  return (
    <ArtworkContext.Provider value={artworkManager}>
      {children}
    </ArtworkContext.Provider>
  );
};

export const useArtworkContext = (): ArtworkContextType => {
  const context = useContext(ArtworkContext);
  if (context === undefined) {
    throw new Error("useArtworkContext must be used within an ArtworkProvider");
  }
  return context;
};
