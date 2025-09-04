import { useState } from "react";
import toast from "react-hot-toast";
import { useArtworkContext } from "./useArtworkContext";
import { artworkService } from "../services/artworkService";

export const useShareHandler = () => {
  const [sharingArtworks, setSharingArtworks] = useState<Set<string>>(
    new Set(),
  );
  const { userIdentifier } = useArtworkContext();

  const handleShare = async (
    artworkId: string,
    recommendationId?: number | null,
  ) => {
    if (sharingArtworks.has(artworkId)) return;

    setSharingArtworks((prev) => new Set([...prev, artworkId]));

    try {
      await artworkService.shareArtwork(
        artworkId,
        userIdentifier,
        recommendationId,
      );

      const url = `${window.location.origin}/artwork/${artworkId}`;

      try {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied to clipboard! 🔗");
      } catch {
        const textArea = document.createElement("textarea");
        textArea.value = url;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
        toast.success("Link copied to clipboard! 🔗");
      }
    } catch (error) {
      console.error("Failed to share artwork:", error);
    } finally {
      setSharingArtworks((prev) => {
        const newSet = new Set(prev);
        newSet.delete(artworkId);
        return newSet;
      });
    }
  };

  return {
    sharingArtworks,
    handleShare,
  };
};
