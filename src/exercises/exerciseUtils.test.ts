import { describe, expect, it } from "vitest";
import {
  createExerciseEvents,
  createPatternExercise,
  createSequentialExerciseEvents,
} from "./exerciseUtils";
import type { BassNoteEvent } from "../types/music";

const eighthNoteMotif: readonly Omit<BassNoteEvent, "id" | "startBeat">[] = [
  { string: "E", fret: 3, durationBeats: 0.5, midiNote: 31 },
  { string: "A", fret: 2, durationBeats: 0.5, midiNote: 35 },
];

describe("exerciseUtils", () => {
  it("conserve le placement sur les temps entiers pour les exercices de grille", () => {
    const events = createExerciseEvents("grid", eighthNoteMotif, 4);

    expect(events.map((event) => event.startBeat)).toEqual([0, 1, 2, 3]);
  });

  it("enchaîne les motifs selon la durée réelle des notes", () => {
    const events = createSequentialExerciseEvents("seq", eighthNoteMotif, 4);

    expect(events.map((event) => event.startBeat)).toEqual([
      0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5,
    ]);
    const lastEvent = events[events.length - 1];

    expect(lastEvent.startBeat).toBe(3.5);
    expect(lastEvent.startBeat + lastEvent.durationBeats).toBe(4);
  });

  it("utilise l'enchaînement séquentiel pour les exercices de motif", () => {
    const exercise = createPatternExercise("pattern", "Croches continues", 100, [
      ...eighthNoteMotif,
    ], 4);

    expect(exercise.events.map((event) => event.startBeat)).toEqual([
      0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5,
    ]);
  });
});
