import type { Metadata } from "next";
import "@/styles/globals.css";
import { ShopStoreProvider } from "@/lib/shop-store";

export const metadata: Metadata = {
  title: "Mera Number — The Just-in-Time Barber Platform",
  description:
    "Discover nearby barber shops, choose your barber, book appointments or join live queues. Know your waiting time and arrive when your barber is ready.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
  },
  keywords: [
    "barber",
    "booking",
    "haircut",
    "queue",
    "appointment",
    "grooming",
    "barbershop",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ShopStoreProvider>{children}</ShopStoreProvider>
      </body>
    </html>
  );
}
