import {
  type CSSProperties,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { BassExercise, ExerciseIndication } from "../../types/music";
import type { Handedness } from "../../types/music";
import "./ExerciseTicker.css";

interface ExerciseTickerProps {
  exercise: BassExercise;
  handedness: Handedness;
}

const TICKER_PIXELS_PER_SECOND = 52.27;
const MIN_TICKER_DURATION_SECONDS = 18;
const MIN_INITIAL_SCROLL_DURATION_SECONDS = 6;
const TICKER_START_DELAY_MS = 10_000;
const TICKER_LOOP_DELAY_MS = 3_000;
const MIN_SPEED_MULTIPLIER = 0.5;
const MAX_SPEED_MULTIPLIER = 3.5;

type TickerPhase = "idle" | "initial" | "waiting" | "loop";

export function ExerciseTicker({ exercise, handedness }: ExerciseTickerProps) {
  const containerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);
  const [tickerPhase, setTickerPhase] = useState<TickerPhase>("idle");
  const [isPaused, setIsPaused] = useState(false);
  const [isSpeedPanelOpen, setIsSpeedPanelOpen] = useState(false);
  const [speedPercent, setSpeedPercent] = useState(50);
  const [loopStartX, setLoopStartX] = useState(0);
  const [durationSeconds, setDurationSeconds] = useState(
    MIN_TICKER_DURATION_SECONDS,
  );
  const [initialDurationSeconds, setInitialDurationSeconds] = useState(
    MIN_INITIAL_SCROLL_DURATION_SECONDS,
  );
  const tickerText = useMemo(
    () => getExerciseTickerText(exercise, handedness),
    [exercise, handedness],
  );
  const speedMultiplier = getSpeedMultiplier(speedPercent);

  useLayoutEffect(() => {
    const updateDuration = () => {
      const containerWidth = containerRef.current?.offsetWidth ?? 0;
      const contentWidth = contentRef.current?.scrollWidth ?? 0;
      const pixelsPerSecond = TICKER_PIXELS_PER_SECOND * speedMultiplier;
      const travelDistance = containerWidth + contentWidth;
      const nextDuration = Math.max(
        MIN_TICKER_DURATION_SECONDS,
        travelDistance / pixelsPerSecond,
      );
      const nextInitialDuration = Math.max(
        MIN_INITIAL_SCROLL_DURATION_SECONDS,
        contentWidth / pixelsPerSecond,
      );

      setLoopStartX(containerWidth);
      setDurationSeconds(nextDuration);
      setInitialDurationSeconds(nextInitialDuration);
    };

    updateDuration();

    const resizeObserver = new ResizeObserver(updateDuration);

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    if (contentRef.current) {
      resizeObserver.observe(contentRef.current);
    }

    return () => resizeObserver.disconnect();
  }, [speedMultiplier, tickerText]);

  useEffect(() => {
    setTickerPhase("idle");
    setIsPaused(false);
    setIsSpeedPanelOpen(false);

    const timeoutId = window.setTimeout(() => {
      setTickerPhase("initial");
    }, TICKER_START_DELAY_MS);

    return () => window.clearTimeout(timeoutId);
  }, [tickerText]);

  useEffect(() => {
    if (tickerPhase !== "waiting") {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setTickerPhase("loop");
    }, TICKER_LOOP_DELAY_MS);

    return () => window.clearTimeout(timeoutId);
  }, [tickerPhase]);

  const toggleSpeedPanel = () => {
    const nextIsOpen = !isSpeedPanelOpen;

    setIsSpeedPanelOpen(nextIsOpen);
    setIsPaused(nextIsOpen);
  };

  const handleAnimationEnd = () => {
    if (tickerPhase === "initial" || tickerPhase === "loop") {
      setTickerPhase("waiting");
    }
  };

  return (
    <div className="exerciseTickerShell">
      <button
        type="button"
        className={[
          "exerciseTicker",
          tickerPhase === "initial" ? "initialScroll" : "",
          tickerPhase === "waiting" ? "waitingScroll" : "",
          tickerPhase === "loop" ? "loopScroll" : "",
          isPaused ? "paused" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        ref={containerRef}
        aria-label={`Indications pour l'exercice : ${exercise.title}`}
        aria-pressed={isPaused}
        onClick={toggleSpeedPanel}
        onAnimationEnd={handleAnimationEnd}
        style={
          {
            "--exercise-ticker-duration": `${durationSeconds}s`,
            "--exercise-ticker-initial-duration": `${initialDurationSeconds}s`,
            "--exercise-ticker-loop-start": `${loopStartX}px`,
          } as CSSProperties
        }
      >
        <span ref={contentRef}>{tickerText}</span>
      </button>

      {isSpeedPanelOpen ? (
        <div
          className="exerciseTickerSpeedPanel"
          onClick={(event) => event.stopPropagation()}
        >
          <label>
            <span>Vitesse de défilement</span>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={speedPercent}
              onChange={(event) =>
                setSpeedPercent(Number(event.currentTarget.value))
              }
            />
          </label>
          <strong>{speedPercent}%</strong>
        </div>
      ) : null}
    </div>
  );
}

function getSpeedMultiplier(speedPercent: number): number {
  return (
    MIN_SPEED_MULTIPLIER +
    (speedPercent / 100) * (MAX_SPEED_MULTIPLIER - MIN_SPEED_MULTIPLIER)
  );
}

export function getExerciseTickerText(
  exercise: BassExercise,
  handedness: Handedness,
): string {
  const orderedIndications = getOrderedIndications(exercise);

  if (orderedIndications.length === 0) {
    const fallbackText = exercise.subtitle
      ? `${exercise.title} ◆ ${exercise.subtitle}`
      : exercise.title;

    return adaptHandednessText(fallbackText, handedness);
  }

  const text = orderedIndications
    .map((indication) => `${indication.label} — ${indication.text}`)
    .join(" ◆ ");

  return adaptHandednessText(text, handedness);
}

function getOrderedIndications(exercise: BassExercise): ExerciseIndication[] {
  if (!exercise.indications || !exercise.indicationDisplayOrder) {
    return [];
  }

  return exercise.indicationDisplayOrder.flatMap((type) =>
    exercise.indications?.filter((indication) => indication.type === type) ?? [],
  );
}

function adaptHandednessText(text: string, handedness: Handedness): string {
  if (handedness === "right") {
    return text;
  }

  return text
    .replace(/main gauche/g, "__MAIN_GAUCHE__")
    .replace(/main droite/g, "main gauche")
    .replace(/__MAIN_GAUCHE__/g, "main droite")
    .replace(/Main gauche/g, "__MAIN_GAUCHE_CAP__")
    .replace(/Main droite/g, "Main gauche")
    .replace(/__MAIN_GAUCHE_CAP__/g, "Main droite")
    .replace(/MAIN GAUCHE/g, "__MAIN_GAUCHE_UP__")
    .replace(/MAIN DROITE/g, "MAIN GAUCHE")
    .replace(/__MAIN_GAUCHE_UP__/g, "MAIN DROITE");
}
