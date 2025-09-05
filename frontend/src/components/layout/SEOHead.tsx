import { useDocumentMeta } from "../../hooks/useDocumentMeta";
import type { SEOHeadProps } from "../../types/artwork";

export default function SEOHead({
  title = "ArtScout - Discover Artworks with AI-Powered Recommendations",
  description = "Discover extraordinary artworks with AI-powered recommendations. Explore, collect, and get personalized art suggestions from thousands of curated pieces on ArtScout.",
  keywords = "art discovery, artwork recommendations, AI art, art collection, art search, contemporary art, fine art, digital art gallery",
  image = "https://artscout.online/og-image.png",
  url = "https://artscout.online",
  type = "website",
}: SEOHeadProps) {
  useDocumentMeta({ title, description, keywords, image, url, type });
  return null;
}
