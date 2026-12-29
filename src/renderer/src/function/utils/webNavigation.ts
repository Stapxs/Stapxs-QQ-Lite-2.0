import { nextTick, watch } from 'vue'

export function installIOSWebNavigation(
    win: Window,
    inChat: () => boolean,
    goBack: () => void,
) {
    const standalone = (win.navigator as Navigator & { standalone?: boolean }).standalone === true ||
        win.matchMedia('(display-mode: standalone)').matches
    // Safari 在 popstate 之前就开始返回动画，仅独立窗口的主屏需要拦截左边缘。
    const onTouchStart = (event: TouchEvent) => {
        if (event.cancelable && event.touches.length === 1 &&
            event.touches[0].clientX < 24 && !inChat()) {
            event.preventDefault()
        }
    }

    // 普通标签页的主屏不占用历史记录，让 Safari 能直接返回来源页。
    const chatEntry = 'ssqqweb-chat'
    let returning = false
    const syncHistory = () => {
        if (returning) return
        if (inChat()) {
            if (win.history.state !== chatEntry) win.history.pushState(chatEntry, '', win.location.href)
        } else if (win.history.state === chatEntry) {
            returning = true
            win.history.back()
        }
    }
    const onPopState = () => {
        const fromApp = returning
        returning = false
        if (!fromApp && inChat() && win.history.state !== chatEntry) {
            goBack()
            // 仅关闭了聊天详情等子面板时，仍需保留会话返回记录。
            void nextTick(syncHistory)
        }
        else syncHistory()
    }

    if (standalone) win.addEventListener('touchstart', onTouchStart, { capture: true, passive: false })
    win.addEventListener('popstate', onPopState)
    const stop = watch(inChat, syncHistory, { immediate: true })
    return () => {
        stop()
        win.removeEventListener('popstate', onPopState)
        win.removeEventListener('touchstart', onTouchStart, { capture: true })
    }
}
