// Muratoğulları Aile Derneği - Paylaşılan Navigasyon, Bağış Modalı ve Alt Bilgi (Header & Footer)
export function renderNavbar(activePage = "anasayfa") {
  const headerEl = document.getElementById("site-header");
  if (!headerEl) return;

  headerEl.innerHTML = `
    <div class="container header-inner">
      <a href="index.html" class="brand-logo" aria-label="Muratoğulları Aile Derneği Anasayfa">
        <img src="logo.svg" alt="Muratoğulları Aile Derneği Logosu" class="brand-logo-svg" />
        <div class="brand-text">
          <span class="brand-title">Muratoğulları Aile Derneği</span>
        </div>
      </a>

      <button class="mobile-menu-toggle" id="mobile-menu-toggle" aria-label="Menüyü Aç/Kapat" aria-expanded="false">
        <span class="menu-bars"></span>
        <span>Menü</span>
      </button>

      <nav class="main-nav" id="main-nav" aria-label="Ana Navigasyon">
        <a href="index.html" class="nav-link ${activePage === "anasayfa" ? "active" : ""}">Anasayfa</a>
        <a href="index.html#biz-kimiz" class="nav-link">Biz Kimiz?</a>
        <a href="tuzuk.html" class="nav-link ${activePage === "tuzuk" ? "active" : ""}">Dernek Tüzüğü</a>
        <a href="index.html#duyurular" class="nav-link">Duyurular & Haberler</a>
        <a href="galeri.html" class="nav-link ${activePage === "galeri" ? "active" : ""}">Fotoğraf Galerisi</a>
        <a href="soy-agaci.html" class="nav-link ${activePage === "soy-agaci" ? "active" : ""}">Soy Ağacı</a>
        <a href="index.html#bagis" class="nav-link nav-link-donate" data-open-donation="true">Bağış Yap</a>
        <a href="index.html#iletisim" class="nav-link">İletişim</a>
        <button class="btn-admin-nav" data-open-admin="true">
          Yönetici Girişi
        </button>
      </nav>
    </div>
  `;
}

export function renderFooter() {
  const footerEl = document.getElementById("site-footer");
  if (!footerEl) return;

  footerEl.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <div style="display:flex; align-items:center; gap:0.85rem; margin-bottom:1rem;">
            <img src="logo.svg" alt="Muratoğulları Aile Derneği Logo" style="width:52px; height:52px; background:#fff; padding:4px; border-radius:8px; flex-shrink:0;" />
            <div>
              <h4 style="color:#fff; font-size:1.1rem; margin:0;">Muratoğulları Aile Derneği</h4>
              <span style="font-size:0.78rem; color:#D4A359;">Komeleya Malbata Muratoğulları</span>
            </div>
          </div>
          <p style="font-size:0.9rem; line-height:1.65; opacity:0.85; margin-bottom:0.5rem;">
            Ailemizin birlik, beraberlik, eğitim bursu ve yardımlaşma çatısı.
          </p>
          <p style="font-size:0.84rem; font-style:italic; color:#D4A359;">
            “Koka me yek e, dilê me li cem hev e.”
          </p>
        </div>

        <div>
          <h4 class="footer-title">Sayfalar</h4>
          <ul class="footer-links">
            <li><a href="index.html">Anasayfa</a></li>
            <li><a href="index.html#biz-kimiz">Biz Kimiz?</a></li>
            <li><a href="tuzuk.html">Dernek Tüzüğü</a></li>
            <li><a href="galeri.html">Fotoğraf Galerisi</a></li>
            <li><a href="soy-agaci.html">Soy Ağacı</a></li>
          </ul>
        </div>

        <div>
          <h4 class="footer-title">Dayanışma & İrtibat</h4>
          <ul class="footer-links">
            <li><a href="index.html#bagis" data-open-donation="true">Bağış ve Aidat Bilgileri (IBAN)</a></li>
            <li><a href="index.html#duyurular">Duyurular ve Haberler</a></li>
            <li><a href="index.html#iletisim">Bize Yazın</a></li>
            <li><a href="index.html#/admin" data-open-admin="true">Yönetici Girişi</a></li>
          </ul>
        </div>

        <div>
          <h4 class="footer-title">Dernek Merkezi</h4>
          <p style="font-size:0.88rem; margin-bottom:0.45rem;">Merkez: Tatvan, Bitlis</p>
          <p style="font-size:0.88rem; margin-bottom:0.45rem;">Telefon: +90 (434) 827 00 13</p>
          <p style="font-size:0.88rem; margin-bottom:1rem;">E-Posta: iletisim@muratogullari.org.tr</p>
          <a href="assets/docs/muratogullari-dernek-tuzugu.doc" download class="btn btn-secondary" style="padding:0.55rem 0.95rem; font-size:0.82rem; width:100%;">
            Resmi Tüzük Belgesini İndir
          </a>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© 2026 Muratoğulları Sosyal Yardımlaşma ve Dayanışma Derneği. Tüm Hakları Saklıdır.</span>
        <span>Tatvan / Bitlis</span>
      </div>
    </div>
  `;
}
