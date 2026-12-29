// The drawing that belongs to one part of a page: it takes its numbers from the same words as the text beside it. Nothing where a part has none.
import * as React from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"
import { NeoflixFrame } from "./NeoflixFrame.tsx"

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 640
 */
export default function NeoflixFigure(props: { page: string; part: number; unit: number; style?: React.CSSProperties }) {
    const { page = "the-room", part = 0, unit = -1, style } = props
    const still = useIsStaticRenderer()
    if (part < 0 && unit < 0) return null
    return <NeoflixFrame what="figure" still={still} flows style={style} given={{ page, part, unit }} />
}

addPropertyControls(NeoflixFigure, {
    page: { type: ControlType.String, title: "Page", defaultValue: "the-room" },
    part: { type: ControlType.Number, title: "Part", defaultValue: 0, min: -1, max: 40, step: 1, displayStepper: true },
    unit: { type: ControlType.Number, title: "Unit", defaultValue: -1, min: -1, max: 3, step: 1, displayStepper: true, description: "Of the eight questions: the small picture of one unit's answer (0 to 3)" },
})
