---
version: alpha
name: ZBEÜ BTMYO Staj Sistemi
description: Bilişim Teknolojileri Meslek Yüksekokulu öğrencileri için staj başvuru, defter ve onay süreçlerini yürüten kurumsal evrak portalı; resmi üniversite kimliğiyle, sade ve güven veren.
colors:
  ground: "#f4f7f9"
  surface: "#ffffff"
  ink: "#002f4b"
  muted: "#4a6c85"
  navy: "#00426a"
  navyDeep: "#002f4b"
  turquoise: "#1eafc7"
  blue: "#2d7dbd"
  crimson: "#C41531"
  gold: "#e0a526"
  border: "#dce2e4"
typography:
  display:
    fontFamily: "IBM Plex Sans"
    fontSize: "2.5rem"
    fontWeight: 600
    letterSpacing: "-0.02em"
  body:
    fontFamily: "IBM Plex Sans"
    fontSize: "0.9375rem"
    lineHeight: 1.6
  numeric:
    fontFamily: "IBM Plex Mono"
    fontSize: "0.8125rem"
    fontWeight: 500
rounded:
  sm: "2px"
  md: "4px"
spacing:
  sm: "0.5rem"
  md: "1rem"
  lg: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    padding: "0.6875rem 1.25rem"
  button-entry:
    backgroundColor: "{colors.turquoise}"
    textColor: "{colors.navyDeep}"
    rounded: "{rounded.sm}"
    padding: "0.8125rem 1.5rem"
  notice-row:
    backgroundColor: "{colors.surface}"
    dividerColor: "{colors.border}"
    pinnedBackground: "#e9f5f8"
    rounded: "0"
---

## Overview

Bu ürün, Zonguldak Bülent Ecevit Üniversitesi Bilişim Teknolojileri Meslek Yüksekokulu'nun (BTMYO) zorunlu/yaz staj süreçlerini öğrenci, danışman ve yönetim için tek yerde yürüten bir kurumsal portaldır. Ana sayfa bir staj bilgilendirme ve duyuru panosu gibi açılır; giriş çağrısı bu akışın içinde, abartılı bir "landing page" kahramanı olmadan konumlanır.

Görsel yön **biltekmyo.beun.edu.tr** ve BEUN kurumsal kimliğinden türetilmiştir: koyu lacivert evrak başlığı (`#00426a`), Uzun Mehmet Anıtı'nın turkuazı (`#1eafc7`, "maviden yeşile") ve logonun dış halkasındaki kırmızı (`#C41531`). Resmi renkler ve logolar `public/brand/` altında saklanır; kaynaklar aşağıda listelenmiştir.

## Sources (resmi kaynaklar)

- BTMYO ana sayfa: https://biltekmyo.beun.edu.tr/
- BEUN kurumsal logolar: https://beun.edu.tr/tr/page/kurumsal-logolar
- Kullanılan stil dosyası: `https://cdn3.beun.edu.tr/w3/tema2023/assets/css/styleblue.css`
- Logolar:
  - `public/brand/btmyo-logo.png` — https://cdn2.beun.edu.tr/btmyo//btmyologo.png
  - `public/brand/beun-logo.png` — https://cdn3.beun.edu.tr/w3/tema2023/zbeulogouni_logo.png
  - `public/brand/beun-favicon.png` — https://cdn1.beun.edu.tr/beun.png

## Colors

- **Ground (`#f4f7f9`):** Resmi tema CSS'inde geçen `#dce2e4` tonunun açıltılmış hâli; kurumsal evrak kâğıdı hissi, göz yormayan taban.
- **Surface (`#ffffff`):** Duyuru kartları ve tablolar; resmi sitedeki beyaz içerik alanı.
- **Ink (`#002f4b`):** Resmi koyu lacivert; ground üzerinde 12.94:1 kontrast.
- **Muted (`#4a6c85`):** Resmi `#557c96`'nın AA eşiğini geçecek şekilde koyulaştırılmış hâli; ground üzerinde 5.17:1.
- **Navy (`#00426a`):** Üst kurumsal bant, birincil butonlar ve aktif gezinme; ground üzerinde 9.82:1, beyaz metinle 10.57:1.
- **Turquoise (`#1eafc7`):** Tek imza rengi; giriş çağrısı, aktif durum ve duyuru kartlarının üst çizgisi. Koyu lacivert metinle 5.31:1.
- **Blue (`#2d7dbd`):** Bağlantı ve ikincil vurgu; resmi temadan.
- **Crimson (`#C41531`):** Yalnızca reddedilen başvuru / hata / kritik uyarı. Beyaz metinle 6.00:1.
- **Gold (`#e0a526`):** Yalnızca "onay bekliyor" durumu ve önemli tarih işareti; gövde metni için kullanılmaz.
- **Border (`#dce2e4`):** Kart ve tablo ayırıcıları; resmi temadan.

## Typography

- **IBM Plex Sans** (display 600, body 400/500): Üniversite evrakı ve mühendislik disipliniyle uyumlu, Inter/Poppins gibi AI varsayılanlarından uzak, Türkçe karakterleri tam destekleyen bir aile.
- **IBM Plex Mono** yalnızca öğrenci no, TC no, tarih aralığı ve sayaç değerleri gibi sayısal/kimlik verilerinde; tüm etiketlerde kullanılmaz.
- Ölçek: sayfa başlığı 2.5rem / 600, bölüm başlığı 1.25rem / 600, gövde 0.9375rem / 400, tablo ve meta 0.8125rem.

## Layout

- **Üst kurumsal bant:** `#00426a` dolu şerit; solda BTMYO logosu + "ZBEÜ · Bilişim Teknolojileri Meslek Yüksekokulu", sağda BEUN logosu. 2px turkuaz alt çizgiyle gövdeden ayrılır; bu çizgi sayfanın tek imza vurgusudur.
- **Gezinme:** Yatay, alt çizgili sekmeler (Ana Sayfa, Duyurular, Hakkında, Giriş). Mobil menüde aynı sıra korunur.
- **İçerik ızgarası:** Maks. 1180px, 12 sütun. Ana sayfada sol 8 sütun duyuru/bilgilendirme akışı, sağ 4 sütun "Stajınız için giriş yapın" ve süreç takvimi paneli. Bu, üç ikonlu kart dizilimi veya ortalanmış kahraman değil; kurumsal bir bülten düzeni.
- **İmza detay:** Duyurular tek bir beyaz "evrak sayfası" içinde yatay `#dce2e4` çizgilerle ayrılır; her satırın solunda sabit genişlikte IBM Plex Mono tarih/belge sütunu, sağında başlık ve özet bulunur. Resmi/sabitlenmiş duyuru yalnızca `#e9f5f8` zemin ve "Resmi Duyuru" etiketiyle ayrışır; renkli kenar şeridi kullanılmaz.

## Elevation & Depth

- Duyuru listesi ve bilgi blokları düz yüzeydedir; her öğeyi ayrı çerçeveleyen kart yok, yatay ayırıcılar var. `shadow-lg`, cam efekti, gradyan arka plan yok.
- Yalnızca açılır menü ve modal gibi gerçekten katmanlaşan öğelerde hafif gölge kullanılır.

## Shapes

- Köşe yarıçapı 2px (buton, rozet, kart) ve 4px (panel). Yuvarlak ikon kutuları, "pill" rozetler ve `rounded-2xl` kullanılmaz.

## Components

- **KurumsalHeader / Footer:** Tüm sayfalarda birebir aynı; logolar ve iletişim bilgileri BTMYO resmi sitesinden.
- **NoticeRow:** Duyuru/haber için; solda mono tarih + belge kodu, sağda "Resmi Duyuru" etiketi (yalnızca sabitlenmişse), başlık, özet ve "Ayrıntılar" bağlantısı; yatay ayırıcıyla ayrılır.
- **EntryPanel:** "Stajınız için giriş yapın" çağrısı + rol bazlı kısa yönlendirme (Öğrenci / Danışman / Yönetim) + API `/auth/login` formuna bağlanacak giriş alanı.
- **InfoSection:** Hakkında sayfasında "Yazılım ne için hazırlandı", "Kim hazırlandı", "İletişim" blokları; içerikler kullanıcıdan gelecek metinlerle doldurulacak, şimdilik açıkça yer tutucu.
- **StatusBadge:** Onaylandı (turkuaz), Bekliyor (gold), Reddedildi (kırmızı), Taslak (muted).
- **DataTable + Chart:** Dashboard aşamasında shadcn/ui tablo + Recharts; renkler Astryx veri token'ları yerine bu sözleşmedeki resmi paletten alınır.

## Stack kararı

- **Temel:** Vite + React 19 (JSX) + Tailwind CSS v4 + shadcn/ui (Radix + CVA) + Recharts + react-router-dom.
- **Astryx:** Ana sistem olarak seçilmedi. `@astryxdesign/charts` ve `@astryxdesign/vega` yalnızca `@canary` etiketinde kararlı sürümü yok; StyleX derleme zinciri ve Meta tema paketleri BEUN'un resmi paletiyle çakışıyor. Astryx'in shadcn registry uyumluluğu sayesinde ileride tek tek bileşen/BUİLDBLOCK alınabilir, ama şimdilik iki stil sistemini (StyleX + Tailwind) birlikte taşımak gereksiz karmaşıklık.
- **Veri analizi / grafikler:** shadcn'in Recharts tabanlı Chart bileşenleri (veya doğrudan Recharts) ile: başvuru durum dağılımı, günlük/aylık başvuru trendi, danışman/onay süresi, defter tamamlama oranı. Veri yalnızca `/api/v1/*` üzerinden gelir; hesaplama backenddedir.

## Do's and Don'ts

- Do reuse the header, footer, tokens and NoticeCard contract on every page.
- Do add a token here before a page uses it. Never invent a one-off inside a page.
- Don't change: resmi BEUN/BTMYO renkleri ve logoları (`#00426a`, `#1eafc7`, `#C41531`).
- Don't use: mor/mavi gradyan, Inter/Poppins, ortalanmış kahraman + üç ikon kartı, cream + terracotta, near-black + acid green, `rounded-2xl shadow-lg`, dekoratif 01/02/03 numaraları, başlıkta tek kelimeyi renklendirme.
- Don't put logic/data calculation in frontend: tüm iş kuralları `api/` içinde, frontend yalnızca API tüketir.
