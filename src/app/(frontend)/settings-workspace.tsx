"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useVG, type VGSettings, type Tier } from "./vg-store"

export function SettingsWorkspace() {
  const { settings, updateSettings } = useVG()
  const [draft,setDraft] = useState<VGSettings>(settings)
  const [saved,setSaved] = useState(false)
  useEffect(()=>{setDraft(settings)},[settings])
  const dirty = JSON.stringify(draft)!==JSON.stringify(settings)
  const setTier = (name:Tier,key:"monthly"|"yearly"|"hostingDiscount",value:number) => {setSaved(false);setDraft(current=>({...current,tierRules:current.tierRules.map(rule=>rule.name===name?{...rule,[key]:key === "hostingDiscount" ? Math.min(100,Math.max(0,value)) : Math.max(0,value)}:rule)}))}
  const save = (event:FormEvent<HTMLFormElement>) => {event.preventDefault();updateSettings(draft);setSaved(true)}
  return <div className="settings-workspace"><header className="pulse-heading"><div><span className="pulse-eyebrow">GAMETHREAD ADMIN / PREFERENCES</span><h1>Settings</h1><p>Shape the library experience and membership pricing.</p></div><div className="pulse-tools"><span className="pulse-demo">Preferences</span><button type="submit" form="settings-library-form">Save changes</button></div></header>
  <div className="settings-layout"><aside className="settings-index" aria-label="Settings sections"><a href="#settings-general">General preferences<span>Library rules & sessions</span></a><a href="#settings-memberships">Membership plans<span>Prices & hosting benefits</span></a><div><span className="settings-index-note">LOCAL CONFIGURATION</span><p>Changes are saved in this browser.</p></div></aside>
  <div className="settings-panels"><form id="settings-library-form" onSubmit={save}><section className="settings-panel" id="settings-general"><header><span>01 / GENERAL</span><h2>Library preferences</h2><p>Set the rules that keep the library consistent.</p></header><div className="settings-fields"><label><span>Currency</span><select disabled value={draft.currency}><option>PHP</option></select><small>Fixed to Philippine pesos for this demo.</small></label><label><span>Dates and times</span><input readOnly value="Device settings"/><small>Dates and times use this device’s locale and time zone.</small></label><label><span>Session inactivity</span><select value={draft.inactivityMinutes} onChange={event=>{setSaved(false);setDraft(current=>({...current,inactivityMinutes:Number(event.target.value) as VGSettings["inactivityMinutes"]}))}}><option value="0">Never</option><option value="30">30 minutes</option><option value="60">1 hour</option><option value="240">4 hours</option></select><small>Sign out inactive demo sessions after this period.</small></label></div></section>
  <section className="settings-panel" id="settings-memberships"><header><span>02 / MEMBERSHIPS</span><h2>Plan pricing & benefits</h2><p>Configure simulated prices and hosting discounts.</p></header><div className="settings-plan-list">{draft.tierRules.filter(rule=>rule.name!=="Free").map(rule=><fieldset key={rule.name}><legend>{rule.name}<span>DEMO PLAN</span></legend><div className="settings-plan-fields"><label><span>Monthly price (PHP)</span><input type="number" min="0" value={rule.monthly} onChange={event=>setTier(rule.name,"monthly",Number(event.target.value)||0)}/></label><label><span>Yearly price (PHP)</span><input type="number" min="0" value={rule.yearly} onChange={event=>setTier(rule.name,"yearly",Number(event.target.value)||0)}/></label><label><span>Hosting discount (%)</span><input type="number" min="0" max="100" value={rule.hostingDiscount} onChange={event=>setTier(rule.name,"hostingDiscount",Number(event.target.value)||0)}/></label></div></fieldset>)}</div></section>
  <div className="settings-save"><span role="status">{saved ? "Settings saved in this browser." : dirty ? "You have unsaved changes." : "All changes are saved."}</span><div><button type="button" disabled={!dirty} onClick={()=>{setDraft(settings);setSaved(false)}}>Discard changes</button><button className="settings-primary" type="submit">Save settings</button></div></div></form>
  </div></div>
  </div>
}
