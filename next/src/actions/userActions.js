"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function saveProfile({ username, avatarUrl }) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return { success: false, error: "Oturum açmanız gerekiyor." };
    }

    const googleId = session.user.id;

    // 1. Rumuzun başkası tarafından alınıp alınmadığını kontrol et
    const existingUsername = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUsername && existingUsername.googleId !== googleId) {
      return { success: false, error: "Bu rumuz zaten kullanılıyor. Başka bir tane seçin." };
    }

    // 2. Kullanıcının rumuz ve avatarını kaydet
    await prisma.user.update({
      where: { googleId },
      data: {
        username: username.trim(),
        avatarUrl,
      },
    });

    // Dashboard sayfasını yenileyerek yapbozun anket parçasına geçmesini sağla
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    console.error("Profil kaydetme hatası:", error);
    return { success: false, error: "Profil kaydedilirken bir hata oluştu." };
  }
}