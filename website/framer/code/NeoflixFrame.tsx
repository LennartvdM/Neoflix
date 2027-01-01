// Between Framer and the engine: a box that is there at once (also in the page as the server makes it), and the engine in it once a browser has it.
// Nothing here touches the window before the page is in one. The engine gets Framer's own React.
import * as React from "react"
import * as ReactDOM from "react-dom"
import * as jsx from "react/jsx-runtime"
import media from "./NeoflixMedia.tsx"

const FACES = [["Inter", "inter-latin"], ["Space Grotesk", "space-grotesk-latin"]]
let engine = null
/** Once a page, whoever asks first: its styles, its letters, and its code. */
function comes(what) {
    engine ||= (async () => {
        ;(globalThis as any).__NEOFLIX = { React, ReactDOM, jsx, media }
        const [it, styles] = await Promise.all([import("./NeoflixEngine.tsx"), import("./engine/styles.tsx")])
        const el = document.createElement("style")
        el.dataset.neoflix = ""
        el.textContent = FACES.flatMap(([family, file]) => [400, 500, 600].map((weight) => `@font-face{font-family:'${family}';font-weight:${weight};font-display:swap;src:url(${media[`fonts/${file}.woff2`]}) format('woff2')}`)).join("") + styles.default + OURS
        document.head.append(el)
        return it
    })()
    return engine.then((it) => it[what]()).then((module) => module.default)
}
// What only holds here: the engine in a box, instead of all over the window.
const OURS = `
.trv.nfx-scene { position: absolute; inset: 0; width: 100%; height: 100%; min-height: 0; padding: 0; overflow: hidden; background: none; display: block; }
.trv.nfx-figure { position: static; inset: auto; z-index: auto; overflow: visible; animation: none; min-height: 0; height: auto; width: 100%; padding: 0; background: none; display: block; place-items: normal; place-content: normal; font: 17px/1.6 var(--text); container: part leaf / inline-size; }
/* The still goes once the film is there: in a wide band they don't stand in the same place. */
.nfx-before:has(+ .nfx-scene .trv-film.shown) { opacity: 0; transition: opacity 0.5s 0.3s; }
.trv-words__film { display: none !important; }
.nfx-specimen { position: relative; }
.nfx-specimen .lk-film { background: none; }
@media print { *:has(.trv-pg__leaf):not(.trv):not(.trv *) { display: block !important; position: static !important; height: auto !important; min-height: 0 !important; max-height: none !important; overflow: visible !important; transform: none !important; contain: none !important; } }
`

class Falls extends React.Component<{ children: React.ReactNode }, { wrong: boolean }> {
    state = { wrong: false }
    static getDerivedStateFromError = () => ({ wrong: true })
    componentDidCatch(error) { console.error("Neoflix:", error) }
    render() { return this.state.wrong ? null : this.props.children }
}

export function NeoflixFrame({ what, still, flows = false, now = false, style, given = {}, before = null, label = "" }: any) {
    const box = React.useRef<HTMLDivElement>(null)
    const [It, setIt] = React.useState<any>(null)
    React.useEffect(() => {
        if (still || !box.current) return
        let live = true
        const goes = () => comes(what).then((found) => live && setIt(() => found), (wrong) => console.error("Neoflix:", wrong))
        if (now) { goes(); return () => { live = false } } // (on the canvas there is no window to come into)
        // Not before it is nearly in the window: a page has several of these.
        const looks = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return
            looks.disconnect()
            goes()
        }, { rootMargin: "300px" })
        looks.observe(box.current)
        return () => { live = false; looks.disconnect() }
    }, [what, still])
    return (
        <div ref={box} role={label ? "img" : undefined} aria-label={label || undefined} style={{ position: "relative", width: "100%", ...(flows ? { minHeight: 1 } : { height: "100%", overflow: "hidden" }), ...style }}>
            {before}
            {It ? <Falls><It {...given} /></Falls> : null}
        </div>
    )
}
export default NeoflixFrame
