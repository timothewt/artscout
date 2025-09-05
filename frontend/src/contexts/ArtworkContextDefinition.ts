import { createContext } from "react";
import type { ArtworkContextType } from "../types/artwork";

export const ArtworkContext = createContext<ArtworkContextType | undefined>(
  undefined,
);
