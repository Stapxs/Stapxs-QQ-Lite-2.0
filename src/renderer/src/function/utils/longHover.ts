// 触屏点选后可能合成 mouseenter / mousemove，却没有对应的 mouseleave。
// 鼠标悬停和可选的触屏长按都只使用指针事件。
const controllers = new WeakMap<HTMLElement, AbortController>()

export const vLongHover = {
    mounted(el: HTMLElement, binding?: { modifiers?: { hold?: boolean } }) {
        const controller = new AbortController()
        controllers.set(el, controller)
        const { signal } = controller
        let start: { x: number, y: number, pointerId: number } | undefined
        let suppressClick = false
        let timer: ReturnType<typeof setTimeout> | undefined

        function end() {
            if (!start) return
            start = undefined
            if (timer !== undefined) {
                clearTimeout(timer)
                timer = undefined
            } else {
                el.dispatchEvent(new CustomEvent('v-long-hover-end'))
            }
        }

        function begin(event: PointerEvent) {
            end()
            const { clientX: x, clientY: y, pointerId, pointerType } = event
            start = { x, y, pointerId }
            timer = setTimeout(() => {
                timer = undefined
                suppressClick = pointerType === 'touch'
                el.dispatchEvent(new CustomEvent('v-long-hover', { detail: { x, y } }))
            }, 495)
        }

        function hover(event: PointerEvent) {
            if (start && event.pointerId !== start.pointerId) return
            if (start && Math.abs(event.clientX - start.x) <= 10 && Math.abs(event.clientY - start.y) <= 10) return
            if (event.pointerType === 'mouse' && event.buttons === 0) begin(event)
            else end()
        }

        el.addEventListener('pointerenter', hover, { signal })
        el.addEventListener('pointermove', hover, { signal })
        el.addEventListener('pointerdown', event => {
            end()
            suppressClick = false
            if (binding?.modifiers?.hold && event.pointerType === 'touch' && event.isPrimary) begin(event)
        }, { signal })
        function finish(event: PointerEvent) {
            if (start?.pointerId === event.pointerId) end()
        }
        el.addEventListener('pointerup', finish, { signal })
        el.addEventListener('pointerleave', finish, { signal })
        el.addEventListener('pointercancel', finish, { signal })
        if (binding?.modifiers?.hold) {
            el.addEventListener('contextmenu', event => {
                if (start || suppressClick) event.preventDefault()
            }, { signal })
        }
        // 捕获阶段拦截长按后合成的点击，避免触发缩略图上已有的发送事件。
        el.addEventListener('click', event => {
            end()
            if (!suppressClick || event.detail === 0) return
            suppressClick = false
            event.preventDefault()
            event.stopImmediatePropagation()
        }, { capture: true, signal })
        signal.addEventListener('abort', end, { once: true })
    },
    unmounted(el: HTMLElement) {
        controllers.get(el)?.abort()
        controllers.delete(el)
    },
}
