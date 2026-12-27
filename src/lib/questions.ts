/** Shown after the team name: "Team 1, what's this banger?" Keep them short, they are set in large type. */
export const QUESTIONS = [
  "what's this banger?",
  'who is screaming at us?',
  'your ears called. What did they hear?',
  'name it before the neighbours do!',
  'Shazam is not coming to save you. What is it?',
  'would your mum know this one?',
  'what did you sing in the shower today?',
  'is it on the tip of your tongue yet?',
  'who do we blame for this earworm?',
  'stop dancing and answer!',
  'why is everyone looking at you?',
  'which karaoke night did this ruin?',
  'you nodded along. So what is it?',
  'humming is not an answer. What is it?',
  'who let this one into the playlist?',
  "what would your taxi driver say it's called?",
  'is that your final guess or just panic?',
  'the cat already knows. Do you?',
  'what is it? Wrong answers cost dignity!',
  'who hurt this singer?',
  'did you just pretend to know this?',
  'which ex does this remind you of?',
  'quick, what does your gut say?',
  'what on earth are we listening to?',
  'can you name it without air guitar?',
  'your grandma got it in two seconds. You?',
  'is it genius or just loud?',
  'what is it? No phones under the table!',
  'how many brain cells are on this one?',
  'you know this! You do know this, right?',
  'who paid for this studio time?',
  'what is playing in your head and in the room?',
  'blink twice if you know it!',
  'what song is this, and why are you crying?',
  'would you skip it or marry it?',
  'and the award for guessing goes to...?',
  'whose ringtone was this?',
  'what is it? Confidence counts for nothing!',
  'who is behind this crime against silence?',
  'does the quiet one in your team know?',
  'which wedding did you last hear this at?',
  'what is it? Take your time. Not that much!',
  'did your speakers deserve this?',
  'can you name that tune, or just that mood?',
  'what would you shout from the dance floor?',
  'who is it? And no, not Beethoven!',
  'is this your moment or your downfall?',
  'what is it? The snacks depend on you!',
  'who sings it better: them or you?',
  'spill it! What are we hearing?',
];

/** Draws items in random order; nothing repeats until every item has been used. */
export function createDeck<T>(items: readonly T[]): () => T {
  let rest: T[] = [];
  let last: T | undefined;
  return () => {
    if (rest.length === 0) rest = [...items];
    // Right after a refill, don't draw the item that was shown last.
    const options = rest.length > 1 ? rest.filter((item) => item !== last) : rest;
    last = options[Math.floor(Math.random() * options.length)];
    rest.splice(rest.indexOf(last), 1);
    return last;
  };
}
