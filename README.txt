I LOVE YOU 3000 — REAL 3D ROSE GARDEN

WHAT THIS IS
A romantic, responsive HTML/CSS/JavaScript website. A sealed envelope opens automatically when the visitor arrives. It reveals a Three.js scene containing three copies of a real red rose-bush GLB model. The model has per-vertex wind data; a custom shader animates the leaves and stems, with an additional gentle whole-bush sway. The visitor can drag the 3D garden to look around. A model preview image is used while the 3D model loads and as a fallback if WebGL/model loading is unavailable.

FILES
- index.html   Page structure and import map
- style.css    Envelope animation, layout, typography, responsive styling, petal effects
- script.js    Envelope sequence, Three.js scene, GLB loader, wind shader and interactions

HOW TO VIEW
1. Keep index.html, style.css and script.js in the same folder.
2. Upload the folder to a web host, or run a local web server from this folder.
3. Open the page over HTTPS (or localhost). Do not double-click index.html using file:// because browsers block JavaScript modules on file URLs.

For a simple local preview, from this folder run:
  python -m http.server 8000
Then open:
  http://localhost:8000

ONLINE ASSETS / LIBRARIES
- Three.js 0.186.1 (ES modules, GLTFLoader, KTX2Loader, MeshoptDecoder, OrbitControls): https://threejs.org/ and https://cdn.jsdelivr.net/npm/three@0.186.1/
- Red Rose Bush GLB model and preview image: https://tevy.dev/models/red-rose-bush
- Pinned GLB used by the page: https://tevy.dev/models/red-rose-bush/v1/lod0.glb
- Model preview used by the page: https://tevy.dev/models/red-rose-bush/v1/preview.webp
- Asset licence: CC0 1.0 Universal. Model source page states all tevy assets are CC0: https://creativecommons.org/publicdomain/zero/1.0/
- Model loader and wind shader notes: https://tevy.dev/docs

IMPORTANT
The GLB model, Three.js modules and font files load from their online hosts. Visitors need an internet connection. The model host states that its files are plain HTTPS downloads with browser CORS enabled. The static preview image is shown as a graceful fallback if the 3D scene cannot load.

CUSTOMISING THE MESSAGE
Edit the visible heading and message in index.html. The rose model URL and animation strength are near the top of script.js and in the `sway`/`flutter` shader values.
