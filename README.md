# Watchlist

A movie discovery app built with React, Vite and the [TMDB](https://www.themoviedb.org/) API.

- Navbar: Home, Movies, Shows, My List, Search, Genre. Pinned to the right corner at every scroll position (centred on phones). Clicking outside the Genre bar or pressing Escape closes it; Cancel only closes it. The filters stay applied.
- Home: rotating hero, "Browse by Provider", and rows (trending, by provider, award winners, top rated, curated lists). Rows have no visible scrollbar: swipe, trackpad and Shift+wheel scroll them, and on devices with a mouse, round left/right arrows appear on hover or keyboard focus (hidden at the start/end of a row).
- Movies / Shows pages: a near full-height hero carousel of the top 6 titles (auto-advances every 7s and never pauses; the active dot fills as a progress bar) followed by an infinite-scroll grid of popular titles.
- Hero banners use TMDB `w1280` up to ~1280 physical pixels of screen width and `original` above that. The same URL is used by the preloader, so nothing is downloaded twice.
- Page tint (Home, Movies, Shows with no filter active): the fixed page background takes the dominant colour of the current hero slide and cross-fades with it. The colour is read in the browser from a small copy of each banner (32x18 canvas, `utils/color.js`), computed for all slides as soon as they load, and clamped (saturation 35-70%, lightness 10-22%) so posters and text stay readable. If extraction fails (CORS, decode error) the default background is used. Search, My List, details and provider pages never have a tint.
- Filters (Genre button): Genre, Year, Provider, Country and Sort apply in place on `/movies` and `/shows`. Opening Genre from any other page goes to `/movies` first (it stays on `/shows` if you are there). While any filter is active the hero and tint are hidden and the page shows "Filtered Movies" / "Filtered Shows" at the top. The Movies | Shows switch inside the bar changes page and keeps the filters. The Home, Movies and Shows tabs reset all filters, even when clicked on the page you are already on.
- Search page: a search box that finds movies and shows together
- Provider pages (`/provider/:id`) with infinite scroll
- Movie and show details with cast and trailers
- "My List" saved in your browser (localStorage), holds movies and shows
- The footer sits at the bottom of the window on short pages (empty My List, Search, 404) and follows the content on long ones

Curated rows (Oscar, Cannes, Halloween, ...) are approximations built from TMDB
keywords and sorting. Edit them in `src/constants/rows.js`.

## Setup

1. Get a free API key at https://www.themoviedb.org/settings/api
2. Copy `.env.example` to `.env` and set `TMDB_KEY=your_key`
3. `npm install`
4. `npm run dev`

The key is never sent to the browser. The app calls `/api/tmdb`, a small
serverless function (`api/tmdb.js`) that adds the key and forwards the request
to TMDB. In development, Vite runs that same file for you.

## Deploying to Vercel

1. Push the project to GitHub and import it in Vercel (Vite is detected automatically).
2. Add `TMDB_KEY` under Settings → Environment Variables.
3. Deploy. `vercel.json` makes refreshes on `/movie/123` work.

## Scripts

`npm run dev` · `npm run build` · `npm run preview` · `npm run lint`
