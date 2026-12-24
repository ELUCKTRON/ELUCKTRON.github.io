import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import type { Portfolio } from '../src/lib/content/schema.ts'

/** One file the site refers to in public/assets/. */
export interface ExpectedAsset {
  path: string
  what: string
  shownOn: string
  description: string
  size: string
}

const SIZES = {
  portrait: 'Portrait photo, about 1200 x 1500 px (4:5), .jpg or .webp, under 400 KB.',
  wide: 'Landscape, about 1600 x 1000 px (16:10), .jpg or .webp, under 400 KB.',
  banner: 'Wide banner, about 2000 x 1000 px (2:1), .jpg or .webp, under 500 KB.',
  certificate:
    'The whole sheet, 1600 px on the long side, .webp, under 200 KB. Blur the signatures of other people.',
  video:
    '.mp4 (H.264), up to 1080p, under 50 MB: GitHub refuses files over 100 MB. Longer videos: use an unlisted YouTube link instead.',
}

/** Every asset referenced by the content, with what it is for. */
export function expectedAssets(portfolio: Portfolio): ExpectedAsset[] {
  const assets: ExpectedAsset[] = []
  const { profile } = portfolio
  if (profile.photo) {
    assets.push({
      path: profile.photo,
      what: 'Your photo',
      shownOn: 'Home page, beside your name',
      description: profile.photoAlt ?? profile.name,
      size: SIZES.portrait,
    })
  }
  for (const event of portfolio.timeline) {
    if (!event.image) continue
    assets.push({
      path: event.image,
      what: `News event: ${event.title}`,
      shownOn: 'News page (preview card on hover) and the event page',
      description: event.imageAlt ?? event.title,
      size: SIZES.wide,
    })
  }
  for (const hackathon of portfolio.hackathons) {
    for (const certificate of hackathon.certificates) {
      assets.push({
        path: certificate.image,
        what: `Certificate: ${certificate.title}`,
        shownOn: 'Certificates on the hackathon page',
        description: certificate.alt,
        size: SIZES.certificate,
      })
    }
    if (!hackathon.image) continue
    assets.push({
      path: hackathon.image,
      what: `Hackathon: ${hackathon.project}, ${hackathon.title}`,
      shownOn: 'Top of the hackathon page',
      description: hackathon.imageAlt ?? hackathon.project,
      size: SIZES.banner,
    })
  }
  for (const project of portfolio.projects) {
    if (!project.image) continue
    assets.push({
      path: project.image,
      what: `Project: ${project.title}`,
      shownOn: project.featured
        ? 'Projects page card and top of the project page'
        : 'Projects page',
      description: project.imageAlt ?? project.title,
      size: SIZES.banner,
    })
  }
  for (const project of portfolio.projects) {
    if (project.video && !project.video.startsWith('https://')) {
      assets.push({
        path: project.video,
        what: `Video: ${project.title}`,
        shownOn: 'Top of the project page (plays when the visitor clicks)',
        description: `A short demo of ${project.title}`,
        size: SIZES.video,
      })
    }
    if (project.videoPoster) {
      assets.push({
        path: project.videoPoster,
        what: `Video thumbnail: ${project.title}`,
        shownOn: 'Project page, before the video plays',
        description: `A frame from the ${project.title} video`,
        size: SIZES.banner,
      })
    }
  }
  return assets
}

const MARK = '.tmp'
const INDEX = '_MISSING-FILES.tmp'

function placeholderText(asset: ExpectedAsset) {
  const name = path.basename(asset.path)
  return [
    `Put the real file here, named exactly: ${name}`,
    '',
    `What:        ${asset.what}`,
    `Shown on:    ${asset.shownOn}`,
    `Should show: ${asset.description}`,
    `Size:        ${asset.size}`,
    '',
    'This .tmp file is only a reminder. It is deleted automatically the next time',
    '`npm run dev` or `npm run assets` runs after the real file is in place.',
    '',
  ].join('\n')
}

function listTmpFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry)
    if (statSync(full).isDirectory()) return listTmpFiles(full)
    return entry.endsWith(MARK) ? [full] : []
  })
}

/**
 * Writes "<file>.tmp" next to every missing asset, removes reminders whose file now exists or is
 * no longer referenced, and keeps an index of what is still missing. Returns the missing assets.
 */
export function syncPlaceholders(portfolio: Portfolio, assetsDir: string): ExpectedAsset[] {
  const expected = expectedAssets(portfolio)
  const missing = expected.filter((asset) => !existsSync(path.join(assetsDir, asset.path)))
  const wanted = new Set(missing.map((asset) => path.join(assetsDir, asset.path + MARK)))
  wanted.add(path.join(assetsDir, INDEX))

  for (const file of listTmpFiles(assetsDir)) {
    if (!wanted.has(file)) rmSync(file)
  }
  for (const asset of missing) {
    const file = path.join(assetsDir, asset.path + MARK)
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, placeholderText(asset))
  }

  const index = path.join(assetsDir, INDEX)
  if (missing.length) {
    const lines = [
      `${missing.length} of ${expected.length} files still missing.`,
      'Each one has a reminder next to where it goes: the same name with .tmp added.',
      '',
      ...missing.map((asset) => `public/assets/${asset.path}\n    ${asset.what}`),
      '',
    ]
    writeFileSync(index, lines.join('\n'))
  } else if (existsSync(index)) {
    rmSync(index)
  }
  return missing
}
