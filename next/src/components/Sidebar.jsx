"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LayoutDashboard, ClipboardList, BarChart3, Menu, X, Tag, ShieldCheck } from "lucide-react";

export default function Sidebar({ isAdmin = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "overview";

  // Temel menü elemanları
  const menuItems = [
    { id: "overview", name: "Genel Bakış", icon: LayoutDashboard },
    { id: "survey", name: "Demografik Anket", icon: ClipboardList },
    { id: "labeling", name: "Veri Etiketleme", icon: Tag },
    { id: "stats", name: "İstatistikler", icon: BarChart3 },
  ];

  // Kullanıcı admin ise Yönetici Paneli'ni menünün sonuna ekle
  if (isAdmin) {
    menuItems.push({ id: "admin", name: "Yönetici Paneli", icon: ShieldCheck });
  }

  return (
    <>
      {/* Mobil Buton */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed bottom-4 right-4 z-50 p-3 bg-primary text-primary-foreground rounded-full shadow-lg"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar Paneli */}
      <aside className={`
        fixed lg:sticky top-16 left-0 z-40 h-[calc(100vh-4rem)] w-64 
        bg-card border-r border-border text-card-foreground 
        transition-transform duration-200 ease-in-out p-4
        ${isOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0
      `}>
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <Link
                key={item.id}
                href={`/dashboard?tab=${item.id}`}
                onClick={() => setIsOpen(false)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors
                  ${isActive 
                    ? "bg-primary text-primary-foreground" 
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"}
                `}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}