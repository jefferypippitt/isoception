"use client"

import { useEffect, useRef, useState } from "react"
import { LogoMark } from "@/components/layout/logo"
import { cn } from "@/lib/utils"

/**
 * The logo in liquid chrome, leaning toward the pointer. Its box is `frame`
 * logos across. The flat logo shows only when the chrome one can't.
 */
export function ChromeLogo({
  frame = 1.6,
  className,
}: {
  frame?: number
  className?: string
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [shown, setShown] = useState<"none" | "chrome" | "flat">("none")

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    let gone = false
    let dispose = () => {}
    // loaded here, so no other page downloads the renderer
    import("./renderer")
      .then(async ({ createRenderer }) => {
        if (gone) return
        const renderer = createRenderer({ canvas, container, frame })
        dispose = renderer.dispose
        await renderer.ready
        if (!gone) setShown("chrome")
      })
      .catch((error: unknown) => {
        if (gone) return
        console.warn(
          "The chrome logo could not start, so the flat one shows.",
          error
        )
        setShown("flat")
      })
    return () => {
      gone = true
      dispose()
    }
  }, [frame])

  return (
    <div
      ref={containerRef}
      aria-hidden
      className={cn(
        "@container-size relative size-full overflow-hidden bg-background",
        className
      )}
    >
      {/* the same size as the drawn one, which fills 960 of the mask's 1024 px */}
      <div
        className="absolute inset-0 m-auto w-fit"
        style={{ height: `${93.75 / frame}cqmin` }}
      >
        <LogoMark
          className={cn(
            "h-full w-auto text-foreground",
            shown !== "flat" && "invisible"
          )}
        />
      </div>
      <canvas
        ref={canvasRef}
        className={cn(
          "absolute inset-0 size-full",
          shown !== "chrome" && "invisible"
        )}
      />
    </div>
  )
}
