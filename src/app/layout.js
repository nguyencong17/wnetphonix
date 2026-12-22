'use client'
import { Be_Vietnam_Pro } from "next/font/google";
import "@/_styles/globals.css";
import { Header } from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import { AuthProvider } from "@/components/context/AuthContext";
import { WatchHistoryProvider } from "@/components/context/WatchHistoryContext";
import { LibraryProvider } from "@/components/context/LibraryContext";
import { Toaster } from "@/components/ui/toaster";
// Font thiết kế riêng cho tiếng Việt; phải nạp subset "vietnamese" để chữ có dấu không bị mượn font hệ thống
const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

export default function RootLayout({ children }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={`${beVietnamPro.className} bg-background`}>
        <AuthProvider>
          <WatchHistoryProvider>
            <LibraryProvider>
              <Header />
              <div className="wrapper">
                {children}
              </div>
              <Footer />
              <Toaster />
            </LibraryProvider>
          </WatchHistoryProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
