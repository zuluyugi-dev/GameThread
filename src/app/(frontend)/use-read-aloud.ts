"use client"

import { useEffect, useRef, useState } from "react"

export function useReadAloud() {
  const [supported, setSupported] = useState(false)
  const [status, setStatus] = useState("Ready to read this page")
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle")
  const utterances = useRef<SpeechSynthesisUtterance[]>([])
  const generation = useRef(0)

  useEffect(() => {
    const available = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window
    setSupported(available)
    if (!available) setStatus("Read aloud is unavailable in this browser")
    return () => {
      generation.current++
      if (available) window.speechSynthesis.cancel()
    }
  }, [])

  const stop = () => {
    generation.current++
    if (supported) window.speechSynthesis.cancel()
    utterances.current = []
    setState("idle")
    setStatus("Reading stopped")
  }

  const play = (text: string, rate: number) => {
    if (!supported) return
    if (state === "paused") {
      window.speechSynthesis.resume()
      setState("playing")
      setStatus("Reading this page aloud")
      return
    }
    generation.current++
    const current = generation.current
    window.speechSynthesis.cancel()
    const chunks = text.replace(/\s+/g, " ").trim().match(/.{1,180}(?:\s|$)|\S{1,180}/g) ?? []
    if (!chunks.length) { setStatus("There is no page text to read"); return }
    utterances.current = chunks.map((chunk) => {
      const utterance = new SpeechSynthesisUtterance(chunk)
      utterance.rate = rate
      utterance.lang = document.documentElement.lang || "en"
      return utterance
    })
    const read = (index: number) => {
      if (generation.current !== current) return
      const utterance = utterances.current[index]
      if (!utterance) { setState("idle"); setStatus("Finished reading this page"); return }
      utterance.onstart = () => {
        if (generation.current !== current) return
        setState("playing")
        setStatus("Reading this page aloud")
      }
      utterance.onend = () => read(index + 1)
      utterance.onerror = () => {
        if (generation.current !== current) return
        setState("idle")
        setStatus("Speech could not start. Check your device voice and audio settings, then try again.")
      }
      window.speechSynthesis.speak(utterance)
    }
    setState("playing")
    setStatus("Starting read aloud…")
    read(0)
  }

  const pause = () => {
    if (!supported || state !== "playing") return
    window.speechSynthesis.pause()
    setState("paused")
    setStatus("Reading paused — press play to resume")
  }

  return { supported, state, status, play, pause, stop }
}
