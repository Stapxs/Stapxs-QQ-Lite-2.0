<template>
    <span ref="slotEl" />
</template>

<script setup lang="ts">
import { onMounted, useTemplateRef, watch } from 'vue'
import type { StickerImages } from '@renderer/state/sticker'

const props = defineProps<{ url: string, alt: string, images: StickerImages }>()
const slotEl = useTemplateRef('slotEl')

// Vue 的点击、键盘和悬浮预览事件都绑定在外层 span，只有 img 跨会话复用。
onMounted(() => {
    watch(() => [props.images, props.url] as const, ([images, url], _, onCleanup) => {
        const image = images.take(url) ?? new Image()
        image.loading = 'lazy'
        image.alt = props.alt
        if (!image.hasAttribute('src')) image.src = url
        slotEl.value!.appendChild(image)
        onCleanup(() => images.release(url, image))
    }, { immediate: true })
})
</script>
