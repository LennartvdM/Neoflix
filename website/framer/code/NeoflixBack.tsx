// For the button "Read this beside the film", which is Framer's own: it opens this same page in the film's own interface, with the film going on beside it.
// (A link in Framer can't hold an address like /?read=the-room. Without this, or in a new tab, it leads to the beginning of the film.)
import { forwardRef, type ComponentType } from "react"

export function withFilm(Component: ComponentType<any>): ComponentType<any> {
    return forwardRef<any, any>(function Back(props, ref) {
        const goes = (event) => {
            const slug = window.location.pathname.split("/").filter(Boolean).pop()
            if (!slug || event.metaKey || event.ctrlKey || event.shiftKey || event.button) return
            event.preventDefault()
            event.stopPropagation()
            window.location.assign(`/?read=${slug}`)
        }
        return <Component {...props} ref={ref} onClickCapture={goes} />
    })
}
