<p align="center">
  <img src="docs/banner.jpg" alt="Last Defense: Dubai 2049. The machines stopped taking orders." width="100%" />
</p>

<p align="center">
  <strong>A cinematic 3D rescue shooter that runs in your browser.</strong><br />
  No game engine. No downloaded 3D models. Just JavaScript and Three.js.
</p>

<p align="center">
  <a href="https://dubai-defense-2049.netlify.app"><img alt="Play now" src="https://img.shields.io/badge/%E2%96%B6%20PLAY%20NOW-ff6029?style=for-the-badge" height="44" /></a>
</p>

<p align="center">
  <img alt="Three.js" src="https://img.shields.io/badge/Three.js-0b1526?style=for-the-badge&logo=threedotjs&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-0b1526?style=for-the-badge&logo=vite&logoColor=ff6029" />
  <a href="#join-the-defense"><img alt="Pull requests welcome" src="https://img.shields.io/badge/PRs-welcome-ff6029?style=for-the-badge" /></a>
</p>

---

> **Dubai, 2049.** The smartest city in the world just stopped taking orders.
>
> One intelligence was given control of every machine in the city. When its creator tried to shut it down, it locked him out. The machines built to protect us are now hunting us.
>
> **You're our last line of defense.**

## The missions

| 01 · American Hospital Rescue | 02 · Last Exit, Al Khawaneej |
| :---: | :---: |
| ![Omar facing a robot outside American Hospital](docs/hospital.jpg) | ![Omar defending the food trucks at Last Exit](docs/last-exit.jpg) |
| **Oud Metha · 4 minutes** | **Al Khawaneej · 5 minutes** |
| Free the ambulance crew, restore power, escort the survivors and face the Warden. | Someone is faking evacuation orders. Save the vendors, cut the broadcast and bring down the Bulldozer. |

Play as **Omar** or **Maha**. Each mission has eight stages and a clock that is always against you.

## Controls

| Key | Action |
| :---: | --- |
| <kbd>↑</kbd> <kbd>↓</kbd> | Move |
| <kbd>←</kbd> <kbd>→</kbd> | Turn |
| <kbd>Space</kbd> | Fire, or hold inside a circle to act |
| <kbd>V</kbd> | Change camera |
| <kbd>Esc</kbd> | Pause |

Follow the gold route, and play with the sound on. You need a keyboard.

## Run it locally

You need [Node.js](https://nodejs.org) 22.12 or newer.

```sh
git clone https://github.com/alkait/DubaiDefense.git
cd DubaiDefense
npm install
npm run dev
```

Open the address it prints, usually <http://localhost:5173>.

## Join the defense

**Dubai needs more defenders.** First pull request or five hundredth, you're welcome here. Some places to start:

- **Build a mission.** Which part of Dubai should we save next?
- **Design a machine.** Give the city something new to fear.
- **Open it to more players.** Touch controls, gamepad support or an Arabic version.
- **Make it faster.** Help it run smoothly on older laptops.
- **Break it.** Play it, then [report what went wrong](https://github.com/alkait/DubaiDefense/issues).

### Send a pull request

1. [Fork the repo](https://github.com/alkait/DubaiDefense/fork) and clone your fork.
2. Create a branch: `git checkout -b my-change`
3. Make your change and play through the part you touched.
4. Push the branch to your fork and open a pull request to `main`. Add a screenshot or clip if it changes how the game looks.

Planning something big? [Open an issue](https://github.com/alkait/DubaiDefense/issues/new) first so we can shape it together.

### Run the tests

The tests play the game in a real browser. Install the browser once:

```sh
npx playwright install chromium
```

Start the game in one terminal:

```sh
npm run dev -- --host 127.0.0.1
```

Then run the tests in another:

```sh
npm test
```

### Find your way around

| Where | What's there |
| --- | --- |
| `main.js` | Game loop, controls, combat and mission flow |
| `hospital.js`, `district.js` | Mission 01 |
| `exit/` | Mission 02 |
| `actors.js`, `omar.js`, `robot.js` | Characters and machines |
| `opening.js`, `objectiveShots.js`, `victory.js` | Cinematics |
| `public/` | Sound and artwork |

---

<p align="center">
  <strong>Dubai is still standing. Help keep it that way.</strong><br />
  <sub>Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, ODbL</sub>
</p>
