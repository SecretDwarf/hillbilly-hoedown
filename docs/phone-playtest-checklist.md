# Hillbilly Hoedown: first phone playtest

Use two actual devices on the same trusted Wi-Fi: the Windows laptop running the extracted build and a phone. A second laptop tab can stand in for the TV. Allow the launcher on private networks only if Windows asks; do not open public firewall access or forward the port. See [Windows setup](../READ%20ME%20-%20Windows.txt).

| Check | What to do | What should happen |
| --- | --- | --- |
| Join | Open the printed Phone join address on the phone. Join as Spectator in portrait. | The phone joins the same temporary room as the Host and TV tabs. |
| Private vote | Open the ranch from the Host tab. Complete both Hen Roundup turns. Optionally play the two Hay turns next, then return to Granny and share the results. Request Scores from the phone and open the break in the Host tab. | The TV still does not show the standings while voting is open. |
| Reveal | Close the vote from the Host tab. | The TV shows separate totals and a winner or tie for each shared round. |
| Reconnect | Refresh the phone after voting, or briefly disconnect and reconnect to the same Wi-Fi. | The phone can rejoin its seat without creating a second vote. |
| Landscape controls | Open Phone ranch, rotate the phone sideways, and try Pie Cookin', Buck the Hay, and Feed Store Run. | Controls remain reachable; Ranch returns to the proper station. Feed Store's Order & controls shows the full order and pauses the local timer. |
| Hay score recovery | Finish both scored Hay turns on the host, then refresh that same game tab before returning. | The result is unchanged, and Granny lists it once after you return to the wagon. |
| Progress | Leave Pie before serving, then return and serve a pie. Reload the ranch in that same tab. | Early exit does not mark the card. Serving adds one checkmark, preserved across reload; no party points are awarded. |

Record the build revision, phone model/browser, and pass/fail per row. For a failure, capture which step failed and what the phone actually displayed. If the phone cannot connect, first check that it is on the same non-guest Wi-Fi and uses the address for the laptop's Wi-Fi adapter. Stop the launcher with Ctrl+C when done.

The phone can vote and play its own local ranch instance. It cannot control the laptop's ranch or play a synchronized multiplayer round. Windows browser and landscape-size checks are not a substitute for this physical playtest.

## After the first run

1. Fix any join, touch, or return-to-ranch regressions first. Retest the failing device and the existing Hen Roundup flow.
2. Make one existing activity playable as a second scored round. Buck the Hay is the first candidate to evaluate: the short guided relay already has a clear finish and pass-and-play. Only promote it once both teams can play the same rules, cancellation awards nothing, and Granny can show both completed results without counting either twice.
3. Validate phone inputs and reconnect with one game before adding shared multiplayer to more activities. Keep spectator voting and gameplay controls distinct.