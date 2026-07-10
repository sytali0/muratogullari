# MURATOĞULLARI Aile Derneği

Modern, responsive aile derneği web sitesi.

## İçerik

- Ana sayfa ve otantik slider
- Hakkımızda, Biz Kimiz, Haberler, Bağış ve İletişim sayfaları
- Hiyerarşik soy ağacı
- Firebase Authentication ile admin girişi
- Firebase Storage destekli görsel yükleme

## Yerelde Çalıştırma

Klasörü basit bir statik sunucuyla açabilirsiniz:

```bash
python -m http.server 5173
```

Sonra tarayıcıdan `http://127.0.0.1:5173` adresine gidin.

## Firebase kurulumu

Yönetim panelindeki içerik değişiklikleri Firestore'da `content/current` belgesine kaydedilir; görseller Firebase Storage'a yüklenir. Firebase Console'da **Cloud Firestore** hizmetini etkinleştirin ve proje kökünde bulunan `firestore.rules` ile `storage.rules` dosyalarını yayınlayın:

```bash
firebase deploy --only firestore:rules,storage
```

Bu kurallar herkese okuma, yalnızca oturum açmış kullanıcılara yazma izni verir. Canlıya almadan önce erişimi yalnızca dernek yöneticilerinin hesaplarıyla sınırlandırmanız önerilir.
