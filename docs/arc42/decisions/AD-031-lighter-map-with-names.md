# AD-031: A lighter map that shows the names of the places

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-30
- Owner / decision authority: project owner for the goal, agent for the means
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-006, FR-012, FR-013
- Related ODs / experiments / step: Step 1
- Affected components: `web`
- Supersedes / superseded by: changes flight times, borders and plate structure of
  [AD-029](AD-029-toy-world-in-3d.md); its globe, dishes and reduced motion stay valid

## Context and forces

The owner found the map slow and wooden, and asked for the names of the places above their icons.
Measurements showed three causes:

- MapLibre rewrites the style of every marker at every frame. The marker was the button itself, so
  the browser resolved all the button rules of the page again, for each place, sixty or more times a
  second. On a slowed phone profile this was about a third of the main thread's time per frame while the map
  turned or zoomed.
- Flights lasted a fixed 2.2 or 2.5 seconds, however short, and one notch of the mouse wheel moved
  the map by 0.15 zoom levels.
- The first time a kind of layer appears, the map stops while its shader compiles.

## Options

The first option is the selected one.

- **Keep MapLibre's markers, moved by a plain outer element, with the names inside the button.**
- Draw dishes and names as a map layer: cheapest to move, but plates would lose the keyboard, screen
  readers and their animations, and emoji would become images.
- An own marker layer that skips places out of view: more code to maintain, and little gain with a
  few dozen places in one city.

## Decision and rationale

- The button sits in an element that has almost no rules. Plates stay in the page while their place
  does: filtering no longer removes and redraws all of them.
- A flight takes 0.45 to 1.6 seconds, depending on distance and zoom. The wheel zooms twice as fast,
  and a pushed map glides further.
- Phones draw at most two pixels per point. Borders are solid, because dashes need their own shader.
- Places wait at most 1.2 seconds for slow tiles, instead of 2.
- A name is a small enamel sign above its dish. A name that would cover another name or another dish
  is hidden. Places visited recently come first, then the order of the list. The name of the place
  that is selected, pointed at or focused is always shown.
- Which names fit is computed from known positions and widths, at most every 120 milliseconds. The
  layout is read only when plates are added or the font arrives.
- Opening a place first asks for the four detailed tiles around it. The flight asks for about eighty
  tiles, most of them only on the way, and those used to delay the streets at the landing. With a
  local copy of the tiles, an empty cache and a simulated 30 Mbit/s line, the streets appeared
  after 2.4 to 2.6 seconds instead of 3.9 to 4.0, in three runs each.

## Consequences

- In a crowded view some names appear only after zooming in, or by pointing at the dish.
- Long names are cut with dots; pointing or focusing shows them in full. On a touch screen the full
  name is in the panel that opens.
- The sizes of plates and names are written both in `app.css` and in `names.ts`.
- Screens above two pixels per point show a slightly softer map; plates and names stay sharp.
- Shaders still compile during the first arrival and the first landing, with a short stop.

## Acceptance or resolution

The owner asked for a faster, less wooden map with names above the icons on 2026-12-30. The agent
chose the means under the owner's delegation. The owner has not reviewed them individually and can
change them with a superseding record.

## Implementation and evidence

The tests are `tests/unit/names.test.ts`, `tests/unit/flight.test.ts` and
`tests/e2e/map.spec.ts`; they failed before the change.

A throwaway script drove the built app before and after, with 60 invented places and stored tiles.
Chromium ran on Windows 11 with an RTX 3060 at 144 Hz; the phone is Pixel 7 emulation with the
processor slowed four times. The table shows medians of four alternated runs, on the phone profile:

| Movement | Style time per frame | Frames over 25 ms |
| --- | --- | --- |
| Turning the city | 5.2 to 1.6 ms | 26 to 7 % |
| Wheel zoom | 8.5 to 2.3 ms | 26 to 5 % |
| Dragging the city | 1.8 to 0.5 ms | 8 to 0 % |
| Opening a place from the globe | 5.9 to 3.1 ms | 34 to 16 % |

Opening a place ended after 1.7 seconds instead of 2.4 on the phone profile, and 1.4 instead of 2.1
on the desktop one. The desktop already drew nearly every frame in time, so there the gain is in the
flights. MapLibre's own work per frame did not change, and neither did the longest stops, up to
about half a second, caused by shaders.

Limits: other programs loaded the computer; an emulated phone has a desktop graphics chip, so the
effect of fewer pixels is not measured; a new profile has no stored shaders, unlike a second visit.
No real phone was tried. How the gestures feel was not judged by a person.
