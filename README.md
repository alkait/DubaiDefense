<p align="center">
  <img src="docs/banner.jpg" alt="Last Defense: Dubai 2049. The machines stopped taking orders." width="100%" />
</p>

<p align="center">
  <strong>A cinematic 3D rescue shooter that runs in your browser.</strong><br />
  No game engine. No downloaded 3D models. Just JavaScript and Three.js.
</p>

<p align="center">
  <a href="https://last-defense.netlify.app"><img alt="Play now" src="https://img.shields.io/badge/%E2%96%B6%20PLAY%20NOW-ff6029?style=for-the-badge" height="44" /></a>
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
git clone https://github.com/alkait/last-defense.git
cd last-defense
npm install
npm run dev
```

Open the address it prints, usually <http://localhost:5173>.

## Join the defense

**Dubai needs more defenders.** First pull request or five hundredth, you're welcome here.

### The one rule: arrows + space

The whole game is played with the arrow keys and <kbd>Space</kbd>. Arrows move and turn. Space fires, or acts when you hold it inside a circle.

Please don't add new action keys, combos, inventories or menus to manage. If an idea needs another button, make it happen by walking somewhere or holding Space.

### What we need

1. **Fix glitches. This matters most.** Getting stuck, walking through walls, flickering, broken cameras, missing sound, missions that can't be finished. Small fixes are welcome.
2. **Make it faster.** Smoother frames, quicker loading and better play on older laptops, without making the game look worse.
3. **Improve the characters.** Better looks, weight and movement for Omar, Maha, the civilians and the machines.
4. **Build a mission.** Pick a real place in Dubai, decide who needs saving, build it and open a pull request.

Found a glitch but can't fix it? [Report it](https://github.com/alkait/last-defense/issues) with the mission, what you were doing, your browser and a screenshot or clip.

### Send a pull request

1. [Fork the repo](https://github.com/alkait/last-defense/fork), clone your fork and create a branch: `git checkout -b my-change`
2. Fix or add one thing per pull request.
3. Play through the part you touched, then [run the tests](#run-the-tests).
4. Open a pull request to `main` and include:
   - **Glitch:** how to trigger it before your fix.
   - **Performance:** FPS or load time before and after, and the machine you used.
   - **Characters or missions:** a screenshot or short clip.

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
