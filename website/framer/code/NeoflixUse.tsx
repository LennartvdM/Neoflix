// For "What there is to use" on the contents: each line there leads to a page (Framer's own link), and with this to the very part of it.
// (A link in Framer can't hold the anchor of something a CMS list repeats.)
import * as React from "react"
import { forwardRef, type ComponentType } from "react"
import where from "./engine/tools.tsx"

const own = (a: Element | null) => (a ? where[a.textContent.trim()] : null)
export function withParts(Component: ComponentType<any>): ComponentType<any> {
    return forwardRef<any, any>(function Use(props, ref) {
        const goes = (event) => {
            const to = own(event.target.closest?.("a"))
            if (!to || event.button) return
            event.stopPropagation()
            event.preventDefault()
            if (event.metaKey || event.ctrlKey || event.shiftKey) window.open(to, "_blank", "noopener")
            else window.location.assign(to)
        }
        return <Component {...props} ref={ref} onClickCapture={goes} />
    })
}
