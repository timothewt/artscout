import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Trash2 } from "lucide-react";
import {
  CollectionSidebar,
  SearchBar,
  LoadingSpinner,
  AnimatedBackground,
  ArtworkGrid,
  ArtworkCard,
  Footer,
  SEOHead,
  ReportModal,
} from "../components";
import { NUM_ITEMS_PER_PAGE } from "../hooks/useArtworkManager";
import { useArtworkContext } from "../hooks/useArtworkContext";
import { useReportModal } from "../hooks/useReportModal";
import { useLikeHandler } from "../hooks/useLikeHandler";
import type { Artwork } from "../types/artwork";

// Home Page Component
export default function ArtworkHome() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Custom hooks for specific functionality
  const {
    reportReasons,
    reportModalOpen,
    artworkToReport,
    handleReportSubmit,
    handleReportModalClose,
  } = useReportModal();

  const { likingArtworks, handleToggleLike } = useLikeHandler();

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
  } = useArtworkContext();

  const viewArtworkDetail = (
    artwork: Artwork,
    recommendationId?: number | null,
  ) => {
    navigate(`/artwork/${artwork.id}`, {
      state: { recommendationId },
    });
    setSidebarOpen(false);
  };

  const isNextDisabled =
    (currentPage + 1) * NUM_ITEMS_PER_PAGE >= numSearchResults;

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
                <button
                  onClick={() => navigate("/")}
                  className="hover:scale-105 transition-transform duration-200"
                >
                  <img
                    src="/logo.png"
                    alt="ArtScout - AI-powered art discovery platform"
                    className="h-16 object-contain mx-auto"
                  />
                </button>
              </div>
              <div className="max-w-3xl mx-auto text-center">
                <p className="text-lg text-gray-700 font-medium mb-4">
                  Discover thousands of artworks curated just for you.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <Search size={16} className="text-blue-600" />
                    </div>
                    <span>Search artworks</span>
                  </div>
                  <div className="hidden sm:block w-px h-6 bg-gray-300"></div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                      <span className="text-emerald-600 text-xs">+</span>
                    </div>
                    <span>Build your collection</span>
                  </div>
                  <div className="hidden sm:block w-px h-6 bg-gray-300"></div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <span className="text-purple-600 text-xs">✨</span>
                    </div>
                    <span>Get AI recommendations</span>
                  </div>
                </div>
              </div>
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
                        onToggleLike={(artworkId, isLiked) =>
                          handleToggleLike(
                            artworkId,
                            isLiked,
                            currentRecommendationId,
                          )
                        }
                        onView={(artwork) =>
                          viewArtworkDetail(artwork, currentRecommendationId)
                        }
                        isLiked={likedArtworks.has(artwork.id)}
                        isInCollection={isInCollection}
                        isLiking={likingArtworks.has(artwork.id)}
                        recommendationId={currentRecommendationId}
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
