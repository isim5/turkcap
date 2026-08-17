// src/components/OverviewSection.jsx
"use client";

import Link from "next/link";
import { 
  CheckCircle2, 
  Image as ImageIcon, 
  Award, 
  Flame, 
  ArrowUpRight, 
  PlayCircle, 
  Settings, 
  ClipboardEdit,
  Layers,
  Sparkles
} from "lucide-react";

export default function OverviewSection({ user, statsData }) {
  const { 
    categoryStats = [], 
    topUsers = [], 
    totalUserCompleted = 0,
    totalSystemCategories = categoryStats.length,
    totalSystemImages = categoryStats.reduce((acc, cat) => acc + (cat.totalImages || 0), 0)
  } = statsData || {};

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* 1. Üst Karşılama Kartı */}
      <div className="p-6 bg-card border border-border rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Sol: Avatar + Rumuz */}
        <div className="flex items-center gap-4">
          <Link href="/dashboard?tab=profile" className="shrink-0 group relative" title="Profili Düzenle">
            <img
              src={user?.avatarUrl || "/avatars/memoji-1.png"}
              alt="Profil Avatarı"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "/avatars/memoji-1.png";
              }}
              className="w-14 h-14 rounded-full border-2 border-primary object-cover group-hover:opacity-80 transition"
            />
          </Link>

          <div>
            <h2 className="text-xl font-bold tracking-tight">
              Hoş Geldin, {user?.username || "Değerli Katılımcı"} 👋
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              TÜRKCAP kültür veri setine katkıda bulunmaya devam et. İstediğin zaman bilgilerini güncelleyebilirsin!
            </p>
          </div>
        </div>

        {/* Sağ: Profili Düzenle & Anketi Düzenle Butonları + Seri */}
        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <Link
            href="/dashboard?tab=profile"
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-border bg-background hover:bg-accent text-foreground rounded-lg transition"
          >
            <Settings size={14} />
            <span>Profili Düzenle</span>
          </Link>

          <Link
            href="/dashboard?tab=survey"
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-primary text-primary-foreground hover:opacity-90 rounded-lg transition shadow-sm"
          >
            <ClipboardEdit size={14} />
            <span>Anketi Düzenle</span>
          </Link>

          <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 px-3 py-2 rounded-lg text-primary text-xs font-semibold">
            <Flame size={15} />
            <span>Seri Modu</span>
          </div>
        </div>

      </div>

      {/* 2. [5. MADDE] DİNAMİK İSTATİSTİK VE METRİK KARTLARI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* 1. Toplam Kategori Sayısı */}
        <div className="p-5 bg-card border border-border rounded-xl flex items-center gap-4">
          <div className="p-3 bg-primary/10 text-primary rounded-lg">
            <Layers size={22} />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Toplam Kategori</p>
            <h3 className="text-xl md:text-2xl font-bold mt-0.5">{totalSystemCategories} Adet</h3>
          </div>
        </div>

        {/* 2. Toplam Görsel Havuzu */}
        <div className="p-5 bg-card border border-border rounded-xl flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg">
            <ImageIcon size={22} />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Görsel Havuzu</p>
            <h3 className="text-xl md:text-2xl font-bold mt-0.5">{totalSystemImages} Görsel</h3>
          </div>
        </div>

        {/* 3. Kullanıcının Etiketlediği Görsel Sayısı */}
        <div className="p-5 bg-card border border-border rounded-xl flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg">
            <Sparkles size={22} />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Katkı Sağladığın</p>
            <h3 className="text-xl md:text-2xl font-bold mt-0.5">{totalUserCompleted} Adet</h3>
          </div>
        </div>

        {/* 4. Toplam Puan */}
        <div className="p-5 bg-card border border-border rounded-xl flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-lg">
            <Award size={22} />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Kazanılan Puan</p>
            <h3 className="text-xl md:text-2xl font-bold mt-0.5">{user?.score || 0} TP</h3>
          </div>
        </div>

      </div>

      {/* 3. ETİKETLEME MODÜLLERİ (KATEGORİ KARTLARI) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg">Veri Etiketleme Modülleri</h3>
          <span className="text-xs text-muted-foreground">Bir kategori seçip etiketlemeye başla</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categoryStats.length === 0 ? (
            <p className="text-sm text-muted-foreground col-span-full">Henüz aktif bir etiketleme kategorisi bulunmuyor.</p>
          ) : (
            categoryStats.map((cat) => (
              <Link
                key={cat.id}
                href={`/dashboard?tab=labeling&categoryId=${cat.id}`}
                className="p-5 bg-card border border-border rounded-xl space-y-4 hover:border-primary transition-all duration-200 group relative shadow-sm hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-base group-hover:text-primary transition-colors">
                      {cat.name}
                    </h4>
                    <PlayCircle size={20} className="text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {cat.completedImages} / {cat.totalImages} Görsel Tamamlandı
                  </p>
                </div>

                {/* İlerleme Çubuğu */}
                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>İlerleme</span>
                    <span className="text-primary">%{cat.progress}</span>
                  </div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-500 rounded-full"
                      style={{ width: `${cat.progress}%` }}
                    />
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* 4. Dinamik Liderlik Skor Tablosu */}
      <div className="p-6 bg-card border border-border rounded-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-base">Liderlik Skor Tablosu</h3>
            <p className="text-xs text-muted-foreground mt-0.5">En çok katkı sağlayan anonim kullanıcılar</p>
          </div>
          <button className="text-xs text-primary font-medium hover:underline flex items-center gap-1">
            Tümünü Gör <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="pb-3 font-medium">Sıra</th>
                <th className="pb-3 font-medium">Rumuz</th>
                <th className="pb-3 font-medium">Tamamlanan Görsel</th>
                <th className="pb-3 font-medium text-right">Toplam Puan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {topUsers.map((item, idx) => {
                const rank = idx + 1;
                const isCurrentUser = item.username === user?.username;

                return (
                  <tr
                    key={idx}
                    className={`hover:bg-accent/50 transition-colors ${isCurrentUser ? "bg-primary/5 font-semibold" : ""}`}
                  >
                    <td className="py-3">
                      <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                        rank === 1 ? "bg-amber-500/20 text-amber-600 dark:text-amber-400" :
                        rank === 2 ? "bg-slate-500/20 text-slate-600 dark:text-slate-400" :
                        rank === 3 ? "bg-amber-800/20 text-amber-900 dark:text-amber-600" : "text-muted-foreground"
                      }`}>
                        {rank}
                      </span>
                    </td>
                    <td className="py-3 flex items-center gap-2">
                      <span>{item.username}</span>
                      {isCurrentUser && (
                        <span className="text-[10px] bg-primary text-primary-foreground px-1.5 py-0.5 rounded font-normal">
                          Siz
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-muted-foreground">{item._count.labels} Adet</td>
                    <td className="py-3 text-right font-medium text-primary">{item.score} TP</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}