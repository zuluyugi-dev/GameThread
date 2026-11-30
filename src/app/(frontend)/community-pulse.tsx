"use client"

import { useState } from "react"
import type { GameView } from "@/lib/games"
import { useVG } from "./vg-store"

const posts = [1,1,2,2,2,3,5,2,1,1,2,1,1,1,2,3,1,1,2,1,2,3,2,2,3,3,5,2,1,2]
const tips = [0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1,0,0,1,2,1,0,0,1,1,1,2,1,0,0]
const heat = Array.from({ length: 42 }, (_, i) => (i * 7 + Math.floor(i / 7) * 3 + i % 5) % 6)
function Glyph({ kind = "chart" }: { kind?: string }) {
 const paths: Record<string, string> = { users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M17 4a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-4", book: "M12 5C8 2 4 3 2 4v16c4-2 7-1 10 1 3-2 6-3 10-1V4c-3-1-7-2-10 1Zm0 0v16", chat: "M21 11a9 8 0 0 1-9 8H7l-5 3 2-7a8 8 0 1 1 17-4Z", alert: "M12 3 2 21h20ZM12 9v5M12 18h.01", chart: "M4 20v-6M10 20V8M16 20V3", download: "M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6", check: "M20 7 9 18l-5-5" }
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[kind] ?? paths.chart} /></svg>
}

export function CommunityPulse({ games }: { games: GameView[] }) {
 const { users, communityPosts, reports, audit } = useVG()
 const [days, setDays] = useState("30")
 const [point, setPoint] = useState<number | null>(null)
 const count = Number(days)
 const series = posts.slice(-count), secondary = tips.slice(-count)
 const x = (i: number) => 40 + i * 600 / (count - 1)
 const y = (v: number) => 190 - v * 27
 const line = (values: number[]) => values.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ")
 const statuses = ["Pending", "Actioned", "Dismissed"]
 const statusCounts = statuses.map(status => reports.filter(r => r.status === status).length)
 const total = statusCounts.reduce((a, b) => a + b, 0)
 const p = total ? statusCounts[0] / total * 100 : 0
 const r = total ? statusCounts[1] / total * 100 : 0
 const ranking = games.slice(0, 5)
 const exportData = () => {
  const csv = "Simulated demo analytics\nDay,Demo posts,Published tips\n" + series.map((v,i) => `${i+1},${v},${secondary[i]}`).join("\n")
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }))
  const a = document.createElement("a"); a.href = url; a.download = "community-pulse-demo.csv"; a.click(); URL.revokeObjectURL(url)
 }
 return <div className="pulse-dashboard">
  <header className="pulse-heading"><div><span className="pulse-eyebrow">GAMETHREAD ADMIN / OVERVIEW</span><h1>Dashboard</h1><p>Activity, guides, and moderation for GameThread at a glance.</p></div><div className="pulse-tools"><span className="pulse-demo"><Glyph /> Analytics</span><label className="pulse-range"><span className="sr-only">Analytics date range</span><select value={days} onChange={e => { setDays(e.target.value); setPoint(null) }}><option value="30">Last 30 days</option><option value="14">Last 14 days</option><option value="7">Last 7 days</option></select></label><button onClick={exportData}><Glyph kind="download" />Export</button></div></header>
  <div className="pulse-kpis">{[["Local accounts",users.length,"users"],["Game guides",games.length,"book"],["Community posts",communityPosts.filter(p=>p.status === "Published").length,"chat"],["Pending reports",statusCounts[0],"alert"]].map(([label,value,icon])=><div key={label}><span><small>{label}</small><strong>{value}</strong></span></div>)}</div>
  <div className="pulse-primary">
   <section className="pulse-panel pulse-activity"><h2>Community Activity</h2><p>Simulated posts and tips over {days} sample days.</p><div className="pulse-chart-layout"><div className="pulse-line-chart"><svg viewBox="0 0 665 225" role="img" aria-label={`Simulated community activity for ${days} days. Solid line: posts; dashed line: published tips.`}><defs><linearGradient id="pulse-area" x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--theme-chart-primary)" stopOpacity=".23"/><stop offset="1" stopColor="var(--theme-chart-primary)" stopOpacity="0"/></linearGradient></defs>{[0,1,2,3,4,5,6].map(v=><g key={v}><line x1="40" x2="640" y1={y(v)} y2={y(v)} className="pulse-grid"/><text x="25" y={y(v)+4} textAnchor="end">{v}</text></g>)}{Array.from({length:7},(_,i)=><g key={i}><line x1={40+i*100} x2={40+i*100} y1="28" y2="190" className="pulse-grid"/><text x={40+i*100} y="216" textAnchor="middle">Day {1+Math.round(i*(count-1)/6)}</text></g>)}<path d={`${line(series)} L640,190 L40,190Z`} fill="url(#pulse-area)"/><path d={line(series)} className="pulse-post-line"/><path d={line(secondary)} className="pulse-tip-line"/>{series.map((v,i)=><g key={i}><circle cx={x(i)} cy={y(v)} r="3.5" fill="var(--theme-chart-primary)"/><circle cx={x(i)} cy={y(secondary[i])} r="3" fill="var(--theme-chart-secondary)"/><rect x={x(i)-600/count/2} y="20" width={600/count} height="175" fill="transparent" onMouseEnter={()=>setPoint(i)} onMouseLeave={()=>setPoint(null)}><title>Day {i+1}: {v} posts, {secondary[i]} tips (simulated)</title></rect></g>)}</svg><div className="pulse-chart-readout" aria-live="polite">{point !== null && `Day ${point+1} · ${series[point]} posts · ${secondary[point]} tips`}</div></div><div className="pulse-legend"><span><i/>Demo posts<small>Total: {series.reduce((a,b)=>a+b,0)}</small></span><span><i/>Demo tips<small>Total: {secondary.reduce((a,b)=>a+b,0)}</small></span></div></div></section>
   <section className="pulse-panel"><h2>Report Status <em>(Current)</em></h2><p>Moderation reports by status.</p><div className="pulse-donut-layout"><div className="pulse-donut" role="img" aria-label={statuses.map((s,i)=>`${s}: ${statusCounts[i]}`).join(", ")} style={{background:total ? `conic-gradient(var(--theme-chart-primary) 0 ${p}%, var(--theme-chart-secondary) ${p}% ${p+r}%, var(--theme-chart-tertiary) ${p+r}% 100%)` : "var(--theme-raised)"}}><div><strong>{total}</strong><span>Total<br/>reports</span></div></div><div className="pulse-status-legend">{statuses.map((s,i)=><span key={s}><i style={{background:["var(--theme-chart-primary)","var(--theme-chart-secondary)","var(--theme-chart-tertiary)"][i]}}/>{s}<strong>{statusCounts[i]} <small>({total?Math.round(statusCounts[i]/total*100):0}%)</small></strong></span>)}</div></div></section>
  </div>
  <div className="pulse-secondary">
   <section className="pulse-panel"><h2>Weekly Activity Heatmap</h2><p>Simulated events by day and hour.</p><div className="pulse-heatmap"><span/>{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=><span key={d}>{d}</span>)}{Array.from({length:6},(_,row)=><div className="pulse-heat-row" key={row}><span>{row*4}–{row*4+3}</span>{heat.slice(row*7,row*7+7).map((v,i)=><div key={i} style={{background:["var(--theme-heat-0)","var(--theme-heat-1)","var(--theme-heat-2)","var(--theme-heat-3)","var(--theme-heat-4)","var(--theme-chart-primary)"][v]}} title={`${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}, ${row*4}:00–${row*4+3}:59: ${v} simulated events`}/>)}</div>)}</div><div className="pulse-heat-key"><span>Less</span>{["var(--theme-heat-0)","var(--theme-heat-1)","var(--theme-heat-2)","var(--theme-heat-3)","var(--theme-heat-4)","var(--theme-chart-primary)"].map(c=><i key={c} style={{background:c}}/>)}<span>More</span></div></section>
   <section className="pulse-panel"><h2>Top Game Guides</h2><p>Sample guide views; not measured activity.</p><div className="pulse-rankings">{ranking.map((g,i)=><div key={g.id}><span>{g.title}</span><div><i style={{width:`${100-i*17}%`}}/><small>{[620,420,310,190,140][i]}</small></div></div>)}</div></section>
   <section className="pulse-panel"><h2>Recent Activity</h2><p>Local activity; sample events appear when the log is empty.</p><div className="pulse-events">{audit.length ? [...audit].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,4).map(a=><article key={a.id}><Glyph kind="check"/><div><strong>{a.action}</strong><span>{a.reason}</span><small>{new Date(a.createdAt).toLocaleDateString()}</small></div></article>) : [["chat","New community post","A new adventure begins in the community.","2h ago"],["book","Game guide published","Minecraft — getting started.","5h ago"],["alert","Report submitted","Community content awaiting review.","8h ago"],["check","Report resolved","Content reviewed by a moderator.","12h ago"]].map(([icon,title,description,time])=><article key={title}><Glyph kind={icon}/><div><strong>{title}</strong><span>{description}</span></div><small>{time}</small></article>)}</div></section>
  </div>
 </div>
}
