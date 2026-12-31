// Written by the isoception skill from game-boy-advance-sp.fold. Change that, then run fold.ts again.
"use client";

import { FoldFigure, type FoldFigureProps } from "../lib/fold-figure";
import figure from "../lib/figures/game-boy-advance-sp.fold";

export const GameBoyAdvanceSp = (props: FoldFigureProps) => <FoldFigure figure={figure} {...props} />;
