<a id="top"></a>

# Muratoğulları Family Association Web Platform

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black)
![Firebase](https://img.shields.io/badge/Firebase-v10+%20Modular-FFCA28?logo=firebase&logoColor=black)

> 🇬🇧 **English** | [🇹🇷 Türkçe](#-türkçe)

**Bitlis Tatvan • Anadere Village — Muratoğulları Social Aid and Solidarity Association**

> *"Our roots are in Anadere, our hearts are together. The digital meeting point of the Muratoğulları family."*

## Overview & Architecture

A mobile-responsive community web platform built for the **Muratoğulları Social Aid and Solidarity Association** (Anadere Village, Tatvan, Bitlis). Inspired by the regional color palette of Lake Van and Tatvan, it integrates **Firebase v10+ Modular SDK** (`Auth`, `Firestore`, `Storage`, `Analytics`) with zero build-step overhead.

### Folder Structure
- `index.html` — Main landing page and interactive modules (Hero Slider, About Us, News & Announcements, Lightbox Gallery, Interactive Family Tree, Contact, and `/admin` Panel)
- `galeri.html` / `soy-agaci.html` / `tuzuk.html` — Dedicated pages for photo gallery, family tree, and association bylaws
- `logo.svg` & `assets/images/logo.svg` — Scalable vector association logo
- `assets/docs/muratogullari-dernek-tuzugu.doc` — Official association bylaws document
- `css/styles.css` — Regional theme palette (Lake Van blue `#1B3F7B`, Anadere green `#2D5A3C`, amber `#B86B28`, warm cream `#FAF6F0`) and `@media print` rules
- `js/firebase-config.js` — Shared Firebase v10+ Modular SDK configuration
- `js/tuzuk-data.js` — Structured bylaws content (22 articles + Provisional Article 1) and seed data
- `js/app.js` / `js/layout.js` — Module interactivity, search/filtering, lightbox, family tree, shared layout, and admin panel workflows
- `firebase.json` / `firestore.rules` / `storage.rules` — Firebase hosting and security rule configurations

## Local Preview

Open `index.html` directly or serve locally using PowerShell (`server.ps1`):
```powershell
.\server.ps1
```

> **Security Note:** Admin authentication is managed via Firebase Authentication. Manage admin credentials inside the Firebase Console and avoid keeping plaintext production passwords in public documentation.

---

## 🇹🇷 Türkçe

[⬆️ Back to English / İngilizce'ye Dön](#top)

**Bitlis Tatvan • Anadere Köyü — Muratoğulları Sosyal Yardımlaşma ve Dayanışma Derneği**

> *"Köklerimiz Anadere'de, Gönlümüz Bir Arada. Muratoğulları ailesinin dijital buluşma noktası."*

### Proje Özeti ve Mimari

Bu proje, Bitlis Tatvan'a bağlı **Anadere Köyü** kökenli **Muratoğulları Sosyal Yardımlaşma ve Dayanışma Derneği** için; Tatvan ve Van Gölü coğrafyasının renklerinden ilham alan, mobil uyumlu ve **Firebase v10+ (Modular SDK)** entegrasyonlu bir web uygulaması olarak geliştirilmiştir.

### Klasör Yapısı
- `index.html`: Ana sayfa ve modüller (Hero Slider, Biz Kimiz, Dernek Tüzüğü, Haberler & Duyurular, Fotoğraf Galerisi, İnteraktif Soy Ağacı, İletişim ve `/admin` yönetim arayüzü)
- `galeri.html`, `soy-agaci.html`, `tuzuk.html`: Galeri, soy ağacı ve tüzük sayfaları
- `logo.svg` & `assets/images/logo.svg`: Ölçeklenebilir vektörel (SVG) dernek logosu
- `assets/docs/muratogullari-dernek-tuzugu.doc`: Resmi dernek tüzüğü belgesi
- `css/styles.css`: Tatvan & Anadere renk paleti (`#1B3F7B`, `#2D5A3C`, `#B86B28`, `#FAF6F0`) ve yazdırma (`@media print`) kuralları
- `js/firebase-config.js`: Firebase v10+ Modular SDK (`auth`, `db`, `storage`, `analytics`) yapılandırması
- `js/tuzuk-data.js`: Resmi dernek tüzüğünün 22 asıl maddesi + Geçici Madde 1 (Kurucu Yönetim Kurulu) ve başlangıç verileri
- `js/app.js` & `js/layout.js`: İnteraktif işleyiş, arama/filtreleme, Lightbox, Soy Ağacı ve yönetim paneli işlemleri
- `firebase.json`, `firestore.rules`, `storage.rules`: Firebase barındırma ve güvenlik kuralları

### Çalıştırma ve Güvenlik Notu
Yerel sunucu ile önizlemek için PowerShell üzerinden `.\server.ps1` betiğini çalıştırabilir veya `index.html` dosyasını tarayıcıda açabilirsiniz. Yönetici paneli girişleri Firebase Authentication üzerinden yönetilir; güvenlik nedeniyle şifrelerin açık depolarda saklanmaması ve Firebase Console'da düzenli güncellenmesi önerilir.
