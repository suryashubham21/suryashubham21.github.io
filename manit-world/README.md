# MANIT World

A walkable 3D model of the MANIT Bhopal campus for the browser. Concept and direction by Shubham Suryawanshi. (c) 2026 Shubham Suryawanshi. All rights reserved. Independent project, not an official MANIT website. All people in it are fictional. The rights notice does not cover the parts below that come under their own licences (map data, three.js, fonts) nor the name of the institute.

## Put it online

The folder is a plain website. There is nothing to build or install.

- **GitHub Pages:** create a repository, upload everything in this folder, then switch on Pages for the main branch.
- **Netlify or Cloudflare Pages:** drag this folder onto their upload page.

It cannot be opened by double-clicking `index.html`, because browsers block 3D files loaded straight from disk. To try it on your own computer, run `python -m http.server` in this folder and open `http://localhost:8000`.

## What works where

Everything works on any host except three things that need the claude.ai page the project was made for: "Walk with friends", live answers to words you type yourself (the ready-made topics work everywhere), and speaking into the microphone.

## Change something

| To change | Edit |
|---|---|
| A building | `js/buildings/` |
| Trees, roads, sky, weather | `js/env/` |
| People, games, food, bus | `js/life/` |
| Map, menus, sounds | `js/ui/` |
| The drawing tools behind the buildings | `js/core/kit.js` (rules in `ARCHITECTURE.md`) |

## Credits

- Map data © OpenStreetMap contributors, ODbL 1.0. The files in `data/` derived from it are under the same licence.
- Elevation: AWS Terrain Tiles (Mapzen Terrarium; SRTM and other open sources).
- three.js, MIT licence (`vendor/THREE_LICENSE.txt`).
- People and their recorded movements: Microsoft Rocketbox (MIT). Leaves, bark, ground and wall photographs: open-licence sources listed with their terms in `CREDITS.md`. Vehicles, buildings, drawings and sound effects were made for this project. Songs: Open Lo-Fi (CC0), 0 A.D. soundtrack by Wildfire Games (CC BY-SA 3.0) and two own pieces, see `CREDITS.md`. Buildings were modelled by eye from reference photographs, none of which are included.
