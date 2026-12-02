# hamster — Hariidesu (Sketchfab)

Source: https://sketchfab.com/3d-models/hamster-e9b90769611e41cdb28476d9f0284ff5
Creator: Hariidesu — https://sketchfab.com/Hariidesu
License: Creative Commons Attribution 4.0 International (CC BY 4.0)
License text: https://creativecommons.org/licenses/by/4.0/legalcode

The source page describes this as an AI-generated Meshy model. Credit does not imply endorsement by the creator.

Project modifications (2026-11-29): reduced 403,963 triangles to 39,999 with meshoptimizer v0.25 while retaining texture UVs and normals; added an eight-bone skin and Idle, Walk, Sit, Sleep and Wave animation clips. The downloaded original contains no skeleton or animations. The derivative is distributed under CC BY 4.0 with the original attribution retained. No facial, finger or eyelid animation is included.

Runtime file: hamster-rigged.glb. Original ZIP and high-resolution source remain local and are not part of the public runtime package.

Reproduction from the official GLB: place it at 模型源文件/sketchfab-hamster/hamster.glb, run `node scripts/optimize-sketchfab-hamster.cjs <path-to-official-meshopt_simplifier.cjs>`, then `python scripts/rig-mint-hamster.py sketchfab`. The offline simplifier is available from https://github.com/zeux/meshoptimizer/blob/v0.25/js/meshopt_simplifier.js (MIT). These tools are not required to run the app.

Additional runtime modification (2026-11-29): shared texture shader recolors fur and adds white bands for chocolate/orange banded game coats, preserving the original mesh, texture details and attribution.

Updated 2026-12-03: independent hip and shin bones and revised alternating stride.
