export interface Artwork {
  id: string;
  title: string;
  artist: string;
  image_path: string;
  thumb_path: string;
  likes: number;
  genre?: string;
  year?: string;
}

export interface ArtworkCardProps {
  artwork: Artwork;
  showAddButton?: boolean;
  showRemoveButton?: boolean;
  onAdd: (artwork: Artwork) => void;
  onRemove: (artworkId: string) => void;
  onToggleLike: (artworkId: string, isLiked: boolean) => void;
  onView: (artwork: Artwork) => void;
  size?: "small" | "default" | "large";
  isLiked?: boolean;
  compact?: boolean;
  isInCollection?: boolean;
  isLiking?: boolean;
  recommendationId?: number | null;
}

export interface CollectionSidebarProps {
  selectedArtworks: Artwork[];
  onRemove: (artworkId: string) => void;
  onToggleLike: (artworkId: string, isLiked: boolean) => void;
  onView: (artwork: Artwork) => void;
  likedArtworks: Set<string>;
  onGetRecommendations: () => void;
  onGetLikedArtworks: () => void;
  onClearCollection: () => void;
  loading: boolean;
  isOpen: boolean;
  onToggle: () => void;
  likingArtworks?: Set<string>;
}

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onFeelingLucky: () => void;
  placeholder?: string;
}

export interface ArtworkGridProps {
  artworks: Artwork[];
  title: string;
  subtitle?: string;
  showAddButton?: boolean;
  onAdd: (artwork: Artwork) => void;
  onRemove: (artworkId: string) => void;
  onToggleLike: (artworkId: string, isLiked: boolean) => void;
  onView: (artwork: Artwork) => void;
  likedArtworks?: Set<string>;
  selectedArtworks?: Artwork[];
  likingArtworks?: Set<string>;
  recommendationId?: number | null;
}

export interface DetailViewProps {
  artwork: Artwork;
  onBack: () => void;
  onToggleLike: (artworkId: string, isLiked: boolean) => void;
  onAdd: (artwork: Artwork) => void;
  onRemove: (artworkId: string) => void;
  onReport: (artworkId: string) => void;
  onShare?: (artworkId: string, recommendationId?: number | null) => void;
  isLiked?: boolean;
  isInCollection?: boolean;
  isLiking?: boolean;
  recommendationId?: number | null;
  isSharing?: boolean;
}

export interface LoadingSpinnerProps {
  message?: string;
}

export interface ReportModalProps {
  onClose: () => void;
  onSubmit: (reasonId: number, description?: string) => Promise<void>;
  reportReasons: ReportReason[];
  artworkTitle?: string;
}

export interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
}

export interface StatsCardProps {
  icon: React.ComponentType<{ size: number; className?: string }>;
  label: string;
  value: number;
  color?: "purple" | "blue" | "green" | "orange";
}

export interface ReportReason {
  id: number;
  label: string;
  code: string;
  is_active: boolean;
}

export interface ReportCreate {
  artwork_id: number;
  reason_id: number;
  description?: string;
}

export interface Report {
  id: number;
  artwork_id: number;
  reason_id: number;
  description?: string;
  created_at: string;
  status: "pending" | "reviewed" | "dismissed" | "action_taken";
}

// Context Types
export type ViewMode = "search" | "recommendations" | "liked";

export interface ArtworkContextType {
  userIdentifier: string;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchResults: Artwork[];
  numSearchResults: number;
  selectedArtworks: Artwork[];
  recommendations: Artwork[];
  likedArtworks: Set<string>;
  loading: boolean;
  error: string;
  toggleLike: (
    artworkId: string,
    isCurrentlyLiked: boolean,
    recommendationId?: number | null,
  ) => Promise<void>;
  getRecommendations: () => Promise<void>;
  getLikedArtworks: (page?: number) => Promise<void>;
  addToSelected: (artwork: Artwork) => void;
  removeFromSelected: (artworkId: string) => void;
  currentPage: number;
  setCurrentPage: (page: number | ((prev: number) => number)) => void;
  onFeelingLucky: () => Promise<void>;
  clearRecommendations: () => void;
  clearCollection: () => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  currentRecommendationId: number | null;
}

export interface ArtworkProviderProps {
  children: React.ReactNode;
}
