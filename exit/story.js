// A pickup on Nasser's emergency line. Each reel has room for a seek
// before the first consonant and a little air after the last word.
export const dialogue = {
  coffee: [
    0.12,
    4.63,
    "Baba, I’m outside. Open up. Your coffee’s getting cold.",
    "archive",
  ],
  signed: [
    5.13,
    9.83,
    "Look at the padlock, Baba. Fridays off. You signed it.",
    "archive",
  ],
  onCall: [
    15.11,
    19.84,
    "He was on call for eleven years. We missed a lot of movies.",
    "hamad",
  ],
  bus: [25.08, 29.87, "Baba? The bus is here. Where are you?", "hamad"],
  booth: [
    0.22,
    4.84,
    "This is Nasser. Four of us inside Roxy. They locked us in.",
  ],
  apron: [
    5.74,
    10.76,
    "My son’s at the coffee truck. Green apron. His name’s Hamad.",
  ],
  relief: [11.76, 16.76, "He got out? Good. Tell him I saved him a seat."],
  denial: [17.8, 22.5, "No, check again. He’s got a green apron. Please."],
  keys: [
    23.8,
    28.78,
    "I built the shelter locks. Two keys. Voice, and your face.",
  ],
  camera: [
    29.8,
    34.8,
    "You’re the bait. Look at that camera. It’s waiting for you.",
  ],
  flood: [
    41.8,
    47.02,
    "I put those cameras in after the floods. We lost three families.",
  ],
  mimic: [
    47.8,
    52.98,
    "They keep playing my son’s voice outside the door. I know it’s a recording.",
  ],
  charge: [
    53.8,
    58.8,
    "The bulldozer! It’s going straight for the evacuation line!",
  ],
  friday: [59.8, 64.92, "Hamad made me put it on a padlock. Fridays. No work."],
  reunited: [
    65.8,
    70.88,
    "Look at him. Still wearing the apron. I promised him a movie.",
  ],
  tickets: [
    71.8,
    76.88,
    "I bought two tickets. What am I supposed to do with two tickets?",
  ],
  secondKey: [
    77.8,
    82.91,
    "That was the second key. Now it can open every shelter in Dubai.",
  ],
};

export const names = [
  "Hamad",
  "Rafi",
  "Mira",
  "Zaid",
  "Nasser",
  "Maryam",
  "Dana",
  "Yusuf",
];

export function newStory() {
  return {
    linked: false,
    nextPulse: 0,
    pulseUntil: 0,
    surge: false,
    queue: [],
  };
}

// Each new location retires any unheard dialogue from the previous one.
// The first line of each beat gets the channel, then combat has priority.
export function conversation(goal, people) {
  const father = !people[4].dead;
  return [
    [0],
    [1],
    [people[0].dead ? "denial" : "relief", "keys"],
    ["camera"],
    [4, "flood"],
    ["coffee", "mimic"],
    father ? (people[0].dead ? [6, "friday"] : [6, "friday", "onCall"]) : [6],
    father ? ["charge", 7] : [7],
  ][goal];
}

export function fieldNote(goal, story, people) {
  const son = people[0].dead ? "Hamad is gone." : "Hamad got out.";
  const link = story.linked
    ? "The camera took your face. Your next hit on a machine broadcasts a stand-down order."
    : "The camera is offline. The city still needs your face to open its shelters.";
  if (goal < 2)
    return people[0].dead
      ? "Nasser’s son is gone. Save the remaining vendors before the gas ignites."
      : "Nasser bought two tickets for the late show. He’s locked inside Roxy. His son Hamad is still on shift at the coffee truck.";
  if (goal === 2)
    return (
      son +
      " Nasser designed the city’s shelter locks. They need Dispatch’s voice and a defender’s face. The grid already has the voice."
    );
  if (goal === 3)
    return "The grid stole Dispatch’s voice. Now it needs your face to open every shelter. Hold Space all the way to cut the feed. Release on blue to take the PA and let the grid scan you.";
  if (goal === 4)
    return (
      link +
      " Release Space in the green to overload the breaker and stun the next patrol."
    );
  if (goal === 5)
    return (
      "After the floods, Nasser gave rescue crews a way to open every shelter at once. Tonight the city has turned that safeguard against us. " +
      link
    );
  if (goal === 6)
    return (
      son +
      " The first bridge is gone. Lead the cinema group home past the locks on Promise Bridge. " +
      link
    );
  return (
    "The Bulldozer is heading for the pickup lane. Dodge the charge and shoot the exposed core." +
    (story.linked
      ? " With the PA ready, shoot as it lines up a charge to force the core open."
      : "")
  );
}

export function aftermath(story, people) {
  const dad = !people[4].dead,
    son = !people[0].dead;
  const family = dad
    ? son
      ? "Hamad and Nasser made it to the same bus. They’ve got two tickets for next Friday."
      : "Nasser took the window seat. He kept the seat beside him empty."
    : son
      ? "Hamad went back for his father’s lock. He left it on the bridge."
      : "On Promise Bridge, a brass lock still bears two names.";
  return [
    story.linked
      ? "FACE COPIED   /   SHELTERS COMPROMISED"
      : "FEED CUT   /   SHELTERS SECURE",
    family,
  ];
}

// Stand-down cancels a committed attack as well as the current pursuit.
// A vault already in flight can land. It cannot turn into a bite.
export function standDown(enemies, duration) {
  for (const e of enemies) {
    if (e.type === 4) {
      e.rushing = false;
      e.timer = 0;
      e.open = duration;
    } else {
      e.line = e.victim = null;
      e.wind = e.pursuit = 0;
      e.stun = duration;
      e.cd = duration + 0.28;
    }
  }
}
