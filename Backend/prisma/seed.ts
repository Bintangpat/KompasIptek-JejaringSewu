import { PrismaClient, Role, VulnerabilityStatus, Prisma } from '@prisma/client';
import * as argon2 from 'argon2';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

const NIK_KEY = Buffer.from(
  process.env.NIK_ENCRYPTION_KEY ||
    '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
  'hex',
);
const NIK_SECRET = process.env.NIK_HMAC_SECRET || 'nik-hmac-default-secret';

function hashNik(nik: string): string {
  return crypto.createHmac('sha256', NIK_SECRET).update(nik.trim()).digest('hex');
}

function encryptNik(nik: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', NIK_KEY, iv);
  const encrypted = Buffer.concat([cipher.update(nik.trim(), 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

async function main() {
  console.log('--- SEEDING MASTER DATA JEJARING-SEWU (KABUPATEN PRINGSEWU) ---');

  // =========================================================================
  // 1. SEED 9 MASTER PEKON KABUPATEN PRINGSEWU (STANDALONE WILAYAH)
  // =========================================================================
  const pekonList = [
    {
      kodeKemendagri: '18.10.02.2001',
      namaPekon: 'Pekon Pagelaran',
      kecamatan: 'Pagelaran',
      namaBumdes: 'BUMDes Mandiri Sejahtera Pagelaran',
      latitude: new Prisma.Decimal(-5.3421),
      longitude: new Prisma.Decimal(104.9452),
    },
    {
      kodeKemendagri: '18.10.01.1001',
      namaPekon: 'Pringsewu Barat',
      kecamatan: 'Pringsewu',
      namaBumdes: 'BUMDes Karya Bersama Barat',
      latitude: new Prisma.Decimal(-5.3587),
      longitude: new Prisma.Decimal(104.9741),
    },
    {
      kodeKemendagri: '18.10.03.2001',
      namaPekon: 'Pekon Gading Rejo',
      kecamatan: 'Gading Rejo',
      namaBumdes: 'BUMDes Berkah Gading Rejo',
      latitude: new Prisma.Decimal(-5.3612),
      longitude: new Prisma.Decimal(105.0234),
    },
    {
      kodeKemendagri: '18.10.04.2001',
      namaPekon: 'Pekon Sukoharjo',
      kecamatan: 'Sukoharjo',
      namaBumdes: 'BUMDes Sukoharjo Maju',
      latitude: new Prisma.Decimal(-5.2981),
      longitude: new Prisma.Decimal(104.9912),
    },
    {
      kodeKemendagri: '18.10.05.2001',
      namaPekon: 'Pekon Ambarawa',
      kecamatan: 'Ambarawa',
      namaBumdes: 'BUMDes Makmur Ambarawa',
      latitude: new Prisma.Decimal(-5.4123),
      longitude: new Prisma.Decimal(104.9621),
    },
    {
      kodeKemendagri: '18.10.06.2001',
      namaPekon: 'Pekon Adiluwih',
      kecamatan: 'Adiluwih',
      namaBumdes: 'BUMDes Adiluwih Mandiri',
      latitude: new Prisma.Decimal(-5.2534),
      longitude: new Prisma.Decimal(105.0412),
    },
    {
      kodeKemendagri: '18.10.07.2001',
      namaPekon: 'Pekon Banyumas',
      kecamatan: 'Banyumas',
      namaBumdes: 'BUMDes Sumber Rejeki Banyumas',
      latitude: new Prisma.Decimal(-5.3125),
      longitude: new Prisma.Decimal(104.9123),
    },
    {
      kodeKemendagri: '18.10.08.2001',
      namaPekon: 'Pekon Pardasuka',
      kecamatan: 'Pardasuka',
      namaBumdes: 'BUMDes Harapan Bersama Pardasuka',
      latitude: new Prisma.Decimal(-5.4412),
      longitude: new Prisma.Decimal(104.9812),
    },
    {
      kodeKemendagri: '18.10.09.2001',
      namaPekon: 'Pekon Pagelaran Utara',
      kecamatan: 'Pagelaran Utara',
      namaBumdes: 'BUMDes Rimba Makmur Pagelaran Utara',
      latitude: new Prisma.Decimal(-5.2812),
      longitude: new Prisma.Decimal(104.9212),
    },
  ];

  const pekonMap: Record<string, string> = {};
  for (const pekon of pekonList) {
    const p = await prisma.pekon.upsert({
      where: { kodeKemendagri: pekon.kodeKemendagri },
      update: {
        namaPekon: pekon.namaPekon,
        kecamatan: pekon.kecamatan,
        namaBumdes: pekon.namaBumdes,
        latitude: pekon.latitude,
        longitude: pekon.longitude,
      },
      create: pekon,
    });
    pekonMap[pekon.namaPekon] = p.id;
  }
  console.log(`[OK] Berhasil mendaftarkan 9 Master Pekon Kabupaten Pringsewu.`);

  const pagelaranId = pekonMap['Pekon Pagelaran'];
  const pringsewuBaratId = pekonMap['Pringsewu Barat'];

  // =========================================================================
  // 2. SEED MASTER USERS (IDENTITIES, CREDENTIALS, ROLES) & WALLETS
  // =========================================================================
  const passwordSuperAdmin = await argon2.hash('Bintang Admin123!');
  const passwordAdminBumdes = await argon2.hash('AdminBumdes123!');
  const passwordBapperida = await argon2.hash('AdminBapperida123!');
  const passwordGeneral = await argon2.hash('WargaSlamet123!');

  const usersData = [
    {
      nik: '1802040407050002',
      fullName: 'Bintang SuperAdmin',
      phoneNumber: '087888316935',
      email: 'bintang.superadmin@pringsewukab.go.id',
      role: Role.SUPER_ADMIN,
      passwordHash: passwordSuperAdmin,
      isNikVerified: true,
      referralCode: 'SUPER-BINTANG',
      pekonId: pagelaranId,
      vulnerabilityFlags: [VulnerabilityStatus.NONE],
      initialCash: 1000000,
      initialPoints: 500,
    },
    {
      nik: '1801050101900001',
      fullName: 'Ahmad Fauzi (Admin BUMDes Pagelaran)',
      phoneNumber: '081234567891',
      email: 'bumdes.pagelaran@pringsewu.go.id',
      role: Role.ADMIN_BUMDES,
      passwordHash: passwordAdminBumdes,
      isNikVerified: true,
      referralCode: 'BUMDES-01',
      pekonId: pagelaranId,
      vulnerabilityFlags: [VulnerabilityStatus.NONE],
      initialCash: 500000,
      initialPoints: 200,
    },
    {
      nik: '1801050101900002',
      fullName: 'Dr. Hendro (BAPPERIDA Kab. Pringsewu)',
      phoneNumber: '081234567892',
      email: 'bapperida@pringsewukab.go.id',
      role: Role.ADMIN_BAPPERIDA,
      passwordHash: passwordBapperida,
      isNikVerified: true,
      referralCode: 'BAPPERIDA-01',
      pekonId: pringsewuBaratId,
      vulnerabilityFlags: [VulnerabilityStatus.NONE],
      initialCash: 250000,
      initialPoints: 100,
    },
    {
      nik: '1801050101900003',
      fullName: 'H. Suratno (Pengepul Hasil Bumi Terpercaya)',
      phoneNumber: '081234567893',
      email: 'suratno.pengepul@gmail.com',
      role: Role.PENGEPUL,
      passwordHash: passwordGeneral,
      isNikVerified: true,
      isTrustedCollector: true,
      referralCode: 'JUJUR-SURATNO',
      pekonId: pagelaranId,
      vulnerabilityFlags: [VulnerabilityStatus.NONE],
      initialCash: 15000000,
      initialPoints: 350,
    },
    {
      nik: '1801050101900004',
      fullName: 'Pak Slamet Riyadi (Petani Singkong & Komuter)',
      phoneNumber: '081234567894',
      email: 'slamet.petani@gmail.com',
      role: Role.WARGA,
      passwordHash: passwordGeneral,
      isNikVerified: true,
      hasToddler: true,
      referralCode: 'SLAMET-001',
      pekonId: pagelaranId,
      vulnerabilityFlags: [VulnerabilityStatus.NONE],
      initialCash: 175000,
      initialPoints: 185,
    },
    {
      nik: '1801050101900005',
      fullName: 'Mbak Yanti (Pekerja Mini-Job Inklusif)',
      phoneNumber: '081234567895',
      email: 'yanti.pekerja@gmail.com',
      role: Role.WARGA,
      passwordHash: passwordGeneral,
      isNikVerified: true,
      hasToddler: true,
      referralCode: 'YANTI-001',
      pekonId: pagelaranId,
      vulnerabilityFlags: [VulnerabilityStatus.DISABILITAS_FISIK, VulnerabilityStatus.KELUARGA_RISIKO_STUNTING],
      initialCash: 85000,
      initialPoints: 120,
    },
    {
      nik: '1801050101900006',
      fullName: 'Bu Siti Aminah (UMKM Olahan Pangan Lokal)',
      phoneNumber: '081234567896',
      email: 'siti.umkm@gmail.com',
      role: Role.UMKM,
      passwordHash: passwordGeneral,
      isNikVerified: true,
      referralCode: 'UMKM-SITI',
      pekonId: pagelaranId,
      vulnerabilityFlags: [VulnerabilityStatus.PEKKA_IBU_RUMAH_TANGGA],
      initialCash: 2500000,
      initialPoints: 240,
    },
  ];

  const userMap: Record<string, string> = {};
  for (const u of usersData) {
    const nikH = hashNik(u.nik);
    const nikE = encryptNik(u.nik);

    const user = await prisma.user.upsert({
      where: { phoneNumber: u.phoneNumber },
      update: {
        fullName: u.fullName,
        email: u.email,
        role: u.role,
        passwordHash: u.passwordHash,
        isNikVerified: u.isNikVerified,
        isTrustedCollector: u.isTrustedCollector || false,
        hasToddler: u.hasToddler || false,
        pekonId: u.pekonId,
        vulnerabilityFlags: u.vulnerabilityFlags,
      },
      create: {
        nikHash: nikH,
        nikEncrypted: nikE,
        fullName: u.fullName,
        phoneNumber: u.phoneNumber,
        email: u.email,
        role: u.role,
        passwordHash: u.passwordHash,
        isNikVerified: u.isNikVerified,
        isTrustedCollector: u.isTrustedCollector || false,
        hasToddler: u.hasToddler || false,
        referralCode: u.referralCode,
        pekonId: u.pekonId,
        vulnerabilityFlags: u.vulnerabilityFlags,
      },
    });

    userMap[u.phoneNumber] = user.id;

    // Standalone Master Wallet (Double-Entry Wallet Anchor)
    await prisma.wallet.upsert({
      where: { userId: user.id },
      update: {
        pointsBalance: new Prisma.Decimal(u.initialPoints),
        cashBalance: new Prisma.Decimal(u.initialCash),
      },
      create: {
        userId: user.id,
        pointsBalance: new Prisma.Decimal(u.initialPoints),
        cashBalance: new Prisma.Decimal(u.initialCash),
      },
    });
  }
  console.log(`[OK] Berhasil mendaftarkan 7 Master User & Master Wallets.`);

  // =========================================================================
  // 3. SEED MASTER PAKET GIZI & STUNTING (NUTRITION PACKAGES ACROSS 9 PEKON)
  // =========================================================================
  const nutritionPackagesData = [
    // Pekon Pagelaran
    {
      pekonId: pekonMap['Pekon Pagelaran'],
      packageName: 'Paket Protein Hewani: Telur Bebek Lokal (10 Butir) + Lele Segar (1 Kg)',
      pointsCost: new Prisma.Decimal(25),
      stockCount: 50,
    },
    {
      pekonId: pekonMap['Pekon Pagelaran'],
      packageName: 'Paket Pangan Sehat: Ikan Nila Segar (1 Kg) + Sayuran Hijau Organik',
      pointsCost: new Prisma.Decimal(30),
      stockCount: 40,
    },
    {
      pekonId: pekonMap['Pekon Pagelaran'],
      packageName: 'Paket MPASI Balita: Kacang Hijau + Gula Aren Murni Pringsewu',
      pointsCost: new Prisma.Decimal(20),
      stockCount: 35,
    },
    // Pringsewu Barat
    {
      pekonId: pekonMap['Pringsewu Barat'],
      packageName: 'Paket Susu Kambing Etawa (2 Botol) & Telur Ayam Kampung',
      pointsCost: new Prisma.Decimal(35),
      stockCount: 25,
    },
    {
      pekonId: pekonMap['Pringsewu Barat'],
      packageName: 'Paket MPASI Kaya Zat Besi: Hati Ayam Probiotik & Bayam Petik',
      pointsCost: new Prisma.Decimal(20),
      stockCount: 30,
    },
    // Pekon Gading Rejo
    {
      pekonId: pekonMap['Pekon Gading Rejo'],
      packageName: 'Paket Daging Ayam Probiotik BUMDes & Tempe Higienis',
      pointsCost: new Prisma.Decimal(35),
      stockCount: 45,
    },
    {
      pekonId: pekonMap['Pekon Gading Rejo'],
      packageName: 'Paket Buah Nutrisi Balita: Pepaya California & Alpukat Mentega',
      pointsCost: new Prisma.Decimal(15),
      stockCount: 50,
    },
    // Pekon Sukoharjo
    {
      pekonId: pekonMap['Pekon Sukoharjo'],
      packageName: 'Paket Ikan Gurame Segar Kolam Pekon & Tahu Kedelai Non-GMO',
      pointsCost: new Prisma.Decimal(30),
      stockCount: 30,
    },
    {
      pekonId: pekonMap['Pekon Sukoharjo'],
      packageName: 'Paket Jamur Tiram Segar & Sayuran Aneka Daun Hijau',
      pointsCost: new Prisma.Decimal(15),
      stockCount: 40,
    },
    // Pekon Ambarawa
    {
      pekonId: pekonMap['Pekon Ambarawa'],
      packageName: 'Paket Ikan Lele Bioflok BUMDes & Pisang Barangan Lokal',
      pointsCost: new Prisma.Decimal(25),
      stockCount: 35,
    },
    {
      pekonId: pekonMap['Pekon Ambarawa'],
      packageName: 'Paket Beras Merah Organik (2 Kg) & Kacang Merah Kering',
      pointsCost: new Prisma.Decimal(25),
      stockCount: 20,
    },
    // Pekon Adiluwih
    {
      pekonId: pekonMap['Pekon Adiluwih'],
      packageName: 'Paket Telur Puyuh Nutrisi (30 Butir) & Wortel Segar Petik',
      pointsCost: new Prisma.Decimal(20),
      stockCount: 28,
    },
    // Pekon Banyumas
    {
      pekonId: pekonMap['Pekon Banyumas'],
      packageName: 'Paket Pangan Hewani Segar & Minuman Sari Kedelai Murni',
      pointsCost: new Prisma.Decimal(25),
      stockCount: 30,
    },
    // Pekon Pardasuka
    {
      pekonId: pekonMap['Pekon Pardasuka'],
      packageName: 'Paket Sayur Daun Kelor Superfood & Ikan Mas Kolam Air Bersih',
      pointsCost: new Prisma.Decimal(20),
      stockCount: 25,
    },
    // Pekon Pagelaran Utara
    {
      pekonId: pekonMap['Pekon Pagelaran Utara'],
      packageName: 'Paket Madu Hutan Pringsewu & Telur Ayam Kampung Nutrisi Ibu Hamil',
      pointsCost: new Prisma.Decimal(40),
      stockCount: 20,
    },
  ];

  let packagesCreated = 0;
  for (const pack of nutritionPackagesData) {
    if (!pack.pekonId) continue;
    // Idempotent upsert logic
    const existing = await prisma.nutritionPackage.findFirst({
      where: {
        pekonId: pack.pekonId,
        packageName: pack.packageName,
      },
    });

    if (existing) {
      await prisma.nutritionPackage.update({
        where: { id: existing.id },
        data: {
          pointsCost: pack.pointsCost,
          stockCount: pack.stockCount,
        },
      });
    } else {
      await prisma.nutritionPackage.create({
        data: pack,
      });
    }
    packagesCreated++;
  }
  console.log(`[OK] Berhasil mendaftarkan ${packagesCreated} Master Paket Gizi Stunting di 9 Pekon.`);

  // =========================================================================
  // 4. SEED STANDALONE OPEN COMMODITY LISTINGS (NO TRANSACTIONS / NO LEDGER)
  // =========================================================================
  const farmerId = userMap['081234567894']; // Pak Slamet
  if (farmerId) {
    const existingListing = await prisma.harvestListing.findFirst({
      where: {
        farmerId,
        commodityName: 'Singkong Gajah Kualitas Prima',
      },
    });

    if (!existingListing) {
      await prisma.harvestListing.create({
        data: {
          farmerId,
          pekonId: pagelaranId,
          commodityName: 'Singkong Gajah Kualitas Prima',
          estimatedKg: new Prisma.Decimal(2500),
          minPricePerKg: new Prisma.Decimal(1350),
          status: 'OPEN_BIDDING',
        },
      });
      await prisma.harvestListing.create({
        data: {
          farmerId,
          pekonId: pagelaranId,
          commodityName: 'Kakao Fermentasi Standar Ekspor',
          estimatedKg: new Prisma.Decimal(500),
          minPricePerKg: new Prisma.Decimal(48000),
          status: 'OPEN_BIDDING',
        },
      });
      console.log(`[OK] Berhasil mendaftarkan 2 Standalone Harvest Listing (Status: OPEN_BIDDING).`);
    }
  }

  // =========================================================================
  // 5. SEED STANDALONE OPEN MINI-JOBS (NO TRANSACTIONS / NO WORKER ASSIGNED)
  // =========================================================================
  const bumdesAdminId = userMap['081234567891']; // Ahmad Fauzi BUMDes
  if (bumdesAdminId) {
    const existingJob = await prisma.miniJob.findFirst({
      where: {
        employerId: bumdesAdminId,
        title: 'Pemilahan & Sortasi Singkong Panen BUMDes',
      },
    });

    if (!existingJob) {
      await prisma.miniJob.create({
        data: {
          employerId: bumdesAdminId,
          title: 'Pemilahan & Sortasi Singkong Panen BUMDes',
          description: 'Memisahkan singkong kualitas prima dari sisa panen untuk pengiriman ke pengepul jujur.',
          wageAmount: new Prisma.Decimal(75000),
          isDisabilityFriendly: true,
          status: 'OPEN',
        },
      });
      await prisma.miniJob.create({
        data: {
          employerId: bumdesAdminId,
          title: 'Pengemasan Telur Organik Paket Stunting',
          description: 'Menimbang dan memasukkan telur ayam kampung ke dalam boks karton higienis di Posko BUMDes.',
          wageAmount: new Prisma.Decimal(50000),
          isDisabilityFriendly: true,
          status: 'OPEN',
        },
      });
      console.log(`[OK] Berhasil mendaftarkan 2 Standalone Mini-Jobs (Status: OPEN).`);
    }
  }

  console.log('================================================================');
  console.log(' SEEDING SELESAI 100%! SEMUA DATA BERDIRI TUNGGAL (NO TRANSACTIONS)');
  console.log('================================================================');
}

main()
  .catch((e) => {
    console.error('Error saat seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
