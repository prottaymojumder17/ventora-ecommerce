import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import { WishlistProvider } from '../context/WishlistContext';
import SiteFaviconSync from '@/components/SiteFaviconSync';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Ventora | Timeless Style Modern Living',
  description: 'Curated collections for every moment.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <SiteFaviconSync />
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>{children}</WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

