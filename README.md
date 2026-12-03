# AV Inventory App

The web app for tracking campus AV gear and running weekly equipment checks. It is published with GitHub Pages.

This repo holds only the app. Inventory records, weekly check logs and photos are saved to a separate private repository, and the app can only read or write them with an access token entered on each device.

## Setting up a phone or computer

1. Open the app's GitHub Pages link.
2. The **Access token** box opens on first use (or tap **Access token** at the top).
3. Tap **Scan setup code** and point the camera at the code your admin shows, or paste the token and tap **Save and connect**. This is only needed once per browser.
4. Type your initials when asked. The phone remembers them.

Where the data is saved is set in the app's code (`GH_REPO` in `index.html`), not on each device.

## Weekly checks with QR codes

Scan an item's QR sticker with the phone camera (or tap **Scan items**), then scan the room code within 20 seconds. The item is marked Home and flagged **Scanned**. Home pressed by hand is flagged **Manual input**.

## Kits, counted cables and AV tags

- **Kits and road cases.** Log the case as a *Kit / Road Case* with a name. Items inside it pick the kit under *Part of a kit*, and they follow the kit's location. Small things (spare cables, clips, batteries) are counted on the kit's page. Use *Pull from kit* with a reason when something is borrowed. Anything out for 7 days or more shows under *Needs attention*.
- **Counted cables.** Identical loose cables in the same spot are one entry with a count. Logging a matching cable again points you to the existing one to update the count.
- **AV inventory tags.** An admin prints numbered QR tags from the Admin dashboard (*AV inventory tags*). Numbers are reserved in `data/tags.json`, so they're never reused. Stick a tag on, cover it with clear tape, then link it from the item's page or when logging the item. One tag per item. Moving or removing a tag needs the admin password and shows in the item's history. *Scan tag* on the Inventory tab opens the item a tag belongs to.
