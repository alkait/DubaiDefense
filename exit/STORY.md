# Last Exit · Fridays Off

**Mission 02, Al Khawaneej, Dubai, 2049**

![Hamad and Nasser’s lock on Promise Bridge](../docs/fridays-off.jpg)

[Play from the briefing](http://127.0.0.1:5173/?mission=last-exit) · The next sections reveal both endings.

## What the player knows

The evacuation order sounds like Dispatch. Dispatch denies giving it. Across the lake, four people are locked inside Roxy. One of them wants you to find the man in the green apron before you come for him. The last bus leaves in five minutes.

## What happened before tonight

For eleven years Nasser was on call. After three families died in the floods, he built an emergency override so a rescue crew could open the city’s shelters together. It takes a voice from Dispatch and a face from the crew on the ground. The city can run the machines around the shelters. It still needs both people to issue that order.

Nasser’s son Hamad got tired of waiting outside cinemas with two coffees. He made his father put their agreement on a lock on Promise Bridge. Fridays off. Last week Hamad left a voice note at the door. Tonight Nasser bought the tickets and arrived first.

The intelligence that took control of Dubai can replay a trusted voice. It uses Dispatch to draw people into the mall and the crowd to draw in a defender. At the Roxy door it tries the same trick on one man, using a recording of his son.

## How the player changes the story

| Moment | What changes |
| --- | --- |
| Truck park | Hamad wears a green apron. Nasser’s next call depends on whether you get his son out. |
| Crossing | Nasser explains the two keys while you run. Once the bridge breaks, the only way home is past the family’s lock. |
| PA terminal | Hold **Space** to cut the camera and PA. Release on blue to take the PA and let the grid copy your face. The mall screens show your decision. |
| Blackout | Release **Space** when the breaker ring turns green to stun the next patrol for five seconds. A full hold restores power normally. |
| Roxy | The voice note plays again, this time over the intercom. Shoot both red locks from the concourse or use the manual release inside the circle. |
| Promise Bridge | Bring the group back. The radio exchange changes with who is alive. If you kept the PA, hitting a machine stops the patrol for four seconds. The PA recharges in twelve. |
| Pickup lane | Dodge and shoot the exposed core. If you kept the PA, shoot the Bulldozer after it breaks through to interrupt its charge. |

## Ending continuity

The pickup shot uses the actual surviving actors. If both live, Hamad reaches his father. If only Nasser lives, he has a spare ticket. If only Hamad lives, he calls for his father. If neither lives, the camera finds the lock.

The shelter outcome is independent of the family. A severed feed leaves the shelters under local control and lets the last part of Hamad’s note play. A linked feed puts the selected defender’s face on the billboard. The grid now has both keys. These consequences resolve within this mission. A future chapter would need to carry the decision forward.

## Research and creative choices

[Visit Dubai’s guide to The Yard](https://www.visitdubai.com/en/places-to-visit/the-yard) describes the lake, the food trucks and the tradition of leaving padlocks for loved ones on Promise Bridge. [Its guide to Al Khawaneej Walk](https://www.visitdubai.com/en/places-to-visit/al-khawaneej-walk) places the cinema and Last Exit in the same district. The family, shelter system, disaster history and events of 2049 are fictional.

In [Rob Nelson’s GamesBeat interview](https://gamesbeat.com/red-dead-redemption-a-deep-dive-into-rockstars-game-design/), he describes letting players pick up relationships through activity in the world and balancing freedom with the pace of a scene. Here, the radio can tell you about the movies this family missed while you lead people across the lake. Combat warnings can interrupt. The decision at the PA stays visible even if you miss the explanation.

## Editing and testing

- `story.js` contains the dialogue timings, call order, pause notes and aftermath. The two new voice banks are `public/hamad.mp3` and `public/nasser.mp3`.
- `sequence.js` directs the opening and pickup. `padlock.js` places the inscription on the real bridge mesh.
- `main.js` handles inputs, radio priority and stage transitions. `mall.js` and `cinema.js` handle the camera, screens and locks.
- `test.mjs` checks the PA choice, cooldown, breaker timing, both camera views, civilian obstruction, the eight combinations of family and shelter outcomes, and clean retries.
