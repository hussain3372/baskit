# Basket Customization Live Preview

This project now has the first implementation slice for a live basket preview in the quote flow.

## What Changed

- Added a reusable live preview component at [src/components/get-a-qoute/BasketLivePreview.tsx](src/components/get-a-qoute/BasketLivePreview.tsx).
- Wired [QoutePage.tsx](src/app/(user-pages)/basket-customization/QoutePage.tsx) to pass live basket state into the preview.
- Replaced the static placeholder card with a layered preview that responds to:
  - basket container / shape
  - basket size and scale
  - selected basket type
  - selected items and quantities
  - style preset / wrap selection
  - decoration state

## Current Preview Behavior

- Shows a basket shell on the right side of the quote flow.
- Scales the basket based on the selected size.
- Arranges selected items into the basket visually.
- Applies a themed color treatment for common style names like pastel, gold, neutral, and festive.
- Falls back gracefully when item or basket images are missing.

## Notes

- This is a 2D layered preview, not a 3D renderer.
- The approach is intentionally incremental so the current quote flow stays stable.
- The next step would be to refine item placement rules and style-to-visual mappings once product assets are confirmed.

## Validation

- Focused type and error checks pass for the touched files.
- The implementation remains scoped to the quote page and its direct components.