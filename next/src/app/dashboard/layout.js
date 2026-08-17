import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma"; // 1. Prisma eklendi
import Sidebar from "@/components/Sidebar";

export default async function DashboardLayout({ children }) {
  const session = await auth();

  // 1. Oturum kapalıysa ana giriş sayfasına yönlendir
  if (!session?.user) {
    redirect("/");
  }

  // 2. Kullanıcının rolünü veritabanından çek
  const user = await prisma.user.findUnique({
    where: { googleId: session.user.id },
    select: { role: true },
  });

  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-background text-foreground">
      {/* Sol Sade Menü (isAdmin prop'u aktarıldı) */}
      <Sidebar isAdmin={isAdmin} />

      {/* Ana Çalışma Alanı */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}