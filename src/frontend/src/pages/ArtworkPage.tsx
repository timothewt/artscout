import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from 'react-hot-toast';
import { DetailView, SEOHead, ReportModal } from "../components";
import { artworkService } from "../services/artworkService";
import { useArtworkContext } from "../contexts/ArtworkContext";
import type { Artwork, ReportReason } from "../types/artwork";

const ArtworkPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [reportReasons, setReportReasons] = useState<ReportReason[]>([]);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [artworkToReport, setArtworkToReport] = useState<string | null>(null);

  const {
    selectedArtworks,
    likedArtworks,
    toggleLike,
    addToSelected,
    removeFromSelected,
  } = useArtworkContext();

  const [likingArtworks, setLikingArtworks] = useState<Set<string>>(new Set());


  // Fetch artwork data
  useEffect(() => {
    const fetchArtwork = async () => {
      if (!id) {
        setError("Artwork ID not provided");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api"}/artworks/${id}`);
        
        if (!response.ok) {
          if (response.status === 404) {
            setError("Artwork not found");
          } else {
            setError("Failed to load artwork");
          }
          return;
        }

        const artworkData = await response.json();
        setArtwork(artworkData);
      } catch (err) {
        setError("Failed to load artwork");
        console.error("Error fetching artwork:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchArtwork();
  }, [id]);

  // Fetch report reasons
  useEffect(() => {
    const fetchReportReasons = async () => {
      try {
        const reasons = await artworkService.fetchReportReasons();
        setReportReasons(reasons);
      } catch (error) {
        console.error("Failed to fetch report reasons:", error);
      }
    };

    fetchReportReasons();
  }, []);

  const handleToggleLike = async (artworkId: string, isLiked: boolean) => {
    if (likingArtworks.has(artworkId)) return;
    
    setLikingArtworks(prev => new Set([...prev, artworkId]));
    
    try {
      await toggleLike(artworkId, isLiked);
      
      // Update the artwork's likes count for the detail view
      if (artwork && artwork.id === artworkId) {
        setArtwork(prev => prev ? {
          ...prev,
          likes: isLiked ? prev.likes - 1 : prev.likes + 1,
        } : null);
      }
    } catch (error) {
      console.error("Failed to toggle like:", error);
    } finally {
      setLikingArtworks(prev => {
        const newSet = new Set(prev);
        newSet.delete(artworkId);
        return newSet;
      });
    }
  };

  const handleReport = async (artworkId: string) => {
    if (reportReasons.length === 0) {
      console.error("Report reasons not loaded yet. Please try again.");
      return;
    }

    setArtworkToReport(artworkId);
    setReportModalOpen(true);
  };

  const handleBack = () => {
    navigate('/');
  };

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
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Artwork Not Found</h1>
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
        url={`${window.location.origin}/artwork/${artwork.id}`}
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
        isLiked={likedArtworks.has(artwork.id)}
        isInCollection={selectedArtworks.some(selected => selected.id === artwork.id)}
        isLiking={likingArtworks.has(artwork.id)}
      />

      {reportModalOpen && (
        <ReportModal
          onClose={() => {
            setReportModalOpen(false);
            setArtworkToReport(null);
          }}
          onSubmit={async (reasonId: number, description?: string) => {
            if (!artworkToReport) return;

            try {
              await artworkService.reportArtwork(
                artworkToReport,
                reasonId,
                description,
              );
              toast.success("Artwork reported successfully. Thank you for your feedback!");
            } catch (error) {
              console.error("Failed to report artwork:", error);
              toast.error("Failed to report artwork. Please try again.");
              throw error; // Re-throw so modal can handle the error
            }
          }}
          reportReasons={reportReasons}
          artworkTitle={artwork.title}
        />
      )}
    </>
  );
};

export default ArtworkPage;
