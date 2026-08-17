// src/actions/adminActions.js
"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// Admin Yetki Kontrol Yardımcısı
async function checkAdminRole() {
  const session = await auth();
  const googleId = session?.user?.googleId || session?.user?.id;
  if (!googleId) return false;

  const user = await prisma.user.findUnique({
    where: { googleId },
    select: { role: true },
  });

  return user?.role === "ADMIN";
}

// 1. Kategorileri Detaylı İstatistikleriyle Getiren Fonksiyon (4. Madde Çözümü)
export async function getCategories() {
  try {
    const categories = await prisma.category.findMany({
      include: {
        images: {
          include: {
            // Görsellerin altındaki tüm etiketleri ve kullanıcıları dahil ediyoruz
            labels: {
              select: { userGoogleId: true, status: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Her kategori için istatistikleri derinlemesine hesaplayalım
    const formattedCategories = categories.map((cat) => {
      const totalImages = cat.images?.length || 0;

      // En az 1 etiket almış görsel adedi (eski/yeni tüm etiketler dahil)
      const labeledImagesCount = cat.images?.filter(
        (img) => img.labels && img.labels.length > 0
      ).length || 0;

      // Toplam tamamlanan/girilen etiket adedi
      const totalLabelsCount = cat.images?.reduce(
        (acc, img) => acc + (img.labels?.length || 0),
        0
      ) || 0;

      // Bu kategoriye katkı vermiş benzersiz (unique) katılımcı sayısı
      const uniqueContributors = new Set(
        cat.images?.flatMap((img) => img.labels?.map((l) => l.userGoogleId) || [])
      ).size;

      return {
        id: cat.id,
        name: cat.name,
        description: cat.description,
        status: cat.status,
        totalImages,
        labeledImagesCount,
        totalLabelsCount,
        uniqueContributors,
        images: cat.images, // Ham veriyi korumak için
      };
    });

    return { success: true, data: formattedCategories };
  } catch (error) {
    console.error("Kategoriler çekilemedi:", error);
    return { success: false, data: [] };
  }
}

// 2. Yeni Kategori Ekleme (8. Madde: Açıklama ve Taslak/Yayın Durumu)
export async function createCategory({ name, description = "", status = "DRAFT" }) {
  try {
    const isAdmin = await checkAdminRole();
    if (!isAdmin) {
      return { success: false, error: "Bu işlem için yönetici yetkisi gereklidir." };
    }

    if (!name || name.trim() === "") {
      return { success: false, error: "Kategori adı boş olamaz." };
    }

    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        status: status === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
      },
    });

    revalidatePath("/dashboard");
    return { success: true, data: category };
  } catch (error) {
    console.error("Kategori ekleme hatası:", error);
    return { success: false, error: "Kategori oluşturulamadı." };
  }
}

// 3. Kategori Durumu Değiştirme (8. Madde: Taslak <-> Yayında)
export async function toggleCategoryStatus(categoryId, currentStatus) {
  try {
    const isAdmin = await checkAdminRole();
    if (!isAdmin) {
      return { success: false, error: "Yetkisiz işlem." };
    }

    const newStatus = currentStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const updated = await prisma.category.update({
      where: { id: categoryId },
      data: { status: newStatus },
    });

    revalidatePath("/dashboard");
    return { success: true, data: updated };
  } catch (error) {
    console.error("Kategori durumu değiştirilemedi:", error);
    return { success: false, error: "Durum güncellenemedi." };
  }
}

// 4. Resim ve Soru Ekleme
export async function createImageWithQuestion({ url, question, categoryId, status = "PUBLISHED" }) {
  try {
    const isAdmin = await checkAdminRole();
    if (!isAdmin) {
      return { success: false, error: "Bu işlem için yönetici yetkisi gereklidir." };
    }

    if (!url || !question || !categoryId) {
      return { success: false, error: "Tüm alanları doldurmanız gerekmektedir." };
    }

    const image = await prisma.image.create({
      data: {
        url: url.trim(),
        question: question.trim(),
        categoryId,
        status: status === "DRAFT" ? "DRAFT" : "PUBLISHED",
      },
    });

    revalidatePath("/dashboard");
    return { success: true, data: image };
  } catch (error) {
    console.error("Resim ekleme hatası:", error);
    return { success: false, error: "Resim eklenirken hata oluştu." };
  }
}

// =============================================================
// 4. MADDE: KULLANICI LİSTESİ, İSTATİSTİKLERİ VE ROL YÖNETİMİ
// =============================================================

export async function getSystemUsers() {
  try {
    const isAdmin = await checkAdminRole();
    if (!isAdmin) {
      return { success: false, error: "Bu işlem için yönetici yetkisi gereklidir." };
    }

    const users = await prisma.user.findMany({
      select: {
        googleId: true,
        username: true,
        avatarUrl: true,
        role: true,
        score: true,
        _count: { select: { labels: true } }, // Kullanıcının geçmiş/güncel tüm etiketleri
        createdAt: true,
      },
      orderBy: [
        { score: "desc" },
        { createdAt: "desc" },
      ],
    });

    return { success: true, data: users };
  } catch (error) {
    console.error("Kullanıcılar çekilemedi:", error);
    return { success: false, error: error.message };
  }
}

export async function updateUserRole(targetGoogleId, newRole) {
  try {
    const isAdmin = await checkAdminRole();
    if (!isAdmin) {
      return { success: false, error: "Yetkisiz işlem." };
    }

    await prisma.user.update({
      where: { googleId: targetGoogleId },
      data: { role: newRole },
    });

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Rol güncellenemedi:", error);
    return { success: false, error: error.message };
  }
}

// =============================================================
// 5. MADDE: DİNAMİK KURAL & YASAKLI KELİME MOTORU
// =============================================================

export async function getSystemRules() {
  try {
    const config = await prisma.systemConfig.findUnique({
      where: { key: "labeling_rules" },
    });

    const defaultRules = {
      minWords: 8,
      maxWords: 20,
      bannedWords: [],
    };

    return { success: true, data: config?.value || defaultRules };
  } catch (error) {
    console.error("Kurallar alınamadı:", error);
    return { success: false, error: error.message };
  }
}

export async function updateSystemRules(rules) {
  try {
    const isAdmin = await checkAdminRole();
    if (!isAdmin) {
      return { success: false, error: "Yetkisiz işlem." };
    }

    await prisma.systemConfig.upsert({
      where: { key: "labeling_rules" },
      update: { value: rules },
      create: { key: "labeling_rules", value: rules },
    });

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Kurallar kaydedilemedi:", error);
    return { success: false, error: error.message };
  }
}