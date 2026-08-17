// src/app/dashboard/page.js
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import SurveyForm from "@/components/SurveyForm";
import OverviewSection from "@/components/OverviewSection";
import ProfileSetupModal from "@/components/ProfileSetupModal";
import LabelingInterface from "@/components/LabelingInterface";
import AdminSection from "@/components/AdminSection";
import { getCategoryImagesWithLabels } from "@/actions/labelActions";
import { getOverviewStats } from "@/actions/overviewActions";

export default async function DashboardPage({ searchParams }) {
  const session = await auth();

  // 1. Kullanıcıyı, profilini, rolünü ve ANKET DURUMUNU çek
  const user = await prisma.user.findUnique({
    where: { googleId: session?.user?.id },
    select: { 
      username: true, 
      avatarUrl: true, 
      role: true, 
      score: true,
      surveyResponse: true, // Anket cevabı ilişkisi
    },
  });

  // AŞAMA 1: Profil kurulumu (Rumuz / Memoji) eksikse modalı aç
  if (!user?.username || !user?.avatarUrl) {
    return (
      <div className="flex justify-center items-center min-h-[500px]">
        <ProfileSetupModal />
      </div>
    );
  }

  // AŞAMA 2: [1. MADDE] Anketi doldurmayanı zorunlu kilitleme
  const hasCompletedSurvey = !!user.surveyResponse;

  if (!hasCompletedSurvey) {
    return (
      <div className="w-full py-4">
        <SurveyForm initialAnswers={{}} />
      </div>
    );
  }

  const params = await searchParams;
  const activeTab = params?.tab || "overview";
  const selectedCategoryId = params?.categoryId;

  // 3. Dinamik Admin Kontrolü
  const isAdmin = user?.role === "ADMIN";

  // 4. Etiketleme Verilerini Getir
  let labelingData = [];
  if (activeTab === "labeling") {
    let targetCategoryId = selectedCategoryId;
    if (!targetCategoryId) {
      const firstCategory = await prisma.category.findFirst({ select: { id: true } });
      targetCategoryId = firstCategory?.id;
    }

    if (targetCategoryId) {
      const res = await getCategoryImagesWithLabels(targetCategoryId, session?.user?.id);
      if (res?.success) {
        labelingData = res.data;
      }
    }
  }

  // 5. Genel Bakış İstatistiklerini Getir
  let overviewStats = null;
  if (activeTab === "overview") {
    const res = await getOverviewStats(session?.user?.id);
    if (res?.success) {
      overviewStats = res.data;
    }
  }

  return (
    <div className="w-full">
      {/* 1. Genel Bakış */}
      {activeTab === "overview" && <OverviewSection user={user} statsData={overviewStats} />}
      
      {/* 2. Demografik Anket (Kayıtlı cevapları getirir, kullanıcı güncelleyebilir) */}
      {activeTab === "survey" && (
        <SurveyForm initialAnswers={user.surveyResponse?.answers || {}} />
      )}

      {/* 3. Profil Düzenleme Sekmesi (Profili Düzenle butonu burayı açar) */}
      {activeTab === "profile" && (
        <div className="w-full flex justify-center items-center py-6">
          <ProfileSetupModal />
        </div>
      )}
      
      {/* 4. Veri Etiketleme */}
      {activeTab === "labeling" && (
        <div className="p-4 max-w-4xl mx-auto space-y-4">
          <LabelingInterface images={labelingData} userGoogleId={session?.user?.id} />
        </div>
      )}
      
      {/* 5. Yönetici Paneli */}
      {activeTab === "admin" && isAdmin && <AdminSection />}

      {/* 6. İstatistikler */}
      {activeTab === "stats" && (
        <div className="p-6 bg-card rounded-lg border max-w-4xl mx-auto space-y-2">
          <h2 className="text-xl font-bold">Detaylı İstatistikler</h2>
        </div>
      )}
    </div>
  );
}