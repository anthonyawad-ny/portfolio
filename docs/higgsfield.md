# Higgsfield asset workflow

There is no Higgsfield connector or API integration available in Claude Code right now, so assets are made by hand in the Higgsfield web app and dropped into this repo. **Never commit a Higgsfield API key or login.** None is needed for this workflow.

Generating in Higgsfield spends your credits. Make a couple of drafts at low settings, then upscale only the one you keep.

## Art direction (use for every asset)

> Field notes for systems. A dark, quiet, editorial scene: warm graphite and charcoal with soft paper-white highlights, one vermilion accent (#E4572E) and a muted teal (#2D6A73). Feels like the inside of a thoughtful engineer's notebook crossed with a trading desk at night. Abstract, tactile, cinematic lighting, shallow depth of field, fine film grain. No text, no logos, no UI screenshots, no faces (except the headshot), no stock-photo clichés like glowing brains, robots, or green Matrix code.

## 1. Hero still (required for a custom hero)

**Prompt:**

> Abstract editorial still life, dark graphite surface, a sculptural field of thin vertical paper-white bars of varying heights like a quiet price chart rising out of the surface, a few delicate filaments connecting floating small spheres like a search graph, one sphere glowing vermilion orange (#E4572E), soft teal (#2D6A73) rim light from the left, cinematic low-key lighting, shallow depth of field, fine film grain, minimalist, premium, no text, no logos, portrait composition 5:6, generous negative space at the bottom

- Aspect ratio: **5:6** (portrait), or 4:5 if 5:6 isn't offered.
- Export: JPG at 1500 × 1800 px or larger, then compress to under ~400 KB (e.g. squoosh.app, quality ~75).
- Save as: `site/assets/hero/hero.jpg`

## 2. Ambient loop (optional)

Use Higgsfield's image-to-video with the hero still as the first frame so the two match.

**Prompt:**

> Very slow, subtle camera push-in. The thin bars breathe gently up and down like a live price chart, the filaments shimmer faintly, the vermilion sphere pulses softly once. Calm, hypnotic, seamless loop, no new objects, no text, no camera shake.

- Length: 4–6 seconds, seamless loop if available.
- Export: MP4 (H.264), no audio, 1080 px wide or less, **under ~2 MB**.
- Save as: `site/assets/hero/hero-loop.mp4`

The site only loads the video when the visitor has **not** asked for reduced motion. Otherwise `hero.jpg` stays visible, and the drawn-in-code art underneath shows if neither file exists.

## 3. Headshot (About section)

If you have a real photo, use it directly. That's better than a generated one. Higgsfield is fine for a light edit (background, color grade) using this prompt with your photo as the reference:

> Keep the person exactly as they are. Replace the background with a soft, out-of-focus dark graphite studio backdrop with a faint teal (#2D6A73) glow on one side, warm natural key light, subtle film grain, editorial portrait style.

- Aspect ratio: **4:5**
- Save as: `site/assets/about/headshot.jpg` (≈1000 × 1250 px, under ~300 KB)

## What stays in code (don't generate these)

The Fixly request-flow diagram, the 8-puzzle boards and their g/h/f values, and the trading research pipeline are all rendered in HTML/JS so they stay accurate. Don't replace them with generated images.

## Checklist after adding assets

1. `npm run dev` and open http://localhost:4321
2. Check the hero in light and dark mode, and on a phone-width window.
3. Turn on "Reduce motion" in your OS accessibility settings and reload. The loop should not play.
4. Commit the asset files (they're small) and push.
