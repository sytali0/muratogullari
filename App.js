import React from "https://esm.sh/react@18.3.1";
import htm from "https://esm.sh/htm@3.1.1";
import { createId, loadSiteState, saveSiteState } from "./services/storage.js";
import { listenAdminAuth, loadRemoteSiteState, saveRemoteSiteState, signInAdmin, signOutAdmin, uploadImage } from "./services/firebase.js";

const html = htm.bind(React.createElement);

const navItems = [
  ["home", "Ana Sayfa"],
  ["about", "Hakkımızda"],
  ["identity", "Biz Kimiz"],
  ["tree", "Soy Ağacı"],
  ["news", "Haberler"],
  ["history", "Tarihçe"],
  ["charter", "Tüzük"],
  ["donation", "Bağış Yap"],
  ["contact", "İletişim"],
  ["admin", "Admin Girişi"]
];

function Logo({ compact = false }) {
  return html`
    <div className=${compact ? "logo compact" : "logo"}>
      <img src="./src/assets/logo.svg" alt="MURATOĞULLARI Aile Derneği" />
      <div>
        <strong>MURATOĞULLARI</strong>
        <span>Aile Derneği</span>
      </div>
    </div>
  `;
}

function Header({ page, setPage, admin }) {
  const [open, setOpen] = React.useState(false);

  function go(nextPage) {
    setPage(nextPage);
    setOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return html`
    <header className="site-header">
      <button className="brand-button" onClick=${() => go("home")} aria-label="Ana sayfa">
        <${Logo} compact=${true} />
      </button>

      <button className="menu-button" onClick=${() => setOpen(!open)} aria-label="Menüyü aç">
        <span></span><span></span><span></span>
      </button>

      <nav className=${open ? "nav open" : "nav"}>
        ${navItems.map(([key, label]) => html`
          <button key=${key} className=${page === key ? "nav-link active" : "nav-link"} onClick=${() => go(key)}>
            ${label}${key === "admin" && admin ? " Panel" : ""}
          </button>
        `)}
      </nav>
    </header>
  `;
}

function Hero({ slides }) {
  const [active, setActive] = React.useState(0);
  const safeSlides = slides.length ? slides : [{
    title: "Aile mirasımızı birlikte yaşatıyoruz.",
    subtitle: "Yeni görseller ve duyurular çok yakında burada yer alacak.",
    image: ""
  }];
  const slide = safeSlides[active] || safeSlides[0];

  React.useEffect(() => {
    if (safeSlides.length < 2) {
      return undefined;
    }
    const id = window.setInterval(() => setActive((value) => (value + 1) % safeSlides.length), 5200);
    return () => window.clearInterval(id);
  }, [safeSlides.length]);

  return html`
    <section className="hero">
      ${slide.image ? html`<img className="hero-media" src=${slide.image} alt="" />` : null}
      <div className="hero-pattern"></div>
      <div className="hero-content">
        <p className="eyebrow">aile, kökler ve gelecek</p>
        <h1>${slide.title}</h1>
        <p>${slide.subtitle}</p>
      </div>
      <div className="slider-dots">
        ${safeSlides.map((_, index) => html`
          <button
            key=${index}
            className=${index === active ? "dot active" : "dot"}
            onClick=${() => setActive(index)}
            aria-label=${`${index + 1}. slayt`}
          ></button>
        `)}
      </div>
    </section>
  `;
}

function SectionTitle({ eyebrow, title, copy }) {
  return html`
    <div className="section-title">
      <p className="eyebrow">${eyebrow}</p>
      <h2>${title}</h2>
      ${copy ? html`<p>${copy}</p>` : null}
    </div>
  `;
}

function HomePage({ state, setPage }) {
  const latestNews = [...state.news].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  return html`
    <${Hero} slides=${state.slider} />

    <section className="split-section">
      <div>
        <${SectionTitle}
          eyebrow="hakkımızda"
          title="Aynı kökten gelenleri güvenilir bir dijital çatı altında buluşturuyoruz."
          copy=${state.about.intro}
        />
        <div className="value-grid">
          ${state.about.values.slice(0, 4).map((value) => html`<span key=${value}>${value}</span>`)}
        </div>
      </div>
      <aside className="heritage-panel">
        <span>1932</span>
        <strong>Hafızadan arşive, arşivden geleceğe.</strong>
        <p>Dernek faaliyetleri, aile büyüklerinin kayıtları, haberler ve bağış bilgileri tek yerde.</p>
      </aside>
    </section>

    <section className="content-band">
      <${SectionTitle} eyebrow="son haberler" title="Dernekten güncel duyurular" />
      <div className="card-grid">
        ${latestNews.map((item) => html`<${NewsCard} key=${item.id} item=${item} onOpen=${() => setPage(`news:${item.id}`)} />`)}
      </div>
    </section>

    <section className="donation-strip">
      <div>
        <p className="eyebrow">bağış çağrısı</p>
        <h2>Dayanışmayı büyütmek için katkınız kıymetli.</h2>
        <p>Eğitim, sosyal destek ve aile arşivi çalışmalarına güvenli bağış bilgileriyle destek olun.</p>
      </div>
      <button className="primary-button light" onClick=${() => setPage("donation")}>Bağış Bilgilerini Gör</button>
    </section>

    <section className="quick-contact">
      <div><strong>Adres</strong><span>${state.contact.address}</span></div>
      <div><strong>Telefon</strong><span>${state.contact.phone}</span></div>
      <div><strong>E-posta</strong><span>${state.contact.email}</span></div>
    </section>
  `;
}

function AboutPage({ about }) {
  return html`
    <main className="page">
      <${SectionTitle} eyebrow="hakkımızda" title="Misyonu net, kökleri güçlü bir aile derneği" copy=${about.intro} />
      <div className="info-grid two">
        <article>
          <h3>Misyonumuz</h3>
          <p>${about.mission}</p>
        </article>
        <article>
          <h3>Vizyonumuz</h3>
          <p>${about.vision}</p>
        </article>
      </div>
      <div className="values-cloud">
        ${about.values.map((value) => html`<span key=${value}>${value}</span>`)}
      </div>
    </main>
  `;
}

function HistoryPage({ history }) {
  return html`
    <main className="page history-page">
      <${SectionTitle} eyebrow="tarihçe" title="Köklerden bugüne uzanan ortak hikâyemiz" copy="MURATOĞULLARI Aile Derneği, geçmişin birikimini canlı tutarak dayanışmayı gelecek kuşaklara taşımayı hedefler." />
      <div className="history-intro">
        <span>Birlikte hatırlıyor, birlikte geleceği kuruyoruz.</span>
        <p>Aile hafızamız yalnızca tarihlerden ibaret değildir; paylaşılan emek, yol arkadaşlığı ve birbirimize duyduğumuz güvendir.</p>
      </div>
      <ol className="timeline">
        ${history.map((item) => html`
          <li key=${item.year}>
            <span className="timeline-year">${item.year}</span>
            <article><h3>${item.title}</h3><p>${item.text}</p></article>
          </li>
        `)}
      </ol>
    </main>
  `;
}

function CharterPage({ charter }) {
  return html`
    <main className="page charter-page">
      <${SectionTitle} eyebrow="tüzük" title="Ortak değerlerimiz ve çalışma ilkelerimiz" copy="Bu sayfa, derneğin temel ilkelerine kolay erişim için hazırlanmış özet bir metindir. Resmî ve imzalı nüsha için dernek yönetimiyle iletişime geçiniz." />
      <div className="charter-meta"><span>Son güncelleme</span><strong>${charter.updatedAt}</strong></div>
      <div className="charter-list">
        ${charter.sections.map((section) => html`<article key=${section.title}><h3>${section.title}</h3><p>${section.text}</p></article>`)}
      </div>
    </main>
  `;
}

function IdentityPage({ leaders }) {
  return html`
    <main className="page">
      <${SectionTitle} eyebrow="biz kimiz" title="Dernek yönetimi ve aile büyükleri" copy="Yönetim kadrosu, aile belleğini ve kurumsal çalışmaları birlikte taşıyan gönüllülerden oluşur." />
      <div className="people-grid">
        ${leaders.map((person) => html`
          <article className="person-card" key=${person.id}>
            <img src=${person.photo} alt=${person.name} />
            <div>
              <h3>${person.name}</h3>
              <strong>${person.role}</strong>
              <p>${person.bio}</p>
            </div>
          </article>
        `)}
      </div>
    </main>
  `;
}

function TreePage({ members }) {
  const [query, setQuery] = React.useState("");
  const [layout, setLayout] = React.useState("vertical");
  const [selected, setSelected] = React.useState(null);
  const tree = buildFamilyTree(members);
  const filteredTree = filterTree(tree, query);

  return html`
    <main className="page">
      <${SectionTitle} eyebrow="soy ağacı" title="Aile bağlarını görünür kılan dijital arşiv" copy="Kişi kartlarına tıklayarak detayları, ebeveyn ve çocuk ilişkilerini inceleyebilirsiniz." />
      <div className="toolbar">
        <input value=${query} onInput=${(event) => setQuery(event.target.value)} placeholder="Kişi ara..." />
        <div className="segmented">
          <button className=${layout === "vertical" ? "active" : ""} onClick=${() => setLayout("vertical")}>Dikey</button>
          <button className=${layout === "horizontal" ? "active" : ""} onClick=${() => setLayout("horizontal")}>Yatay</button>
        </div>
      </div>
      <div className=${layout === "horizontal" ? "family-tree horizontal" : "family-tree"}>
        ${filteredTree.length
          ? filteredTree.map((node) => html`<${TreeNode} key=${node.id} node=${node} onSelect=${setSelected} />`)
          : html`<p className="empty-tree">Aramanızla eşleşen kişi bulunamadı.</p>`}
      </div>
      ${selected ? html`<${PersonModal} member=${selected} members=${members} onClose=${() => setSelected(null)} />` : null}
    </main>
  `;
}

function TreeNode({ node, onSelect }) {
  return html`
    <div className="tree-node">
      <button className="tree-card" onClick=${() => onSelect(node)}>
        <img src=${node.photo} alt=${node.name} />
        <strong>${node.name}</strong>
        <span>${node.birth}${node.death ? ` - ${node.death}` : ""}</span>
        <small>${node.parents || (node.parentId ? "Aile ferdi" : "Kök kişi")}</small>
      </button>
      ${node.childrenNodes.length ? html`
        <div className="tree-children">
          ${node.childrenNodes.map((child) => html`<${TreeNode} key=${child.id} node=${child} onSelect=${onSelect} />`)}
        </div>
      ` : null}
    </div>
  `;
}

function PersonModal({ member, members, onClose }) {
  const childNames = member.children.map((id) => members.find((person) => person.id === id)?.name).filter(Boolean);

  return html`
    <div className="modal-backdrop" onClick=${onClose}>
      <article className="modal" onClick=${(event) => event.stopPropagation()}>
        <button className="close-button" onClick=${onClose} aria-label="Kapat">×</button>
        <img src=${member.photo} alt=${member.name} />
        <div>
          <p className="eyebrow">kişi detayı</p>
          <h2>${member.name}</h2>
          <dl>
            <dt>Doğum</dt><dd>${member.birth || "-"}</dd>
            <dt>Vefat</dt><dd>${member.death || "-"}</dd>
            <dt>Eş</dt><dd>${member.spouse || "-"}</dd>
            <dt>Ebeveynler</dt><dd>${member.parents || "-"}</dd>
            <dt>Çocuklar</dt><dd>${childNames.join(", ") || "-"}</dd>
          </dl>
          <p>${member.note}</p>
        </div>
      </article>
    </div>
  `;
}

function NewsCard({ item, onOpen }) {
  return html`
    <article className="news-card">
      <img src=${item.cover} alt=${item.title} />
      <div>
        <time>${formatDate(item.date)}</time>
        <h3>${item.title}</h3>
        <p>${item.excerpt}</p>
        <button className="text-button" onClick=${onOpen}>Devamını oku</button>
      </div>
    </article>
  `;
}

function NewsPage({ news, setPage }) {
  return html`
    <main className="page">
      <${SectionTitle} eyebrow="haberler" title="Duyurular, etkinlikler ve dernek haberleri" />
      <div className="card-grid">
        ${news.map((item) => html`<${NewsCard} key=${item.id} item=${item} onOpen=${() => setPage(`news:${item.id}`)} />`)}
      </div>
    </main>
  `;
}

function NewsDetailPage({ item, setPage }) {
  if (!item) {
    return html`<main className="page"><p>Haber bulunamadı.</p></main>`;
  }

  return html`
    <main className="page article-page">
      <button className="text-button" onClick=${() => setPage("news")}>← Haberler</button>
      <img src=${item.cover} alt=${item.title} />
      <time>${formatDate(item.date)}</time>
      <h1>${item.title}</h1>
      <p className="lead">${item.excerpt}</p>
      <p>${item.body}</p>
    </main>
  `;
}

function DonationPage({ donation }) {
  const [copied, setCopied] = React.useState(false);

  async function copyIban() {
    try {
      await navigator.clipboard.writeText(donation.iban.replace(/\s/g, ""));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return html`
    <main className="page donation-page">
      <${SectionTitle} eyebrow="bağış yap" title="Derneğin çalışmalarına güvenle destek olun" copy="Bağışlar aile içi dayanışma, eğitim desteği, kültürel arşiv ve dernek faaliyetlerinde kullanılır." />
      <div className="donation-card">
        <div><span>Banka</span><strong>${donation.bank}</strong></div>
        <div><span>Alıcı</span><strong>${donation.receiver}</strong></div>
        <div className="iban"><span>IBAN</span><strong>${donation.iban}</strong></div>
        <div><span>Açıklama</span><strong>${donation.description}</strong></div>
      </div>
      <button className="primary-button" onClick=${copyIban}>${copied ? "IBAN kopyalandı" : "IBAN'ı Kopyala"}</button>
    </main>
  `;
}

function ContactPage({ contact }) {
  const [sent, setSent] = React.useState(false);

  function sendMessage(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = form.get("name")?.trim() || "";
    const email = form.get("email")?.trim() || "";
    const message = form.get("message")?.trim() || "";
    const subject = encodeURIComponent(`Web sitesi iletişim formu${name ? ` — ${name}` : ""}`);
    const body = encodeURIComponent(`${message}\n\nGönderen: ${name}\nE-posta: ${email}`);
    window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
    setSent(true);
  }

  return html`
    <main className="page contact-page">
      <${SectionTitle} eyebrow="iletişim" title="Dernekle iletişime geçin" />
      <div className="contact-grid">
        <section className="contact-panel">
          <div><strong>Adres</strong><span>${contact.address}</span></div>
          <div><strong>Telefon</strong><span>${contact.phone}</span></div>
          <div><strong>E-posta</strong><span>${contact.email}</span></div>
          <div className="socials">
            <a href=${contact.instagram} target="_blank" rel="noreferrer">Instagram</a>
            <a href=${contact.facebook} target="_blank" rel="noreferrer">Facebook</a>
          </div>
        </section>
        <form className="contact-form" onSubmit=${sendMessage}>
          <input name="name" placeholder="Ad soyad" required />
          <input name="email" placeholder="E-posta" type="email" required />
          <textarea name="message" rows="5" placeholder="Mesajınız" required></textarea>
          <button className="primary-button" type="submit">Mesaj Gönder</button>
          ${sent ? html`<p className="form-success">E-posta uygulamanız açılıyor.</p>` : null}
        </form>
      </div>
      <iframe
        className="map"
        title="Dernek konumu"
        loading="lazy"
        src=${`https://www.google.com/maps?q=${encodeURIComponent(contact.mapQuery)}&output=embed`}
      ></iframe>
    </main>
  `;
}

function AdminPage({ state, setState, admin, setAdmin }) {
  const [login, setLogin] = React.useState({ email: "", password: "" });
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [saveMessage, setSaveMessage] = React.useState("");

  async function signIn(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      await signInAdmin(login.email.trim(), login.password);
      setAdmin(true);
    } catch (error) {
      setMessage(firebaseErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    try {
      await signOutAdmin();
    } finally {
      setAdmin(false);
      setBusy(false);
    }
  }

  async function updateState(nextState) {
    setState(nextState);
    setSaveMessage("Kaydediliyor...");
    try {
      await saveRemoteSiteState(nextState);
      setSaveMessage("Değişiklikler güvenle kaydedildi.");
    } catch (error) {
      setSaveMessage("Bulut kaydı yapılamadı. Firestore etkinliğini ve güvenlik kurallarını kontrol edin.");
    }
  }

  if (!admin) {
    return html`
      <main className="page admin-login">
        <${Logo} />
        <form onSubmit=${signIn}>
          <h2>Admin Girişi</h2>
          <input value=${login.email} onInput=${(event) => setLogin({ ...login, email: event.target.value })} placeholder="E-posta" />
          <input value=${login.password} onInput=${(event) => setLogin({ ...login, password: event.target.value })} placeholder="Şifre" type="password" />
          ${message ? html`<p className="form-note">${message}</p>` : null}
          <button className="primary-button" type="submit" disabled=${busy}>${busy ? "Giriş yapılıyor..." : "Giriş Yap"}</button>
        </form>
      </main>
    `;
  }

  return html`
    <main className="page admin-page">
      <div className="admin-head">
        <${Logo} compact=${true} />
        <button className="secondary-button" onClick=${signOut} disabled=${busy}>${busy ? "Çıkılıyor..." : "Çıkış"}</button>
      </div>
      ${saveMessage ? html`<p className="form-note">${saveMessage}</p>` : null}
      <${AdminTextArea} title="Hakkımızda" value=${state.about.intro} onSave=${(value) => updateState({ ...state, about: { ...state.about, intro: value } })} />
      <${AdminList} title="Slider" items=${state.slider} fields=${["title", "subtitle", "image"]} prefix="slide" onChange=${(items) => updateState({ ...state, slider: items })} />
      <${AdminList} title="Yönetim Kişileri" items=${state.leaders} fields=${["name", "role", "bio", "photo"]} prefix="leader" onChange=${(items) => updateState({ ...state, leaders: items })} />
      <${AdminList} title="Soy Ağacı Kişileri" items=${state.familyMembers} fields=${["name", "birth", "death", "spouse", "parentId", "parents", "note", "photo"]} prefix="person" onChange=${(items) => updateState({ ...state, familyMembers: items })} />
      <${AdminList} title="Haberler" items=${state.news} fields=${["title", "date", "excerpt", "body", "cover"]} prefix="news" onChange=${(items) => updateState({ ...state, news: items })} />
      <${DonationAdmin} donation=${state.donation} onChange=${(donation) => updateState({ ...state, donation })} />
      <${ContactAdmin} contact=${state.contact} onChange=${(contact) => updateState({ ...state, contact })} />
    </main>
  `;
}

function AdminTextArea({ title, value, onSave }) {
  const [draft, setDraft] = React.useState(value);
  React.useEffect(() => setDraft(value), [value]);

  return html`
    <section className="admin-section">
      <h3>${title}</h3>
      <textarea rows="4" value=${draft} onInput=${(event) => setDraft(event.target.value)}></textarea>
      <button className="primary-button" onClick=${() => onSave(draft)}>Kaydet</button>
    </section>
  `;
}

function AdminList({ title, items, fields, prefix, onChange }) {
  const [uploading, setUploading] = React.useState("");
  const [uploadError, setUploadError] = React.useState("");

  function updateItem(index, field, value) {
    const next = items.map((item, itemIndex) => (itemIndex === index ? { ...item, [field]: value } : item));
    onChange(next);
  }

  async function handleFile(index, field, file) {
    if (!file) {
      return;
    }

    const key = `${items[index].id}-${field}`;
    setUploading(key);
    setUploadError("");
    try {
      const url = await uploadImage(file, `${prefix}/${field}`);
      updateItem(index, field, url);
    } catch {
      setUploadError("Görsel yüklenemedi. Oturumunuzu ve Firebase Storage kurallarını kontrol edin.");
    } finally {
      setUploading("");
    }
  }

  function addItem() {
    const blank = fields.reduce((acc, field) => ({ ...acc, [field]: "" }), { id: createId(prefix), children: [] });
    onChange([...items, blank]);
  }

  function removeItem(id) {
    onChange(items.filter((item) => item.id !== id));
  }

  return html`
    <section className="admin-section">
      <div className="admin-section-head">
        <h3>${title}</h3>
        <button className="secondary-button" onClick=${addItem}>Yeni Ekle</button>
      </div>
      <div className="admin-list">
        ${uploadError ? html`<p className="form-note">${uploadError}</p>` : null}
        ${items.map((item, index) => html`
          <article key=${item.id} className="admin-item">
            ${fields.map((field) => html`
              <label key=${field}>
                ${fieldLabel(field)}
                ${field === "body" || field === "note" || field === "bio" || field === "subtitle"
                  ? html`<textarea rows="3" value=${item[field] || ""} onInput=${(event) => updateItem(index, field, event.target.value)}></textarea>`
                  : html`<input value=${item[field] || ""} onInput=${(event) => updateItem(index, field, event.target.value)} />`}
                ${isImageField(field) ? html`
                  <span className="upload-row">
                    <input type="file" accept="image/*" onChange=${(event) => handleFile(index, field, event.target.files?.[0])} />
                    ${uploading === `${item.id}-${field}` ? html`<small>Yükleniyor...</small>` : html`<small>Bilgisayardan görsel seç</small>`}
                  </span>
                  ${item[field] ? html`<img className="admin-preview" src=${item[field]} alt="" />` : null}
                ` : null}
              </label>
            `)}
            <button className="danger-button" onClick=${() => removeItem(item.id)}>Sil</button>
          </article>
        `)}
      </div>
    </section>
  `;
}

function DonationAdmin({ donation, onChange }) {
  return html`
    <section className="admin-section">
      <h3>Bağış Bilgileri</h3>
      <div className="admin-item">
        ${["bank", "receiver", "iban", "description"].map((field) => html`
          <label key=${field}>${fieldLabel(field)}<input value=${donation[field]} onInput=${(event) => onChange({ ...donation, [field]: event.target.value })} /></label>
        `)}
      </div>
    </section>
  `;
}

function ContactAdmin({ contact, onChange }) {
  return html`
    <section className="admin-section">
      <h3>İletişim Bilgileri</h3>
      <div className="admin-item">
        ${["address", "phone", "email", "instagram", "facebook", "mapQuery"].map((field) => html`
          <label key=${field}>${fieldLabel(field)}<input value=${contact[field]} onInput=${(event) => onChange({ ...contact, [field]: event.target.value })} /></label>
        `)}
      </div>
    </section>
  `;
}

function buildFamilyTree(members) {
  const nodeMap = new Map(members.map((member) => [member.id, { ...member, childrenNodes: [] }]));
  const parentMap = new Map();

  members.forEach((member) => {
    if (member.parentId) {
      parentMap.set(member.id, member.parentId);
    }

    (member.children || []).forEach((childId) => {
      if (!parentMap.has(childId)) {
        parentMap.set(childId, member.id);
      }
    });
  });

  const createsCycle = (nodeId, parentId) => {
    const visited = new Set([nodeId]);
    let current = parentId;
    while (current) {
      if (visited.has(current)) return true;
      visited.add(current);
      current = parentMap.get(current);
    }
    return false;
  };

  nodeMap.forEach((node) => {
    const parentId = parentMap.get(node.id);
    const parent = parentId ? nodeMap.get(parentId) : null;

    if (parent && parent.id !== node.id && !createsCycle(node.id, parent.id)) {
      node.parentId = parent.id;
      parent.childrenNodes.push(node);
    }
  });

  return [...nodeMap.values()].filter((node) => !parentMap.get(node.id) || !nodeMap.has(parentMap.get(node.id)));
}

function filterTree(nodes, query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return nodes;
  }

  return nodes
    .map((node) => {
      const childrenNodes = filterTree(node.childrenNodes, normalized);
      const selfMatches = node.name.toLowerCase().includes(normalized);
      return selfMatches || childrenNodes.length ? { ...node, childrenNodes } : null;
    })
    .filter(Boolean);
}

function Footer({ state, setPage }) {
  return html`
    <footer className="footer">
      <${Logo} />
      <p>${state.about.intro}</p>
      <div className="footer-links">
        ${navItems.slice(0, 7).map(([key, label]) => html`<button key=${key} onClick=${() => setPage(key)}>${label}</button>`)}
      </div>
      <address>
        ${state.contact.address}<br />
        ${state.contact.phone} · ${state.contact.email}
      </address>
    </footer>
  `;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("tr-TR", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(value));
}

function fieldLabel(field) {
  const labels = {
    title: "Başlık",
    subtitle: "Açıklama",
    image: "Görsel URL",
    name: "Ad soyad",
    role: "Görev",
    bio: "Kısa açıklama",
    photo: "Fotoğraf URL",
    birth: "Doğum tarihi",
    death: "Vefat tarihi",
    spouse: "Eş",
    parentId: "Üst kişi ID",
    parents: "Ebeveynler",
    note: "Not",
    date: "Tarih",
    excerpt: "Kısa açıklama",
    body: "Detay metni",
    cover: "Kapak görseli",
    bank: "Banka",
    receiver: "Alıcı",
    iban: "IBAN",
    description: "Açıklama",
    address: "Adres",
    phone: "Telefon",
    email: "E-posta",
    instagram: "Instagram",
    facebook: "Facebook",
    mapQuery: "Harita sorgusu"
  };
  return labels[field] || field;
}

function isImageField(field) {
  return ["image", "photo", "cover"].includes(field);
}

function firebaseErrorMessage(error) {
  const code = error?.code || "";
  if (code.includes("auth/invalid-credential") || code.includes("auth/wrong-password")) {
    return "E-posta veya şifre hatalı.";
  }
  if (code.includes("auth/user-not-found")) {
    return "Bu e-posta ile kayıtlı admin hesabı bulunamadı.";
  }
  if (code.includes("auth/too-many-requests")) {
    return "Çok fazla deneme yapıldı. Bir süre sonra tekrar deneyin.";
  }
  if (code.includes("auth/network-request-failed")) {
    return "Firebase'e bağlanılamadı. İnternet bağlantısını kontrol edin.";
  }
  return "Giriş yapılamadı. Firebase Authentication ayarlarını kontrol edin.";
}

export function App() {
  const [state, setState] = React.useState(loadSiteState);
  const [page, setPage] = React.useState(() => window.location.hash.slice(1) || "home");
  const [admin, setAdmin] = React.useState(false);
  const [syncMessage, setSyncMessage] = React.useState("");

  React.useEffect(() => {
    saveSiteState(state);
  }, [state]);

  React.useEffect(() => {
    let active = true;
    loadRemoteSiteState()
      .then((remoteState) => {
        if (active && remoteState) setState((current) => ({ ...current, ...remoteState }));
      })
      .catch(() => {
        if (active) setSyncMessage("Güncel içerik yüklenemedi; yerel kopya gösteriliyor.");
      });
    return () => { active = false; };
  }, []);

  React.useEffect(() => {
    let unsubscribe = null;
    let active = true;

    listenAdminAuth((user) => {
      if (!active) {
        return;
      }

      setAdmin(Boolean(user));
    }).then((value) => {
      unsubscribe = value;
    }).catch(() => {
      if (active) setSyncMessage("Oturum servisine şu anda erişilemiyor.");
    });

    return () => {
      active = false;
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  React.useEffect(() => {
    const onHashChange = () => setPage(window.location.hash.slice(1) || "home");
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function navigate(nextPage) {
    window.location.hash = nextPage;
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  React.useEffect(() => {
    const title = page.startsWith("news:") ? "Haber Detayı" : navItems.find(([key]) => key === page)?.[1] || "Ana Sayfa";
    document.title = `${title} | MURATOĞULLARI Aile Derneği`;
    document.querySelector('meta[name="description"]')?.setAttribute(
      "content",
      "MURATOĞULLARI Aile Derneği resmi web sitesi: soy ağacı, haberler, bağış bilgileri ve iletişim."
    );
  }, [page]);

  const newsId = page.startsWith("news:") ? page.split(":")[1] : null;

  return html`
    <div className="app-shell">
      <${Header} page=${page} setPage=${navigate} admin=${admin} />
      ${page === "home" ? html`<${HomePage} state=${state} setPage=${navigate} />` : null}
      ${page === "about" ? html`<${AboutPage} about=${state.about} />` : null}
      ${page === "identity" ? html`<${IdentityPage} leaders=${state.leaders} />` : null}
      ${page === "history" ? html`<${HistoryPage} history=${state.history || []} />` : null}
      ${page === "charter" ? html`<${CharterPage} charter=${state.charter} />` : null}
      ${page === "tree" ? html`<${TreePage} members=${state.familyMembers} />` : null}
      ${page === "news" ? html`<${NewsPage} news=${state.news} setPage=${navigate} />` : null}
      ${newsId ? html`<${NewsDetailPage} item=${state.news.find((item) => item.id === newsId)} setPage=${navigate} />` : null}
      ${page === "donation" ? html`<${DonationPage} donation=${state.donation} />` : null}
      ${page === "contact" ? html`<${ContactPage} contact=${state.contact} />` : null}
      ${page === "admin" ? html`<${AdminPage} state=${state} setState=${setState} admin=${admin} setAdmin=${setAdmin} />` : null}
      ${syncMessage ? html`<p className="sync-message">${syncMessage}</p>` : null}
      <${Footer} state=${state} setPage=${navigate} />
    </div>
  `;
}
