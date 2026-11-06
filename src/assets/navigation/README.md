# Navigation artwork

`shield.svg`, `home.svg`, and `ai.svg` are user-provided SVG Repo files. Their original viewBox/path geometry is retained; fixed dimensions, metadata and fixed black paint were removed so `currentColor` follows sidebar state. They are not authentik upstream assets.

Shield identifies Kreeproxy, AI identifies Kreepai, and Home identifies each project homepage. Sidebar CSS owns the existing16px icon size; Console home cards keep their existing24px icon slot.

`marketing.svg` is the marketing application's existing Lucide BarChart3 SVG, rendered from its installed lucide-react package. It is not a newly invented product logo; Lucide attribution remains with the source dependency.

`authentik.svg` retains the visible path geometry and viewBox placement from official `@goauthentik/brand-assets@2.0.0` `SVG/icon.svg`; the Host uses neutral `currentColor` at rest and restores its official orange `#fd4b2d` on hover, keyboard focus and current-project state, shared by sidebar and Console home cards.

`kreeper-logo-trans.png` is the canonical transparent Kreeper Logo, copied without changing the canvas, color or alpha from the design system `assets/illustrations/kreeper-logo-trans.png` (SHA-256 `959e2454b6fdc6b3303abec21af79201a3d918726b3c2f0d3cc846652ba8139f`). The Host company-website leaf uses a16×16px image with contain sizing, matching the ordinary navigation icon slot; brand colors remain fixed on hover and focus.
