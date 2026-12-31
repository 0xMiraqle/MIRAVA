<p align="center"><a href="https://miraqle.dev/mirava/"><img src="assets/banner.png" alt="MIRAVA" width="100%"></a></p>

# MIRAVA

**A physics toy you can dress up.** Tap it, drag it, shake your phone. It runs in the browser, it is free, and there is nothing to install.

### [Play it at miraqle.dev/mirava](https://miraqle.dev/mirava/) (18+)

<img src="assets/logo.png" alt="The MIRAVA logo, a pink pixel jelly" width="220" align="right">

The toy has 15 looks, 14 prints, 13 scenes, sliders for size, bounce and wobble, and a button that saves the picture.

<p align="center"><img src="assets/editor.png" alt="The editor on the site: looks, scenes and effects" width="100%"></p>

## What is in this repo

A small open demo of the idea: the logo itself, turned into a jelly you can poke. It is a flat PNG on a WebGL grid, moved by damped springs, with no libraries.

<br clear="right">

<p align="center"><img src="assets/dcae71db22e3007e747d64a0ed8971898c43434e1d602c26ac3c6f7acacf9140.mp4" alt="Poking, dragging and hopping the jelly" width="640"></p>

The full toy with its wardrobe and artwork lives on the site and is not included here.

```bash
git clone https://github.com/0xMiraqle/MIRAVA
cd MIRAVA
python3 -m http.server 8080
```

Open http://localhost:8080. There is no build step.

- Tap the jelly to poke it, drag it and let go, or tap outside it to make it hop.
- Run `jelly.hop(1500)` in the console for too much.
- Shaking works on phones when the page is served over https.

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
