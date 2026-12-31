<p align="center"><a href="https://miraqle.dev/mirava/"><img src="assets/banner.png" alt="MIRAVA" width="100%"></a></p>

# MIRAVA

**A physics toy you can dress up.** Tap it, drag it, shake your phone. It runs in the browser, it is free, and there is nothing to install.

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-ff3d8b" alt="MIT"></a>
  <img src="https://img.shields.io/badge/dependencies-0-111111" alt="Zero dependencies">
  <a href="https://miraqle.dev/mirava/"><img src="https://img.shields.io/badge/live%20demo-miraqle.dev%2Fmirava-ff3d8b" alt="Live demo"></a>
</p>

### [Play it at miraqle.dev/mirava](https://miraqle.dev/mirava/)

<p align="center"><a href="assets/demo.mp4"><img src="assets/promo.gif" alt="The live toy: hops, outfit changes and dance" width="640"></a></p>

<img src="assets/logo.png" alt="The MIRAVA logo, a pink pixel jelly" width="220" align="right">

The toy has 15 looks, 14 prints, 13 scenes, sliders for size, bounce and wobble, and a button that saves the picture.

<p align="center"><img src="assets/editor.png" alt="The editor on the site: looks, prints, scenes and effects" width="100%"></p>

<br clear="right">

## What is in this repo

A small open demo of the idea: the logo itself, turned into a jelly you can poke. It is a flat PNG on a WebGL grid, moved by damped springs, with no libraries.

<p align="center"><img src="assets/demo.webp" alt="Poking, dragging and hopping the jelly" width="640"></p>

The full toy with its wardrobe and artwork lives on the site and is not included here.

```bash
git clone https://github.com/0xMiraqle/MIRAVA
cd MIRAVA
python3 -m http.server 8080
```

Open http://localhost:8080. There is no build step. `npm start` serves the same page.

### Controls

| Input | What it does |
| --- | --- |
| Tap the jelly | Poke it |
| Drag the jelly and let go | Pull it, then it springs back |
| Tap outside the jelly, or **Hop** | Make it hop |
| Firmness and wobble | Change how stiff and how loose the springs are |
| Shake your phone | Shake the jelly, when the page is served over https |
| `jelly.hop(1500)` in the console | Too much |

## How it works

`src/jelly.js` holds three springs: sideways, up and down, and squash. Each one follows the same rule:

```
acceleration = -stiffness * offset - damping * velocity
frequency    = sqrt(stiffness) / 2π
```

At the default firmness that is 1.55 Hz. The simulation runs in 2 ms steps, so a dropped frame turns into more steps and never into a bigger one.

`src/main.js` lays a 64 by 64 grid over the logo and moves its points in the vertex shader. Points inside the jelly follow the springs, the top swings further than the base, and the pull fades out before the edge of the picture.

`npm test` checks that the simulation really swings at the frequency the formula gives. It needs Node 20 or newer.

## License

The code is [MIT](LICENSE). The MIRAVA name, logo, banner and site screenshots are not covered by it.

Made by [@0xMiraqle](https://x.com/0xMiraqle).
