"use client";
import { useEffect, useRef, useState } from "react";
import { sharedScore } from "../../Home/hooks/score";
import { Score } from "../../Home/types/home.types";
import { SOUND_KEY } from "../../../lib/story";
import { PlayerState } from "../types/common.types";

const usePlayer = (active: boolean): PlayerState => {
  const score = useRef<Score | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    if (!active) return;
    const made = sharedScore();
    made.setScene(2);
    score.current = made;
    const wanted = window.sessionStorage.getItem(SOUND_KEY) === "on";
    if (wanted) {
      made.setMuted(false);
      made.setPlaying(true);
      made.unlock();
      setPlaying(true);
      setMuted(false);
    } else {
      made.setPlaying(false);
      setPlaying(false);
    }
    let frame = 0;
    let seen = -1;
    const tick = () => {
      const now = Math.floor(made.beats());
      if (now !== seen) {
        seen = now;
        setBeat(now);
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frame);
      score.current = null;
    };
  }, [active]);

  const toggle = () => {
    const made = score.current;
    if (!made) return;
    const next = !playing;
    if (next) {
      made.setMuted(false);
      setMuted(false);
    }
    made.setPlaying(next);
    if (next) made.unlock();
    window.sessionStorage.setItem(SOUND_KEY, next ? "on" : "off");
    setPlaying(next);
  };

  const mute = () => {
    const made = score.current;
    if (!made) return;
    made.setMuted(!muted);
    setMuted(!muted);
  };

  return { playing, muted, beat, toggle, mute };
};

export default usePlayer;
