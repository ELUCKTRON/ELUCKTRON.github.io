# Site images

Put images here. `content/userdata.md` refers to them by their path inside this folder,
for example `- image: timeline/eit-food.jpg` means `public/assets/timeline/eit-food.jpg`.

| Folder | What goes in it |
|---|---|
| `profile/` | `photo.jpg`: portrait for the home page (portrait orientation, about 1200 x 1500) |
| `cv/` | `saeed-khanloo-cv.pdf`: the CV behind the Download CV button (hidden until the file exists) |
| `timeline/` | one image per News event, named in that event's `- image:` line |
| `projects/<slug>/` | `cover.jpg` and any screenshots for a project or hackathon page |
| `coursework/` | images for coursework entries |

- `npm run dev` and `npm run build` list every image that is referenced but still missing.
- Until a file exists, its spot shows an empty frame (in dev the frame shows the expected path).
- Use `.jpg` or `.webp` for photos, around 1600 px on the long side, under 400 KB.
- Everything in this folder is public. Do not add documents with personal data: check that the
  CV has no phone number, date of birth, home address or ID numbers before adding it.
