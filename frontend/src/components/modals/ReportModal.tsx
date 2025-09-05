import React, { useState, useEffect, useRef, useCallback } from "react";
import { X, Flag, AlertTriangle } from "lucide-react";
import type { ReportModalProps } from "../../types/artwork";

export const ReportModal = ({
  onClose,
  onSubmit,
  reportReasons,
  artworkTitle,
}: ReportModalProps) => {
  const [selectedReasonId, setSelectedReasonId] = useState<number | null>(null);
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const selectedReason = reportReasons.find((r) => r.id === selectedReasonId);
  const showDescriptionField = selectedReason?.code === "other";

  const handleClose = useCallback(() => {
    setSelectedReasonId(null);
    setDescription("");
    setIsSubmitting(false);
    onClose();
  }, [onClose]);

  // Handle escape key press and focus management
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose();
      }
    };

    // Add event listener
    document.addEventListener("keydown", handleEscapeKey);

    // Prevent body scroll when modal is open
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = "hidden";

    // Focus the modal for accessibility
    if (modalRef.current) {
      modalRef.current.focus();
    }

    // Cleanup
    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
      document.body.style.overflow = originalStyle;
    };
  }, [handleClose]);

  // Handle click outside
  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      handleClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedReasonId) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(selectedReasonId, description.trim() || undefined);
      handleClose();
    } catch (error) {
      console.error("Failed to submit report:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="bg-gradient-to-r from-red-500 to-orange-500 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Flag size={24} />
              <h2 id="modal-title" className="text-xl font-semibold">
                Report Artwork
              </h2>
            </div>
            <button
              onClick={handleClose}
              disabled={isSubmitting}
              className="p-1 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          {artworkTitle && (
            <p className="mt-2 text-white/90 text-sm">"{artworkTitle}"</p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Why are you reporting this artwork?
            </label>
            <div className="space-y-2">
              {reportReasons.map((reason) => (
                <label
                  key={reason.id}
                  className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedReasonId === reason.id
                      ? "border-red-500 bg-red-50"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="reason"
                    value={reason.id}
                    checked={selectedReasonId === reason.id}
                    onChange={() => setSelectedReasonId(reason.id)}
                    disabled={isSubmitting}
                    className="text-red-500 focus:ring-red-500"
                  />
                  <span className="ml-3 text-sm font-medium text-gray-900">
                    {reason.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {showDescriptionField && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Please provide additional details
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isSubmitting}
                rows={3}
                placeholder="Describe the issue in detail..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none"
                maxLength={500}
              />
              <p className="text-xs text-gray-500 mt-1">
                {description.length}/500 characters
              </p>
            </div>
          )}

          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle
                size={16}
                className="text-amber-600 mt-0.5 flex-shrink-0"
              />
              <div className="text-sm text-amber-800">
                <p className="font-medium mb-1">Important Notice</p>
                <p>
                  Reports are reviewed by our moderation team. False reports may
                  result in restrictions on your account.
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!selectedReasonId || isSubmitting}
              className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Submitting..." : "Submit Report"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
