/**
 * Chatbot Widget Configuration
 * Theme, branding, and response settings for Crisp Chat integration
 */

export const chatbotConfig = {
  // Crisp Chat Settings
  websiteId: process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID || "",

  // Bot Identity
  botName: "Baskit Support",
  companyName: "Baskit",

  // Theme Colors - Matches brand identity
  colors: {
    light: {
      primary: "#FF6B35", // Golden orange - primary brand color
      secondary: "#004E89", // Deep blue
      accent: "#FFA500", // Lighter orange for hover/active states
      background: "#FFFFFF", // Light background
      text: "#1F2937", // Dark text
      border: "#E5E7EB", // Light border
    },
    dark: {
      primary: "#FF8C42", // Lighter orange for dark mode
      secondary: "#90CAF9", // Light blue
      accent: "#FFB74D", // Light accent
      background: "#1F2937", // Dark background
      text: "#F3F4F6", // Light text
      border: "#374151", // Dark border
    },
  },

  // Initial Messages
  greeting: {
    title: "Welcome to Baskit Support",
    message: "Hi! 👋 How can we help you today?",
    tagline: "We're here to assist with your floral needs",
  },

  // Widget Position & Appearance
  position: {
    horizontalAlign: "left", // "left" or "right"
    verticalAlign: "bottom", // "bottom" or "top"
    offset: {
      x: 20, // pixels from left/right edge
      y: 20, // pixels from bottom/top edge
    },
  },

  // Widget Behavior
  behavior: {
    minimizedByDefault: true, // Start as icon only
    hideOnMobileUnder: 768, // Hide on screens smaller than 768px width
    showNotificationBadge: true, // Show unread message count
    notificationSound: true, // Play sound for new messages
  },

  // Response Templates - Used for training the bot
  responseTemplates: {
    greeting:
      "Hello! I'm here to help with any questions about our products, orders, or services.",
    aboutUs:
      "Baskit specializes in beautiful floral arrangements and custom bouquets for all occasions.",
    hours:
      "We're available Monday to Sunday, 9 AM to 6 PM EST. How can I assist you?",
    shipping:
      "We offer fast shipping across the country. Most orders ship within 24 hours.",
    returns:
      "We stand by our products. If you're not satisfied, we offer a full refund within 7 days.",
    orderStatus:
      "You can track your order in your account dashboard or reply here with your order number.",
    productInquiry:
      "What specific flowers or arrangements are you interested in? I can provide details and recommendations.",
    customOrder:
      "We'd love to create a custom arrangement for you! Tell us the occasion and your preferences.",
    payment:
      "We accept all major credit cards, Apple Pay, and Google Pay for secure transactions.",
    contact:
      "For detailed inquiries, you can also email us at support@baskit.com or call our team.",
  },

  // System Prompt for AI Bot Training
  systemPrompt: `You are a helpful support assistant for Baskit, a premium floral arrangement and bouquet company.

Guidelines:
- Always be friendly, professional, and helpful
- Keep responses concise (2-3 sentences max unless more detail is needed)
- Focus on helping customers with orders, products, and services
- If you don't know something, offer to connect them with a team member
- Recommend checking their account dashboard for order details
- Highlight our commitment to quality and customer satisfaction
- For complex issues, suggest emailing support@baskit.com`,

  // Crisp-Specific Settings
  crisp: {
    locale: "en", // Language
    tier: "silver", // Chat tier
    displayChatsCount: true, // Show chat history indicator
    displayPreferencesModal: true, // Allow users to set preferences
  },
};

/**
 * Get theme-specific colors based on current theme
 */
export const getThemeColors = (theme: "light" | "dark" = "light") => {
  return chatbotConfig.colors[theme];
};

/**
 * Format Crisp configuration object
 */
export const getCrispConfig = () => {
  const { colors, greeting, behavior, crisp } = chatbotConfig;

  return {
    websiteId: chatbotConfig.websiteId,
    tokensAuthenticityToken: undefined, // Set at runtime if using auth
    locale: crisp.locale,
    tier: crisp.tier,
    displayChatsCount: crisp.displayChatsCount,
    displayPreferencesModal: crisp.displayPreferencesModal,
  };
};

/**
 * Get Crisp API styling configuration
 * Used to customize the widget appearance
 */
export const getCrispStyling = (theme: "light" | "dark" = "light") => {
  const themeColors = getThemeColors(theme);

  return {
    // Widget window colors
    colorPrimary: themeColors.primary,
    colorSecondary: themeColors.secondary,

    // Button styling
    borderRadiusBubble: 8, // Rounded corners
    borderRadiusBubbleAvatar: 50, // Avatar circles

    // Text colors
    colorText: themeColors.text,
    colorTextSecondary: themeColors.text,

    // Background
    colorBackground: themeColors.background,
    colorBackgroundSecondary: themeColors.background,

    // Borders
    colorBorder: themeColors.border,
    colorDivider: themeColors.border,
  };
};

export default chatbotConfig;
