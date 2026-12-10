import type { ImageMetadata } from 'astro';

// Every photo in src/assets/photos is addressable by its file name (without extension).
// To swap in the client's own Instagram shots later, drop files with the same names here.
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.{jpg,jpeg,png,webp}', {
  eager: true,
});

const photos: Record<string, ImageMetadata> = {};
for (const [path, mod] of Object.entries(files)) {
  const name = path.split('/').pop()!.replace(/\.(jpe?g|png|webp)$/i, '');
  photos[name] = mod.default;
}

export function photo(name: string): ImageMetadata {
  const p = photos[name];
  if (!p) throw new Error(`Missing photo "${name}" in src/assets/photos`);
  return p;
}
