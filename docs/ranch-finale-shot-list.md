# Ranch finale flyover — shot list

**Prototype design only.** No cinematic camera, round persistence, replay, scoring, or gameplay implementation is added here. The flyover is a post-party recap, distinct from the manual sixteen-stop art tour.

## Intended sequence (roughly 20–28 seconds with selected inserts)

Use the final public ranch outcomes once the party is complete. Start wide, cut to a few meaningful traces of play, reveal settled awards if available, then end at Granny’s supper spot. Coordinates below are existing scene anchors in world units (+Z up), not prescribed camera coordinates. Actual framing, roof clearance and phone safe areas require a visual rehearsal.

| Shot | Duration | Framing and camera move | Subject / conditional outcome |
|---|---:|---|---|
| 1. The ranch at the end of the day | 3 s | Wide, elevated oblique establishing view; glide toward the central road. | Crossroads sign at `[-1.86, 1.47, 0]`. Use the party's actual end-of-game ranch appearance; no "perfect farm" reset. |
| 2. What the players harvested | 4 s, optional | High three-quarter tracking shot parallel to the corn and wheat rows, then ease toward the crate so both the ground and produce are visible. | Corn `[-8.04, 7.96]`, wheat `[-12.04, 7.96]`; existing `harvested` art shows cut rows and a filled crate. If the accepted outcome is `trampled`, show flattened crops and spilled ears instead. If gardening was not played or no outcome is saved, omit this insert rather than falsely claiming a harvest. |
| 3. What survived the chaos | 3 s, optional | Low, oblique medium shot from the open path; frame mailbox and gate together so the repair detail reads at a glance. | Granny’s gate `[-10, -1.7]`, mailbox `[-11.18, -1.45]`: show the actual `damaged` leaf/debris or `repaired` brace and mailbox. If both objects eventually have different saved states, do not use today's combined art toggle as a substitute. If neither changed, omit. |
| 4. The work at the barn | 3 s, optional | Side-on dolly or short cut between the open wagon deck and the barn-painting panel; keep the bale stack silhouette visible above the rails. | Wagon `[3.1, -8.30, 0]` uses `empty`, `loading`, or `stacked` only when the corresponding outcome is supported. Painting panel `[5.96, -5.54, 0]` shows bare boards, primer or the finished chevron if reached. No incoming/catch/stack/role tutorial cues in the finale. Pick the more meaningful result, or omit if neither game ran. |
| 5. One more memorable result | 2–3 s, optional | Select one short, clear prop insert; cut instead of flying through roofs. | Examples from the existing art: butter set out, completed paper delivery, picked-up produce, collected eggs, scattered midway cans or the chili tasting table. These are examples only: include a prop if the relevant real outcome exists, not because it is an art-tour stop. |
| 6. Awards stage | 4 s, optional | Move in from the open center aisle; keep the cup prominent and the team bunting unobstructed. | Stage `[8, 8, 0]`. Use the existing branded trophy with the actual finalized winner's brand if one was awarded. No winner inferred from preliminary scores, team color, or a tied/unfinished result. For an unresolved award, use a neutral cut or omit. Do not create another scoreboard. |
| 7. Granny’s supper bell | 4–5 s | Final descent to a comfortable wide tabletop shot, with bell, table, benches and lantern visible; slow to a hold. | Supper table `[-3.1, -5, 0]`; bell `[-4.31, -5.08, 0]`. Include the pie/apples only when supper was actually served by the game; otherwise leave the laid-out plates. A later character pass may show the actual guests joining Granny. End here regardless of who won. No extra cut after the supper hold. |

Shot 1 and shot 7 are the bookends. Select two or three of shots 2–5 based on settled outcomes, then include shot 6 only when appropriate. A short or canceled party with no recorded results should receive the two bookends, not fabricated accomplishments. Use hard cuts or short dissolves where continuous camera motion would cross a building, turn too sharply, or expose unreadable props.

## Framing notes for later rehearsal

- TV: prioritize large recognizable silhouettes and hold each result briefly. Any future captions should identify only the public result and team (if known), not duplicate a scoreboard.
- Phone landscape: retain the subject and any actual brand inside the central framing area; do not place important content in the corners. Test 844×390 and 667×375.
- Portrait: use a separately framed crop in a future implementation. Do not stretch the landscape composition.
- The recap must use the settled end-of-party state rather than manual art-tour selects, default art variants, unconfirmed animation, or hidden ballots. If parallel groups played the same or different minigames, show only the recorded shared ranch result; never invent a winner or attribute another group's work to the wrong team.
- No camera sequence is implemented in this pass. A future integration needs authoritative per-location final states and the public finalized awards outcome before rendering these shots.

## Rehearse the art locations today (manual only)

From repository root:

    py -m http.server 8000 --directory dist

Open `http://localhost:8000/art-prototype/lobby/`. Use the existing art tour to jump to the relevant landmarks and toggle the example conditions for a **framing review only**. This does not preview the finale, remember actual player actions, grant rewards, or start rounds. The shot list is checked against existing source anchors and condition assets; desktop/phone camera framing and rendered readability have not been tested.
