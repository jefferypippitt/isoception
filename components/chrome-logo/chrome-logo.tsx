"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import stillDark from "./still-dark.webp"
import stillLight from "./still-light.webp"

/** The short side of the box, in logos. The stills were taken at this value, so take them again if it changes. */
const FRAME = 0.95

/**
 * The logo in liquid chrome, leaning toward the pointer. A still of its first
 * frame comes with the page, and stays where the live one can't run.
 */
export function ChromeLogo({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container || !("gpu" in navigator)) return

    let gone = false
    let dispose = () => {}
    // loaded here, so no other page downloads the renderer
    import("./renderer")
      .then(({ createRenderer }) => {
        if (gone) return
        const renderer = createRenderer({
          canvas,
          container,
          frame: FRAME,
          onFirstFrame: () => setReady(true),
        })
        dispose = renderer.dispose
        return renderer.ready
      })
      .catch((error: unknown) => {
        if (!gone) console.warn("The live chrome logo could not start.", error)
      })
    return () => {
      gone = true
      dispose()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden
      className={cn(
        "relative h-34 w-28 overflow-hidden bg-background",
        className
      )}
    >
      <Image
        src={stillLight}
        alt=""
        loading="eager"
        unoptimized
        className="absolute inset-0 size-full dark:hidden"
      />
      <Image
        src={stillDark}
        alt=""
        loading="eager"
        unoptimized
        className="absolute inset-0 hidden size-full dark:block"
      />
      <canvas
        ref={canvasRef}
        className={cn("absolute inset-0 size-full", !ready && "invisible")}
      />
    </div>
  )
}
