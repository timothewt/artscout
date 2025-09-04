import { ArtworkCard } from "./ArtworkCard";
import type { ArtworkGridProps } from "../../types/artwork";

export const ArtworkGrid = ({
  artworks,
  title,
  subtitle,
  showAddButton = false,
  onAdd,
  onRemove,
  onToggleLike,
  onView,
  likedArtworks = new Set(),
  selectedArtworks = [],
  likingArtworks = new Set(),
}: ArtworkGridProps) => {
  if (!artworks.length) return null;

  return (
    <div className="mb-12">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2 text-gray-800">{title}</h2>
        {subtitle && (
          <p className="text-lg text-gray-600 font-medium">{subtitle}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
        {artworks.map((artwork) => {
          const isInCollection = selectedArtworks.some(
            (selected) => selected.id === artwork.id,
          );
          return (
            <ArtworkCard
              key={artwork.id}
              artwork={artwork}
              showAddButton={showAddButton}
              onAdd={onAdd}
              onRemove={onRemove}
              onToggleLike={onToggleLike}
              onView={onView}
              isLiked={likedArtworks.has(artwork.id)}
              isInCollection={isInCollection}
              isLiking={likingArtworks.has(artwork.id)}
            />
          );
        })}
      </div>
    </div>
  );
};
