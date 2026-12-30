// The pattern sheet: one thing out of the site by itself, with a control for everything it is made of. It stands on the canvas (Design pages → "What it is made of"), living.
import * as React from "react"
import { addPropertyControls, ControlType } from "framer"
import { NeoflixFrame } from "./NeoflixFrame.tsx"
import media from "./NeoflixMedia.tsx"
import { lookControls, lookFrom, SPECIMENS } from "./engine/look.tsx"

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 900
 */
export default function NeoflixSpecimen(props: any) {
    const { shows = "people", style } = props
    // The scene is drawn by the graphics card; where there is none, and until it is there, its picture.
    const picture = shows === "film" ? <img src={media["travelling/places/yours.webp"]} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", borderRadius: 24 }} /> : null
    return <NeoflixFrame what="specimen" still={false} now flows before={picture} style={style} given={{ is: shows, look: lookFrom(props) }} />
}

addPropertyControls(NeoflixSpecimen, {
    shows: { type: ControlType.Enum, title: "Shows", options: SPECIMENS.map(([is]) => is), optionTitles: SPECIMENS.map(([, title]) => title), defaultValue: "people" },
    ...lookControls(ControlType),
})
