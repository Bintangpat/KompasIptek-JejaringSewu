import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { Prisma, Role, VulnerabilityStatus } from '@prisma/client';
import { PrismaService } from '../../core/database/prisma.service';
import { UpdatePekonCoordinatesDto } from './dto/update-pekon-coordinates.dto';

@Injectable()
export class AuthorityService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Agregasi makro lintas seluruh Pekon untuk Executive Heatmap & Analitik BAPPERIDA.
   * Sumber kebenaran tunggal (Single Source of Truth) dari tabel Pekon PostgreSQL.
   */
  async getRegionalOverview() {
    const [pekons, users, loans, scoreSnapshots, completedTransactions] =
      await Promise.all([
        this.prisma.pekon.findMany({
          orderBy: [{ kecamatan: 'asc' }, { namaPekon: 'asc' }],
        }),
        this.prisma.user.findMany({
          where: { isDeleted: false },
          select: {
            id: true,
            pekonId: true,
            hasToddler: true,
            vulnerabilityFlags: true,
          },
        }),
        this.prisma.loanRecommendation.findMany({
          where: { status: { in: ['APPROVED', 'DISBURSED'] } },
          select: {
            user: { select: { pekonId: true } },
            recommendedPlafond: true,
          },
        }),
        this.prisma.creditScoreSnapshot.findMany({
          orderBy: { calculatedAt: 'desc' },
          select: {
            userId: true,
            totalSkredit: true,
            user: { select: { pekonId: true } },
          },
        }),
        this.prisma.unifiedTransaction.findMany({
          where: { status: 'VERIFIED_COMPLETED' },
          select: {
            grossAmount: true,
            initiator: { select: { pekonId: true } },
          },
        }),
      ]);

    // Hitung jumlah warga & sasaran stunting per pekon
    const wargaCountMap = new Map<string, number>();
    const stuntingCountMap = new Map<string, number>();

    for (const u of users) {
      wargaCountMap.set(u.pekonId, (wargaCountMap.get(u.pekonId) || 0) + 1);
      const isStuntingRisk =
        u.hasToddler ||
        u.vulnerabilityFlags.includes(
          VulnerabilityStatus.KELUARGA_RISIKO_STUNTING,
        );
      if (isStuntingRisk) {
        stuntingCountMap.set(
          u.pekonId,
          (stuntingCountMap.get(u.pekonId) || 0) + 1,
        );
      }
    }

    // Hitung modal disetujui per pekon
    const loansCountMap = new Map<string, number>();
    for (const loan of loans) {
      const pid = loan.user.pekonId;
      loansCountMap.set(pid, (loansCountMap.get(pid) || 0) + 1);
    }

    // Ambil snapshot skor kredit terbaru per user, lalu rata-rata per pekon
    const latestScorePerUser = new Map<
      string,
      { pekonId: string; score: number }
    >();
    for (const snap of scoreSnapshots) {
      if (!latestScorePerUser.has(snap.userId)) {
        latestScorePerUser.set(snap.userId, {
          pekonId: snap.user.pekonId,
          score: Number(snap.totalSkredit),
        });
      }
    }

    const scoreSumMap = new Map<string, { sum: number; count: number }>();
    for (const entry of latestScorePerUser.values()) {
      const current = scoreSumMap.get(entry.pekonId) || { sum: 0, count: 0 };
      current.sum += entry.score;
      current.count += 1;
      scoreSumMap.set(entry.pekonId, current);
    }

    // Volume transaksi selesai per pekon
    const txVolumeMap = new Map<string, number>();
    for (const tx of completedTransactions) {
      const pid = tx.initiator.pekonId;
      txVolumeMap.set(
        pid,
        (txVolumeMap.get(pid) || 0) + Number(tx.grossAmount),
      );
    }

    return pekons.map((pekon) => {
      const scoreAgg = scoreSumMap.get(pekon.id);
      const avgCreditScore =
        scoreAgg && scoreAgg.count > 0
          ? Number((scoreAgg.sum / scoreAgg.count).toFixed(1))
          : 0;

      return {
        id: pekon.id,
        kodeKemendagri: pekon.kodeKemendagri,
        namaPekon: pekon.namaPekon,
        kecamatan: pekon.kecamatan,
        kabupaten: 'Pringsewu',
        namaBumdes: pekon.namaBumdes,
        latitude: Number(pekon.latitude),
        longitude: Number(pekon.longitude),
        totalWarga: wargaCountMap.get(pekon.id) || 0,
        totalLoansApproved: loansCountMap.get(pekon.id) || 0,
        avgCreditScore,
        stuntingRiskCount: stuntingCountMap.get(pekon.id) || 0,
        totalTransactionVolume: txVolumeMap.get(pekon.id) || 0,
      };
    });
  }

  /**
   * Matriks & sebaran geospasial intervensi stunting per Pekon.
   * Menyertakan koordinat latitude/longitude agar langsung sinkron dengan peta Leaflet.
   */
  async getStuntingMap() {
    const [pekons, users, redemptions] = await Promise.all([
      this.prisma.pekon.findMany({
        orderBy: [{ kecamatan: 'asc' }, { namaPekon: 'asc' }],
      }),
      this.prisma.user.findMany({
        where: { isDeleted: false },
        select: {
          pekonId: true,
          hasToddler: true,
          vulnerabilityFlags: true,
        },
      }),
      this.prisma.nutritionRedemption.findMany({
        select: {
          package: { select: { pekonId: true } },
        },
      }),
    ]);

    const sasaranMap = new Map<string, number>();
    for (const u of users) {
      const isTarget =
        u.hasToddler ||
        u.vulnerabilityFlags.includes(
          VulnerabilityStatus.KELUARGA_RISIKO_STUNTING,
        );
      if (isTarget) {
        sasaranMap.set(u.pekonId, (sasaranMap.get(u.pekonId) || 0) + 1);
      }
    }

    const paketMap = new Map<string, number>();
    for (const r of redemptions) {
      const pid = r.package.pekonId;
      paketMap.set(pid, (paketMap.get(pid) || 0) + 1);
    }

    return pekons.map((pekon) => {
      const balitaSasaran = sasaranMap.get(pekon.id) || 0;
      const paketTersalurkan = paketMap.get(pekon.id) || 0;

      // Hitung persentase capaian (target ideal minimal 2 paket gizi per sasaran per siklus)
      let persentaseSelesai = 100;
      if (balitaSasaran > 0) {
        persentaseSelesai = Math.min(
          100,
          Math.round((paketTersalurkan / Math.max(balitaSasaran * 2, 1)) * 100),
        );
      }

      const status: 'TERKENDALI' | 'PERLU_INTERVENSI_LEBIH' =
        balitaSasaran === 0 || persentaseSelesai >= 75
          ? 'TERKENDALI'
          : 'PERLU_INTERVENSI_LEBIH';

      return {
        id: pekon.id,
        kodeKemendagri: pekon.kodeKemendagri,
        pekon: pekon.namaPekon,
        namaPekon: pekon.namaPekon,
        kecamatan: pekon.kecamatan,
        namaBumdes: pekon.namaBumdes,
        latitude: Number(pekon.latitude),
        longitude: Number(pekon.longitude),
        balitaSasaran,
        paketTersalurkan,
        persentaseSelesai,
        status,
      };
    });
  }

  /**
   * Pendekatan Hybrid Pinpoint: Mengoreksi koordinat Balai Pekon / Posko BUMDes
   * oleh Admin BAPPERIDA, Super Admin, atau Admin BUMDes di wilayah yurisdiksinya.
   */
  async updatePekonCoordinates(
    pekonId: string,
    dto: UpdatePekonCoordinatesDto,
    actor: { userId: string; role: Role; pekonId?: string },
  ) {
    const existing = await this.prisma.pekon.findUnique({
      where: { id: pekonId },
    });

    if (!existing) {
      throw new NotFoundException('Data Pekon tidak ditemukan.');
    }

    if (actor.role === Role.ADMIN_BUMDES && actor.pekonId !== pekonId) {
      throw new ForbiddenException(
        'Admin BUMDes hanya diperbolehkan memperbarui titik koordinat pekon yurisdiksinya sendiri.',
      );
    }

    const updated = await this.prisma.pekon.update({
      where: { id: pekonId },
      data: {
        latitude: new Prisma.Decimal(dto.latitude.toFixed(6)),
        longitude: new Prisma.Decimal(dto.longitude.toFixed(6)),
      },
    });

    return {
      id: updated.id,
      kodeKemendagri: updated.kodeKemendagri,
      namaPekon: updated.namaPekon,
      kecamatan: updated.kecamatan,
      latitude: Number(updated.latitude),
      longitude: Number(updated.longitude),
      message: `Titik koordinat ${updated.namaPekon} berhasil diperbarui.`,
    };
  }

  /**
   * Data sampel pemohon untuk simulasi Radar Sensitivitas Bobot SPK AHP-TOPSIS BAPPERIDA.
   * Mengambil snapshot skor kredit terbaru per warga dari PostgreSQL;
   * jika belum ada snapshot transaksi, mengambil profil warga aktif beserta baseline inklusi.
   */
  async getSpkRadar() {
    const snapshots = await this.prisma.creditScoreSnapshot.findMany({
      orderBy: { calculatedAt: 'desc' },
      take: 100,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            role: true,
            isDeleted: true,
            pekon: { select: { namaPekon: true } },
          },
        },
      },
    });

    const latestPerUser = new Map<
      string,
      {
        userId: string;
        name: string;
        scores: {
          jastip: number;
          miniJob: number;
          hasilBumi: number;
          selfiePoW: number;
          inklusi: number;
        };
      }
    >();

    for (const snap of snapshots) {
      if (snap.user.isDeleted || latestPerUser.has(snap.userId)) continue;
      latestPerUser.set(snap.userId, {
        userId: snap.userId,
        name: `${snap.user.fullName} (${snap.user.pekon?.namaPekon || snap.user.role})`,
        scores: {
          jastip: Number(snap.nJastipScore),
          miniJob: Number(snap.nMinijobScore),
          hasilBumi: Number(snap.nHasilbumiScore),
          selfiePoW: Number(snap.vSelfieScore),
          inklusi: Number(snap.iInklusiScore),
        },
      });
      if (latestPerUser.size >= 20) break;
    }

    if (latestPerUser.size > 0) {
      return Array.from(latestPerUser.values());
    }

    // Fallback deterministik dari tabel User aktif ketika belum ada CreditScoreSnapshot
    const citizenUsers = await this.prisma.user.findMany({
      where: {
        isDeleted: false,
        role: { in: [Role.WARGA, Role.PENGEPUL, Role.UMKM] },
      },
      take: 12,
      orderBy: { createdAt: 'asc' },
      include: {
        pekon: { select: { namaPekon: true } },
      },
    });

    return citizenUsers.map((u) => {
      const hasInclusionFlag = u.vulnerabilityFlags.some(
        (flag) => flag !== VulnerabilityStatus.NONE,
      );
      const inklusiScore = hasInclusionFlag ? 95 : 75;
      const baseVerified = u.isNikVerified ? 80 : 65;

      return {
        userId: u.id,
        name: `${u.fullName} (${u.pekon?.namaPekon || u.role})`,
        scores: {
          jastip: u.role === Role.PENGEPUL ? 88 : baseVerified,
          miniJob: hasInclusionFlag ? 92 : baseVerified + 4,
          hasilBumi: u.isTrustedCollector ? 90 : baseVerified + 2,
          selfiePoW: u.isNikVerified ? 88 : 70,
          inklusi: inklusiScore,
        },
      };
    });
  }
}
