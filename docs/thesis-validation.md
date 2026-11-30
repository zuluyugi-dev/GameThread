# Thesis validation and traceability plan

This is a proposed plan, not a report of completed research. The target problem is a player's ability to find, understand and return to an introductory game guide. The current system is a prototype; its community, moderation, membership and hosting flows are browser-local demonstrations. The strongest initial audience hypothesis is novice or returning players who need a concise guide for a supported game. That hypothesis, the seriousness of the problem and willingness to adopt the system are unverified.

The companion `usability-study-kit.md` contains a proposed session script, task cards and blank observation sheet. It still needs researcher-specific consent, contact, retention and institutional review details before use.

## Research design

1. Define inclusion criteria, recruitment method, consent, exclusions and the number of participants before collecting data. Recruit participants with different levels of game and technology experience. Obtain institutional approval if required by the researchers' setting.
2. Select representative tasks in advance: find a suitable guide, answer a factual question using it, and return to it later. Choose realistic tasks and game versions with independently checked answer keys. Include keyboard and phone tasks where appropriate.
3. Compare the prototype with participants' existing method, such as Steam Guides, YouTube, browser bookmarks or a spreadsheet. Match task difficulty and information availability; counterbalance task and tool order to limit practice effects. Record when an alternative lacks the same game or content. Do not assume the prototype's shorter catalog is representative.
4. Record task completion, elapsed time, wrong answers, assistance, accessibility obstacles and observed navigation errors. Ask participants about their existing workflow and reasons for preferences. Define a meaningful success threshold and analysis plan before seeing results; report missing observations and uncertainty.
5. Clearly distinguish prototype usability from outcomes such as learning, adoption and long-term maintenance. Use no sample likes, demo purchases, simulated uptime or fake analytics as participant or performance evidence. Retain data only according to the approved consent and privacy plan.

## Requirement-to-evidence matrix

| Requirement / claim | Current evidence | Further evidence needed |
| --- | --- | --- |
| Find and read guides | Manual checks and a maintained desktop/mobile guide and preferences browser test; authored catalog | Broader browser coverage, factual review and task-completion study |
| Keep saved games | Local refresh checks; isolated MongoDB signup, login, save and logout; concurrent save-limit test | Multi-browser real-cookie flows, deployed configuration and wider failure recovery |
| Browse with storage unavailable | Isolated malformed/blocked-storage browser checks | Write-quota, malformed records beyond accounts, no-JavaScript and browser matrix |
| Local session expiry and logout | Idle/absolute expiry fixtures; maintained mocked delayed-response and cross-tab logout test | More maintained end-to-end cases, real-cookie and multi-instance behavior |
| Account abuse controls | Policy tests and isolated MongoDB concurrent login, 429/Retry-After and outage checks | Deployed proxy identity, distributed load and broader abuse testing |
| Report and moderate | Domain tests and a maintained browser-local post/reply, refresh and mobile check | Legacy and concurrent storage failures; separate server authorization if ever made shared |
| Demo memberships and hosting | Local plan/refund examples and simulated labels | Transition/race matrix; no actual payment or server is claimed |
| Accessible task completion | Axe scan and selected keyboard/mobile checks | Manual contrast, screen-reader and keyboard journeys, physical devices, users with access needs |
| Performance | One comparable localhost throttle trial before and after carousel change | Repeat trials, device/network diversity, field measurements and backend load tests |
| Maintainable delivery | Pinned build/typecheck, Node, isolated MongoDB and browser suites; hosted Windows CI passed on the isolated audit snapshot | Broader recovery, browser and deployment checks |

## Thirty defense questions: evidence map

Question numbers refer to the full audit's 30-question appendix. “Research” means evidence from actual users or operational observation; “Engineering” means implementation and verification can contribute. Neither category implies the answer has already been established.

| Questions | Evidence type | Current defensible position and unresolved evidence |
| --- | --- | --- |
| Q01: problem frequency | Research | A guide-discovery task is plausible; prevalence and burden are unmeasured. |
| Q02: alternatives | Research | Steam Guides, YouTube and bookmarks are relevant comparators; a controlled task comparison has not been performed. |
| Q03: combined scope | Research | Hosting and finance remain simulations; their necessity must be shown by user requirements. |
| Q04: outcome objective | Research | Define and measure task outcomes before claiming improvement. |
| Q05: spreadsheet/bookmarks | Research | A simpler alternative can be compared; no measured cost or effectiveness comparison exists. |
| Q06: adoption | Research | Demo analytics are not adoption evidence; genuine participant or usage records are needed. |
| Q07: two identity systems | Engineering | The compatibility split and some logout races are documented; account-switch and real-cookie cases need isolated tests. |
| Q08: authorization | Engineering | Moderator/admin controls are browser-local demonstrations; they do not prove server-side authorization. |
| Q09: passwords and sessions | Engineering | Isolated MongoDB checks cover password hashing, login, session creation and revocation; deployed configuration and broader lifecycle cases remain. |
| Q10: partial signup | Engineering | An isolated database rejects session insertion after account creation, then permits login after recovery; ambiguous account insertion failures remain. |
| Q11: indexes | Engineering | Source provisions identity, session expiry, rate-counter expiry and user-ID indexes; the isolated test checks the rate TTL index and duplicate signup, while deployed indexes and plans remain unverified. |
| Q12: public loading | Engineering | Some blocked/corrupt storage cases now fall back to browsing; no-JavaScript and other failures remain. |
| Q13: request validation | Engineering | Null/scalar/array and oversized body tests pass against an isolated server; broader fuzzing remains. |
| Q14: logout races | Engineering | Mocked delayed save and two-tab UI checks pass; isolated MongoDB verifies token revocation. Other response orders and deployed behavior remain. |
| Q15: inactivity | Engineering | Idle and absolute expiry fixtures pass; boundary and background cases need maintained coverage. |
| Q16: refunded server | Engineering | Owner start/restart controls disable while suspended; transition and concurrent-update coverage is incomplete. |
| Q17: report totals | Engineering | Dashboard now counts Actioned; a dedicated reconciliation test is still needed. |
| Q18: regression practice | Engineering | Node, isolated MongoDB and selected browser tests passed in hosted Windows CI on the audit snapshot; broader end-to-end coverage remains. |
| Q19: keyboard/screen reader | Engineering and research | Nested card controls were removed; automated scanning does not substitute for a full assistive-technology journey. |
| Q20: guest accessibility | Engineering and research | Desktop/mobile entry and saved preference were checked; actual user accessibility testing remains. |
| Q21: choose Free | Engineering | A local fixture selected Free and persisted after refresh; cloud and timing cases remain. |
| Q22: data location | Research and engineering | Some disclosures exist, but users' comprehension and real cross-device behavior are untested. |
| Q23: shareable guides | Engineering and research | Guide dialog selection is not consistently represented in the URL; task value and implementation need evaluation. |
| Q24: real-device usability | Research | No participant or physical-device study was performed. |
| Q25: premium value | Research | Paid benefits are concepts or local simulations; willingness to pay is unmeasured. |
| Q26: advertised perks | Engineering and research | Concepts are labeled, unsupported savings and popularity claims were removed, and hosting is identified as a simulation. A complete claim review and user-value evidence remain. |
| Q27: content maintenance | Engineering and research | Source-authored entries exist; editorial ownership, review dates and correction process need evidence. |
| Q28: operating cost | Research and engineering | Database code exists; costs, backup tests, monitoring and ownership need operational evidence. |
| Q29: dashboard decisions | Engineering and research | Sample data is labeled more clearly; these local dashboards are not validated business intelligence. |
| Q30: approval criteria | Both | A defined problem, comparative user evidence, resolved defects and independent verification remain necessary. |

The current evidence is enough to support another focused technical review, not a claim of thesis readiness or proven user value.
