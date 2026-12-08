# Shyam weds Swetha

A static wedding invitation website (Kerala Hindu wedding and reception). No build step.

## Preview
Run `python3 -m http.server 8000` in this folder and open http://localhost:8000

## Change the details
- **Names, parents, dates, venues, map links, phone numbers:** `js/config.js` (English and Malayalam)
- **Headings and other wording:** `js/strings.js`
- **Language:** guests switch with the button at the top. The page opens in Malayalam; add `?lang=en` to the link to open in English
- **Photos:** put files in `assets/photos/` and update the paths in `js/config.js`
- **Music:** replace `assets/music/theme.mp3` (use a track you have the right to use) and update the `music` line in `js/config.js`
- **Link preview (WhatsApp and other apps):** the `og:` lines at the top of `index.html`, and the picture `assets/share.jpg` (redraw it with `tools/make_share_image.py`). The `og:url` and `og:image` lines must match the real web address of the site

Names, dates and venue come from the printed invitation. Check them before sharing.
The groom and bride portraits are temporary crops from a couple photo, and the music is the family's chosen track.
