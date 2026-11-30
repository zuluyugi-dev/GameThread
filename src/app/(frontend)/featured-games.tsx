"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { featuredArtworkCount, featuredArtworkPath } from "@/lib/game-artwork"
import type { GameView } from "@/lib/games"
import "./featured-games.css"

export function FeaturedGames({ games, onOpen, reduceMotion }: { games: GameView[]; onOpen: (game: GameView) => void; reduceMotion: boolean }) {
  const [index, setIndex] = useState(0)
  const [artwork, setArtwork] = useState<Record<string, number>>({})
  const [paused, setPaused] = useState(false)
  const [interacting, setInteracting] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [systemReduced, setSystemReduced] = useState(false)
  const [inView, setInView] = useState(true)
  const [preloadIndex, setPreloadIndex] = useState<number | null>(null)
  const viewportRef = useRef<HTMLElement>(null)
  const bag = useRef<number[]>([])
  const ready = useRef(new Set<string>())
  const currentIndex = useRef(index)
  currentIndex.current = index
  useEffect(() => {
    const current = index
    bag.current = bag.current.filter(i => i !== current && i < games.length)
    if (!bag.current.length) {
      bag.current = games.map((_, i) => i).filter(i => i !== current)
      for (let i = bag.current.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[bag.current[i], bag.current[j]] = [bag.current[j], bag.current[i]]
      }
    }
    setPreloadIndex(bag.current[0] ?? null)
  }, [index, games.length])
  const artworkPath = (slug: string) => featuredArtworkPath(slug, artwork[slug] ?? (featuredArtworkCount(slug) - 1))
  const show = (target: number) => {
    const previous = currentIndex.current
    if (target === previous) return
    const slug = games[previous]?.slug
    if (slug) {
      const count = featuredArtworkCount(slug)
      if (count > 1) {
        const step = 1 + Math.floor(Math.random() * (count - 1))
        setArtwork(choices => ({ ...choices, [slug]: ((choices[slug] ?? (count - 1)) + step) % count }))
      }
    }
    currentIndex.current = target
    setIndex(target)
  }
  const next = () => {
    const pending = preloadIndex === null ? undefined : games[preloadIndex]
    if (preloadIndex === null || !pending || preloadIndex === currentIndex.current || !ready.current.has(artworkPath(pending.slug))) return
    bag.current = bag.current.filter(i => i !== preloadIndex)
    show(preloadIndex)
  }
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setSystemReduced(media.matches)
    const visibility = () => setHidden(document.hidden)
    sync()
    media.addEventListener("change", sync)
    document.addEventListener("visibilitychange", visibility)
    return () => { media.removeEventListener("change", sync); document.removeEventListener("visibilitychange", visibility) }
  }, [])
  useEffect(() => {
    const element = viewportRef.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (paused || interacting || hidden || !inView || reduceMotion || systemReduced || games.length < 2) return
    const timer = window.setInterval(next, 6000)
    return () => clearInterval(timer)
  }, [paused, interacting, hidden, inView, reduceMotion, systemReduced, games.length, preloadIndex, artwork])
  const game = games[index] ?? games[0]
  if (!game) return null
  return <section ref={viewportRef} data-autoplay={!(paused || interacting || hidden || !inView || reduceMotion || systemReduced)} className={`hero featured-carousel${reduceMotion || systemReduced ? " featured-static" : ""}`} aria-label="Featured game guides" aria-roledescription="carousel" onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)} onFocusCapture={() => setInteracting(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false) }}>
    {games.map((item, i) => {
      if (i !== index && i !== preloadIndex) return null
      const src = artworkPath(item.slug)
      return <div className={`featured-art${i === index ? " is-current" : ""}`} key={src} aria-hidden="true">
        <Image src={src} alt="" fill quality={85} sizes="100vw" loading="eager" onLoad={() => ready.current.add(src)} className="cover-image" />
      </div>
    })}
    <div className="hero-shade" />
    <div className="hero-content"><div className="featured-copy" key={game.slug}><h1>{game.title}</h1><p>{game.overview}</p><div className="hero-actions"><button className="button primary" onClick={() => onOpen(game)} type="button">Read guide <span aria-hidden="true">↗</span></button></div></div></div>
    <div className="featured-controls"><button aria-label="Previous featured game" onClick={() => { bag.current = []; show((index - 1 + games.length) % games.length) }} type="button">←</button><div className="featured-dots">{games.map((item, i) => <button className="featured-dot" key={item.slug} aria-label={`Show ${item.title}`} aria-current={i === index ? "true" : undefined} onClick={() => { bag.current = []; show(i) }} type="button"><span /></button>)}</div><button aria-label="Next featured game" onClick={next} type="button">→</button><button className="featured-pause" aria-label={paused ? "Play featured slideshow" : "Pause featured slideshow"} aria-pressed={paused} onClick={() => setPaused(value => !value)} type="button">{paused ? "▶" : "Ⅱ"}</button></div>
  </section>
}
