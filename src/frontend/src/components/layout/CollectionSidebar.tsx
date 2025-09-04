import {
  Menu,
  X,
  Bookmark,
  Heart,
  Sparkles,
  Trash2,
  Images,
} from "lucide-react";
import { ArtworkCard } from "../artwork/ArtworkCard";
import type { CollectionSidebarProps } from "../../types/artwork";

export const CollectionSidebar = ({
  selectedArtworks,
  onRemove,
  onToggleLike,
  onView,
  likedArtworks,
  onGetRecommendations,
  onGetLikedArtworks,
  onClearCollection,
  loading,
  isOpen,
  onToggle,
  likingArtworks = new Set(),
}: CollectionSidebarProps) => {
  return (
    <>
      {!isOpen && (
        <button
          onClick={onToggle}
          className="lg:hidden fixed top-6 left-6 z-50 bg-white/90 backdrop-blur-lg p-3 rounded-xl shadow-lg border border-white/40 hover:shadow-xl transition-all duration-300 focus:ring-2 focus:ring-[#7c3aed] focus:outline-none"
          aria-label="Open collection sidebar"
        >
          <Menu size={20} className="text-gray-700" />
        </button>
      )}

      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/20 z-30"
          onClick={onToggle}
        />
      )}

      <div
        className={`fixed left-0 top-0 h-full w-80 lg:w-96 bg-white border-r border-gray-200 shadow-xl z-40 transform transition-transform duration-300 ease-out will-change-transform ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
        style={{ backgroundColor: "rgba(255, 255, 255, 0.98)" }}
      >
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-white/40">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-[#3e185f] to-[#5b2c87] rounded-lg flex items-center justify-center">
                  <Bookmark size={20} className="text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Collection
                  </h2>
                  <p className="text-sm text-gray-600">
                    {selectedArtworks.length} artworks
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {selectedArtworks.length > 0 && (
                  <button
                    onClick={onClearCollection}
                    className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg transition-all duration-300 focus:ring-2 focus:ring-red-200 focus:outline-none group"
                    title="Clear collection"
                    aria-label="Clear entire collection"
                  >
                    <Trash2
                      size={18}
                      className="group-hover:scale-110 transition-transform"
                    />
                  </button>
                )}
                <button
                  onClick={onToggle}
                  className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors focus:ring-2 focus:ring-[#7c3aed] focus:outline-none"
                  aria-label="Close collection sidebar"
                >
                  <X size={20} className="text-gray-500" />
                </button>
              </div>
            </div>

            {selectedArtworks.length > 0 && (
              <button
                onClick={onGetRecommendations}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-[#3e185f] to-[#5b2c87] text-white rounded-xl hover:from-[#2d1145] hover:to-[#3e185f] transition-all duration-300 disabled:from-gray-400 disabled:to-gray-500 shadow-lg font-medium focus:ring-2 focus:ring-[#7c3aed] focus:outline-none disabled:cursor-not-allowed"
                aria-label="Get AI-powered artwork recommendations"
              >
                <Sparkles size={18} />
                <span>Get Recommendations</span>
              </button>
            )}
          </div>

          <div
            className="flex-1 overflow-y-auto p-4 scrollbar-hide"
            style={{
              WebkitOverflowScrolling: "touch",
              overscrollBehavior: "contain",
            }}
          >
            {selectedArtworks.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Images size={32} className="text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-600 mb-2">
                  No artworks yet
                </h3>
                <p className="text-sm text-gray-500">
                  Add artworks from search results to build your collection
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {selectedArtworks.map((artwork) => (
                  <ArtworkCard
                    key={artwork.id}
                    artwork={artwork}
                    showRemoveButton={true}
                    onAdd={() => {}}
                    onRemove={onRemove}
                    onToggleLike={onToggleLike}
                    onView={onView}
                    isLiked={likedArtworks.has(artwork.id)}
                    size="small"
                    compact={true}
                    isLiking={likingArtworks.has(artwork.id)}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="p-4 border-b border-white/40">
            <button
              onClick={onGetLikedArtworks}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-red-500 bg-white text-red-500 rounded-xl transition-colors hover:bg-gradient-to-r hover:from-red-600 hover:to-red-500 hover:text-white transition-all duration-300 disabled:from-gray-400 disabled:to-gray-500 shadow-lg font-medium focus:outline-none disabled:cursor-not-allowed"
              aria-label="See liked artworks"
            >
              <Heart size={18} />
              <span>See Liked Artworks</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
