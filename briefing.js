// The recording is the clock, including on mute and replay.
const captions = [
  [0, "Get the survivors out of American Hospital."],
  [2.85, "You have four minutes."],
  [4.44, "Reach each gold circle before its timer runs out."],
  [7.64, "Space to fire. Inside the circle, hold Space to act."],
  [11.02, "Protect the convoy until it’s clear."],
  [13.6, "Get the survivors out. Reach each gold circle in time."],
];
export function briefCaption(time) {
  return captions.findLast(([start]) => start <= time)[1];
}
