import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ToastProvider } from './context/ToastContext';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { GeneratorPage } from './pages/GeneratorPage';
import { HealthCheckPage } from './pages/HealthCheckPage';
import { ComparisonPage } from './pages/ComparisonPage';
import { ExperimentLabPage } from './pages/ExperimentLabPage';
import { HistoryPage } from './pages/HistoryPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { api } from './services/api';
import { SettingsData } from './types';

export const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('generator');
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [activePromptForGenerator, setActivePromptForGenerator] = useState<string>('');

  useEffect(() => {
    // Sync theme class to document body
    document.body.className = theme === 'dark' ? 'dark-theme' : 'light-theme';
  }, [theme]);

  useEffect(() => {
    // Load initial settings from server
    api.getSettings()
      .then(setSettings)
      .catch((err) => console.error('Failed to load initial settings', err));
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleSelectSamplePrompt = (promptText: string) => {
    setActivePromptForGenerator(promptText);
    setActiveTab('generator');
  };

  return (
    <div className="app-layout">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        theme={theme}
        toggleTheme={toggleTheme}
        isDemoMode={settings?.demo_mode ?? true}
      />

      {/* Main Content Area */}
      <div className="main-content">
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          settings={settings}
          isProcessing={false}
        />

        <main className="content-body">
          {activeTab === 'landing' && (
            <LandingPage
              setActiveTab={setActiveTab}
              onSelectSamplePrompt={handleSelectSamplePrompt}
            />
          )}

          {activeTab === 'dashboard' && (
            <DashboardPage
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'generator' && (
            <GeneratorPage
              initialPromptText={activePromptForGenerator}
            />
          )}

          {activeTab === 'health' && (
            <HealthCheckPage
              onLoadIntoGenerator={handleSelectSamplePrompt}
            />
          )}

          {activeTab === 'compare' && (
            <ComparisonPage />
          )}

          {activeTab === 'experiments' && (
            <ExperimentLabPage />
          )}

          {activeTab === 'history' && (
            <HistoryPage
              onLoadIntoGenerator={handleSelectSamplePrompt}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsPage />
          )}

          {activeTab === 'settings' && (
            <SettingsPage
              onSettingsUpdated={setSettings}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
};

export default App;
