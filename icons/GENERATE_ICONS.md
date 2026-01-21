# Icon Generation

The extension requires PNG icons in the following sizes:
- icon16.png (16x16)
- icon48.png (48x48)
- icon128.png (128x128)

## Option 1: Use the provided SVG
Convert `icon.svg` to PNG files using an online tool or command:

```bash
# Using ImageMagick (if installed)
convert -background none icon.svg -resize 16x16 icon16.png
convert -background none icon.svg -resize 48x48 icon48.png
convert -background none icon.svg -resize 128x128 icon128.png
```

## Option 2: Online Tools
Use any of these free online converters:
- https://cloudconvert.com/svg-to-png
- https://www.aconvert.com/image/svg-to-png/
- https://image.online-convert.com/convert-to-png

## Option 3: Create Custom Icons
Design your own icons and save them as PNG files with the required dimensions.

## Temporary Workaround
For testing, you can comment out the icon references in `manifest.json` temporarily, though this is not recommended for production use.
