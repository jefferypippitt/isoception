// Written by the isoception skill from iphone-duo.fold. Change that, then run fold.ts again.
"use client";

import { FoldFigure, type FoldFigureProps } from "../lib/fold-figure";
import figure from "../lib/figures/iphone-duo.fold";

export const IphoneDuo = (props: FoldFigureProps) => <FoldFigure figure={figure} {...props} />;
