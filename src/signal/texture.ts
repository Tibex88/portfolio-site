// Composite low-resolution noise for the cloud shapes and full-resolution grain
// for the surface. Only repaint on resize, independently of pointer movement.
export function paintTexture(smoke: HTMLCanvasElement, grain: HTMLCanvasElement, width: number, height: number) {
  let seed = 429
  function noise(canvas: HTMLCanvasElement, w: number, h: number) {
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')!
    const image = ctx.createImageData(w, h)
    for (let i = 0; i < image.data.length; i += 4) {
      seed = (seed * 16807) % 2147483647
      const value = Math.floor((seed / 2147483647) * 256)
      image.data[i] = image.data[i + 1] = image.data[i + 2] = value
      image.data[i + 3] = 255
    }
    ctx.putImageData(image, 0, 0)
  }

  smoke.width = width
  smoke.height = height
  const ctx = smoke.getContext('2d')!
  const layer = document.createElement('canvas')
  ctx.globalAlpha = 0.08
  for (let scale = 8; scale <= 128; scale *= 2) {
    noise(layer, scale * 2, scale)
    ctx.drawImage(layer, 0, 0, width, height)
  }
  ctx.globalAlpha = 1
  const mask = ctx.createRadialGradient(width * .49, height * .41, 12, width * .49, height * .4, width * .63)
  mask.addColorStop(0, '#101011f5')
  mask.addColorStop(.52, '#111113af')
  mask.addColorStop(1, '#17171918')
  ctx.fillStyle = mask
  ctx.fillRect(0, 0, width, height)
  noise(grain, width, height)
}
