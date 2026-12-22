# AV Inventory

**Live site for techs:** https://cts-av.github.io/AV-Inventory/ (data: CTS-AV/AV-Inventory-Data).
**Test site:** https://jophuzz.github.io/AV-Inventory-App/ (practice data: JoPhuzz/AV-Inventory-Test-Data, orange TEST SITE banner). Changes are tried here first, then copied to CTS-AV/AV-Inventory. App

The web app for tracking campus AV gear and running weekly equipment checks. It is published with GitHub Pages.

This repo holds only the app. Inventory records, weekly check logs and photos are saved to a separate private repository, and the app can only read or write them with an access token entered on each device.

## Setting up a phone or computer

1. Open the app's GitHub Pages link.
2. The **Access token** box opens on first use (or tap **Access token** at the top).
3. Tap **Scan setup code** and point the camera at the code your admin shows, or paste the token and tap **Save and connect**. This is only needed once per browser.

**Admins showing the code:** Admin → Team and access → **Show token setup code** → **Show code**. It uses the token already saved on that phone, so there's nothing to paste; it hides itself after 60 seconds. After rotating the token, tap *Use a different token* (or reconnect your own phone first). The token is never saved in the inventory data: GitHub can cancel tokens it finds stored in a repo.
4. Type your initials when asked. The phone remembers them.

Where the data is saved is set in the app's code (`GH_REPO` in `index.html`), not on each device.

## Weekly checks with QR codes

Tap **Scan items** and scan the item's **AV tag**, then scan the room code within 20 seconds. The item is marked Home and flagged **Scanned**. Home pressed by hand is flagged **Manual input**.

There are no separate weekly-check stickers any more: any item with an AV tag can be scanned once it's on the weekly checks. Rows for weekly items with no AV tag say "No AV tag yet". Old weekly item stickers (`#item-…`) still work, and so do room codes printed before this change while the item stays in that room.

**Room QR codes** (admin dashboard) prints room codes only. Pick rooms by building, or use *Select weekly-check homes*. The list includes every room on the Rooms list, plus weekly-check homes with no room number, like laptop lockers.

## Working with no signal

- **Opening the app:** on the GitHub Pages link, the app, the scanner/QR/Excel libraries and the last inventory data this phone downloaded are kept on the phone (`sw.js`). With no signal the app still opens and the header says *Offline · last saved copy*. Photos aren't kept offline.
- **Saving:** inventory edits, **Checks complete** and audit scans made with no signal wait on the phone ("N saves waiting to upload") and send by themselves when signal comes back.
- **Forget token** also clears the data kept on that phone.

## How saves stay safe

- **Only changed fields are saved.** A save writes the fields this phone changed onto the latest copy, so two techs editing different fields of the same item both keep their changes. If both changed the *same* field, the later save wins, the item's history notes it, and the tech sees a heads-up.
- **No double logs.** Each Checks complete has an ID, so tapping it again after a failed save never logs the same checks twice.
- **Smaller files.** Data files are stored one record per line. Each item keeps its newest 8 history entries; older ones move to `data/history-archive/<year>.json` and load with *Show older changes* on the item's history.

## Rolling out Weekly checks

The Weekly checks tab is a test feature. Only people ticked under **Admin dashboard › Test features › Weekly checks** see it, admins included: Admin controls don't turn it on. Without it, the app opens on Input items, and scanning a weekly-check label opens the item instead. Access token, Suggest an idea, Report a bug and the admin lock are at the bottom of every tab.

## Reading barcodes on label photos

When you take the **Item tag / Serial #** (or **Serial #**) photo, the app looks for barcodes in it and lists what it finds under the Serial number field. Tap **Serial #** or **Model** next to the right one. Nothing is filled in by itself, and nothing leaves the phone: barcode-shaped areas are found by their stripes and decoded with the open-source ZXing reader (Chrome on Android uses its built-in barcode reader first). Printed text without a barcode isn't read.

## Loose parts (missing their other half)

Tick **Missing its other half** on a receiver, remote or other part whose partner hasn't turned up. Later, when anyone saves gear with the **same make and model**, the app asks *"Is this its other half?"*; **Yes, pair them** clears the flag on both and each item shows **Goes with** the other. The Admin dashboard counts loose parts, and searching *missing other half* lists them. Slide advancers have two kinds: **Presenter (clicker)** and **USB Receiver only**.

## Where to look (missing gear)

When an item is **Unfound** on weekly checks or **Missing** in an audit, its page shows a **Where to look** card: where it was last scanned, where it was staged or in use, its home, where its record says it is, where its kit or other half is, and rooms from its history. Places already searched in an Unfound check are listed separately so nobody looks twice, and **Who to ask** names the last people who scanned, checked or edited it. Unfound rows on Weekly checks have a **Where to look** link.

## Room sign-offs (admins)

Pick a room with the Inventory **Room** filter. Admins see a sign-off bar: **Mark room complete** saves who, when, and every item and count in the room as its baseline. **What changed** then lists what's **new since**, what's **gone since** (and where it is now), and counted lines whose **count changed**. Re-check a room with *Scan a room* to catch gear that walked off unrecorded, then mark it complete again. **Admin dashboard › Room sign-offs** lists signed-off rooms, oldest first. Saved in `data/room-checks.json`.

## Check schedules

By default every weekly check is due by **Friday**, and the list resets Saturday morning. Admins can change this under **Admin dashboard › Check schedules**:

- **Schedules:** a name plus day boxes. Each ticked day is a deadline, e.g. *Twice a week* = Wed + Fri. The first schedule is the default.
- **By group:** put a whole group (e.g. Laptops) on a schedule.
- **Single checks:** override one check, e.g. one laptop on a tighter schedule.

Rows show **Due Fri** / **Due today**, or **Overdue** in red if the last deadline was missed. Overdue carries forward until someone checks it. Check history keeps its times, so changing a schedule loses nothing.

## Scanning on the weekly checks

Tap **Scan** on the Weekly checks tab and scan an item's **AV tag** (any item on the weekly checks with a tag linked, including ones added later). Then either scan its **room code** to verify it's home, or tap what it's doing instead (**Staged for an event**, **Currently in use**, **Rented to client**; not *Unfound*, since you're holding it). That jumps to its row with *Not home* and the reason already picked, ready for the details (room, client, reservation #).

## What's left this week

The Weekly checks tab shows **"12 of 18 checked this week"** with a bar. "This week" means since Monday morning, and it counts both sent checks and ones tapped on this phone but not yet sent.
- **To do (6)** and **Done (12)** chips filter the list.
- Each row is tagged **✓ This week** (slightly faded) or **Not yet**.
- With Assignments on, *Mine* + *To do* shows only your own unfinished checks.

Searching **home** or **not home** only counts items checked this week (since Monday); last week's answer doesn't carry over. **Repair** and **broken** still show until the problem is marked fixed.

## Which items are on the weekly checks

The weekly-check items are ordinary inventory items that an admin has put on the weekly checks. Open the item (Inventory tab, or scan its tag). The **Weekly checks** box sits right under the item's details, above the photos. Tap *Put on the weekly checks (admin)* to set:
- the name shown on the check list;
- its group (Laptops, Lecterns…);
- a home description, used only when the item has no room number (like a laptop locker). Otherwise the home is the item's building and room in the inventory, so moving or correcting the item updates the check list too;
- the wording of the Home button;
- what to look for.

Turning it off takes the item off the list, and retired items drop off by themselves. The item page shows the item's last weekly check, and each check row has an *Inventory ›* link to its item.

A check that reports a problem sets the item's condition and issue. Marking a problem fixed sets the condition back to Good. Either way, the item's history gets a note.

The original 18 items keep their old check IDs, so past logs and statuses still match. Room QR codes printed before this change keep working while the item stays in that room; print a new one from *Room QR codes* after a move. Each phone keeps a copy of the last list it loaded, so the tab works before the inventory finishes loading.

## Kits, counted cables and AV tags

- **Kits and road cases.** Log the case as a *Kit / Road Case* with a name. No make, model or serial number is needed. After saving, the kit's page opens so you can add what's inside, either items already logged or new ones. Items inside it pick the kit under *Part of a kit*, and they follow the kit's location. Small things (spare cables, clips, batteries) are counted on the kit's page. Use *Pull from kit* with a reason when something is borrowed. Anything out for 7 days or more shows under *Needs attention*.
- **Counted cables.** Identical loose cables in the same spot are one entry with a count. Logging a matching cable again points you to the existing one to update the count.
- **AV inventory tags.** An admin prints numbered QR tags from the Admin dashboard (*AV inventory tags*). Numbers are reserved in `data/tags.json`, so they're never reused. Stick a tag on, cover it with clear tape, then link it from the item's page or when logging the item. One tag per item. Moving or removing a tag needs the admin password and shows in the item's history. *Scan tag* on the Inventory tab opens the item a tag belongs to. If a tag gets damaged, any tech can tap *Tag damaged* on the item. Admins see the flagged tags under *AV inventory tags* and can print them all on one sheet. The flag clears itself the first time the new tag is scanned.

## Yearly audit

- **Start:** an admin opens the Admin dashboard, then *Yearly audit*, then *Start new audit*. An **Audit** tab appears for everyone until the audit is finished.
- **Walk a room:** pick the room you're in, then tap *Scan*. It reads AV QR tags and CU asset tag barcodes. You can type a tag number if a barcode is damaged.
  - An item listed in that room is marked **Found in place**.
  - An item listed somewhere else asks: move it to this room, or *just visiting*. Either way it's marked **Found elsewhere**.
  - Tag numbers that aren't in the inventory can be logged on the spot.
- **By hand:** each item in the room list has *Here* and *Missing* buttons. *Find an item* covers gear without tags.
- **Kits:** *Check contents* lists the tracked items (Here, Pulled out or Missing) and the counted items. Saving can update the kit's counts.
- **Exports:** *Finance view* lists items and their audit result. A *CU-tagged items only* box (ticked by default) limits it to CU-tagged gear. Unticked, it lists everything, with CU-tagged items first. *Full export* lists everything, plus how each kit's counts compared.
- **Finish:** finishing saves a snapshot and a summary. Past audits stay listed with their exports.

## Retiring gear

Gear that leaves (surplused, e-waste, lost, stolen, transferred) is **retired**, not deleted. It takes a reason and the admin password. Retired items drop out of the inventory and the audit, but their record and history stay. They're under the *Retired* chip, where an admin can bring them back. Delete is only for records logged by mistake.

## Suggestions

Techs tap *Suggest an idea* at the bottom of the page. They can pick which part of the app it's about and can leave their initials off. Ideas are saved in the private data repo (`data/suggestions.json`). Admins read them under *Suggestions* in the Admin dashboard, newest first, with new ones marked.

## Bug reports

**Report a bug** sits next to Suggest an idea, at the bottom of the page. Techs describe what went wrong and what they were doing, and can add up to 3 screenshots or photos. Their initials, phone and browser, screen size, the open tab and the app version are sent with it. No patient or confidential information in screenshots.

Admins see open reports under **Admin dashboard › Bug reports**, and the Admin dashboard button shows the count (e.g. "Admin dashboard · 2 bugs"). Each report has admin notes and Mark fixed / Reopen. Reports are saved to `data/bugs.json` and screenshots to `photos/bugs/` in the private data repo.

## Importing from the old system

Admin dashboard → *Import from Excel*. Pick the spreadsheet exported from the old system (ClickUp's export works as-is). The app:

- **Matches the columns:** Make/Model, SN, Building/Room, In-Room Location, Quantity, notes, comments, Created By and Task ID. You can change any match under *Columns*.
- **Guesses item types:** each type comes from the item's name, with its follow-up (e.g. *Video Accessory / Projector Lamp*). Fix any that are wrong before importing.
- **Reads status groups:** OUT OF SERVICE becomes *Out of service*, with the latest comment as *What's wrong*. IN USE is noted in the description.
- **Skips some rows:** TEST rows, rows already imported (by Task ID), and serials already in the inventory.
- **Flags others:** rows with a quantity over 1, a serial repeated on another row, or no location.

Imported items are marked **Needs details** (there's a chip in the Inventory tab). A tech opens one, taps *Edit*, adds photos and fills in what's missing, and saving clears the flag. Each import is listed under *Past imports*, where an admin can remove the items no one has edited yet.

## Storage

Photos are saved at up to 1280 px (usually 100–200 KB each). Admin dashboard → *Storage* shows how full the data repo is against GitHub's recommended 1 GB, what's taking the space, and about how many more photos fit.

## Identical items

- **No serial number and can't be tagged** (lavs, clips, small parts): logged **once with a count** ("How many"), like cables. Logging another identical one points you to update the count on the existing entry.
- **Counted by default:** mic stands and stand parts ("Interchangeable parts that get taken apart"), mic clips, lav mics and audio adapters ("Too small"). Picking one of these ticks Serial N/A and Can't be tagged automatically, so they go straight to *How many*. Untick either box for an item that should be tracked one by one.
- **No serial number but tagged:** each one gets its own entry. **Log another like this** on an item's page copies everything except the photos, serial and AV tag. In the Inventory list, items with the same type, make, model and spot collapse into one row ("Shure SB900A ×8"), serial numbers or not. Tap it to see each one. The row shows counts like "2 need attention" when some of them do.

## Item types and follow-ups

The item types and their follow-up lists are fixed. Techs pick from them (the type search on the Input form finds the right one), and can't add their own. Anything that truly doesn't fit goes under **Other**, with a short description of what it is. Admins sort those in Admin dashboard → *Review “Other” Items*. The tile shows how many are waiting. New follow-ups are added to the app itself.


**Touch screens** are sorted by what they do. Room control panels are **Touch Panel** (Wall-mounted, Tabletop, or Room Scheduling / Door Panel), and touch monitors are **Computer Monitor → Touchscreen**. Searching "touch screen", "touch pad", "TSW" or "Tap" finds the right one.

**Charging docks** have their own type (Infrastructure → *Charging Dock*), with the question "What does it charge?": Microphones, Batteries, Cameras, Listening Assist Devices, Tools, Laptops and Tablets, or Radios and Intercoms. Searching "charger", "camera charger" or "dock" finds it. **Rechargeable batteries** are their own type too (Infrastructure → *Rechargeable Battery*), with "What is it for?": Microphones, Cameras, Listening Assist Devices, Tools, Laptops and Tablets, or Radios and Intercoms. Searching "battery", "camera battery" or "SB900" finds it.

## Activity

Admin dashboard → *Activity* shows everything, day by day, built from what the app already records:
- items logged, edits (with what changed), retirements, kit pulls and returns, AV tag changes, imports and audit checks
- a separate *Weekly checks* tab

Each day shows counts by person. Tap a person to see everything they did that day, and tap a line to open the item. Filters narrow it by person, date (Today, This week, This month or a range), building and room, gear type and what happened. *Export this view* downloads the filtered list. A summary at the top shows this week's totals plus open problems, items needing details and overdue kit pulls. A dot marks what's new since you last looked on that device. Large one-time updates (like a cleanup across 150 items) show as a single line.

## Inventory filters

Under the search box is a folding **Filters** panel with **Building**, **Area** (room type, or *Not on the room list*), **Item type**, and **Kind** drop-downs, plus **Needs details**, **Needs attention**, and **Show retired** checkboxes. Kind only appears once an item type is picked and only lists that type's kinds. Every option shows how many items it would give with the other filters applied, and empty options are hidden. The panel title shows how many filters are on ("Filters · 2 on"), and a "Showing 12 of 157 items · Clear filters" line sits above the list. Filters are remembered on each device until cleared.

## Team names

In Admin → **Team**, each set of initials has a **First name** box, and adding someone asks for initials plus first name. Removing someone takes two taps. Names are stored in `data/roles.json` under `names`. They show in small grey text under the initials in the Assignments and Test features grids and in the coordinator list. The reservation *Reserve for* list reads "CD — Casey", and reservations show "For JM (Joe) · by AB (Alex)".

## Repairs

**Repairs** (admin dashboard → Reports and audits) lists gear marked **Out of service** or **Usable, needs repair**, worst first and oldest first within each.
- **Each item shows:** the issue, where it is, who reported it and when, and how many days it's been waiting. Over 30 days is red. The report date comes from the item's history, so weekly-check reports count too.
- **Actions:** **Mark fixed** (two taps) sets it back to Good and clears the issue, with a history note. **Retire…** opens the item.
- **Filter and download:** filter by building, and use **Download repair list** for an Excel file to send to a manager or vendor.
- **Alert:** "N items out of service" shows under *Needs attention*.
- **Inventory filter:** *Filters* has a **Condition** drop-down with counts, for techs too. Besides single conditions it has groups: **Ready to use** (New, Good, Fair), **Usable** (anything but Out of service) and **Needs work** (needs repair + out of service).

## Test features

**Test features** is in the admin dashboard under Team and access. It's for features still being tried out. It shows a folding grid with the team's initials across the top and the test features down the left, each with *All* / *None*. Tick a box to turn that feature on for that person. Anyone who isn't ticked doesn't see the feature at all. The ticks are stored in `data/roles.json` under `features`.

Current test features:
- **Scan a room:** the *Scan a room* button on Inventory, including the count and add features for untagged gear.
- **Scan tag:** the *Scan tag* button on Inventory. (Weekly checks' own *Scan items* isn't affected.)
- **Move some:** the *Move some* button on untagged gear.
- **Reservations:** the Reservations tab. Off by default until gear is tagged.
- **Assignments:**
  - **The tile:** an *Assignments* tile in Team and access with two folding grids, techs across the top. *Weekly checks* lists check groups, and ▸ opens a group to assign single checks. *Areas* lists buildings, and ▸ opens a building to assign single rooms. Ticking a group or building covers everything in it, so the rows inside show as ticked and locked. Assignments stay until changed, and are stored in `data/roles.json` under `assign`.
  - **Mine views:** an **All / Mine** switch on Weekly checks shows "Mine: 5 of 8 checked this week", plus how many checks aren't assigned to anyone. **My areas** in Inventory filters shows items in your assigned buildings or rooms.
  - **Progress bars:** weekly groups show the share checked this week. Inventory buildings and rooms (By location) show the share of items scanned with *Scan a room* in the last 30 days, plus who's assigned. In Audit, your rooms are listed first with ★, and the room list shows a bar for each room.

## Reservations

The **Reservations** tab (a *test feature*, so only people ticked in Test features see it) sets gear aside for an event or a loan, so nobody else takes it.

Everyone can see and work on every reservation, so someone can cover a pickup or return. An **All / Mine** switch at the top filters the list. *Mine* shows reservations you made or picked up, plus any overdue ones. Each device remembers its choice.

**Event coordinators.** In Admin → Team, tick **Event coordinators**; it's stored in `data/roles.json`. When a coordinator is signed in, or the admin tools are unlocked on that phone, the reservation form adds **Reserve for** with the team's initials, so they can build a reservation for a tech. The tech sees it under *Mine* with a **For you** flag, a "AB reserved this gear for you" note on the reservation, and a count on the Reservations tab. Everyone else sees "For CD · by AB". Weekly checks and item flags name the assigned tech. Sign-in is initials only, so this keeps the field out of everyone else's way rather than locking it.

- **New reservation** asks for:
  - the **6-digit reservation #** (required, and unique among open reservations);
  - the event name;
  - the type: an event we're running, or a loan to a department or person (with the borrower);
  - **Needed from** and **Due back** (due back is required);
  - the event building and room;
  - **where it's staged**: building, room and spot (e.g. "blue bin").

  Saving opens the scanner to add gear.
- **Adding gear:** scan AV tags, or **Pick from list**. Gear already on another open reservation with overlapping dates gets a warning, with *Add it anyway*. Out-of-service gear can be added, with a warning.
- **Flow:** *Reserved* → **Mark picked up** (*Out*) → **Scan items back in** or tap *Back* on each item, or **Mark all returned** (*Returned*). It closes automatically when every item is back. A reservation that's still reserved can be edited, have items removed, or be cancelled (tap twice). Each reservation keeps its own history.
- **Overdue:** past due back and not closed. Overdue reservations show at the top of the tab, as a red flag on the gear, and as "N reservations overdue" under *Needs attention*.
- **Everywhere else:**
  - Items show *Reserved #123456*, *Out #123456* or *Overdue #123456*, plus a *Reservation* row on their page.
  - *Nearest to me* treats reserved gear as unavailable.
  - *Scan a room* adds a "don't use it for anything else" note when reserved gear is scanned.
- **Weekly checks:** a weekly item on an open reservation shows "Reserved for #123456 · Grand Rounds · CD · due …" on its row, in red when overdue. **Mark out on this reservation** fills in Not home in one tap:
  - *Staged for an event*, with the staging spot, while reserved;
  - *Currently in use*, with the event location, once picked up;
  - *Rented to client* for loans.

  The reservation # is filled in each time.
- Stored in `data/reservations.json`.

## Scan a room (Move mode)

**Scan a room** on the Inventory tab opens the camera. Scan the room code inside the door, then scan the AV tag on each item.

- **Home and last seen.** Each item has a home (where it belongs) and a last-seen location. The item's building and room are where it was last seen. `home` is stored only while the item is somewhere else, and that's what *Out of place* means. Weekly checks use the home. Nearest to me uses last seen. Changing an item's location with **Edit** moves both.
- **Making sure the tech is in the right room:**
  - A banner always shows "Scanning in AHSB · AV Storage Room P12-2008", with a countdown and a scan count.
  - The room expires after **3 minutes** without a scan.
  - **3 out-of-place items in a row** clears the room, and the tech has to scan the room code again.
  - **Done with this room** ends the session.
- **Items that belong here:** "Home ✓", and the item's *Last scanned* is updated with no history entry. An item that was out of place and is scanned at home is moved back automatically.
- **Items that belong somewhere else:** the app stops and offers three choices:
  - **Log it here:** last seen changes, and the item is flagged *Out of place*.
  - **I'm taking it home:** nothing changes.
  - **Make this its new home:** admin only. A tech instead gets **Ask to make this its home**, with a reason, which logs the item here and sends the request to an admin.
- **Admins** see "N items out of place" under *Needs attention*. That screen lists each item's home, last seen, who scanned it, and any home request, with **Make that its home** or **Mark as back home**. Every move is in the item's history and the Activity log.
- **Saving:** scans are saved in batches every couple of seconds, and when the room is finished or the screen is closed.
- **No camera?** *Enter by hand* lets you pick the room and type tag numbers.

## Search words

- **DSM / Down Stage Monitor** finds confidence monitors (also *downstage monitor*, *DS monitor*).

Search understands common shorthand both ways: **mic / microphone**, **lav / lavalier**, **proj / projector**, **spkr / speaker**, **cam / camera**, **batt / battery**, **rx / receiver**, **tx / transmitter / bodypack**, **vc / video conferencing / zoom**, **usb-c / usbc / type-c**, **adapter / adaptor / dongle**, **remote / clicker / presenter** and more. Plurals match too ("antennas" finds antennas). This works in Inventory, the weekly checks search, kit and move pickers, and audits.

## Rooms

On the Input form (logging and editing) and in **Move some**, **Room** is a drop-down of the rooms on the list for the chosen building, with their names and types. **Other… (type it)** opens a box for a room that isn't listed; it still saves, and the room shows on Admin → Rooms and buildings as in use but not on the list, so an admin can add it.

## Make and model suggestions

Typing in **Make** or **Model** shows chips with what's already logged for that same item type and kind (once a kind is picked, only that kind), most-used first, with how many. Tap one to use the exact same spelling. Picking a model also fills in its make. On **Save**, a make or model that's only different by spaces, dashes or capitals ("ua8 470542" vs "UA8-470-542") asks *Did you mean…?* with **Use that** or **Keep mine**, so counts and duplicate checks don't split.

## Who can edit items

Admin → Team and access → **Test features** has two editing permissions:

- **Admin controls:** edit any field on any item, retire / bring back, change / remove / move AV tags, undo changes, put items on the weekly checks, and see the **Admin dashboard** link. (Opening the dashboard still asks for the admin password.)
- **Edit blank / incomplete:** the item's button reads **Fill in details**. Anything already filled in is locked (🔒), including saved photos; blank fields, missing photos and condition stay editable. *Unlock all (admin)* on the form opens everything with the admin password.

These only switch on once at least one person is ticked for either. After that, anyone with neither sees no Edit button. Logging new items, Move, Count and Tag them aren't affected. Delete (on retired items) shows for Admin controls people too, with no password. Regular techs don't see Retire, Bring back, Delete, Change tag, Remove tag, Move tag or the Admin dashboard link at all. **Admins on someone else's phone:** open the app link with **#admin** at the end (…/AV-Inventory-App/#admin) to get the password screen. **Put on the weekly checks / Change weekly check** on an item page (and the *Also rename its weekly check?* prompt) only show for people ticked for **Admin controls**, or an admin while unlocked.

**Undo:** for people ticked for **Admin controls** (and admins while unlocked), each edit in an item's history has **Undo this change**. It shows what will be put back, warns if a later edit touched the same fields, and records the undo in the history. Works for any change to a single item (edits, count changes, condition, sorting) made from the evening of Dec 8, 2026 on. Changes that touch several items at once (Move some, merges, Tag them) can't be undone this way.

## Gear without AV tags

- **Every item needs an AV tag or a reason:** Save asks for an AV tag, or *Can't be tagged* with a reason (cables are the exception). Older items with neither show in the filter as **Not tagged yet**, and cables show under their own **Cable** reason; editing one asks for a tag or reason before it saves.
- **Find it:** Inventory → Filters → **No AV tag**. A row of reasons appears above the list (e.g. *Tag later · 1 line · 5 units*, *Too small*); tap one to show only those.
- **Reasons are a dropdown:** *Too small*, *Interchangeable*, *Mounted / hard to reach*, *Tag later*, or *Other…* to type one (typed reasons show in Review "Other" items so an admin can sort them into the list).
- **Tag later:** for gear that should get tags eventually (like cord reels), pick **Tag later**. The admin dashboard shows *N items waiting for AV tags* until they're done.
- **Tag them one by one:** open a counted line and tap **Tag them**. Stick a tag on one, scan or type it (and its serial if it has one), Save. That unit becomes its own tagged item with the same details, location and photos, and the count drops by one. The screen stays open for the next. When the last one is tagged, the counted line closes out (retired as *All tagged*).

## Logging something that's already logged

When a tech logs gear with no serial number in a room that already has the same item (same type, kind, make, model and room), the app asks before making a second record. It asks as soon as the type and room are filled in, before photos.
- **Single items, e.g. a remote:** "Already logged here?" shows the existing one: who logged it, when, and when it was last seen. The choices:
  - **Yes, it's the same one.** No new record. The existing one is marked seen, and gets the AV tag if the tech scanned one.
  - **No, there's another one: count them.** It becomes "Remote × 2". Offered only when neither has an AV tag.
  - **No, log it as a separate item.** For gear that will get its own tags.
- **Counted gear, e.g. lavs:** "Already counted here" offers **There are N here now** (set the count) or **I'm adding N more** (add to the count), with a history note either way.

**Items already on the list without details** (e.g. created from the weekly checks): the flag says so and shows **Fill that one in**, which opens that item for editing instead of making a second one. Items with no make or model are named by their description (e.g. *Wooden Lectern 1*).

Gear with serial numbers is still matched by serial, and duplicate AV tags are still blocked.

## Untagged gear (lavs, cables, clips)

Untagged gear is tracked by **how many are where**, not which one. It's logged as a counted item with a quantity, like "Shure WL185 lav ×6 · the storage room".

- **Move some** on a counted item's page: enter how many, then the building and room they're going to.
  - **Just borrowing** is ticked by default. The moved ones stay linked to where they came from and show as *Out of place* until they're moved back. Moving them back merges them into the original record.
  - Untick it if they live in the new place now.
  - A matching record already in that room (same type, kind, make, model, length and home) gets the quantity added to it. Otherwise the record splits in two. Both sides get a history note. A record that's fully merged away is retired as *Merged*.
- **Count untagged gear** in *Scan a room*: once the room code is scanned, it lists the untagged gear expected in that room. For each item, use −/+, type a number, or tap ✓ for "matches". Matching counts update *Last scanned*. A different count updates the quantity, adds a history note, and flags the item *Count 12→10*.
- **Add untagged gear here** in *Scan a room*: once the room code is scanned, search (e.g. "lav"), tap the item and enter how many are here. It does the same as *Move some*, but from the room's side. Gear whose home is this room is listed first ("belongs here") and merges back in. Gear from anywhere else gets the *Just borrowing* box, ticked by default. New untagged gear is still logged on the Input tab, with Serial # N/A and Can't be tagged ticked, plus a quantity.
- **Admins** see "N counts changed" under *Needs attention*. **OK** keeps the new count, and **Undo** restores the old one.
- **Cables:** pick **End A** and **End B** (each M/F) and the length. End B defaults to *Same as End A* with M on both ends, so a normal cable is one pick: "6 ft HDMI cable". Different ends read "3 ft USB-A M to USB-C M cable". The same connector M to F is an extension ("6 ft USB-A extension"); there's no separate tick box. Counts and duplicate checks match on both ends, genders, length, make, model and condition.
- **Stray antennas:** Wireless → *Antennas & RF* → **Antenna - Whip**, counted like lavs (Serial # N/A + Can't be tagged + how many). Put the frequency band in Model (e.g. "UA8 G50") so different bands are counted separately. Paddles, distribution/combiners and boosters get AV tags and are logged one each.
- **Adapters and dongles:** type **Adapter** (search "adapter", "dongle" or "hub"). Pick **From** (laptop/source side) and **To** (display/device side), each with **M/F** (plug or socket, default M → F); it's named "USB-C M to HDMI F adapter" or "XLR F to XLR F adapter". For USB-C hubs pick **To → Multiport hub** and enter how many of each output; it's named "USB-C hub: HDMI, 2× USB-A, Ethernet". Make and Model can be N/A for generic ones. Small ones are counted (Serial # N/A + Can't be tagged + how many); counts match on the exact ends, make, model and condition. Audio adapters (XLR couplers, 1/4", mini XLR TA3/TA4 pigtails, Speakon) are logged here too; the old Audio Accessory → Adapters list is retired.
- **T and Y splitters:** on an Adapter, tick **Splitter: T / Y** to add a second output (**To 2**, with its own M/F) and pick the shape. A BNC tee reads "BNC T-adapter: M to 2× F"; a headphone splitter "3.5 mm audio Y-splitter: M to 2× F". Search "tee", "t-adapter" or "y-splitter".
- **Power strips and other non-rack power:** type **Power Distribution** (Power Strip / Surge Protector, Cord Reel, Outlet Tap / Cube Tap, Floor Power Box / Stage Box) with an optional **How many outlets**. Plain strips and cube taps start as counted ("Power Strip, 6-outlet × 10"); untick to tag a nicer surge protector individually. Different outlet counts are counted separately. Extension cords are Cables (Edison M to Edison F); rack PDUs stay under Rack Gear.
- **Mounting hardware:** type **Mounting Hardware** (Infrastructure) for TV wall mounts (fixed / tilt, articulating), ceiling display mounts, rolling display stands (tall for portable screens, low for confidence monitors), fixed / tabletop stands, VESA plates, stand parts (column / pole, extension column, base, ceiling plate, clamp / coupler, shelf / tray), speaker brackets, small device mounts and hardware kits. Make and Model can be N/A; loose stand parts and hardware kits start as counted. Search "tv mount", "chief", "rolling stand", "confidence monitor stand", "vesa", "pole". Projector and camera mounts stay under their accessories.
- **Furniture:** type **Furniture** (General) for event pieces: Tables (Cocktail / Highboy, Folding, Small Side, Table Skirt / Linen), Seating (Chair, Stool) and Stands and staging (Easel, Stanchion / Rope, Pipe and Drape, Riser / Stage Deck, Music Stand). Identical tables, chairs, stanchions and easels start as counted; put size in the description (e.g. "30 in round"). Search "highboy", "table", "easel", "stanchion" and so on.
- **Extra photos:** on any item, **+ Add a photo** (after the required photos) adds up to 6 optional photos, each with a short label (e.g. "Cable bundle", "Scratch on left side"). They show on the item page and in the weekly checks photo viewer under their labels. People with *Edit blank* can add new ones but not replace saved ones.
- **Kit / road case photos:** Front and Back, plus an optional **Inside (open)** photo of the case as it's packed. **+ Add inside photo** adds up to 4 more (lid, drawers, second layer). The inside photo shows at the top of a kit check as "How it should look packed". If the kit's tracked contents change after the photo, the kit page suggests retaking it.
- **Tip:** for gear that travels together, put an AV tag on the pouch or bin and log it as a kit with counted contents. Scanning the bin then moves everything in it.
- **In reservations:** **Add untagged gear** on a reservation. Pick the counted item, then say how many (e.g. 3 × lav from storage). The count isn't split off. The item shows "3 reserved", and other reservations at the same time see how many are still free (with *Add anyway*). When the gear comes back, enter how many returned or tap *All 3*. Any missing ones are taken off the item's count and listed under the admin's *Count changes* as "reservation #777777: 1 not returned". If all of a counted item is reserved, *Nearest to me* treats it as unavailable.

## Nearest to me

The top of the Inventory *Filters* panel has a folding **Nearest to me** section (closed until you need it) with **I'm in** (building) and **Room**. While it's on, its title shows where you are, e.g. "Nearest to me · AHSB P12-2201". Room can be left as "Somewhere in AHSB". With a building set, the list stops folding and becomes one list, closest first. The results are grouped by location, and each group is labelled *Same room*, *Same floor*, *2 floors up/down*, *Same building*, or *Other building*. Combine it with Item type and Kind (e.g. T.V.) to find the nearest one.

- **Floors** come from the room number: the first digit of a 3- or 4-digit number, so 2008 is floor 2 and 203 is floor 2. Rooms like "Laptop Locker 1" count as *Same building*.
- **Other buildings** are ordered by their *Building map pins*. Unpinned buildings go last and say "not on the map". No distance is shown.
- **Gear you can't use** goes at the bottom with a red label: *Out of service*, *Pulled from its kit*, or *Out on a weekly check*.
- **I'm in** is remembered on the device for an hour, then clears. *Clear filters* clears it too.

## Inventory list folding

*By location* folds by building, then room type (plus *Not on the room list*), then room, with item counts on every level. *By type* folds by type, then kind (types that don't use kinds skip that level). Everything starts closed, and each device remembers what was left open. *Expand all* / *Collapse all* sit above the list. Searching and filtering do not open groups: the list stays folded and the counts on each level show where the matches are.

## Building map pins

On the admin dashboard, **Building map pins** shows a campus map, with a satellite view or a street map. Pick a building from the drop-down and tap where it is. The pin saves right away, and tapping again moves it. *Clear this pin* removes it, and tapping a pin's label selects that building. The drop-down shows which buildings are pinned (✓).

Pins are stored as `lat`/`lng` on the building in `data/buildings.json`. They're only used by the *Nearest to me* filter, to put buildings in order. No distance is ever shown. The map and imagery load from cdnjs, OpenStreetMap and Esri, so the screen needs internet. It works on GitHub Pages; the Claude version may block the map tiles.

## Rooms and buildings

A room "number" that starts with a letter (like *Laptop Locker 1*) is shown as typed, without the building number or the room-type prefix.


Admin dashboard → *Rooms* keeps the official list of rooms: building, room number, type (AV Storage, Classroom, Conference Room, Event Space, Office, Other) and an optional name. Techs enter only the building and room number. The form confirms the room ("✓ AV Storage Room 2008"), and the app shows the official name everywhere. A room number that isn't on the list still saves, and shows under *Needs attention* so an admin can add it, or point it at an existing room, which moves those items. The Inventory tab, Activity and Export can all filter by room type. Changing a room's number moves its items with it. Rooms are stored in `data/rooms.json`.

**Buildings** are a drop-down everywhere a building is entered: the item form, the Rooms form, and the weekly-check building fields. The list is the main campus buildings, any building with a room on the Rooms list, and any building an admin has approved. If a building is missing, techs pick *+ Add building…* and type it. The item saves right away, the building shows in the drop-down as "(new, waiting for admin)" so nobody types it a second way, and it shows under *Needs attention*. In *Rooms and buildings*, an admin either **Approves** it (it joins the list and items stay put) or uses **Move items…** to put those items in a building already on the list, keeping their room numbers. Typing a name that's already on the list ("ahsb") saves it as the listed one ("AHSB"). An admin can **Edit** a building (acronym, campus #, full name). Changing the acronym also updates every item and room in that building, with a history note on each item. An admin can remove a building with its *Remove* button (tap twice); it is blocked while any active items or rooms still use it. An admin can also add a building before it has any rooms, using *Add a building* at the bottom of the Buildings section (acronym, plus optional campus # and full name). Approved buildings are stored in `data/buildings.json`. *Rooms on the list* is grouped by building, then by room type, and every level folds up. A *Find a room* box at the top filters by building, number (2201 or P12-2201), name or type, and opens the matching groups.

Each building can have a **campus building number** (e.g. AHSB = P12). Set it when adding or editing a building in the *Buildings* section (the Add a building form sits at the top; the building list below it folds up). It shows in front of every room number in that building, so AHSB room 2008 reads "AHSB · AV Storage Room P12-2008". Custom room names show the number too, like "Shore Family Forum (P12-2201)". Techs can enter either 2008 or P12-2008, and items store the plain room number, so changing a building number never touches the items. Search finds P12-2008 too. Each building can also have a **full name** (e.g. Anschutz Health Sciences Building), set in the same row. The acronym stays the main label. The full name shows in the building drop-down ("AHSB — Anschutz Health Sciences Building") and on item pages, is searchable, and is a *Building name* column in the Excel export.

## Possible additions

Ideas parked for later, not built yet:

- **Purchase price** (optional) per item. Finance could use it, and it could set the high-value cutoff for CU asset tags.
- **Purchase date** (optional) per item, for age and replacement planning.
- **Suggestion status and replies.** Admins mark each idea New, Planned, Done or Not doing, with an optional short reply, and techs see a "Your suggestions" list showing them.
- **Link inventory items to weekly checks.** An optional "On the weekly checks?" field on the item form, with an *Inventory record* link on the matching weekly check. Built once, then removed.
- **Separate photo repo.** New photos go to their own private repo (e.g. *AV-Inventory-Photos*). When it nears 1 GB, an admin starts the next one from the Admin dashboard, and each photo remembers which repo it's in. The access token needs those repos added on GitHub.
- **Yearly archive.** Once a year, an admin moves the weekly checks log and finished audits into a yearly archive repo (e.g. *AV-Inventory-Archive-2026*), so the live repo stays small and old records are kept.
- **Compare table.** A *Compare* view with item types (and kinds) down the side, buildings across the top, and item counts in each cell. Optionally switch the columns to areas (room types) instead of buildings. It answers "what does ED2N have that NAC doesn't?" at a glance, helps with yearly reviews and planning moves, respects the current filters (e.g. only Needs attention), and exports to Excel. Chosen over multi-select building/area filters, which are clumsy on phones. If grouping buildings comes up (e.g. north vs south campus), tag each building with a zone once rather than ticking several buildings every time.
- **Stale and wandering gear (maybe later).** Two flags to catch gear that slowly disappears:
  - **Days out of place:** the *Out of place* flag shows how long, e.g. "Out of place · 34 days". It turns red after 30 days, the dashboard card splits out "2 for 30+ days", and the Out of place screen lists the longest-out first. The admin then makes it the new home or sends someone to bring it back. Uses data that already exists, so it could be on for admins right away.
  - **Not seen in 90 days:** a flag, dashboard card and Inventory filter for items with no scan, weekly check, audit or edit in 90 days. The list is sorted oldest first, with where each item should be, so someone can walk the room and scan it or report it missing. This needs *Scan a room* in everyday use first, otherwise almost everything is flagged. Make it a test feature and start the clock at the rollout date, not at when items were logged.
  - Both thresholds (30 and 90 days) would be admin settings.

## Saving without signal

In the GitHub version, saves made without signal go into an **outbox** on the phone. It's kept in the browser's IndexedDB, so it survives closing the app or restarting the phone. Photos are included.
- **What the tech sees:** "Saved on this phone · will upload when you have signal". The item gets a *Waiting to upload* tag, and a bar shows "N saves waiting to upload · Send now".
- **Sending:** the outbox sends by itself, oldest first, as soon as signal returns, every 30 seconds while saves are waiting, and the next time the app is opened on that phone. Photos go first, then the item.
- **History:** each uploaded item gets a note, "saved offline at 2:14 PM, uploaded at 3:02 PM". If someone else changed the same item in the meantime, a second note says whose change it replaced. Both versions stay in history.
- **What it covers:** logging and editing items, Scan a room, Move some and counts. Weekly checks already stay on the phone until *Checks complete* goes through. Admin screens need signal.
- **Limits:** the outbox only exists on that phone. A lost or wiped phone, or cleared website data, loses unsent saves. iPhones can clear storage for websites not opened in about a week, but apps added to the home screen are kept.

## Development

- **Version:** `APP_VERSION` near the top of the script in `index.html`. Change it on every release (we use `YYYYMMDD.HHMM`). Phones on an older version show **"A newer version of the app is ready · Update now"**. They check when the app opens, when it comes back to the front, and every 30 minutes. Unsent weekly checks are kept on the phone through an update.
- **Tests:** `tests/` holds automated checks that load `index.html` in jsdom and click through the app. Run them with `cd tests && npm install && npm test`, or `node run.js wk res` to run only some. All data in the tests is made up, and nothing in them talks to GitHub.
- **What's public:** this repo holds only the app code, icons, this README and the tests. All inventory data, photos, the team list, the admin password hash and the access token live in the private data repo, or only on each phone.



## Cable ramps and covers
Event Supplies › Safety has two kinds: **Cable Ramp** (hard, drive-over) and **Cable Cover (Velcro floor)** (fabric strip). Search "cord cover", "velcro cover", "floor cover" or "cable mat" to jump to the cover.

## Consumables
Tape, disposable batteries, markers and erasers, cable ties and Velcro, cleaning supplies and labels get their own **Consumables** type. Log each as a one-time count with a unit (each, rolls, packs, boxes, bags, bottles). No serial, no AV tag, one photo, condition optional. Consumables don't count toward tagging progress. Rechargeable batteries stay under Rechargeable Battery.

## Storage Media
USB flash drives, external SSDs/hard drives and SD/microSD cards go under Computers & Control › **Storage Media**. Flash drives and SD cards default to "Too small" so identical ones can be logged once with a count. Search "thumb drive", "flash drive", "SSD", "SD card" or "memory".

## What's missing (other half)
Ticking **Missing its other half** shows a **What's missing?** dropdown, pre-filled from the item's type (a clicker suggests USB receiver, a Solstice pod suggests Button / dongle, a mic receiver suggests Transmitter), or Other… with a text box. Pairing now also matches loose halves by what each one is missing, with the same make ranked first. Pairing clears the field.

## Whiteboard Camera
Camera has a **Whiteboard Camera** kind for wall-mounted board cameras such as the Logitech Scribe. Search "whiteboard", "Scribe" or "Kapture".

## Battery size
Consumables › Batteries (disposable) requires a **Battery size** (AA, AAA, C, D, 9V, CR2032, CR2025, CR2016, CR123A, LR44, A23, or Other…). The size replaces the model field, shows in the name ("Duracell AA batteries") and is searchable. Different sizes in the same spot are separate records.

## Photo checkboxes and tips
Below the photo boxes, one grouped panel holds the checkboxes that change which photos are asked for: **No manufacturer tag**, **Can't get to the back** (with a required reason: Wall / ceiling mounted, Rack mounted, Too heavy to move, Other…) and **Serial # is somewhere else**. Ticking No manufacturer tag or Can't get to the back removes that photo box. Choosing "Mounted / hard to reach" as the no-AV-tag reason ticks Can't get to the back automatically. The item page shows the reason, search "no back photo" finds them, and the Admin dashboard shows a count. Photo help is a collapsed **Photo tips** list under the boxes.

## What's new
The footer has a **What's new** link with plain-language, dated notes for each shipped update, newest first. A red dot shows until you open it, and a small "App updated" banner appears once after each update. Entries live in the `UPDATES` list in index.html and are added at every ship.
