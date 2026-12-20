'use client'
import { Manrope } from "next/font/google";
import "@/_styles/globals.css";
import { Header } from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import { AuthProvider } from "@/components/context/AuthContext";
const manrope = Manrope({ subsets: ["latin"] });

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${manrope.className} bg-background`}>
        <AuthProvider>
          <Header />
          <div className="wrapper">
            {children}
          </div>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
