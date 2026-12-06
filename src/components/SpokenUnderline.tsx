import { useEffect, useRef, useState, type RefObject } from "react";
import timingData from "../voice/wordTimings.json";

type Timing = { w: string; start: number };
const timings = timingData.words as Timing[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Start time for each underlinable word, matched in order against the transcript. Voiced words that have no
 *  underlinable counterpart (the micro-interaction words) are skipped; a word with no match stays null. */
function matchStarts(words: HTMLElement[]): (number | null)[] {
  let t = 0;
  return words.map((el) => {
    const want = norm(el.textContent ?? "");
    for (let k = t; k < Math.min(t + 5, timings.length); k++) {
      if (norm(timings[k].w) === want) {
        t = k + 1;
        return timings[k].start;
      }
    }
    return null;
  });
}

/** Placeholder pacing until the underline is tuned to the voice: seconds each word is held. */
const SECONDS_PER_WORD = 0.32;

/** Splits text into words the underline can sit under. Words in a micro-interaction (name, natural, computers) are not wrapped, so the line skips them. */
export function Words({ children }: { children: string }) {
  return (
    <>
      {children.split(/\s+/).filter(Boolean).map((word, i) => (
        <span key={i}>
          <span data-w>{word}</span>{" "}
        </span>
      ))}
    </>
  );
}

type Line = { x: number; y: number; w: number; leaving: boolean };
const ERASE_MS = 300;

/** A curly line in the binary color that slides from word to word of `container` while `speaking`. It draws
 *  itself in under the first word and erases itself after the last one (or when the sound stops). */
export function SpokenUnderline({ container, speaking, audio }: { container: RefObject<HTMLElement | null>; speaking: boolean; audio: HTMLAudioElement | null }) {
  const [line, setLine] = useState<Line | null>(null);
  const [run, setRun] = useState(0);
  const start = useRef(0);

  useEffect(() => {
    const root = container.current;
    let gone = 0;
    // Keeps the line where it is while it erases, then removes it.
    const finish = () => {
      setLine((prev) => (prev && !prev.leaving ? { ...prev, leaving: true } : prev));
      gone = window.setTimeout(() => setLine((prev) => (prev?.leaving ? null : prev)), ERASE_MS + 50);
    };
    if (!speaking || !root) {
      finish();
      return () => window.clearTimeout(gone);
    }
    setRun((n) => n + 1);
    start.current = performance.now();
    let raf = 0;
    let last = -1;
    const words = Array.from(root.querySelectorAll<HTMLElement>("[data-w]"));
    const starts = timings.length && audio ? matchStarts(words) : null;
    const tick = () => {
      let i: number;
      if (starts && audio) {
        i = -1;
        for (let k = 0; k < starts.length; k++) if (starts[k] != null && starts[k]! <= audio.currentTime) i = k;
        if (i < 0) i = last;
      } else {
        i = Math.floor((performance.now() - start.current) / 1000 / SECONDS_PER_WORD);
      }
      if (i >= 0 && i !== last && i < words.length) {
        last = i;
        const r = words[i].getBoundingClientRect();
        const c = root.getBoundingClientRect();
        setLine({ x: r.left - c.left, y: r.bottom - c.top, w: r.width, leaving: false });
      } else if (i >= words.length && last !== -2) {
        last = -2;
        window.clearTimeout(gone);
        finish();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(gone);
      finish();
    };
  }, [speaking, container, audio]);

  if (!line) return null;
  return (
    <span
      key={run}
      aria-hidden
      className="spoken-line"
      data-leaving={line.leaving || undefined}
      style={{ transform: `translate(${line.x}px, ${line.y}px)`, width: line.w }}
    />
  );
}
