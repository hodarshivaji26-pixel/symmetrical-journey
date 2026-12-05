# SkyVault — Privacy-first Cloud Storage

A demo marketing site for **SkyVault**, a zero-knowledge, end-to-end encrypted cloud storage product. Trustworthy sky blue and crisp white throughout.

## Pages

Single-page app with hash routing (no build step):

- **Personal** (`#personal`) — hero with interactive app dashboard mockup, feature grid, encryption flow teaser, use-case tabs, testimonials, FAQ, OS-aware download CTA
- **Business** (`#business`) — admin console mockup, compliance (SOC 2 / GDPR / HIPAA), team controls, Personal vs Business comparison
- **Encryption Tech** (`#encryption`) — animated encryption flow diagram, **interactive encryption playground** (type a secret, watch it become ciphertext in the "server view", decrypt it back), algorithm spec table, threat model ("what we can / can never see")
- **Pricing** (`#pricing`) — monthly/yearly toggle, four plan cards, **storage tier slider calculator** (storage + people/seats sliders, Personal/Business audiences, live price, recommended plan, estimated photos/video/docs breakdown), full comparison table
- **Download Apps** (`#download`) — **OS auto-detection** (`navigator.userAgentData` / UA parsing for Windows, macOS, Linux, iOS, Android) driving the primary download button everywhere, platform cards, system requirements, changelog, QR code, checksum copy

## Features

- OS auto-detect download button (label, detail, and icon adapt per platform) with a simulated download-progress modal
- Storage calculator with interpolated tier pricing anchored to plan prices, yearly −20% billing, per-seat business pricing
- End-to-end encryption visual explainer: animated packet flow + a working in-browser encrypt/decrypt demo (simplified cipher for visualisation; production spec documented on the page)
- Accessible SPA navigation, FAQ accordion, reveal-on-scroll, fully responsive

## Run it

```bash
# any static server works, e.g.
python3 -m http.server 8000 --bind 0.0.0.0
# then open http://localhost:8000
```

Files: `index.html`, `assets/styles.css`, `assets/app.js`. No dependencies beyond Google Fonts.
