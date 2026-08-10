import type { BassNoteEvent } from "../types/music";
import { createFourMeasureExercise } from "./exerciseUtils";

const motif: readonly Omit<BassNoteEvent, "id" | "startBeat">[] = [
  { string: "E", fret: 0, durationBeats: 1, midiNote: 28 },
  { string: "E", fret: 2, durationBeats: 1, midiNote: 30 },
  { string: "E", fret: 3, durationBeats: 1, midiNote: 31 },
  { string: "E", fret: 5, durationBeats: 1, midiNote: 33 },
  { string: "A", fret: 0, durationBeats: 1, midiNote: 33 },
  { string: "A", fret: 2, durationBeats: 1, midiNote: 35 },
  { string: "A", fret: 3, durationBeats: 1, midiNote: 36 },
  { string: "A", fret: 5, durationBeats: 1, midiNote: 38 },
];

export const exercise05 = createFourMeasureExercise(
  "exercise-05",
  "Exercice 5 - Cordes E/A avec repères 0-2-3-5 (MI/LA)",
  76,
  motif,
);
