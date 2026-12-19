import { computed, onUnmounted, ref } from 'vue'
import silk from './silk.svg'

type Background = { name: string; id: string; url: string; colors?: string; custom?: boolean }
type Photo = { id: string; name: string; image: Blob }
const defaultWallpaper: Background = { name: 'Ember', id: 'ember', url: 'aurora', colors: '#21002a #ab2048 #ff622b #ffc287' }
const presets: Background[] = [
  defaultWallpaper,
  { name: 'Silk', id: 'silk', url: silk },
  { name: 'Aurora', id: 'aurora', url: 'aurora', colors: '#072747 #0090aa #6b26c4 #fe74b4' },
  { name: 'Glacier', id: 'glacier', url: 'aurora', colors: '#000c2d #153281 #1481e8 #9ceaff' },
  { name: 'Jade', id: 'jade', url: 'aurora', colors: '#001d2c #00434c #12bb94 #cbf785' },
]
const key = 'portfolio.glass.background'

// Use a fixed palette stop for animated gradients and a small center patch for images.
const samples = new WeakMap<Background, Promise<string>>()
export function timelineColor(background: Background) {
  const cached = samples.get(background)
  if (cached) return cached
  const color = sampleColor(background).catch(() => '#888888')
  samples.set(background, color)
  return color
}

async function sampleColor(background: Background) {
  if (background.colors) return background.colors.split(' ')[2]
  const image = new Image()
  image.src = background.url
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const ctx = canvas.getContext('2d')!
  const { naturalWidth: w, naturalHeight: h } = image
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, w * .45, h * .45, w * .1, h * .1, 0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return `rgb(${r}, ${g}, ${b})`
}

function openLibrary() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('portfolio-glass', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('photos', { keyPath: 'id' })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function transact<T>(db: IDBDatabase, action: (store: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction('photos', 'readwrite')
    const request = action(tx.objectStore('photos'))
    tx.oncomplete = () => resolve(request.result)
    tx.onabort = () => reject(tx.error)
  })
}

// Limit texture size and strip image metadata before storing a browser-local copy.
async function prepare(file: File): Promise<Photo> {
  const bitmap = new Image()
  bitmap.src = URL.createObjectURL(file)
  try {
    await bitmap.decode()
  } finally {
    URL.revokeObjectURL(bitmap.src)
  }
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 2560 / Math.max(bitmap.width, bitmap.height))
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

  const image = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(blob => blob ? resolve(blob) : reject(), 'image/jpeg', .92))
  return { id: crypto.getRandomValues(new Uint32Array(4)).join('-'), name: file.name, image }
}

export function useBackgrounds() {
  const options = ref([...presets])
  const current = ref(defaultWallpaper.id)
  const active = computed(() => options.value.find(item => item.id === current.value) ?? defaultWallpaper)
  const message = ref('')
  try {
    current.value = localStorage.getItem(key) || defaultWallpaper.id
  } catch { message.value = 'Changes will only last this session.' }
  const busy = ref(false)
  let closed = false
  let db: IDBDatabase | undefined

  function register(photo: Photo) {
    if (!closed) options.value.push({ id: photo.id, name: photo.name, custom: true, url: URL.createObjectURL(photo.image) })
  }
  const ready = openLibrary().then(async library => {
    if (closed) return library.close()
    db = library
    const photos: Photo[] = await transact(library, store => store.getAll())
    photos.forEach(register)
  }).catch(() => { message.value = 'Browser storage unavailable. Changes may only last this session.' })

  function choose(id: string) {
    current.value = id
    try { localStorage.setItem(key, id) } catch { message.value = 'Could not save this preference.' }
  }

  async function add(files: File[]) {
    busy.value = true
    await ready
    let lastAdded: string | undefined
    let failures = 0
    for (const file of files) {
      if (closed) break
      try {
        const photo = await prepare(file)
        if (db) await transact(db, store => store.put(photo))
        if (closed) break
        register(photo)
        lastAdded = photo.id
      } catch (error) {
        console.warn('Background import failed', error)
        failures++
      }
    }
    if (failures) message.value = 'Some images could not be saved. Check the file format and available storage.'
    else if (db) message.value = ''
    busy.value = false
    return lastAdded
  }

  async function remove(item: Background) {
    if (!item.custom) return
    try {
      if (db) await transact(db, store => store.delete(item.id))
      if (item.id === current.value) choose(defaultWallpaper.id)
      options.value = options.value.filter(entry => entry.id !== item.id)
      URL.revokeObjectURL(item.url)
    } catch { message.value = 'Unable to remove this image.' }
  }

  onUnmounted(() => {
    closed = true
    db?.close()
    options.value.forEach(item => { if (item.custom) URL.revokeObjectURL(item.url) })
  })
  return { options, active, choose, add, remove, busy, message }
}
