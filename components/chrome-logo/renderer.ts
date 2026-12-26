// Adapted from the "Chrome Logo" example of vgpu (MIT, see LICENSE).
import { clock, frameLoop, init, surface, type Gpu } from "vgpu"

import {
  DEFAULT_CONTROLS,
  STUDIO_HDRI_URL,
  createChromeLogo,
  createHdriTexture,
  createMotion,
  renderChromeLogo,
  stepMotion,
  type PageColors,
} from "./pipeline"

export interface RendererOptions {
  readonly canvas: HTMLCanvasElement
  /** Its background is the page color. */
  readonly container: HTMLElement
  /** The short side of the canvas, in logos. */
  readonly frame: number
  /** Called once, when the canvas has something on it. */
  readonly onFirstFrame: () => void
}

export function createRenderer({
  canvas,
  container,
  frame,
  onFirstFrame,
}: RendererOptions) {
  let disposed = false
  let failed = false
  let gpu: Gpu | undefined
  let loop: { stop(): void } | undefined
  const cleanups: (() => void)[] = []
  const abort = new AbortController()

  let page = readPage(container)
  const motion = createMotion()
  const pointer: [number, number] = [0, 0]
  let elapsed = 0

  const dispose = () => {
    if (disposed) return
    disposed = true
    abort.abort()
    const failures: unknown[] = []
    for (const cleanup of [
      ...cleanups,
      () => loop?.stop(),
      () => gpu?.dispose(),
    ]) {
      try {
        cleanup()
      } catch (error) {
        failures.push(error)
      }
    }
    if (failures.length) throw failures[0]
  }

  const fail = (error: unknown): never => {
    failed = true
    try {
      dispose()
    } catch {
      // Teardown must not replace the live or initialization failure.
    }
    throw error
  }

  const listen = <K extends keyof HTMLElementEventMap>(
    element: HTMLElement,
    type: K,
    listener: (event: HTMLElementEventMap[K]) => void
  ) => {
    element.addEventListener(type, listener)
    cleanups.push(() => element.removeEventListener(type, listener))
  }

  const initialize = async () => {
    if (disposed) return
    // The HDRI downloads while the device initializes.
    const hdriImage = loadHdri(abort.signal)
    hdriImage.catch(() => undefined)
    const nextGpu = await init()
    gpu = nextGpu
    if (disposed) {
      try {
        nextGpu.dispose()
      } catch {
        // Intentional stale cleanup is quiet.
      }
      return
    }

    const bitmap = await hdriImage
    if (disposed) {
      bitmap.close()
      return
    }
    const hdri = createHdriTexture(nextGpu, bitmap.width, bitmap.height)
    nextGpu.gpu.queue.copyExternalImageToTexture(
      { source: bitmap },
      { texture: hdri, premultipliedAlpha: false },
      [bitmap.width, bitmap.height]
    )
    bitmap.close()

    // Always 2 or more: the thin gaps between the faces stair-step at 1.
    const output = surface(nextGpu, canvas, { dpr: [2, 2] })
    const burst = createChromeLogo(nextGpu, hdri)
    await burst.march.compile({ colors: [output.format] })
    await nextGpu.settled()
    if (disposed) return
    hdri.destroy()

    // Like the site, the logo turns toward the pointer, measured from its own
    // centre and softened with tanh; touch input is ignored.
    listen(document.documentElement, "pointermove", (event) => {
      if (event.pointerType === "touch") return
      const rect = container.getBoundingClientRect()
      const span = Math.max(
        1,
        (Math.min(rect.width, rect.height) * 0.85) / frame
      )
      pointer[0] = Math.tanh(
        (event.clientX - rect.left - rect.width / 2) / span
      )
      pointer[1] = Math.tanh(
        (event.clientY - rect.top - rect.height / 2) / span
      )
    })
    listen(document.documentElement, "pointerleave", () => {
      pointer[0] = 0
      pointer[1] = 0
    })

    // Reduced motion drops the idle sway and the liquid ripples.
    const query =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : undefined
    let reducedMotion = query?.matches ?? false
    if (query) {
      const onChange = (event: MediaQueryListEvent) => {
        reducedMotion = event.matches
      }
      query.addEventListener("change", onChange)
      cleanups.push(() => query.removeEventListener("change", onChange))
    }

    // The theme is a class on the html element.
    const theme = new MutationObserver(() => {
      page = readPage(container)
    })
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    })
    cleanups.push(() => theme.disconnect())

    const time = clock(nextGpu)
    let previous = time.time
    let drawn = false
    const start = () =>
      frameLoop(nextGpu, (currentFrame) => {
        if (disposed) return
        try {
          const dt = Math.min(Math.max(time.time - previous, 0), 0.05)
          previous = time.time
          if (!reducedMotion) elapsed += dt
          stepMotion(
            motion,
            pointer,
            DEFAULT_CONTROLS,
            dt,
            elapsed,
            !reducedMotion
          )
          renderChromeLogo(currentFrame, burst, output, {
            frame,
            controls: DEFAULT_CONTROLS,
            motion,
            page,
            time: elapsed,
          })
          if (!drawn) {
            drawn = true
            onFirstFrame()
          }
        } catch (error) {
          fail(error)
        }
      })

    // Draw only while it is on screen.
    const seen = new IntersectionObserver(([entry]) => {
      if (disposed) return
      if (entry.isIntersecting) loop ??= start()
      else {
        loop?.stop()
        loop = undefined
      }
    })
    seen.observe(canvas)
    cleanups.push(() => seen.disconnect())
  }

  const ready = initialize().catch((error: unknown) => {
    if (disposed && !failed) return
    fail(error)
  })

  return { ready, dispose }
}

/** Raw channel values: the HDRI stores its exponent in alpha. */
async function loadHdri(signal: AbortSignal): Promise<ImageBitmap> {
  const response = await fetch(STUDIO_HDRI_URL, { signal })
  if (!response.ok)
    throw new Error(
      `Failed to load ${STUDIO_HDRI_URL}: HTTP ${response.status}`
    )
  return createImageBitmap(await response.blob(), {
    colorSpaceConversion: "none",
    premultiplyAlpha: "none",
  })
}

/** The background as the browser paints it, whatever color format the theme is written in. */
function readPage(element: HTMLElement): PageColors {
  const pixel = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true })
  if (!pixel) return { backdrop: [1, 1, 1] }
  pixel.fillStyle = getComputedStyle(element).backgroundColor
  pixel.fillRect(0, 0, 1, 1)
  const [r, g, b] = pixel.getImageData(0, 0, 1, 1).data
  return { backdrop: [r / 255, g / 255, b / 255] }
}
