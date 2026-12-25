# Putting Dogear Duel on Steam

First, try the game: open `game`, then double-click `DogearDuel.exe`. Windows may warn that the publisher is unknown, because the file isn't signed. Achievements only reach Steam when Steam starts the game.

## 1. Set up the app in Steamworks

Do these in your app's admin pages, then press **Publish** on the Publish tab.

1. **Installation > General:** add a launch option. Executable `DogearDuel.exe`, operating system Windows, 64-bit.
2. **Steam Cloud:** set 1 MB (1048576 bytes) and 5 files per user, then save. Then add an Auto-Cloud path:
   - Root: `WinAppDataRoaming`
   - Subdirectory: `Dogear Duel/save`
   - Pattern: `save.json`
   - OS: Windows
3. **Stats & Achievements > Achievements:** open the new editor and its **Bulk Import/Export** tab. Upload the files in `achievements`: 50 pictures and 2 lists. Check the pending changes, then press **Save imported data**. If Steam rejects a list, export its empty one from the same tab and copy the rows over.
4. **Steam Input:** choose the standard gamepad template.

## 2. Upload the game

1. Download the Steamworks SDK from https://partner.steamgames.com and unzip it.
2. Open `app_build.vdf` in Notepad. Replace `YOUR_APP_ID` and `YOUR_DEPOT_ID` with your numbers. The depot ID is under **SteamPipe > Depots**.
3. Double-click `upload.bat`. It asks for `steamcmd.exe` (in the SDK, under `tools\ContentBuilder\builder`) and your Steam account name. Steam then asks for your password and Steam Guard code.
4. In Steamworks, open **SteamPipe > Builds** and set the new build live on the `default` branch.

## 3. Test it through Steam

Install the game from your own Steam library and check these:

- It starts, and the window, fullscreen (F11) and Quit work.
- A controller works in a full duel.
- Losing or winning a duel unlocks an achievement on Steam.
- Your save appears on a second computer.

Valve wants you to play the build through Steam for at least five minutes before you submit it.

## Good to know

- Saves are in `%APPDATA%\Dogear Duel\save\save.json`. Saves from the website don't carry over by themselves. Use **Save to file** there and **Load** here.
- **Save to file** and **Load** open a Windows file window, which a controller can't use. Say "partial controller support" on the store page.
- Shift+Tab, the Steam overlay, may not appear over the game. The game shows its own message for achievements.
- Never change an achievement's API name after release.
