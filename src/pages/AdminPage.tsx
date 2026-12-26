import { useState } from 'react';
import { useClinicData } from '../context/ClinicDataContext';
import { AdminLogin } from '../components/admin/AdminLogin';
import { AdminLayout } from '../components/admin/AdminLayout';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { AdminAppointmentsSection } from '../components/admin/AdminAppointmentsSection';
import { AdminServicesSection } from '../components/admin/AdminServicesSection';
import { AdminMedicinesSection } from '../components/admin/AdminMedicinesSection';
import { AdminVideosSection } from '../components/admin/AdminVideosSection';
import { AdminAboutSection } from '../components/admin/AdminAboutSection';
import { AdminClinicSection } from '../components/admin/AdminClinicSection';
import { AdminReviewsSection } from '../components/admin/AdminReviewsSection';
import { AdminBlogSection } from '../components/admin/AdminBlogSection';
import { AdminContactSection } from '../components/admin/AdminContactSection';
import { AdminLoginsSection } from '../components/admin/AdminLoginsSection';
import type { AdminSectionId, PageId } from '../types';

interface AdminPageProps {
  onNavigate: (page: PageId, options?: { doctorId?: string; serviceId?: string }) => void;
}

export function AdminPage({ onNavigate }: AdminPageProps) {
  const { adminUser } = useClinicData();
  const [activeSection, setActiveSection] = useState<AdminSectionId>('dashboard');

  if (!adminUser) {
    return <AdminLogin onBackToSite={() => onNavigate('home')} />;
  }

  return (
    <AdminLayout
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      onOpenWebsitePage={(page) => onNavigate(page)}
    >
      {activeSection === 'dashboard' && (
        <AdminDashboard onNavigateSection={setActiveSection} />
      )}
      {activeSection === 'appointments' && <AdminAppointmentsSection />}
      {activeSection === 'services' && <AdminServicesSection />}
      {activeSection === 'medicines' && <AdminMedicinesSection />}
      {activeSection === 'videos' && <AdminVideosSection />}
      {activeSection === 'about' && <AdminAboutSection />}
      {activeSection === 'clinic' && <AdminClinicSection />}
      {activeSection === 'reviews' && <AdminReviewsSection />}
      {activeSection === 'blog' && <AdminBlogSection />}
      {activeSection === 'contact' && <AdminContactSection />}
      {activeSection === 'logins' && <AdminLoginsSection />}
    </AdminLayout>
  );
}
