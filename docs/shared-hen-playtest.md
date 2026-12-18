# Shared Hen Roundup: two-device playtest

This preview is separate from the original Windows demo and its draft PR. It uses a simple top-down view and the existing Hen Roundup pen, hens, catch distance, and 25-second clock. Two players work together to catch six hens; the result shows each player's contribution. It does not change scores in the existing offline party.

1. Extract the whole ZIP. On the Windows laptop, double-click **Start Shared Hen Roundup.cmd**. It defaults to port **8090** so the old demo on 8080 need not stop.
2. On the laptop, open the printed **Goose Cam host** link; keep that link private. If testing only on one computer, open two separate browser tabs at `http://localhost:8090/` and enter the room code in each.
3. On each phone, open the printed **Phone join** link with the laptop's actual Wi-Fi address. Select **Player**, tap **Join**, and turn the phone sideways. On a third display, open the printed **Goose Cam TV** link if desired.
4. When the laptop shows two seats ready, click **Start shared round**. Move with the directions or WASD/arrows; tap **Catch** or press Space near a hen. The pen, clock and catches come from the laptop. The phones are not running separate games.
5. Refresh one player's page in the same tab before the clock ends. It should return to the same Red or Blue seat and retain the score. Let the round end; compare both phones and TV. On the host, select **See the result at Granny’s supper**.

If neither phone can open the page, first load the laptop's printed Wi-Fi address including `http://` and `:8090` in the phone browser without the fragment. If this fails, resolve the network before testing gameplay: use a trusted, non-guest network with device-to-device traffic; allow the launcher on Private networks only if Windows asks. Don't disable the firewall, forward the port, or use a public tunnel. The existing home Wi-Fi failure is not assumed fixed by this build.

The two active seats are set when the host starts. Extra seats can watch. A refresh in the same tab keeps the original session; leaving the seat or closing the launcher does not. The clock continues if a device disconnects. No public matchmaking or internet deployment.
