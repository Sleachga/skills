import { formatDuration } from './duration.js';

// One row of the playlist table: "Title · 3m 25s".
export function trackRow(track) {
  return `${track.title} · ${formatDuration(track.seconds)}`;
}
