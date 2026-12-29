import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'

export interface LocalEmoji {
    name: string
    path: string
    url: string
}

// 只保存已加载且已脱离组件的图片，不保留事件监听器和聊天组件。
export class StickerImages {
    private images = new Map<string, HTMLImageElement>()

    take(url: string) {
        const image = this.images.get(url)
        this.images.delete(url)
        return image
    }

    release(url: string, image: HTMLImageElement) {
        image.remove()
        if (image.complete && image.naturalWidth > 0) this.images.set(url, image)
    }
}

export const useStickerStore = defineStore('sticker', () => {
    const stickerCache = shallowRef<string[] | undefined>([])
    const roamingImages = shallowRef(new StickerImages())
    const localImages = shallowRef(new StickerImages())
    const folder = ref<string>()
    const localEmojis = shallowRef<LocalEmoji[]>([])

    function setFolder(path?: string, items: LocalEmoji[] = []) {
        folder.value = path
        localEmojis.value = items
        localImages.value = new StickerImages()
    }

    function clearRoaming() {
        stickerCache.value = []
        roamingImages.value = new StickerImages()
    }

    return {
        stickerCache, roamingImages, clearRoaming,
        folder, localEmojis, localImages, setFolder,
    }
})
