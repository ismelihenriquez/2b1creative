---
name: 2b1-3d-assets
description: Create, customize, optimize and validate original 3D assets for interactive websites. Use for procedural models, image-reference-to-geometry workflows, GLB delivery and 3D asset production pipelines.
---

# Original 3D asset production

Use the project's existing renderer and brand. Inspect available hardware and source rights before selecting a generator. Keep authoring tools, model weights and client sources outside the deployed site; deliver optimized assets and a provenance record.

Choose the smallest authoring path:
- Precise furniture, architecture, signage, devices and brand sculptures: Sculta or existing procedural Three.js modeling. A reference image guides dimensions/silhouette; Sculta itself is not a learned image-to-3D generator.
- Organic one-object reconstruction: consider TripoSR only after checking current code/weight licenses, GPU headroom and download size. A generated mesh is not automatically rigged or production-ready.
- Human sculpting/rigging, custom clips or complex texture baking: use a dedicated DCC/rigging workflow. Preserve working character assets until a replacement passes validation.

For the current local lab and runnable commands, read [references/local-stack.md](references/local-stack.md). Do not install every candidate or change host MCP configuration as part of an ordinary asset task.

Important boundaries:
- Pin actual tool artifacts, not just repository names. Sculta 0.6.0 is MIT; npm 0.5.1 was GPL. Recheck when upgrading.
- Sculta drops skeletons, morphs, animation and several PBR map types on import. Use it upstream for new geometry; keep fully textured/rigged masters out of that round trip.
- Author in metres. Sculta uses Z-up; glTF delivery uses Y-up. Verify pivot, size, orientation, names and multi-part export (`--scene`). Keep source masters with editing metadata separate from compact delivery GLBs.
- Strict modeling must pass before export; fix the model instead of disabling invariants to obtain a file. Render multiple angles and inspect silhouette, real supports/contacts, bevels and material behavior before accepting.
- Optimize with the isolated glTF-Transform pipeline, preserve needed hierarchy/animation, and validate with Khronos glTF Validator. Meshopt/KTX2 delivery requires matching decoder support in the actual website. Do not call WebP GPU texture compression.
- Record input rights, tool/model versions and licenses, modifications, output checksum, byte/triangle/material counts and validation. Tool license, pretrained-weight license, source-asset rights and output/client-transfer rights are separate questions.
- Agency-owned generic recipes may enter the reusable library. Client references, likenesses, brand assets and client-derived meshes stay in the client's folder unless reuse is expressly permitted.
- ImageGen is for concept images. Generating an image does not create geometry. Use supplied concepts under a $0 budget; obtain explicit approval before credit-consuming generation, paid services or large optional downloads.

Verify the delivered GLB in its target Three.js scene and a narrow viewport. Test optional controls by keyboard, reduced motion and loading failure where supported. Report measured results, approximations and untested areas separately. Preserve purchasing, onboarding and production boundaries.
