# Classic Wedding Invitation

A static, Myanmar-language wedding invitation with a formal printed-card opening and a classic ivory, forest-green, and antique-gold design. The two-page site includes the guest invitation and a separate responses view; open `index.html` locally or host the project on a static web host.

## Included workflow

- Guests open the invitation card, see the wedding countdown and event information, and browse the photo and gift carousels.
- The RSVP form collects a name, phone number, attendance choice, guest count, and optional wishes, then posts the mapped values to Google Forms.
- The responses page has a demo login and loads a Google Sheets embed only after a successful login.
- The layout adapts to mobile screens and respects the reduced-motion preference.

## Before publishing

1. Replace the sample names, date, venue, map link, schedule, RSVP deadline, and remote Unsplash image URLs with the event's real information and approved photos.
2. Create a Google Form and replace the `REPLACE_WITH_YOUR_FORM_ID` action and each `entry.REPLACE_*` name in `index.html` with that form's response URL and field entry IDs.
3. Replace both `REPLACE_WITH_YOUR_SHEET_ID` values in `responses.html` with the response spreadsheet ID. Restrict sheet sharing to intended accounts; do not publish the sheet to the web.
4. Replace each `assets/images/qr-placeholder.svg` reference with the matching payment QR image. The included sample artwork is intentionally not scannable.
5. Change the demo username/password in `assets/js/responses.js` if you keep the demonstration gate. It is visible to anyone who can inspect the JavaScript and is not real authentication. Google Sheets sharing is the actual access control. For production authentication, use a server-side identity provider.
6. The included `assets/audio/wedding song.mp3` is reused from the reference project. Replace it with audio you have permission to publish, or remove the audio element and its fade logic.

Demo responses-page login: username `planner`, password `garden2027`.