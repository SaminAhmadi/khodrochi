import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const yekanBakh = localFont({
  variable: "--font-yekan-bakh",
  display: "swap",
  src: [
    {
      path: "../../public/fonts/yekanbakh/Yekan Bakh FaNum/webfonts/woff2/YekanBakhFaNum-Light.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../public/fonts/yekanbakh/Yekan Bakh FaNum/webfonts/woff2/YekanBakhFaNum-Regular.woff2",
      weight: "400",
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
    {
      path: "../../public/fonts/yekanbakh/Yekan Bakh FaNum/webfonts/woff2/YekanBakhFaNum-Black.woff2",
      weight: "900",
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
      className={`${yekanBakh.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
