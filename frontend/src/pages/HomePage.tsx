import React from "react";
import { useNavigate } from "react-router-dom";
import { Search, Sparkles, Plus, ArrowRight, Play } from "lucide-react";
import { AnimatedBackground, Footer, SEOHead } from "../components";

export default function HomePage() {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate("/app");
  };

  return (
    <>
      <SEOHead />
      <div className="min-h-screen bg-gradient-to-br from-[#f3f1ff] via-[#e9e5ff] to-orange-50 relative flex flex-col">
        <AnimatedBackground />

        {/* Main Content */}
        <div className="flex-1 relative z-10 flex flex-col">
          <div className="max-w-6xl mx-auto p-6 flex-1">
            {/* Hero Section */}
            <div className="text-center py-16 lg:py-24">
              <div className="mb-8">
                <img
                  src="/logo.png"
                  alt="ArtScout - AI-powered art discovery platform"
                  className="h-20 lg:h-24 object-contain mx-auto"
                />
              </div>

              <h1 className="text-4xl lg:text-6xl font-bold text-gray-800 mb-6 leading-tight">
                Discover Art That
                <span className="bg-gradient-to-r from-purple-600 to-orange-500 bg-clip-text text-transparent block lg:inline lg:ml-3">
                  Speaks to You
                </span>
              </h1>

              <p className="text-xl lg:text-2xl text-gray-600 font-medium mb-8 max-w-3xl mx-auto leading-relaxed">
                Explore 81,000+ curated artworks with AI-powered recommendations
                tailored to your unique taste and preferences.
              </p>

              <button
                onClick={handleGetStarted}
                className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-purple-600 to-orange-500 text-white rounded-2xl hover:from-purple-700 hover:to-orange-600 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 font-semibold text-lg focus:ring-2 focus:ring-purple-300 focus:outline-none"
              >
                <Sparkles size={24} />
                <span>Start Discovering</span>
                <ArrowRight size={20} />
              </button>
            </div>

            {/* Demo Section */}
            <div className="mb-16 lg:mb-24">
              <div className="max-w-4xl mx-auto">
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-4 lg:p-8 border border-white/40">
                  <div className="bg-white/80 relative  overflow-hidden bg-gray-100">
                    <video
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-auto bg-white/80 object-contain"
                    >
                      <source src="/demo.mp4" type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                  </div>
                </div>
              </div>
            </div>

            {/* How It Works Section */}
            <div className="mb-16 lg:mb-24">
              <h2 className="text-3xl lg:text-4xl font-bold text-center text-gray-800 mb-12">
                How ArtScout Works
              </h2>

              <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
                {/* Step 1 */}
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <Search size={32} className="text-blue-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-4">
                    1. Search & Explore
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    Browse through thousands of curated artworks using our
                    intelligent search. Find pieces by title, artist, or style
                    that catch your eye.
                  </p>
                </div>

                {/* Step 2 */}
                <div className="text-center">
                  <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <Plus size={32} className="text-emerald-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-4">
                    2. Build Your Collection
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    Add artworks to your personal collection and like pieces
                    that resonate with you. Your preferences help train our AI
                    recommendation system.
                  </p>
                </div>

                {/* Step 3 */}
                <div className="text-center">
                  <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <Sparkles size={32} className="text-purple-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-4">
                    3. Get AI Recommendations
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    Our deep learning algorithms analyze your collection to
                    suggest new artworks you'll love, with diversity and
                    relevance in mind.
                  </p>
                </div>
              </div>
            </div>

            {/* Features Grid */}
            <div className="mb-16 lg:mb-24">
              <h2 className="text-3xl lg:text-4xl font-bold text-center text-gray-800 mb-12">
                Powerful Features
              </h2>

              <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 lg:p-8 shadow-xl border border-white/40 hover:bg-white/80 transition-all duration-300">
                  <h3 className="text-xl font-bold text-gray-800 mb-3">
                    🎨 81,000+ Curated Artworks
                  </h3>
                  <p className="text-gray-600">
                    Discover an extensive collection of artworks from various
                    artists, styles, and time periods.
                  </p>
                </div>

                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 lg:p-8 shadow-xl border border-white/40 hover:bg-white/80 transition-all duration-300">
                  <h3 className="text-xl font-bold text-gray-800 mb-3">
                    🤖 Smart AI Recommendations
                  </h3>
                  <p className="text-gray-600">
                    Advanced deep learning models provide personalized
                    suggestions based on your unique taste.
                  </p>
                </div>

                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 lg:p-8 shadow-xl border border-white/40 hover:bg-white/80 transition-all duration-300">
                  <h3 className="text-xl font-bold text-gray-800 mb-3">
                    🔍 Instant Search
                  </h3>
                  <p className="text-gray-600">
                    Full-text search across artwork titles, artists, and genres
                    with lightning-fast results.
                  </p>
                </div>

                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 lg:p-8 shadow-xl border border-white/40 hover:bg-white/80 transition-all duration-300">
                  <h3 className="text-xl font-bold text-gray-800 mb-3">
                    ❤️ Personal Collections
                  </h3>
                  <p className="text-gray-600">
                    Build and manage your personal art collection, like your
                    favorites, and track your journey.
                  </p>
                </div>
              </div>
            </div>

            {/* Call to Action */}
            <div className="text-center py-16 lg:py-20">
              <div className="bg-gradient-to-r from-purple-600 to-orange-500 rounded-3xl p-8 lg:p-12 text-white shadow-2xl">
                <h2 className="text-3xl lg:text-4xl font-bold mb-6">
                  Ready to Discover Your Next Favorite Artwork?
                </h2>
                <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
                  Join thousands of art enthusiasts who have already discovered
                  their perfect artworks with ArtScout's AI-powered
                  recommendations.
                </p>
                <button
                  onClick={handleGetStarted}
                  className="inline-flex items-center gap-3 px-8 py-4 bg-white text-purple-600 rounded-2xl hover:bg-gray-50 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 font-semibold text-lg focus:ring-2 focus:ring-white focus:outline-none"
                >
                  <Sparkles size={24} />
                  <span>Start Your Journey</span>
                  <ArrowRight size={20} />
                </button>
              </div>
            </div>
          </div>

          {/* Footer */}
          <Footer />
        </div>
      </div>
    </>
  );
}
