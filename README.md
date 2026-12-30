# Pickleball Tournaments

A tournament manager in one file. Open `index.html` in a browser. It works without internet.

1. **New session**: name it, choose the divisions and scoring, or copy teams from an earlier session.
2. **Register** players. Each one gets a random figurine.
3. **Draw groups** for the round robin. Everyone plays everyone in their group.
4. **Create the bracket**: double elimination for 3 to 32 entries, with byes where needed.

Courts have start, pause, stop and a match clock. A score takes two taps. Teams can substitute a player, swap places, forfeit or withdraw, and every change can be undone.

## Saving

Sessions are saved in the browser you use. Use **Back up** after each event, and **Open a backup** to bring a session back or move it to another device. Backups from the earlier Tournament Manager open too.

Backups contain players' names. The `private/` folder is ignored by Git, so keep them there.

## Changing the app

Edit the files in `src/`, then run `python build.py`.

Check the rules still work with one command. It needs [Node.js](https://nodejs.org) 22 or newer and nothing else to install:

    node --test

| File | Contents |
| --- | --- |
| `src/page.html` | Page layout and styles |
| `src/core.js` | Groups, bracket, results, saving |
| `src/looks.js` | How each figurine looks |
| `src/rally.js` | Bird's-eye animation, confetti |
| `src/views.js` | Screens, forms and the homepage |
| `tests/` | Tests for groups, bracket, scoring, undo and backups |

The Archivo font is used under the SIL Open Font License (`src/archivo-LICENSE.txt`).
