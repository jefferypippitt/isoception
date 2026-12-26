"use client";

import { Volume1, Volume2, VolumeX } from "lucide-react";
import { useState } from "react";
import { Wooting80hePlus } from "@/components/isoception/figures/wooting-80he-plus";
import { FigureAudio } from "@/components/isoception/lib/audio-figure";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Tooltip } from "@/components/ui/tooltip";

const START = 80;

/** The keyboard from the gallery. With `audio` it can be heard, and has a volume slider and a button to mute it. */
export function Keyboard({ audio, className }: { audio: boolean; className?: string }) {
  const [volume, setVolume] = useState(START);
  // picking the audio card is asking for sound, so it starts on
  const [muted, setMuted] = useState(false);
  const silent = muted || volume === 0;
  const Speaker = silent ? VolumeX : volume < 50 ? Volume1 : Volume2;

  const toggle = () => {
    // turned all the way down, there would be nothing to hear
    if (volume === 0) setVolume(START);
    setMuted(!silent);
  };

  return (
    <>
      <FigureAudio on={audio && !silent} volume={volume}>
        <Wooting80hePlus className={className} />
      </FigureAudio>
      {audio && (
        <div className="absolute top-8 right-4 flex items-end gap-1">
          <Slider
            size="compact"
            className="mb-0 w-28"
            label="Volume"
            valuePosition="tooltip"
            value={muted ? 0 : volume}
            onChange={(next) => {
              setVolume(next as number);
              setMuted(false);
            }}
          />
          <Tooltip content={silent ? "Unmute" : "Mute"} side="bottom">
            <Button variant="ghost" size="icon" aria-label="Sound" aria-pressed={!silent} onClick={toggle}>
              <Speaker />
            </Button>
          </Tooltip>
        </div>
      )}
    </>
  );
}
