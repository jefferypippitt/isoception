"use client";

// What every live figure shares, from the isoception skill. It needs @ui-sdk/core and @ui-sdk/react.
import { createChange, definePrimitive, elements, openAttrs, type ChangeDetails, type ChangeReason } from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";

type LiveFigureOptions = {
  /** Whether it comes apart. When it doesn't, it still names its parts. */
  opens?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, details: ChangeDetails) => void;
  /** The part that is lit up and named. */
  part?: string | null;
  defaultPart?: string | null;
  onPartChange?: (part: string | null, details: ChangeDetails) => void;
};

const partOf = (event: Event) =>
  (event.target as Element).closest("[data-part]")?.getAttribute("data-part") ?? null;

// A figure that opens under the pointer and names the part being pointed at.
// Tap, Enter, Escape and the arrow keys do the same without a mouse.
const liveFigure = definePrimitive({
  name: "live-figure",
  options: {
    opens: "boolean",
    open: "boolean",
    defaultOpen: "boolean",
    onOpenChange: "callback",
    part: "value",
    defaultPart: "value",
    onPartChange: "callback",
  },
  controlled: ["open", "part"],
  state: (options: LiveFigureOptions) => ({
    opens: options.opens ?? true,
    open: options.open ?? options.defaultOpen ?? false,
    part: options.part ?? options.defaultPart ?? null,
    pressed: null as string | null,
  }),
  sync: (options) => ({
    opens: options.opens ?? true,
    ...(options.open !== undefined && { open: options.open }),
    ...(options.part !== undefined && { part: options.part }),
  }),
  api: (context) => {
    const change = createChange(context);
    const get = () => context.store.get();
    // What the press about to arrive was made with. Empty for a key or a screen reader.
    let pointer = "";

    const setOpen = (open: boolean, reason: ChangeReason, event?: Event) => {
      if (get().opens && open !== get().open) change("open", open, { reason, event });
    };
    const setPart = (part: string | null, reason: ChangeReason, event?: Event) => {
      if (part !== get().part) change("part", part, { reason, event });
    };
    const close = (reason: ChangeReason, event?: Event) => {
      setPart(null, reason, event);
      setOpen(false, reason, event);
    };

    return {
      setOpen,
      setPart,
      close,
      point(event: PointerEvent) {
        if (event.pointerType === "touch") return;
        const part = partOf(event);
        if (part) setOpen(true, "trigger-hover", event);
        setPart(part, "item-hover", event);
      },
      down(event: PointerEvent) {
        pointer = event.pointerType;
        context.store.set({ pressed: partOf(event) });
      },
      release() {
        if (get().pressed) context.store.set({ pressed: null });
      },
      press(event?: Event) {
        const by = pointer;
        pointer = "";
        if (!by) {
          if (get().open) close("trigger-press", event);
          else setOpen(true, "trigger-press", event);
          return;
        }
        // a mouse has already opened it by pointing
        if (by !== "touch" || !event) return;
        const part = partOf(event);
        if (part && get().opens && !get().open) setOpen(true, "trigger-press", event);
        else if (part && part !== get().part) setPart(part, "item-press", event);
        else close("trigger-press", event);
      },
      key(event: KeyboardEvent) {
        pointer = "";
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (event.key === "Escape" && (get().open || get().part)) close("escape-key", event);
        else if (step) {
          const parts = elements<{ value: string }>(context, "part").map(({ props }) => props.value);
          const { part } = get();
          const from = part === null ? (step > 0 ? -1 : 0) : parts.indexOf(part);
          setOpen(true, "trigger-press", event);
          setPart(parts[(from + step + parts.length) % parts.length] ?? null, "list-navigation", event);
        } else return;
        event.preventDefault();
      },
    };
  },
  slots: (slot) => ({
    root: slot({
      // with nothing to open it is a picture, not a button
      role: (state) => (state.opens ? "button" : "img"),
      roles: ["button", "img"],
      focus: "tab-stop",
      attrs: (state) => ({
        tabindex: "0",
        ...(state.opens && { "aria-expanded": String(state.open), ...openAttrs(state.open) }),
      }),
      press: ({ api }, event) => api.press(event),
      on: {
        pointerover: (event, { api }) => api.point(event),
        pointerleave: (event, { api }) => {
          if (event.pointerType !== "touch") api.close("trigger-hover", event);
        },
        pointerdown: (event, { api }) => api.down(event),
        keydown: (event, { api }) => api.key(event),
        blur: (event, { api }) => api.close("focus-out", event),
      },
      // the pointer can be let go anywhere on the page
      bind: (_el, { api }) => {
        window.addEventListener("pointerup", api.release);
        window.addEventListener("pointercancel", api.release);
        return () => {
          window.removeEventListener("pointerup", api.release);
          window.removeEventListener("pointercancel", api.release);
        };
      },
    }),
    part: slot<{ value: string }>({
      props: { value: "key" },
      attrs: (state, { props }) => ({
        "data-part": props.value,
        "data-highlighted": state.part === props.value ? "" : undefined,
        "data-pressed": state.pressed === props.value ? "" : undefined,
      }),
    }),
    label: slot<{ value: string }>({
      props: { value: "key" },
      attrs: (state, { props }) => ({
        "data-highlighted": state.part === props.value ? "" : undefined,
      }),
    }),
  }),
});

const {
  Root: LiveFigure,
  Part: LiveFigurePart,
  Label: LiveFigureLabel,
} = createParts(liveFigure, { root: "svg", part: "g", label: "g" });

export { LiveFigure, LiveFigureLabel, LiveFigurePart, liveFigure, type LiveFigureOptions };
