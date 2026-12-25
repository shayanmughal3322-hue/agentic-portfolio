import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { AdminLayout, type AdminTabId } from './AdminLayout';
import { SeoHead } from '../components/SeoHead';
import { OverviewPanel } from './panels/OverviewPanel';
import { ProfilePanel } from './panels/ProfilePanel';
import { HeroPanel } from './panels/HeroPanel';
import { AboutPanel } from './panels/AboutPanel';
import { EducationPanel } from './panels/EducationPanel';
import { SkillsPanel } from './panels/SkillsPanel';
import { ProjectsPanel } from './panels/ProjectsPanel';
import { LearningJourneyPanel } from './panels/LearningJourneyPanel';
import { SocialMediaPanel } from './panels/SocialMediaPanel';
import { ContactMessagesPanel } from './panels/ContactMessagesPanel';
import { MediaLibraryPanel } from './panels/MediaLibraryPanel';
import { WebsiteSettingsPanel } from './panels/WebsiteSettingsPanel';
import { SecuritySettingsPanel } from './panels/SecuritySettingsPanel';

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [unreadCount, setUnreadCount] = useState(0);

  const loadUnreadCount = useCallback(async () => {
    if (!supabase) return;
    const { count } = await supabase
      .from('contact_messages')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'unread');
    setUnreadCount(count ?? 0);
  }, []);

  useEffect(() => {
    void loadUnreadCount();
  }, [loadUnreadCount]);

  return (
    <AdminLayout activeTab={activeTab} onSelectTab={setActiveTab} unreadCount={unreadCount}>
      <SeoHead
        title="Admin Dashboard — SHANO NEXORA AI"
        description="Private portfolio content management dashboard."
      />
      {activeTab === 'overview' && <OverviewPanel onNavigate={setActiveTab} />}
      {activeTab === 'profile' && <ProfilePanel />}
      {activeTab === 'hero' && <HeroPanel />}
      {activeTab === 'about' && <AboutPanel />}
      {activeTab === 'education' && <EducationPanel />}
      {activeTab === 'skills' && <SkillsPanel />}
      {activeTab === 'projects' && <ProjectsPanel />}
      {activeTab === 'journey' && <LearningJourneyPanel />}
      {activeTab === 'social' && <SocialMediaPanel />}
      {activeTab === 'messages' && <ContactMessagesPanel onMessagesChange={loadUnreadCount} />}
      {activeTab === 'media' && <MediaLibraryPanel />}
      {activeTab === 'settings' && <WebsiteSettingsPanel />}
      {activeTab === 'security' && <SecuritySettingsPanel />}
    </AdminLayout>
  );
}
