import { useReducedMotion as useFramerReducedMotion } from 'framer-motion'

export function useReducedMotion(): boolean {
  const framerReduced = useFramerReducedMotion()
  return Boolean(framerReduced)
}
