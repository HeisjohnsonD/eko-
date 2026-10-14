# EKO: Life on the Mainland

A desktop browser exploration prototype built with the PlayCanvas Engine and TypeScript. Aiyetoro is an original, compact neighbourhood inspired by Lagos Mainland.

## Requirements

- Node.js 22.23.2 or newer
- pnpm 10 or newer

## Install and run

From the project folder:

```sh
pnpm install
pnpm run dev
```

Open the local address shown by Vite (the default is <http://127.0.0.1:5173>).

## Controls

- **W / A / S / D** move relative to the camera
- **Shift** runs
- **Mouse** orbits the third-person camera after clicking the game
- **Escape** releases the mouse
- **P** or the pause button pauses and resumes

The pause menu includes a return-to-start option.

## Build and checks

```sh
pnpm run typecheck
pnpm run test
pnpm run build
pnpm run preview
```

The automated tests cover normalized movement input and player collision against building edges and corners. The player uses a simple procedural walk cycle and local AABB collision checks; vehicle driving, NPCs, missions and mobile controls are later milestones.

## Project layout

- src/main.ts boots the PlayCanvas application and connects the systems.
- src/game/environment.ts generates the neighbourhood, shopfronts, streets and props.
- src/game/player.ts handles movement, collision and character facing.
- src/game/camera.ts follows the player and constrains the camera around buildings.
- src/game/input.ts owns desktop keyboard and mouse input.
- src/game/hud.ts owns the location HUD and pause menu.
