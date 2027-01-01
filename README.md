# Pickleball Tournaments

A tournament manager in one file. Open `index.html` in a browser and sign in. Signing in needs internet. After that it works without, and saves online when the connection is back. On the published site it also opens and reloads without internet, see [Without internet](#without-internet).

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
- **Ranking** lists the players by wins, then point difference. Only games with a score count. The organizer, the players' link and the scorer link all have it.

Courts have start, pause, stop and a match clock. A score takes two taps. Teams can substitute a player, swap places, forfeit or withdraw, and every change can be undone.

On the organizer's phone every court is a short strip, so three fit on one screen. Yellow buttons are the ones waiting for you. The number of courts, **Share** and the TV display are under **⋯**.

**From above / Isometric** above the courts changes how they are drawn, in tournaments, open play and on the TV display. On the organizer's phone it is under **⋯**. Each device remembers its own choice. The home and sign-in pages always show the isometric court.

When a match ends, its court shows the winner and the score for a few seconds on the TV display, the links and the organizer's other devices. The device that saved the score shows it full screen. Devices set to reduce motion show the winner without the animation.

The small circles with initials, in the lists of who plays next and on the isometric court, have the color of the player's shirt.

## Court colors

The outline of a court is green when it is free, amber when a match is on it, and red at match point. Red needs a scorer who keeps score point by point.

## TV display

**TV display** shows every court, the next three matches with what they are waiting for, and the standings of one group at a time (the latest results once the bracket starts). In open play it shows the ranking, up to the best 18, in turn with the latest results. If sharing is on, it also shows a QR code for the players' link. A strip along the bottom runs through every court and the latest final scores. It all fits a TV or laptop screen without scrolling.

## Keeping score point by point

On the scorer link, starting a match opens a screen with only the numbers. **Keep score** under the court opens it again. Tap the team that serves first, then:

- Tap the serving team when it wins a point.
- Tap the button at the bottom when the serving team loses the rally. In doubles it says **Second serve**, then **Side out**. The team that starts the game begins on its second serve. In singles it always says **Side out**.
- **Undo** takes back any tap. When a team has won, tap **Send** to give the organizer the final score.

Everyone else sees the running score within about ten seconds: on the court, on the TV display and on the players' phones. A ball marks the team that serves, with the server number in doubles. The result counts only after the final score is sent. The steps for **Undo** stay on the scorer's phone, also after a reload.

With more than one court, the scorer link first asks **Which court is this phone for?** The phone then shows only that court, also after a reload, so three scorers can keep three courts with the same link. **Change court** asks again, and **Show all courts** gives the full view.

Another phone with the scorer link can take over: **Keep score** carries on from the score on the court. It can undo its own taps, but not those of the first phone. Let only one phone tap at a time.

## Saving

Sessions are saved in the browser you use and online, so you see the same sessions on every device you sign in on. Each organizer sees only the sessions made with their account. The main account sees and can change everyone's, marked with who made them. If a session is changed on two devices at once, the changes are combined. If they can't be, both versions are kept. Signing out (**Account** on the home page) clears the sessions from that browser.

Use **Back up** after each event, and **Open a backup** to bring a session back. Backups from the earlier Tournament Manager open too.

Backups contain players' names. The `private/` folder is ignored by Git, so keep them there.

## Themes

Each account can pick one of six themes under **Account** on the home page: Night court, Ocean, Clay, Sunset, Berry or Graphite. The choice is saved with the account, so it also shows on its other devices, and it covers the TV display. An open device takes over a choice made on another one after a reload. The links for players and scorers and the winner poster always use Night court.

## New versions

A page that is already open looks for a new version every five minutes and when you come back to it. **New version ready. Tap to reload** keeps your session and the running score. The TV display reloads by itself.

## Without internet

Before an event at a place with no signal, do this once on each device while it has internet:

1. Organizer: open the site, sign in and open the session. Wait until the bottom of the page says **This device can also open the app without internet**.
2. Scorer: open the scorer link. Wait until the top says **This link also opens without internet on this phone**.

Use the same browser at the event, such as Safari or Chrome. A private window or a browser inside another app, such as Messenger, may not keep the page. Do it again shortly before each event, because browsers can clear sites that have not been used for a while.

Devices can't reach each other without internet. Scores entered on a scorer's phone reach the organizer only when both have been online again. With no signal at all, run everything on one device.

## Sharing live scores

Open a session and choose **Share**. There are two links, each with a QR code. Neither needs an account:

- **For players**: courts, scores, standings, the open play ranking and the bracket, updated about every 10 seconds. It can only be watched. Anyone with the link can see the players' names.
  In the **Me** tab, players pick their name and see their court, their next opponent and their results. **My stats card** makes a picture with their wins, points and longest winning streak to share. In open play, organizers can make one too, under **Players > Change**.
- **For a scorer**: also starts and stops matches, keeps score point by point and enters scores. It can't change teams or the draw. Send it only to your scorer.

Without internet, both keep the last scores on the phone. Scores entered on the scorer link are sent when the connection is back. If the page was closed before that, open the link again on the same phone to send them. If two people score the same match, the score saved online first is kept. Links work until you turn them off in **Share**.

## Accounts

Accounts and sessions are stored in the Supabase project `pickle-organizer`. There is no sign-up page. To add an organizer:

1. In Supabase, open **Authentication > Users > Add user > Create new user**. Enter their email and a password, and leave **Auto Confirm User** on. For a username instead of an email, enter it in small letters followed by `@pickle-organizer.invalid`, such as `court1@pickle-organizer.invalid`. They sign in with just `court1`.
2. In the **SQL Editor**, run this with their email and the name to show on their sessions:

   ```sql
   insert into public.organizers (user_id, name) select id, 'Court 1' from auth.users where email = 'name@example.com';
   ```

An account that is not on the organizer list can't see or change anything. `sees_all` in `public.organizers` marks the main account. To remove an organizer, delete the user in **Authentication > Users**. The main account keeps their sessions. The database rules are in `supabase/migrations`.

On Supabase's free plan, a project pauses after about a week with little use. Supabase emails the owner, who can restore it from the dashboard. Devices already signed in keep working in the meantime and save online afterwards.

## Changing the app

Edit the files in `src/`, then run `python build.py`.

| File | Contents |
| --- | --- |
| `src/page.html` | Page layout and styles |
| `src/core.js` | Groups, bracket, results, saving |
| `src/looks.js` | How each figurine looks |
| `src/rally.js` | Bird's-eye animation, confetti |
| `src/flair.js` | Score cards that flip, the winner shown on a court, badges with initials |
| `src/iso.js` | The isometric court view |
| `src/open.js` | Open play: the rotation and its screens |
| `src/cloud.js` | Login, saving online, combining changes from two devices |
| `src/themes.js` | The theme each account picks. The colors are in `src/page.html` |
| `src/link.js` | Share links for players and scorers, QR code |
| `src/points.js` | Keeping score point by point |
| `src/status.js` | Court colors, serve ball, running score and the strip on the TV display |
| `src/court.js` | A scorer's phone for one court |
| `src/tv.js` | TV display |
| `src/me.js` | The Me tab on the players' link |
| `src/poster.js` | The winner poster, a picture of the champion to post online |
| `src/stats.js` | The stats card, a picture of one player's results |
| `src/offline.js`, `sw.js` | Opening the page without internet. `sw.js` must stay next to `index.html` |
| `src/views.js` | Screens, forms and the homepage |

The Archivo font is used under the SIL Open Font License (`src/archivo-LICENSE.txt`).
