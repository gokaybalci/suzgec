# Süzgeç – Laboratuvar Kurulumu (Pardus)

## 1. İmzalı eklentiyi indirin

Firefox yalnızca Mozilla'nın imzaladığı eklentileri kurar. Süzgeç Firefox Eklentileri sitesinde herkese açıktır:
eklenti sayfasında "Firefox'a ekle" düğmesine **sağ tıklayıp** "Bağlantıyı farklı kaydet" ile `.xpi` dosyasını indirin ve adını `suzgec.xpi` yapın.

## 2. Bu bilgisayarda: politika dosyasını hazırlayın

Okulunuzun adını yazarak çalıştırın:

```
node make-policy.js "Okulunuzun Adı"
```

`deploy/policies.json` oluşur. Temel liste (`temel-liste.csv`), okulunuza özel ek liste (`filtre-listesi.csv`) ve okul adı bu dosyanın içindedir.

## 3. Ortak klasöre üç dosyayı koyun

- imzalı `suzgec.xpi`
- `deploy/policies.json`
- `deploy/install.sh`
- `deploy/anasayfa.html`, `deploy/oneriler.js`, `deploy/duvar/` ve `deploy/font/` klasörleri (Firefox açılış sayfası: Bing araması, 194 makalelik listeden rastgele 10 Vikipedi önerisi, rastgele duvar kâğıdı ve köşede okul adı)

Öğrencilerin ortak klasörde bu dosyaları **değiştirememesi** gerekir (yalnızca okuma izni).

## 4. Her bilgisayarda: tek satır (root terminali)

Ortak klasörün o bilgisayardaki yolunu yazın. Yolu bilmiyorsanız dosya yöneticisinde klasörü açıp adres çubuğundan kopyalayın:

```
sh /home/*/Masaüstü/"Ortak Klasör"/Policy/install.sh
```

Ekranda `Süzgeç kuruldu.` yazmalı. Firefox'u kapatıp açın.

## 5. Kontrol

Bir bilgisayarda Firefox'ta:

- `about:policies` → **ExtensionSettings** ve **3rdparty** görünmeli.
- `about:addons` → Süzgeç listede olmalı, kaldır/devre dışı bırak düğmesi olmamalı.
- "kangal" diye arayın → **Engellendi** sayfası açılmalı.
- Gizli pencerede de aynısını deneyin.

## Listeyi değiştirmek

1. `filtre-listesi.csv` (okula özel) veya `temel-liste.csv` (genel) dosyasını düzenleyin (Excel veya Not Defteri).
2. Adım 2'deki komutu tekrar çalıştırın.
3. Yeni `policies.json` dosyasını ortak klasöre koyun.
4. Her bilgisayarda adım 4'teki tek satırı tekrar çalıştırın.

## Eklentiyi güncellemek

Yeni sürüm Firefox Eklentileri sitesine çıkınca Firefox internet varsa kendisi günceller. İnternet yoksa adım 1'i tekrarlayın, yeni `suzgec.xpi` dosyasını ortak klasöre koyun ve her bilgisayarda adım 4'ü tekrar çalıştırın.

## Bilinmesi gerekenler

- Yalnızca Firefox filtrelenir. Bilgisayarlarda başka tarayıcı (Chromium vb.) varsa kaldırın.
- Eklenti, filtre listesini bilgisayarın kendi diskine kopyalar. Ortak klasör bağlı olmasa da filtre çalışır.
