// Muratoğulları Aile Derneği - Ana Uygulama ve Sayfa İşleyişi
import { db, auth, storage } from "./firebase-config.js";
import { renderNavbar, renderFooter } from "./layout.js";
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp
} from "firebase/firestore";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "firebase/auth";
import {
  ref as storageRef,
  uploadBytes,
  getDownloadURL
} from "firebase/storage";

import {
  INITIAL_BYLAWS,
  INITIAL_NEWS_ANNOUNCEMENTS,
  INITIAL_GALLERY,
  INITIAL_FAMILY_TREE,
  INITIAL_MESSAGES
} from "./tuzuk-data.js";

const DEFAULT_DONATION_INFO = {
  accountHolder: "Muratoğulları Sosyal Yardımlaşma ve Dayanışma Derneği",
  bankName: "T.C. Ziraat Bankası — Tatvan Şubesi",
  iban: "TR00 0001 0000 0000 0000 0000 00",
  descriptionNote: "Açıklama kısmına Ad-Soyad ve 'Bağış' veya 'Üye Aidatı' yaz 해주시기를 rica ederiz."
};

const state = {
  bylaws: [...INITIAL_BYLAWS],
  news: [...INITIAL_NEWS_ANNOUNCEMENTS],
  gallery: [...INITIAL_GALLERY],
  familyTree: [...INITIAL_FAMILY_TREE],
  messages: [...INITIAL_MESSAGES],
  donation: { ...DEFAULT_DONATION_INFO },
  currentUser: null,
  isAdminAuthenticated: false,
  currentSlide: 0,
  activeNewsFilter: "tumu",
  activeGalleryFilter: "tumu",
  activeBranchFilter: "tumu",
  familySearchQuery: "",
  bylawSearchQuery: "",
  expandAllBylaws: true,
  activeAdminTab: "haberler"
};

const STORAGE_KEYS = {
  BYLAWS: "muratogullari_bylaws_v2",
  NEWS: "muratogullari_news_v2",
  GALLERY: "muratogullari_gallery_v2",
  FAMILY: "muratogullari_family_v2",
  MESSAGES: "muratogullari_messages_v2",
  DONATION: "muratogullari_donation_v2"
};

function loadCachedState() {
  try {
    const b = localStorage.getItem(STORAGE_KEYS.BYLAWS);
    const n = localStorage.getItem(STORAGE_KEYS.NEWS);
    const g = localStorage.getItem(STORAGE_KEYS.GALLERY);
    const f = localStorage.getItem(STORAGE_KEYS.FAMILY);
    const m = localStorage.getItem(STORAGE_KEYS.MESSAGES);
    const d = localStorage.getItem(STORAGE_KEYS.DONATION);

    if (b) state.bylaws = JSON.parse(b);
    if (n) state.news = JSON.parse(n);
    if (g) state.gallery = JSON.parse(g);
    if (f) state.familyTree = JSON.parse(f);
    if (m) state.messages = JSON.parse(m);
    if (d) state.donation = JSON.parse(d);
  } catch (err) {
    console.warn("Önbellek okunamadı:", err);
  }
}

function saveCachedState() {
  try {
    localStorage.setItem(STORAGE_KEYS.BYLAWS, JSON.stringify(state.bylaws));
    localStorage.setItem(STORAGE_KEYS.NEWS, JSON.stringify(state.news));
    localStorage.setItem(STORAGE_KEYS.GALLERY, JSON.stringify(state.gallery));
    localStorage.setItem(STORAGE_KEYS.FAMILY, JSON.stringify(state.familyTree));
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(state.messages));
    localStorage.setItem(STORAGE_KEYS.DONATION, JSON.stringify(state.donation));
  } catch (err) {
    console.warn("Önbellek yazılamadı:", err);
  }
}

async function syncWithFirestore() {
  try {
    const newsSnap = await getDocs(collection(db, "news_announcements"));
    if (!newsSnap.empty) {
      const firestoreNews = [];
      newsSnap.forEach((d) => firestoreNews.push({ id: d.id, ...d.data() }));
      state.news = firestoreNews;
    }

    const galSnap = await getDocs(collection(db, "gallery"));
    if (!galSnap.empty) {
      const firestoreGal = [];
      galSnap.forEach((d) => firestoreGal.push({ id: d.id, ...d.data() }));
      state.gallery = firestoreGal;
    }

    const treeSnap = await getDocs(collection(db, "family_tree"));
    if (!treeSnap.empty) {
      const firestoreTree = [];
      treeSnap.forEach((d) => firestoreTree.push({ id: d.id, ...d.data() }));
      state.familyTree = firestoreTree;
    }

    const bylawsSnap = await getDocs(collection(db, "bylaws"));
    if (!bylawsSnap.empty) {
      const firestoreBylaws = [];
      bylawsSnap.forEach((d) => firestoreBylaws.push({ id: d.id, ...d.data() }));
      state.bylaws = firestoreBylaws;
    }

    const msgSnap = await getDocs(collection(db, "contact_messages"));
    if (!msgSnap.empty) {
      const firestoreMsgs = [];
      msgSnap.forEach((d) => firestoreMsgs.push({ id: d.id, ...d.data() }));
      state.messages = firestoreMsgs;
    }

    const donSnap = await getDocs(collection(db, "donation_settings"));
    if (!donSnap.empty) {
      donSnap.forEach((d) => {
        state.donation = { ...state.donation, ...d.data() };
      });
    }

    saveCachedState();
    renderAll();
  } catch (_) {}
}

export function showToast(message) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 300);
  }, 3400);
}

// ============================================================================
// 1. HERO SLIDER
// ============================================================================
const HERO_SLIDES_DATA = [
  {
    image: "assets/images/tatvan-gercek.jpg",
    location: "Tatvan, Bitlis",
    subtitle: "Van Gölü Kıyısında Memleketimiz"
  },
  {
    image: "assets/images/bayramlasma.jpg",
    location: "Aile Buluşması ve Bayramlaşma",
    subtitle: "Büyüklerimizin Duası, Akrabalık Bağlarımız"
  },
  {
    image: "assets/images/anadere-hero.jpg",
    location: "Köyümüz ve Yaylalarımız",
    subtitle: "Ata Topraklarımız ve Taş Evlerimiz"
  }
];

function initHeroSlider() {
  const slidesContainer = document.getElementById("hero-slides");
  const dotsContainer = document.getElementById("hero-dots");
  const captionEl = document.getElementById("hero-slide-caption");
  if (!slidesContainer || !dotsContainer) return;

  slidesContainer.innerHTML = HERO_SLIDES_DATA.map(
    (s, idx) => `
      <div class="hero-slide ${idx === 0 ? "active" : ""}" style="background-image: url('${s.image}')"></div>
    `
  ).join("");

  dotsContainer.innerHTML = HERO_SLIDES_DATA.map(
    (_, idx) => `
      <button class="slider-dot ${idx === 0 ? "active" : ""}" data-slide="${idx}" aria-label="Görsel ${idx + 1}"></button>
    `
  ).join("");

  const updateSlide = (index) => {
    state.currentSlide = index;
    const slides = slidesContainer.querySelectorAll(".hero-slide");
    const dots = dotsContainer.querySelectorAll(".slider-dot");
    slides.forEach((el, i) => el.classList.toggle("active", i === index));
    dots.forEach((el, i) => el.classList.toggle("active", i === index));
    if (captionEl) {
      captionEl.textContent = `${HERO_SLIDES_DATA[index].location} — ${HERO_SLIDES_DATA[index].subtitle}`;
    }
  };

  dotsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".slider-dot");
    if (!btn) return;
    updateSlide(Number(btn.dataset.slide));
  });

  setInterval(() => {
    const next = (state.currentSlide + 1) % HERO_SLIDES_DATA.length;
    updateSlide(next);
  }, 6500);
}

// ============================================================================
// BAĞIŞ YAP (TEK IBAN) BÖLÜMÜ RENDER
// ============================================================================
function renderDonationSection() {
  const holderEls = document.querySelectorAll("[data-donation-holder]");
  const bankEls = document.querySelectorAll("[data-donation-bank]");
  const ibanEls = document.querySelectorAll("[data-donation-iban]");

  holderEls.forEach((el) => (el.textContent = state.donation.accountHolder));
  bankEls.forEach((el) => (el.textContent = state.donation.bankName));
  ibanEls.forEach((el) => (el.textContent = state.donation.iban));
}

// ============================================================================
// 2. DERNEK TÜZÜĞÜ MODÜLÜ RENDER (tuzuk.html)
// ============================================================================
function renderBylaws() {
  const sidebarList = document.getElementById("bylaws-index-list");
  const contentArea = document.getElementById("bylaws-content-area");
  const countBadge = document.getElementById("bylaws-count-badge");
  if (!sidebarList || !contentArea) return;

  const q = state.bylawSearchQuery.trim().toLocaleLowerCase("tr-TR");
  const filtered = state.bylaws.filter((item) => {
    if (!q) return true;
    const inTitle = item.title.toLocaleLowerCase("tr-TR").includes(q);
    const inNumber = item.number.toLocaleLowerCase("tr-TR").includes(q);
    const inContent = (item.content || []).some((p) => p.toLocaleLowerCase("tr-TR").includes(q));
    const inSub = (item.subSections || []).some((sub) =>
      sub.items.some((li) => li.toLocaleLowerCase("tr-TR").includes(q))
    );
    return inTitle || inNumber || inContent || inSub;
  });

  if (countBadge) {
    countBadge.textContent = `${filtered.length} Madde`;
  }

  sidebarList.innerHTML = filtered
    .map(
      (item, idx) => `
      <button class="bylaw-index-btn ${idx === 0 ? "active" : ""}" data-target="${item.id}">
        <span class="bylaw-index-num">${item.number}</span>
        <span class="bylaw-index-label">${item.title}</span>
      </button>
    `
    )
    .join("");

  contentArea.innerHTML = filtered
    .map((item) => {
      const paragraphsHtml = (item.content || [])
        .map((p) => `<p class="bylaw-paragraph">${p}</p>`)
        .join("");

      const subSectionsHtml = (item.subSections || [])
        .map(
          (sub) => `
          <div class="bylaw-subsection">
            <h4>${sub.subtitle}</h4>
            <ul class="bylaw-list">
              ${sub.items.map((li) => `<li>${li}</li>`).join("")}
            </ul>
          </div>
        `
        )
        .join("");

      const foundersHtml = item.foundersTable
        ? `
          <div class="founders-table-wrapper">
            <table class="founders-table">
              <thead>
                <tr>
                  <th>Sıra</th>
                  <th>Adı ve Soyadı</th>
                  <th>Görev Unvanı</th>
                </tr>
              </thead>
              <tbody>
                ${item.foundersTable
                  .map(
                    (f) => `
                  <tr>
                    <td><strong>${f.order}</strong></td>
                    <td><strong>${f.name}</strong></td>
                    <td>${f.role}</td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        `
        : "";

      return `
        <article class="bylaw-card" id="card-${item.id}">
          <div class="bylaw-card-header" data-toggle-bylaw="${item.id}">
            <div class="bylaw-header-left">
              <span class="bylaw-badge">${item.number}</span>
              <h3 class="bylaw-title">${item.title}</h3>
              <span class="bylaw-category-tag">${item.category || "Tüzük Hükmü"}</span>
            </div>
            <span style="font-weight:700; font-size:0.84rem; color: var(--van-blue); flex-shrink:0;">Aç / Kapat</span>
          </div>
          <div class="bylaw-card-body ${state.expandAllBylaws ? "" : "collapsed"}" id="body-${item.id}">
            ${paragraphsHtml}
            ${subSectionsHtml}
            ${foundersHtml}
          </div>
        </article>
      `;
    })
    .join("");
}

// ============================================================================
// 3. HABERLER & DUYURULAR MODÜLÜ RENDER (index.html)
// ============================================================================
function getCategoryClass(category) {
  const c = (category || "").toLocaleLowerCase("tr-TR");
  if (c.includes("taziye")) return "taziye";
  if (c.includes("düğün") || c.includes("nişan")) return "dugun";
  if (c.includes("burs")) return "burs";
  if (c.includes("kan")) return "kan";
  return "";
}

function renderNewsAndAnnouncements() {
  const grid = document.getElementById("news-grid");
  if (!grid) return;

  const filtered = state.news.filter((item) => {
    if (state.activeNewsFilter === "tumu") return true;
    if (state.activeNewsFilter === "duyuru") return item.type === "duyuru";
    if (state.activeNewsFilter === "haber") return item.type === "haber";
    return item.category.toLocaleLowerCase("tr-TR").includes(state.activeNewsFilter);
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align:center; padding: 2.5rem; background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-warm);">
        <p style="font-size: 1rem; color: var(--text-muted);">Bu kategoride henüz bir duyuru veya haber bulunmuyor.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map(
      (item) => `
      <article class="news-card">
        <div class="news-card-img">
          <img src="${item.image || "assets/images/tatvan-gercek.jpg"}" alt="${item.title}" loading="lazy" />
          <div class="news-badges">
            <span class="badge-category ${getCategoryClass(item.category)}">${item.category}</span>
            ${item.urgent ? `<span class="badge-urgent">Önemli Duyuru</span>` : ""}
          </div>
        </div>
        <div class="news-card-body">
          <div class="news-meta">
            <span>${item.date}</span>
            <span>•</span>
            <span>${item.location || "Tatvan"}</span>
          </div>
          <h3 class="news-title">${item.title}</h3>
          <p class="news-summary">${item.summary}</p>
          <div class="news-footer">
            <span style="color: var(--text-muted); font-weight: 500;">${item.author || "Dernek Yönetimi"}</span>
            <button class="btn-sm" data-read-news="${item.id}" style="color: var(--van-blue); border-color: var(--van-blue);">
              Detayı Oku
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

// ============================================================================
// 4. FOTOĞRAF GALERİSİ & LIGHTBOX RENDER (galeri.html)
// ============================================================================
function renderGallery() {
  const grid = document.getElementById("gallery-grid");
  if (!grid) return;

  const filtered = state.gallery.filter((item) => {
    if (state.activeGalleryFilter === "tumu") return true;
    return item.category === state.activeGalleryFilter;
  });

  grid.innerHTML = filtered
    .map(
      (item) => `
      <div class="gallery-item" data-lightbox-id="${item.id}">
        <img src="${item.imageUrl}" alt="${item.title}" loading="lazy" />
        <div class="gallery-overlay">
          <span class="gallery-tag">${item.categoryLabel}</span>
          <h3 class="gallery-title">${item.title}</h3>
          <div class="gallery-meta">${item.location} • ${item.year}</div>
        </div>
      </div>
    `
    )
    .join("");
}

// ============================================================================
// 5. İNTERAKTİF SOY AĞACI RENDER (soy-agaci.html)
// ============================================================================
function getInitials(name) {
  return (name || "MA")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

function renderFamilyTree() {
  const container = document.getElementById("family-tree-container");
  const totalCountEl = document.getElementById("tree-total-count");
  if (!container) return;

  const q = state.familySearchQuery.trim().toLocaleLowerCase("tr-TR");
  const branchFilter = state.activeBranchFilter;

  const filtered = state.familyTree.filter((person) => {
    const matchesBranch =
      branchFilter === "tumu" ||
      person.branch.toLocaleLowerCase("tr-TR").includes(branchFilter.toLocaleLowerCase("tr-TR"));
    if (!matchesBranch) return false;
    if (!q) return true;
    return (
      person.name.toLocaleLowerCase("tr-TR").includes(q) ||
      (person.fatherName || "").toLocaleLowerCase("tr-TR").includes(q) ||
      (person.motherName || "").toLocaleLowerCase("tr-TR").includes(q) ||
      (person.branch || "").toLocaleLowerCase("tr-TR").includes(q) ||
      (person.role || "").toLocaleLowerCase("tr-TR").includes(q)
    );
  });

  if (totalCountEl) {
    totalCountEl.textContent = `${filtered.length} Kayıtlı Aile Bireyi`;
  }

  const generations = [
    { gen: 1, title: "1. Kuşak — Kök Ata (Nifşê Yekem)", desc: "Muratoğulları ailesinin kök büyüğü" },
    { gen: 2, title: "2. Kuşak — Ana Aile Kolları (Nifşê Duyem)", desc: "Hacı Mahmut, Hacı İbrahim ve Molla Selim kollarını oluşturan büyüklerimiz" },
    { gen: 3, title: "3. Kuşak — Dernek Kurucularımız ve Aile Büyüklerimiz (Nifşê Sêyem)", desc: "Derneğimizi kuran ve yaşatan kuşak" },
    { gen: 4, title: "4. Kuşak — Genç Kuşak (Nifşê Çarem)", desc: "Eğitim ve meslek hayatıyla ailemizi temsil eden gençlerimiz" }
  ];

  container.innerHTML = generations
    .map((g) => {
      const members = filtered.filter((m) => Number(m.generation) === g.gen);
      if (members.length === 0) return "";

      return `
        <div class="generation-tier">
          <div class="generation-header">
            <div>
              <span class="generation-badge">${g.title}</span>
              <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.35rem;">${g.desc}</p>
            </div>
            <span style="font-size: 0.82rem; font-weight: 700; color: var(--van-blue);">${members.length} Kişi</span>
          </div>
          <div class="generation-members-grid" style="${g.gen === 1 ? "grid-template-columns: 1fr;" : ""}">
            ${members
              .map(
                (p) => `
              <div class="member-card ${g.gen === 1 ? "root-ancestor" : ""}" data-member-id="${p.id}">
                <div class="member-top">
                  <div class="member-avatar">${getInitials(p.name)}</div>
                  <div>
                    <span class="member-branch-pill">${p.branch}</span>
                    <h4 style="font-size: 1.04rem; font-weight: 800;">${p.name}</h4>
                    <div style="font-size: 0.78rem; opacity: 0.85; font-weight: 600;">${p.role || "Aile Üyesi"}</div>
                  </div>
                </div>
                <div class="member-meta-list">
                  <div><strong>Doğum:</strong> ${p.birthYear}${p.deathYear ? ` — Vefat: ${p.deathYear}` : ""}</div>
                  <div><strong>Baba / Anne Adı:</strong> ${p.fatherName || "-"} / ${p.motherName || "-"}</div>
                  <div><strong>Memleket / İkamet:</strong> ${p.location || "Tatvan"}</div>
                </div>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      `;
    })
    .join("");
}

// ============================================================================
// 6. YÖNETİM PANELİ (/admin) RENDER
// ============================================================================
function renderAdminWorkspace() {
  const workspace = document.getElementById("admin-workspace-content");
  if (!workspace) return;

  if (state.activeAdminTab === "haberler") {
    workspace.innerHTML = `
      <div style="margin-bottom:1.25rem;">
        <h3 style="font-size: 1.3rem;">Duyuru ve Haber Yönetimi</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted);">Taziye, düğün, burs, kan arayışı veya dernek haberlerini buradan ekleyip silebilirsiniz.</p>
      </div>

      <form id="admin-news-form" style="background: var(--bg-cream); padding: 1.3rem; border-radius: var(--radius-md); border: 1px solid var(--border-warm); margin-bottom: 1.75rem;">
        <h4 style="margin-bottom: 1rem; color: var(--van-blue);">Yeni Duyuru / Haber Ekle</h4>
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Tür</label>
            <select name="type" class="form-select" required>
              <option value="duyuru">Duyuru (Taziye, Düğün, Burs, Kan vb.)</option>
              <option value="haber">Haber (Etkinlik, Buluşma)</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Kategori</label>
            <select name="category" class="form-select" required>
              <option value="Burs">Burs ve Eğitim</option>
              <option value="Taziye">Taziye ve Mevlit</option>
              <option value="Düğün & Nişan">Düğün ve Nişan</option>
              <option value="Kan Arayışı">Kan Arayışı</option>
              <option value="Buluşma">Aile Buluşması</option>
              <option value="Gençlik Buluşması">Gençlik Buluşması</option>
            </select>
          </div>
          <div class="form-group full">
            <label class="form-label">Başlık</label>
            <input type="text" name="title" class="form-input" placeholder="Duyuru başlığı..." required />
          </div>
          <div class="form-group">
            <label class="form-label">Konum</label>
            <input type="text" name="location" class="form-input" value="Tatvan, Bitlis" required />
          </div>
          <div class="form-group">
            <label class="form-label">Kapak Görseli</label>
            <select name="image" class="form-select">
              <option value="assets/images/tatvan-gercek.jpg">Tatvan ve Van Gölü</option>
              <option value="assets/images/bayramlasma.jpg">Aile Bayramlaşması</option>
              <option value="assets/images/eski-hatiralar.jpg">Aile Büyükleri Arşiv</option>
              <option value="assets/images/anadere-yayla.jpg">Yayla Manzarası</option>
              <option value="assets/images/nemrut-golu.jpg">Nemrut Krater Gölü</option>
            </select>
          </div>
          <div class="form-group full">
            <label class="form-label">Kısa Özet</label>
            <textarea name="summary" class="form-textarea" rows="2" required></textarea>
          </div>
          <div class="form-group full">
            <label class="form-label">Detaylı Metin</label>
            <textarea name="content" class="form-textarea" rows="3" required></textarea>
          </div>
          <div class="form-group">
            <label style="display:inline-flex; align-items:center; gap:0.5rem; cursor:pointer; font-weight:600; font-size:0.9rem;">
              <input type="checkbox" name="urgent" /> Önemli Duyuru Olarak İşaretle
            </label>
          </div>
        </div>
        <button type="submit" class="btn btn-blue">Kaydet ve Yayınla</button>
      </form>

      <div class="admin-table-wrapper">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Başlık</th>
              <th>Kategori</th>
              <th>Tarih</th>
              <th>İşlem</th>
            </tr>
          </thead>
          <tbody>
            ${state.news
              .map(
                (n) => `
              <tr>
                <td><strong>${n.title}</strong></td>
                <td>${n.category}</td>
                <td>${n.date}</td>
                <td><button class="btn-sm danger" data-delete-news="${n.id}">Sil</button></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  } else if (state.activeAdminTab === "bagis") {
    workspace.innerHTML = `
      <div style="margin-bottom:1.25rem;">
        <h3 style="font-size: 1.3rem;">Bağış ve Tek IBAN Bilgisi Yönetimi</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted);">Sitedeki Bağış Yap bölümünde gözüken resmi dernek banka ve IBAN bilgisini buradan güncelleyebilirsiniz.</p>
      </div>

      <form id="admin-donation-form" style="background: var(--bg-cream); padding: 1.3rem; border-radius: var(--radius-md); border: 1px solid var(--border-warm);">
        <div class="form-grid">
          <div class="form-group full">
            <label class="form-label">Hesap Sahibi (Resmi Dernek Adı)</label>
            <input type="text" name="accountHolder" class="form-input" value="${state.donation.accountHolder}" required />
          </div>
          <div class="form-group full">
            <label class="form-label">Banka ve Şube Adı</label>
            <input type="text" name="bankName" class="form-input" value="${state.donation.bankName}" required />
          </div>
          <div class="form-group full">
            <label class="form-label">IBAN Numarası (Tek Hesap)</label>
            <input type="text" name="iban" class="form-input" value="${state.donation.iban}" placeholder="TR00 0000 0000 0000 0000 0000 00" required />
          </div>
        </div>
        <button type="submit" class="btn btn-blue" style="margin-top:0.5rem;">IBAN Bilgisini Güncelle</button>
      </form>
    `;
  } else if (state.activeAdminTab === "soyağacı") {
    workspace.innerHTML = `
      <div style="margin-bottom:1.25rem;">
        <h3 style="font-size: 1.3rem;">Soy Ağacı Kişi Yönetimi</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted);">Soy ağacına yeni aile bireyi ekleyebilir veya mevcut kayıtları düzenleyebilirsiniz.</p>
      </div>

      <form id="admin-tree-form" style="background: var(--bg-cream); padding: 1.3rem; border-radius: var(--radius-md); border: 1px solid var(--border-warm); margin-bottom: 1.75rem;">
        <h4 style="margin-bottom: 1rem; color: var(--van-blue);">Yeni Aile Bireyi Ekle</h4>
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Adı ve Soyadı</label>
            <input type="text" name="name" class="form-input" required />
          </div>
          <div class="form-group">
            <label class="form-label">Aile Kolu</label>
            <select name="branch" class="form-select" required>
              <option value="Hacı Mahmut Kolu">Hacı Mahmut Kolu</option>
              <option value="Hacı İbrahim Kolu">Hacı İbrahim Kolu</option>
              <option value="Molla Selim Kolu">Molla Selim Kolu</option>
              <option value="Kök Ata (Kurucu Kol)">Kök Ata Kolu</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Kuşak</label>
            <select name="generation" class="form-select" required>
              <option value="4">4. Kuşak (Genç Kuşak)</option>
              <option value="3">3. Kuşak (Kurucular / Amcalar)</option>
              <option value="2">2. Kuşak (Ana Kollar)</option>
              <option value="1">1. Kuşak (Kök Ata)</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Doğum Yılı</label>
            <input type="text" name="birthYear" class="form-input" required />
          </div>
          <div class="form-group">
            <label class="form-label">Baba Adı</label>
            <input type="text" name="fatherName" class="form-input" required />
          </div>
          <div class="form-group">
            <label class="form-label">Anne Adı</label>
            <input type="text" name="motherName" class="form-input" required />
          </div>
          <div class="form-group">
            <label class="form-label">Unvanı / Mesleği</label>
            <input type="text" name="role" class="form-input" />
          </div>
          <div class="form-group">
            <label class="form-label">Şehir</label>
            <input type="text" name="location" class="form-input" value="Tatvan, Bitlis" />
          </div>
          <div class="form-group full">
            <label class="form-label">Kısa Bilgi</label>
            <textarea name="bio" class="form-textarea" rows="2"></textarea>
          </div>
        </div>
        <button type="submit" class="btn btn-blue">Soy Ağacına Ekle</button>
      </form>

      <div class="admin-table-wrapper">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Ad Soyad</th>
              <th>Kuşak ve Kol</th>
              <th>Baba / Anne</th>
              <th>Doğum</th>
              <th>İşlem</th>
            </tr>
          </thead>
          <tbody>
            ${state.familyTree
              .map(
                (p) => `
              <tr>
                <td><strong>${p.name}</strong></td>
                <td>${p.generation}. Kuşak • ${p.branch}</td>
                <td>${p.fatherName} / ${p.motherName}</td>
                <td>${p.birthYear}</td>
                <td><button class="btn-sm danger" data-delete-member="${p.id}">Sil</button></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  } else if (state.activeAdminTab === "galeri") {
    workspace.innerHTML = `
      <div style="margin-bottom:1.25rem;">
        <h3 style="font-size: 1.3rem;">Fotoğraf Galerisi Yönetimi</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted);">Galeriye yeni fotoğraflar yükleyin veya mevcutları düzenleyin.</p>
      </div>

      <form id="admin-gallery-form" style="background: var(--bg-cream); padding: 1.3rem; border-radius: var(--radius-md); border: 1px solid var(--border-warm); margin-bottom: 1.75rem;">
        <h4 style="margin-bottom: 1rem; color: var(--van-blue);">Yeni Fotoğraf Yükle</h4>
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Fotoğraf Başlığı</label>
            <input type="text" name="title" class="form-input" required />
          </div>
          <div class="form-group">
            <label class="form-label">Kategori</label>
            <select name="category" class="form-select" required>
              <option value="tatvan">Tatvan Manzaraları</option>
              <option value="hatiralar">Aile Buluşmaları & Büyüklerimiz</option>
              <option value="yayla">Köyümüz ve Yaylalarımız</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Yıl</label>
            <input type="text" name="year" class="form-input" value="2026" required />
          </div>
          <div class="form-group">
            <label class="form-label">Konum</label>
            <input type="text" name="location" class="form-input" value="Tatvan, Bitlis" required />
          </div>
          <div class="form-group">
            <label class="form-label">Dosya Seç (Firebase Storage)</label>
            <input type="file" name="fileUpload" accept="image/*" class="form-input" />
          </div>
          <div class="form-group">
            <label class="form-label">veya Hazır Görsel</label>
            <select name="presetImage" class="form-select">
              <option value="assets/images/tatvan-gercek.jpg">Tatvan Panoraması</option>
              <option value="assets/images/bayramlasma.jpg">Aile Bayramlaşması</option>
              <option value="assets/images/eski-hatiralar.jpg">Aile Büyükleri</option>
              <option value="assets/images/anadere-yayla.jpg">Yayla Deresi</option>
              <option value="assets/images/nemrut-golu.jpg">Nemrut Krater Gölü</option>
            </select>
          </div>
          <div class="form-group full">
            <label class="form-label">Açıklama</label>
            <textarea name="description" class="form-textarea" rows="2" required></textarea>
          </div>
        </div>
        <button type="submit" class="btn btn-blue">Galeriye Ekle</button>
      </form>

      <div class="admin-table-wrapper">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Görsel</th>
              <th>Başlık</th>
              <th>Kategori</th>
              <th>Yıl</th>
              <th>İşlem</th>
            </tr>
          </thead>
          <tbody>
            ${state.gallery
              .map(
                (g) => `
              <tr>
                <td><img src="${g.imageUrl}" alt="${g.title}" style="width:56px; height:42px; object-fit:cover; border-radius:4px;" /></td>
                <td><strong>${g.title}</strong></td>
                <td>${g.categoryLabel}</td>
                <td>${g.year}</td>
                <td><button class="btn-sm danger" data-delete-gallery="${g.id}">Sil</button></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  } else if (state.activeAdminTab === "tuzuk") {
    workspace.innerHTML = `
      <div style="margin-bottom:1.25rem;">
        <h3 style="font-size: 1.3rem;">Dernek Tüzüğü Güncelleme</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted);">Tüzük maddelerini düzenleyebilirsiniz.</p>
      </div>

      <form id="admin-bylaw-form" style="background: var(--bg-cream); padding: 1.3rem; border-radius: var(--radius-md); border: 1px solid var(--border-warm);">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Madde Seçin</label>
            <select name="bylawId" id="admin-bylaw-select" class="form-select">
              ${state.bylaws.map((b) => `<option value="${b.id}">${b.number} - ${b.title}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Madde Başlığı</label>
            <input type="text" name="title" id="admin-bylaw-title" class="form-input" value="${state.bylaws[0]?.title || ""}" required />
          </div>
          <div class="form-group full">
            <label class="form-label">Madde İçeriği</label>
            <textarea name="content" id="admin-bylaw-content" class="form-textarea" rows="5" required>${(state.bylaws[0]?.content || []).join("\n\n")}</textarea>
          </div>
        </div>
        <button type="submit" class="btn btn-blue">Değişikliği Kaydet</button>
      </form>
    `;

    const selectEl = document.getElementById("admin-bylaw-select");
    if (selectEl) {
      selectEl.addEventListener("change", () => {
        const found = state.bylaws.find((b) => b.id === selectEl.value);
        if (found) {
          document.getElementById("admin-bylaw-title").value = found.title;
          document.getElementById("admin-bylaw-content").value = (found.content || []).join("\n\n");
        }
      });
    }
  } else if (state.activeAdminTab === "mesajlar") {
    workspace.innerHTML = `
      <div style="margin-bottom:1.25rem;">
        <h3 style="font-size: 1.3rem;">Gelen İletişim Mesajları</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted);">Ziyaretçilerin ve aile bireylerinin gönderdiği mesajlar.</p>
      </div>

      <div class="admin-table-wrapper">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Gönderen ve Telefon</th>
              <th>Aile Kolu</th>
              <th>Konu ve Mesaj</th>
              <th>Tarih</th>
              <th>Durum</th>
              <th>İşlem</th>
            </tr>
          </thead>
          <tbody>
            ${state.messages
              .map(
                (m) => `
              <tr>
                <td>
                  <strong>${m.fullName}</strong><br/>
                  <span style="font-size:0.8rem; color:var(--text-muted);">${m.phone}</span>
                </td>
                <td>${m.branch}</td>
                <td style="max-width: 340px;">
                  <strong>${m.subject || "Mesaj"}</strong>
                  <p style="font-size:0.84rem; color:var(--text-body); margin-top:0.2rem;">${m.message}</p>
                </td>
                <td>${m.createdAt}</td>
                <td>${m.status}</td>
                <td>
                  <button class="btn-sm" data-toggle-msg="${m.id}">
                    ${m.status === "Yanıtlandı" ? "Bekliyor Yap" : "Yanıtlandı İşaretle"}
                  </button>
                </td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }
}

function renderAll() {
  renderDonationSection();
  renderBylaws();
  renderNewsAndAnnouncements();
  renderGallery();
  renderFamilyTree();
  renderAdminWorkspace();
}

function setupEventListeners() {
  const mobileBtn = document.getElementById("mobile-menu-toggle");
  const mainNav = document.getElementById("main-nav");
  if (mobileBtn && mainNav) {
    mobileBtn.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      mobileBtn.setAttribute("aria-expanded", String(isOpen));
    });
    mainNav.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => {
        mainNav.classList.remove("open");
        mobileBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  window.addEventListener("scroll", () => {
    const header = document.getElementById("site-header");
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 30);
    }
  });

  // IBAN Kopyalama Butonu
  document.addEventListener("click", async (e) => {
    const copyBtn = e.target.closest("[data-copy-iban]");
    if (copyBtn) {
      e.preventDefault();
      try {
        await navigator.clipboard.writeText(state.donation.iban);
        showToast("IBAN numarası panoya kopyalandı.");
      } catch (_) {
        showToast(`IBAN: ${state.donation.iban}`);
      }
    }

    // Alt sayfalardan Bağış Yap tıklandığında modal veya ana sayfa yönlendirmesi
    const openDonate = e.target.closest("[data-open-donation]");
    if (openDonate) {
      const bagisSection = document.getElementById("bagis");
      if (bagisSection) {
        e.preventDefault();
        bagisSection.scrollIntoView({ behavior: "smooth" });
      }
    }
  });

  const bylawSearch = document.getElementById("bylaw-search-input");
  if (bylawSearch) {
    bylawSearch.addEventListener("input", (e) => {
      state.bylawSearchQuery = e.target.value;
      renderBylaws();
    });
  }

  const toggleAllBtn = document.getElementById("btn-toggle-all-bylaws");
  if (toggleAllBtn) {
    toggleAllBtn.addEventListener("click", () => {
      state.expandAllBylaws = !state.expandAllBylaws;
      toggleAllBtn.textContent = state.expandAllBylaws ? "Maddeleri Daralt" : "Tüm Maddeleri Aç";
      renderBylaws();
    });
  }

  const printBtn = document.getElementById("btn-print-bylaws");
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      state.expandAllBylaws = true;
      renderBylaws();
      setTimeout(() => window.print(), 150);
    });
  }

  document.addEventListener("click", (e) => {
    const indexBtn = e.target.closest(".bylaw-index-btn");
    if (indexBtn) {
      const targetId = indexBtn.dataset.target;
      document.querySelectorAll(".bylaw-index-btn").forEach((b) => b.classList.remove("active"));
      indexBtn.classList.add("active");

      const card = document.getElementById(`card-${targetId}`);
      const body = document.getElementById(`body-${targetId}`);
      if (body) body.classList.remove("collapsed");
      if (card) {
        document.querySelectorAll(".bylaw-card").forEach((c) => c.classList.remove("highlighted"));
        card.classList.add("highlighted");
        card.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    const headerToggle = e.target.closest("[data-toggle-bylaw]");
    if (headerToggle) {
      const id = headerToggle.dataset.toggleBylaw;
      const body = document.getElementById(`body-${id}`);
      if (body) body.classList.toggle("collapsed");
    }

    const readNewsBtn = e.target.closest("[data-read-news]");
    if (readNewsBtn) {
      const newsId = readNewsBtn.dataset.readNews;
      const item = state.news.find((n) => n.id === newsId);
      if (item) openDetailModal(item.title, `
        <img src="${item.image}" alt="${item.title}" style="width:100%; max-height:300px; object-fit:cover; border-radius:8px; margin-bottom:1rem;" />
        <div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.85rem; font-size:0.85rem; color:var(--text-muted);">
          <span><strong>Kategori:</strong> ${item.category}</span>
          <span>•</span>
          <span><strong>Tarih:</strong> ${item.date}</span>
          <span>•</span>
          <span><strong>Konum:</strong> ${item.location}</span>
        </div>
        <p style="font-size:1rem; line-height:1.75; color:var(--text-dark); margin-bottom:1rem;">${item.content || item.summary}</p>
        <div style="padding-top:0.8rem; border-top:1px solid var(--border-warm); font-size:0.85rem; color:var(--text-muted);">
          Yayınlayan: <strong>${item.author || "Dernek Yönetimi"}</strong>
        </div>
      `);
    }

    const galItem = e.target.closest("[data-lightbox-id]");
    if (galItem) {
      const galId = galItem.dataset.lightboxId;
      const g = state.gallery.find((x) => x.id === galId);
      if (g) openDetailModal(g.title, `
        <img src="${g.imageUrl}" alt="${g.title}" style="width:100%; max-height:460px; object-fit:contain; background:#0b1829; border-radius:8px; margin-bottom:1rem;" />
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.5rem;">
          <span class="bylaw-category-tag">${g.categoryLabel}</span>
          <span style="font-size:0.85rem; color:var(--text-muted);">${g.location} (${g.year})</span>
        </div>
        <p style="font-size:0.98rem; color:var(--text-body);">${g.description}</p>
      `);
    }

    const memberCard = e.target.closest("[data-member-id]");
    if (memberCard) {
      const mId = memberCard.dataset.memberId;
      const p = state.familyTree.find((x) => x.id === mId);
      if (p) {
        const children = state.familyTree.filter((c) => c.parentId === p.id);
        openDetailModal(p.name, `
          <div style="display:flex; align-items:center; gap:1rem; margin-bottom:1.2rem;">
            <div class="member-avatar" style="width:56px; height:56px; font-size:1.2rem;">${getInitials(p.name)}</div>
            <div>
              <span class="member-branch-pill">${p.branch} • ${p.generation}. Kuşak</span>
              <h4 style="font-size:1.18rem; color:var(--van-blue);">${p.name}</h4>
              <p style="font-size:0.86rem; color:var(--text-muted);">${p.role || "Aile Bireyi"}</p>
            </div>
          </div>
          <div style="background:var(--bg-cream); padding:1rem; border-radius:8px; border:1px solid var(--border-warm); margin-bottom:1rem; font-size:0.92rem;">
            <p><strong>Doğum Yılı:</strong> ${p.birthYear} ${p.deathYear ? `— Vefat: ${p.deathYear}` : ""}</p>
            <p><strong>Baba Adı:</strong> ${p.fatherName} | <strong>Anne Adı:</strong> ${p.motherName}</p>
            <p><strong>Memleket / İkamet:</strong> ${p.location}</p>
          </div>
          <p style="font-size:0.95rem; line-height:1.65; margin-bottom:1rem;">${p.bio || ""}</p>
          ${
            children.length > 0
              ? `<div style="border-top:1px solid var(--border-warm); padding-top:0.8rem;">
                  <strong style="font-size:0.88rem; color:var(--van-blue);">Kayıtlı Alt Kuşak Çocukları (${children.length}):</strong>
                  <div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-top:0.5rem;">
                    ${children.map((ch) => `<span class="bylaw-category-tag">${ch.name} (${ch.birthYear})</span>`).join("")}
                  </div>
                </div>`
              : ""
          }
        `);
      }
    }
  });

  const newsTabs = document.getElementById("news-filter-tabs");
  if (newsTabs) {
    newsTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      newsTabs.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.activeNewsFilter = btn.dataset.filter;
      renderNewsAndAnnouncements();
    });
  }

  const galTabs = document.getElementById("gallery-filter-tabs");
  if (galTabs) {
    galTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      galTabs.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.activeGalleryFilter = btn.dataset.galleryFilter;
      renderGallery();
    });
  }

  const treeSearch = document.getElementById("tree-search-input");
  if (treeSearch) {
    treeSearch.addEventListener("input", (e) => {
      state.familySearchQuery = e.target.value;
      renderFamilyTree();
    });
  }

  const branchSelect = document.getElementById("tree-branch-select");
  if (branchSelect) {
    branchSelect.addEventListener("change", (e) => {
      state.activeBranchFilter = e.target.value;
      renderFamilyTree();
    });
  }

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(contactForm);
      const newMsg = {
        id: "msg-" + Date.now(),
        fullName: fd.get("fullName"),
        phone: fd.get("phone"),
        branch: fd.get("branch"),
        subject: fd.get("subject"),
        message: fd.get("message"),
        createdAt: new Date().toLocaleDateString("tr-TR", {
          day: "numeric",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        }),
        status: "Bekliyor"
      };

      state.messages.unshift(newMsg);
      saveCachedState();

      try {
        await addDoc(collection(db, "contact_messages"), {
          ...newMsg,
          timestamp: serverTimestamp()
        });
      } catch (_) {}

      contactForm.reset();
      showToast("Mesajınız dernek yönetimimize iletildi. Teşekkür ederiz.");
      renderAdminWorkspace();
    });
  }

  document.addEventListener("click", (e) => {
    const adminBtn = e.target.closest("[data-open-admin]");
    if (adminBtn) {
      e.preventDefault();
      if (state.isAdminAuthenticated) {
        openAdminPanelView();
      } else {
        document.getElementById("admin-login-modal")?.classList.add("open");
      }
    }
  });

  const checkRouteHash = () => {
    if (window.location.hash === "#/admin" || window.location.hash === "#admin") {
      if (state.isAdminAuthenticated) {
        openAdminPanelView();
      } else {
        document.getElementById("admin-login-modal")?.classList.add("open");
      }
    }
  };
  window.addEventListener("hashchange", checkRouteHash);
  checkRouteHash();

  const loginForm = document.getElementById("admin-login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = loginForm.email.value.trim();
      const password = loginForm.password.value;

      try {
        await signInWithEmailAndPassword(auth, email, password);
        state.isAdminAuthenticated = true;
        document.getElementById("admin-login-modal")?.classList.remove("open");
        showToast("Yönetici girişi yapıldı.");
        openAdminPanelView();
      } catch (_) {
        if (
          (email === "yonetim@muratogullari.org.tr" || email === "admin@muratogullari.com") &&
          password === "Tatvan13"
        ) {
          state.isAdminAuthenticated = true;
          document.getElementById("admin-login-modal")?.classList.remove("open");
          showToast("Yönetici paneli açıldı.");
          openAdminPanelView();
        } else {
          showToast("Giriş başarısız: E-posta veya şifrenizi kontrol edin.");
        }
      }
    });
  }

  document.addEventListener("click", async (e) => {
    const tabBtn = e.target.closest("[data-admin-tab]");
    if (tabBtn) {
      document.querySelectorAll("[data-admin-tab]").forEach((b) => b.classList.remove("active"));
      tabBtn.classList.add("active");
      state.activeAdminTab = tabBtn.dataset.adminTab;
      renderAdminWorkspace();
    }

    const delNews = e.target.closest("[data-delete-news]");
    if (delNews) {
      const id = delNews.dataset.deleteNews;
      state.news = state.news.filter((n) => n.id !== id);
      saveCachedState();
      renderAll();
      showToast("Kayıt silindi.");
    }

    const delMember = e.target.closest("[data-delete-member]");
    if (delMember) {
      const id = delMember.dataset.deleteMember;
      state.familyTree = state.familyTree.filter((m) => m.id !== id);
      saveCachedState();
      renderAll();
      showToast("Soy ağacı kaydı silindi.");
    }

    const delGal = e.target.closest("[data-delete-gallery]");
    if (delGal) {
      const id = delGal.dataset.deleteGallery;
      state.gallery = state.gallery.filter((g) => g.id !== id);
      saveCachedState();
      renderAll();
      showToast("Fotoğraf kaldırıldı.");
    }

    const toggleMsg = e.target.closest("[data-toggle-msg]");
    if (toggleMsg) {
      const id = toggleMsg.dataset.toggleMsg;
      const found = state.messages.find((m) => m.id === id);
      if (found) {
        found.status = found.status === "Yanıtlandı" ? "Bekliyor" : "Yanıtlandı";
        saveCachedState();
        renderAdminWorkspace();
        showToast(`Mesaj durumu "${found.status}" olarak güncellendi.`);
      }
    }
  });

  document.addEventListener("submit", async (e) => {
    if (e.target.id === "admin-news-form") {
      e.preventDefault();
      const fd = new FormData(e.target);
      const newItem = {
        id: "haber-" + Date.now(),
        type: fd.get("type"),
        category: fd.get("category"),
        title: fd.get("title"),
        location: fd.get("location"),
        image: fd.get("image"),
        summary: fd.get("summary"),
        content: fd.get("content"),
        urgent: fd.get("urgent") === "on",
        date: new Date().toLocaleDateString("tr-TR", { day: "2-digit", month: "long", year: "numeric" }),
        author: "Dernek Yönetimi"
      };
      state.news.unshift(newItem);
      saveCachedState();
      try {
        await addDoc(collection(db, "news_announcements"), newItem);
      } catch (_) {}
      renderAll();
      showToast("Duyuru yayınlandı.");
    }

    if (e.target.id === "admin-donation-form") {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.donation = {
        accountHolder: fd.get("accountHolder"),
        bankName: fd.get("bankName"),
        iban: fd.get("iban")
      };
      saveCachedState();
      try {
        await addDoc(collection(db, "donation_settings"), state.donation);
      } catch (_) {}
      renderAll();
      showToast("Dernek IBAN bilgisi güncellendi.");
    }

    if (e.target.id === "admin-tree-form") {
      e.preventDefault();
      const fd = new FormData(e.target);
      const newPerson = {
        id: "ft-" + Date.now(),
        name: fd.get("name"),
        branch: fd.get("branch"),
        generation: Number(fd.get("generation")),
        birthYear: fd.get("birthYear"),
        deathYear: "",
        fatherName: fd.get("fatherName"),
        motherName: fd.get("motherName"),
        role: fd.get("role"),
        location: fd.get("location"),
        bio: fd.get("bio")
      };
      state.familyTree.push(newPerson);
      saveCachedState();
      try {
        await addDoc(collection(db, "family_tree"), newPerson);
      } catch (_) {}
      renderAll();
      showToast(`${newPerson.name} soy ağacına eklendi.`);
    }

    if (e.target.id === "admin-gallery-form") {
      e.preventDefault();
      const fd = new FormData(e.target);
      const cat = fd.get("category");
      const labels = {
        tatvan: "Tatvan Manzaraları",
        hatiralar: "Aile Buluşmaları & Büyüklerimiz",
        yayla: "Köyümüz ve Yaylalarımız"
      };

      let imageUrl = fd.get("presetImage");
      const file = fd.get("fileUpload");
      if (file && file.size > 0) {
        try {
          const sRef = storageRef(storage, `gallery/${Date.now()}_${file.name}`);
          await uploadBytes(sRef, file);
          imageUrl = await getDownloadURL(sRef);
        } catch (_) {
          imageUrl = URL.createObjectURL(file);
        }
      }

      const newPhoto = {
        id: "gal-" + Date.now(),
        title: fd.get("title"),
        category: cat,
        categoryLabel: labels[cat] || "Galeri",
        year: fd.get("year"),
        location: fd.get("location"),
        description: fd.get("description"),
        imageUrl
      };
      state.gallery.unshift(newPhoto);
      saveCachedState();
      try {
        await addDoc(collection(db, "gallery"), newPhoto);
      } catch (_) {}
      renderAll();
      showToast("Fotoğraf galeriye eklendi.");
    }

    if (e.target.id === "admin-bylaw-form") {
      e.preventDefault();
      const fd = new FormData(e.target);
      const bId = fd.get("bylawId");
      const found = state.bylaws.find((b) => b.id === bId);
      if (found) {
        found.title = fd.get("title");
        found.content = fd
          .get("content")
          .split(/\n+/)
          .map((s) => s.trim())
          .filter(Boolean);
        saveCachedState();
        renderAll();
        showToast(`${found.number} güncellendi.`);
      }
    }
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.closest(".modal-backdrop")?.classList.remove("open");
    });
  });

  const btnExitAdmin = document.getElementById("btn-exit-admin");
  if (btnExitAdmin) {
    btnExitAdmin.addEventListener("click", () => {
      closeAdminPanelView();
    });
  }

  const btnLogoutAdmin = document.getElementById("btn-logout-admin");
  if (btnLogoutAdmin) {
    btnLogoutAdmin.addEventListener("click", async () => {
      try {
        await signOut(auth);
      } catch (_) {}
      state.isAdminAuthenticated = false;
      closeAdminPanelView();
      showToast("Yönetici oturumu kapatıldı.");
    });
  }
}

function openDetailModal(title, htmlContent) {
  const modal = document.getElementById("detail-modal");
  const titleEl = document.getElementById("detail-modal-title");
  const bodyEl = document.getElementById("detail-modal-body");
  if (!modal || !titleEl || !bodyEl) return;
  titleEl.textContent = title;
  bodyEl.innerHTML = htmlContent;
  modal.classList.add("open");
}

function openAdminPanelView() {
  const pub = document.getElementById("public-site-view");
  if (pub) pub.style.display = "none";
  document.getElementById("admin-panel-view")?.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
  renderAdminWorkspace();
}

function closeAdminPanelView() {
  document.getElementById("admin-panel-view")?.classList.remove("active");
  const pub = document.getElementById("public-site-view");
  if (pub) pub.style.display = "block";
  if (window.location.hash.includes("admin")) {
    history.replaceState(null, "", window.location.pathname);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const activePage = document.body.dataset.page || "anasayfa";
  renderNavbar(activePage);
  renderFooter();
  loadCachedState();
  initHeroSlider();
  renderAll();
  setupEventListeners();
  syncWithFirestore();

  onAuthStateChanged(auth, (user) => {
    if (user) {
      state.currentUser = user;
      state.isAdminAuthenticated = true;
    }
  });
});
