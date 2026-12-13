ISLAND LANDSCAPES

This folder contains the editable destination definitions used by the sea-voyage renderer.

- islands.js: destination names, map coordinates (x/z), landing radius, sky/rock/land/accent/flora colors, landscape motif (kind), and short lore. Edit these values to tune the island identity and approach distance.
- The procedural drawing motifs are in ../voyage.js inside islandView() and paintSea(). The `kind` values map to the unique scenic forms: mist, thorn, ember, and moon. Add a new motif there if you introduce a new kind.

Keep the `id` unique and preserve the fields used by the renderer. The script is loaded by ../index.html before ../voyage.js.

moor: 'east' | 'west' on each island record sets which shore the ship is tied up at (jetty side). Islands live at far-away
"void" coordinates (hero.x >= 5e7) so mainland content can never appear on them.
