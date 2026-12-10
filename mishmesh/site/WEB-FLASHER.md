# Integrated web flasher

The original landing page, NokiaFC font, theme variables are retained. The install section opens directly into the web flasher; the UF2 download remains available as a recovery method. The WebFlasher Astro component uses the existing menu, step, button and note classes. No additional frontend framework, fonts or iframe is required.

The browser flashes official nRF52 DFU ZIP packages only. Each downloaded firmware file is verified against the release's SHA-256 and size. Firmware is never mirrored; ZIP/UF2 download links point to the official upstream. GitHub Pages cannot proxy cross-origin asset downloads. Set the repository Actions variable FIRMWARE_PROXY_URL to a deployed, repository-scoped HTTPS Worker (see https://github.com/Bjorkan/mishmesh-flasher/tree/main/proxy) to enable automatic fetches when GitHub CORS blocks them. If automatic downloads fail, use the UF2 download and copy it to the BOOT drive after double-tapping reset. Seek upstream approval before public proxy operation.

Deploy: set Settings > Pages > Source to GitHub Actions and enable Actions on the fork. The existing site workflow builds and syncs daily (03:23 UTC). The legacy upstream docs workflow must remain manual-only. No firmware source or firmware build workflow is changed.

Develop: npm ci; node --test tests/*.test.mjs; node scripts/sync-flasher.mjs; npm run dev. Browser CI checks both themes, mobile layout, catalog selection and the direct install layout; screenshots are uploaded as artifacts. Physical DFU compatibility and identity retention still need hardware testing. No automatic erase or bootloader replacement is included.

DFU engine and zip library copied from MeshCore Web Flasher via Bjorkan/mishmesh-flasher; see public/flasher/LICENSE-MeshCore-Flasher.txt and bundled zip.js notices. Upstream firmware and site remain attributed to their original authors. Fork is a preview, not an official release.
