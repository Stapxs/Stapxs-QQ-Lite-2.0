import { BotMsgType } from '@renderer/function/elements/information'
import { getInch } from '@renderer/function/utils/systemUtil'
import { defineStore } from 'pinia'
import { ref, markRaw, defineAsyncComponent } from 'vue'

export const useUIStore = defineStore('ui', () => {
    const openSideBar = ref(true)
    const sideBarCollapsePending = ref(false)
    const nowGetHistory = ref(false)
    const canLoadHistory = ref(true)
    const loadHistoryFail = ref(false)
    const historyBeforeTime = ref<number | undefined>(undefined)
    const msgType = ref(BotMsgType.Array)

    const popBoxList = ref<{
        svg?: string
        title?: string
        html?: string
        template?: any
        templateValue?: any
        data?: any
        full?: boolean
        onClose?: () => void
        button?: {
            master?: boolean
            fun?: (value: any) => void
            text: string
        }[]
        allowQuickClose?: boolean
        allowClose?: boolean
    }[]>([])

    const pageView = {
        chatView: markRaw(
            defineAsyncComponent(() => import('@renderer/pages/Chat.vue')),
        ),
        msgView: markRaw(
            defineAsyncComponent(
                () => import('@renderer/components/MsgBody.vue'),
            ),
        ),
    }

    function collapseSideBarForChat() {
        if (!openSideBar.value) return
        if (window.innerWidth > 500 && window.innerWidth <= 700) {
            sideBarCollapsePending.value = true
        } else {
            openSideBar.value = false
        }
    }

    const inch = getInch()

    return {
        openSideBar,
        sideBarCollapsePending,
        collapseSideBarForChat,
        nowGetHistory,
        canLoadHistory,
        loadHistoryFail,
        historyBeforeTime,
        msgType,
        popBoxList,
        pageView,
        inch,
    }
})
