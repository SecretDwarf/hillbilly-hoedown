# Team fair kit — prototype art pass

A reusable set of standardized county-fair booths, navigation markers, equipment display racks, and volunteer hats. This extends the existing fair and outfit reviews without placing or replacing anything in the walkable ranch.

## Preview
From the repository root, run:

    py -m http.server 8000 --directory dist

- Open http://localhost:8000/art-prototype/fair/ for the four-booth team row. Select an individual team booth, lane badge, lane marker or tool rack; compare stocked and empty racks.
- Open http://localhost:8000/art-prototype/outfits/ and choose the Fair volunteer preset, or the Fair sun hat, then switch teams.

Red uses a circle, blue a square, green a triangle and gold a diamond. These are navigation symbols, not cattle brands. The existing booth shell and entry/display anchors remain unchanged; the team color and shape plate are removable. The row uses regular spacing and offset markers so the central approaches remain clear. The sun hat changes only its trim with team choice. The rack reuses the existing shovel, rake and pitchfork meshes, with identical display and approach anchors when empty.

The row is a sample arrangement, not a ranch placement or a multiplayer implementation. Racks are displays, not live pickups; no collision, matchmaking, scoring or cattle-brand rules were added. Existing scores and trophy remain unchanged.

## Verification
75 automated Node tests passed, including five new mesh/state tests covering badge shapes, unchanged booth shell/anchors, row spacing/approaches, stocked and empty rack anchors, and volunteer hat/body behavior. Local HTTP response checks cover the fair and outfit preview files. Desktop WebGL rendering, phone-landscape visual legibility and physical-device playtesting remain unverified.
