# AR Portal Worlds

Open a door in your living room and walk through it into another world. Turn around, and your own room is still there on the other side.

**[Open the live demo](https://chhavi-gg.github.io/ar-portal-worlds/)**. On a computer, a sample room stands in for yours.

![A doorway in a room, with a glowing mushroom garden beyond it](docs/garden.jpg)

| Before you start | |
| --- | --- |
| **Who it's for** | Anyone who wants to be surprised by AR, and people who like making worlds |
| **Know first** | Nothing to try it. JavaScript and some 3D to change it |
| **Why it matters** | It shows what AR can do that a photo or a video can't: you walk in yourself |
| **At the end** | You understand how one doorway can hide a whole world |
| **Time and cost** | 2 minutes to try, a weekend or more to change. Free |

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

## Three ideas to try

- **Easy:** Change the colours of the sky and the ground.
- **Medium:** Build a new world with five objects, such as an underwater room.
- **Harder:** Use the door to tell a story, such as the same street 100 years ago.

## Where this is used at work

Museums, film launches and tourism projects use portals to put people inside a place.

## Next step

Learn the basics behind it in [three.js, Step by Step](https://github.com/chhavi-gg/threejs-step-by-step), or see the whole route in [the AR/VR path](https://github.com/chhavi-gg/xr-developer-roadmap).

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
