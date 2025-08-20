import { useEffect } from "react";

interface MetaOptions {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
}

export function useDocumentMeta({
  title,
  description,
  keywords,
  image,
  url,
  type = "website",
}: MetaOptions) {
  useEffect(() => {
    const originalTitle = document.title;
    const metaTags: Array<{
      element: HTMLElement;
      originalContent: string;
      attribute: string;
    }> = [];

    if (title) {
      document.title = title;
    }

    const setMetaTag = (selector: string, content: string) => {
      let element = document.querySelector(selector) as HTMLMetaElement;
      if (!element) {
        element = document.createElement("meta");
        if (selector.includes("property=")) {
          element.setAttribute("property", selector.split('"')[1]);
        } else {
          element.setAttribute("name", selector.split('"')[1]);
        }
        document.head.appendChild(element);
      }
      const originalContent = element.getAttribute("content") || "";
      element.setAttribute("content", content);
      metaTags.push({ element, originalContent, attribute: "content" });
    };

    if (description) {
      setMetaTag('meta[name="description"]', description);
      setMetaTag('meta[property="og:description"]', description);
      setMetaTag('meta[property="twitter:description"]', description);
    }

    if (keywords) {
      setMetaTag('meta[name="keywords"]', keywords);
    }

    if (url) {
      let canonicalLink = document.querySelector(
        'link[rel="canonical"]',
      ) as HTMLLinkElement;
      if (!canonicalLink) {
        canonicalLink = document.createElement("link");
        canonicalLink.rel = "canonical";
        document.head.appendChild(canonicalLink);
      }
      const originalHref = canonicalLink.getAttribute("href") || "";
      canonicalLink.href = url;
      metaTags.push({
        element: canonicalLink,
        originalContent: originalHref,
        attribute: "href",
      });

      setMetaTag('meta[property="og:url"]', url);
      setMetaTag('meta[property="twitter:url"]', url);
    }

    if (title) {
      setMetaTag('meta[property="og:title"]', title);
      setMetaTag('meta[property="twitter:title"]', title);
    }

    if (image) {
      setMetaTag('meta[property="og:image"]', image);
      setMetaTag('meta[property="twitter:image"]', image);
    }

    if (type) {
      setMetaTag('meta[property="og:type"]', type);
    }

    return () => {
      document.title = originalTitle;
      metaTags.forEach(({ element, originalContent, attribute }) => {
        if (originalContent === "") {
          element.remove();
        } else {
          element.setAttribute(attribute, originalContent);
        }
      });
    };
  }, [title, description, keywords, image, url, type]);
}
