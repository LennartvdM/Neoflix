// The Neoflix story: a 3D cartoon one walks through, sixteen places and eight questions. Fills the window.
// The film itself is the engine (NeoflixEngine.tsx); this is what Framer sees of it.
import * as React from "react"
import { useIsStaticRenderer } from "framer"
import { NeoflixFrame } from "./NeoflixFrame.tsx"
import media from "./NeoflixMedia.tsx"

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 1440
 * @framerIntrinsicHeight 900
 */
export default function NeoflixStory(props: { style?: React.CSSProperties }) {
    const still = useIsStaticRenderer()
    return (
        <NeoflixFrame
            what="story"
            still={still}
            style={{ ...props.style, background: "linear-gradient(#dfe7f3, #d3deed)" }}
            before={still ? <img src={media["travelling/places/moment.webp"]} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /> : null}
        />
    )
}
