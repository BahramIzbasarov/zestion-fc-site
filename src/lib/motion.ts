import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

gsap.registerPlugin(useGSAP)
// On slow frames skip ahead, so a sheet or card never sits half-open waiting for its tween.
gsap.ticker.lagSmoothing(0)
gsap.defaults({ ease: 'power3.out', duration: 0.38 })

export const motionOk = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches

export { gsap, useGSAP }
