import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { TopAnnouncementBar } from './TopAnnouncementBar';
import { Header } from './Header';
import { CategoryNavbar } from './CategoryNavbar';
import { MobileNavDrawer } from './MobileNavDrawer';
import { Footer } from './Footer';
import { CartDrawer } from '../cart/CartDrawer';
import { CompareFloatingBar } from '../compare/CompareFloatingBar';
import { ToastContainer } from '../common/ToastContainer';
import { apiRequest } from '../../services/api';
import type { Category } from '../../types';

export function StorefrontLayout() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    apiRequest<{ categories: Category[] }>('/categories')
      .then((data) => setCategories(data.categories))
      .catch(() => null);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#111827]">
      <TopAnnouncementBar />
      <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />
      <CategoryNavbar categories={categories} />
      <MobileNavDrawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        categories={categories}
      />

      <main className="flex-1">
        <Outlet context={{ categories }} />
      </main>

      <Footer />
      <CartDrawer />
      <CompareFloatingBar />
      <ToastContainer />
    </div>
  );
}
