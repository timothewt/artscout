const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export const artworkService = {
  async search(
    query: string,
    num_items: number = 12,
    page: number = 0,
    sessionId: string = "",
  ) {
    try {
      const params = new URLSearchParams({
        q: query,
        k: num_items.toString(),
        page: page.toString(),
      });

      if (sessionId) {
        params.append("session_id", sessionId);
      }

      const response = await fetch(
        `${API_BASE}/artworks?${params.toString()}`,
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        },
      );
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`Search failed: ${response.status} - ${errorData}`);
      }
      return response.json();
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error("Network error - please check your connection");
      }
      throw error;
    }
  },

  async getArtworkById(
    artworkId: string,
    userIdentifier?: string,
    recommendationId?: number,
  ) {
    try {
      let url = `${API_BASE}/artworks/${artworkId}`;
      const params = new URLSearchParams();

      if (userIdentifier) params.append("user_identifier", userIdentifier);
      if (recommendationId)
        params.append("recommendation_id", recommendationId.toString());

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url, {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Artwork not found");
        }
        const errorData = await response.text();
        throw new Error(
          `Failed to load artwork: ${response.status} - ${errorData}`,
        );
      }
      return response.json();
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error("Network error - please check your connection");
      }
      throw error;
    }
  },

  async getArtworksByIds(
    artworkIds: Set<string>,
    num_items: number = 12,
    page: number = 0,
  ) {
    try {
      const queryIds = Array.from(artworkIds)
        .reverse()
        .map((id) => `ids=${encodeURIComponent(id)}`)
        .join("&");
      const response = await fetch(
        `${API_BASE}/artworks?${queryIds}&k=${num_items}&page=${page}`,
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        },
      );
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`Search failed: ${response.status} - ${errorData}`);
      }
      return response.json();
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error("Network error - please check your connection");
      }
      throw error;
    }
  },

  async likeArtwork(
    artworkId: string,
    userIdentifier: string,
    recommendationId?: number | null,
  ) {
    try {
      let url = `${API_BASE}/artworks/${artworkId}/like?user_identifier=${encodeURIComponent(userIdentifier)}`;

      if (recommendationId) {
        url += `&recommendation_id=${recommendationId}`;
      }

      const response = await fetch(url, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) {
        throw new Error(`Failed to like artwork: ${response.status}`);
      }
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error("Network error - please check your connection");
      }
      throw error;
    }
  },

  async unlikeArtwork(artworkId: string, userIdentifier: string) {
    try {
      const response = await fetch(
        `${API_BASE}/artworks/${artworkId}/like?user_identifier=${encodeURIComponent(userIdentifier)}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        },
      );
      if (!response.ok) {
        throw new Error(`Failed to unlike artwork: ${response.status}`);
      }
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error("Network error - please check your connection");
      }
      throw error;
    }
  },

  async getRecommendations(
    artworkIds: string[],
    userIdentifier: string,
    likedArtworkIds: string[] = [],
    k = 12,
  ) {
    try {
      const response = await fetch(`${API_BASE}/artworks/recommendations`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          collection_ids: artworkIds.map((id) => parseInt(id)),
          likes_ids: likedArtworkIds.map((id) => parseInt(id)),
          user_identifier: userIdentifier,
          k,
        }),
      });
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(
          `Recommendations failed: ${response.status} - ${errorData}`,
        );
      }
      return response.json();
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error("Network error - please check your connection");
      }
      throw error;
    }
  },

  async getRandomArtworks(k = 8) {
    try {
      const response = await fetch(`${API_BASE}/artworks/random?k=${k}`, {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(
          `Random artworks failed: ${response.status} - ${errorData}`,
        );
      }
      return response.json();
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error("Network error - please check your connection");
      }
      throw error;
    }
  },

  async fetchReportReasons() {
    try {
      const response = await fetch(`${API_BASE}/report-reasons`, {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(
          `Failed to fetch report reasons: ${response.status} - ${errorData}`,
        );
      }
      return response.json();
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error("Network error - please check your connection");
      }
      throw error;
    }
  },

  async shareArtwork(
    artworkId: string,
    userIdentifier: string,
    recommendationId?: number | null,
  ) {
    try {
      let url = `${API_BASE}/artworks/${artworkId}/share?user_identifier=${encodeURIComponent(userIdentifier)}`;

      if (recommendationId) {
        url += `&recommendation_id=${recommendationId}`;
      }

      const response = await fetch(url, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) {
        throw new Error(`Failed to track share: ${response.status}`);
      }
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error("Network error - please check your connection");
      }
      throw error;
    }
  },

  async reportArtwork(
    artworkId: string,
    reasonId: number,
    description?: string,
  ) {
    try {
      const response = await fetch(`${API_BASE}/reports`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          artwork_id: parseInt(artworkId),
          reason_id: reasonId,
          description: description || "",
        }),
      });
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(
          `Failed to report artwork: ${response.status} - ${errorData}`,
        );
      }
      return response.json();
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error("Network error - please check your connection");
      }
      throw error;
    }
  },
};
