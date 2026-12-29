// For the list of parts on a page, which is Framer's own: each part gets an address of its own (/questions/a-session#a-session-03), and a page that
// is opened at one opens there. (Framer can't give an anchor to something a CMS list repeats.) What is above it goes on loading and growing for a moment: the
// place is held until then, or until somebody scrolls.
import * as React from "react"
import { forwardRef, type ComponentType } from "react"

const HOLDS = 4000

export function withPlaces(Component: ComponentType<any>): ComponentType<any> {
    return forwardRef<any, any>(function Parts(props, _ref) {
        const own = React.useRef<HTMLDivElement>(null)
        React.useEffect(() => {
            const list = own.current?.firstElementChild
            if (!list) return
            const page = window.location.pathname.split("/").filter(Boolean).pop()
            ;[...list.children].forEach((el, n) => { el.id = `${page}-${String(n + 1).padStart(2, "0")}` })
            let stops = () => {}
            const goes = () => {
                stops()
                const el = document.getElementById(window.location.hash.slice(1))
                if (!el || !list.contains(el)) return
                const to = () => window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 40, behavior: "instant" as ScrollBehavior })
                const grows = new ResizeObserver(to)
                const own = ["wheel", "touchstart", "keydown", "pointerdown"]
                const till = setTimeout(() => stops(), HOLDS)
                stops = () => { grows.disconnect(); clearTimeout(till); own.forEach((what) => window.removeEventListener(what, stops)) }
                own.forEach((what) => window.addEventListener(what, stops, { passive: true }))
                to()
                grows.observe(document.body)
            }
            goes()
            window.addEventListener("hashchange", goes)
            return () => { stops(); window.removeEventListener("hashchange", goes) }
        }, [])
        return <div ref={own} style={{ display: "contents" }}><Component {...props} /></div>
    })
}
