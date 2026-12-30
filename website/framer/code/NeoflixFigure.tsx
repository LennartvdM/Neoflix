// The drawing that belongs to one part of a page: it takes its numbers from the same words as the text beside it. Nothing where a part has none.
import * as React from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"
import { NeoflixFrame } from "./NeoflixFrame.tsx"
import { lookControls, lookFrom } from "./engine/look.tsx"

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 640
 */
export default function NeoflixFigure(props: any) {
    const { page = "the-room", part = 0, unit = -1, style } = props
    const still = useIsStaticRenderer()
    if (part < 0 && unit < 0) return null
    // On the canvas nothing runs: there it says what will stand here.
    if (still) return <div style={{ ...style, boxSizing: "border-box", width: "100%", minHeight: unit < 0 ? 160 : 70, display: "grid", placeItems: "center", borderRadius: 14, border: "1px dashed #aebbdb", background: "rgba(195, 208, 234, 0.25)", color: "#454a6c", font: "500 13px Inter, sans-serif" }}>Drawing</div>
    return <NeoflixFrame what="figure" still={still} flows style={style} given={{ page, part, unit, look: lookFrom(props) }} />
}

addPropertyControls(NeoflixFigure, {
    page: { type: ControlType.String, title: "Page", defaultValue: "the-room" },
    part: { type: ControlType.Number, title: "Part", defaultValue: 0, min: -1, max: 40, step: 1, displayStepper: true },
    unit: { type: ControlType.Number, title: "Unit", defaultValue: -1, min: -1, max: 3, step: 1, displayStepper: true, description: "Of the eight questions: the small picture of one unit's answer (0 to 3)" },
    ...lookControls(ControlType),
})
