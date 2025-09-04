import type { LoadingSpinnerProps } from "../../types/artwork";

export const LoadingSpinner = ({
  message = "Searching artworks...",
}: LoadingSpinnerProps) => (
  <div className="text-center py-16">
    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-[#3e185f] to-[#5b2c87] rounded-full shadow-xl mb-4">
      <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
    </div>
    <p className="text-lg text-gray-600 font-medium">{message}</p>
  </div>
);
