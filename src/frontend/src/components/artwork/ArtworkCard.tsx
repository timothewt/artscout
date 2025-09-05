import { Heart, Eye, Plus, X } from "lucide-react";
import { useState, useEffect } from "react";
import type { ArtworkCardProps } from "../../types/artwork";

export const ArtworkCard = ({
  artwork,
  showAddButton = false,
  showRemoveButton = false,
  onAdd,
  onRemove,
  onToggleLike,
  onView,
  size = "default",
  isLiked = false,
  compact = false,
  isInCollection = false,
  isLiking = false,
}: ArtworkCardProps) => {
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    setIsTouchDevice("ontouchstart" in window || navigator.maxTouchPoints > 0);
  }, []);

  const cardSizes = {
    small: "h-32",
    default: compact ? "h-40" : "h-64",
    large: "h-80",
  };

  return (
    <div
      className={`group relative bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg hover:shadow-2xl transition-transform duration-300 will-change-transform overflow-hidden border border-white/40 hover:border-[#7c3aed]/70 hover:-translate-y-2 ${compact ? "h-auto" : ""} ${isTouchDevice ? "shadow-md border-gray-200" : ""}`}
    >
      {!isTouchDevice && (
        <div className="absolute inset-0 bg-gradient-to-br from-[#3e185f]/10 via-transparent to-[#7c3aed]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-400" />
      )}

      <div className="relative overflow-hidden rounded-t-2xl">
        <img
          src={artwork.thumb_path}
          alt={artwork.title}
          className={`w-full ${cardSizes[size]} object-cover ${!isTouchDevice ? "transition-transform duration-300 will-change-transform group-hover:scale-105" : ""}`}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "https://placehold.co/600x400?text=Artwork+Preview";
          }}
        />
        <div
          className={`absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent transition-all duration-400 ${
            isTouchDevice ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        />

        <div
          className={`absolute top-3 right-3 flex gap-2 ${
            isTouchDevice
              ? "opacity-100"
              : "opacity-0 group-hover:opacity-100 transition-all duration-400 transform translate-y-2 group-hover:translate-y-0"
          }`}
        >
          {showAddButton && (
            <button
              onClick={() => {
                if (isInCollection) {
                  onRemove(artwork.id);
                } else {
                  onAdd(artwork);
                }
              }}
              className={`text-white p-2.5 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-110 backdrop-blur-sm focus:ring-2 focus:outline-none ${
                isInCollection
                  ? "bg-red-500 hover:bg-red-600 focus:ring-red-300"
                  : "bg-emerald-500 hover:bg-emerald-600 focus:ring-emerald-300"
              }`}
              title={
                isInCollection ? "Remove from collection" : "Add to collection"
              }
              aria-label={`${isInCollection ? "Remove" : "Add"} ${artwork.title} ${isInCollection ? "from" : "to"} collection`}
            >
              {isInCollection ? <X size={16} /> : <Plus size={16} />}
            </button>
          )}

          {showRemoveButton && (
            <button
              onClick={() => onRemove(artwork.id)}
              className="bg-red-500 hover:bg-red-600 text-white p-2.5 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-110 backdrop-blur-sm focus:ring-2 focus:ring-red-300 focus:outline-none"
              title="Remove from collection"
              aria-label={`Remove ${artwork.title} from collection`}
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div
          className={`absolute bottom-0 left-0 right-0 p-3 ${
            isTouchDevice
              ? "transform translate-y-0"
              : "transform translate-y-full group-hover:translate-y-0 transition-transform duration-400"
          }`}
        >
          <div className="flex gap-2">
            <button
              onClick={() => onToggleLike(artwork.id, isLiked)}
              disabled={isLiking}
              className={`flex items-center gap-2 px-3 py-2 backdrop-blur-sm rounded-full transition-all duration-300 hover:scale-105 shadow-lg font-medium text-sm focus:ring-2 focus:ring-red-300 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 ${
                isLiked
                  ? "bg-red-500 text-white"
                  : "bg-white/90 text-red-500 hover:bg-red-50"
              }`}
              aria-label={`${isLiked ? "Unlike" : "Like"} ${artwork.title} (${artwork.likes} likes)`}
            >
              <Heart size={14} className={isLiked ? "fill-current" : ""} />
              <span>{isLiking ? "..." : artwork.likes}</span>
            </button>

            <button
              onClick={() => onView(artwork)}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-white/90 backdrop-blur-sm text-gray-700 hover:bg-[#5b2c87] hover:text-white rounded-full transition-all duration-300 hover:scale-105 shadow-lg font-medium text-sm focus:ring-2 focus:ring-[#7c3aed] focus:outline-none"
              aria-label={`View details for ${artwork.title}`}
            >
              <Eye size={14} />
              <span>View</span>
            </button>
          </div>
        </div>
      </div>

      <div className={`p-${compact ? "3" : "4"}`}>
        <h3
          className={`font-bold ${compact ? "text-sm" : "text-lg"} mb-1 text-gray-800 group-hover:text-[#3e185f] transition-colors duration-300 line-clamp-2`}
        >
          {artwork.title}
        </h3>
        <p
          className={`text-gray-600 font-medium mb-3 ${compact ? "text-xs" : "text-sm"}`}
        >
          {artwork.artist}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {artwork.genre && (
            <span
              className={`px-2.5 py-1 bg-[#e9e5ff] text-[#3e185f] ${compact ? "text-xs" : "text-xs"} rounded-full font-semibold`}
            >
              {artwork.genre}
            </span>
          )}
          {artwork.year && (
            <span
              className={`px-2.5 py-1 bg-blue-100 text-blue-700 ${compact ? "text-xs" : "text-xs"} rounded-full font-semibold`}
            >
              {artwork.year}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
