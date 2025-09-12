import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { ArtworkProvider } from "./contexts/ArtworkContext";
import HomePage from "./pages/HomePage";
import ArtworkHome from "./pages/ArtworkHome";
import ArtworkPage from "./pages/ArtworkPage";

function App() {
  return (
    <ArtworkProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/app" element={<ArtworkHome />} />
          <Route path="/artwork/:id" element={<ArtworkPage />} />
        </Routes>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 2000,
            style: {
              background: "#10b981",
              color: "#fff",
              fontWeight: "500",
              borderRadius: "12px",
              boxShadow:
                "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
            },
          }}
        />
      </Router>
    </ArtworkProvider>
  );
}

export default App;
