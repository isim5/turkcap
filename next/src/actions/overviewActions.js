"use server";

import { prisma } from "@/lib/prisma";

export async function getOverviewStats(userGoogleId) {
  try {
    // 1. Kategorileri ve her kategorideki resmi/kullanıcının etiketini çek
    const categories = await prisma.category.findMany({
      include: {
        images: {
          select: {
            id: true,
            labels: {
              where: { userGoogleId, status: "COMPLETED" },
              select: { id: true },
            },
          },
        },
      },
    });

    // Kategorileri işleyip ilerleme yüzdelerini hesapla
    const categoryStats = categories.map((cat) => {
      const totalImages = cat.images.length;
      const completedImages = cat.images.filter((img) => img.labels.length > 0).length;
      const progress = totalImages > 0 ? Math.round((completedImages / totalImages) * 100) : 0;

      return {
        id: cat.id,
        name: cat.name,
        totalImages,
        completedImages,
        progress,
      };
    });

    // 2. Dinamik Liderlik Tablosu (En yüksek skorlu 5 kullanıcı)
    const topUsers = await prisma.user.findMany({
      where: { username: { not: null } },
      orderBy: { score: "desc" },
      take: 5,
      select: {
        username: true,
        score: true,
        _count: {
          select: { labels: { where: { status: "COMPLETED" } } },
        },
      },
    });

    // 3. Kullanıcının Toplam İstatistiği
    const totalUserCompleted = await prisma.label.count({
      where: { userGoogleId, status: "COMPLETED" },
    });

    return {
      success: true,
      data: {
        categoryStats,
        topUsers,
        totalUserCompleted,
      },
    };
  } catch (error) {
    console.error("Overview verileri çekilemedi:", error);
    return { success: false, error: "Veriler yüklenemedi." };
  }
}