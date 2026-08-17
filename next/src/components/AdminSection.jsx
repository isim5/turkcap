// src/components/AdminSection.jsx
"use client";

import { useState, useEffect } from "react";
import { 
  createCategory, 
  createImageWithQuestion, 
  getCategories, 
  toggleCategoryStatus,
  getSystemUsers,
  updateUserRole,
  getSystemRules,
  updateSystemRules
} from "@/actions/adminActions";
import { 
  FolderPlus, 
  ImagePlus, 
  Eye, 
  EyeOff, 
  CheckCircle, 
  Clock, 
  Layers, 
  Download,
  AlertCircle,
  Users,
  Sliders,
  ShieldAlert
} from "lucide-react";

export default function AdminSection() {
  const [activeTab, setActiveTab] = useState("content"); // content, users, rules
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  
  // Kategori Formu
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [categoryStatus, setCategoryStatus] = useState("DRAFT");

  // Resim Formu
  const [selectedCategory, setSelectedCategory] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [question, setQuestion] = useState("");
  const [imageStatus, setImageStatus] = useState("PUBLISHED");

  // Kural Motoru Formu
  const [rules, setRules] = useState({ minWords: 8, maxWords: 20, bannedWords: [] });
  const [bannedInput, setBannedInput] = useState("");

  const [statusMessage, setStatusMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Verileri Yükleme (users sekmesine geçildiğinde hem kategorileri hem kullanıcıları yükler)
  const loadData = async () => {
    if (activeTab === "content") {
      const res = await getCategories();
      if (res?.success) {
        setCategories(res.data);
        if (res.data.length > 0 && !selectedCategory) {
          setSelectedCategory(res.data[0].id);
        }
      }
    } else if (activeTab === "users") {
      const [userRes, catRes] = await Promise.all([
        getSystemUsers(),
        getCategories(), // 4. Madde: Kategori istatistik tablosu için gereklidir
      ]);
      if (userRes?.success) setUsers(userRes.data);
      if (catRes?.success) setCategories(catRes.data);
    } else if (activeTab === "rules") {
      const res = await getSystemRules();
      if (res?.success) {
        setRules(res.data);
        setBannedInput(res.data.bannedWords?.join(", ") || "");
      }
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  // 1. Kategori Oluşturma
  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMessage(null);

    const res = await createCategory({
      name: categoryName,
      description: categoryDescription,
      status: categoryStatus,
    });

    setIsSubmitting(false);

    if (res?.success) {
      setStatusMessage({ 
        type: "success", 
        text: `Kategori (${categoryStatus === "DRAFT" ? "Taslak" : "Yayında"}) başarıyla eklendi.` 
      });
      setCategoryName("");
      setCategoryDescription("");
      loadData();
    } else {
      setStatusMessage({ type: "error", text: res?.error || "Kategori eklenemedi." });
    }
  };

  // 2. Kategori Durumu Değiştirme (Taslak <-> Yayında)
  const handleToggleStatus = async (catId, currentStatus) => {
    const res = await toggleCategoryStatus(catId, currentStatus);
    if (res?.success) {
      loadData();
    } else {
      setStatusMessage({ type: "error", text: res?.error || "Durum güncellenemedi." });
    }
  };

  // 3. Resim & Soru Ekleme
  const handleAddImage = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMessage(null);

    const res = await createImageWithQuestion({
      url: imageUrl,
      question,
      categoryId: selectedCategory,
      status: imageStatus,
    });

    setIsSubmitting(false);

    if (res?.success) {
      setStatusMessage({ type: "success", text: "Resim ve soru başarıyla yüklendi." });
      setImageUrl("");
      setQuestion("");
      loadData();
    } else {
      setStatusMessage({ type: "error", text: res?.error || "Resim yüklenemedi." });
    }
  };

  // 4. Kullanıcı Rol Değiştirme (4. Madde)
  const handleRoleChange = async (googleId, currentRole) => {
    const nextRole = currentRole === "ADMIN" ? "USER" : "ADMIN";
    const res = await updateUserRole(googleId, nextRole);
    if (res?.success) {
      setStatusMessage({ type: "success", text: "Kullanıcı yetkisi güncellendi." });
      loadData();
    } else {
      setStatusMessage({ type: "error", text: res?.error || "Yetki güncellenemedi." });
    }
  };

  // 5. Kural Kaydetme (5. Madde)
  const handleSaveRules = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMessage(null);

    const updated = {
      ...rules,
      bannedWords: bannedInput.split(",").map((w) => w.trim()).filter(Boolean),
    };
    const res = await updateSystemRules(updated);
    setIsSubmitting(false);

    if (res?.success) {
      setStatusMessage({ type: "success", text: "Doğrulama ve kelime kuralları güncellendi." });
    } else {
      setStatusMessage({ type: "error", text: res?.error || "Kurallar kaydedilemedi." });
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Üst Başlık & Sekmeler & Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-card border border-border rounded-2xl shadow-sm">
        <div>
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Layers className="text-primary" />
            <span>Yönetim Paneli</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            İçerikleri yönetin, kullanıcı yetkilerini düzenleyin ve kuralları ayarlayın.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Sekme Butonları */}
          <div className="flex p-1 bg-muted rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveTab("content")}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === "content" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              İçerik Yönetimi
            </button>
            <button
              onClick={() => setActiveTab("users")}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === "users" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              İstatistik & Kullanıcılar
            </button>
            <button
              onClick={() => setActiveTab("rules")}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === "rules" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Kural Motoru
            </button>
          </div>

          <a
            href="/api/export-jsonl"
            download
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-700 transition shadow-sm"
          >
            <Download size={14} />
            <span>JSONL İndir</span>
          </a>
        </div>
      </div>

      {/* Bildirim Mesajı */}
      {statusMessage && (
        <div className={`p-3.5 rounded-xl text-xs flex items-center gap-2 ${
          statusMessage.type === "success"
            ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
            : "bg-destructive/10 text-destructive border border-destructive/20"
        }`}>
          {statusMessage.type === "success" ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* ======================================================== */}
      {/* SEKME 1: KATEGORİ & GÖRSEL İÇERİK YÖNETİMİ               */}
      {/* ======================================================== */}
      {activeTab === "content" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* 1. Kategori Ekleme Formu */}
            <div className="p-5 border border-border rounded-2xl bg-card space-y-4 shadow-sm">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <FolderPlus size={16} className="text-primary" />
                <span>1. Yeni Kategori Oluştur</span>
              </h3>

              <form onSubmit={handleCreateCategory} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Kategori Adı</label>
                  <input
                    type="text"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    placeholder="Örn: Doğa Manzaraları"
                    className="w-full p-2.5 border border-input rounded-xl text-xs bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Açıklama (İsteğe Bağlı)</label>
                  <textarea
                    rows={2}
                    value={categoryDescription}
                    onChange={(e) => setCategoryDescription(e.target.value)}
                    placeholder="Kategori hakkında kısa bilgi..."
                    className="w-full p-2.5 border border-input rounded-xl text-xs bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Başlangıç Durumu</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setCategoryStatus("DRAFT")}
                      className={`p-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition ${
                        categoryStatus === "DRAFT"
                          ? "border-amber-500 bg-amber-500/10 text-amber-600 ring-1 ring-amber-500"
                          : "border-border text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      <Clock size={13} />
                      <span>Taslak (Gizli)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCategoryStatus("PUBLISHED")}
                      className={`p-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition ${
                        categoryStatus === "PUBLISHED"
                          ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500"
                          : "border-border text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      <CheckCircle size={13} />
                      <span>Yayında (Açık)</span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 bg-primary text-primary-foreground rounded-xl text-xs font-semibold hover:opacity-90 transition disabled:opacity-50 mt-1"
                >
                  {isSubmitting ? "Kaydediliyor..." : "Kategori Ekle"}
                </button>
              </form>
            </div>

            {/* 2. Resim ve Soru Ekleme Formu */}
            <div className="p-5 border border-border rounded-2xl bg-card space-y-4 shadow-sm">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <ImagePlus size={16} className="text-primary" />
                <span>2. Resim ve Soru Ekle</span>
              </h3>

              <form onSubmit={handleAddImage} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Hedef Kategori</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full p-2.5 border border-input rounded-xl text-xs bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  >
                    <option value="">Kategori Seçin</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name} {cat.status === "DRAFT" ? "(Taslak)" : "(Yayında)"}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Görsel URL</label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full p-2.5 border border-input rounded-xl text-xs bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Görsel Sorusu</label>
                  <textarea
                    rows={2}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Bu görselde ne görüyorsunuz?"
                    className="w-full p-2.5 border border-input rounded-xl text-xs bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition disabled:opacity-50 mt-1"
                >
                  {isSubmitting ? "Yükleniyor..." : "Resim & Soru Yükle"}
                </button>
              </form>
            </div>

          </div>

          {/* Kategori Yayın Durum Tablosu */}
          <div className="p-5 border border-border rounded-2xl bg-card space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Mevcut Kategoriler & Yayın Durumları</h3>
              <span className="text-xs text-muted-foreground">{categories.length} Adet</span>
            </div>

            <div className="space-y-2.5">
              {categories.map((cat) => {
                const isDraft = cat.status === "DRAFT";
                const totalImg = cat.totalImages ?? (cat.images?.length || 0);

                return (
                  <div
                    key={cat.id}
                    className="p-3.5 rounded-xl border border-border bg-background flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-foreground">{cat.name}</span>
                        {isDraft ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20 flex items-center gap-1">
                            <Clock size={10} /> Taslak
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center gap-1">
                            <CheckCircle size={10} /> Yayında
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {totalImg} Görsel yüklü
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleStatus(cat.id, cat.status)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition ${
                        isDraft
                          ? "bg-emerald-600 text-white hover:bg-emerald-700 border-emerald-600"
                          : "bg-amber-600 text-white hover:bg-amber-700 border-amber-600"
                      }`}
                    >
                      {isDraft ? <Eye size={13} /> : <EyeOff size={13} />}
                      <span>{isDraft ? "Yayına Al" : "Taslağa Çek"}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* SEKME 2: 4. MADDE (KATEGORİ İSTATİSTİK & KULLANICI ROLLERİ) */}
      {/* ======================================================== */}
      {activeTab === "users" && (
        <div className="space-y-6">
          
          {/* 1. Kategori & Görsel İstatistik Tablosu */}
          <div className="p-5 bg-card border border-border rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Layers size={16} className="text-primary" />
                  <span>Kategori Bazlı İlerleme ve Katkı Tablosu</span>
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Her kategorideki toplam görsel, etiketlenen adet ve katkı sağlayan kişi sayısı.
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 bg-muted rounded-lg">
                {categories.length} Kategori
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground pb-2">
                    <th className="pb-2 font-medium">Kategori Adı</th>
                    <th className="pb-2 font-medium">Durum</th>
                    <th className="pb-2 font-medium">Toplam Görsel</th>
                    <th className="pb-2 font-medium">Etiketlenen</th>
                    <th className="pb-2 font-medium">İlerleme Oranı</th>
                    <th className="pb-2 text-right font-medium">Katkı Veren Kişi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {categories.map((cat) => {
                    const totalImg = cat.totalImages ?? (cat.images?.length || 0);
                    const labeledImg = cat.labeledImagesCount ?? 0;
                    const percentage = totalImg > 0 ? Math.round((labeledImg / totalImg) * 100) : 0;
                    const contributors = cat.uniqueContributors ?? 0;

                    return (
                      <tr key={cat.id} className="hover:bg-accent/40 transition-colors">
                        <td className="py-3 font-semibold text-foreground">{cat.name}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            cat.status === "PUBLISHED" ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"
                          }`}>
                            {cat.status === "PUBLISHED" ? "Yayında" : "Taslak"}
                          </span>
                        </td>
                        <td className="py-3 text-muted-foreground">{totalImg} Görsel</td>
                        <td className="py-3 text-foreground font-medium">{labeledImg} Görsel</td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-16 bg-muted h-1.5 rounded-full overflow-hidden">
                              <div className="bg-primary h-full rounded-full" style={{ width: `${percentage}%` }} />
                            </div>
                            <span className="font-semibold text-[11px]">%{percentage}</span>
                          </div>
                        </td>
                        <td className="py-3 text-right font-bold text-primary">
                          {contributors} Katılımcı
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2. Kullanıcı Katkı ve Rol Yönetim Tablosu */}
          <div className="p-5 bg-card border border-border rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Users size={16} className="text-primary" />
                  <span>Kullanıcı Katkı Sıralaması & Yetki Yönetimi</span>
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Katılımcıların etiket sayılarını inceleyin ve rollerini (USER ↔ ADMIN) değiştirin.
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 bg-muted rounded-lg">
                {users.length} Kullanıcı
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground pb-2">
                    <th className="pb-2 font-medium">Sıra / Kullanıcı</th>
                    <th className="pb-2 font-medium">Tamamlanan Etiket</th>
                    <th className="pb-2 font-medium">Toplam Skor</th>
                    <th className="pb-2 font-medium">Mevcut Rol</th>
                    <th className="pb-2 text-right font-medium">Yetki Değiştir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((u, idx) => (
                    <tr key={u.googleId} className="hover:bg-accent/40 transition-colors">
                      <td className="py-3 font-semibold flex items-center gap-2.5">
                        <span className="text-muted-foreground w-4 text-center font-bold">{idx + 1}</span>
                        <img src={u.avatarUrl || "/avatars/memoji-1.png"} className="w-7 h-7 rounded-full border object-cover" />
                        <span>{u.username || "İsimsiz Katılımcı"}</span>
                      </td>
                      <td className="py-3 text-muted-foreground font-medium">{u._count?.labels || 0} Adet</td>
                      <td className="py-3 font-bold text-primary">{u.score} TP</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.role === "ADMIN" ? "bg-amber-500/10 text-amber-600 border border-amber-500/20" : "bg-muted text-muted-foreground"
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleRoleChange(u.googleId, u.role)}
                          className="px-2.5 py-1 border border-border rounded-lg hover:bg-muted font-semibold text-[11px] transition"
                        >
                          {u.role === "ADMIN" ? "Normal Üye Yap" : "Admin Yetkisi Ver"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* SEKME 3: 5. MADDE (DİNAMİK KURAL MOTORU)                 */}
      {/* ======================================================== */}
      {activeTab === "rules" && (
        <form onSubmit={handleSaveRules} className="p-6 bg-card border border-border rounded-2xl shadow-sm space-y-5">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Sliders className="text-primary" />
            <div>
              <h3 className="text-sm font-bold text-foreground">5. Dinamik Doğrulama & Filtreleme Kuralları</h3>
              <p className="text-xs text-muted-foreground">Etiketleme formundaki kelime sınırlarını ve yasaklı kelimeleri kod değiştirmeden ayarlayın.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Minimum Kelime Sayısı Sınırı</label>
              <input
                type="number"
                value={rules.minWords}
                onChange={(e) => setRules({ ...rules, minWords: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-input bg-background text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Maksimum Kelime Sayısı Sınırı</label>
              <input
                type="number"
                value={rules.maxWords}
                onChange={(e) => setRules({ ...rules, maxWords: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-input bg-background text-xs"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold flex items-center gap-1.5 text-destructive">
              <ShieldAlert size={14} /> Yasaklı / İstenmeyen Kelimeler (Virgülle ayırarak yazın)
            </label>
            <textarea
              rows={3}
              value={bannedInput}
              onChange={(e) => setBannedInput(e.target.value)}
              placeholder="reklam, argo1, spam, alakasız..."
              className="w-full p-3 rounded-xl border border-input bg-background text-xs leading-relaxed"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 bg-primary text-primary-foreground font-semibold rounded-xl text-xs hover:opacity-90 transition disabled:opacity-50"
          >
            {isSubmitting ? "Kaydediliyor..." : "Kuralları Canlıya Al"}
          </button>
        </form>
      )}

    </div>
  );
}