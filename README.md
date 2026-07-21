# Smart Expense Planning & Budget Tracking App

**Akıllı Harcama Planlama ve Bütçe Takip Uygulaması**

Gelir, harcama, bütçe ve planlanmış ödeme bilgilerini tek yerden yönetmeyi sağlayan React Native tabanlı mobil uygulama.

## Ekran Görüntüsü / Screenshot

![Smart Expense Planning dashboard preview](docs/screenshots/dashboard-preview.png)

## Özellikler

- Gelir ve harcama kayıtlarını yönetme
- Kategori bazlı bütçe planlama ve harcama özeti
- Planlanmış ödemeler ve abonelik takibi
- Harcama dağılımı ve bütçe durum kartları
- Fotoğraf ve konum bilgisi ekleyerek harcama kaydı oluşturma
- Türkçe ve İngilizce dil desteği
- Firebase kimlik doğrulama ve Firestore ile veri senkronizasyonu
- SQLite ve yerel depolama desteği

## Teknolojiler

- React Native
- TypeScript
- Redux Toolkit
- Firebase Authentication & Firestore
- Expo
- SQLite

## Kurulum

```bash
npm install
npm run android
```

Geliştirme sunucusunu başlatmak için:

```bash
npm start
```

## Komutlar

| Komut | Açıklama |
| --- | --- |
| `npm start` | Metro geliştirme sunucusunu başlatır. |
| `npm run android` | Uygulamayı Android cihazda veya emülatörde çalıştırır. |
| `npm test` | Testleri çalıştırır. |
| `npm run lint` | Kod kalitesi kontrollerini çalıştırır. |
| `npm run typecheck` | TypeScript tip kontrollerini çalıştırır. |
