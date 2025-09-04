import { Coffee, Gitlab } from "lucide-react";

export const Footer = () => (
  <footer className="bg-white/80 backdrop-blur-lg border-t border-white/40 mt-16">
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="text-center md:text-left">
          <p className="text-gray-600 text-sm">
            © 2025 <span className="font-semibold">Timothé Watteau</span>.
            Licensed under Apache 2.0.
          </p>
          <p className="text-gray-500 text-xs mt-1">
            Contact:{" "}
            <a
              href="mailto:contact@artscout.online"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              contact@artscout.online
            </a>
          </p>
        </div>

        <div className="flex items-center gap-4">
          <a
            href="https://gitlab.com/timothewt/artscout"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-orange-400 text-orange-500 rounded-full hover:bg-orange-50 hover:border-orange-500 hover:text-orange-600 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 font-medium text-sm focus:ring-2 focus:ring-orange-300 focus:outline-none"
            aria-label="View source on GitLab"
          >
            <Gitlab size={16} />
            <span>GitLab</span>
          </a>
          <a
            href="https://ko-fi.com/timothewt"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-400 to-orange-500 text-white rounded-full hover:from-orange-500 hover:to-orange-600 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 font-medium text-sm focus:ring-2 focus:ring-orange-300 focus:outline-none"
            aria-label="Support on Ko-fi"
          >
            <Coffee size={16} />
            <span>Support on Ko-fi</span>
          </a>
        </div>
      </div>
    </div>
  </footer>
);
