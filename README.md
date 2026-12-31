# MusoQuiz

A "guess the song" quiz for two teams, played on one desktop screen. Music plays from YouTube, so it needs an internet connection.

```bash
npm install
npm run dev      # start the game locally
npm run build    # type-check and build into dist/
npm run lint
npm test         # needs Node 22.18 or newer
```

## Holiday theme

The snowflake button next to the logo turns it on and off, and the browser remembers the choice. To make it off by default, set `ON_BY_DEFAULT` to `false` in `src/festive/useFestive.ts`.

## Surprises

Every new game hides 6 surprises: 2 hints, 2 double points and 1 Grinch under random songs, and 1 blitz that is always under New Year Cinema, song 1 (`BLITZ_PLACE`). The place, counts and rules are at the top of `src/lib/surprises.ts`. Blitz songs come from `src/data/blitz.json`, same fields as below but without categories.

## Songs

Songs live in `src/data/songs.json`:

```json
{
  "categories": [
    {
      "id": "pop",
      "name": "Pop Hits",
      "icon": "🎵",
      "songs": [
        {
          "id": 1,
          "title": "Blinding Lights",
          "artist": "The Weeknd",
          "youtubeUrl": "https://www.youtube.com/embed/4NRXx6U8ABQ?start=90"
        }
      ]
    }
  ]
}
```

- Each category shows its first 9 songs: 1–3 are worth 100 points, 4–6 are worth 200, 7–9 are worth 300.
- `start` sets where the clip begins, in seconds. Every clip lasts 40 seconds (`CLIP_SECONDS` in `src/lib/youtube.ts`); `end` is ignored. Ordinary `watch?v=…&t=1m30s` and `youtu.be` links work too.
- The video must allow embedding on other sites.
- Changing titles, artists or categories clears the saved game. Team names are kept.
