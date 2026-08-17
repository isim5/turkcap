import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";
import { auth, signIn, signOut } from "@/auth"; // auth ve signOut eklendi
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "TurkCap - Türk Kültürüne Duyarlı Veri Seti Platformu",
  description: "Yapay zeka ve görsel veri setlerinin kültürel ögelerle etiketlenmesi platformu.",
};

export default async function RootLayout({ children }) {
  // 1. Sunucu tarafında oturum bilgisini çekiyoruz
  const session = await auth();

  // 2. Giriş yapınca doğrudan /dashboard sayfasına yönlendiriyoruz
  async function handleSignIn() {
    "use server";
    await signIn("google", { redirectTo: "/dashboard" });
  }

  // 3. Çıkış yapınca ana sayfaya dönüyoruz
  async function handleSignOut() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <html
      lang="tr"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-background text-foreground font-sans selection:bg-primary/20">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {/* session ve handleSignOut proplarını Navbar'a geçiriyoruz */}
          <Navbar 
            session={session} 
            handleSignIn={handleSignIn} 
            handleSignOut={handleSignOut} 
          />
          <main className="flex-1">{children}</main>
          <Footer handleSignIn={handleSignIn} />
        </ThemeProvider>
      </body>
    </html>
  );
}