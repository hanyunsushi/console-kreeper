# Navigation artwork

`shield.svg`, `home.svg`, and `ai.svg` are user-provided SVG Repo files. Their original viewBox/path geometry is retained; fixed dimensions, metadata and fixed black paint were removed so `currentColor` follows sidebar state. They are not authentik upstream assets.

Shield identifies Kreeproxy, AI identifies Kreepai, and Home identifies each project homepage. Sidebar CSS owns the existing16px icon size; Console home cards keep their existing24px icon slot.

`marketing.svg` is the marketing application's existing Lucide BarChart3 SVG, rendered from its installed lucide-react package. It is not a newly invented product logo; Lucide attribution remains with the source dependency.

`authentik.svg` retains the visible path geometry and viewBox placement from official `@goauthentik/brand-assets@2.0.0` `SVG/icon.svg`; the Host uses neutral `currentColor` at rest and restores its official orange `#fd4b2d` on hover, keyboard focus and current-project state, shared by sidebar and Console home cards.
