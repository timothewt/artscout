import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { artworkService } from "../services/artworkService";
import type { ReportReason } from "../types/artwork";

export const useReportModal = () => {
  const [reportReasons, setReportReasons] = useState<ReportReason[]>([]);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [artworkToReport, setArtworkToReport] = useState<string | null>(null);

  // Fetch report reasons when hook is used
  useEffect(() => {
    const fetchReportReasons = async () => {
      try {
        const reasons = await artworkService.fetchReportReasons();
        setReportReasons(reasons);
      } catch (error) {
        console.error("Failed to fetch report reasons:", error);
      }
    };

    fetchReportReasons();
  }, []);

  const handleReport = async (artworkId: string) => {
    if (reportReasons.length === 0) {
      console.error("Report reasons not loaded yet. Please try again.");
      return;
    }

    setArtworkToReport(artworkId);
    setReportModalOpen(true);
  };

  const handleReportSubmit = async (reasonId: number, description?: string) => {
    if (!artworkToReport) return;

    try {
      await artworkService.reportArtwork(
        artworkToReport,
        reasonId,
        description,
      );
      toast.success(
        "Artwork reported successfully. Thank you for your feedback! 🛡️",
      );
    } catch (error) {
      console.error("Failed to report artwork:", error);
      toast.error("Failed to report artwork. Please try again.");
      throw error; // Re-throw so modal can handle the error
    }
  };

  const handleReportModalClose = () => {
    setReportModalOpen(false);
    setArtworkToReport(null);
  };

  return {
    reportReasons,
    reportModalOpen,
    artworkToReport,
    handleReport,
    handleReportSubmit,
    handleReportModalClose,
  };
};
