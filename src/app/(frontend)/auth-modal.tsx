"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { useVG } from "./vg-store"

type Mode = "login" | "signup" | "join"

export function AuthModal({ mode, onClose, onMode, onSuccess }: {
  mode: Mode; onClose: () => void; onMode: (mode: Mode) => void; onSuccess: () => void
}) {
  const { login, signup } = useVG()
  const [show, setShow] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [remember, setRemember] = useState(false)
  const [consent, setConsent] = useState(false)
  const dialogRef = useRef<HTMLElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => { setError("") }, [mode])
  useEffect(() => {
    const dialog = dialogRef.current
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const focusable = () => Array.from(dialog?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ) ?? []).filter((element) => element.offsetParent !== null)
    focusable()[0]?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); closeRef.current(); return }
      if (event.key !== "Tab") return
      const items = focusable()
      if (!items.length) { event.preventDefault(); dialog?.focus(); return }
      if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length - 1].focus() }
      else if (!event.shiftKey && document.activeElement === items[items.length - 1]) { event.preventDefault(); items[0].focus() }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = oldOverflow
      document.removeEventListener("keydown", onKeyDown)
      previous?.focus()
    }
  }, [mode])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    if (mode === "signup" && password !== confirm) { setError("Both passwords must match."); return }
    if (mode === "signup" && username.trim().length < 3) { setError("Use at least 3 characters for your username."); return }
    setBusy(true)
    try {
      const result = mode === "signup"
        ? await signup({ username: username.trim(), email: email.trim(), password, consent })
        : await login(email, password, remember)
      if (result.ok) onSuccess()
      else setError(result.message)
    } catch {
      setError("Account storage is temporarily unavailable. Please try again shortly.")
    } finally { setBusy(false) }
  }

  if (mode === "join") return <div className="modal-backdrop join-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="join-modal" ref={dialogRef} role="dialog" aria-labelledby="join-title" aria-describedby="join-description" aria-modal="true" tabIndex={-1}><button aria-label="Close" className="join-close" onClick={onClose} type="button">×</button><span className="join-eyebrow">GAMETHREAD COMMUNITY</span><h2 id="join-title">Join to take part</h2><p id="join-description">Create an account to save games and explore member features.</p><div className="join-actions"><button className="button primary full" onClick={() => onMode("signup")} type="button">Sign up free</button><button className="button secondary full" onClick={() => onMode("login")} type="button">Log in</button></div><button className="join-continue" onClick={onClose} type="button">Continue browsing</button></section></div>
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="auth-card" ref={dialogRef} role="dialog" aria-label={mode === "signup" ? "Create demo account" : "Demo login"} aria-modal="true" tabIndex={-1}>
        <button aria-label="Close" className="close-button" onClick={onClose} type="button">×</button>
        {mode === "login" && <span className="eyebrow">WELCOME BACK</span>}
        <h2>{mode === "signup" ? "Create your account" : "Log in"}</h2>
        <p>{mode === "signup" ? "New accounts and saved games sync through MongoDB Atlas." : "Sign in to an Atlas account or an existing browser-only demo account."}</p>
        <form onSubmit={submit}>
          {mode === "signup" && <label>Username<input autoComplete="username" minLength={3} maxLength={32} required value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Choose a username" /></label>}
          <label>{mode === "signup" ? "Email" : "Email or username"}<input autoComplete={mode === "signup" ? "email" : "username"} required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" type={mode === "signup" ? "email" : "text"} /></label>
          <label>Password<span className="password-wrap"><input autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={mode === "signup" ? 8 : 1} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" type={show ? "text" : "password"} /><button aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} type="button">{show ? "Hide" : "Show"}</button></span></label>
          {mode === "signup" && <><label>Confirm password<input required value={confirm} onChange={(event) => setConfirm(event.target.value)} autoComplete="new-password" type={show ? "text" : "password"} /></label><label className="check-label"><input checked={consent} onChange={(event) => setConsent(event.target.checked)} required type="checkbox" /> I agree to store my account details and saved games in GameThread Atlas database.</label></>}
          {mode === "login" && <label className="check-label"><input checked={remember} onChange={(event) => setRemember(event.target.checked)} type="checkbox" /> Remember me</label>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button primary full" disabled={busy} type="submit">{busy ? "Please wait…" : mode === "signup" ? "Create account" : "Log in"}</button>
        </form>
        <p className="switch-auth">{mode === "signup" ? "Already a member?" : "New here?"} <button onClick={() => onMode(mode === "signup" ? "login" : "signup")} type="button">{mode === "signup" ? "Log in" : "Sign up"}</button></p>
      </section>
    </div>
  )
}
