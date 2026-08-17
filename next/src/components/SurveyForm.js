// src/components/SurveyForm.js
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation"; // 👈 1. BURAYI EKLEYİN
import { DEMOGRAPHIC_QUESTIONS } from "@/config/surveyQuestions";
import { saveSurveyAnswers } from "@/actions/surveyActions";

const LIKERT_SKILL_ROWS = [
  { key: "general", label: "Genel Kullanım" },
  { key: "dailySpeak", label: "Günlük dilde konuşma" },
  { key: "dailyListen", label: "Günlük dilde dinleme" },
  { key: "formalSpeak", label: "Resmi durumlarda konuşma" },
  { key: "formalListen", label: "Resmi durumlarda dinleme" },
  { key: "reading", label: "Okuma" },
  { key: "writing", label: "Yazma" },
];

export default function SurveyForm({ initialAnswers = {} }) {
  const router = useRouter(); // 👈 2. ROUTER TANIMINI EKLEYİN
  const [answers, setAnswers] = useState(initialAnswers);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);

  const activeQuestions = DEMOGRAPHIC_QUESTIONS.filter(
    (q) => !q.condition || q.condition(answers)
  );

  const currentQuestion = activeQuestions[currentStepIndex];
  const isLastStep = currentStepIndex === activeQuestions.length - 1;

  // 1. Tekli Seçim
  const handleSingleChoiceSelect = async (questionId, selectedOption) => {
    const updatedAnswers = { ...answers, [questionId]: selectedOption };
    setAnswers(updatedAnswers);

    if (!isLastStep) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      await handleSubmit(updatedAnswers);
    }
  };

  // 2. Çoklu Seçim
  const handleMultipleChoiceToggle = (questionId, option) => {
    const currentSelected = answers[questionId] || [];
    let updatedList;

    if (currentSelected.includes(option)) {
      updatedList = currentSelected.filter((item) => item !== option);
    } else {
      updatedList = [...currentSelected, option];
    }

    setAnswers({ ...answers, [questionId]: updatedList });
  };

  // 3. Genel Alt Anahtar / Sayı Girişleri
  const handleInputChange = (questionId, value, subKey = null) => {
    if (subKey) {
      setAnswers((prev) => ({
        ...prev,
        [questionId]: {
          ...(prev[questionId] || {}),
          [subKey]: value,
        },
      }));
    } else {
      setAnswers((prev) => ({
        ...prev,
        [questionId]: value,
      }));
    }
  };

  // 4. Likert Dil Matrisi Değişimi
  const handleLikertMatrixChange = (questionId, lang, skillKey, score) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] || {}),
        [lang]: {
          ...((prev[questionId] || {})[lang] || {}),
          [skillKey]: score,
        },
      },
    }));
  };

  const handleNextOrSubmit = async () => {
    if (!isLastStep) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      await handleSubmit(answers);
    }
  };

  const handleSubmit = async (finalAnswers) => {
    setLoading(true);
    const result = await saveSurveyAnswers(finalAnswers || answers);
    setLoading(false);

    if (result?.success) {
      setCompleted(true);
      setTimeout(() => {
        router.push("/dashboard?tab=overview");
        router.refresh(); // Sayfayı yenileyerek kilit ekranının anında kalkmasını sağlar
      }, 1500);
    } else {
      alert("Hata: " + (result?.error || "Kayıt sırasında bir problem oluştu."));
    } 
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  if (completed) {
    return (
      <div className="bg-card rounded-2xl p-8 shadow-sm border border-border text-center max-w-lg mx-auto mt-8">
        <div className="text-4xl mb-4">🎉</div>
        <h2 className="text-xl font-bold text-foreground mb-2">Anketi Başarıyla Tamamladınız!</h2>
        <p className="text-muted-foreground text-sm">
          Yanıtlarınız tamamen anonim olarak kaydedilmiştir. Dilediğiniz zaman ankete tekrar girip yanıtlarınızı güncelleyebilirsiniz.
        </p>
      </div>
    );
  }

  if (!currentQuestion) return null;

  const progressPercent = Math.round(((currentStepIndex + 1) / activeQuestions.length) * 100);

  // Dinamik dilleri hesapla
  const rawOtherLanguages =
    answers["other_languages"] ||
    answers["languages"] ||
    answers["spoken_languages"] ||
    [];

  // Yüzde ve Likert soruları için Türkçe'yi otomatik başa ekle[cite: 1]
  const targetLanguages =
    currentQuestion.id === "language_percentages" || currentQuestion.type === "language_likert_matrix"
      ? Array.from(new Set(["Türkçe", ...rawOtherLanguages]))
      : rawOtherLanguages;

  return (
    <div
      className={`bg-card rounded-2xl p-6 sm:p-8 shadow-sm border border-border mx-auto transition-all ${
        currentQuestion.type === "language_likert_matrix" ? "max-w-4xl" : "max-w-lg"
      }`}
    >
      {/* İlerleme Çubuğu */}
      <div className="mb-6">
        <div className="flex justify-between items-center text-xs font-semibold text-muted-foreground mb-2">
          <span>
            Soru {currentStepIndex + 1} / {activeQuestions.length}
          </span>
          <span>%{progressPercent} Tamamlandı</span>
        </div>
        <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
          <div
            className="bg-primary h-full rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Soru Başlığı */}
      <h3 className="text-lg sm:text-xl font-bold text-foreground mb-1 leading-snug">
        {currentQuestion.title}
      </h3>
      {currentQuestion.subtitle && (
        <p className="text-sm text-muted-foreground mb-4">{currentQuestion.subtitle}</p>
      )}

      {/* 1. TEKLİ SEÇİM */}
      {currentQuestion.type === "single_choice" && (
        <div className="flex flex-col gap-3 my-6">
          {currentQuestion.options?.map((option) => {
            const isSelected = answers[currentQuestion.id] === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => handleSingleChoiceSelect(currentQuestion.id, option)}
                className={`w-full p-4 rounded-xl text-left font-medium text-sm sm:text-base transition-all duration-200 flex items-center justify-between border ${
                  isSelected
                    ? "border-primary bg-primary/10 text-primary shadow-sm ring-1 ring-primary"
                    : "border-border bg-card text-foreground hover:border-muted-foreground/30 hover:bg-accent/50"
                }`}
              >
                <span>{option}</span>
                <span
                  className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                    isSelected ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40"
                  }`}
                >
                  {isSelected && <span className="w-2 h-2 bg-primary-foreground rounded-full" />}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 2. ÇOKLU SEÇİM */}
      {currentQuestion.type === "multiple_choice" && (
        <div className="flex flex-col gap-3 my-6">
          {currentQuestion.options?.map((option) => {
            const selectedList = answers[currentQuestion.id] || [];
            const isChecked = selectedList.includes(option);
            return (
              <button
                key={option}
                type="button"
                onClick={() => handleMultipleChoiceToggle(currentQuestion.id, option)}
                className={`w-full p-4 rounded-xl text-left font-medium text-sm sm:text-base transition-all duration-200 flex items-center justify-between border ${
                  isChecked
                    ? "border-primary bg-primary/10 text-primary shadow-sm ring-1 ring-primary"
                    : "border-border bg-card text-foreground hover:border-muted-foreground/30 hover:bg-accent/50"
                }`}
              >
                <span>{option}</span>
                <div
                  className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                    isChecked ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40"
                  }`}
                >
                  {isChecked && <span className="text-xs font-bold">✓</span>}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* 3. DİLLER İÇİN YAŞ VE YÜZDE GİRDİLERİ */}
      {(currentQuestion.type === "inputs_per_language" || currentQuestion.type === "percentage_inputs") && (
        <div className="flex flex-col gap-4 my-6">
          {targetLanguages.map((lang) => {
            const langAnswers = answers[currentQuestion.id] || {};
            return (
              <div
                key={lang}
                className="flex items-center justify-between gap-4 p-3.5 bg-muted/30 rounded-xl border border-border"
              >
                <span className="font-semibold text-foreground text-sm sm:text-base">{lang}</span>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    max={currentQuestion.type === "percentage_inputs" ? "100" : "120"}
                    placeholder={currentQuestion.type === "percentage_inputs" ? "%" : "Yaş"}
                    value={langAnswers[lang] !== undefined ? langAnswers[lang] : ""}
                    onChange={(e) => handleInputChange(currentQuestion.id, e.target.value, lang)}
                    className="w-24 p-2.5 rounded-lg border border-input text-foreground bg-background focus:outline-none focus:ring-2 focus:ring-primary text-center font-semibold text-base"
                  />
                  {currentQuestion.type === "percentage_inputs" && <span className="text-sm text-muted-foreground">%</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. PDF LIKERT DİL DERECELENDİRME MATRİSİ[cite: 1] */}
      {currentQuestion.type === "language_likert_matrix" && (
        <div className="space-y-6 my-6">
          {/* Puan Tanım Kutusu[cite: 1] */}
          <div className="p-4 bg-muted/40 rounded-xl text-xs space-y-1.5 border border-border text-muted-foreground leading-relaxed">
            <p><strong>Puan 1:</strong> Akıcı değilim ve tek kelime düzeyinde (parça parça kelimeler) konuşuyorum.[cite: 1]</p>
            <p><strong>Puan 2:</strong> İletişim kurmak için kelime kalıpları kullanırım. Kısa cümleleri anlıyorum.[cite: 1]</p>
            <p><strong>Puan 3:</strong> Basit bire bir sohbete katılabilirim. Somut cümleler kullanarak iletişim kurarım.[cite: 1]</p>
            <p><strong>Puan 4:</strong> Karmaşık sohbetlere katılabilirim. Ayrıntılı açıklamaları/talimatları anlar, kolaylıkla gazete/dergi okurum.[cite: 1]</p>
            <p><strong>Puan 5 (Anadil Akıcılığı):</strong> Bu dili anadilim gibi konuşuyorum. Hızlı ve otomatik bir konuşma hızım var.[cite: 1]</p>
          </div>

          {/* Diller İçin Tablolar[cite: 1] */}
          {targetLanguages.map((lang) => {
            const langAnswers = (answers[currentQuestion.id] || {})[lang] || {};
            return (
              <div key={lang} className="p-4 sm:p-5 border border-border rounded-xl bg-card space-y-3 shadow-sm">
                <h4 className="font-bold text-base text-primary border-b border-border pb-2">{lang}</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead>
                      <tr className="border-b border-border text-[11px] text-muted-foreground">
                        <th className="py-2 min-w-[140px]">Beceri / Alan</th>
                        <th className="py-2 text-center w-14 sm:w-16">Puan 1<br /><span className="text-[9px] font-normal">(Akıcı Olmayan)[cite: 1]</span></th>
                        <th className="py-2 text-center w-14 sm:w-16">Puan 2[cite: 1]</th>
                        <th className="py-2 text-center w-14 sm:w-16">Puan 3[cite: 1]</th>
                        <th className="py-2 text-center w-14 sm:w-16">Puan 4[cite: 1]</th>
                        <th className="py-2 text-center w-14 sm:w-16">Puan 5<br /><span className="text-[9px] font-normal">(Anadil)[cite: 1]</span></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y border-border">
                      {LIKERT_SKILL_ROWS.map((row) => (
                        <tr key={row.key} className="hover:bg-accent/40">
                          <td className="py-2.5 font-medium">{row.label}</td>
                          {[1, 2, 3, 4, 5].map((score) => (
                            <td key={score} className="py-2.5 text-center">
                              <input
                                type="radio"
                                name={`${lang}-${row.key}`}
                                checked={langAnswers[row.key] === score}
                                onChange={() => handleLikertMatrixChange(currentQuestion.id, lang, row.key, score)}
                                className="w-4 h-4 text-primary cursor-pointer accent-primary"
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Alt Navigasyon Butonları */}
      <div className="flex items-center justify-between pt-4 border-t border-border mt-6">
        <button
          type="button"
          onClick={handleBack}
          disabled={currentStepIndex === 0}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            currentStepIndex === 0
              ? "text-muted-foreground/40 bg-muted/20 cursor-not-allowed"
              : "text-foreground bg-muted hover:bg-accent"
          }`}
        >
          ← Geri
        </button>

        {(currentQuestion.type !== "single_choice" || isLastStep) && (
          <button
            type="button"
            onClick={handleNextOrSubmit}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-primary-foreground bg-primary hover:opacity-90 transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? "Kaydediliyor..." : isLastStep ? "Anketi Tamamla" : "Devam Et →"}
          </button>
        )}
      </div>
    </div>
  );
}