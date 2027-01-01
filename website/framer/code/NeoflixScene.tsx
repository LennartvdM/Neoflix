// One place of the film, living, as large as its box: above a page. `place` comes out of the CMS.
import * as React from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"
import { NeoflixFrame } from "./NeoflixFrame.tsx"
import { lookControls, lookFrom } from "./engine/look.tsx"
import media from "./NeoflixMedia.tsx"

const PLACES = ["moment", "beside", "offer", "rounds", "onfilm", "desk", "notes", "peer", "plan", "together", "packet", "wider", "teach", "units", "fork", "yours", "recorded", "firstlook", "room", "staff", "family", "kept", "shown", "changed"]
// The picture that is there first (travelling/places/): the eight are called after their question.
const STILLS = { onfilm: "film", desk: "the-first-look", notes: "the-first-look", peer: "the-first-look", beside: "moment", recorded: "what-is-recorded", firstlook: "the-first-look", room: "the-room", staff: "the-staffs-say", family: "the-familys-say", kept: "kept-for", shown: "the-family-sees-it", changed: "what-changed" }

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 460
 */
export default function NeoflixScene(props: any) {
    const { place = "moment", unit = 0, zoom = 1, label = "", address = "", style } = props
    const still = useIsStaticRenderer()
    const name = PLACES.includes(place) ? place : "moment"
    // Where in the film this is, for whoever goes back into it from here (NeoflixBack.tsx).
    React.useEffect(() => {
        if (still) return
        ;(window as any).__NEOFLIX_AT = address || null
        return () => { (window as any).__NEOFLIX_AT = null }
    }, [address, still])
    return (
        <NeoflixFrame
            what="scene"
            still={still}
            style={{ ...style, background: "#d9e2f0" }}
            given={{ place: name, unit, zoom, look: lookFrom(props) }}
            label={label}
            before={<img src={media[`travelling/places/${STILLS[name] || name}.webp`]} alt="" className="nfx-before" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
        />
    )
}

addPropertyControls(NeoflixScene, {
    place: { type: ControlType.String, title: "Place", defaultValue: "moment", description: "A place of the film: " + PLACES.join(", ") },
    unit: { type: ControlType.Number, title: "Unit", defaultValue: 0, min: 0, max: 3, step: 1, displayStepper: true },
    zoom: { type: ControlType.Number, title: "Zoom", defaultValue: 1, min: 0.5, max: 2, step: 0.05 },
    label: { type: ControlType.String, title: "Label", defaultValue: "", description: "What is to be seen, for a screen reader" },
    address: { type: ControlType.String, title: "Address", defaultValue: "", description: "Its address in the film, such as /?at=moment" },
    ...lookControls(ControlType),
})
