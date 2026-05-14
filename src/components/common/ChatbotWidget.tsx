"use client";

import { useEffect, useContext } from "react";
import { ThemeContext } from "@/context/ThemeContext";
import chatbotConfig, { getCrispStyling } from "@/config/chatbotConfig";

/**
 * ChatbotWidget Component
 * Integrates Crisp Chat widget with theme support
 * Positioned bottom-left, minimizable, and responsive
 */
export default function ChatbotWidget() {
  const themeContext = useContext(ThemeContext);
  const theme = themeContext?.theme || "light";

  useEffect(() => {
    // Skip if Website ID is not configured
    if (!chatbotConfig.websiteId) {
      console.warn(
        "Crisp Website ID not configured. Set NEXT_PUBLIC_CRISP_WEBSITE_ID in environment variables."
      );
      return;
    }

    // Initialize Crisp Chat
    initializeCrisp(theme);
  }, [theme]);

  return null; // This component doesn't render anything visible; it just manages Crisp
}

/**
 * Initialize Crisp Chat widget
 */
function initializeCrisp(theme: "light" | "dark") {
  if (typeof window === "undefined") return;

  // Prevent multiple initializations
  if (window.$crisp) {
    return;
  }

  // Set up Crisp global variable
  // Expose website id so Crisp can validate domain
  window.CRISP_WEBSITE_ID = chatbotConfig.websiteId;

  // Initialize Crisp queue (preserve if already present)
  window.$crisp = window.$crisp || [];

  // Define CRISP_SETTINGS object
  window.CRISP_SETTINGS = {
    // Display settings
    "display:full_screen_desktop": false,
    "display:mobile_best_experience": false,
    "display:position_horizontal": chatbotConfig.position.horizontalAlign,
    "display:position_vertical": chatbotConfig.position.verticalAlign,

    // Behavior settings
    ...(chatbotConfig.behavior.minimizedByDefault && {
      "display:show": false,
    }),

    // Color and styling
    ...getCrispStyling(theme),

    // Bot identification
    "website:name": chatbotConfig.companyName,

    // Locale
    "session:data": {
      segment: "website_visitor",
    },
  };

  // Load Crisp script dynamically
  const script = document.createElement("script");
  script.src = "https://client.crisp.chat/l.js";
  script.async = true;

  script.onload = () => {
    // Once loaded, configure Crisp
    if (window.$crisp) {
      // Set bot identity
      window.$crisp.push([
        "set",
        "session:data",
        {
          support_tier: "silver",
          user_type: "customer",
        },
      ]);

      // Set chat greeting
      window.$crisp.push([
        "set",
        "chat:message",
        {
          composer_suggestion_text: chatbotConfig.greeting.message,
        },
      ]);

      // Verify widget is visible
      setTimeout(() => {
        // Show widget after delay to ensure DOM is ready
        window.$crisp.push(["do", "chat:show"]);
        // Helpful hint when developing locally: if the widget doesn't appear,
        // check that your Crisp Website settings include your local dev URL
        // (e.g. http://localhost:3000) in the list of allowed Website domains.
      }, 1000);
    }
  };

  script.onerror = () => {
    console.error("Failed to load Crisp Chat script");
  };

  document.body.appendChild(script);
}

/**
 * Extend Window interface to include Crisp globals
 */
declare global {
  interface Window {
    $crisp: any[];
    CRISP_SETTINGS: Record<string, any>;
    CRISP_WEBSITE_ID?: string;
  }
}
