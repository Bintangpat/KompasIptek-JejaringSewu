# Pemetaan Voice Over → Prompt Visual Realistis (Roleplay/Reenactment)

Gaya yang dipakai: **sinematik dokumenter, live-action dramatisasi**, aktor berperan sebagai warga, bukan infografis. Prompt ditulis dalam bahasa Inggris karena umumnya lebih akurat di generator video (Veo, Kling, Runway, Sora, dll.). Pemetaannya dalam bahasa Indonesia.

## A. Blok Konsistensi Global

Tempel blok ini di awal setiap prompt agar karakter dan tone tetap konsisten.

```
STYLE: Cinematic documentary realism, shot on 35mm lens look, natural light, warm golden-hour
grading with teal shadows, shallow depth of field, subtle handheld camera, 16:9, 24fps.
SETTING: Rural Pringsewu, Lampung, Indonesia: cassava and cocoa fields, banana trees, village
roads, wooden-and-brick village houses, pekon hall (balai pekon), posyandu room.
CAST (keep consistent):
- Pak Slamet, 55, cassava farmer, tanned, peci/farmer's hat, batik-patterned shirt.
- Mas Dimas, 24, motorcycle commuter, green jacket, helmet, delivery box on the back.
- Mbak Wulan, 28, wheelchair/crutch user, sorts produce, bright apron.
- Bu Ratmi, 30, mother with toddler, hijab, posyandu visit.
- Pak Haryanto, 45, BUMDes manager, plain office shirt with BUMDes lanyard (no real logos).
- Dev team: 3 young Indonesian developers (two men, one woman) in a modest home-office.
NEGATIVE: no readable brand logos, no real government logos, no garbled text, no cartoon or
vector look, no infographic overlays, no stock-photo smiles, no extra fingers.
```

## B. Catatan Produksi

- Generator video biasanya menghasilkan klip 5–8 detik, jadi setiap segmen dipecah menjadi 2–3 shot.
- **Layar aplikasi/dasbor jangan di-generate AI** karena teksnya akan rusak. Gunakan screen recording asli, lalu komposit ke adegan (laptop atau ponsel di tangan aktor).
- On-Screen Text ditambahkan saat editing, bukan di prompt.
- Karena ini rekonstruksi, beri label kecil "Dramatisasi/Reka Ulang" di sudut layar di awal video. Ini sejalan dengan naskah Anda yang menyatakan sistem masih prototipe dan data simulasi.

## C. Pemetaan Per Voice Over

### BAGIAN A: Latar Belakang (00:00–00:35)

**1. 00:00–00:10** | VO: "Kabupaten Pringsewu adalah tanah yang subur… tantangan nyata yang dirasakan masyarakat desa."
Pemetaan: "tanah subur" → drone di atas sawah dan kebun; "keseharian desa" → petani menimbang singkong; pemuda bermotor di jalan desa.

```
[GLOBAL BLOCK] Shot 1 (4s): Aerial drone at sunrise over lush terraced rice paddies and cassava
fields in Lampung, mist rising, village rooftops. Shot 2 (3s): Pak Slamet weighing freshly dug
cassava on a hanging scale, dusty hands, soft backlight. Shot 3 (3s): Mas Dimas riding a motorcycle
along a village road lined with banana trees, camera tracking alongside. Ambient: wind, birds.
```

**2. 00:10–00:22** | VO: "Petani kehilangan marjin akibat keterbatasan informasi harga dan jerat tengkulak… ongkos kirim antar-pekon sangat mahal."
Pemetaan: kalimat 1 → negosiasi tidak adil dengan perantara; kalimat 2 → warga bingung dengan paket yang tak terkirim.

```
[GLOBAL BLOCK] Shot 1 (6s): Medium shot, Pak Slamet haggling with a middleman at a roadside
cassava pile; middleman holds a notebook, confident and dismissive; Slamet looks uncertain and
worried, no phone or price information in sight. Shot 2 (6s): A village shopkeeper stares at a
stack of parcels on the counter, then looks out at an empty road; a villager counts small bills,
shaking her head at the shipping cost. Muted, slightly desaturated grade.
```

**3. 00:22–00:35** | VO: "Penyandang disabilitas terpinggirkan dari bursa kerja… modal BUMDes terhambat agunan… intervensi gizi stunting… lahirlah JEJARING-SEWU."
Pemetaan: tiga kalimat → tiga vignette, lalu transisi harapan.

```
[GLOBAL BLOCK] Shot 1 (4s): Mbak Wulan in a wheelchair watches workers sort produce through a
doorway, a "closed" hand-written sign on a job board. Shot 2 (4s): Pak Haryanto at a wooden desk
in a small BUMDes office, reviewing a loan file, looking at a land certificate checklist, concerned.
Shot 3 (4s): At a posyandu, Bu Ratmi holds her toddler on a scale while a health volunteer notes
the result gravely. Final (1s): light breaks through the window, color warms.
```

### BAGIAN B: Tahapan Pembuatan (00:35–01:25)

**4. 00:35–00:50** | VO: "Melalui pendekatan R&D, tim merancang arsitektur terpadu… NestJS, PostGIS, Zero-Trust, Double-Entry."
Pemetaan: tim developer bekerja serius → screen recording kode (asli).

```
[GLOBAL BLOCK] Shot 1 (5s): Over-the-shoulder, a young woman developer types on a laptop in a
modest home office at night, warm desk lamp, two teammates discussing at a whiteboard sketching
boxes and arrows (no readable text). Shot 2 (5s): Close-up of hands on keyboard, coffee glass
(es kopi), monitor glow on faces. Shot 3 (5s): Team high-fives quietly after a terminal turns green
(screen blurred; real code footage will be composited).
```

**5. 00:50–01:05** | VO: "Web dashboard Next.js untuk BUMDes… portal eksekutif BAPPERIDA…"
Pemetaan: Pak Haryanto memakai dasbor; lalu pejabat BAPPERIDA memantau.

```
[GLOBAL BLOCK] Shot 1 (6s): Pak Haryanto at his office desk using a laptop, nods while reviewing
resident verification, KTP card beside the keyboard. Shot 2 (5s): A BAPPERIDA planner in a
government-style meeting room studying a large wall monitor (screen out of focus; real dashboard
footage composited later), colleague taking notes. Shot 3 (4s): Close-up, finger pointing at screen
over a laptop; neutral office light.
```

**6. 01:05–01:25** | VO: "Aplikasi mobile ramah disabilitas dengan TalkBack, offline-first, kamera langsung."
Pemetaan: pengguna tunanetra memakai TalkBack; pemandangan tanpa sinyal; kamera bukti kerja.

```
[GLOBAL BLOCK] Shot 1 (6s): Close-up of a visually impaired villager's hands swiping on a
smartphone, head tilted listening to the screen reader, calm focus. Shot 2 (7s): Mas Dimas in a
remote hillside with a "no signal" phone icon (device screen blurred), he continues working, then
signal returns and he smiles. Shot 3 (7s): Mbak Wulan holds her phone to take a selfie beside
sorted crates, camera shutter moment, golden light. Camera steady, respectful framing.
```

### BAGIAN C: Manfaat (01:25–02:15)

**7. 01:25–01:42** | VO: "Pertama, bursa hasil bumi transparan… Kedua, Nebeng-Jastip searah."
Pemetaan: petani memasang lelang → pengepul memberi tawaran; kurir membawa titipan.

```
[GLOBAL BLOCK] Shot 1 (5s): Pak Slamet posts a harvest on his phone while sitting on a porch
next to sacks of cassava; a trusted collector arrives and shakes his hand after agreement, both
smiling. Shot 2 (6s): Mas Dimas picks up a small parcel and medicine from a neighbor at a village
gate, secures it behind his seat. Shot 3 (6s): Dimas rides through a morning road toward the
market, the neighbor waves from the doorway. Warm, hopeful grade.
```

**8. 01:42–01:58** | VO: "Ketiga, mini-job ramah disabilitas dengan Auto-Accept Lock… Keempat, Selfie Proof-of-Work."
Pemetaan: Wulan menekan klaim tugas; pemberi kerja menerima kabar; foto bukti kerja.

```
[GLOBAL BLOCK] Shot 1 (5s): Mbak Wulan taps her phone (screen blurred; real app footage composited),
then looks up with quiet joy. Shot 2 (5s): A small-business owner (UMKM) in a cassava-chip kitchen
reads a notification, nods, and welcomes Wulan at the workstation. Shot 3 (6s): Wulan finishes
packing, takes a proof selfie holding a packed crate, GPS pin moment implied by outdoor setting,
clear daylight.
```

**9. 01:58–02:15** | VO: "Kelima, SPK AHP-TOPSIS merekomendasikan modal Rp1,5 juta… poin ditukar paket pangan."
Pemetaan: Pak Haryanto menimbang rekomendasi (data simulasi) → Bu Ratmi menerima paket telur & ikan nila.

```
[GLOBAL BLOCK] Shot 1 (6s): Pak Haryanto reviews a screen (blurred; simulated dashboard composited
later), discusses with a committee member at a table, thoughtful, decision not yet made. Shot 2
(6s): At the BUMDes/posyandu counter, a volunteer hands Bu Ratmi a basket of eggs and fresh tilapia
fish; she bows gratefully, toddler giggles. Shot 3 (4s): Close-up of mother and toddler,
soft window light.
```

### BAGIAN D: Dampak & Proyeksi (02:15–03:00)

**10. 02:15–02:35** | VO: "Masih prototipe, belum diuji di lapangan… proyeksi skenario… uji coba di tiga pekon."
Pemetaan: karena tidak boleh tampak seperti hasil nyata, visualkan **perencanaan pilot** (rapat dan survei), bukan hasil. Angka proyeksi ditampilkan lewat OST saja.

```
[GLOBAL BLOCK] Shot 1 (7s): Meeting in a balai pekon: devs, Pak Haryanto, and village leaders
around a hand-drawn map of Pringsewu with three marked pilot villages, discussing seriously with
notebooks. Shot 2 (7s): Two team members walk through a village with a clipboard, interviewing
Pak Slamet about prices; honest, observational tone. Shot 3 (6s): Close-up on notes being written
by hand. No celebration, no "results" implied.
```

**11. 02:35–02:50** | VO: "Teknologi tidak harus mahal… jembatan keadilan sosial, kemandirian pangan, masa depan anak-anak."
Pemetaan: semua karakter berkumpul di balai pekon, anak-anak bermain.

```
[GLOBAL BLOCK] Wide shot at golden hour in front of a balai pekon: Pak Slamet, Mas Dimas, Mbak
Wulan, Pak Haryanto, and Bu Ratmi with her toddler stand together naturally (not posed), children
run in the background. Slow dolly-in, then a drone pull-up revealing green fields to the horizon.
Emotional, uplifting, no text.
```

**12. 02:50–03:00** | VO: "Mari bersama wujudkan sinergi pekon yang inklusif dan berdaulat."
Pemetaan: penutup tenang, matahari terbenam, fade to black; logo ditambahkan saat editing (logo Pemkab/BAPPERIDA hanya bila diizinkan panitia).

```
[GLOBAL BLOCK] Shot 1 (6s): Silhouettes of villagers walking along a rice-field path at sunset,
Pringsewu skyline of hills behind. Shot 2 (4s): Slow tilt up to a glowing sky, fade to black.
Space left empty at center for the logo and closing text.
```

## D. Saran Eksekusi

1. Generate dulu **karakter acuan** (foto wajah/kostum tiap tokoh) dan pakai sebagai image-reference di setiap shot agar wajah tidak berubah.
2. Minimal 28–30 klip dibutuhkan untuk 3 menit. Rencanakan ruang di timeline untuk screen recording asli (segmen 4, 5, 6, 8, 9).
3. Ukuran akhir maksimal 100 MB. Ekspor 1080p H.264 sekitar 8–10 Mbps (±180 detik ≈ 180–225 MB, terlalu besar), jadi gunakan sekitar **4 Mbps** agar aman di bawah batas.

Mau saya buatkan versi **shot list lengkap per klip** (nomor shot, durasi, kamera, referensi karakter) dalam file spreadsheet atau dokumen untuk tim produksi?
