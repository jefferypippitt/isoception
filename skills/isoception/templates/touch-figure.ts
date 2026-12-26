"use client";

// What every figure with a knob shares, from the isoception skill. It needs @ui-sdk/core and @ui-sdk/react.
import { bindDrag, createChange, css, definePrimitive, dragThreshold, type ChangeDetails, type ChangeReason } from "@ui-sdk/core";
import { clamp, stepBy, stepFromKey } from "@ui-sdk/core/number";
import { createParts } from "@ui-sdk/react/primitive";

type TouchFigureOptions = {
  /** How far the knob is turned, from 0 to 100. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number, details: ChangeDetails) => void;
  /** Whether its lights are on. Pressing the knob switches them. */
  lit?: boolean;
  defaultLit?: boolean;
  onLitChange?: (lit: boolean, details: ChangeDetails) => void;
};

const RANGE = { min: 0, max: 100, step: 5, largeStep: 20 };

// Where the pointer is around the knob, in degrees, as if you looked straight down on it.
const angleOn = (el: Element, x: number, y: number) => {
  const box = (el.querySelector(".iso-turns") ?? el).getBoundingClientRect();
  const across = x - (box.left + box.width / 2);
  const down = (y - (box.top + box.height / 2)) * Math.sqrt(3);
  return (Math.atan2(down - across, down + across) * 180) / Math.PI;
};

const touchFigure = definePrimitive({
  name: "touch-figure",
  options: {
    value: "value",
    defaultValue: "value",
    onValueChange: "callback",
    lit: "boolean",
    defaultLit: "boolean",
    onLitChange: "callback",
  },
  controlled: ["value", "lit"],
  state: (options: TouchFigureOptions) => ({
    value: clamp(options.value ?? options.defaultValue ?? 60, RANGE.min, RANGE.max),
    lit: options.lit ?? options.defaultLit ?? true,
    pressed: false,
  }),
  sync: (options) => ({
    ...(options.value !== undefined && { value: clamp(options.value, RANGE.min, RANGE.max) }),
    ...(options.lit !== undefined && { lit: options.lit }),
  }),
  api: (context) => {
    const change = createChange(context);
    const get = () => context.store.get();
    let stop = () => {};
    context.onDestroy(() => stop());

    const setValue = (value: number, reason: ChangeReason, event?: Event) => {
      if (value !== get().value) change("value", value, { reason, event });
    };
    const setLit = (lit: boolean, reason: ChangeReason, event?: Event) => {
      if (lit !== get().lit) change("lit", lit, { reason, event });
    };
    const release = () => context.store.set({ pressed: false });

    return {
      setValue,
      setLit,
      toggle: (event?: Event) => setLit(!get().lit, "trigger-press", event),
      grab(el: HTMLElement, event: PointerEvent, sweep: number) {
        if (event.button !== 0) return;
        stop();
        let last = angleOn(el, event.clientX, event.clientY);
        let turned = get().value;
        context.store.set({ pressed: true });
        stop = bindDrag(el, event, {
          threshold: dragThreshold,
          onStart: release,
          onMove: ({ x, y, event: move }) => {
            const now = angleOn(el, x, y);
            const by = ((now - last + 540) % 360) - 180;
            last = now;
            turned = clamp(turned + (by / sweep) * 100, RANGE.min, RANGE.max);
            setValue(Math.round(turned), "drag", move);
          },
          onEnd: release,
        });
      },
      key(event: KeyboardEvent) {
        const move = stepFromKey(event);
        if (move) setValue(stepBy(get().value, move, RANGE), "step-key", event);
        else if (event.key === "Enter" || event.key === " ") setLit(!get().lit, "trigger-press", event);
        else return;
        event.preventDefault();
      },
    };
  },
  slots: (slot) => ({
    root: slot({
      role: "group",
      attrs: (state) => ({
        style: css({ "--_spin": String(state.value / 100), "--_level": state.lit ? String(state.value / 100) : "0" }),
      }),
    }),
    dial: slot<{ sweep: number }>({
      props: { sweep: "number" },
      role: "slider",
      focus: "tab-stop",
      keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End", "Enter", "Space"],
      attrs: (state) => ({
        tabindex: "0",
        "aria-valuemin": String(RANGE.min),
        "aria-valuemax": String(RANGE.max),
        "aria-valuenow": String(state.value),
        "aria-valuetext": `${state.value}%${state.lit ? "" : ", lights off"}`,
        "data-pressed": state.pressed ? "" : undefined,
      }),
      on: {
        pointerdown: (event, { api, el, props }) => {
          if (el) api.grab(el, event, props.sweep);
        },
        click: (event, { api }) => api.toggle(event),
        keydown: (event, { api }) => api.key(event),
      },
    }),
  }),
  agent: { actions: ["setValue", "setLit"] },
});

const { Root: TouchFigure, Dial: TouchFigureDial } = createParts(touchFigure, { root: "svg", dial: "g" });

export { TouchFigure, TouchFigureDial, touchFigure, type TouchFigureOptions };
