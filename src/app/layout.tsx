import * as React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { GuestSessionGuard } from "@/components/auth/guest-session-guard";
import { RouteTransitionProvider } from "@/components/layout/RouteTransitionProvider";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://wealth-grid-gray.vercel.app"),
  title: {
    default: "WealthGrid — Indian Personal Finance Toolkit",
    template: "%s | WealthGrid",
  },
  description:
    "Plan FD, SIP, and Loans with interactive real-time charts, cloud-saved plans, and guest mode.",
  openGraph: {
    title: "WealthGrid — Indian Personal Finance Toolkit",
    description:
      "Plan FD, SIP, and Loans with interactive real-time charts, cloud-saved plans, and guest mode.",
    url: "https://wealth-grid-gray.vercel.app",
    siteName: "WealthGrid",
    type: "website",
    locale: "en_IN",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('wealthgrid-theme');if(t==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}var p=location.pathname;var pub=p==='/login'||p==='/signup'||p==='/forgot-password'||p==='/reset-password'||p.indexOf('/auth/callback')===0;if(!pub&&document.cookie.split(';').some(function(c){return c.trim()==='wealthgrid_guest=1';})&&sessionStorage.getItem('wealthgrid_guest_tab')!=='1'){document.documentElement.classList.add('wg-guest-redirecting');}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} h-full scroll-smooth antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className={`${inter.className} min-h-full flex flex-col font-sans`}>
        <ThemeProvider>
          <GuestSessionGuard>
            <RouteTransitionProvider>{children}</RouteTransitionProvider>
          </GuestSessionGuard>
        </ThemeProvider>
      </body>
    </html>
  );
}
