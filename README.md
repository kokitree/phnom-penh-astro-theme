# Phnom Penh (ភ្នំពេញ)

A quiet photoblog theme for street, travel and story photographers, built with Astro.

- Daily, series and story posts
- Night mode by default, with a day mode
- Uncropped responsive images and camera EXIF
- Archive, tags, RSS and social share images
- One command to create a post from a folder of photos

Needs Node.js. Run `npm install`, then `npm run dev`. `npm run build` outputs `dist/`.

## Add a post
Quick way: `npm run new -- ~/exports/night-market --title "Night market"` (title optional). Or by hand:
Create `src/content/posts/2026-12-22-night-market/` with your JPEGs and an `index.md`:

    ---
    date: 2026-12-22
    title: Night market        # optional
    photos:                    # optional
      "01.jpg": { caption: "After the rain", alt: "Food stall under a red awning" }
    ---

One photo makes a daily, several make a series, body text makes a story.
In a story, place images with `![description](./02.jpg)`; two on one line sit side by side.
The first file (by name) is the cover. Delete the sample posts before publishing.

Settings are in `src/config.ts`; colours are at the top of `src/styles.css`.
