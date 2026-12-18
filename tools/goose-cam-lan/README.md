# Goose Cam: two-device trusted-Wi-Fi prototype

Requires Node.js 22 or 24; no install or account. The room is temporary and holds no real personal information. It resets whenever the server stops.

From the repository root on Windows:

```powershell
node tools/goose-cam-lan/server.mjs --lan
```

1. On the desktop, open the **Host** link in one tab and the **TV display** link in another. Keep the host link private.
2. On a phone on the same trusted Wi-Fi, open the **Phone** address printed in the terminal. If the computer lists several adapters, use the address for the Wi-Fi network both devices share. Join as a spectator. Joining and voting work upright; the TV view requires landscape on a phone.
3. On the phone, request **Highlights**. On the desktop TV, it should stay on Goose Cam during the private ballot. Open the break and close the TV vote from the host tab. The same TV should switch to a placeholder Highlights card.
4. Repeat after changing a request and briefly toggling Wi-Fi off/on **without closing the phone tab**. It should recover the same seat and still have only one request. Open extra browser profiles if you want separate players or two spectators for a tie.
5. Join a player seat to try the separate sample **Red Barn / Blue Barn** ballot. The TV receives its own public data and never receives that choice.

Use trusted Wi-Fi only. LAN mode uses plain HTTP and no authentication service; do not expose it through port forwarding, tunnels, or a public host. Stop with Ctrl+C. Without `--lan`, it only listens on the computer running Node.

Automated HTTP checks: `node --test tools/goose-cam-lan/room.test.mjs`.

This is not the private internet room. A private internet build still needs HTTPS, invite lifecycle and reconnect handling appropriate for remote use, actual separate-device testing, and an approved private deployment. No minigame was added.
