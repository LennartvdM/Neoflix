// Types paragraphs, word by word. What is new comes on top and pushes the rest down; nothing that is there already moves sideways.
// By itself it types whenever "Types" is on. With a cue it goes along with whoever is talking in a Living Scene of the same cue.
import * as React from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"

/** When each word is typed, in seconds: { p: its paragraph, at, takes }. Faster and faster, from a bit slower than the pace to a bit faster. */
function script(paragraphs: string[], { letter, word, rest, hurries }: any) {
    const all = paragraphs.join("").length || 1
    let [t, said] = [0, 0]
    return paragraphs.flatMap((text, p) => {
        const words = text.split(" ").map((one) => {
            const slow = 1 + (hurries / 100) * (1 - (2 * said) / all)
            said += one.length
            const it = { p, text: one, at: t, takes: (letter / 1000) * one.length * slow }
            const breath = /[.!?]\W*$/.test(one) ? 0.12 : /,\W*$/.test(one) ? 0.05 : 0
            t += it.takes + (word / 1000 + breath) * slow
            return it
        })
        t += rest
        return words
    })
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 * @framerIntrinsicWidth 480
 * @framerIntrinsicHeight 420
 */
export default function Typist(props: any) {
    const { paragraphs = [], types = true, cue = "", letter = 14, word = 34, rest = 0.2, hurries = 22, remembers = 7, gap = 14, older = 0.5, font, color, caret, behind, onDone, style } = props
    const canvas = useIsStaticRenderer()
    const box = React.useRef<HTMLDivElement>(null)
    const words = React.useMemo(() => script(paragraphs, { letter, word, rest, hurries }), [paragraphs.join("\n"), letter, word, rest, hurries])
    const ends = words.length ? words[words.length - 1].at + words[words.length - 1].takes : 0
    const kept = React.useRef({ t: 0, left: -Infinity, down: [] as number[] })
    const live = React.useRef<any>({})
    live.current = { types, onDone }

    React.useEffect(() => {
        if (canvas || !box.current) return
        const el = box.current
        const lines = [...el.querySelectorAll<HTMLElement>("p")]
        const spans = [...el.querySelectorAll<HTMLElement>("p > span")]
        const bar = el.querySelector<HTMLElement>("i")!
        const whole = matchMedia("(prefers-reduced-motion: reduce)").matches
        if (whole) Object.assign(el.style, { background: behind, boxShadow: `0 0 26px 22px ${behind}`, overflow: "visible" })
        let [raf, before, was, done] = [0, performance.now(), false, false]
        const goes = () => {
            raf = requestAnimationFrame(goes)
            const now = performance.now()
            const dt = Math.min((now - before) / 1000, 0.1)
            before = now
            const it = kept.current
            const told = cue ? (globalThis as any).__CUES?.[cue] : undefined
            // (No such cue, or a film that stands still: then it keeps its own time.)
            const on = told === undefined ? live.current.types : told !== null && told > 0
            if (on && !was && told === undefined && (now - it.left) / 1000 > remembers) { it.t = 0; it.down = []; done = false }
            if (on && told !== undefined && told < it.t - 0.5) { it.down = []; done = false }
            if (!on && was) it.left = now
            was = on
            el.style.opacity = on ? "1" : "0"
            if (!on) return
            it.t = told ?? Math.min(it.t + dt, ends + 1)
            const t = it.t
            if (t > ends && !done) { done = true; live.current.onDone?.() }
            let last = Math.max(0, words.findIndex((one) => one.at > t) - 1)
            if (t >= (words[words.length - 1]?.at ?? 0)) last = words.length - 1
            const p = words[last]?.p ?? 0
            // Every word has its place from the beginning; it is only uncovered, from the left.
            words.forEach((one, i) => {
                const k = whole ? (one.p <= p ? 1 : 0) : Math.max(0, Math.min(1, (t - one.at) / (one.takes || 0.001)))
                const shown = k >= 1 ? "none" : k <= 0 ? "inset(0 100% 0 0)" : `inset(-10% ${(100 - (Math.ceil(k * one.text.length) / one.text.length) * 100).toFixed(1)}% -10% 0)`
                if (spans[i].style.clipPath !== shown) spans[i].style.clipPath = shown
            })
            const [at, span] = [words[last], spans[last]]
            const high = span.offsetHeight
            let down = 0
            for (let i = lines.length - 1; i >= 0; i--) {
                const line = lines[i]
                line.style.visibility = i > p ? "hidden" : "visible"
                if (i > p) continue
                it.down[i] = whole || it.down[i] === undefined ? down : it.down[i] + (down - it.down[i]) * (1 - Math.exp(-dt * 11))
                line.style.transform = `translateY(${it.down[i].toFixed(1)}px)`
                line.style.opacity = i === p ? "1" : String(older)
                down += (i === p && !whole ? span.offsetTop + high : line.offsetHeight) + gap
            }
            const k = Math.min(1, (t - at.at) / (at.takes || 0.001))
            bar.style.transform = `translate(${(span.offsetLeft + span.offsetWidth * k + 2).toFixed(1)}px, ${(span.offsetTop + high * 0.12).toFixed(1)}px)`
            bar.style.height = `${(high * 0.76).toFixed(1)}px`
            bar.style.visibility = t > ends + 0.6 || whole ? "hidden" : "visible"
        }
        goes()
        return () => cancelAnimationFrame(raf)
    }, [canvas, words, cue, remembers, gap, older, behind])

    const base: React.CSSProperties = { ...font, color, margin: 0, textWrap: "pretty" as any }
    // On the canvas: as if the first three have been said, the newest on top. (In a state where it doesn't type, it isn't there.)
    if (canvas) {
        return (
            <div style={{ ...style, position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", gap, opacity: types ? 1 : 0 }}>
                {paragraphs.slice(0, 3).reverse().map((text, i) => <p key={i} style={{ ...base, opacity: i ? older : 1 }}>{text}</p>)}
            </div>
        )
    }
    const fades = "linear-gradient(#000 78%, transparent)"
    let n = 0
    return (
        <div style={{ position: "relative", ...style, pointerEvents: "none" }}>
            <div ref={box} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: 0, transition: "opacity .25s", maskImage: fades, WebkitMaskImage: fades, pointerEvents: "none" }}>
                {paragraphs.map((text, p) => (
                    <p key={p} style={{ ...base, position: "absolute", left: 0, right: 0, top: 0, visibility: "hidden", transition: "opacity .35s" }}>
                        {text.split(" ").map((one) => <React.Fragment key={n++}><span style={{ display: "inline-block", clipPath: "inset(0 100% 0 0)" }}>{one}</span>{" "}</React.Fragment>)}
                    </p>
                ))}
                <i style={{ position: "absolute", left: 0, top: 0, width: 2, background: caret, visibility: "hidden" }} />
            </div>
            <div role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{types ? paragraphs.map((text, i) => <p key={i}>{text}</p>) : null}</div>
        </div>
    )
}

addPropertyControls(Typist, {
    paragraphs: { type: ControlType.Array, title: "Paragraphs", control: { type: ControlType.String, displayTextArea: true }, defaultValue: ["What is said first.", "What is said next comes on top, and pushes the first one down."] },
    types: { type: ControlType.Boolean, title: "Types", defaultValue: true, description: "Turn it on in a state of a component." },
    cue: { type: ControlType.String, title: "Cue", defaultValue: "", placeholder: "a name", description: "Goes along with a Living Scene of the same cue." },
    letter: { type: ControlType.Number, title: "A letter", defaultValue: 14, min: 2, max: 200, step: 1, unit: "ms" },
    word: { type: ControlType.Number, title: "Between words", defaultValue: 34, min: 0, max: 600, step: 2, unit: "ms" },
    rest: { type: ControlType.Number, title: "Between paragraphs", defaultValue: 0.2, min: 0, max: 5, step: 0.1, unit: "s" },
    hurries: { type: ControlType.Number, title: "Hurries", defaultValue: 22, min: 0, max: 80, step: 1, unit: "%", description: "So much slower at the first word, and so much faster at the last." },
    remembers: { type: ControlType.Number, title: "Remembers", defaultValue: 7, min: 0, max: 120, step: 1, unit: "s", description: "Back within this time, it goes on where it was." },
    gap: { type: ControlType.Number, title: "Gap", defaultValue: 14, min: 0, max: 80, step: 1, unit: "px" },
    older: { type: ControlType.Number, title: "Older ones", defaultValue: 0.5, min: 0, max: 1, step: 0.05 },
    font: { type: ControlType.Font, title: "Font", controls: "extended", defaultFontType: "sans-serif", defaultValue: { fontSize: 26, lineHeight: "1.32em" } as any },
    color: { type: ControlType.Color, title: "Colour", defaultValue: "#1c1c6e" },
    caret: { type: ControlType.Color, title: "Caret", defaultValue: "#3b5bdb" },
    behind: { type: ControlType.Color, title: "Behind it", defaultValue: "rgba(229, 237, 248, 0.92)", description: "Only for whoever asked for less movement: they get each paragraph as a whole, and nothing behind it goes pale." },
    onDone: { type: ControlType.EventHandler, title: "Done" },
})
