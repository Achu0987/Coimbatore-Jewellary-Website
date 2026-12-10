import { Mukta_Malar, Tiro_Tamil } from "next/font/google";
import "./globals.css";

// Both families cover Tamil and Latin, so the two scripts share one voice.
const display = Tiro_Tamil({ weight: "400", subsets: ["latin", "tamil"], variable: "--font-tiro" });
const text = Mukta_Malar({ weight: ["400", "500", "600"], subsets: ["latin", "tamil"], variable: "--font-mukta" });

export const metadata = {
  title: "Noyyal | Wedding, temple and diamond jewellery in Coimbatore",
  description:
    "A Coimbatore jewellery store for wedding gold, temple jewellery, diamonds, and everyday gold and silver. Book a store visit.",
};

export const viewport = { themeColor: "#0b0808" };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
