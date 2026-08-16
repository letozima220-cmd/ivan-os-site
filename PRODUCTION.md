# Production checklist — ivan-os-site

## Deploy
1. GitHub repo ← эта папка
2. Vercel → Next.js → Deploy (HTTPS нужен для Web Bluetooth)
3. Instagram CTA: @vnutry888

## Monetization (рекомендация)
Не подписка wellness-массмаркета в первую очередь.
**Expert funnel (уже на сайте):**
- Диагностика $149
- OS Setup $790
- Avatar Lab как **дифференциатор / retention** в retain и курсе
- Lab freemium на сайте → upsell диагностика

## Biofeedback
- Default: paced orb (всем)
- Optional: Web Bluetooth Heart Rate (Chrome/Android)
- iOS: только пейсинг
- Не позиционировать как мед.прибор

## MCP
Lab skills ≠ MCP tools один-в-один, но стратегия одна:
sensor BPM / journal export → HTTP → n8n → Notion.

## Before prod
- [ ] npm run build
- [ ] Проверить / и /avatar-lab mobile
- [ ] Sound unlock gesture
- [ ] Disclaimer виден
