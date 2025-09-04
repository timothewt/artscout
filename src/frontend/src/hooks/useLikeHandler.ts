import { useState } from "react";
import { useArtworkContext } from "../contexts/ArtworkContext";

export const useLikeHandler = () => {
  const [likingArtworks, setLikingArtworks] = useState<Set<string>>(new Set());
  const { toggleLike } = useArtworkContext();

  const handleToggleLike = async (artworkId: string, isLiked: boolean) => {
    // Prevent action if already processing this artwork
    if (likingArtworks.has(artworkId)) return;

    // Add artwork to liking set to show loading state
    setLikingArtworks((prev) => new Set([...prev, artworkId]));

    try {
      // Use the original toggleLike function which handles all state updates properly
      await toggleLike(artworkId, isLiked);
    } catch (error) {
      console.error("Failed to toggle like:", error);
    } finally {
      // Remove artwork from liking set
      setLikingArtworks((prev) => {
        const newSet = new Set(prev);
        newSet.delete(artworkId);
        return newSet;
      });
    }
  };

  return {
    likingArtworks,
    handleToggleLike,
  };
};
