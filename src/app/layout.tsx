import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

/**
 * Critical hero weights preloaded in `<head>`: Regular (400, LCP paragraph &
 * composer) first, Black (900, hero `<h1>`) second — avoiding 6-font preload
 * contention on Slow 4G (E-005).
 */
const yekanBakh = localFont({
  variable: "--font-yekan-bakh",
  display: "swap",
  preload: true,
  declarations: [{ prop: "font-family", value: "yekanBakh" }],
  src: [
    {
      path: "../../public/fonts/yekanbakh/Yekan Bakh FaNum/webfonts/woff2/YekanBakhFaNum-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/yekanbakh/Yekan Bakh FaNum/webfonts/woff2/YekanBakhFaNum-Black.woff2",
      weight: "900",
      style: "normal",
    },
  ],
});

/**
 * Supporting UI weights registered under the same `yekanBakh` family without
 * `<link rel="preload">` so they stream via CSS `@font-face` after critical paint.
 */
const yekanBakhSecondary = localFont({
  variable: "--font-yekan-bakh-secondary",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "font-family", value: "yekanBakh" }],
  src: [
    {
      path: "../../public/fonts/yekanbakh/Yekan Bakh FaNum/webfonts/woff2/YekanBakhFaNum-Light.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../public/fonts/yekanbakh/Yekan Bakh FaNum/webfonts/woff2/YekanBakhFaNum-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../public/fonts/yekanbakh/Yekan Bakh FaNum/webfonts/woff2/YekanBakhFaNum-Bold.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../public/fonts/yekanbakh/Yekan Bakh FaNum/webfonts/woff2/YekanBakhFaNum-ExtraBold.woff2",
      weight: "800",
      style: "normal",
    },
  ],
});

export const metadata: Metadata = {
  title: "خودروچی | دستیار هوشمند جستجو و مقایسه خودرو",
  description:
    "جستجو، تحلیل و مقایسه هوشمند آگهی‌های خودرو با هوش مصنوعی ویژه بازار ایران",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${yekanBakh.variable} ${yekanBakhSecondary.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
