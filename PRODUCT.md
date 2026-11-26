# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People who enjoy discovering and recognising popular music, playing a quick solo song-guessing game on mobile or desktop.

## Product Purpose

Melodrop turns the first seconds of a song preview into a focused six-turn guessing challenge. Success is a quick, satisfying round with a clear answer, useful replay feedback, and unlimited next songs.

## Positioning

A brand-independent music recognition game using short, legally supplied public previews rather than a catalogue tied to a particular streaming service.

## Operating Context

Each round begins with a short audio clip. Players play or pause the unlocked excerpt, search for a song, submit a guess, or skip to unlock more audio. The product stores local play history and statistics in the browser.

## Capabilities and Constraints

- React, TypeScript, Vite, Tailwind CSS, and Lucide icons.
- Client-side only; no API keys or user accounts.
- iTunes Search API supplies search suggestions and 30-second preview audio.
- Spanish, English, and mixed discovery modes use curated search seeds.
- Six progressive listening windows: 1, 2, 4, 7, 11, and 16 seconds.
- Browser localStorage prevents repeated tracks and retains game statistics.

## Brand Commitments

Melodrop is independent and must not imply affiliation with commercial music brands. Its voice is direct, playful, and encouraging, with Spanish as the interface language.

## Evidence on Hand

The initial repository is a Vite React starter. No product imagery, customer claims, or licensed brand assets are supplied.

## Product Principles

- The audio and the player’s decision are always the centre of the screen.
- Give immediate, understandable feedback without exposing visual song clues early.
- Keep every playable state functional on a small touchscreen first.
- Make progress, outcomes, and persistence legible without requiring an account.

## Accessibility & Inclusion

Interactive controls require accessible names, keyboard support, visible focus states, high contrast, and reduced-motion fallbacks.
