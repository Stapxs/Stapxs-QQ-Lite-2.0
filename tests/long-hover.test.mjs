import assert from 'node:assert/strict'
import test from 'node:test'
import { vLongHover } from '../src/renderer/src/function/utils/longHover.ts'

function fixture(t, hold = false) {
    t.mock.timers.enable({ apis: ['setTimeout'] })
    const el = new EventTarget()
    const events = []
    el.addEventListener('v-long-hover', event => events.push(event.detail))
    el.addEventListener('v-long-hover-end', () => events.push('end'))
    vLongHover.mounted(el, { modifiers: { hold } })
    t.after(() => vLongHover.unmounted(el))
    function fire(type, pointerType = 'mouse', extra = {}) {
        return el.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), {
            pointerType, clientX: 12, clientY: 30, buttons: 0, pointerId: 1, isPrimary: true, detail: 1, ...extra,
        }))
    }
    return { el, fire, events }
}

test('touch and compatibility mouse events never start a delayed preview', t => {
    const { fire, events } = fixture(t)
    fire('pointerenter', 'touch')
    fire('pointerdown', 'touch')
    fire('pointermove', 'touch')
    t.mock.timers.tick(600)
    fire('pointerup', 'touch')
    fire('pointerleave', 'touch')
    fire('mouseenter')
    fire('mousemove')
    assert.equal(fire('click', 'touch'), true)
    t.mock.timers.tick(600)
    assert.deepEqual(events, [])
})

for (const reason of ['pointerdown', 'pointerleave', 'pointercancel', 'click', 'unmount']) {
    test(reason + ' cancels pending hover and closes visible previews', t => {
        const { el, fire, events } = fixture(t)
        function stop() {
            if (reason === 'unmount') vLongHover.unmounted(el)
            else fire(reason)
        }
        fire('pointerenter')
        t.mock.timers.tick(494)
        stop()
        t.mock.timers.tick(500)
        assert.deepEqual(events, [])
        if (reason === 'unmount') vLongHover.mounted(el)
        fire('pointermove')
        t.mock.timers.tick(495)
        assert.deepEqual(events, [{ x: 12, y: 30 }])
        stop()
        fire('pointerleave')
        assert.deepEqual(events, [{ x: 12, y: 30 }, 'end'])
    })
}

test('sticker hold previews until release, blocks its click and preserves the next tap', t => {
    const { fire, events } = fixture(t, true)
    fire('pointerdown', 'touch')
    t.mock.timers.tick(495)
    assert.deepEqual(events, [{ x: 12, y: 30 }])
    assert.equal(fire('contextmenu', 'touch'), false)
    fire('pointerup', 'touch')
    fire('pointerleave', 'touch')
    assert.deepEqual(events, [{ x: 12, y: 30 }, 'end'])
    assert.equal(fire('click', ''), false)
    fire('pointerdown', 'touch')
    t.mock.timers.tick(90)
    fire('pointerup', 'touch')
    assert.equal(fire('click', 'touch'), true)
    t.mock.timers.tick(600)
    assert.equal(events.length, 2)
})

test('scrolling cancels a pending hold and pointer cancellation dismisses a preview', t => {
    const { fire, events } = fixture(t, true)
    fire('pointerdown', 'touch')
    fire('pointermove', 'touch', { clientY: 49 })
    t.mock.timers.tick(600)
    assert.deepEqual(events, [])
    fire('pointerdown', 'touch')
    fire('pointermove', 'touch', { clientY: 33 })
    t.mock.timers.tick(600)
    fire('pointercancel', 'touch')
    assert.deepEqual(events, [{ x: 12, y: 30 }, 'end'])
})
