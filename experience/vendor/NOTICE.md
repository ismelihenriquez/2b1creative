# Three.js browser dependencies

- Upstream: https://github.com/mrdoob/three.js
- Package: `three@0.188.0`, retrieved from the official npm registry.
- License: MIT; see `three-LICENSE.txt`.
- Included: WebGL browser module, core module, and the RoomEnvironment helper.
- Browser modules minified with `esbuild@0.27.2`. Helper import paths point to the local browser module. No runtime third-party CDN request is needed.
