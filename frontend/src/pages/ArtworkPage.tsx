import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { DetailView, SEOHead, ReportModal } from "../components";
import { useArtworkContext } from "../hooks/useArtworkContext";
import { useReportModal } from "../hooks/useReportModal";
import { useShareHandler } from "../hooks/useShareHandler";
import { artworkService } from "../services/artworkService";
import type { Artwork } from "../types/artwork";

const ArtworkPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLiking, setIsLiking] = useState(false);

  const {
    userIdentifier,
    selectedArtworks,
    likedArtworks,
    addToSelected,
    removeFromSelected,
    toggleLike,
  } = useArtworkContext();

  const {
    reportReasons,
    reportModalOpen,
    handleReport,
    handleReportSubmit,
    handleReportModalClose,
  } = useReportModal();

  const { handleShare, sharingArtworks } = useShareHandler();

  useEffect(() => {
    if (!id) {
      setError("Artwork ID not provided");
      setLoading(false);
      return;
    }

    const recommendationId = location.state?.recommendationId;

    artworkService
      .getArtworkById(id, userIdentifier, recommendationId)
      .then(setArtwork)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, userIdentifier, location.state]);

  const handleToggleLike = async (artworkId: string, isLiked: boolean) => {
    if (isLiking || !artwork) return;

    const recommendationId = location.state?.recommendationId;

    setIsLiking(true);
    try {
      await toggleLike(artworkId, isLiked, recommendationId);
      setArtwork((prev) =>
        prev
          ? { ...prev, likes: isLiked ? prev.likes - 1 : prev.likes + 1 }
          : null,
      );
    } catch (error) {
      console.error("Failed to toggle like:", error);
    } finally {
      setIsLiking(false);
    }
  };

  const handleBack = () => navigate("/app");

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f3f1ff] via-[#e9e5ff] to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading artwork...</p>
        </div>
      </div>
    );
  }

  if (error || !artwork) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f3f1ff] via-[#e9e5ff] to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            Artwork Not Found
          </h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={handleBack}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Back to Gallery
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEOHead
        title={`${artwork.title} by ${artwork.artist}${artwork.year ? ` (${artwork.year})` : ""} - ArtScout`}
        description={`Explore "${artwork.title}" by ${artwork.artist}${artwork.year ? `, created in ${artwork.year}` : ""}${artwork.genre ? ` in the ${artwork.genre} style` : ""}. Discover this artwork and get AI-powered recommendations for similar pieces on ArtScout.`}
        keywords={`${artwork.title}, ${artwork.artist}, ${artwork.genre || "art"}, ${artwork.year || "artwork"}, fine art, art collection, art discovery, ${artwork.genre ? `${artwork.genre} art` : "contemporary art"}`}
        url={`${window.location.origin}${location.pathname}`}
        image={artwork.image_path}
        type="article"
      />
      <DetailView
        artwork={artwork}
        onBack={handleBack}
        onToggleLike={handleToggleLike}
        onAdd={addToSelected}
        onRemove={removeFromSelected}
        onReport={handleReport}
        onShare={handleShare}
        isLiked={likedArtworks.has(artwork.id)}
        isInCollection={selectedArtworks.some(
          (selected) => selected.id === artwork.id,
        )}
        isLiking={isLiking}
        recommendationId={location.state?.recommendationId}
        isSharing={sharingArtworks.has(artwork.id)}
      />

      {reportModalOpen && (
        <ReportModal
          onClose={handleReportModalClose}
          onSubmit={handleReportSubmit}
          reportReasons={reportReasons}
          artworkTitle={artwork.title}
        />
      )}
    </>
  );
};

export default ArtworkPage;
