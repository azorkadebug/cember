cd "$(dirname "$0")"
firebase emulators:exec --project demo-oryantiring "node e2e.mjs" > son.log 2>&1; grep -v "^i \|^✔" son.log | tail -30
f="ffmpeg -y -loglevel error"
$f -i cikti/m1-katil.png -i cikti/m2-kosu.png -i cikti/m3-kamera.png -i cikti/m4-sonuc.png -filter_complex "[0]scale=-1:1000[a];[1]scale=-1:1000[b];[2]scale=-1:1000[c];[3]scale=-1:1000[d];[a][b][c][d]hstack=4" cikti/telefon.png
$f -i cikti/o6-sonuc-sirali.png -i cikti/o4-parkurlar.png -i cikti/o3-parkur.png -i cikti/t1-kosu.png -filter_complex "[0]scale=900:600[a];[1]scale=900:600[b];[2]scale=900:600[c];[3]scale=900:600:force_original_aspect_ratio=decrease,pad=900:600[d];[a][b]hstack[x];[c][d]hstack[y];[x][y]vstack" cikti/panel.png
sips -s format png cikti/baski.pdf --out cikti/baski.png >/dev/null
