CURSE OF STRAHD DASHBOARD - install on an Android tablet
=========================================================

The app is a "progressive web app": you put these files on a free web host ONCE,
open the link in Chrome on the tablet, tap Install, and from then on it runs
fully offline from the home screen. Your campaign data is saved on the tablet.

1. Host the files (pick one, all free)
   - Netlify Drop: go to app.netlify.com/drop and drag this whole folder onto the page.
   - GitHub Pages: upload these files to a new public repository, then
     Settings > Pages > deploy from the main branch.
   - Any web host that serves files over https works.
2. On the tablet, open the link in Chrome. Wait for the page to load fully once.
3. Chrome menu (three dots) > "Install app" (or "Add to Home screen").
4. Open the app from the home screen. Turn on airplane mode to confirm it works offline.

Updating the app: upload the new files over the old ones, then open the app once
while online. Close and reopen it to get the new version.

YOUR DATA
- Everything is stored inside the app on the tablet, nowhere else.
- Clearing Chrome's site data or uninstalling the app erases it.
- Use "Create backup" regularly: it saves a .json file to the tablet's Downloads.
  "Restore file" loads one back (also how you move data to a new tablet).

NEW: Scan statblock (Enemies page)
Photograph a printed statblock and it is read on the tablet, fully offline. The scanner files live in the ocr folder and are about 14 MB, so upload that whole folder to GitHub too. Always check the numbers on the review screen before adding the enemy.

NEW: Scan character sheet (Party page)
Photograph a character sheet to add a new adventurer or update an existing one (it offers the matching name). Ability scores printed in small boxes are the hardest part for the reader, so check them on the review screen. Anything it could not read is listed and left blank.

NEW: Google sync (Sync button, top right)
Keeps your data in step between devices (stored in a hidden app folder in your Google Drive) and keeps the location notes in step with your Google Doc, using one Heading 1 per location. Sign in with the Google account you added as a test user. Sync from the device holding your real campaign data first. Also new: Add location on the Locations page.

PDF scanning (v9): "From photo or PDF" on the Party and Enemies pages also accepts PDF files.
Multi-page PDFs show a page picker (< 1 of 3 >) in the review screen. The PDF reader lives in the pdf/ folder - keep it with the app.

Cloud scanning (optional): in Sync -> Settings, paste a Google Cloud Vision API key. When a key is set and the tablet is online,
Enemies and Party scans use Google's text reader (more accurate than the offline one). Offline or on any error it falls back to the built-in reader.
The key is stored only on that device. The page image is sent to Google for each scan.

Bullets (v11): bulleted and numbered lists in the Google Doc now come into the app as "• item" / "1. item" lines (indent = sub-level),
and lines you start with "- ", "• " or "1. " in the app become real bullets/numbers in the doc.

Maps (v12): pictures placed under a location heading in the Google Doc are pulled out at Sync (the line directly above a picture is its name),
kept on the device for offline use, and shown from the Maps button in a location's full-screen notes. They are not shown in the notes text.

Updating (v15): Sync -> Settings -> "Get the latest app version" clears the app's cached copy and reloads it from the internet. Data is kept.

Maps fix (v18): if the browser blocks saving a map picture normally, it is kept in a separate offline cache instead; if that also fails the map loads
from Google when you open it while online. The Sync log says how many maps could not be saved for offline use and why.

Maps v20: Google blocks pictures from being downloaded directly, so maps are now read through Google Drive. In Sync > Settings tick
"Allow map pictures" (one extra Google permission: read-only access to Drive files), then press Sync now. "Test map download" shows what happens.
v21: Encounter attack buttons (toggle, target AC, advantage/disadvantage, crits double dice).
v22: all checkboxes restyled as ON/OFF toggle switches.
v23: Party cards: saving throws, skills, passive Perception/Insight/Investigation, rogue lock picking, wizard Mage Armor toggle.
v24: Spell save DC and spell attack tile on Party cards for casters.
v25: Spell DC is now a normal-size tile in the AC/HP row.
v26: Active Session tab: movable/resizable panes, pane picker, dice, log, rules reference popout.
v27: Yes/No switches where it reads better (Visited, Met, Hide..., Show detailed statblocks, Allow map pictures).
v28: Active Session layout, notes and log now stored in the main data (sync and backup).
v29: Active Session Maps pane + Maps button in Location pane.
v30: Name dropdowns (locations, Strahd attitude, damage target, scan target) sorted A-Z.
v31: Locations edit mode: drag cards to reorder, Sort A-Z button; order is remembered.
v32: Death House location restored with summarised notes (areas 1-38, endings).
v33: Attack results shown in a popup; Party race field now full width.
v34: Import PDF reads the PDF's own text layer (falls back to picture scanning for scanned PDFs); camera buttons no longer force the camera.
v35: Import PDF reads D&D Beyond fillable-form fields directly (stats, saves and skills proficiency).

v36: Initiative prompt now asks for current HP (auto-filled, tracked fight to fight and on the Party tab). Dashboard Short rest / Long rest buttons (hit dice, Arcane Recovery, Natural Recovery, Warlock pact slots). Druid Wild Shape on encounters, ranger companion on the Party tab and in encounters.

v37: Spell slot blobs now also appear on the Encounter page. New "Prepared encounters" card on the Encounter page: build, save, and load encounters before the session.

v38: Smaller spell slot blobs shown on each caster's own card in the Encounter window (separate slots card removed). Two sample casters (Wizard, Warlock) in a fresh install. Fixed fresh installs missing the encounter plans list.

v39: Favourite Wild Shapes per druid (basic rules beasts or custom), chosen from a dropdown on the Encounter page; beast HP tracked between fights; cleared on a long rest.

v40: Druid favourite Wild Shapes list also offers beasts saved in Enemies; "Only forms this druid can use" toggle (max CR, fly/swim by level) and a Circle of the Moon switch.

v41: "Take photo" buttons (opens the camera directly) beside the statblock and character sheet scan buttons.

v42: Encounter header shows a difficulty rating in brackets (standard DMG rules, whole party at full strength vs the enemies).

v43: Difficulty uses the whole party until some are added, then only those in the fight. "Not in this fight" button on each party member in the initiative prompt.

v44: Fixed the "Not synced" pill always showing in the header; it now appears only when there are unsynced changes.

v45: "Sync when the app opens" option in the Sync panel (quiet sync a moment after start; stops and shows a note if Google needs sign-in).

v46: Scanned statblocks get paragraph breaks between sections and entries. Location notes show bullets with a hanging indent (wrapped lines line up with the first line); tap Edit notes to change the text.

v47: App version shown in the Options card. Separate "Sync" (runs straight away) and "Sync options" (opens the panel) buttons.

v48: Dashboard footer version removed; version 1.0 shown in Sync options. Tapping the "Not synced" pill now syncs.

v49: App version 1.0 shown in the Options card (and Sync options).

v50: Scanning an enemy now pops up a question for each missing stat (name, AC, HP, CR, ability scores) and fills it into the statblock.

v1.10 (build 51): Version label system. Major updates change the first decimal (1.10 to 1.20), minor updates the second (1.10 to 1.11).

v1.11 (build 52): Double-tapping anywhere on a location card (Locations tab or Active Session location pane) opens the notes full screen again, with the Maps button.

v1.20 (build 53): Wild Shape beast damage/heal button; "Damage several" popup (multi-target, full or half per creature, calculator keypad); damage popup always opens on Normal damage; Calculator button in the left menu with a popup calculator.

v1.30 (build 54): Damage several popup shows a count of values added; AoE spell calculator (roll damage by slot level, roll saves, full/half/none per creature, custom spells); new Spells tab with all 319 SRD 5.1 spells plus custom spells.

v1.40 (build 55): spell search and A-Z list in Damage several; Calculator nav spacing; statblock tidy + Gargoyle/Ghast fixes; Enemies > Check against 5e (SRD).

v1.50 (build 56): 5e monster library (all 334 SRD monsters) on the Enemies page and in the Encounter dropdown.

v1.60 (build 57): rich text location notes (bold, italic, underline, bullets, size, colour) that sync to and from the Google Doc.

v1.61 (build 58): formatting tools only in the location popout, behind an Edit mode toggle; Visited toggle under the name on every location card.

v1.70 (build 59): Sections list (size 13 subheadings) in the location popout; coloured tables pulled from the Google Doc and shown in notes.

v1.71 (build 60): pictures inside doc tables are counted so map download lines up; clearer map count error.

v1.80 (build 61): map download falls back to per-picture download when the doc is too big for Google to export; add map pictures from the device in the location popout (Edit mode).

build 62: rolled back to the v1.71 code (the v1.80 map changes were removed).
build 63 (v1.72): Sections now follow Google Docs Heading 3 (pulled as size-13 headings, pushed back as Heading 3); 'Edit locations' button renamed 'Edit layout'
build 64 (v1.73): fixed maps whose label is in the same Google Docs paragraph as the picture (Shift+Enter); stray line-break characters no longer show as boxes
build 65 (v1.74): map pictures are matched to the doc using the export's own page (image order as it appears), and maps are re-downloaded once so earlier mismatches are replaced
build 66 (v1.75): removed the mini notes window from location cards; Expand button renamed Notes
build 67 (v1.80): per-location Enemies list (pane view + notes popout); in Edit mode: Suggest from notes + manual alphabetised picker with counts
build 68 (v1.81): custom NPC/quest add and enemy controls moved to location cards in edit mode; button renamed Edit locations/layout; notes popout shows enemies read-only
build 69 (v1.82): compact enemies list, stats removed
build 70 (v1.90): Custom NPC / Custom quest popup on location cards in edit mode; Edit buttons for NPCs and quests (name, status, stats, notes)
build 71 (v1.91): dark is now the default (no longer follows the device light setting); notes popout has its own Light/Dark toggle that only affects that page
build 72 (v1.100): 'Not in this fight' needs a second tap to confirm; prepared-encounter planner is now a popout; search box on the add-enemy dropdowns (encounter page and planner)

v1.110 (build 73): New "Random Encounters & Travel" tab (encounter tables with Yes/No toggles, start/destination travel with roads and long-rest options, rolls encounters and sends them to the Encounter page). Encounter page: Party level and Players boxes for the difficulty rating.

v1.111 (build 74): Trinket encounters now roll on the Gothic Trinkets d100 table and show the trinket found.

v1.112 (build 75): Adds the Curse of Strahd monster list to the Enemies tab once (library statblocks where available, empty entries where a statblock is needed).

v1.113 (build 76): Curse of Strahd statblocks added (creeping hut, witch, broom, distended corpse, mongrelfolk, phantom warrior, guardian portrait, Strahd's animated armor, Amber Golem). Added all seeded monsters to the default list, with a Restore CoS monsters button on the Enemies tab.

v1.114 (build 77): All missing monster statblocks added (vampire, mephit, nothic, poltergeist, arcanaloth, crawling claw, death slaad, shadow demon, snow maiden, animated halberd). Appendix D NPCs added (Baba Lysaga, Ezmerelda, Izek, Madam Eva, Pidlwick II, Rahadin, Rictavio, Vladimir, the Abbot). Enemies tab renamed Enemies & NPCs.

v1.120 (build 78): Short and long rest popups have Day/Night and Wilderness/Road/Safe sliders and roll random encounters while resting, with a Go to encounter button.

v1.121 (build 79): Search boxes for the travel start/destination; Wilderness / Road / Safe labels under the rest slider.

Player spells (v1.741): the phone app (companion.html) now has a Spells section. Upload companion-spells.js (the text of every spell) next to companion.html. After a spell text change in the dashboard, run `node tools/gen-companion-spells.js` to rebuild it. Spell data travels through the same Firebase database as the purse (under parties/<code>/spells), so the database rules must allow everything under parties/<code>, not only log and roster.
Spell text audit (v1.742): spell descriptions were checked against the 2014 book text and corrected, and now display with paragraphs, bold sub-headings, bullet lists and tables (dashboard and phone app). After a spell text change run `node tools/gen-companion-spells.js` and upload companion-spells.js again.
Audit (v1.743): statblocks, weapons and magic items were checked against the published books and corrected (see VERSIONING.txt). No new files to upload: upload index.html and sw.js as usual.
Phone inventory (v1.762): the phone app (companion.html) has an Inventory tab for every character. Upload companion.html, companion-items.js (new, the item catalogue and descriptions), companion-sw.js and index.html. After an item or description change in the organiser run: node tools/gen-companion-items.js

Crafting (v1.800): Alchemy and Cooking are on by default (since v1.830); untick them on the Crafting card on the dashboard to turn them off. The Crafting tab (Gather, Harvest, Cook, Brew, Prep, Stock, Crew, Camp) is based on the Barovian Alchemy and Cooking field guides. Ingredients and reagents are ordinary inventory items with a date added; they spoil by the guides' shelf lives (use a cool stash for 3 days of fresh food). The DM types the players' rolls or taps Auto-roll; results go to the finder or any inventory you pick, and every job offers to move the clock. Turning a toggle off hides the screens and keeps all items. The phone shows spoil times and active buffs (upload companion.html with index.html and sw.js).

Attacking a friendly (v1.825): in the attack windows, creatures on the same side are greyed out below the targets. Double tap one to unlock it for that attack, for example when someone is mind controlled.

NEW: Vasili as an ally (v1.826)
Pick Vasili under Allies in the encounter drop-down. He joins on the party's side, with stats that follow the party's average level.
"DM notes" on his card shows what he is hiding; keep it off when players can see the tablet.

NEW: Allies in the encounter drop-down (v1.827)
The enemy drop-downs (Encounter page and planner) have an Allies group: Ireena, Ismark, Ezmerelda, Vasili and others.
They fight on the party's side and don't count towards the difficulty. Any statblock you tick as NPC is listed there too.

NEW: Clock and food timers on the phones (v1.834)
The phone app shows the Barovian clock at the top of every tab, and a countdown on every item that spoils in the Inventory tab.
The phones follow the clock while the dashboard is open and online. Stopping the clock on the dashboard shows Paused on the phones.

NEW: Auto-saves (v1.836)
Every 15 minutes the whole game is saved on the device, and again before a sync or a restore replaces it. Open Dashboard > Auto-saves to restore one or save it as a file.
They stay on that device only, so still use "Create backup" now and then. If Sync asks which game to keep, it shows the game day of each.

NEW: Crafting on the phones (v1.837)
The phone app has a Crafting tab with every recipe and the party's ingredients. The round toggles switch Cooking and Alchemy on and off, and
"Have ingredients" keeps only what the party can make now. Players can look but not craft: that stays on the dashboard.
Open the dashboard online once after updating so it sends the recipes to the phones.
