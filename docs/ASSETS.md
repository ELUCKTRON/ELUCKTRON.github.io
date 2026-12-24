# Site images

Put images here. `content/userdata.md` refers to them by their path inside this folder,
for example `- image: timeline/eit-food.jpg` means `public/assets/timeline/eit-food.jpg`.

| Folder | What goes in it |
|---|---|
| `profile/` | `photo.jpg`: portrait for the home page (portrait orientation, about 1200 x 1500) |
| `profile/share.jpg` | the card shown for a shared link, 1200 x 630, a picture of the top of the home page |
| `cv/` | one PDF per CV version. Generated: edit `content/cvs.json`, then run `npm run cv:pdf` |
| `timeline/` | one image per News event, named in that event's `- image:` line |
| `projects/<slug>/` | `cover.webp` and any screenshots for a project or hackathon page |

- Every missing file has a reminder next to where it goes: the real name plus `.tmp`
  (for example `profile/photo.jpg.tmp`). Each reminder says what the file is, where it
  shows and what size to use. `_MISSING-FILES.tmp` lists them all with a count.
- Reminders are refreshed by `npm run dev` and `npm run assets`, and deleted once the real file
  is in place. They are git-ignored and never published.
- Until a file exists, its spot shows an empty frame (in dev the frame shows the expected path).
- Use `.webp`, at most 1600 px wide, under 150 KB. Videos: `npm run videos`, at most 1600 px wide.
- Everything in this folder is public. Do not add documents with personal data
  (phone number, date of birth, home address, ID numbers).

## Videos

Project videos go at `projects/<project>/demo.mp4` and are listed with `- video:` in
`content/userdata.md`. Screen recordings are huge: run `npm run videos` to compress them (needs
ffmpeg). It keeps the original in `video-originals/` (not published) and makes each file small
enough for GitHub (it refuses files over 100 MB).
