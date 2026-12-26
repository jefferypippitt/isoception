"use client";

// What every figure with sound shares, from the isoception skill. It needs React and nothing else.
// The sounds are made in the browser: there are no audio files. Change the numbers in makeSounds to change them.
import { createElement, useEffect, useRef, useState, type ReactNode } from "react";

type Sound = "clicky" | "soft";
type Hit = {
  // 1 is the smallest key. A wide one sounds a little lower.
  size: number;
  // -1 is the left end of the figure, 1 the right
  pan: number;
};

// Two of a kind closer together than this, in seconds, are one: a sweep across the keys shouldn't be a roar.
const GAP = 0.03;
// How far the knob turns between two ticks, out of 100.
const NOTCH = 4;

// Ears hear loudness on a curve, so halfway along has to be less than half.
const loudness = (volume: number) => (Math.min(100, Math.max(0, volume)) / 100) ** 2;

function makeSounds(context: AudioContext, sound: Sound, volume: number) {
  // evens out many keys at once
  const out = new DynamicsCompressorNode(context, { threshold: -14, ratio: 6, attack: 0.001, release: 0.08 });
  const level = new GainNode(context, { gain: loudness(volume) });
  out.connect(level).connect(context.destination);

  const noise = context.createBuffer(1, context.sampleRate / 2, context.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  // starts at once and dies away, in about "decay" seconds
  const fade = (at: number, volume: number, decay: number) => {
    const node = new GainNode(context, { gain: 0 });
    node.gain.setValueAtTime(0, at);
    node.gain.linearRampToValueAtTime(volume, at + 0.0008);
    node.gain.exponentialRampToValueAtTime(0.0001, at + decay);
    return node;
  };
  // noise around one pitch. A higher "q" is closer to a note.
  const burst = (to: AudioNode, at: number, frequency: number, q: number, volume: number, decay: number) => {
    const source = new AudioBufferSourceNode(context, { buffer: noise });
    source
      .connect(new BiquadFilterNode(context, { type: "bandpass", frequency, Q: q }))
      .connect(fade(at, volume, decay))
      .connect(to);
    source.start(at, Math.random() * 0.3, decay);
  };
  const tone = (to: AudioNode, at: number, frequency: number, volume: number, decay: number) => {
    const source = new OscillatorNode(context, { frequency });
    source.connect(fade(at, volume, decay)).connect(to);
    source.start(at);
    source.stop(at + decay);
  };
  const place = (pan: number) => {
    const node = new StereoPannerNode(context, { pan: pan * 0.4 });
    node.connect(out);
    return node;
  };
  // no two are quite the same
  const vary = (by: number) => 1 - by / 2 + Math.random() * by;
  // the click inside a clicky switch: the same whatever the size of its key
  const snap = (to: AudioNode, at: number, volume: number) => {
    const p = vary(0.06);
    burst(to, at, 6800 * p, 0.7, 1.1 * volume, 0.006);
    burst(to, at, 4300 * p, 5, 1.3 * volume, 0.016);
    tone(to, at, 4300 * p, 0.09 * volume, 0.011);
  };

  return {
    // eased, or it crackles while a slider moves
    setVolume: (next: number) => void level.gain.setTargetAtTime(loudness(next), context.currentTime, 0.015),
    down({ size, pan }: Hit) {
      const to = place(pan), p = size ** -0.2 * vary(0.1);
      let at = context.currentTime;
      if (sound === "clicky") {
        snap(to, at, 1);
        at += 0.012 * vary(0.3);
      }
      // the key landing. Nothing here is under 1000 Hz: that is what makes a key sound like a drum.
      burst(to, at, 2500 * p, 1.1, 0.5, 0.02);
      burst(to, at, 1500 * p, 1.6, 0.22, 0.024);
    },
    up({ size, pan }: Hit) {
      const to = place(pan), at = context.currentTime;
      if (sound === "clicky") snap(to, at, 0.55);
      burst(to, at + 0.008, 3000 * size ** -0.2 * vary(0.1), 1.2, 0.2, 0.014);
    },
    // one notch of the knob
    tick({ pan }: Hit) {
      const to = place(pan), at = context.currentTime;
      burst(to, at, 5200, 1.6, 0.3, 0.007);
      tone(to, at, 1450, 0.07, 0.012);
    },
    // the knob, pushed
    press({ pan }: Hit) {
      const to = place(pan), at = context.currentTime;
      burst(to, at, 2300, 1.2, 0.6, 0.02);
      burst(to, at, 1200, 1.5, 0.3, 0.03);
    },
  };
}

// Gives the figure inside "box" its sound, until stop() is called. FigureAudio does this for you.
function playFigure(box: Element, sound: Sound = "clicky", volume = 80) {
  const context = new AudioContext({ latencyHint: "interactive" });
  const sounds = makeSounds(context, sound, volume);
  const listening = new AbortController();
  const on = { signal: listening.signal };

  // a browser keeps a page silent until someone clicks, taps or types on it
  const wake = () => void (context.state === "suspended" && context.resume());
  for (const type of ["pointerup", "keydown"]) window.addEventListener(type, wake, on);

  const last: Record<string, number> = {};
  const play = (kind: "down" | "up" | "tick" | "press", hit: Hit) => {
    const now = context.currentTime;
    if (context.state !== "running" || now - (last[kind] ?? -1) < GAP) return;
    last[kind] = now;
    sounds[kind](hit);
  };

  const keyAt = (target: EventTarget | null) => (target instanceof Element ? target.closest(".iso-key") : null);
  const widthOf = (el: Element) => el.getBoundingClientRect().width;
  const hitOf = (el: Element): Hit => {
    const all = (el.closest("svg") ?? box).getBoundingClientRect(), own = el.getBoundingClientRect();
    const smallest = Math.min(...Array.from(box.querySelectorAll(".iso-key"), widthOf));
    return {
      size: Math.max(1, own.width / smallest) || 1,
      pan: Math.max(-1, Math.min(1, ((own.left + own.width / 2 - all.left) / all.width) * 2 - 1)) || 0,
    };
  };

  // A key goes down when a mouse is over it, or a finger is on it. The sound follows the same moments.
  const hover = (kind: "down" | "up") => (event: Event) => {
    const { target, relatedTarget, pointerType } = event as PointerEvent, key = keyAt(target);
    if (key && pointerType !== "touch" && key !== keyAt(relatedTarget)) play(kind, hitOf(key));
  };
  const finger = (kind: "down" | "up") => (event: Event) => {
    const { target, pointerType } = event as PointerEvent, key = keyAt(target);
    // under a mouse the key is down already, so a click has nothing left to press
    if (key && pointerType === "touch") play(kind, hitOf(key));
  };
  box.addEventListener("pointerover", hover("down"), on);
  box.addEventListener("pointerout", hover("up"), on);
  box.addEventListener("pointerdown", finger("down"), on);
  box.addEventListener("pointerup", finger("up"), on);
  box.addEventListener("pointercancel", finger("up"), on);

  // The knob says where it is, and whether its lights are on, to screen readers. That is all this needs.
  const read = (knob: Element) => ({
    notch: Math.round(Number(knob.getAttribute("aria-valuenow")) / NOTCH),
    dark: /lights off/.test(knob.getAttribute("aria-valuetext") ?? ""),
  });
  const knob = box.querySelector("[role=slider]");
  const watch = new MutationObserver(() => {
    if (!knob) return;
    const now = read(knob);
    if (now.dark !== was?.dark) play("press", hitOf(knob));
    else if (now.notch !== was.notch) play("tick", hitOf(knob));
    was = now;
  });
  let was = knob && read(knob);
  if (knob) watch.observe(knob, { attributeFilter: ["aria-valuenow", "aria-valuetext"] });

  return {
    setVolume: sounds.setVolume,
    stop() {
      listening.abort();
      watch.disconnect();
      void context.close();
    },
  };
}

type FigureAudioProps = {
  // Whether it can be heard. Keep it off until someone asks for sound.
  on: boolean;
  // From 0 to 100.
  volume?: number;
  // "clicky" is a key with a click in it. "soft" is one without, and suits buttons.
  sound?: Sound;
  children: ReactNode;
};

// Put it around a figure that has keys or a knob.
function FigureAudio({ on, volume = 80, sound = "clicky", children }: FigureAudioProps) {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const playing = useRef<ReturnType<typeof playFigure>>(null);
  useEffect(() => {
    if (!on || !box) return;
    const figure = playFigure(box, sound, 0);
    playing.current = figure;
    return () => {
      playing.current = null;
      figure.stop();
    };
  }, [on, box, sound]);
  // on its own, so moving a slider doesn't start the sound again
  useEffect(() => playing.current?.setVolume(volume), [on, box, sound, volume]);
  return createElement("div", { ref: setBox, style: { display: "contents" } }, children);
}

export { FigureAudio, playFigure, type FigureAudioProps };
