# Efha - Okey Puan Takip

Okey oyununda puanları kolayca takip etmek için mobil uyumlu web uygulaması.

## Ozellikler

- **Tek / Esli mod:** 4 kisilik bireysel veya 2 takimli oyun
- **17 el sistemi:** Sabit 17 el uzerinden oyun
- **Oyun + Ceza puani:** Her elde ayri ayri oyun puani ve ceza puani girisi
- **Canli skor tablosu:** Anlik toplam, lider gostergesi
- **Gecmis oyunlar:** Oyunlari kaydetme ve tekrar inceleme
- **El detaylari ve genel tablo:** Iki farkli gorunum modu

## Kurulum

```bash
npm install
npm run dev
```

## GitHub Pages Yayinlama

Repo GitHub'a push edildiginde `.github/workflows/deploy.yml` otomatik olarak GitHub Pages'e deploy eder.

### Manuel kurulum:
1. GitHub'da repo ayarlarindan **Settings > Pages** bolumune git
2. Source olarak **GitHub Actions** sec
3. `main` branch'e push et - otomatik deploy olacak

Canli adres: `https://<kullanici-adin>.github.io/efha/`
