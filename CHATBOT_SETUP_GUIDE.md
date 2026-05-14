# Crisp Chat Widget - Setup & Implementation Guide

## ✅ Implementation Complete

All necessary files have been created and integrated. The chatbot widget is now configured and ready to use.

---

## 📋 What Was Created

### 1. **Configuration File** - `src/config/chatbotConfig.ts`
- Theme colors matching your brand (#FF6B35 golden orange)
- Light & dark theme variants
- Bot identity, greeting messages, and tagline
- Response templates for training the bot
- Widget positioning (bottom-left, minimizable)
- Crisp API settings

### 2. **React Component** - `src/components/common/ChatbotWidget.tsx`
- Client-side component that loads Crisp Chat dynamically
- Integrates with your existing ThemeContext for light/dark mode support
- Auto-applies theme colors when switching between light/dark
- Handles Crisp initialization and configuration
- No UI output - pure functionality component

### 3. **Root Layout Integration** - `src/app/layout.tsx` (updated)
- Added ChatbotWidget import
- Integrated widget into the layout inside ClientProvider
- Ensures theme context is available to the widget

### 4. **Environment Configuration** - `.env.local.example` (updated)
- Added NEXT_PUBLIC_CRISP_WEBSITE_ID template
- Instructions for getting your Website ID

---

## 🚀 Setup Steps

### Step 1: Create Crisp Account
1. Go to [crisp.chat](https://crisp.chat)
2. Click "Sign Up" and create a free account
3. Complete the account setup wizard
4. Verify your email

### Step 2: Get Your Website ID
1. After login, go to **Settings** (gear icon)
2. Navigate to **Channels → Website**
3. Copy your **Website ID** (looks like: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`)

### Step 3: Configure Environment Variables
1. Open or create `.env.local` in your project root
2. Add your Crisp Website ID:
   ```
   NEXT_PUBLIC_CRISP_WEBSITE_ID=paste_your_website_id_here
   ```
3. Save the file

### Step 4: Test the Widget
1. Restart your development server:
   ```bash
   npm run dev
   ```
2. Open your app in browser
3. Look for the **Baskit Support** widget in the bottom-left corner
4. Click to expand and test the chat

---

## 🎨 Customization Options

### Theme Colors
Edit `src/config/chatbotConfig.ts` to change colors:

```typescript
colors: {
  light: {
    primary: "#FF6B35",      // Change brand primary color
    secondary: "#004E89",    // Change secondary color
    accent: "#FFA500",       // Change accent/hover color
    // ... other colors
  },
  dark: {
    // ... dark mode colors
  }
}
```

### Bot Messages
Customize in `src/config/chatbotConfig.ts`:

```typescript
greeting: {
  title: "Your Title",
  message: "Your welcome message",
  tagline: "Your tagline",
}

responseTemplates: {
  greeting: "Your response...",
  aboutUs: "About us...",
  shipping: "Shipping info...",
  // ... other responses
}
```

### Widget Position
Change position in `src/config/chatbotConfig.ts`:

```typescript
position: {
  horizontalAlign: "right",  // "left" or "right"
  verticalAlign: "top",      // "bottom" or "top"
  offset: {
    x: 20,  // pixels from edge
    y: 20,  // pixels from edge
  }
}
```

### Widget Behavior
```typescript
behavior: {
  minimizedByDefault: true,     // Start as button only
  hideOnMobileUnder: 768,       // Hide on small screens
  showNotificationBadge: true,  // Show message count
  notificationSound: true,      // Play sound on new message
}
```

---

## 🤖 Training the Chatbot Responses

### Option A: Via Crisp Dashboard (Easy)
1. Log into Crisp.chat
2. Go to **Bot → Knowledge Base**
3. Add FAQ items or intents
4. The bot will use these to respond to customer questions

### Option B: Using Response Templates (Code-based)
The `responseTemplates` in `src/config/chatbotConfig.ts` serve as:
- Quick reference for manual responses
- Training data for AI models
- Documentation of your support policies

### Best Practice: Start Simple
1. Let the widget run with the default greeting
2. You manually respond to initial messages via Crisp dashboard
3. Once you see common questions, add them to Knowledge Base
4. Enable AI features if desired

---

## 🔍 How It Works

### Widget Lifecycle
1. **On Page Load**: ChatbotWidget component mounts
2. **Initialization**: Crisp script loads from CDN
3. **Theme Applied**: Colors applied based on light/dark mode
4. **Widget Appears**: Shows as collapsed button in bottom-left
5. **Theme Changes**: When user toggles dark/light mode, colors update in real-time

### Theme Sync
- Your existing **ThemeContext** is used to sync the chatbot colors
- When you toggle dark/light mode anywhere in your app, the chatbot updates automatically
- No additional setup needed!

---

## ✨ Features Included

✅ **Bottom-Left Position** - Sleek placement with 20px offset  
✅ **Minimizable** - Starts as icon, expands on click  
✅ **Theme Matching** - Your #FF6B35 brand color applied  
✅ **Dark Mode Support** - Automatic light/dark theme sync  
✅ **Responsive** - Adapts to mobile and desktop  
✅ **Notification Badge** - Shows unread message count  
✅ **Sound Alerts** - Optional notification sounds  
✅ **Customizable Responses** - Train via config or dashboard  
✅ **No Dependencies** - Uses Crisp's CDN, no npm install needed  

---

## 🧪 Testing Checklist

- [ ] Widget appears in bottom-left corner
- [ ] Widget shows "Baskit Support" as title
- [ ] Clicking expands/collapses the chat
- [ ] Dark mode toggle updates widget colors
- [ ] Can send test messages
- [ ] Responses appear (manual or AI, depending on config)
- [ ] Mobile view hides/minimizes appropriately
- [ ] No console errors

---

## 🛠️ Troubleshooting

### Widget doesn't appear
- **Check**: Is `NEXT_PUBLIC_CRISP_WEBSITE_ID` in `.env.local`?
- **Check**: Did you restart the dev server after adding env variable?
- **Check**: Open browser DevTools Console for error messages
- **Fix**: Make sure you copied the entire Website ID from Crisp dashboard

### Widget shows but is blank
- **Check**: Is your Crisp account active?
- **Check**: Did you verify your email in Crisp?
- **Fix**: Wait a few minutes and refresh the page

### Colors not matching
- **Check**: Is the `primary` color in `chatbotConfig.ts` correct?
- **Check**: Is theme context being used correctly?
- **Fix**: Clear browser cache and restart dev server

### Widget not responding to theme changes
- **Check**: Is ThemeContext provider in layout?
- **Fix**: Verify `ThemeProvider` is wrapping your app

---

## 📚 File Structure

```
src/
├── config/
│   └── chatbotConfig.ts          ← Color, bot settings, responses
├── components/
│   └── common/
│       └── ChatbotWidget.tsx      ← Main integration component
├── app/
│   └── layout.tsx                 ← Updated with ChatbotWidget
└── context/
    └── ThemeContext.tsx           ← Used for theme sync
```

---

## 📖 Next Steps (Optional Enhancements)

1. **Set Up Knowledge Base** - Add FAQs in Crisp for better AI responses
2. **Add Routing** - Route complex issues to specific team members
3. **Track Analytics** - Monitor chatbot engagement in Crisp dashboard
4. **Custom Styling** - Add CSS overrides in `globals.css` for ultra-custom look
5. **Bot Handoff** - Configure when to transfer to human agents
6. **Multi-language** - Expand `crisp.locale` to support other languages

---

## 🆘 Support

- **Crisp Documentation**: https://docs.crisp.chat
- **Widget Customization**: https://crisp.chat/en/settings/integration/
- **Knowledge Base**: https://crisp.chat/en/help/

---

## ✅ Summary

Your chatbot widget is now integrated and ready to use:
- ✅ Beautiful bottom-left positioning
- ✅ Matches your theme colors (#FF6B35)
- ✅ Minimizable with sleek design
- ✅ Supports light/dark modes automatically
- ✅ Fully customizable responses via config file
- ✅ Zero additional dependencies (uses CDN)

**Next action**: Add your Crisp Website ID to `.env.local` and test!
