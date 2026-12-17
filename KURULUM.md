# Süzgeç – Laboratuvar Kurulumu (Pardus)

## 1. Bir kez: eklentiyi Mozilla'ya imzalatın

Firefox yalnızca Mozilla'nın imzaladığı eklentileri kurar.

1. Bu bilgisayarda `python build.py` çalıştırın. `dist/suzgec.xpi` oluşur.
2. https://addons.mozilla.org/developers/ adresinde Mozilla hesabınızla giriş yapın.
3. **Submit a New Add-on** → dağıtım türü olarak **Enterprise** seçin → `dist/suzgec.xpi` dosyasını yükleyin.
4. İmza e-postası gelince **My Submissions** sayfasından imzalı `.xpi` dosyasını indirin ve adını `suzgec.xpi` yapın.

## 2. Bu bilgisayarda: politika dosyasını hazırlayın

Okulunuzun adını yazarak çalıştırın:

```
node make-policy.js filtre-listesi.csv "Okulunuzun Adı"
```

`deploy/policies.json` oluşur. Filtre listesi ve okul adı bu dosyanın içindedir.

## 3. Ortak klasöre üç dosyayı koyun

- imzalı `suzgec.xpi`
- `deploy/policies.json`
- `deploy/install.sh`

Öğrencilerin ortak klasörde bu dosyaları **değiştirememesi** gerekir (yalnızca okuma izni).

## 4. Her bilgisayarda: tek satır (root terminali)

Ortak klasörün o bilgisayardaki yolunu yazın. Yolu bilmiyorsanız dosya yöneticisinde klasörü açıp adres çubuğundan kopyalayın:

```
sh "/ortak/klasörün/yolu/install.sh"
```

Ekranda `Süzgeç kuruldu.` yazmalı. Firefox'u kapatıp açın.

## 5. Kontrol

Bir bilgisayarda Firefox'ta:

- `about:policies` → **ExtensionSettings** ve **3rdparty** görünmeli.
- `about:addons` → Süzgeç listede olmalı, kaldır/devre dışı bırak düğmesi olmamalı.
- "kangal" diye arayın → **Engellendi** sayfası açılmalı.
- Gizli pencerede de aynısını deneyin.

## Listeyi değiştirmek

1. `filtre-listesi.csv` dosyasını düzenleyin (Excel veya Not Defteri).
2. Adım 2'deki komutu tekrar çalıştırın.
3. Yeni `policies.json` dosyasını ortak klasöre koyun.
4. Her bilgisayarda adım 4'teki tek satırı tekrar çalıştırın.

## Eklentiyi güncellemek

`manifest.json` içindeki `version` değerini artırın, adım 1'i tekrarlayın, yeni imzalı `suzgec.xpi` dosyasını ortak klasöre koyun ve her bilgisayarda adım 4'ü tekrar çalıştırın.

## Bilinmesi gerekenler

- Yalnızca Firefox filtrelenir. Bilgisayarlarda başka tarayıcı (Chromium vb.) varsa kaldırın.
- Eklenti, filtre listesini bilgisayarın kendi diskine kopyalar. Ortak klasör bağlı olmasa da filtre çalışır.
