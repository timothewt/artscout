import { useState, useCallback, useEffect } from "react";
import { artworkService } from "../services/artworkService";
import type { Artwork } from "../types/artwork";

export const useArtworkManager = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Artwork[]>([]);
  const [selectedArtworks, setSelectedArtworks] = useState<Artwork[]>([]);
  const [recommendations, setRecommendations] = useState<Artwork[]>([]);
  const [likedArtworks, setLikedArtworks] = useState(new Set<string>());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(0);

  const searchArtworks = useCallback(async (query: string, page = 0) => {
    if (!query.trim()) {
      setSearchResults([]);
      setCurrentPage(0);
      return;
    }

    setLoading(true);
    try {
      const data = await artworkService.search(query, page);
      setSearchResults(data);
      setError("");
    } catch (error) {
      console.error("Search failed:", error);
      setError("Failed to search artworks");
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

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
        return new Set(updated);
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
        12,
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
      const data = await artworkService.getRandomArtworks(8);
      setSearchQuery("");
      setSearchResults(data);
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

  return {
    searchQuery,
    setSearchQuery,
    searchResults,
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
  };
};
