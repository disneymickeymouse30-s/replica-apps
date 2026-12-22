import { expect, it } from 'vitest';
import { chordNotes, parseMelody, SONGS } from '../src/audio/songs.ts';

it.each(Object.entries(SONGS))('曲 %s は小節の数が合い、音が外れない高さにある', (_, song) => {
  const cells = parseMelody(song.melody);
  expect(cells).toHaveLength(song.chords.length * 8);
  for (const n of cells) if (n) { expect(n.midi).toBeGreaterThanOrEqual(64); expect(n.midi).toBeLessThanOrEqual(86); }
  song.chords.forEach((c) => chordNotes(c).forEach((n) => expect(Number.isFinite(n)).toBe(true)));
  // 各小節の頭の音は和音に含まれる
  song.chords.forEach((c, i) => {
    const n = cells[i * 8];
    if (n) expect(chordNotes(c).map((x) => (x + 12) % 12), `小節${i + 1}`).toContain(n.midi % 12);
  });
});
