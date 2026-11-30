"use client"
import { useState } from "react"
import { useVG } from "./vg-store"
import { csvRows } from "@/lib/csv"

function exportCsv(name: string, headings: string[], rows: string[][]) {
 const content = csvRows([headings,...rows])
 const url=URL.createObjectURL(new Blob([content],{type:"text/csv;charset=utf-8"}));const link=document.createElement("a");link.href=url;link.download=name;link.click();URL.revokeObjectURL(url)
}
export function ReportsWorkspace() {
 const {reports,audit,users}=useVG()
 const [tab,setTab]=useState<"reports"|"audit">("reports")
 const [query,setQuery]=useState("")
 const [status,setStatus]=useState("All statuses")
 const [period,setPeriod]=useState("all")
 const date=(value:string)=>new Date(value).toLocaleString("en-US",{month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit"})
 const inPeriod=(value:string)=>period==="all" || new Date(value).getTime()>=Date.now()-Number(period)*86400000
 const author=(id:string)=>users.find(user=>user.id===id)?.profile.displayName || "Demo system"
 const visibleReports=reports.filter(report=>inPeriod(report.createdAt)&&(status==="All statuses"||report.status===status)&&`${report.subject} ${report.reason} ${report.reporter} ${report.type}`.toLowerCase().includes(query.toLowerCase()))
 const visibleAudit=audit.filter(entry=>inPeriod(entry.createdAt)&&`${author(entry.actorId)} ${entry.action} ${entry.reason}`.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))
 const exportVisible=()=>tab==="reports" ? exportCsv("moderation-reports-demo.csv",["Date","Subject","Reporter","Type","Status","Reason"],visibleReports.map(r=>[r.createdAt,r.subject,r.reporter,r.type,r.status,r.reason])) : exportCsv("admin-audit-demo.csv",["Date","Admin","Action","Reason"],visibleAudit.map(a=>[a.createdAt,author(a.actorId),a.action,a.reason]))
 return <div className="reports-workspace"><header className="pulse-heading"><div><span className="pulse-eyebrow">GAMETHREAD ADMIN / INSIGHTS</span><h1>Reports</h1><p>Review moderation records, trace account actions, and export your library’s history.</p></div><div className="pulse-tools"><label className="pulse-range"><span className="sr-only">Report date range</span><select value={period} onChange={e=>setPeriod(e.target.value)}><option value="all">All time</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select></label><button type="button" onClick={exportVisible}>Export CSV</button></div></header>
 <div className="reports-metrics">{[[reports.length,"Total reports","Community records"],[reports.filter(r=>r.status==="Pending").length,"Awaiting review","Open moderation queue"],[reports.filter(r=>r.status!=="Pending").length,"Reviewed","Actioned or dismissed"],[audit.length,"Admin actions","Recorded activity"]].map(([value,label,detail])=><article key={label}><small>{label}</small><strong>{value}</strong><span>{detail}</span></article>)}</div>
 <section className="reports-ledger"><header><div><h2>Library records</h2><p>Local demo records. Exports include the current filters.</p></div><span>{tab==="reports"?visibleReports.length:visibleAudit.length} records</span></header><div className="reports-tabs" aria-label="Record type">{([['reports','Moderation reports'],['audit','Admin activity']] as const).map(([value,label])=><button key={value} type="button" aria-pressed={tab===value} onClick={()=>{setTab(value);setQuery("")}}>{label}<span>{value==="reports"?reports.length:audit.length}</span></button>)}</div>
 <div className="reports-filters"><label><span className="sr-only">Search report records</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={tab==="reports"?"Search subjects, reporters, or reasons…":"Search admins, actions, or reasons…"}/></label>{tab==="reports"&&<label><span className="sr-only">Report status</span><select value={status} onChange={e=>setStatus(e.target.value)}><option>All statuses</option><option>Pending</option><option>Actioned</option><option>Dismissed</option></select></label>}</div>
 {tab==="reports" ? <div className="reports-records">{visibleReports.map(report=><article key={report.id}><div className="reports-record-subject"><span className="reports-type">{report.type}</span><h3>{report.subject}</h3><p>{report.reason}</p></div><div className="reports-record-meta"><span className={`reports-status status-${report.status.toLowerCase()}`}>{report.status}</span><span>Reported by <strong>{report.reporter}</strong></span><time>{date(report.createdAt)}</time></div></article>)}{!visibleReports.length&&<div className="reports-empty"><h3>No matching reports</h3><p>Try another search, status, or date range.</p></div>}</div> : <div className="reports-timeline">{visibleAudit.map(entry=><article key={entry.id}><span className="reports-timeline-dot"/><div><span className="reports-type">{author(entry.actorId)}</span><h3>{entry.action}</h3><p>{entry.reason}</p></div><time>{date(entry.createdAt)}</time></article>)}{!visibleAudit.length&&<div className="reports-empty"><h3>{audit.length ? "No matching activity" : "Your activity history starts here"}</h3><p>{audit.length ? "Try another search or date range." : "Admin changes will appear here as you manage the library."}</p></div>}</div>}
 </section></div>
}
