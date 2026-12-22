// すべてこのゲームのために書いた曲。1マスは8分音符、「-」は前の音をのばす、「.」は休み。
export type SongName = 'menu' | 'meadow' | 'mine' | 'cloud' | 'clock';
export interface Song {
  bpm: number;
  lead: OscillatorType;
  swing: number; // 裏拍を遅らせる割合
  beat: 'soft' | 'bounce' | 'tick' | 'none';
  chords: string[]; // 1小節に1つ
  melody: string; // 小節の数 x 8マス
}

export const SONGS: Record<SongName, Song> = {
  menu: {
    bpm: 100, lead: 'triangle', swing: 0.12, beat: 'soft',
    chords: ['C', 'Am', 'F', 'G', 'Em', 'Am', 'F', 'G'],
    melody: `E5 - G5 . C5 - D5 E5  C5 - . A4 C5 - . .  F5 - E5 D5 C5 . A4 C5  D5 - - . B4 - G4 .
             B4 - E5 . G5 - F#5 E5  E5 - C5 . A4 - - .  A4 C5 F5 - E5 . D5 C5  D5 . B4 . C5 - - .`,
  },
  meadow: {
    bpm: 132, lead: 'square', swing: 0, beat: 'bounce',
    chords: ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb', 'C'],
    melody: `C5 . F5 A5 . G5 F5 .  D5 . F5 D5 C5 - . A4  Bb4 . D5 F5 . D5 Bb4 .  C5 D5 E5 G5 - - . .
             A5 . A5 F5 . C5 F5 .  E5 . G5 E5 C5 - . C5  D5 F5 . Bb5 A5 . F5 .  G5 . E5 . F5 - . .`,
  },
  mine: {
    bpm: 112, lead: 'triangle', swing: 0.3, beat: 'bounce',
    chords: ['Dm', 'Dm', 'Gm', 'A', 'Dm', 'Bb', 'Gm', 'A'],
    melody: `D5 . . A4 D5 . F5 .  F5 D5 . A4 . . . .  G4 . Bb4 D5 . Bb4 G4 .  A4 . C#5 . E5 - . .
             F5 . . D5 F5 . A5 .  D5 F5 . D5 Bb4 . . .  G4 Bb4 D5 . G5 . F5 E5  C#5 . E5 . D5 - . .`,
  },
  cloud: {
    bpm: 96, lead: 'sine', swing: 0, beat: 'none',
    chords: ['G', 'A', 'F#m', 'Bm', 'G', 'Em', 'A', 'D'],
    melody: `B4 - - D5 - - F#5 -  E5 - - - C#5 - A4 -  C#5 - - F#5 - - A5 -  F#5 - - - D5 - . .
             G5 - F#5 - D5 - B4 -  E5 - - G5 - - B4 -  C#5 - E5 - A5 - G5 -  F#5 - - - - - . .`,
  },
  clock: {
    bpm: 144, lead: 'square', swing: 0, beat: 'tick',
    chords: ['Am', 'F', 'Dm', 'E', 'Am', 'C', 'Dm', 'E'],
    melody: `A4 . E5 . C5 . E5 .  A4 . F5 . C5 . F5 .  D5 . A5 . F5 . D5 .  E5 . B4 . G#4 . . .
             A5 G5 E5 . C5 . E5 .  G5 . E5 . C5 . G4 .  F5 E5 D5 . A4 . D5 .  B4 . G#4 . A4 - . .`,
  },
};

const STEP: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitch = (name: string) => STEP[name[0]] + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0);
export const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export interface Note { midi: number; len: number }

/** マスごとに鳴らす音。のばしは len にまとめる */
export function parseMelody(text: string): (Note | null)[] {
  const out: (Note | null)[] = [];
  let last: Note | null = null;
  for (const cell of text.trim().split(/\s+/)) {
    if (cell === '-') {
      if (last) last.len++;
      out.push(null);
    } else if (cell === '.') out.push((last = null));
    else out.push((last = { midi: pitch(cell) + 12 * (Number(cell.at(-1)) + 1), len: 1 }));
  }
  return out;
}

export function chordNotes(name: string): number[] {
  const root = pitch(name);
  return [root, root + (name.endsWith('m') ? 3 : 4), root + 7];
}
