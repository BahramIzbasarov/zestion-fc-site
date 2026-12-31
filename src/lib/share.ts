import cyrillic from '@fontsource-variable/sofia-sans-extra-condensed/files/sofia-sans-extra-condensed-cyrillic-wght-normal.woff2?url'
import latin from '@fontsource-variable/sofia-sans-extra-condensed/files/sofia-sans-extra-condensed-latin-wght-normal.woff2?url'

const WIDTH = 1080
const HEIGHT = 1350
const FACE = 'CardFace'

async function dataUrl(url: string): Promise<string> {
  const blob = await (await fetch(url)).blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

/** An SVG drawn as an image can load nothing, so its font and pictures travel inside it. */
async function standalone(card: SVGSVGElement): Promise<string> {
  const copy = card.cloneNode(true) as SVGSVGElement
  copy.querySelector('.fut-sheen')?.remove()
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  copy.setAttribute('width', '800')
  copy.setAttribute('height', '1120')
  await Promise.all(
    [...copy.querySelectorAll('image')].map(async (image) => image.setAttribute('href', await dataUrl(image.getAttribute('href') ?? ''))),
  )
  const faces = await Promise.all(
    [
      [cyrillic, 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'],
      [latin, 'U+0000-00FF,U+2000-206F'],
    ].map(
      async ([url, range]) => `@font-face{font-family:${FACE};font-weight:1 1000;src:url(${await dataUrl(url)}) format('woff2');unicode-range:${range}}`,
    ),
  )
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
  style.textContent = `${faces.join('')}svg{font-family:${FACE};font-weight:800}`
  copy.prepend(style)
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`
}

/** The card as a picture for a chat: the card, then the match it came from. */
export async function cardImage(card: SVGSVGElement, glow: string, title: string, note: string): Promise<File> {
  const image = new Image()
  image.src = await standalone(card)
  await image.decode()
  // Safari reports the image ready before the font inside it is.
  await new Promise((resolve) => setTimeout(resolve, 150))
  await document.fonts.load('800 60px "Sofia Sans Extra Condensed Variable"', title + note)

  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const pen = canvas.getContext('2d')
  if (!pen) throw new Error('no canvas')
  pen.fillStyle = '#000'
  pen.fillRect(0, 0, WIDTH, HEIGHT)
  const light = pen.createRadialGradient(WIDTH / 2, 560, 0, WIDTH / 2, 560, 680)
  light.addColorStop(0, `${glow}99`)
  light.addColorStop(1, `${glow}00`)
  pen.fillStyle = light
  pen.fillRect(0, 0, WIDTH, HEIGHT)
  pen.drawImage(image, 140, 40, 800, 1120)

  pen.textAlign = 'center'
  pen.fillStyle = '#f5f7f9'
  pen.font = '800 64px "Sofia Sans Extra Condensed Variable"'
  pen.fillText(title, WIDTH / 2, 1238, WIDTH - 120)
  pen.fillStyle = '#98a2ad'
  pen.font = '600 40px "Sofia Sans Extra Condensed Variable"'
  pen.fillText(note, WIDTH / 2, 1296, WIDTH - 120)

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('no image')
  return new File([blob], 'zestion-card.png', { type: 'image/png' })
}

/** Opens the phone's share sheet, or saves the file where there is none. */
export async function shareFile(file: File): Promise<'shared' | 'saved'> {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
    } catch (error) {
      // Closing the share sheet is not a failure.
      if ((error as DOMException).name !== 'AbortError') throw error
    }
    return 'shared'
  }
  const link = document.createElement('a')
  const url = URL.createObjectURL(file)
  link.href = url
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return 'saved'
}
