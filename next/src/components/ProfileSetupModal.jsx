"use client";

import { useState } from "react";
import { saveProfile } from "@/actions/userActions";

const AVATAR_OPTIONS = [
  "/avatars/memoji-1.png",
  "/avatars/memoji-2.png",
  "/avatars/memoji-3.png",
  "/avatars/memoji-4.png",
  "/avatars/memoji-5.png",
  "/avatars/memoji-6.png",
];

export default function ProfileSetupModal() {
  const [username, setUsername] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError("Lütfen bir rumuz girin.");
      return;
    }

    setLoading(true);
    setError("");

    const response = await saveProfile({
      username: username.trim(),
      avatarUrl: selectedAvatar,
    });

    setLoading(false);

    if (!response.success) {
      setError(response.error);
    }
  };

  return (
    <div className="max-w-md w-full bg-card border rounded-2xl p-6 shadow-lg space-y-6 mx-auto">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Profilini Tamamla</h2>
        <p className="text-sm text-muted-foreground">
          Ankete geçmeden önce sistemde görünecek takma adını ve avatarını seç.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium">Rumuz (Takma Ad)</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Örn: BilgeAnka28"
            className="w-full p-3 rounded-lg border bg-input text-foreground focus:ring-2 focus:ring-primary outline-none transition"
            maxLength={20}
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Avatarını Seç</label>
          <div className="grid grid-cols-3 gap-3">
            {AVATAR_OPTIONS.map((avatar, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedAvatar(avatar)}
                className={`p-2 rounded-xl border-2 transition flex items-center justify-center ${
                  selectedAvatar === avatar
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-muted-foreground"
                }`}
              >
                <img
                  src={avatar}
                  alt={`Avatar ${idx + 1}`}
                  className="w-14 h-14 rounded-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-sm text-red-500 text-center">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? "Kaydediliyor..." : "Kaydet ve Ankete Başla"}
        </button>
      </form>
    </div>
  );
}