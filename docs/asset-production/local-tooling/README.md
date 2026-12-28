# Local authoring source backup

These files are a source backup for the separate `3d-lab/` authoring folder, not website runtime dependencies. Netlify serves them as static review documents and does not run them.

The active lab already exists next to the website checkout. To restore on another computer, create the lab outside the website publication root, copy these own scripts/package manifests there, and place `idea-star.sculta` at `projects/2b1-experience/idea-star/idea-star.sculta`. Obtain only the eight pinned official Sculta source files listed in `sculta-installed.json`, preserving paths under `tools/sculta/`, and verify their SHA-256 values before execution. Preserve the recorded MIT license file. Review dependencies and run `npm ci --ignore-scripts` against the lockfile. Node 22 was tested.

Then run `node build-idea-star.mjs` from the lab, adapting the sibling `../site/` output location if the new workspace differs. That script explicitly copies own deliverables into the development site; it does not publish. Use `node optimize.mjs source.glb delivery.glb "Asset name" "Author"` for a separate asset. Preserve original masters and required runtime semantics when selecting transformations. The source backup contains no model weights or engine binary.
