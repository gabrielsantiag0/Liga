import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { Toaster } from "react-hot-toast";
import Footer from "@/components/layout/Footer";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Liga Quotation - Sistema de Cotações",
  description: "Sistema profissional de cotações de seguros",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="scroll-smooth">
      <head>
        <meta name="theme-color" content="#0f172a" />
      </head>
      <body
        className={`${poppins.variable} font-poppins bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen antialiased flex flex-col`}
      >
        <Toaster position="top-right" />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
