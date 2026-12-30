// For the button "Back to the film", which is Framer's own: it leads into the film at the place this page belongs to, not to its beginning.
// (A link in Framer can't hold an address like /?at=plan. Without this, or in a new tab, it leads to the beginning.)
import { forwardRef, type ComponentType } from "react"

export function withFilm(Component: ComponentType<any>): ComponentType<any> {
    return forwardRef<any, any>(function Back(props, ref) {
        const goes = (event) => {
            const at = (window as any).__NEOFLIX_AT
            if (!at || event.metaKey || event.ctrlKey || event.shiftKey || event.button) return
            event.preventDefault()
            event.stopPropagation()
            window.location.assign(at)
        }
        return <Component {...props} ref={ref} onClickCapture={goes} />
    })
}
