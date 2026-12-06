import { useEffect, useRef, useState } from "react";
import voiceUrl from "../assets/audio/knowledge-park.m4a";
import { SpeakingIcon } from "./SpeakingIcon";
import { useAnimating } from "./useAnimating";
import { useVoiceCues } from "../voice/useVoiceCues";

/** Speaking-profile button that plays the voice clip when turned on and flips back to muted when the clip
 *  finishes or the button is pressed again. */
export function SoundToggle({ onChange, onVoice, onAudio }: { onChange?: (on: boolean) => void; onVoice?: (active: ReadonlySet<string>) => void; onAudio?: (audio: HTMLAudioElement | null) => void }) {
  const [on, setOn] = useState(false);
  const [animating, animate] = useAnimating();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioEl, setAudioEl] = useState<HTMLAudioElement | null>(null);
  const voice = useVoiceCues(audioEl, on);

  // Tells the page which micro-interactions the voice is on right now.
  useEffect(() => onVoice?.(voice), [voice, onVoice]);
  useEffect(() => onAudio?.(audioEl), [audioEl, onAudio]);

  useEffect(() => {
    const audio = new Audio(voiceUrl);
    audio.preload = "auto";
    const stop = () => {
      setOn(false);
      onChange?.(false);
    };
    audio.addEventListener("ended", stop);
    audioRef.current = audio;
    setAudioEl(audio);
    return () => {
      audio.removeEventListener("ended", stop);
      audio.pause();
      audioRef.current = null;
      setAudioEl(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    const next = !on;
    animate();
    setOn(next);
    onChange?.(next);
    if (!audio) return;
    if (next) {
      audio.currentTime = 0;
      audio.play().catch(() => {
        setOn(false);
        onChange?.(false);
      });
    } else {
      audio.pause();
    }
  };

  return (
    <button
      type="button"
      data-animating={animating}
      onClick={toggle}
      data-on={on}
      className="icon-btn flex h-[18px] items-center"
      aria-label={on ? "Mute sound" : "Turn sound on"}
      aria-pressed={on}
      title={on ? "Sound on" : "Sound off"}
    >
      <SpeakingIcon className="size-[18px]" muted={!on} />
    </button>
  );
}
