import { UserFriendElem, UserGroupElem } from '@renderer/function/elements/information'
import { defineStore } from 'pinia'
import { shallowRef, reactive, ref } from 'vue'

export const useContactStore = defineStore('contact', () => {
    const userList = shallowRef<(UserFriendElem & UserGroupElem)[]>([])
    const showList = shallowRef<(UserFriendElem & UserGroupElem)[]>([])
    const expandedGroupIds = reactive(new Set<string>())
    const groupAssistList = shallowRef<(UserFriendElem & UserGroupElem)[]>([])
    const baseOnMsgList = reactive(new Map<number, UserFriendElem & UserGroupElem>())
    const onMsgList = shallowRef<(UserFriendElem & UserGroupElem)[]>([])
    const newMsgCount = ref(0)
    const systemNoticesList = shallowRef<Record<string, any> | undefined>(undefined)

    function hasExpandedContacts(groups: readonly { class_id: string | number }[]) {
        if (!groups.length) return userList.value.length > 0
        if (!expandedGroupIds.size) return false

        const visibleGroupIds = new Set(groups.map(group => String(group.class_id)))
        visibleGroupIds.add('-1')
        return userList.value.some(contact => {
            const id = String(contact.class_id ?? -1)
            return visibleGroupIds.has(id) && expandedGroupIds.has(id)
        })
    }

    return {
        userList,
        showList,
        expandedGroupIds,
        hasExpandedContacts,
        groupAssistList,
        baseOnMsgList,
        onMsgList,
        newMsgCount,
        systemNoticesList,
    }
})
