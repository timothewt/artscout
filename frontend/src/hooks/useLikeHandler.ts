import { useState } from "react";
import { useArtworkContext } from "./useArtworkContext";

export const useLikeHandler = () => {
  const [likingArtworks, setLikingArtworks] = useState<Set<string>>(new Set());
  const { toggleLike } = useArtworkContext();

  const handleToggleLike = async (
    artworkId: string,
    isLiked: boolean,
    recommendationId?: number | null,
  ) => {
    if (likingArtworks.has(artworkId)) return;

    setLikingArtworks((prev) => new Set([...prev, artworkId]));

    try {
      await toggleLike(artworkId, isLiked, recommendationId);
    } catch (error) {
      console.error("Failed to toggle like:", error);
    } finally {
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
