import React, { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { useArtworkManager } from '../hooks/useArtworkManager';
import type { Artwork } from '../types/artwork';

type ViewMode = "search" | "recommendations" | "liked";

interface ArtworkContextType {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchResults: Artwork[];
  numSearchResults: number;
  selectedArtworks: Artwork[];
  recommendations: Artwork[];
  likedArtworks: Set<string>;
  loading: boolean;
  error: string;
  toggleLike: (artworkId: string, isCurrentlyLiked: boolean) => Promise<void>;
  getRecommendations: () => Promise<void>;
  getLikedArtworks: (page?: number) => Promise<void>;
  addToSelected: (artwork: Artwork) => void;
  removeFromSelected: (artworkId: string) => void;
  currentPage: number;
  setCurrentPage: (page: number | ((prev: number) => number)) => void;
  onFeelingLucky: () => Promise<void>;
  clearRecommendations: () => void;
  clearCollection: () => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
}

const ArtworkContext = createContext<ArtworkContextType | undefined>(undefined);

interface ArtworkProviderProps {
  children: ReactNode;
}

export const ArtworkProvider: React.FC<ArtworkProviderProps> = ({ children }) => {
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
    throw new Error('useArtworkContext must be used within an ArtworkProvider');
  }
  return context;
};