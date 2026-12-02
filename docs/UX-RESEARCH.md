# UX Research Summary

**Project:** Travel Companion
**Date:** 2026-12-02
**Prepared by:** Requirements Elicitation Skill (CPUX)

---

## User Profiles

**Anxious first-time solo traveller.** Travelling alone, often for the first time, in an
unfamiliar place. Motivated by a desire to see the world and have real experiences, but held
back by nervousness around safety, decision-making, and social isolation. Wants to feel like
the app genuinely "knows them" rather than offering generic listicle-style advice. Values
reassurance as much as raw information — the emotional experience of using the app matters as
much as its factual accuracy.

---

## Key Insights

- **Confidence, not information, is the core currency.** Users don't just want facts about a
  place — they want to feel reassured enough to act on them. Tone matters as much as content.
- **Personalization must feel immediately real and specific.** Because the product's entire
  differentiator is "it knows me," a generic-feeling recommendation right after connecting a
  social account undermines trust instantly — this is the single highest-risk UX moment in the
  product.
- **Loneliness is as significant a pain point as safety.** Real-time, local, peer-sourced
  information matters more to this persona than static guidebook-style content, because it
  implicitly signals "you're not alone here."
- **Encouragement works better framed as a game, not advice.** Open-ended suggestions ("you
  should try to meet people") are easy to ignore. Small, concrete, optional challenges with a
  light reward are more likely to actually move an anxious user to act.

---

## Mental Models & Domain Language

- Users think in terms of **"connecting" an account**, not "authenticating" or "authorizing an
  OAuth scope" — UI copy should use everyday language.
- The real-time feed should be understood the way users understand **Waze**: "what's happening
  around me right now," contributed by other people nearby — not a static bulletin board.
- Challenges should be understood the way users understand **Pokémon Go**: optional,
  exploration-based, low-stakes "catches" in the real world — not homework, not a test.

---

## Task Analysis

| Task                        | Frequency    | Stakes         | Key friction                                                        | Design implication                                                                 |
| ---------------------------- | ------------ | -------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Ask the companion a question | High         | Medium         | Needs to feel fast, warm, and non-generic                             | Keep responses concise with a consistent reassuring personality, not generic LLM tone |
| Connect social account       | Low (once)   | High (trust-defining) | OAuth flow friction; privacy concern about what's being accessed       | Make the connect action single-click and clearly explain what will be used           |
| Check the peer feed          | High         | Medium–High (safety) | Feed could look empty/unconvincing without a real user base yet       | Seed with realistic, locally specific posts so it reads as credible during the demo   |
| Complete a challenge         | Medium       | Low–Medium (emotional) | Could feel childish or gimmicky if poorly framed for an anxious user  | Tone must be encouraging and low-pressure; reward should feel satisfying even if simple |

---

## Design Risks

- **Live social connection failing on stage** is the single biggest demo risk — a tested
  fallback path must exist and be rehearsed, since this feature is the core differentiator.
- **An obviously fake-looking feed** (if seed posts are generic or unrealistic) undermines the
  "real, not smoke and mirrors" impression the judging criteria explicitly reward.
- **Over-gamifying challenges** risks trivializing genuine comfort/safety concerns for an
  anxious persona — copy and reward design should stay supportive, never flippant.
- **Chat reading as "just ChatGPT"** is a direct risk to the stated differentiator — the
  companion needs a consistent, recognizable personality distinct from a bare LLM wrapper.

---

## Usability Test Plan

Before the 2:30 refine window, have 1–2 team members not involved in building a given feature
run through it fresh:

1. Ask the companion 2–3 travel questions — can they tell it's trying to reassure them, not just
   inform them?
2. Connect their own test Instagram/Facebook account — does the resulting recommendation feel
   specific to them, or could it have been shown to anyone?
3. Scan the peer feed — can they identify the safety alert and understand it within a few
   seconds, with no explanation?
4. Complete a challenge — does the reward moment feel satisfying rather than silly?

**Pass bar:** all four flows are understandable without the tester needing an explanation, in
under ~2 minutes combined.
