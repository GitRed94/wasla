# Wasla 1G — Home page pilot: brief for the ui-ux-pro-max skills

Status: DRAFT prompt v2 (2026-12-21), page structure and photo rules added from the user's answers. Nothing is built yet.
Scope: the HOME page only (src/pages/Home.jsx), as 4-5 design variants to compare. Buttons, colours, other screens come after one direction is chosen.

## The prompt

You are designing the home page of **Wasla**, a French/Arabic marketplace that connects people with local home-service professionals (plumbers, electricians, painters, locksmiths, air-conditioning technicians, IT and phone repair...) in Algeria, with Morocco later. "Wasla" means "link/connection". The app is used mostly on phones (design at 390 px first, then 1280 px desktop), in French (left-to-right) and Arabic (right-to-left, must be mirrored cleanly).

### What I want people to feel
Opening Wasla should make people want to go further: "I need someone for this, and I can see how to get them right now". Think Airbnb, but more alive. Inspirations to study (structure, not to copy): Airbnb, TaskRabbit, Urban Company, Thumbtack, Fiverr. The app must be beautiful, dynamic, with vivid colours, and **hyper-intuitive**: a first-time user, including someone who is not at ease with apps, knows what to tap in under three seconds.

### What is wrong with the current home page (do not repeat it)
- It reads as "made quickly by an AI": a greeting line with an emoji, a title, two dropdown selects and a button, then 19 small icon cards on white.
- Too much plain text; the category icons are tiny and all the same blue; nothing invites a tap; no sense of the people behind the service.
- Palette (blue #2563EB, green #10B981, white, Inter) is correct but generic.

### Hard rules (anti-goals)
- **No emojis anywhere** (no "Bonjour 👋", none in headings, buttons or copy). Use real icons (lucide-react is in the project) or illustration.
- No walls of text. Prefer large visual elements and short labels. One sentence of copy where one is needed.
- Avoid the usual AI-template look: purple-to-blue gradient blobs, centred hero with a generic subtitle, identical rounded cards in a grid, stock-photo-style fakes.
- **Do not invent facts**: no fake ratings, review counts, "10,000 pros", testimonials or prices. The product has verified-badge prestataires and contact by message/phone; it has no online booking or pricing yet. Anything illustrative must be clearly structural placeholder, not a claim.
- No dark patterns, no autoplaying carousel that hides content.

### Page structure (decided by the user, top to bottom)
1. **App name** at the top (wordmark placeholder). Navigation entries kept (navbar on desktop, bottom nav on mobile: Accueil, Rechercher, Tableau de bord/Messages, Mon profil, plus login/register).
2. **"De quoi avez-vous besoin ?"** with one search field: "Rechercher un service..." The person types the service they want (e.g. plombier, climatisation). It leads to /search?category=... (match on the category names; the wilaya can be refined on the results page or with a small location chip, designer's call). This is the primary action.
3. **"Explorer les catégories"**: only the main categories as big visual tiles, plus a last tile **"Autres"** that opens the full list of all 19 categories (8 clusters: Plomberie, Électricité, Climatisation & Froid, Gros œuvre, Finitions, Sécurité électronique, Équipements, Informatique).
4. **"Prestataires populaires"**: a row of provider cards, each with a photo and the trade/category, and **"Voir tout >"** at the bottom right of the block (mirrored in Arabic) linking to the search results.
5. One **illustrative hero image** on the page (the user's idea: tradespeople working in a clean, well-finished apartment: plumbing, painting, electricity; one single photo, e.g. for "Réparation et entretien"). Only a simple illustrative placeholder now; a real photo comes later, so the layout must work with any photo and still look good with the placeholder.

### Photos rule
No real photos exist yet. Use a simple illustrative placeholder (flat illustration or tinted abstract shape) in the exact slot where the final photo will go, with a fixed aspect ratio so swapping in a real photo later changes nothing in the layout. Do not use fake stock-looking portraits of named people.

### Colour rule
The user does **not** impose any colour, purple included (it was only an idea). Each direction proposes its own palette; the user chooses by looking.

### Facts and behaviour today
- Search = category + wilaya via /search (wilaya list exists). Prestataires have verified badges and a view counter; there is no booking, pricing, rating or "popular" score yet. "Prestataires populaires" must be backed by a real criterion (most-viewed or most recent verified), shown here with placeholder cards only.
- Build trust honestly: "prestataires vérifiés" and "contact directement" shown with icons and small steps, not paragraphs.

### Deliver 5 clearly different directions
Each one differs in layout, colour, typography, shape language and motion level, not just a recolour. Give each a name and a one-line idea. Suggested spread (adjust if you have better): 
- A. Airbnb-like, warm and photographic feel but alive (large rounded tiles, soft shadows, one saturated accent).
- B. TaskRabbit-like, friendly and category-first (big, colourful category tiles are the whole page).
- C. Urban Company-like, clean and premium (calm surfaces, strong typographic hierarchy, restrained accent).
- D. Fiverr/Thumbtack-like, bold and search-first (a big confident search block, high-contrast, energetic colour).
- E. Wasla's own identity: a road/line that links point A to point B as the visual motif (the name = link), colour free (purple was only an idea), something that "flashes" and is recognisable at once. A simple wordmark/logo placeholder is welcome here, the final logo comes later.

For each direction provide: palette (primary, accent, neutrals, state colours, with contrast checked at 4.5:1 for text), font pairing that supports Latin and Arabic (Arabic is currently Noto Kufi Arabic; propose better if relevant), button style (shape, size, hover/press), card style, icon style, and motion (what moves, how long, prefers-reduced-motion respected). Motion should feel lively but never block or slow the task.

### Constraints for the build
- Stack: React 19, Vite, Tailwind CSS 4, react-i18next. Design tokens live in src/index.css (`@theme`: --color-primary, --color-secondary, --color-text, --color-surface, --color-surface-muted, --radius-card, --font-sans). Express each direction as a token set so swapping is cheap.
- Touch targets at least 44 px; visible focus states; works in RTL; icons via lucide-react (no emoji, no icon fonts).
- Real data only: use the real category list above, real labels, real wilayas.

### Output format
For each of the 5 directions, a static HTML mockup of the WHOLE home page (all five blocks above, with real buttons, colours, states) at 390 px and 1280 px (French), plus one Arabic/RTL view of each at 390 px, shown side by side so I can compare. After I choose, you refine the winning direction and only then propose the design system for the rest of the app (buttons, colours, other screens).
