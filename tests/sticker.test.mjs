import assert from 'node:assert/strict'
import test from 'node:test'
import { createPinia } from 'pinia'
import { useStickerStore } from '../src/renderer/src/state/sticker.ts'

test('only loaded thumbnails are retained and a refresh releases them', () => {
    const store = useStickerStore(createPinia())
    const image = { complete: true, naturalWidth: 60, remove() { this.detached = true } }
    store.localImages.release('a', image)
    assert.equal(image.detached, true)
    assert.equal(store.localImages.take('a'), image)
    assert.equal(store.localImages.take('a'), undefined)
    store.localImages.release('b', { ...image, naturalWidth: 0 })
    assert.equal(store.localImages.take('b'), undefined)
    store.localImages.release('a', image)
    store.setFolder('new')
    assert.equal(store.localImages.take('a'), undefined)
})
