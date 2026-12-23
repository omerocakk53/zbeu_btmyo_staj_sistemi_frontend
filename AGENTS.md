# AGENTS.md — ZBEÜ BTMYO Staj Sistemi

Bu depo iki parçadan oluşur:
- `api/` — Node.js + Express + MongoDB (ESM) REST API (iş mantığının tek kaynağı)
- `frontend/` — React + Vite + Tailwind CSS v4 (JSX), API tüketen arayüz
- `ex/` — eski Flask referans uygulaması (parite/karşılaştırma için; doğrudan değiştirilmez)

## Altın kurallar

- **İş mantığı sadece backend’de.** Hesaplama, durum geçişi, yetki, tarih/iş günü, değerlendirme, SGK akışı `api/src/services` ve ilgili controller/validator katmanlarında yaşar. Frontend yalnızca API’yi çağırır, veri üretmez/yorumlamaz.
- **API sözleşmesi:** `/api/v1` prefix’i. Yanıt formatı `{ success, data, error }` (`api/src/utils/response.js`, `AppError`).
- **Doğrulama:** Backend’de Zod (`api/src/validators/*`) zorunlu. Yeni endpoint = schema + route + controller + service.
- **Yetki:** `authenticate` + `requireRole` middleware’leri ile korunur. Dosya indirme gibi hassas uçlarda DB referansı + sahiplik/rol kontrolü şart.
- **Güvenlik:** Login’de arka plan bot doğrulaması (challenge + honeypot + süre) ve rate-limit vardır; bu akışı bozma. Gizli bilgi/şifreyi loglama, `.env` commit’leme.

## Frontend geliştirme kuralları

- **Stack:** React 19 + Vite + JSX, Tailwind CSS v4, axios, react-router-dom, Recharts.
- **İstekler:** Sayfalarda doğrudan `fetch/axios` yazma; `frontend/src/lib/http.js` ve `frontend/src/services/*.js` üzerinden çağır.
- **Tasarım dili (koru):** Sade, kurumsal, şık. Renk/font/yerleşim `frontend/DESIGN.md` ile uyumlu olmalı (BEUN lacivert `#00426a`, turkuaz `#1eafc7`, kırmızı yalnızca hata/red). Varsayılan AI kalıplarından kaçın (mor gradyan, Inter/Poppins varsayılanı, cam/blur kart yığını, dekoratif rozet/01-02-03).
- **shadcn/ui kullanımı (bundan sonra):**
  - **Grafikler/veri görselleştirmeleri ve popup/modal/dialog** için shadcn/ui bileşenlerini kullan (shadcn chart + Recharts, Dialog/AlertDialog/Sheet/Popover).
  - Bileşenler projeye kopyalanıp BEUN token’larına göre temalanmalı; shadcn varsayılan `zinc/slate` temasını olduğu gibi bırakma.
  - Mevcut `btn-primary/field-input` ve token sistemiyle görsel tutarlılığı koru.
- **Erişilebilirlik:** etiketli form alanları, `focus-visible`, hata mesajı, `aria-invalid`, `prefers-reduced-motion` uyumu.
- **Durum/rol:** `AuthContext` + `ProtectedRoute` kullan; rol bazlı yönlendirme (`/ogrenci`, `/danisman`, `/yonetim`).

## API geliştirme kuralları

- **Modül yapısı:** `routes -> controller -> service -> model`; ortak işler `utils/middlewares/config`.
- **Dosya yükleme:** `api/src/config/upload.js` (Multer). Yeni dosya alanı eklerken tip/boyut ve yetki kontrolünü ekle.
- **Bildirimler:** Önemli akışlarda (başvuru kararı, SGK, talep, değerlendirme) `createNotification` ile bildirim üret.
- **Yeni uç eklerken:** validator + service + controller + route + `routes/index.js` + OpenAPI (`src/docs/openapi.js`) + test (`tests/api.test.js`).

## Komutlar

```bash
# API
cd api && npm install
cp .env.example .env
npm run seed      # demo veri
npm run dev       # http://localhost:4000/api/v1
npm test          # node --test
npm run lint

# Frontend
cd frontend && npm install
cp .env.example .env   # VITE_API_BASE_URL=http://localhost:4000/api/v1
npm run dev            # http://localhost:5173
npm run build
npm run lint
```

## Değişiklik yaparken kontrol listesi

- [ ] İş kuralı backend’de mi, frontend sadece gösteriyor mu?
- [ ] Zod doğrulama + rol/yetki kontrolü var mı?
- [ ] Hata formatı `AppError`/mevcut response yapısıyla uyumlu mu?
- [ ] Frontend isteği `services/*` üzerinden mi?
- [ ] UI `DESIGN.md` tokenlarına ve mevcut sade stile uyuyor mu?
- [ ] Grafik/popup eklendiyse shadcn/ui ile ve temalanmış mı?
- [ ] `npm test` (api) ve `npm run build`/`npm run lint` (frontend) geçiyor mu?
- [ ] Yeni endpoint OpenAPI ve teste eklendi mi?
