# Security baseline

Checked 2026-10-16. The existing repository used Next.js 15.2.4. The official Next.js security update published 2026-10-14 states that the patched maintenance-LTS release is **15.5.28** for current upstream vulnerabilities, including critical remote-code-execution issues in App Router caching and SVG image optimization and a high-severity server-action denial of service. This branch is pinned to 15.5.28 rather than retaining 15.2.4. The official update recommends upgrading to the patched release: [Next.js Security Update for Upstream Vulnerabilities (2026-10-14)](https://nextjs.org/blog/nextjs-security-update-october-14-2026).

The project keeps `sharp` optional/blocked only if the deployment does not use image optimization; if it does use Next's image optimizer, use a supported sharp release at least 0.35.5 as stated in the advisory. The current app does not use `next/image` for user images.
