// src/actions/surveyActions.js
"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache"; // 👈 Eklendi

export async function saveSurveyAnswers(answersData) {
  // 1. Güvenlik Kontrolü: Oturum açılmış mı?
  const session = await auth();

  const googleId = session?.user?.googleId || session?.user?.id;

  if (!googleId) {
    return {
      success: false,
      error: "Kullanıcı kimliği (Google ID) doğrulanamadı. Lütfen tekrar giriş yapın.",
    };
  }

  try {
    // 2. User tablosunda kaydı garantiye alıyoruz
    await prisma.user.upsert({
      where: { googleId: googleId },
      update: {},
      create: { googleId: googleId },
    });

    // 3. SurveyResponse kaydını JSON olarak yazıyoruz
    await prisma.surveyResponse.upsert({
      where: {
        userGoogleId: googleId,
      },
      update: {
        answers: answersData,
      },
      create: {
        userGoogleId: googleId,
        answers: answersData,
      },
    });

    // 4. Sayfayı yenileyerek kilit ekranını kaldırıp dashboard'ı açtırıyoruz
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    console.error("Anket kaydedilirken veritabanı hatası oluştu:", error);
    return {
      success: false,
      error: "Veritabanına kaydedilemedi: " + error.message,
    };
  }
}