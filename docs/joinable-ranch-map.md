# Joinable map 01: Granny's Ranch

This is the overhead walking map in the existing private LAN room, not a separate lobby. A room is one map instance. The host still uses the existing 3D ranch and starts Hen Roundup or Buck the Hay; phones do not yet share that 3D view.

## Test it on two devices
1. Extract the playtest ZIP. Stop any older launcher on port 8090 before starting this copy, then run **Start Shared Hen Roundup.cmd** on the laptop.
2. On two devices on the same trusted Wi-Fi, open the printed **Phone join** link, choose **Player**, then turn phones sideways. On a computer use arrows or WASD; on a phone hold an on-screen arrow.
3. Walk toward the Hen House or meet at Granny's porch. Both players should see the same two avatars move. Try the pond edge and reload one tab to check the same spot is retained.
4. Use **Room & TV vote** to get back to the room controls, and **Explore Granny's Ranch** to resume. On the host's **Shared ranch host** screen, launch the Hen House or Hay Wagon. When the host returns everyone to the lobby, players should be in the same places without entering the code again.

Map definitions own world bounds, landmarks, collision footprints and ID. The laptop owns movement and disconnect expiry. Spectators use the existing TV/voting experience. No public rooms, second map, or second matchmaking system were added. The next map should go through this same room and player lifecycle rather than copy it.