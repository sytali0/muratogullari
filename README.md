# Muratoğulları Aile Derneği Web Platformu
**Bitlis Tatvan • Anadere Köyü — Muratoğulları Sosyal Yardımlaşma ve Dayanışma Derneği**

> *"Köklerimiz Anadere'de, Gönlümüz Bir Arada. Muratoğulları ailesinin dijital buluşma noktası."*

---

## 🌿 Proje Özeti ve Mimari
Bu proje, Bitlis Tatvan'a bağlı **Anadere Köyü** kökenli **Muratoğulları Sosyal Yardımlaşma ve Dayanışma Derneği** için; köy odası samimiyetini koruyan, Tatvan ve Van Gölü coğrafyasının renklerinden ilham alan, mobil uyumlu ve **Firebase v10+ (Modular SDK)** entegrasyonlu bir web uygulaması olarak geliştirilmiştir.

### 📂 Klasör Yapısı
- `index.html`: Ana uygulama, 7 ana modül (Hero Slider, Biz Kimiz, Dernek Tüzüğü, Haberler & Duyurular, Fotoğraf Galerisi, İnteraktif Soy Ağacı, İletişim) ve `/admin` Yönetim Paneli arayüzü.
- `logo.svg` & `assets/images/logo.svg`: Dernek logosunun net, ölçeklenebilir vektörel (SVG) versiyonu.
- `assets/docs/muratogullari-dernek-tuzugu.doc`: Ekte sunulan resmi dernek tüzüğü belgesi.
- `css/styles.css`: Tatvan & Anadere renk paleti (Van Gölü mavisi `#1B3F7B`, Anadere yayla yeşili `#2D5A3C`, toprak/kehribar `#B86B28`, sıcak krem `#FAF6F0`) ve yazdırma (`@media print`) kuralları.
- `js/firebase-config.js`: Paylaşılan `muratogullari-f18f5` Firebase v10+ Modular SDK (`auth`, `db`, `storage`, `analytics`) yapılandırması.
- `js/tuzuk-data.js`: 11 sayfalık resmi dernek tüzüğünün **22 asıl maddesi + Geçici Madde 1 (Kurucu Yönetim Kurulu: İsa Arslan, Şükrüllah Arslan, Erdal Arslan, Yusuf Arslan, Erkan Arslan, Mehmet Şirin Arslan, Orhan Arslan)** tam metni ve başlangıç verileri.
- `js/app.js`: Tüm modüllerin interaktif işleyişi, arama/filtreleme, Lightbox, Soy Ağacı ve `/admin` yönetim paneli işlemleri.

---

## 🚀 Çalıştırma ve Önizleme
Projeyi yerel bir HTTP sunucusu üzerinden veya doğrudan tarayıcıda çalıştırabilirsiniz:

```powershell
# PowerShell üzerinden basit yerel sunucu veya doğrudan açılış:
Start-Process "C:\Users\seyit\.gemini\antigravity\scratch\muratogullari-dernegi\index.html"
```

### 🔒 Yönetici Paneli (`/admin`) Giriş Bilgileri
Sağ üstteki **Yönetici Girişi** butonuna tıklayarak veya `#/admin` rotasına giderek giriş yapabilirsiniz:
- **E-Posta:** `yonetim@muratogullari.org.tr`
- **Şifre:** `Anadere13`
*(Ayrıca Firebase Authentication konsolunda tanımladığınız tüm yetkili e-posta/şifre hesaplarıyla doğrudan giriş yapar.)*
