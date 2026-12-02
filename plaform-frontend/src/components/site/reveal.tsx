import { useEffect, useRef, useState, type ReactNode } from "react"
import { animate, motion, useInView, useReducedMotion } from "motion/react"
import { cn } from "@gehmit/ui/cn"

/**
 * Micro-animations du site : apparition au défilement et compteur. Elles
 * respectent `prefers-reduced-motion` : sans animation, le contenu est simplement là.
 */

const ease = [0.22, 1, 0.36, 1] as const

/** Apparition douce (fondu + montée de 14 px) quand l'élément entre à l'écran. */
export function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
}: {
  children: ReactNode
  delay?: number
  className?: string
  as?: "div" | "li" | "article"
}) {
  const Tag = motion[as]
  return (
    <Tag
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.55, delay, ease }}
      className={className}
    >
      {children}
    </Tag>
  )
}

/** Nombre qui monte jusqu'à sa valeur ; `value` peut porter un suffixe (« 200+ »). */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const match = value.match(/^(\d+)(.*)$/)
  const target = match ? Number(match[1]) : 0
  const suffix = match ? match[2] : ""
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" })
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (!inView || reduce || !match) return
    const controls = animate(0, target, {
      duration: 1.1,
      ease,
      onUpdate: (v) => setShown(Math.round(v)),
    })
    return () => controls.stop()
  }, [inView, reduce, target, match])

  if (!match) return <span className={className}>{value}</span>
  return (
    <span ref={ref} className={cn("tnum", className)}>
      <span aria-hidden>
        {reduce || !inView ? (reduce ? target : 0) : shown}
        {suffix}
      </span>
      <span className="sr-only">{value}</span>
    </span>
  )
}
