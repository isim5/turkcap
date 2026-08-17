import { auth, signIn } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  ImageIcon, 
  BrainCircuit, 
  BarChart3, 
  ChevronRight, 
  CheckCircle2, 
  Info, 
  ShieldCheck, 
  HelpCircle,
  Layers,
  Users,
  Sparkles
} from "lucide-react";

export default async function HomePage() {
  const session = await auth();

  // 5. MADDE: VERİTABANINDAN ANLIK İSTATİSTİKLERİ ÇEKME
  const [totalCategories, totalImages, totalLabels, totalUsers] = await Promise.all([
    prisma.category.count(),
    prisma.image.count(),
    prisma.label.count({ where: { status: "COMPLETED" } }),
    prisma.user.count(),
  ]);

  async function handleSignIn() {
    "use server";
    await signIn("google");
  }

  return (
    <div className="space-y-20 pb-16">
      
      {/* HERO BÖLÜMÜ */}
      <section className="container mx-auto px-4 pt-16 md:pt-24 text-center max-w-4xl space-y-6">
        <div className="inline-flex items-center gap-2 border border-border px-3 py-1 rounded-full bg-secondary/50 text-xs text-muted-foreground">
          <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
          <span>Türk Kültürüne Duyarlı Veri Seti Toplama Platformu</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
          Görsel Verileri <span className="text-primary">Kültürel Bağlamla</span> Zenginleştirin
        </h1>

        <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          TurkCap, yapay zeka ve görsel veri setlerinin yerel kültür öğeleriyle doğru şekilde 
          etiketlenmesini sağlayan akademik bir araştırma platformudur.
        </p>

        <div className="pt-4 flex justify-center">
          <form action={handleSignIn}>
            <Button size="lg" className="gap-2 text-base px-8 py-6 shadow-md hover:shadow-lg transition">
              Katıl ve Etiketlemeye Başla
              <ChevronRight className="w-5 h-5" />
            </Button>
          </form>
        </div>
      </section>

      {/* 5. MADDE: DİNAMİK İSTATİSTİK KARTLARI */}
      <section className="container mx-auto px-4 max-w-5xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          
          {/* 1. Kategori Sayısı */}
          <div className="p-5 rounded-2xl border border-border bg-card/80 backdrop-blur-sm space-y-2 text-center">
            <div className="w-10 h-10 mx-auto rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">
                {totalCategories}
              </h3>
              <p className="text-xs text-muted-foreground font-medium mt-0.5">Aktif Kategori</p>
            </div>
          </div>

          {/* 2. Toplam Görsel Havuzu */}
          <div className="p-5 rounded-2xl border border-border bg-card/80 backdrop-blur-sm space-y-2 text-center">
            <div className="w-10 h-10 mx-auto rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">
                {totalImages}
              </h3>
              <p className="text-xs text-muted-foreground font-medium mt-0.5">Toplam Görsel</p>
            </div>
          </div>

          {/* 3. Tamamlanan Etiket Sayısı */}
          <div className="p-5 rounded-2xl border border-border bg-card/80 backdrop-blur-sm space-y-2 text-center">
            <div className="w-10 h-10 mx-auto rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">
                {totalLabels}
              </h3>
              <p className="text-xs text-muted-foreground font-medium mt-0.5">Tamamlanan Etiket</p>
            </div>
          </div>

          {/* 4. Katılımcı Sayısı */}
          <div className="p-5 rounded-2xl border border-border bg-card/80 backdrop-blur-sm space-y-2 text-center">
            <div className="w-10 h-10 mx-auto rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">
                {totalUsers}
              </h3>
              <p className="text-xs text-muted-foreground font-medium mt-0.5">Gönüllü Katılımcı</p>
            </div>
          </div>

        </div>
      </section>

      {/* HAKKIMIZDA & PROJE TANITIMI */}
      <section id="proje-hakkinda" className="container mx-auto px-4 max-w-5xl scroll-mt-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          <Card className="border-border bg-card">
            <CardHeader>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-2">
                <Info className="w-5 h-5" />
              </div>
              <CardTitle className="text-xl">Proje Hakkında</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground text-sm leading-relaxed space-y-3">
              <p>
                TurkCap projesi, yapay zeka modellerinin yerel ve kültürel öğeleri doğru tanımasını sağlamak amacıyla geliştirilmiş açık bir veri etiketleme çalışmasıdır.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardHeader>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-2">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <CardTitle className="text-xl">Biz Kimiz?</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground text-sm leading-relaxed space-y-3">
              <p>
                Üye araştırmacılarımız ve üniversite öğrencilerimizle birlikte yerel kültür veri setleri oluşturuyoruz.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ÖZELLİKLER (NASIL ÇALIŞIR) */}
      <section id="nasil-calisir" className="container mx-auto px-4 max-w-5xl scroll-mt-20">
        <div className="text-center mb-12 space-y-2">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Sistem Nasıl Çalışır?</h2>
          <p className="text-muted-foreground text-sm">Üç adımda katkı sağlayın ve verilerin doğrulanmasına yardımcı olun.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl border border-border bg-card/50 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-secondary flex items-center justify-center text-primary">
              <ImageIcon className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-lg">1. Görsel İnceleme</h3>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Ekrana gelen görsellerdeki nesneleri ve kültürel ögeleri tanımlayın.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-border bg-card/50 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-secondary flex items-center justify-center text-primary">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-lg">2. Etiket & Açıklama</h3>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Doğru anahtar kelimeleri ve detaylı açıklamaları sisteme girin.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-border bg-card/50 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-secondary flex items-center justify-center text-primary">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-lg">3. Puan & Doğrulama</h3>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Doğruluk onaylandıkça skor kazanın ve liderlik tablosunda yükselin.
            </p>
          </div>
        </div>
      </section>

      {/* SSS */}
      <section id="sss" className="container mx-auto px-4 max-w-3xl scroll-mt-20">
        <div className="flex items-center gap-2 justify-center mb-8">
          <HelpCircle className="w-5 h-5 text-primary" />
          <h2 className="text-2xl font-bold tracking-tight">Sıkça Sorulan Sorular</h2>
        </div>

        <div className="space-y-4">
          <Card className="border-border bg-card">
            <CardHeader className="py-4">
              <CardTitle className="text-base font-semibold">Katılmak için ücret ödemem gerekiyor mu?</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground text-sm pt-0">
              Hayır, platform tamamen açık akademik bir araştırma projesidir. Gönüllü olarak katkı sağlayabilirsiniz.
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardHeader className="py-4">
              <CardTitle className="text-base font-semibold">Kişisel verilerim nasıl korunuyor?</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground text-sm pt-0">
              Google ile giriş yapılarak yalnızca benzersiz bir ID tutulur. E-posta veya ad-soyad gibi bilgiler etiketleme verileriyle eşleştirilmez.
            </CardContent>
          </Card>
        </div>
      </section>

    </div>
  );
}