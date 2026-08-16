# Пошагово: что делать тебе

## Шаг 1 — Локально проверить (15 мин)
```bash
cd ivan-os-site
npm install
npm run dev
```
Открой:
- http://localhost:3000 — витрина
- http://localhost:3000/avatar-lab — лаборатория

Проверь: Sound on, сессия дыхания, слоты навыков, паттерн + журнал, кнопки Instagram.

```bash
npm run build
```
Если build ок — можно деплоить.

## Шаг 2 — GitHub
1. Создай репозиторий (например `ivan-os-site`)
2. Залей папку (без node_modules)
```bash
git init
git add .
git commit -m "prod: expert site + avatar lab"
git branch -M main
git remote add origin https://github.com/ТВОЙ_АККАУНТ/ivan-os-site.git
git push -u origin main
```

## Шаг 3 — Vercel
1. vercel.com → New Project → Import репо
2. Framework: Next.js → Deploy
3. Домен по желанию
4. Сайт должен быть **HTTPS** (для Bluetooth HR)

## Шаг 4 — Продакшен-проверка с телефона
- Главная: CTA @vnutry888
- /avatar-lab: орб, XP, навыки
- Sound (первый тап)
- iPhone: HR BLE не будет — это нормально
- Android Chrome: можно «HR · Bluetooth» если есть ремень/часы с Heart Rate GATT

## Шаг 5 — Продажи (не ждать аватар)
1. Напиши в Instagram сторис/риел: «Диагностика Personal AI OS»
2. Веди в @vnutry888
3. Оффер: диагностика → сборка OS
4. Lab показывай как демо индивидуальности / OS для человека

## Шаг 6 — Когда будет время (не блокер)
| Задача | Зачем |
|--------|--------|
| Ключ ElevenLabs | голос капсул |
| VPS + nexus-avatar-backend | TTS API |
| Видео лица + GPU | Wav2Lip optional |
| GLB с VRoid/MetaPerson | свой 3D на стенде |
| n8n: webhook журнала | память практик в Notion |

## Не делать сейчас
- Не ждать «идеальный аватар» чтобы продавать
- Не обещать мед.biofeedback
- Не плодить второй мозг рядом с n8n

## Канал
Только Instagram: https://www.instagram.com/vnutry888
