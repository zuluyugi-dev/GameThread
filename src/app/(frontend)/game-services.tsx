"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { featuredArtworkCount, featuredArtworkPath } from "@/lib/game-artwork"
import type { GameView } from "@/lib/games"
import videos from "@/lib/game-videos.json"
import snapshot from "@/lib/news-snapshot.json"
import { useVG } from "./vg-store"
import "./game-services.css"

const trailers: Record<string, string[]> = videos
type NewsStory = typeof snapshot[number] & { outlet?: string; summary?: string }

const press: NewsStory[] = [
  { slug:"silksong", date:"2026-11-27", outlet:"PC Gamer", title:"Silksong sets a December date for Sea of Sorrow", summary:"Team Cherry's first content update takes Hornet into a nautical setting. The free expansion is scheduled for December 11.", url:"https://www.pcgamer.com/games/action/silksong-is-getting-a-free-expansion-its-first-content-update-since-launch-in-2-weeks/" },
  { slug:"dave-the-diver", date:"2026-10-08", outlet:"PC Gamer", title:"Dave the Diver is heading into Subnautica 2 waters", summary:"An upcoming crossover sends Dave into an alien ocean where he can collect resources and catch unfamiliar fish. The content pack is planned for early 2027.", url:"https://www.pcgamer.com/games/adventure/subnautica-2-fans-can-finally-hunt-and-kill-those-pesky-nibbler-mangos-in-dave-the-divers-crossover-dlc/" },
  { slug:"hades-ii", date:"2026-03-26", outlet:"GameSpot", title:"Hades II gets an Xbox and Game Pass release date", summary:"The March Xbox Partner Preview confirmed an April 14 Xbox debut for Supergiant's sequel, with Game Pass and Xbox Play Anywhere support.", url:"https://www.gamespot.com/articles/xbox-stream-confirms-more-game-pass-titles-hades-2-and-meat-boy-3d-releasing-very-soon/1100-6539041/" },
  { slug:"terraria", date:"2026-01-28", outlet:"PC Gamer", title:"Terraria's Bigger & Boulder update expands crafting and world seeds", summary:"Version 1.4.5 adds hundreds of items and changes crafting and inventory management. A new skyblock seed asks players to progress from a floating island with scarce resources.", url:"https://www.pcgamer.com/games/survival-crafting/terrarias-ginormous-3-years-in-the-making-1-4-5-update-is-live-a-full-15-years-after-the-game-was-deemed-finished/" },
]

const newsDate = new Intl.DateTimeFormat("en", { month:"short", day:"numeric", year:"numeric", timeZone:"UTC" })

function StoryDialog({ story, game, close, openGuide }: { story:NewsStory; game:GameView; close:()=>void; openGuide:()=>void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { dialog.current?.showModal() }, [])
  return <dialog className="gt-news-dialog" ref={dialog} onClose={close} aria-labelledby="gt-story-title">
    <button className="gt-story-dismiss" type="button" aria-label="Close article" onClick={() => dialog.current?.close()}>?</button>
    <div className="gt-story-dialog-art"><Image src={featuredArtworkPath(game.slug, featuredArtworkCount(game.slug)-1)} alt="" fill sizes="(max-width: 760px) 100vw, 760px" /></div>
    <div className="gt-story-dialog-copy">
      <p className="gt-story-meta"><strong>{story.outlet || "Publisher update"}</strong><time dateTime={story.date}>{newsDate.format(new Date(story.date+"T00:00:00Z"))}</time></p>
      <h2 id="gt-story-title">{story.title}</h2>
      {story.summary && <p>{story.summary}</p>}
      <h3>About {game.title}</h3><p>{game.overview}</p>
      <div className="gt-story-dialog-actions">
        <a className="button primary" href={story.url} target="_blank" rel="noreferrer">Read at {story.outlet || "the publisher"}</a>
        <button className="button secondary" type="button" onClick={() => { dialog.current?.close(); close(); openGuide() }}>Open game guide</button>
      </div>
    </div>
  </dialog>
}

const curated: NewsStory[] = [
  { slug:"hytale", date:"2026-01-13", title:"Hytale opens its sandbox to Early Access players", url:"https://hytale.com/news/2026/1/hytale-is-finally-here" },
  { slug:"minecraft", date:"2022-06-07", title:"The Wild Update brings mangrove swamps and the deep dark", url:"https://www.minecraft.net/en-us/article/the-wild-update-here" },
  { slug:"stardew-valley", date:"2024-03-19", title:"Stardew Valley 1.6 adds a farm type and new festivals", url:"https://www.stardewvalley.net/stardew-valley-1-6-update-full-changelog/" }
]

export function GameTrailer({ game, video, headline }: { game:GameView; video?:string[]; headline?:string }) {
  const [playing,setPlaying] = useState(false)
  const [id, channel] = video ?? trailers[game.slug]
  return <section className="gt-trailer"><h3>{headline || game.title+" trailer"}</h3>
    {playing ? <iframe title={game.title+" trailer"} src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} allow="autoplay; fullscreen; encrypted-media" allowFullScreen /> :
      <button type="button" onClick={()=>setPlaying(true)} aria-label={"Play "+game.title+" trailer"}><img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy"/><strong>▶ Play trailer</strong></button>}
    <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer">{channel} on YouTube ↗</a>
  </section>
}

export function Newsroom({ games,onOpen }: {games:GameView[];onOpen:(game:GameView)=>void}) {
  const [selected,setSelected]=useState("")
  const [live,setLive]=useState<typeof snapshot>([])
  const [limit,setLimit]=useState(6)
  const [showAll, setShowAll] = useState(false)
  const [featuredIndex, setFeaturedIndex] = useState(0)
  const featuredTrack = useRef<HTMLDivElement>(null)
  const [preview, setPreview] = useState<NewsStory | null>(null)
  useEffect(()=>{
    const controller=new AbortController()
    if(!["minecraft","hytale"].includes(selected)) {
      fetch(selected ? "/api/news?game="+encodeURIComponent(selected) : "/api/news",{signal:controller.signal})
        .then(r=>r.ok?r.json():[]).then(items=>{if(!controller.signal.aborted)setLive(items)}).catch(()=>{})
    }
    return ()=>controller.abort()
  },[selected])
  const stories = Array.from(new Map<string, NewsStory>([...curated, ...snapshot, ...live, ...press].map(story => [story.url, story])).values()).sort((a,b) => b.date.localeCompare(a.date))
  const gamesBySlug = new Map(games.map(game => [game.slug, game]))
  const available = stories.filter(story => gamesBySlug.has(story.slug) && (!selected || story.slug === selected))
  const topStories = [...available.filter(story => story.outlet), ...available.filter(story => !story.outlet)]
  const featured = topStories.filter((story,index) => topStories.findIndex(item => item.slug === story.slug) === index).slice(0,4)
  const feed = available.filter(story => !featured.some(item => item.url === story.url))
  const trending = Array.from(new Set(stories.map(story => story.slug))).map(slug => gamesBySlug.get(slug)).filter((game): game is GameView => !!game).slice(0,10)
  const previewGame = preview ? gamesBySlug.get(preview.slug) : undefined

  function filterGame(slug: string) {
    setSelected(slug)
    setLive([])
    setLimit(6)
    setShowAll(false)
    setFeaturedIndex(0)
    if (featuredTrack.current) featuredTrack.current.scrollLeft = 0
  }

  function renderStory(story: NewsStory, layout: "lead" | "preview" | "feed") {
    const game = gamesBySlug.get(story.slug)
    if (!game) return null
    return <article className={`gt-story gt-story-${layout}`} key={story.url}>
      <div className="gt-story-art">
        <Image src={featuredArtworkPath(game.slug, featuredArtworkCount(game.slug) - 1)} alt="" fill sizes={layout === "feed" ? "(max-width: 820px) 30vw, 260px" : layout === "lead" ? "(max-width: 820px) 100vw, 800px" : "(max-width: 820px) 100vw, 260px"} />
      </div>
      <div className="gt-story-copy">
        <p className="gt-story-meta"><strong>{story.outlet || game.title}</strong><time dateTime={story.date}>{newsDate.format(new Date(story.date + "T00:00:00Z"))}</time></p>
        <h3><button className="gt-story-open" type="button" onClick={() => setPreview(story)}>{story.title}{layout !== "feed" && <span className="gt-story-read" aria-hidden="true">Read story <span>→</span></span>}</button></h3>
        {layout === "lead" && story.summary && <p className="gt-lead-summary">{story.summary}</p>}
      </div>
    </article>
  }

  return <main id="main-content" className="content-wrap page-main gt-news">
    <header className="gt-news-header">
      <h1>Game news</h1>
      <label>Filter by game<select value={selected} onChange={event => filterGame(event.target.value)}><option value="">All games</option>{games.map(game => <option key={game.slug} value={game.slug}>{game.title}</option>)}</select></label>
    </header>
    {trending.length > 0 && <nav className="gt-news-topics" aria-label="Games in the news"><strong>In the news</strong>{trending.slice(0,5).map(game => <button type="button" aria-pressed={selected === game.slug} key={game.slug} onClick={() => filterGame(selected === game.slug ? "" : game.slug)}>{game.title}</button>)}</nav>}
    {featured.length > 0 && <div className="gt-news-desk">
      <section aria-labelledby="gt-featured-stories">
        <h2 className="gt-news-section-title" id="gt-featured-stories">Top stories</h2>
        <div className="gt-news-featured" ref={featuredTrack} onScroll={event => {
          const track = event.currentTarget
          const first = track.firstElementChild as HTMLElement | null
          if (first && track.clientWidth) setFeaturedIndex(Math.round(track.scrollLeft / first.offsetWidth))
        }}>
          {featured.map((story, index) => renderStory(story, index === 0 ? "lead" : "preview"))}
        </div>
        {featured.length > 1 && <div className="gt-news-dots" role="group" aria-label="Featured stories">
          {featured.map((story, index) => <button type="button" key={story.url} aria-label={`Show story ${index + 1} of ${featured.length}`} aria-current={featuredIndex === index ? "true" : undefined} onClick={() => {
            const track = featuredTrack.current
            if (track) track.scrollTo({ left: index * track.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
          }}><span /></button>)}
        </div>}
      </section>
      {feed.length > 0 && <section className="gt-news-latest" aria-labelledby="gt-latest-stories">
        <div className="gt-news-latest-heading">
          <h2 className="gt-news-section-title" id="gt-latest-stories">Latest news</h2>
          {feed.length > 3 && <button type="button" className="gt-news-view-all" aria-expanded={showAll} aria-controls="gt-news-feed" onClick={() => setShowAll(value => !value)}>{showAll ? "Show fewer" : "View all"}</button>}
        </div>
        <div id="gt-news-feed" className={showAll ? "gt-news-feed is-expanded" : "gt-news-feed"}>
          {feed.slice(0, showAll ? feed.length : limit).map((story, index) => (
            <div className={index >= limit ? "gt-news-mobile-only" : undefined} key={story.url}>{renderStory(story, "feed")}</div>
          ))}
        </div>
        {feed.length > limit && <button type="button" className="button secondary gt-news-more" onClick={() => setLimit(limit + 6)}>More stories</button>}
      </section>}
    </div>}
    {available.length === 0 && <p>No news is available for this game yet.</p>}
    {trending.length > 0 && <section aria-labelledby="gt-trending-games">
      <h2 id="gt-trending-games" className="gt-news-section-title">Trending games</h2>
      <p className="gt-trending-note">Based on the latest coverage in GameThread.</p>
      <div className="gt-trending-grid">{trending.map(game => <button type="button" key={game.slug} onClick={() => onOpen(game)}><span><Image src={game.cover} alt="" fill sizes="(max-width: 540px) 42vw, 230px" /></span><strong>{game.title}</strong></button>)}</div>
    </section>}
    {preview && previewGame && <StoryDialog story={preview} game={previewGame} close={() => setPreview(null)} openGuide={() => onOpen(previewGame)} />}
    {(!selected || ["core-keeper","terraria","minecraft","vampire-survivors"].includes(selected)) && <h2>Watch the updates</h2>}<div className="gt-news-grid">{["core-keeper","terraria","minecraft","vampire-survivors"].filter(s=>!selected||s===selected).map(slug=>{
      const game=games.find(g=>g.slug===slug)
      const titles: Record<string,string> = {"core-keeper":"Core Keeper ? Riders of the Underground",terraria:"Terraria ? Bigger & Boulder",minecraft:"Minecraft ? The Wild Update","vampire-survivors":"Vampire Survivors ? Legacy of the Bloodmoon"}
      return game && <GameTrailer key={slug} game={game} headline={titles[slug]} video={slug==="core-keeper"?["0yxFuxcr6_U","Core Keeper"]:undefined}/>
    })}</div>
  </main>
}

type Ticket = { _id:string;subject:string;status:string;topic?:string;kind?:string;senderEmail?:string|null;message?:string;reply?:string }
export function SupportDesk({login, staffOnly = false}:{login?:()=>void; staffOnly?:boolean}){
  const {currentUser}=useVG()
  const [needsStaffLogin, setNeedsStaffLogin] = useState(false)
  const [agent,setAgent]=useState(false)
  const [tickets,setTickets]=useState<Ticket[]>([])
  const [notice,setNotice]=useState("")
  const [busy,setBusy]=useState(false)
  useEffect(()=>{
    let active=true
    setTickets([]);setAgent(false);setNotice("")
    if(currentUser)fetch(staffOnly ? "/api/support?staff=1" : "/api/support",{cache:"no-store"}).then(async r=>{
      if (r.status === 403 || r.status === 401) {
        if (active && staffOnly) setNeedsStaffLogin(true)
        else if (active) setNotice("Sign in with your GameThread account to see your requests.")
        return
      }
      if(!r.ok)throw Error("Ticket history is unavailable.")
      const result=await r.json()
      if(active){setTickets(result.tickets);setAgent(result.agent)}
    }).catch(error=>{if(active)setNotice(error.message)})
    return ()=>{active=false}
  },[currentUser?.id, staffOnly])
  return <section data-staff-inbox={staffOnly} id={staffOnly ? undefined : "main-content"} className={staffOnly ? "gt-support" : "content-wrap page-main gt-support"}><h1>{staffOnly ? "Staff inbox" : "GameThread support"}</h1>
    {!staffOnly && <>
    <details><summary>Where are my saved games?</summary><p>Sign in with the account you used to save them, then open Saved in the navigation.</p></details>
    <details><summary>How do I change colors or text size?</summary><p>Open Settings from the navigation and choose your theme, contrast mode, and text size.</p></details>
    <h2>Ask a moderator or administrator</h2><p>Send a private request and check this page for the reply.</p>{currentUser?<><form onSubmit={async e=>{
      e.preventDefault();const form=e.currentTarget;const fields=new FormData(form)
      setBusy(true);setNotice("")
      try{const r=await fetch("/api/support",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(fields))})
        const ticket=await r.json();if(!r.ok)throw Error(ticket.message)
        setTickets(old=>[ticket,...old]);form.reset();setNotice("Your request was received.")
      }catch(error){setNotice(error instanceof Error?error.message:"Please try again.")}finally{setBusy(false)}
    }}><label>Send to<select name="topic"><option value="Moderator">Moderator</option><option value="Administrator">Administrator</option><option value="General support">General support</option></select></label><label>Request type<select name="kind"><option>Question</option><option>Report</option></select></label><label>Subject<input name="subject" required maxLength={100}/></label><label>How can we help?<textarea name="message" required maxLength={2000} rows={5}/></label><button className="button primary" disabled={busy}>{busy?"Sending…":"Send request"}</button></form>
    </>:<button className="button primary" onClick={login}>Log in to ask staff</button>}</>}
    {staffOnly && needsStaffLogin && <form className="gt-staff-login" onSubmit={async event => {
      event.preventDefault()
      const fields = new FormData(event.currentTarget)
      setBusy(true)
      setNotice("")
      try {
        const response = await fetch("/api/auth/login", {
          method:"POST", headers:{"Content-Type":"application/json"},
          body:JSON.stringify({ identity:fields.get("identity"), password:fields.get("password"), staff:true }),
        })
        const result = await response.json()
        if (!response.ok) throw Error(result.message || "Sign-in failed.")
        window.location.assign("/admin-portal")
      } catch (error) {
        setNotice(error instanceof Error ? error.message : "Sign-in failed.")
      } finally {
        setBusy(false)
      }
    }}>
      <p>Use your server-authorized staff account to open player messages.</p>
      <label>Email or username<input name="identity" autoComplete="username" required /></label>
      <label>Password<input name="password" autoComplete="current-password" type="password" required /></label>
      <button className="button primary" disabled={busy}>Sign in to inbox</button>
    </form>}
    {(!staffOnly || agent) && <h2>{agent ? "Incoming requests" : "Your requests"}</h2>}{agent && !staffOnly && <Link href="/admin-portal">Open staff inbox in the admin panel</Link>}{agent && tickets.length === 0 && <p>No requests yet.</p>}{tickets.map(t=><details className="gt-mail-thread" key={t._id}><summary><span className="gt-mail-from">{agent ? t.senderEmail || "Account email unavailable" : t.topic || "Support"}</span><strong>{t.subject}</strong><span className="gt-mail-status">{t.status}</span></summary><div className="gt-mail-body">{t.kind && <p>Type: {t.kind}</p>}{t.topic && <p>Send to: {t.topic}</p>}{t.message&&<p>{t.message}</p>}{t.reply&&<p><strong>Support reply</strong> {t.reply}</p>}{agent && <form onSubmit={async e=>{e.preventDefault();const form=e.currentTarget;const reply=String(new FormData(form).get("reply")||"").trim();try{const r=await fetch("/api/support",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:t._id,reply})});if(!r.ok)throw Error();setTickets(old=>old.map(item=>item._id===t._id?{...item,reply,status:"Answered"}:item));form.reset()}catch{setNotice("Reply could not be saved.")}}}><label>Reply<textarea name="reply" required maxLength={2000}/></label><button className="button secondary">Send reply</button></form>}</div></details>)}
    <p role="status">{notice}</p></section>
}
