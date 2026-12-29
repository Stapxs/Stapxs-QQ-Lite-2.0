import assert from 'node:assert/strict'
import test from 'node:test'
import { nextTick, ref } from 'vue'
import { installIOSWebNavigation } from '../src/renderer/src/function/utils/webNavigation.ts'

for (const mode of ['browser', 'navigator', 'display-mode']) {
    test(`iOS navigation in ${mode} mode`, async () => {
        const win = new EventTarget()
        win.navigator = { standalone: mode === 'navigator' }
        win.matchMedia = query => ({ matches: mode === 'display-mode' && query === '(display-mode: standalone)' })
        win.location = { href: 'https://example.test/' }
        const stack = ['source', null]
        win.history = {
            get state() { return stack.at(-1) },
            pushState(state) { stack.push(state) },
            back() {
                stack.pop()
                win.dispatchEvent(new Event('popstate'))
            },
        }
        const chat = ref(false)
        let backs = 0
        const dispose = installIOSWebNavigation(win, () => chat.value, () => {
            backs++
            chat.value = false
        })
        const touch = (...positions) => {
            const event = new Event('touchstart', { cancelable: true })
            event.touches = positions.map(clientX => ({ clientX }))
            win.dispatchEvent(event)
            return event.defaultPrevented
        }
        assert.deepEqual(stack, ['source', null])
        assert.equal(touch(5), mode !== 'browser')
        assert.equal(touch(24), false)
        assert.equal(touch(10, 80), false)
        chat.value = true
        await nextTick()
        assert.equal(touch(5), false)
        win.history.back()
        await nextTick()
        assert.equal(backs, 1)
        assert.deepEqual(stack, ['source', null])
        chat.value = true
        await nextTick()
        chat.value = false
        await nextTick()
        assert.equal(backs, 1)
        assert.deepEqual(stack, ['source', null])
        assert.equal(touch(5), mode !== 'browser')
        dispose()
        assert.equal(touch(5), false)
    })
}
