import React from "react";
import { useArtworkManager } from "../hooks/useArtworkManager";
import { ArtworkContext } from "./ArtworkContextDefinition";
import type { ArtworkProviderProps } from "../types/artwork";

export const ArtworkProvider = ({ children }: ArtworkProviderProps) => {
  const userIdentifier = (() => {
    let sessionId = localStorage.getItem("artscout-session");
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      localStorage.setItem("artscout-session", sessionId);
    }
    return sessionId;
  })();

  const artworkManager = useArtworkManager(userIdentifier);

  return (
    <ArtworkContext.Provider value={{ ...artworkManager, userIdentifier }}>
      {children}
    </ArtworkContext.Provider>
  );
};
