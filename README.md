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
