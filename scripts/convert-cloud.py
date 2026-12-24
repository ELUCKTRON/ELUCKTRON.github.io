"""Turns a coloured .ply point cloud and its photo into small files for the site (needs numpy, Pillow).

    python scripts/convert-cloud.py <cloud.ply> <photo.jpg> <public/assets/projects/slug/scene-1>

Writes three files:
    scene-1.cloud      the points, read by src/lib/pointcloud/reconstruction/format.ts
    scene-1-photo.jpg  the photo, 1200 px wide, WITHOUT metadata (phone photos hold GPS positions)
    scene-1-cloud.jpg  a drawing of the cloud: the cover, and the fallback without WebGL

.cloud layout, little endian: "PCL1", uint32 count, float32 step, float32[3] camera,
int16[3] position per point (times step), uint8[3] colour per point. The centre of the cloud is
0,0,0, half its width is 1, y points up, and "camera" is where the first photo was taken.
Points keep the order of the .ply: the order in which the pair clouds were joined.
"""

import struct
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter, ImageOps

PHOTO_WIDTH = 1200
DRAWING = (1600, 1000)
BACKGROUND = (9, 14, 32)
# --depth-1 to --depth-5 of the dark theme (src/styles/theme.css).
RAMP = np.array([[255, 108, 90], [245, 180, 60], [90, 215, 140], [80, 190, 225], [140, 110, 235]])


def read_ply(path):
    with open(path, encoding="ascii") as file:
        count, columns = 0, []
        for line in file:
            words = line.split()
            if words[:2] == ["format", "binary_little_endian"]:
                raise ValueError("only ascii .ply files are supported")
            if words[:2] == ["element", "vertex"]:
                count = int(words[2])
            if words[0] == "property":
                columns.append(words[2])
            if words[0] == "end_header":
                break
        if columns != ["x", "y", "z", "red", "green", "blue"]:
            raise ValueError(f"unexpected columns: {columns}")
        data = np.loadtxt(file, max_rows=count)
    return data[:, :3], data[:, 3:].astype(np.uint8)


def normalise(points):
    """Centre 0, half width 1. The first camera of the reconstruction stands at the origin."""
    low, high = np.percentile(points, [1, 99], axis=0)
    centre = (low + high) / 2
    half = (high[0] - low[0]) / 2
    return (points - centre) / half, -centre / half


def write_cloud(path, points, colours, camera):
    step = np.abs(points).max() / 32767
    with open(path, "wb") as file:
        file.write(b"PCL1" + struct.pack("<If3f", len(points), step, *camera))
        file.write(np.round(points / step).astype("<i2").tobytes())
        file.write(colours.tobytes())


def write_photo(source, path):
    photo = ImageOps.exif_transpose(Image.open(source)).convert("RGB")
    photo.thumbnail((PHOTO_WIDTH, PHOTO_WIDTH), Image.LANCZOS)
    # A new image from the bare pixels: nothing of the original file can come along.
    Image.frombytes("RGB", photo.size, photo.tobytes()).save(path, quality=80, optimize=True)


def has_metadata(path):
    """True when the JPEG has an EXIF/XMP (APP1) or IPTC (APP13) segment, or a GPS tag."""
    data, at = Path(path).read_bytes(), 2
    while at < len(data) and data[at] == 0xFF and data[at + 1] != 0xDA:
        if data[at + 1] in (0xE1, 0xED):
            return True
        at += 2 + int.from_bytes(data[at + 2 : at + 4], "big")
    return b"Exif\0" in data or bool(Image.open(path).getexif().get_ifd(0x8825))


def depth_colours(points, camera):
    """Near is warm, far is violet: the depth ramp of the site, by true depth from the first photo."""
    depth = camera[2] - points[:, 2]
    near, far = np.percentile(depth, [3, 97])
    at = np.clip((depth - near) / (far - near), 0, 0.999) * (len(RAMP) - 1)
    slot = at.astype(int)
    part = (at - slot)[:, None]
    return RAMP[slot] * (1 - part) + RAMP[slot + 1] * part


def draw(path, points, camera, turn=0.3, tilt=0.08):
    """The cloud from the first camera, turned a little, as the viewer on the site shows it."""
    width, height = DRAWING
    distance = np.linalg.norm(camera)
    yaw = np.arctan2(camera[0], camera[2]) + turn
    pitch = np.arcsin(camera[1] / distance) + tilt
    back = np.array([np.sin(yaw) * np.cos(pitch), np.sin(pitch), np.cos(yaw) * np.cos(pitch)])
    right = np.array([np.cos(yaw), 0, -np.sin(yaw)])
    up = np.cross(back, right)
    depth = distance - points @ back
    focal = width / 2 * distance / 1.3
    x = width / 2 + points @ right / depth * focal
    y = height / 2 - points @ up / depth * focal

    colours = depth_colours(points, camera)
    scale, radius = 2, 4
    canvas = np.zeros((height * scale, width * scale, 3), np.uint8) + np.array(BACKGROUND, np.uint8)
    for i in np.argsort(-depth):
        cx, cy = int(x[i] * scale), int(y[i] * scale)
        if radius <= cx < width * scale - radius and radius <= cy < height * scale - radius:
            canvas[cy - radius : cy + radius, cx - radius : cx + radius] = colours[i]
    image = Image.fromarray(canvas).filter(ImageFilter.GaussianBlur(1)).resize(DRAWING, Image.LANCZOS)
    image.save(path, quality=80, optimize=True)


def main(argv):
    if len(argv) != 4:
        print(__doc__, file=sys.stderr)
        return 1
    ply, photo, target = argv[1:]
    Path(target).parent.mkdir(parents=True, exist_ok=True)
    points, colours = read_ply(ply)
    points, camera = normalise(points)
    write_cloud(f"{target}.cloud", points, colours, camera)
    write_photo(photo, f"{target}-photo.jpg")
    draw(f"{target}-cloud.jpg", points, camera)
    for name in (f"{target}-photo.jpg", f"{target}-cloud.jpg"):
        if has_metadata(name):
            Path(name).unlink()
            raise SystemExit(f"{name} still had metadata and was deleted")
        print(f"{name}: {Path(name).stat().st_size // 1024} KB, no EXIF, XMP, IPTC or GPS")
    print(f"{target}.cloud: {len(points)} points, {Path(f'{target}.cloud').stat().st_size // 1024} KB")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
