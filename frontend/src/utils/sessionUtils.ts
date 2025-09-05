/**
 * Generates a unique session ID for consistent search pagination
 */
export const generateSessionId = (): string => {
  // Use crypto.randomUUID if available (modern browsers)
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  // Fallback to timestamp + random for older browsers
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};
