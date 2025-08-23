import { useState, useCallback, useEffect } from "react";
import { artworkService } from "../services/artworkService";
import type { Artwork } from "../types/artwork";

const LIKED_ARTWORKS_KEY = "artscout-liked-artworks";
export const NUM_ITEMS_PER_PAGE = 12;

interface LikedArtwork {
  id: string;
  likedAt: string;
}

const loadLikedArtworks = (): Set<string> => {
  try {
    const saved = localStorage.getItem(LIKED_ARTWORKS_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      if (Array.isArray(data) && data.length > 0) {
        return new Set(data.map((item: LikedArtwork) => item.id));
      }
    }
  } catch (error) {
    console.warn("Failed to load liked artworks from localStorage:", error);
  }
  return new Set();
};

const saveLikedArtworks = (likedArtworks: Set<string>) => {
  try {
    const existing = localStorage.getItem(LIKED_ARTWORKS_KEY);
    let existingData: LikedArtwork[] = [];

    if (existing) {
      const data = JSON.parse(existing);
      if (Array.isArray(data)) {
        existingData = data;
      }
    }

    const now = new Date().toISOString();
    const newData: LikedArtwork[] = Array.from(likedArtworks).map((id) => {
      const existing = existingData.find((item) => item.id === id);
      return existing || { id, likedAt: now };
    });

    localStorage.setItem(LIKED_ARTWORKS_KEY, JSON.stringify(newData));
  } catch (error) {
    console.warn("Failed to save liked artworks to localStorage:", error);
  }
};

export const useArtworkManager = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Artwork[]>([]);
  const [numSearchResults, setNumSearchResults] = useState(0);
  const [selectedArtworks, setSelectedArtworks] = useState<Artwork[]>([]);
  const [recommendations, setRecommendations] = useState<Artwork[]>([]);
  const [likedArtworks, setLikedArtworks] = useState(() => loadLikedArtworks());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(0);

  const searchArtworks = useCallback(
    async (query: string, page: number = 0) => {
      if (!query.trim()) {
        setSearchResults([]);
        setNumSearchResults(0);
        setCurrentPage(0);
        return;
      }

      setLoading(true);
      try {
        const data = await artworkService.search(query, page);
        setSearchResults(data.artworks);
        setNumSearchResults(data.num_artworks);
        setError("");
      } catch (error) {
        console.error("Search failed:", error);
        setError("Failed to search artworks");
        setSearchResults([]);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchArtworks(searchQuery, currentPage);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, currentPage, searchArtworks]);

  const toggleLike = async (artworkId: string, isCurrentlyLiked: boolean) => {
    try {
      if (isCurrentlyLiked) {
        await artworkService.unlikeArtwork(artworkId);
      } else {
        await artworkService.likeArtwork(artworkId);
      }

      const updateLikes = (artworks: Artwork[]) =>
        artworks.map((art) => {
          if (art.id === artworkId) {
            return {
              ...art,
              likes: isCurrentlyLiked ? art.likes - 1 : art.likes + 1,
            };
          }
          return art;
        });

      setSearchResults(updateLikes);
      setRecommendations(updateLikes);
      setSelectedArtworks(updateLikes);

      setLikedArtworks((prev) => {
        const updated = new Set(prev);
        if (isCurrentlyLiked) {
          updated.delete(artworkId);
        } else {
          updated.add(artworkId);
        }
        saveLikedArtworks(updated);
        return updated;
      });
    } catch (error) {
      console.error("Toggle like failed:", error);
      setError("Failed to toggle like");
    }
  };

  const getRecommendations = async () => {
    if (selectedArtworks.length === 0) {
      setError("Please add some artworks to get recommendations");
      return;
    }

    setLoading(true);
    try {
      const data = await artworkService.getRecommendations(
        selectedArtworks.map((art) => art.id),
        NUM_ITEMS_PER_PAGE,
      );
      setSearchQuery("");
      setSearchResults([]);
      setCurrentPage(0);
      setRecommendations(data);
      setError("");
    } catch (error) {
      console.error("Get recommendations failed:", error);
      setError("Failed to get recommendations");
    } finally {
      setLoading(false);
    }
  };

  const addToSelected = (artwork: Artwork) => {
    if (!selectedArtworks.find((art) => art.id === artwork.id)) {
      setSelectedArtworks((prev) => [...prev, artwork]);
    }
  };

  const removeFromSelected = (artworkId: string) => {
    setSelectedArtworks((prev) => prev.filter((art) => art.id !== artworkId));
  };

  const onFeelingLucky = async () => {
    setLoading(true);
    try {
      const data = await artworkService.getRandomArtworks(NUM_ITEMS_PER_PAGE);
      setSearchResults(data.artworks);
      setNumSearchResults(data.num_artworks);
      setCurrentPage(0);
      setError("");
    } catch (error) {
      console.error("Random artworks failed:", error);
      setError("Failed to get recommendations");
    } finally {
      setLoading(false);
    }
  };

  const clearRecommendations = () => {
    setRecommendations([]);
    setError("");
  };

  const clearCollection = () => {
    setSelectedArtworks([]);
    setRecommendations([]);
    setError("");
  };

  const getLikedArtworks = (): LikedArtwork[] => {
    try {
      const saved = localStorage.getItem(LIKED_ARTWORKS_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        if (Array.isArray(data)) {
          return data;
        }
      }
    } catch (error) {
      console.warn("Failed to get liked artworks:", error);
    }
    return [];
  };

  return {
    searchQuery,
    setSearchQuery,
    searchResults,
    numSearchResults,
    selectedArtworks,
    recommendations,
    likedArtworks,
    loading,
    error,
    toggleLike,
    getRecommendations,
    addToSelected,
    removeFromSelected,
    currentPage,
    setCurrentPage,
    onFeelingLucky,
    clearRecommendations,
    clearCollection,
    getLikedArtworks,
  };
};
