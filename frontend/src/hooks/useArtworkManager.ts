import { useState, useCallback, useEffect } from "react";
import { artworkService } from "../services/artworkService";
import { generateSessionId } from "../utils/sessionUtils";
import type { Artwork, ViewMode } from "../types/artwork";

const LIKED_ARTWORKS_KEY = "artscout-liked-artworks";
export const NUM_ITEMS_PER_PAGE = 12;
const NUM_RECOMMENDATIONS = 8;
const NUM_LIKES_USED_REC = 10;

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

export const useArtworkManager = (userIdentifier: string) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Artwork[]>([]);
  const [numSearchResults, setNumSearchResults] = useState(0);
  const [selectedArtworks, setSelectedArtworks] = useState<Artwork[]>([]);
  const [recommendations, setRecommendations] = useState<Artwork[]>([]);
  const [currentRecommendationId, setCurrentRecommendationId] = useState<
    number | null
  >(null);
  const [likedArtworks, setLikedArtworks] = useState(() => loadLikedArtworks());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>("search");
  const [currentSessionId] = useState(() => generateSessionId());

  const searchArtworks = useCallback(
    async (query: string, page: number = 0) => {
      if (!query.trim()) {
        setSearchResults([]);
        setNumSearchResults(0);
        setCurrentPage(0);
        setViewMode("search");
        return;
      }

      setLoading(true);
      try {
        const data = await artworkService.search(
          query,
          NUM_ITEMS_PER_PAGE,
          page,
          currentSessionId,
        );
        setSearchResults(data.artworks);
        setNumSearchResults(data.num_artworks);
        setViewMode("search");
        setError("");
      } catch (error) {
        console.error("Search failed:", error);
        setError("Failed to search artworks");
        setSearchResults([]);
      } finally {
        setLoading(false);
      }
    },
    [currentSessionId],
  );

  const getLikedArtworks = useCallback(
    async (page: number = 0) => {
      if (likedArtworks.size === 0) {
        setSearchQuery("");
        setSearchResults([]);
        setCurrentPage(0);
        setViewMode("search");
        return;
      }

      setLoading(true);
      try {
        const data = await artworkService.getArtworksByIds(
          likedArtworks,
          NUM_ITEMS_PER_PAGE,
          page,
        );
        setSearchResults(data.artworks);
        setNumSearchResults(data.num_artworks);
        setViewMode("liked");
        setSearchQuery("");
        setError("");
      } catch (error) {
        console.error("Search failed:", error);
        setError("Failed to search artworks");
        setSearchResults([]);
      } finally {
        setLoading(false);
      }
    },
    [likedArtworks],
  );

  // Reset to page 0 when search query changes
  useEffect(() => {
    if (viewMode === "search") {
      setCurrentPage(0);
    }
  }, [searchQuery, viewMode]);

  useEffect(() => {
    if (viewMode === "search" && searchQuery.trim()) {
      const timeoutId = setTimeout(() => {
        searchArtworks(searchQuery, currentPage);
      }, 300);
      return () => clearTimeout(timeoutId);
    }
  }, [searchQuery, currentPage, searchArtworks, viewMode]);

  useEffect(() => {
    if (viewMode === "liked") {
      getLikedArtworks(currentPage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, viewMode]);

  const toggleLike = async (
    artworkId: string,
    isCurrentlyLiked: boolean,
    recommendationId?: number | null,
  ) => {
    try {
      if (isCurrentlyLiked) {
        await artworkService.unlikeArtwork(artworkId, userIdentifier);
      } else {
        await artworkService.likeArtwork(
          artworkId,
          userIdentifier,
          recommendationId,
        );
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
        userIdentifier,
        Array.from(likedArtworks).slice(0, NUM_LIKES_USED_REC),
        NUM_RECOMMENDATIONS,
      );
      setSearchQuery("");
      setSearchResults([]);
      setCurrentPage(0);
      setRecommendations(data.artworks); // Extract artworks from the response
      setCurrentRecommendationId(data.recommendation_id); // Store recommendation ID for tracking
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
      setViewMode("search");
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
    setCurrentRecommendationId(null);
    setError("");
  };

  const clearCollection = () => {
    setSelectedArtworks([]);
    setRecommendations([]);
    setCurrentRecommendationId(null);
    setError("");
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
    getLikedArtworks,
    addToSelected,
    removeFromSelected,
    currentPage,
    setCurrentPage,
    onFeelingLucky,
    clearRecommendations,
    clearCollection,
    viewMode,
    setViewMode,
    currentRecommendationId,
  };
};
