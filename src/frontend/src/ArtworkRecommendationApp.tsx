import React, { useState, useEffect } from "react";
import { Search, Trash2 } from "lucide-react";
import {
  CollectionSidebar,
  SearchBar,
  LoadingSpinner,
  AnimatedBackground,
  ArtworkGrid,
  ArtworkCard,
  DetailView,
  Footer,
  SEOHead,
  ReportModal,
} from "./components";
import {
  NUM_ITEMS_PER_PAGE,
  useArtworkManager,
} from "./hooks/useArtworkManager";
import { artworkService } from "./services/artworkService";
import type { Artwork, ReportReason } from "./types/artwork";

// Main App Component
export default function ArtworkRecommendationApp() {
  const [currentView, setCurrentView] = useState("main");
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [reportReasons, setReportReasons] = useState<ReportReason[]>([]);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [artworkToReport, setArtworkToReport] = useState<string | null>(null);
  const [likingArtworks, setLikingArtworks] = useState<Set<string>>(new Set());

  // Handle browser back/forward navigation
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (event.state) {
        if (event.state.view === "detail" && event.state.artworkData) {
          // User navigated forward to a detail view
          setCurrentView("detail");
          setSelectedArtwork(event.state.artworkData);
          setSidebarOpen(false);
        } else {
          // Navigate to main view (back navigation or initial state)
          setCurrentView("main");
          setSelectedArtwork(null);
          setSidebarOpen(false);
        }
      } else {
        // No state - go to main view
        setCurrentView("main");
        setSelectedArtwork(null);
        setSidebarOpen(false);
      }
    };

    window.addEventListener("popstate", handlePopState);

    // Set initial state only if there's no hash or state
    if (!window.location.hash || !window.history.state) {
      window.history.replaceState(
        { view: "main" },
        "ArtScout - Discover Artworks",
        "#",
      );
    }

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  // Fetch report reasons when app loads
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

  const {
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
    setSearchResults,
    setRecommendations,
    setSelectedArtworks,
  } = useArtworkManager();

  const viewArtworkDetail = (artwork: Artwork) => {
    setSelectedArtwork(artwork);
    setCurrentView("detail");
    setSidebarOpen(false);
    // Push state to browser history with full artwork data
    window.history.pushState(
      {
        view: "detail",
        artworkId: artwork.id,
        artworkData: artwork, // Store complete artwork data for forward navigation
      },
      `${artwork.title} - ArtScout`,
      `#artwork-${artwork.id}`,
    );
  };

  const handleToggleLike = async (artworkId: string, isLiked: boolean) => {
    // Prevent action if already processing this artwork
    if (likingArtworks.has(artworkId)) return;
    
    // Add artwork to liking set to show loading state
    setLikingArtworks(prev => new Set([...prev, artworkId]));
    
    try {
      // Use the original toggleLike function which handles all state updates properly
      await toggleLike(artworkId, isLiked);
      
      // Update the selected artwork for detail view (toggleLike doesn't handle this)
      if (selectedArtwork && selectedArtwork.id === artworkId) {
        setSelectedArtwork((prev) =>
          prev
            ? {
                ...prev,
                likes: isLiked ? prev.likes - 1 : prev.likes + 1,
              }
            : null,
        );
      }
    } catch (error) {
      console.error("Failed to toggle like:", error);
    } finally {
      // Remove artwork from liking set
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

  const handleReportSubmit = async (reasonId: number, description?: string) => {
    if (!artworkToReport) return;

    try {
      await artworkService.reportArtwork(
        artworkToReport,
        reasonId,
        description,
      );
      console.log(
        "Artwork reported successfully. Thank you for your feedback.",
      );
    } catch (error) {
      console.error("Failed to report artwork:", error);
      throw error; // Re-throw so modal can handle the error
    }
  };

  const handleReportModalClose = () => {
    setReportModalOpen(false);
    setArtworkToReport(null);
  };

  const isNextDisabled =
    (currentPage + 1) * NUM_ITEMS_PER_PAGE >= numSearchResults;

  if (currentView === "detail" && selectedArtwork) {
    const isInCollection = selectedArtworks.some(
      (artwork) => artwork.id === selectedArtwork.id,
    );
    return (
      <>
        <SEOHead
          title={`${selectedArtwork.title} by ${selectedArtwork.artist}${selectedArtwork.year ? ` (${selectedArtwork.year})` : ""} - ArtScout`}
          description={`Explore "${selectedArtwork.title}" by ${selectedArtwork.artist}${selectedArtwork.year ? `, created in ${selectedArtwork.year}` : ""}${selectedArtwork.genre ? ` in the ${selectedArtwork.genre} style` : ""}. Discover this artwork and get AI-powered recommendations for similar pieces on ArtScout.`}
          keywords={`${selectedArtwork.title}, ${selectedArtwork.artist}, ${selectedArtwork.genre || "art"}, ${selectedArtwork.year || "artwork"}, fine art, art collection, art discovery, ${selectedArtwork.genre ? `${selectedArtwork.genre} art` : "contemporary art"}`}
          url={`https://artscout.online/#artwork-${selectedArtwork.id}`}
          image={selectedArtwork.image_path}
          type="article"
        />
        <DetailView
          artwork={selectedArtwork}
          onBack={() => {
            // Use browser's back navigation instead of replacing state
            window.history.back();
          }}
          onReport={handleReport}
          onToggleLike={handleToggleLike}
          onAdd={addToSelected}
          onRemove={removeFromSelected}
          isLiked={likedArtworks.has(selectedArtwork.id)}
          isInCollection={isInCollection}
          isLiking={likingArtworks.has(selectedArtwork.id)}
        />

        {reportModalOpen && (
          <ReportModal
            onClose={handleReportModalClose}
            onSubmit={handleReportSubmit}
            reportReasons={reportReasons}
            artworkTitle={
              artworkToReport
                ? [
                    ...searchResults,
                    ...recommendations,
                    ...selectedArtworks,
                  ].find((art) => art.id === artworkToReport)?.title
                : undefined
            }
          />
        )}
      </>
    );
  }

  return (
    <>
      <SEOHead />
      <div className="min-h-screen bg-gradient-to-br from-[#f3f1ff] via-[#e9e5ff] to-orange-50 relative flex">
        <AnimatedBackground />

        {/* Collection Sidebar */}
        <CollectionSidebar
          selectedArtworks={selectedArtworks}
          onRemove={removeFromSelected}
          onToggleLike={handleToggleLike}
          onView={viewArtworkDetail}
          likedArtworks={likedArtworks}
          onGetRecommendations={getRecommendations}
          onGetLikedArtworks={() => {
            setCurrentPage(0);
            getLikedArtworks(0);
          }}
          onClearCollection={clearCollection}
          loading={loading}
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
          likingArtworks={likingArtworks}
        />

        {/* Main Content */}
        <div className="flex-1 relative z-10 lg:ml-96 flex flex-col min-h-screen">
          <div className="max-w-6xl mx-auto p-6 flex-1">
            {/* Header */}
            <div className="text-center mb-12 pt-6">
              <div className="mb-6 lg:ml-0 ml-12">
                <img
                  src="/logo.png"
                  alt="ArtScout - AI-powered art discovery platform"
                  className="h-16 object-contain mx-auto"
                />
              </div>
              <p className="text-lg text-gray-600 font-medium max-w-2xl mx-auto">
                Discover extraordinary artworks with AI-powered recommendations
              </p>
            </div>

            {/* Search Section */}
            <div className="mb-12">
              <SearchBar
                value={searchQuery}
                onChange={(value) => {
                  setViewMode("search");
                  setCurrentPage(0); // go back to page 0 where search query changes
                  setSearchQuery(value);
                }}
                onFeelingLucky={onFeelingLucky}
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-8 max-w-2xl mx-auto">
                <div className="p-4 bg-red-100 border border-red-200 text-red-700 rounded-xl text-center font-medium">
                  {error}
                </div>
              </div>
            )}

            {/* Loading State */}
            {loading && <LoadingSpinner />}

            {/* Search Results */}
            {!loading && searchResults.length > 0 && (
              <>
                <ArtworkGrid
                  artworks={searchResults}
                  title={
                    viewMode === "liked" ? "Liked Artworks" : "Search Results"
                  }
                  subtitle={
                    viewMode === "liked" ? "Your favorite artworks" : ""
                  }
                  showAddButton={true}
                  onAdd={addToSelected}
                  onRemove={removeFromSelected}
                  onToggleLike={handleToggleLike}
                  onView={viewArtworkDetail}
                  likedArtworks={likedArtworks}
                  selectedArtworks={selectedArtworks}
                  likingArtworks={likingArtworks}
                />

                <div className="flex justify-center items-center gap-4 mt-6">
                  <button
                    onClick={() => {
                      setCurrentPage((currentPage) =>
                        Math.max(currentPage - 1, 0),
                      );
                    }}
                    disabled={currentPage === 0}
                    className={`px-4 py-2 bg-white rounded-xl shadow hover:bg-[#e9e5ff] disabled:opacity-50 ${currentPage === 0 ? `text-gray-200` : `text-gray-700`}`}
                  >
                    ← Previous
                  </button>

                  <span className="text-gray-600 font-medium">
                    Page {currentPage + 1}
                  </span>

                  <button
                    onClick={() => {
                      setCurrentPage((currentPage) => currentPage + 1);
                    }}
                    disabled={isNextDisabled}
                    className={`px-4 py-2 bg-white rounded-xl shadow hover:bg-[#e9e5ff] disabled:opacity-50 ${isNextDisabled ? `text-gray-200` : `text-gray-700`}`}
                  >
                    Next →
                  </button>
                </div>
              </>
            )}

            {/* Recommendations */}
            {!loading && recommendations.length > 0 && (
              <div className="mt-16">
                <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
                  <div className="text-center sm:text-left">
                    <h2 className="text-3xl font-bold mb-2 text-gray-800">
                      ✨ Recommended for You
                    </h2>
                    <p className="text-lg text-gray-600 font-medium">
                      AI-curated based on your collection
                    </p>
                  </div>
                  <button
                    onClick={clearRecommendations}
                    className="flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm border border-gray-200 text-gray-600 hover:text-red-600 hover:border-red-300 hover:bg-red-50 rounded-xl transition-all duration-300 shadow-sm hover:shadow-md font-medium text-sm focus:ring-2 focus:ring-red-200 focus:outline-none group"
                    aria-label="Clear recommendations"
                  >
                    <Trash2
                      size={16}
                      className="group-hover:text-red-600 transition-colors"
                    />
                    <span>Clear</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
                  {recommendations.map((artwork) => {
                    const isInCollection = selectedArtworks.some(
                      (selected) => selected.id === artwork.id,
                    );
                    return (
                      <ArtworkCard
                        key={artwork.id}
                        artwork={artwork}
                        showAddButton={true}
                        onAdd={addToSelected}
                        onRemove={removeFromSelected}
                        onToggleLike={handleToggleLike}
                        onView={viewArtworkDetail}
                        isLiked={likedArtworks.has(artwork.id)}
                        isInCollection={isInCollection}
                        isLiking={likingArtworks.has(artwork.id)}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Empty State */}
            {!loading && searchQuery && searchResults.length === 0 && (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search size={32} className="text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-600 mb-2">
                  No artworks found
                </h3>
                <p className="text-sm text-gray-500">
                  Try a different keyword or explore popular styles above.
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <Footer />
        </div>
      </div>
    </>
  );
}
