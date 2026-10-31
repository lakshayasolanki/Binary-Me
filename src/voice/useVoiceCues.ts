import { useEffect, useState } from "react";
import cueData from "./cues.json";
import interactions from "./interactions.json";

// `end` is optional: without it the interaction is held for its `hold` seconds, then released.
type Cue = { start: number; end?: number };
const cues = cueData.cues as Record<string, Cue>;
const endOf = (id: string) => cues[id].end ?? cues[id].start + (interactions as Record<string, { hold: number }>)[id].hold;

/** Ids of the interactions whose cue window (start to end, or start plus hold) contains the audio's current time. Empty while `audio` is null
 *  or paused; checks every frame so a cue lands within one frame of its timestamp. */
export function useVoiceCues(audio: HTMLAudioElement | null, playing: boolean) {
  const [active, setActive] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    if (!audio || !playing) {
      setActive((prev) => (prev.size ? new Set() : prev));
      return;
    }
    let raf = 0;
    const tick = () => {
      const t = audio.currentTime;
      const next = Object.keys(cues).filter((id) => t >= cues[id].start && t < endOf(id));
      setActive((prev) => (prev.size === next.length && next.every((id) => prev.has(id)) ? prev : new Set(next)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [audio, playing]);

  return active;
}

/** Plays a host's hover interaction without a pointer: icons that listen for pointerenter/leave get the event,
 *  and CSS that keys off `data-active` switches on. */
export function driveHost(selector: string, on: boolean) {
  const host = document.querySelector<HTMLElement>(selector);
  if (!host) return;
  host.toggleAttribute("data-voice", on);
  if (on) host.setAttribute("data-active", "true");
  else host.removeAttribute("data-active");
  host.dispatchEvent(new PointerEvent(on ? "pointerenter" : "pointerleave", { pointerType: "mouse" }));
}
