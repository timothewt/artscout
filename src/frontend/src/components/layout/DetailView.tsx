import { ArrowLeft, Flag, Heart, Plus, X, Share2 } from "lucide-react";
import toast from "react-hot-toast";
import { AnimatedBackground } from "./AnimatedBackground";
import { Footer } from "./Footer";
import type { DetailViewProps } from "../../types/artwork";

export const DetailView = ({
  artwork,
  onBack,
  onToggleLike,
  onAdd,
  onRemove,
  onReport,
  isLiked = false,
  isInCollection = false,
  isLiking = false,
}: DetailViewProps) => (
  <div className="min-h-screen bg-gradient-to-br from-[#f3f1ff] via-[#e9e5ff] to-orange-50 relative overflow-hidden flex flex-col">
    <AnimatedBackground />

    <div className="relative z-10 max-w-6xl mx-auto p-6 flex-1">
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-3 px-6 py-3 bg-white/90 backdrop-blur-lg text-gray-700 rounded-xl hover:bg-white shadow-lg hover:shadow-xl transition-all duration-300 font-medium border border-white/50"
      >
        <ArrowLeft size={20} />
        <span>Back to Gallery</span>
      </button>

      <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl overflow-hidden border border-white/60">
        <div className="flex flex-col lg:flex-row">
          <div className="lg:w-3/5 flex items-center justify-center order-2 lg:order-1">
            <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl overflow-hidden m-4 lg:m-6 w-full">
              <div className="flex items-center justify-center p-4 lg:p-6 min-h-[250px]">
                <img
                  src={artwork.image_path}
                  alt={`${artwork.title} by ${artwork.artist}${artwork.year ? ` (${artwork.year})` : ""}${artwork.genre ? ` - ${artwork.genre} artwork` : ""}`}
                  className="max-w-full h-auto object-contain shadow-2xl rounded-lg transition-transform duration-300 hover:scale-105 max-h-[60vh] lg:max-h-[70vh]"
                  loading="eager"
                  decoding="async"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "https://placehold.co/600x400?text=Artwork+Preview";
                  }}
                />
              </div>
              <div className="absolute inset-0 opacity-5 pointer-events-none">
                <div className="w-full h-full bg-gradient-to-br from-[#d4c7ff] via-[#e9e5ff] to-orange-200"></div>
              </div>
            </div>
          </div>

          <div className="lg:w-2/5 p-6 lg:p-8 flex flex-col justify-center order-1 lg:order-2">
            <div className="mb-6">
              <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-[#3e185f] to-[#5b2c87] bg-clip-text text-transparent">
                {artwork.title}
              </h1>
              <h2 className="text-2xl text-gray-600 mb-6 font-medium">
                by {artwork.artist}
              </h2>
            </div>

            <div className="space-y-4 mb-8">
              {artwork.genre && (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider w-16">
                    Genre
                  </span>
                  <span className="px-4 py-2 bg-[#e9e5ff] text-[#3e185f] rounded-lg font-bold">
                    {artwork.genre}
                  </span>
                </div>
              )}

              {artwork.year && (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider w-16">
                    Year
                  </span>
                  <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-bold">
                    {artwork.year}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex gap-3">
                <button
                  onClick={() => onToggleLike(artwork.id, isLiked)}
                  disabled={isLiking}
                  className={`flex items-center justify-center gap-3 px-6 py-4 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 font-bold flex-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 ${
                    isLiked
                      ? "bg-red-500 hover:bg-red-600 text-white"
                      : "bg-white border-2 border-red-200 text-red-500 hover:bg-red-50"
                  }`}
                >
                  <Heart size={24} className={isLiked ? "fill-current" : ""} />
                  <span>
                    {isLiking ? "Processing..." : isLiked ? "Unlike" : "Like"} (
                    {artwork.likes})
                  </span>
                </button>

                <button
                  onClick={() => {
                    const currentUrl = `${window.location.origin}/artwork/${artwork.id}`;
                    navigator.clipboard
                      .writeText(currentUrl)
                      .then(() => {
                        toast.success("Link copied to clipboard! 🔗");
                      })
                      .catch(() => {
                        const textArea = document.createElement("textarea");
                        textArea.value = currentUrl;
                        document.body.appendChild(textArea);
                        textArea.select();
                        document.execCommand("copy");
                        document.body.removeChild(textArea);
                        toast.success("Link copied to clipboard! 🔗");
                      });
                  }}
                  className="flex items-center justify-center px-3 py-4 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 bg-white border-2 border-blue-200 text-blue-600 hover:bg-blue-50"
                  title="Share"
                >
                  <Share2 size={20} />
                </button>

                <button
                  onClick={() => onReport(artwork.id)}
                  className="flex items-center justify-center px-3 py-4 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 bg-white border-2 border-orange-200 text-orange-600 hover:bg-orange-50"
                  title="Report"
                >
                  <Flag size={20} />
                </button>
              </div>

              <button
                onClick={() =>
                  isInCollection ? onRemove(artwork.id) : onAdd(artwork)
                }
                className={`flex items-center justify-center gap-3 px-6 py-4 text-white rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 font-bold ${
                  isInCollection
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-emerald-500 hover:bg-emerald-600"
                }`}
              >
                {isInCollection ? <X size={24} /> : <Plus size={24} />}
                <span>
                  {isInCollection
                    ? "Remove from Collection"
                    : "Add to Collection"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  </div>
);
