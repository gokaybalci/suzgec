#!/bin/sh
# Süzgeç'i bu bilgisayara kurar (Pardus / Debian, Firefox).
# Ortak klasördeki suzgec.xpi ve policies.json yerel diske kopyalanır, böylece
# ortak klasör bağlı olmasa da filtre çalışır. Liste değişince aynı komutu tekrar çalıştırın.
# Kullanım (root): sh /ortak/klasörün/yolu/install.sh
set -e

DIR=$(cd "$(dirname "$0")" && pwd)
# ROOT is only for testing into a fake folder; leave it empty for a real install.
ROOT="${ROOT:-}"
DEST="$ROOT/usr/local/share/suzgec"   # make-policy.js points install_url here

if [ -z "$ROOT" ] && [ "$(id -u)" -ne 0 ]; then echo "HATA: root olarak çalıştırın."; exit 1; fi
for f in suzgec.xpi policies.json; do
  [ -f "$DIR/$f" ] || { echo "HATA: $DIR/$f bulunamadı."; exit 1; }
done

mkdir -p "$DEST"
cp "$DIR/suzgec.xpi" "$DEST/suzgec.xpi"
chmod 644 "$DEST/suzgec.xpi"

# Firefox reads /etc/firefox/policies; Debian's firefox-esr also reads its distribution folder.
mkdir -p "$ROOT/etc/firefox/policies"
cp "$DIR/policies.json" "$ROOT/etc/firefox/policies/policies.json"
chmod 644 "$ROOT/etc/firefox/policies/policies.json"
for d in "$ROOT/usr/lib/firefox-esr" "$ROOT/usr/lib/firefox"; do
  if [ -d "$d" ]; then
    mkdir -p "$d/distribution"
    cp "$DIR/policies.json" "$d/distribution/policies.json"
    chmod 644 "$d/distribution/policies.json"
  fi
done

echo "Süzgeç kuruldu. Firefox'u kapatıp açın."
