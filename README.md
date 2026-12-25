# AR Portal Worlds

Open a door in your living room and walk through it into another world. Turn around, and your own room is still there on the other side.

**[Open the live demo](https://chhavi-gg.github.io/ar-portal-worlds/)**. On a computer, a sample room stands in for yours.

![A doorway in a room, with a glowing mushroom garden beyond it](docs/garden.jpg)

| Sunset dunes | Inside the garden | Looking back at the room |
|---|---|---|
| ![Desert at sunset through a door](docs/dunes.jpg) | ![Giant glowing mushrooms under a moon](docs/inside.jpg) | ![The room seen through the door from the garden](docs/look-back.jpg) |

## Try it

| Device | How |
|---|---|
| Android phone with ARCore, or a mixed reality headset | Press **Open it in my room**, look at the floor, tap, then walk |
| Computer | Drag to look. W A S D or the arrow keys to walk |
| iPhone | The preview works. Safari doesn't offer browser AR for this yet |

Clear some space first. You really will be walking.

## How it works

![Mark the door, then draw the world inside it or all around you](docs/how.jpg)

![Outside, the other world is drawn on marked pixels. Inside, it is drawn everywhere else](docs/stencil.svg)

The other world is never really "behind" the door. It fills the space all around you, and is hidden everywhere except where the door is.

**1. Mark the doorway.** Graphics chips keep a hidden note for each pixel, called the *stencil buffer*. An invisible doorway writes a 1 into it.

**2. Draw by the marks.** Outside, the other world is allowed only on pixels marked 1. Inside, the rule flips: draw everywhere except those pixels. The door now shows nothing, and in AR, nothing means your real room.

**3. Notice the crossing.** Each frame compares where your head was with where it is now. If that line passes through the door opening, the rule flips. Walking around the frame does nothing. See [`crossing.js`](src/crossing.js).

### Two bugs every portal has

- **A flash as you walk through.** Cameras can't draw things closer than a small limit. When your eyes reach a flat door it disappears for a moment. The doorway here is a shallow box, so there is always a side left to see.
- **The world sticking out.** Objects between you and the door would show through it. A clipping plane cuts off everything on your side until you are in.

Both are in [`portal.js`](src/portal.js), in about 100 lines.

## Run it on your computer

```
git clone https://github.com/chhavi-gg/ar-portal-worlds.git
cd ar-portal-worlds
npx serve .
```

Open the address it prints. There is no build step and nothing to install. The first visit needs the internet, because libraries load from a CDN.

`node --test` checks the crossing logic.

## Make a world

Add an entry to `WORLDS` at the end of [`worlds.js`](src/worlds.js). A world is a function that returns a `THREE.Group`:

- The door is at `0, 0, 0` and visitors walk towards **−Z**.
- Keep the first two metres flat and empty.
- Put something tall or bright in line with the door, so it draws people in.
- Set `userData.fog` to `[colour, near, far]`, and `userData.tick` to a function for animation.

## Tested

Both worlds and walking in and looking back on a computer. Placing the door and walking through it in an emulated mixed reality headset. Finding a real floor with a phone hasn't been tested yet.

## Built with

[three.js](https://threejs.org) (MIT). Both worlds are built with code, so there are no models or images to download.

## Licence

MIT. See [LICENSE](LICENSE).
