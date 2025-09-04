import { useContext } from "react";
import { ArtworkContext } from "../contexts/ArtworkContextDefinition";
import type { ArtworkContextType } from "../types/artwork";

export const useArtworkContext = (): ArtworkContextType => {
  const context = useContext(ArtworkContext);
  if (context === undefined) {
    throw new Error("useArtworkContext must be used within an ArtworkProvider");
  }
  return context;
};
