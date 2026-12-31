// A place of the film as one layer: drawn live, in 3D, as large as its box. Put words and buttons over it.
// It says how far whoever is talking has come under the name in "Cue"; a Typist with the same name types along.
import * as React from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"
import { NeoflixFrame } from "./NeoflixFrame.tsx"
import { lookControls, lookFrom } from "./engine/look.tsx"
import media from "./NeoflixMedia.tsx"

// What it is called in the film, what it is called here, and the picture that is there first.
const PLACES = [
    ["moment", "Your team", "moment"],
    ["beside", "Beside you", "moment"],
    ["offer", "So, a gopro", "offer"],
    ["rounds", "Not just surgery", "rounds"],
    ["onfilm", "On film", "film"],
    ["together", "Looking together", "together"],
    ["wider", "To the others", "wider"],
    ["teach", "Teaching", "teach"],
    ["units", "Four units", "units"],
    ["fork", "The eight questions", "fork"],
]

// On Framer's canvas there is a picture: this place with its room for words, and the same with the lawyer there. (The other places have the picture the site has of them.)
const OFFER = ["https://framerusercontent.com/images/OlrKSm8Deaycz1iTCzTPg0H5GnY.webp", "https://framerusercontent.com/images/SA05JBz7SROggVkiUzw3x3IVbpg.webp"]

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 750
 */
export default function LivingScene(props: any) {
    const { place = "offer", framing = "story", plays = true, points = true, lawyer = false, cue = "", label = "", style } = props
    const still = useIsStaticRenderer()
    const picture = (PLACES.find(([name]) => name === place) || PLACES[2])[2]
    const drawn = place === "offer" && framing === "story" ? OFFER[lawyer ? 1 : 0] : media[`travelling/places/${picture}.webp`]
    const tells = React.useCallback((second) => {
        if (cue) ((globalThis as any).__CUES ||= {})[cue] = second
    }, [cue])
    return (
        <NeoflixFrame
            what="scene"
            still={still}
            style={style}
            label={label}
            given={{ place, story: framing === "story", plays, points, calls: lawyer, tells, look: lookFrom(props) }}
            before={still ? <img src={drawn} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /> : null}
        />
    )
}

addPropertyControls(LivingScene, {
    place: { type: ControlType.Enum, title: "Place", options: PLACES.map(([name]) => name), optionTitles: PLACES.map(([, title]) => title), defaultValue: "offer" },
    framing: { type: ControlType.Enum, title: "Framing", options: ["story", "middle"], optionTitles: ["Room for words", "In the middle"], defaultValue: "story", displaySegmentedControl: true, segmentedControlDirection: "vertical" },
    plays: { type: ControlType.Boolean, title: "Plays", defaultValue: true, enabledTitle: "Yes", disabledTitle: "Paused" },
    points: { type: ControlType.Boolean, title: "Notice you", defaultValue: true, description: "Whoever is in it looks up when the pointer comes near." },
    lawyer: { type: ControlType.Boolean, title: "Lawyer", defaultValue: false, enabledTitle: "Comes", disabledTitle: "Away", hidden: ({ place }: any) => place !== "offer", description: "Turn it on in a state of a component, and pointing at something calls him." },
    cue: { type: ControlType.String, title: "Cue", defaultValue: "", placeholder: "a name", description: "A Typist with the same cue types along with whoever is talking." },
    label: { type: ControlType.String, title: "Label", defaultValue: "", description: "What is to be seen, for a screen reader." },
    ...lookControls(ControlType),
})
