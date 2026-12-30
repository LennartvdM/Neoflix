// Looking something up in all the pages. The search itself is the engine's.
import * as React from "react"
import { useIsStaticRenderer } from "framer"
import { NeoflixFrame } from "./NeoflixFrame.tsx"

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 680
 */
export default function NeoflixLookup(props: { style?: React.CSSProperties }) {
    const { style } = props
    const still = useIsStaticRenderer()
    // On the canvas nothing runs: there it says what will stand here.
    if (still) return <div style={{ ...style, boxSizing: "border-box", width: "100%", minHeight: 118, display: "grid", placeItems: "center", borderRadius: 16, border: "1px dashed #aebbdb", background: "rgba(255, 255, 255, 0.6)", color: "#454a6c", font: "500 13px Inter, sans-serif" }}>Look something up</div>
    return <NeoflixFrame what="lookup" still={still} flows style={{ minHeight: 118, ...style }} />
}
