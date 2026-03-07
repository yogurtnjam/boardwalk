# Feature: Stylist API Integration

## Branch: feature/stylist-api-integration

## Overview
Wire the frontend StylistPage chat UI to the `/api/stylist/chat` backend endpoint.

## What's Being Implemented
- Update `StylistPage.jsx` to POST to `http://localhost:9090/api/stylist/chat`
- Pass `{ prompt, history, imageContent, roastMode }` in request body
- Handle response: display AI reply and render any returned products
- Maintain chat history state for multi-turn conversation

## API Contract (from backend)
POST http://localhost:9090/api/stylist/chat
Body: { prompt, history, imageContent?, roastMode? }
Response: { response: string, products: array }

## Notes
- Depends on `feature/stylist-backend-endpoint` being live on backend
- StylistPage.jsx and ChatMessage.jsx built by Person 1 — integrate, don't rewrite
