# Local stack and tested recipe

Reusable lab: `C:/Users/rache/Documents/ChatGPT/The Experience - EOY Sale/3d-lab`.
The website Git checkout is the sibling `site/` directory. Authoring runtimes and node_modules are outside it.

Tested stack: Node 22.18.0; pinned Sculta 0.6.0 source-tree WASM (revision `b7079ac750f59270f8466f65af9dbf2e28db71de`); glTF-Transform 4.5.1; meshoptimizer 1.3.0; gltf-validator 2.0.0-dev.3.10. Source integrity records are in `research/sculta-installed.json`; optimizer dependencies are pinned in `package-lock.json`. Existing SDKs are preferred over another install.

From the workspace parent, using the required RTK shell wrapper:

```powershell
rtk proxy node 3d-lab/tools/sculta/bin/sculta.mjs --version
rtk proxy node 3d-lab/tools/sculta/bin/sculta.mjs spec
rtk proxy node 3d-lab/tools/sculta/bin/sculta.mjs eval --strict --scene --out model.raw.glb --render model.png model.sculta
rtk proxy node 3d-lab/optimize.mjs model.raw.glb model.glb
```

`optimize.mjs` emits a summary and a Khronos validation report and fails on validation errors. It strips authoring extras and applies dedup/prune/weld/meshopt. Optional third/fourth arguments set the asset name and author; supply the correct client metadata. Do not strip required semantic extras from a project that uses them at runtime.

The original branded example is `projects/2b1-experience/idea-star/idea-star.sculta`. `build-idea-star.mjs` authors, renders, optimizes, validates and explicitly copies only the asset/preview/provenance to the existing development site. It does not push or publish. The standalone web inspector is `/experience/lab/idea-star/`; the same GLB loads beside the studio workstation.

The CLI is already usable from Codex. A local MCP protocol probe returned `eval`, `inspect`, `tx`, `export`. Persistent Codex MCP setup is optional and was not performed. If requested, show the exact config change for approval before editing host config; use `node`, an absolute path to `tools/sculta/bin/sculta-mcp.mjs`, and `--root` set to the specific asset project. Do not expose an unrestricted lab or arbitrary filesystem root.

Before using another computer or a newer tool version, check availability and licenses again. Current machine: RTX 4070 Laptop, 8 GB VRAM, approximately 16 GB RAM. TRELLIS 16 GB and TRELLIS.2 24 GB documented minima exceed it; Hunyuan3D-2.1's 10 GB shape / 21 GB texture path also exceeds it. TripoSR's approximately 6 GB default can fit but is untested locally; its Python/CUDA stack is not installed.
