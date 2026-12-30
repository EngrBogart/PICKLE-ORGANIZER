# Pickleball Tournaments

A tournament manager in one file. Open `index.html` in a browser. It works without internet.

For a tournament:

1. **New session**: name it, choose the divisions and scoring, or copy teams from an earlier session.
2. **Register** players. Each one gets a random figurine.
3. **Draw groups** for the round robin. Everyone plays everyone in their group.
4. **Create the bracket**: double elimination for 3 to 32 entries, with byes where needed.

For open play, choose **Open play** in **New session**, then add players. There are no groups and no bracket:

- Each free court shows the next game. Start it when the players are ready.
- Players with the fewest games go first, then whoever has waited longest. Partners and opponents are mixed.
- Players can sit out and come back. Someone who arrives late or returns starts level with the player who has the fewest games.
- A player on court can be replaced by someone who is waiting. A score is optional.

Courts have start, pause, stop and a match clock. A score takes two taps. Teams can substitute a player, swap places, forfeit or withdraw, and every change can be undone.

## Saving

Sessions are saved in the browser you use. Use **Back up** after each event, and **Open a backup** to bring a session back or move it to another device. Backups from the earlier Tournament Manager open too.

Backups contain players' names. The `private/` folder is ignored by Git, so keep them there.

## Changing the app

Edit the files in `src/`, then run `python build.py`.

| File | Contents |
| --- | --- |
| `src/page.html` | Page layout and styles |
| `src/core.js` | Groups, bracket, results, saving |
| `src/looks.js` | How each figurine looks |
| `src/rally.js` | Bird's-eye animation, confetti |
| `src/open.js` | Open play: the rotation and its screens |
| `src/views.js` | Screens, forms and the homepage |

The Archivo font is used under the SIL Open Font License (`src/archivo-LICENSE.txt`).
