import { useMemo } from "react";
import { Search, X } from "lucide-react";
import type { SearchBarProps } from "../../types/artwork";

export const SearchBar = ({
  value,
  onChange,
  onFeelingLucky,
  placeholder = "Search artworks, artists, genres...",
}: SearchBarProps) => {
  const quickSearches = useMemo(
    () => [
      "Impressionism",
      "Modern Art",
      "Renaissance",
      "Abstract",
      "Portraits",
    ],
    [],
  );

  return (
    <div className="relative max-w-3xl mx-auto">
      <div className="relative">
        <Search
          className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400"
          size={20}
        />

        <input
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-14 pr-12 py-4 bg-white/90 backdrop-blur-lg border border-white/60 rounded-2xl focus:ring-4 focus:ring-[#d4c7ff]/50 focus:border-[#7c3aed] transition-all duration-300 text-lg placeholder-gray-500 shadow-lg text-gray-700 hover:bg-white focus:bg-white focus:outline-none"
          aria-label="Search for artworks"
        />

        {value && (
          <button
            onClick={() => onChange("")}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors"
            aria-label="Clear search"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <div className="flex gap-2 mt-4 justify-center flex-wrap">
        {quickSearches.map((tag) => (
          <button
            key={tag}
            onClick={() => onChange(tag)}
            className="px-4 py-2 bg-white/70 backdrop-blur-sm text-gray-600 rounded-full hover:bg-orange-100 hover:text-orange-700 transition-all duration-300 font-medium border border-white/50 hover:border-orange-200 hover:scale-105 text-sm focus:ring-2 focus:ring-[#7c3aed] focus:outline-none"
            aria-label={`Search for ${tag}`}
          >
            {tag}
          </button>
        ))}
        <button
          onClick={() => onFeelingLucky()}
          className="px-4 py-2 bg-gradient-to-r from-orange-400 to-orange-500 backdrop-blur-sm text-white rounded-full hover:from-orange-500 hover:to-orange-600 transition-all duration-300 font-medium border border-orange-300 hover:border-orange-400 hover:scale-105 text-sm focus:ring-2 focus:ring-orange-300 focus:outline-none"
          aria-label="Get random artwork suggestions"
        >
          I'm Feeling Lucky!
        </button>
      </div>
    </div>
  );
};
