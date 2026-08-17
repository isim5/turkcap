// src/actions/labelActions.js
"use server";

import { prisma } from "@/lib/prisma";
import { labelSchema } from "@/lib/labelSchema";
import { revalidatePath } from "next/cache";

/**
 * 6 ve 7. MADDE:
 * Kullanıcının belirli bir kategorideki resimlerini getirir.
 * - Toplamda en az etiket almış görseller ilk sıralara yerleşir (7. Madde).
 * - Benzer etiket sayısına sahip görseller kendi içinde rastgele (shuffle) dağıtılır (6. Madde).
 */
export async function getCategoryImagesWithLabels(categoryId, userGoogleId) {
  try {
    const images = await prisma.image.findMany({
      where: { 
        categoryId,
        // 8. Madde hazırlığı: Sadece yayınlanmış resimleri getirir (varsa)
        // status: "PUBLISHED" 
      },
      include: {
        // Kullanıcının bu görsele yaptığı etiket
        labels: {
          where: { userGoogleId },
        },
        // 7. Madde: Sistem genelinde kaç kişinin bu görseli etiketlediğini sayar
        _count: {
          select: {
            labels: {
              where: { status: "COMPLETED" },
            },
          },
        },
      },
      // 7. Madde: Veritabanı seviyesinde en az etiketlenenleri başa alır
      orderBy: {
        labels: {
          _count: "asc",
        },
      },
    });

    // 6. Madde: Görselleri etiket sayılarına göre gruplayıp kendi içinde rastgele karıştırıyoruz (Fisher-Yates Shuffle)
    const groupedByCount = images.reduce((acc, img) => {
      const count = img._count?.labels || 0;
      if (!acc[count]) acc[count] = [];
      acc[count].push(img);
      return acc;
    }, {});

    const randomizedImages = Object.keys(groupedByCount)
      .sort((a, b) => Number(a) - Number(b)) // Az etiketliden çok etiketliye doğru sırala
      .flatMap((countKey) => {
        const group = groupedByCount[countKey];
        // Fisher-Yates algoritmasıyla rastgele karıştır
        for (let i = group.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [group[i], group[j]] = [group[j], group[i]];
        }
        return group;
      });

    return { success: true, data: randomizedImages };
  } catch (error) {
    console.error("Resimler çekilirken hata oluştu:", error);
    return { success: false, error: "Veriler yüklenemedi." };
  }
}

/**
 * Etiket cevabını kaydeder veya günceller (Upsert).
 */
export async function saveOrUpdateLabel(formData, userGoogleId) {
  try {
    // 1. Zod Doğrulaması
    const validatedData = labelSchema.parse(formData);

    // 2. Daha önceden kaydı var mı kontrol et (Skor artışını belirlemek için)
    const existingLabel = await prisma.label.findUnique({
      where: {
        imageId_userGoogleId: {
          imageId: validatedData.imageId,
          userGoogleId: userGoogleId,
        },
      },
    });

    const isNew = !existingLabel;

    // 3. Veritabanına Kayıt / Güncelleme (Upsert)
    const label = await prisma.label.upsert({
      where: {
        imageId_userGoogleId: {
          imageId: validatedData.imageId,
          userGoogleId: userGoogleId,
        },
      },
      update: {
        description: validatedData.description,
        keywords: validatedData.keywords,
        status: "COMPLETED",
        updatedAt: new Date(),
      },
      create: {
        imageId: validatedData.imageId,
        userGoogleId: userGoogleId,
        description: validatedData.description,
        keywords: validatedData.keywords,
        status: "COMPLETED",
      },
    });

    // 4. Eğer ilk kez etiketleniyorsa kullanıcıya puan ver (+10 TP)
    if (isNew) {
      await prisma.user.update({
        where: { googleId: userGoogleId },
        data: { score: { increment: 10 } },
      });
    }

    // 5. Dashboard önbelleğini tazele
    revalidatePath("/dashboard");

    return { success: true, isNew, data: label };
  } catch (error) {
    if (error.name === "ZodError") {
      return { success: false, error: error.errors[0]?.message || "Doğrulama hatası." };
    }
    console.error("Etiket kaydedilirken hata:", error);
    return { success: false, error: "Kaydedilirken bir hata oluştu: " + error.message };
  }
}