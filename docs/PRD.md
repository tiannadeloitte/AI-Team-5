# Product Requirements Document

**Project:** Travel Companion
**Version:** 1.0
**Date:** 2026-12-02
**Prepared by:** Requirements Elicitation Skill (with the hackathon team)
**Status:** Signed off by team — ready for build

---

## 1. Overview

### 1.1 Purpose

Travel Companion is an AI-powered web app that helps anxious, first-time solo travellers feel
more confident exploring unfamiliar places. It pairs a Claude-powered conversational companion
with interest-based personalization grounded in real nearby places, real-time peer-sourced local
intel, and gamified "comfort zone" challenges that nudge users toward meaningful experiences
rather than just giving them information. Built as a hackathon MVP to demonstrate this concept to
a partner judging panel.

### 1.2 Success Criteria

By 3:30pm, the team can demo, live and working (not simulated):

1. A Claude-powered chat that answers travel questions with a warm, reassuring tone.
2. A live OpenStreetMap-backed recommendation: the user states their interests and location,
   and the app finds and recommends a real, specific nearby place.
3. A real-time peer feed showing a seeded safety alert, with the ability to post a new entry
   live during the demo.
4. At least one Comfort Zone Challenge that can be marked complete and produces a visible
   reward.

Secondary success criteria: scoring well against the judging panel's four criteria —
creativity & innovation, how baked the build is (real APIs, no faked functionality), impact,
and team collaboration.

### 1.3 Background

Today, solo travellers rely on fragmented sources — generic AI chat assistants, travel forums,
Facebook groups, and ad hoc social media scrolling — to build confidence and make decisions in
unfamiliar places. Nothing today combines a traveller's own personal/social context, hyperlocal
real-time peer information, and active confidence-building nudges into a single companion
experience.

---

## 2. Users

| User type                          | Description                                                             | Primary goal                                                                 | Key frustration today                                                                               |
| ----------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| Anxious first-time solo traveller   | Travelling alone, often for the first time, in an unfamiliar place      | Feel confident and safe, and find experiences/people that genuinely match them | Generic apps and chatbots don't know them; feels overwhelming to make decisions alone; feels isolating |

### User Personas

**Priya, 27, on her first solo trip abroad.** She's excited but nervous — she doesn't know the
city, isn't sure which areas are safe at night, and feels a bit awkward eating alone or striking
up conversations with strangers. She has specific tastes (food, music, art) and wishes
recommendations actually reflected them instead of generic "top 10" lists. She'd love to meet
other travellers but doesn't know where to find them, and she'd quietly like a nudge to do one
slightly-outside-her-comfort-zone thing each day — she just needs it to feel safe and
low-pressure, not childish or gimmicky.

---

## 3. Scope

### 3.1 In Scope

- AI Companion Chat (Claude-powered conversational assistant)
- Interest-Based Real Place Recommendations (OpenStreetMap-backed, no account connection needed)
- Real-Time Peer Feed — "Waze for Solo Travellers" (crowdsourced safety/event/gathering posts)
- Comfort Zone Challenges (lightweight gamification layer)

### 3.2 Out of Scope

- Real payments or bookings (flights, hotels, tours)
- Native mobile app — web app only for the demo
- Production-grade authentication/account system
- Real GPS/location tracking infrastructure — location is simulated/manually set
- Deep social graph analysis beyond basic profile and recent posts/media
- Content moderation system for crowdsourced posts
- Multi-language support, formal accessibility compliance (WCAG), production security hardening

---

## 4. Features & Acceptance Criteria

### 4.1 AI Companion Chat

**Description:** A Claude-powered conversational interface that acts as the traveller's
reassuring companion — answering questions about safety, logistics, and what to do, in a warm,
supportive tone rather than a generic assistant tone.

**Requirement ref:** FR-01
**Priority:** Must Have

**Acceptance Criteria:**

- [ ] A user can type a free-text question (e.g. "Is it safe to walk around at night here?")
      and receive a relevant, coherent response from Claude within the chat UI.
- [ ] Responses are noticeably warm/reassuring in tone, not generic travel-blog filler.
- [ ] Chat history persists within the session so the conversation reads naturally.
- [ ] If the Claude API call fails, the user sees a clear, friendly error rather than a broken
      UI or silent failure.

**Usability Criteria:**

- [ ] A first-time user can send a message and understand the response without any
      instructions, within their first interaction.

---

### 4.2 Interest-Based Real Place Recommendations

**Description:** The user tells the companion their interests and current location directly (no
account connection required). The app geocodes the location and searches OpenStreetMap
(Nominatim + Overpass) for a real nearby place matching the stated interest, then Claude writes a
grounded recommendation naming that specific place.

> **Change log:** Originally scoped as a live Meta Graph API (Facebook/Instagram) OAuth
> connection. Meta's business verification requirement made that infeasible within the
> hackathon's timeline, so the team replaced it with this OpenStreetMap-based design, which
> needs no account registration or review and is arguably a stronger demonstration of a genuine,
> real-time API integration.

**Requirement ref:** FR-02
**Priority:** Must Have

**Acceptance Criteria:**

- [ ] A user can enter their interests (free text) and a location, and submit them.
- [ ] The app geocodes the location and finds a real nearby place matching the interest via a
      live OpenStreetMap query (not hardcoded).
- [ ] The resulting recommendation names a specific real place (with address where available)
      and explains why it fits the stated interest — not a generic, interchangeable response.
- [ ] If the live OpenStreetMap lookup fails, a tested fallback (real, well-known places for the
      demo city) produces a recommendation without the UI appearing broken — live data is always
      attempted first.

**Usability Criteria:**

- [ ] Submitting interests + location is a single, clear action with obvious inputs.
- [ ] The recommendation is visually distinguished from generic content and clearly names a real
      place, so it reads as "this is for me," not a default list.

---

### 4.3 Real-Time Peer Feed ("Waze for Solo Travellers")

**Description:** A crowdsourced feed where users post short, location-tagged updates — safety
alerts, interesting events, or solo traveller gatherings — and see nearby posts from others.

**Requirement ref:** FR-03
**Priority:** Must Have

**Acceptance Criteria:**

- [ ] A user can create a new post with text content, a category (safety / event / gathering),
      and a location/area tag, and it appears in the feed immediately.
- [ ] The feed displays existing posts, pre-seeded with realistic content for the demo
      (including at least one safety alert), ordered sensibly (e.g. most recent first).
- [ ] Posting a new entry live during the demo visibly updates the feed without a page reload
      breaking the flow.

**Usability Criteria:**

- [ ] A user can scan the feed and understand what an alert means at a glance, without reading
      instructions.

---

### 4.4 Comfort Zone Challenges

**Description:** A lightweight gamification layer, surfaced through the AI Companion Chat,
that nudges the anxious traveller to step slightly outside their comfort zone. Claude generates
a small number of personalized challenges; completing one gives a simple, satisfying reward.

**Requirement ref:** FR-04
**Priority:** Must Have

**Acceptance Criteria:**

- [ ] The app presents 2–3 personalized challenges generated by Claude, informed by the user's
      profile/interests/location where available (e.g. "start a conversation with a local
      vendor," "try a dish you've never had," "attend a gathering from the real-time feed").
- [ ] A user can mark a challenge as complete from the UI.
- [ ] Completing a challenge triggers a simple visual reward (badge or streak counter) and an
      encouraging message from the companion.
- [ ] At least one challenge is explicitly linked to Feature 4.3 (e.g. attending a feed-listed
      gathering), demonstrating the features work together rather than in isolation.
- [ ] No points economy, user levels, or leaderboard are required for this build.

**Usability Criteria:**

- [ ] The tone of challenges and rewards reads as encouraging and low-pressure, not childish or
      high-stakes — appropriate for an anxious first-time traveller.

---

## 5. Non-Functional Requirements

| ID     | Category      | Requirement                                                                 | Acceptance criterion                                                             |
| ------ | ------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| NFR-01 | Performance   | Chat and feed interactions feel responsive during a live demo               | No visible lag/hang during a run-through rehearsal                              |
| NFR-02 | Security      | API keys (Anthropic) are never committed to git                              | `.env` is git-ignored; `.env.example` contains placeholders only                 |
| NFR-03 | Availability  | App runs reliably on a local machine for the full demo window                | Successful end-to-end rehearsal immediately before presenting, including the recommendation fallback path |
| NFR-04 | Data handling | No third-party personal data is accessed; only the user's own stated interests/location are used | Confirmed no OAuth/account data is requested anywhere in the app |

Accessibility, scalability, and formal security hardening are explicitly out of scope for today
(see Section 3.2).

---

## 6. Constraints

- 5-person team; PRD locked by 11:00; first working build by lunch; refine app + pitch 2:30–3:30;
  present at 3:30.
- Tech stack fixed: Next.js + TypeScript frontend, Express + TypeScript backend (already
  scaffolded in `frontend/` and `backend/`).
- Anthropic Claude API key provided by the hackathon organizers.
- The public Overpass API (used for place search) is free shared infrastructure and can be
  intermittently unreliable — mitigated with multi-mirror retries plus a real-places fallback
  for the demo city (see Section 4.2 and Section 7).

---

## 7. Data & Integrations

**Key data entities:**

- User interest/location profile (stated directly by the user, session-scoped)
- Chat messages / conversation history (session-scoped)
- Peer feed posts (text, category, location tag, timestamp)
- Challenges (generated text, status: pending/complete, reward/badge)

**External integrations:**

- Anthropic Claude API — chat responses, recommendation reasoning, challenge generation
- OpenStreetMap Nominatim — free geocoding (location name → coordinates), no key required
- OpenStreetMap Overpass API (multiple public mirrors) — free nearby-place search, no key
  required; a curated real-places fallback covers the demo city if all mirrors are degraded

**Data sensitivity:**

- No third-party account data is accessed. The user's stated interests/location are session-scoped
  only; keep all API keys out of version control.

---

## 8. UX Requirements Summary

- Users should be able to get a recommendation in one simple step (state interests + location),
  with no account-connection friction or OAuth language anywhere in the flow.
- The peer feed should feel like "what's happening around me right now" (a Waze-like mental
  model), not a static noticeboard.
- Challenges should feel optional and game-like (a Pokémon Go-style framing of exploring the
  real world for small wins), never graded or obligatory.
- The highest-stakes moment in the whole product is the first recommendation — it must name a
  specific, real, relevant place immediately, or the "this understands me" promise falls flat.
- Formal accessibility compliance is out of scope today, but basic readability/contrast should
  still be maintained.

---

## 9. Sign-off

| Role               | Name                                      | Status    | Date       |
| ------------------ | ------------------------------------------ | --------- | ---------- |
| Stakeholder         | Hackathon team (5 members)                | Confirmed | 2026-12-02 |
| BA / UX Researcher  | Requirements Elicitation Skill             | Prepared  | 2026-12-02 |

---

_This document is the reference for all development, testing, and assurance activity on this
project. Any changes to requirements after sign-off must be captured in an updated version of
this document before implementation begins._
