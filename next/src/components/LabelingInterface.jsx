// src/components/LabelingInterface.jsx
"use client";

import { useState } from "react";
import { saveOrUpdateLabel } from "@/actions/labelActions";
import { 
  CheckCircle2, 
  Clock, 
  ArrowLeft, 
  Sparkles, 
  Tag, 
  LayoutGrid, 
  ChevronLeft, 
  ChevronRight,
  ArrowRight
} from "lucide-react";

export default function LabelingInterface({ images = [], userGoogleId }) {
  // Seçilen resim index'i (null ise tüm görsellerin sıralandığı kart listesi açılır)
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);

  // Form State'leri
  const [description, setDescription] = useState("");
  const [keywords, setKeywords] = useState(["", "", ""]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Bir karta tıklandığında formu hazırla
  const handleOpenForm = (index) => {
    const targetImage = images[index];
    setSelectedImageIndex(index);
    setErrorMessage("");

    const existingLabel = targetImage?.labels?.[0] || targetImage?.userLabel;
    if (existingLabel) {
      setDescription(existingLabel.description || "");
      setKeywords(existingLabel.keywords?.length === 3 ? existingLabel.keywords : ["", "", ""]);
    } else {
      setDescription("");
      setKeywords(["", "", ""]);
    }
  };

  // Aktif görsel
  const currentImage = selectedImageIndex !== null ? images[selectedImageIndex] : null;

  // Kelime sayısı hesabı
  const wordCount = description.trim() === "" ? 0 : description.trim().split(/\s+/).filter(Boolean).length;
  const isWordCountValid = wordCount >= 8 && wordCount <= 20;

  // İlerleme hesabı
  const completedCount = images.filter((img) => (img.labels && img.labels.length > 0) || img.userLabel).length;
  const progressPercentage = Math.round((completedCount / images.length) * 100) || 0;

  const handleKeywordChange = (index, value) => {
    const updated = [...keywords];
    updated[index] = value;
    setKeywords(updated);
  };

  const handleSaveForm = async (nextAction = "stay") => {
    setErrorMessage("");

    if (!isWordCountValid) {
      setErrorMessage("Açıklama cümlesi 8 ile 20 kelime arasında olmalıdır.");
      return;
    }
    if (keywords.some((k) => k.trim() === "")) {
      setErrorMessage("Lütfen 3 adet anahtar kelimenin tümünü doldurun.");
      return;
    }

    setIsSubmitting(true);
    const res = await saveOrUpdateLabel(
      {
        imageId: currentImage.id,
        description,
        keywords,
      },
      userGoogleId
    );
    setIsSubmitting(false);

    if (!res?.success) {
      setErrorMessage(res?.error || "Kaydedilemedi.");
      return;
    }

    // Lokal güncelleme
    currentImage.labels = [{ description, keywords }];
    currentImage.userLabel = { description, keywords };

    if (nextAction === "next" && selectedImageIndex < images.length - 1) {
      handleOpenForm(selectedImageIndex + 1);
    } else if (nextAction === "list") {
      setSelectedImageIndex(null);
    }
  };

  if (!images || images.length === 0) {
    return (
      <div className="p-8 text-center bg-card border border-border rounded-2xl">
        Bu kategoride gösterilecek görsel bulunamadı.
      </div>
    );
  }

  // ==========================================
  // GÖRÜNÜM 1: BÜYÜK RESİM VE ETİKETLEME FORMU
  // ==========================================
  if (selectedImageIndex !== null) {
    const isCompleted = !!(currentImage.labels?.[0] || currentImage.userLabel);

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* Üst Navigasyon Çubuğu */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSelectedImageIndex(null)}
            className="flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-xl bg-card border border-border hover:bg-accent transition"
          >
            <ArrowLeft size={16} />
            <span>Tüm Görsellere Dön</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <span>Görsel {selectedImageIndex + 1} / {images.length}</span>
          </div>
        </div>

        {/* Form Kartı */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-6">
          
          {/* Büyük Resim */}
          <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-muted border border-border">
            <img
              src={currentImage.url || currentImage.imageUrl}
              alt="Etiketlenecek Görsel"
              className="w-full h-full object-contain"
            />
            {isCompleted && (
              <span className="absolute top-3 right-3 bg-emerald-600/95 text-white text-xs font-semibold px-3 py-1 rounded-full shadow backdrop-blur-sm">
                ✓ Etiketlendi (Düzenleme Modu)
              </span>
            )}
          </div>

          {/* Soru */}
          {currentImage.question && (
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20">
              <p className="text-xs font-bold text-primary uppercase tracking-wider mb-1">Soru</p>
              <p className="text-sm font-medium text-foreground">{currentImage.question}</p>
            </div>
          )}

          {/* Açıklama */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <label className="text-foreground">Görsel Açıklama Cümlesi</label>
              <span className={isWordCountValid ? "text-emerald-600" : "text-destructive"}>
                {wordCount} / 8-20 Kelime
              </span>
            </div>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Görseli ve nesneleri açıklayan 8-20 kelimelik bir cümle yazın..."
              className="w-full p-3 border border-input rounded-xl bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* 3 Anahtar Kelime */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Tag size={14} /> 3 Adet Anahtar Kelime
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {keywords.map((kw, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={kw}
                  onChange={(e) => handleKeywordChange(idx, e.target.value)}
                  placeholder={`Kelime ${idx + 1}`}
                  className="p-2.5 border border-input rounded-xl bg-background text-xs sm:text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ))}
            </div>
          </div>

          {/* Hata */}
          {errorMessage && (
            <div className="p-3 text-xs text-destructive bg-destructive/10 rounded-xl border border-destructive/20">
              {errorMessage}
            </div>
          )}

          {/* Aksiyon Butonları */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleOpenForm(selectedImageIndex - 1)}
                disabled={selectedImageIndex === 0 || isSubmitting}
                className="p-2.5 border border-border rounded-xl disabled:opacity-40 hover:bg-accent text-xs font-semibold flex items-center gap-1"
              >
                <ChevronLeft size={16} /> Önceki
              </button>
              <button
                type="button"
                onClick={() => handleOpenForm(selectedImageIndex + 1)}
                disabled={selectedImageIndex === images.length - 1 || isSubmitting}
                className="p-2.5 border border-border rounded-xl disabled:opacity-40 hover:bg-accent text-xs font-semibold flex items-center gap-1"
              >
                Sonraki <ChevronRight size={16} />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleSaveForm("list")}
                disabled={isSubmitting}
                className="px-4 py-2.5 border border-border rounded-xl hover:bg-accent text-xs font-semibold transition"
              >
                Kaydet & Listeye Dön
              </button>
              <button
                type="button"
                onClick={() => handleSaveForm("next")}
                disabled={isSubmitting}
                className="px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-xs font-semibold hover:opacity-90 transition flex items-center gap-1.5 shadow-sm"
              >
                <Sparkles size={14} />
                <span>{isSubmitting ? "Kaydediliyor..." : "Kaydet & Sonrakine Geç"}</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    );
  }

  // ==========================================
  // GÖRÜNÜM 2: TÜM GÖRSELLERİN SIRALANDIĞI KART DÜZENİ
  // ==========================================
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* İlerleme ve Bilgi Barı */}
      <div className="p-5 rounded-2xl bg-card border border-border flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <h3 className="text-lg font-bold tracking-tight text-foreground flex items-center gap-2">
            <LayoutGrid size={20} className="text-primary" />
            <span>Kategori Görselleri ({images.length} Adet)</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Dilediğiniz görselin üzerine tıklayarak etiketleyebilir veya mevcut etiketini düzenleyebilirsiniz.
          </p>
        </div>

        <div className="w-full md:w-64 space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span>Genel İlerleme</span>
            <span className="text-primary">%{progressPercentage} ({completedCount}/{images.length})</span>
          </div>
          <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
            <div
              className="bg-primary h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Kart Izgarası */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {images.map((img, idx) => {
          const userLabel = img.labels?.[0] || img.userLabel;
          const isCompleted = !!userLabel;

          return (
            <div
              key={img.id || idx}
              onClick={() => handleOpenForm(idx)}
              className="group relative rounded-2xl overflow-hidden border border-border bg-card hover:border-primary transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between cursor-pointer"
            >
              {/* Kart Görsel Alanı */}
              <div className="relative aspect-video w-full overflow-hidden bg-muted/40">
                <img
                  src={img.url || img.imageUrl}
                  alt={`Görsel ${idx + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Rozet */}
                <div className="absolute top-3 left-3">
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500 text-white backdrop-blur-md shadow">
                      <CheckCircle2 size={12} />
                      Etiketlendi
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-500 text-white backdrop-blur-md shadow">
                      <Clock size={12} />
                      Etiket Bekliyor
                    </span>
                  )}
                </div>

                <div className="absolute top-3 right-3 text-[11px] font-semibold text-white/90 bg-black/60 px-2 py-0.5 rounded-md">
                  #{idx + 1}
                </div>
              </div>

              {/* Kart Açıklama ve Detay Alanı */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                    {img.question || `Görsel #${idx + 1}`}
                  </h4>

                  {isCompleted ? (
                    <p className="text-xs text-muted-foreground line-clamp-2 italic leading-relaxed">
                      "{userLabel.description}"
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground/70">
                      Bu görsel henüz etiketlenmedi. Tanımlamak için tıklayın.
                    </p>
                  )}
                </div>

                {/* Alt Kısım */}
                <div className="space-y-3 pt-2 border-t border-border/60">
                  {userLabel?.keywords && userLabel.keywords.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {userLabel.keywords.map((kw, kIdx) => (
                        <span
                          key={kIdx}
                          className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20"
                        >
                          <Tag size={10} />
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-semibold text-primary group-hover:underline flex items-center gap-1">
                      {isCompleted ? "Etiketi Düzenle" : "Hemen Etiketle"}
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>

              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}