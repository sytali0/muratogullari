export const defaultState = {
  slider: [
    {
      title: "Köklerimizden Geleceğe Uzanan Bir Aile Mirası",
      subtitle: "Bitlis Tatvan'a uzanan aile hafızasını, dayanışmayı ve kültürel birikimi gelecek nesillere taşıyoruz.",
      image:
        "https://commons.wikimedia.org/wiki/Special:FilePath/Tatvan%20(view%20from%20Nemrut).jpg?width=1800"
    },
    {
      title: "Nemrut'un Gölgesinde Bir Aidiyet",
      subtitle: "Tatvan, Van Gölü ve Nemrut çevresinin sakin gücü aile mirasımızın görsel diline eşlik ediyor.",
      image:
        "https://commons.wikimedia.org/wiki/Special:FilePath/Panoramic%20of%20the%20Cold%20Lake,%20Nemrut.jpg?width=1800"
    },
    {
      title: "Van Gölü'nden Aile Arşivine",
      subtitle: "Köklerimizi kayıt altına alıyor, her kuşağın hikayesini yaşayan bir soy ağacında buluşturuyoruz.",
      image:
        "https://commons.wikimedia.org/wiki/Special:FilePath/Tatvan%20Panorama.jpg?width=1800"
    }
  ],
  about: {
    intro:
      "MURATOĞULLARI Aile Derneği; aile fertleri arasında dayanışmayı artırmak, kültürel mirası korumak ve gelecek nesillere güçlü bir aidiyet duygusu bırakmak için kurulmuş sivil bir aile platformudur.",
    mission:
      "Aile bireylerini bir araya getirmek, yardımlaşmayı kurumsal zeminde büyütmek ve soy geçmişimizi güvenilir kayıtlarla yaşatmak.",
    vision:
      "Köklerine bağlı, birbirinden haberdar, sosyal sorumluluk bilinci yüksek ve dijital dünyada güçlü temsil edilen bir aile topluluğu olmak.",
    values: ["Vefa", "Dayanışma", "Güven", "Kültürel miras", "Şeffaflık", "Gelecek nesiller"]
  },
  leaders: [
    {
      id: "l1",
      name: "Mehmet Muratoğlu",
      role: "Dernek Başkanı",
      bio: "Aile içi dayanışma çalışmalarını ve kurumsal temsil süreçlerini koordine eder.",
      photo: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=700&q=80"
    },
    {
      id: "l2",
      name: "Ayşe Muratoğlu",
      role: "Kültürel Miras Sorumlusu",
      bio: "Aile arşivi, anılar ve sözlü tarih çalışmalarının dijitalleşmesine liderlik eder.",
      photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=700&q=80"
    },
    {
      id: "l3",
      name: "Hasan Muratoğlu",
      role: "Gençlik Komisyonu",
      bio: "Genç kuşakların dernek faaliyetlerine katılımını artıran projeler geliştirir.",
      photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=700&q=80"
    }
  ],
  familyMembers: [
    {
      id: "p1",
      name: "Ali Muratoğlu",
      birth: "1932",
      death: "2004",
      spouse: "Fatma Muratoğlu",
      parentId: "",
      parents: "",
      children: ["p2", "p3"],
      note: "Ailenin hafızasında çalışkanlığı, sözüne sadakati ve birleştirici tavrıyla yer alır.",
      photo: "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=700&q=80"
    },
    {
      id: "p2",
      name: "Mustafa Muratoğlu",
      birth: "1961",
      death: "",
      spouse: "Emine Muratoğlu",
      parentId: "p1",
      parents: "Ali Muratoğlu, Fatma Muratoğlu",
      children: ["p4"],
      note: "Dernekleşme fikrinin olgunlaşmasında aktif rol almıştır.",
      photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&q=80"
    },
    {
      id: "p3",
      name: "Zehra Muratoğlu",
      birth: "1965",
      death: "",
      spouse: "",
      parentId: "p1",
      parents: "Ali Muratoğlu, Fatma Muratoğlu",
      children: [],
      note: "Aile buluşmaları ve sosyal destek çalışmalarında gönüllüdür.",
      photo: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=700&q=80"
    },
    {
      id: "p4",
      name: "Kerem Muratoğlu",
      birth: "1994",
      death: "",
      spouse: "",
      parentId: "p2",
      parents: "Mustafa Muratoğlu, Emine Muratoğlu",
      children: [],
      note: "Dijital soy ağacı ve arşiv çalışmalarına teknik destek verir.",
      photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=700&q=80"
    }
  ],
  news: [
    {
      id: "n1",
      title: "Aile Buluşması Hazırlıkları Başladı",
      date: "2026-05-18",
      excerpt: "Bu yılki büyük aile buluşması için komisyon çalışmaları ve davet planlaması başladı.",
      body:
        "MURATOĞULLARI Aile Derneği olarak bu yıl daha kapsamlı bir aile buluşması organize ediyoruz. Programda tanışma oturumları, aile arşivi sunumu ve çocuklar için kültürel atölyeler yer alacak.",
      cover: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1000&q=80"
    },
    {
      id: "n2",
      title: "Soy Ağacı Dijital Arşivi Yayında",
      date: "2026-04-25",
      excerpt: "Aile büyüklerinin bilgileri ve kuşak ilişkileri dijital ortamda düzenlenmeye başladı.",
      body:
        "Soy ağacı modülü ile aile fertleri arasındaki bağlar daha görünür hale geliyor. Eksik bilgileri tamamlamak isteyen üyeler dernek yönetimiyle iletişime geçebilir.",
      cover: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=80"
    },
    {
      id: "n3",
      title: "Eğitim Destek Fonu Duyurusu",
      date: "2026-03-12",
      excerpt: "Gençlerin eğitim yolculuğuna katkı sağlayacak destek fonu için bağış çağrısı açıldı.",
      body:
        "Derneğimiz, aile içindeki öğrencilerin eğitim ihtiyaçlarına katkı sunmak için şeffaf bir destek fonu oluşturuyor. Bağış açıklamasına 'Eğitim Destek Fonu' yazılması rica olunur.",
      cover: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1000&q=80"
    }
  ],
  donation: {
    bank: "Türkiye Vakıflar Bankası",
    iban: "TR00 0000 0000 0000 0000 0000 00",
    receiver: "MURATOĞULLARI Aile Derneği",
    description: "Bağış açıklamasına ad soyad ve destek amacı yazılabilir."
  },
  contact: {
    address: "Dernek Mah. Birlik Sok. No: 12, İstanbul",
    phone: "+90 212 000 00 00",
    email: "iletisim@muratogullari.org",
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
    mapQuery: "Istanbul"
  }
};
