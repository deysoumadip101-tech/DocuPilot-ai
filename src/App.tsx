import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { BusinessDiscovery } from './components/BusinessDiscovery';
import { ComplianceListAndDetail } from './components/ComplianceListAndDetail';
import { ComplianceOverview } from './components/ComplianceOverview';
import { ComplianceRoadmapView } from './components/ComplianceRoadmapView';
import { ContextualChatView } from './components/ContextualChatView';
import { DashboardShell } from './components/DashboardShell';
import { DocumentChecklistView } from './components/DocumentChecklistView';
import { HistoryView } from './components/HistoryView';
import { IntroSplash } from './components/IntroSplash';
import { LandingPage } from './components/LandingPage';
import { MockApplicationView } from './components/MockApplicationView';
import { Navbar } from './components/Navbar';
import { QuickJumpModal } from './components/QuickJumpModal';
import { RunningBackground } from './components/RunningBackground';
import { ScrollUtilities } from './components/ScrollUtilities';
import { SignOutConfirmModal } from './components/SignOutConfirmModal';
import { TouchFeedbackLayer } from './components/TouchFeedbackLayer';
import { VoiceAssistantView } from './components/VoiceAssistantView';
import { DEMO_BUSINESS_PROFILE } from './data/demoProfile';
import type {
  AppRoute,
  BusinessProfile,
  ChatMessage,
  ComplianceAssessment,
  DashboardTab,
  HistoryEntry,
  LocalUser,
  SupportedLanguage,
} from './types/compliance';
import { assessWithGeminiApi, fetchServerHealth } from './utils/api';
import {
  buildDocumentChecklist,
  evaluateComplianceAssessment,
} from './utils/complianceEngine';
import {
  loadSoundPreference,
  playTouchSound,
  saveSoundPreference,
} from './utils/feedbackEffects';
import { downloadChecklistPdf } from './utils/pdfGenerator';
import {
  clearWorkspace,
  exportWorkspaceAsJson,
  loadLastActiveEntryId,
  loadUserHistory,
  loadWorkspace,
  normalizeUserEmail,
  removeHistoryEntry,
  saveLastActiveEntryId,
  saveUserHistory,
  saveWorkspace,
  upsertHistoryEntry,
} from './utils/storage';

interface NavEntry {
  route: AppRoute;
  tab: DashboardTab;
}

export default function App() {
  const initialStored = useMemo(() => loadWorkspace(), []);
  const urlParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const autoStartDemo = urlParams.get('autostart') === '1';

  const bootState = useMemo(() => {
    const isRealUser =
      !autoStartDemo && Boolean(initialStored.user && !initialStored.user.isGuestDemo);
    const savedHistory =
      isRealUser && initialStored.user ? loadUserHistory(initialStored.user.email) : [];

    let bootHistory = savedHistory;
    let bootProfile: BusinessProfile | null = autoStartDemo
      ? DEMO_BUSINESS_PROFILE
      : isRealUser
        ? initialStored.profile
        : null;
    let bootAssessment: ComplianceAssessment | null = autoStartDemo
      ? evaluateComplianceAssessment(DEMO_BUSINESS_PROFILE, 'rule-engine-demo')
      : isRealUser
        ? initialStored.assessment
        : null;
    let bootChecks: Record<string, boolean> = isRealUser ? initialStored.checklistChecks : {};
    let bootMessages: ChatMessage[] = isRealUser ? initialStored.chatMessages : [];
    let bootActiveHistoryId: string | null = isRealUser
      ? (initialStored.activeHistoryId ?? null)
      : null;

    if (isRealUser && initialStored.user) {
      if (bootProfile && bootAssessment) {
        const existingMatch =
          (bootActiveHistoryId
            ? bootHistory.find((e) => e.id === bootActiveHistoryId)
            : undefined) ??
          bootHistory.find((e) => e.assessment.id === bootAssessment!.id);

        if (existingMatch) {
          bootActiveHistoryId = existingMatch.id;
        } else {
          const migratedId = bootActiveHistoryId || `hist-${bootAssessment.id}`;
          const now = new Date().toISOString();
          const migratedEntry: HistoryEntry = {
            id: migratedId,
            userEmail: normalizeUserEmail(initialStored.user.email),
            profile: bootProfile,
            assessment: bootAssessment,
            checklistChecks: bootChecks,
            chatMessages: bootMessages,
            createdAt: bootAssessment.generatedAt || now,
            updatedAt: now,
          };
          bootHistory = upsertHistoryEntry(bootHistory, migratedEntry);
          bootActiveHistoryId = migratedId;
          saveUserHistory(initialStored.user.email, bootHistory);
          saveLastActiveEntryId(initialStored.user.email, migratedId);
        }
      } else if (bootHistory.length > 0) {
        const lastId = loadLastActiveEntryId(initialStored.user.email);
        const target =
          (lastId ? bootHistory.find((e) => e.id === lastId) : undefined) ?? bootHistory[0];
        bootProfile = target.profile;
        bootAssessment = target.assessment;
        bootChecks = target.checklistChecks;
        bootMessages = target.chatMessages;
        bootActiveHistoryId = target.id;
      }
    }

    const startRoute: AppRoute = autoStartDemo
      ? 'dashboard'
      : isRealUser && bootProfile && bootAssessment
        ? 'dashboard'
        : isRealUser
          ? 'discover'
          : 'landing';

    return {
      startRoute,
      bootHistory,
      bootProfile,
      bootAssessment,
      bootChecks,
      bootMessages,
      bootActiveHistoryId,
    };
  }, [autoStartDemo, initialStored]);

  const initialRoute: AppRoute = bootState.startRoute;
  const [showIntro, setShowIntro] = useState<boolean>(() => !autoStartDemo);
  const [route, setRoute] = useState<AppRoute>(initialRoute);
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [historyStack, setHistoryStack] = useState<NavEntry[]>([
    { route: initialRoute, tab: 'overview' },
  ]);

  const [user, setUser] = useState<LocalUser | null>(() => {
    if (autoStartDemo) {
      return {
        id: 'guest-demo',
        name: "Mussy's Kitchen (Demo)",
        email: 'demo@docupilot.local',
        isGuestDemo: true,
      };
    }
    return initialStored.user;
  });
  const [profile, setProfile] = useState<BusinessProfile | null>(bootState.bootProfile);
  const [assessment, setAssessment] = useState<ComplianceAssessment | null>(
    bootState.bootAssessment
  );
  const [checklistChecks, setChecklistChecks] = useState<Record<string, boolean>>(
    bootState.bootChecks
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(bootState.bootMessages);
  const [userHistory, setUserHistory] = useState<HistoryEntry[]>(bootState.bootHistory);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(
    bootState.bootActiveHistoryId
  );

  const [discoveryInitialPrompt, setDiscoveryInitialPrompt] = useState('');
  const [selectedRequirementId, setSelectedRequirementId] = useState<string | null>(null);
  const [draftInitialRequirementId, setDraftInitialRequirementId] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [signOutModalOpen, setSignOutModalOpen] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const pendingDiscoveryPromptRef = useRef<string | null>(null);
  const [quickJumpOpen, setQuickJumpOpen] = useState(false);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundPreference());
  const [popupMessage, setPopupMessage] = useState<{ id: number; text: string } | null>(null);
  const popupIdRef = useRef(1);

  const [language, setLanguage] = useState<SupportedLanguage>(() => {
    try {
      const saved = localStorage.getItem('regcompass-lang');
      if (saved === 'en-IN' || saved === 'hi-IN' || saved === 'bn-IN') {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
    return 'en-IN';
  });

  const triggerPopup = useCallback((text: string) => {
    setPopupMessage({ id: popupIdRef.current++, text });
  }, []);

  const navigateTo = useCallback(
    (nextRoute: AppRoute, nextTab: DashboardTab = activeTab) => {
      setHistoryStack((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.route === nextRoute && last.tab === nextTab) {
          return prev;
        }
        return [...prev.slice(-19), { route: nextRoute, tab: nextTab }];
      });
      setRoute(nextRoute);
      setActiveTab(nextTab);
      try {
        window.history.pushState({ route: nextRoute, tab: nextTab }, '');
      } catch {
        // Ignore history pushState restrictions
      }
    },
    [activeTab]
  );

  const stayInDashboard = Boolean(user && !user.isGuestDemo && profile && assessment);

  const handleGoBack = useCallback(() => {
    if (stayInDashboard) {
      if (historyStack.length <= 1) {
        playTouchSound('toggle', soundEnabled);
        setSignOutModalOpen(true);
        return;
      }
      const nextStack = historyStack.slice(0, -1);
      const target = nextStack[nextStack.length - 1];
      if (!target || target.route === 'landing') {
        playTouchSound('toggle', soundEnabled);
        setSignOutModalOpen(true);
        return;
      }
      playTouchSound('back', soundEnabled);
      setHistoryStack(nextStack);
      setRoute(target.route);
      setActiveTab(target.tab);
      triggerPopup('Returned to previous page');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    playTouchSound('back', soundEnabled);
    setHistoryStack((prev) => {
      if (prev.length <= 1) {
        setRoute('landing');
        setActiveTab('overview');
        return [{ route: 'landing', tab: 'overview' }];
      }
      const nextStack = prev.slice(0, -1);
      const target = nextStack[nextStack.length - 1];
      setRoute(target.route);
      setActiveTab(target.tab);
      return nextStack;
    });
    triggerPopup('Returned to previous page');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [historyStack, soundEnabled, stayInDashboard, triggerPopup]);

  // Sync browser back button; prompt Sign Out / Stay when attempting to leave dashboard
  useEffect(() => {
    const onPopState = (ev: PopStateEvent) => {
      const state = ev.state as NavEntry | null;
      if (stayInDashboard && (!state || state.route === 'landing')) {
        setSignOutModalOpen(true);
        setRoute('dashboard');
        try {
          window.history.pushState({ route: 'dashboard', tab: activeTab }, '');
        } catch {
          // Ignore history pushState restrictions
        }
        return;
      }
      if (state && (state.route === 'landing' || state.route === 'discover' || state.route === 'dashboard')) {
        setRoute(state.route);
        if (state.tab) setActiveTab(state.tab);
        setHistoryStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
      } else {
        setRoute('landing');
        setActiveTab('overview');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [activeTab, stayInDashboard]);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      saveSoundPreference(next);
      if (next) {
        playTouchSound('confirm', true);
      }
      triggerPopup(next ? 'Touch sounds enabled' : 'Touch sounds muted');
      return next;
    });
  };

  const handleChangeLanguage = (nextLang: SupportedLanguage) => {
    setLanguage(nextLang);
    playTouchSound('toggle', soundEnabled);
    const label = nextLang === 'bn-IN' ? 'বাংলা' : nextLang === 'hi-IN' ? 'हिन्दी' : 'English';
    triggerPopup(`Language: ${label}`);
    try {
      localStorage.setItem('regcompass-lang', nextLang);
    } catch {
      // Ignore storage access errors
    }
  };

  // Check server-side Gemini availability cleanly
  useEffect(() => {
    let active = true;
    fetchServerHealth()
      .then((health) => {
        if (active) setAiConfigured(Boolean(health.aiConfigured));
      })
      .catch(() => {
        if (active) setAiConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Persist active workspace to localStorage
  useEffect(() => {
    saveWorkspace({
      user,
      profile,
      assessment,
      checklistChecks,
      chatMessages,
      activeHistoryId,
    });
  }, [user, profile, assessment, checklistChecks, chatMessages, activeHistoryId]);

  // Keep current signed-in user's history synced whenever checklist/chat/assessment updates
  useEffect(() => {
    if (!user || user.isGuestDemo || !profile || !assessment || !activeHistoryId) return;
    setUserHistory((prev) => {
      const existing = prev.find((item) => item.id === activeHistoryId);
      const unchanged =
        existing &&
        existing.assessment.id === assessment.id &&
        existing.profile.updatedAt === profile.updatedAt &&
        existing.chatMessages.length === chatMessages.length &&
        JSON.stringify(existing.checklistChecks) === JSON.stringify(checklistChecks);
      if (unchanged) return prev;
      const now = new Date().toISOString();
      const updatedEntry: HistoryEntry = {
        id: activeHistoryId,
        userEmail: normalizeUserEmail(user.email),
        profile,
        assessment,
        checklistChecks,
        chatMessages,
        createdAt: existing?.createdAt ?? assessment.generatedAt ?? now,
        updatedAt: now,
      };
      const next = upsertHistoryEntry(prev, updatedEntry);
      saveUserHistory(user.email, next);
      saveLastActiveEntryId(user.email, activeHistoryId);
      return next;
    });
  }, [user, profile, assessment, checklistChecks, chatMessages, activeHistoryId]);

  const checklist = useMemo(() => {
    if (!assessment) return [];
    return buildDocumentChecklist(assessment, checklistChecks);
  }, [assessment, checklistChecks]);

  const handleStartDiscovery = (initialPrompt?: string) => {
    if (!user || user.isGuestDemo) {
      pendingDiscoveryPromptRef.current = initialPrompt ?? '';
      setAuthNotice('Please sign in first to start your DocuPilot compliance process.');
      setAuthModalOpen(true);
      playTouchSound('toggle', soundEnabled);
      triggerPopup('Sign in required to start');
      return;
    }
    setDiscoveryInitialPrompt(initialPrompt ?? '');
    navigateTo('discover', activeTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDiscoveryComplete = async (
    newProfile: BusinessProfile,
    mode: 'gemini-rag' | 'rule-engine-demo'
  ) => {
    let result: ComplianceAssessment;
    if (mode === 'gemini-rag') {
      result = await assessWithGeminiApi(newProfile);
    } else {
      result = evaluateComplianceAssessment(newProfile, 'rule-engine-demo');
    }

    const newHistoryId = `hist-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setProfile(newProfile);
    setAssessment(result);
    setChecklistChecks({});
    setChatMessages([]);
    setSelectedRequirementId(null);
    setDraftInitialRequirementId(null);
    setActiveHistoryId(newHistoryId);

    if (user && !user.isGuestDemo) {
      const now = new Date().toISOString();
      const entry: HistoryEntry = {
        id: newHistoryId,
        userEmail: normalizeUserEmail(user.email),
        profile: newProfile,
        assessment: result,
        checklistChecks: {},
        chatMessages: [],
        createdAt: now,
        updatedAt: now,
      };
      setUserHistory((prev) => {
        const next = upsertHistoryEntry(prev, entry);
        saveUserHistory(user.email, next);
        return next;
      });
      saveLastActiveEntryId(user.email, newHistoryId);
    }

    setHistoryStack([{ route: 'dashboard', tab: 'overview' }]);
    setRoute('dashboard');
    setActiveTab('overview');
    try {
      window.history.pushState({ route: 'dashboard', tab: 'overview' }, '');
    } catch {
      // Ignore history pushState restrictions
    }
    triggerPopup('Compliance roadmap generated & saved to history');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleChecklistItem = (itemId: string) => {
    setChecklistChecks((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  const handleResetChecklist = () => {
    setChecklistChecks({});
  };

  const handleSelectDashboardTab = (tab: DashboardTab) => {
    navigateTo('dashboard', tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRequirement = (reqId: string) => {
    setSelectedRequirementId(reqId);
    navigateTo('dashboard', 'compliance');
  };

  const handlePrepareDraft = (reqId: string) => {
    setDraftInitialRequirementId(reqId);
    navigateTo('dashboard', 'application');
  };

  const handleOpenHistoryEntry = (entry: HistoryEntry) => {
    setProfile(entry.profile);
    setAssessment(entry.assessment);
    setChecklistChecks(entry.checklistChecks);
    setChatMessages(entry.chatMessages);
    setActiveHistoryId(entry.id);
    setSelectedRequirementId(null);
    setDraftInitialRequirementId(null);
    if (user && !user.isGuestDemo) {
      saveLastActiveEntryId(user.email, entry.id);
    }
    playTouchSound('confirm', soundEnabled);
    navigateTo('dashboard', 'overview');
    triggerPopup(`Opened ${entry.profile.businessName}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteHistoryEntry = (entryId: string) => {
    if (!user || user.isGuestDemo) return;
    const nextList = removeHistoryEntry(userHistory, entryId);
    setUserHistory(nextList);
    saveUserHistory(user.email, nextList);

    if (entryId === activeHistoryId) {
      if (nextList.length > 0) {
        const fallback = nextList[0];
        setProfile(fallback.profile);
        setAssessment(fallback.assessment);
        setChecklistChecks(fallback.checklistChecks);
        setChatMessages(fallback.chatMessages);
        setActiveHistoryId(fallback.id);
        saveLastActiveEntryId(user.email, fallback.id);
        navigateTo('dashboard', 'history');
      } else {
        setProfile(null);
        setAssessment(null);
        setChecklistChecks({});
        setChatMessages([]);
        setActiveHistoryId(null);
        saveLastActiveEntryId(user.email, null);
        navigateTo('discover', 'overview');
      }
    }
    playTouchSound('toggle', soundEnabled);
    triggerPopup('Removed from history');
  };

  const handleSignOut = () => {
    // Only clear active session; per-user saved history remains preserved in localStorage
    clearWorkspace();
    setUser(null);
    setProfile(null);
    setAssessment(null);
    setChecklistChecks({});
    setChatMessages([]);
    setUserHistory([]);
    setActiveHistoryId(null);
    setSelectedRequirementId(null);
    setDraftInitialRequirementId(null);
    setShowIntro(false);
    setHistoryStack([{ route: 'landing', tab: 'overview' }]);
    setRoute('landing');
    setActiveTab('overview');
    triggerPopup('Signed out — history saved');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadChecklistPdf = () => {
    if (!profile || !assessment) return;
    downloadChecklistPdf(profile, assessment, checklist);
    triggerPopup('Downloading PDF checklist');
  };

  const handleEnterFromIntro = useCallback(() => {
    playTouchSound('confirm', soundEnabled);
    setShowIntro(false);
    triggerPopup('Welcome to DocuPilot');
  }, [soundEnabled, triggerPopup]);

  const handleOpenIntro = useCallback(() => {
    playTouchSound('back', soundEnabled);
    setShowIntro(true);
    triggerPopup('Back to Intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [soundEnabled, triggerPopup]);

  const handleExportJson = useCallback(() => {
    if (!profile || !assessment) return;
    exportWorkspaceAsJson(profile, assessment, checklistChecks);
    playTouchSound('confirm', soundEnabled);
    triggerPopup('Backup JSON downloaded');
  }, [profile, assessment, checklistChecks, soundEnabled, triggerPopup]);

  const handlePrintReport = useCallback(() => {
    playTouchSound('confirm', soundEnabled);
    window.print();
  }, [soundEnabled]);

  // Global Ctrl+K / Cmd+K Quick Jump command palette shortcut
  useEffect(() => {
    if (showIntro) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickJumpOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showIntro]);

  const canGoBack = stayInDashboard || historyStack.length > 1 || route !== 'landing';

  return (
    <div className="relative min-h-screen overflow-x-clip bg-transparent">
      {/* Lightweight 60fps running animation behind all pages */}
      <RunningBackground />

      {/* Top GPU scroll reading bar & Back-to-Top button */}
      {!showIntro && <ScrollUtilities />}

      {/* Global touch ripples, touching sounds, and floating touch popups */}
      <TouchFeedbackLayer soundEnabled={soundEnabled} popupMessage={popupMessage} />

      {showIntro ? (
        <IntroSplash
          language={language}
          onChangeLanguage={handleChangeLanguage}
          onEnter={handleEnterFromIntro}
        />
      ) : route === 'dashboard' && profile && assessment ? (
        <div key="view-dashboard" className="anim-page-enter relative">
          <DashboardShell
            user={user}
            profile={profile}
            activeTab={activeTab}
            language={language}
            canGoBack={canGoBack}
            soundEnabled={soundEnabled}
            historyCount={userHistory.length}
            allowReturnHome={!stayInDashboard}
            onChangeLanguage={handleChangeLanguage}
            onGoBack={handleGoBack}
            onOpenIntro={handleOpenIntro}
            onToggleSound={handleToggleSound}
            onSelectTab={handleSelectDashboardTab}
            onNewAssessment={() => handleStartDiscovery('')}
            onReturnHome={() => {
              if (stayInDashboard) {
                navigateTo('dashboard', 'overview');
              } else {
                navigateTo('landing', 'overview');
              }
            }}
            onOpenAuth={() => {
              pendingDiscoveryPromptRef.current = null;
              setAuthNotice(null);
              setAuthModalOpen(true);
            }}
            onSignOut={handleSignOut}
            onOpenQuickJump={() => setQuickJumpOpen(true)}
          >
            {activeTab === 'overview' && (
              <ComplianceOverview
                profile={profile}
                assessment={assessment}
                checklist={checklist}
                onNavigateTab={handleSelectDashboardTab}
                onOpenRequirement={handleOpenRequirement}
                onDownloadChecklistPdf={handleDownloadChecklistPdf}
                onExportJson={handleExportJson}
                onPrintReport={handlePrintReport}
              />
            )}

            {activeTab === 'compliance' && (
              <ComplianceListAndDetail
                assessment={assessment}
                checklist={checklist}
                selectedRequirementId={selectedRequirementId}
                onSelectRequirement={setSelectedRequirementId}
                onToggleChecklistItem={handleToggleChecklistItem}
                onPrepareDraft={handlePrepareDraft}
              />
            )}

            {activeTab === 'documents' && (
              <DocumentChecklistView
                profile={profile}
                assessment={assessment}
                checklist={checklist}
                onToggleItem={handleToggleChecklistItem}
                onResetAll={handleResetChecklist}
                onDownloadPdf={handleDownloadChecklistPdf}
              />
            )}

            {activeTab === 'roadmap' && (
              <ComplianceRoadmapView
                profile={profile}
                assessment={assessment}
                onOpenRequirement={handleOpenRequirement}
              />
            )}

            {activeTab === 'voice' && (
              <VoiceAssistantView
                profile={profile}
                assessment={assessment}
                aiConfigured={aiConfigured}
                initialLanguage={language}
              />
            )}

            {activeTab === 'application' && (
              <MockApplicationView
                profile={profile}
                assessment={assessment}
                checklist={checklist}
                initialRequirementId={draftInitialRequirementId}
              />
            )}

            {activeTab === 'assistant' && (
              <ContextualChatView
                profile={profile}
                assessment={assessment}
                messages={chatMessages}
                aiConfigured={aiConfigured}
                onAddMessage={(msg) => setChatMessages((prev) => [...prev, msg])}
              />
            )}

            {activeTab === 'history' && (
              <HistoryView
                userEmail={user?.email ?? profile.applicantEmail ?? 'Local workspace'}
                entries={userHistory}
                activeEntryId={activeHistoryId}
                onOpenEntry={handleOpenHistoryEntry}
                onDeleteEntry={handleDeleteHistoryEntry}
                onNewAssessment={() => handleStartDiscovery('')}
              />
            )}
          </DashboardShell>
        </div>
      ) : (
        <div className="relative min-h-screen bg-transparent">
          <Navbar
            user={user}
            language={language}
            canGoBack={canGoBack}
            soundEnabled={soundEnabled}
            onGoBack={handleGoBack}
            onOpenIntro={handleOpenIntro}
            onToggleSound={handleToggleSound}
            onChangeLanguage={handleChangeLanguage}
            onNavigateHome={() => {
              if (stayInDashboard) {
                navigateTo('dashboard', 'overview');
              } else {
                navigateTo('landing', activeTab);
              }
            }}
            onOpenAuth={() => {
              pendingDiscoveryPromptRef.current = null;
              setAuthNotice(null);
              setAuthModalOpen(true);
            }}
            onGetStarted={() => handleStartDiscovery('')}
            onSignOut={handleSignOut}
            onOpenDashboard={() => {
              if (profile && assessment) {
                navigateTo('dashboard', activeTab);
              } else {
                handleStartDiscovery('');
              }
            }}
          />

          <main>
            {route === 'landing' && (
              <div key="view-landing" className="anim-page-enter">
                <LandingPage
                  language={language}
                  onStartDiscovery={handleStartDiscovery}
                />
              </div>
            )}

            {route === 'discover' && (
              <div key="view-discover" className="anim-page-enter">
                <BusinessDiscovery
                  initialPrompt={discoveryInitialPrompt}
                  language={language}
                  aiConfigured={aiConfigured}
                  onComplete={handleDiscoveryComplete}
                  onCancel={handleGoBack}
                />
              </div>
            )}
          </main>
        </div>
      )}

      <QuickJumpModal
        open={quickJumpOpen}
        onClose={() => setQuickJumpOpen(false)}
        assessment={assessment}
        soundEnabled={soundEnabled}
        allowReturnHome={!stayInDashboard}
        onSelectTab={(tab) => {
          if (profile && assessment) {
            handleSelectDashboardTab(tab);
          } else {
            handleStartDiscovery('');
          }
        }}
        onOpenRequirement={handleOpenRequirement}
        onOpenIntro={handleOpenIntro}
        onReturnHome={() => {
          if (stayInDashboard) {
            navigateTo('dashboard', 'overview');
          } else {
            navigateTo('landing', activeTab);
          }
        }}
        onToggleSound={handleToggleSound}
        onChangeLanguage={handleChangeLanguage}
        onDownloadPdf={handleDownloadChecklistPdf}
        onExportJson={handleExportJson}
        onPrintReport={handlePrintReport}
      />

      <AuthModal
        open={authModalOpen}
        notice={authNotice}
        onClose={() => {
          setAuthModalOpen(false);
          setAuthNotice(null);
          pendingDiscoveryPromptRef.current = null;
        }}
        onSignIn={(nextUser) => {
          const savedHistory = loadUserHistory(nextUser.email);
          const savedPrompt = pendingDiscoveryPromptRef.current;
          pendingDiscoveryPromptRef.current = null;
          setAuthNotice(null);
          setUser(nextUser);
          setUserHistory(savedHistory);
          playTouchSound('confirm', soundEnabled);

          if (savedPrompt && savedPrompt.trim().length > 0) {
            setDiscoveryInitialPrompt(savedPrompt);
            navigateTo('discover', 'overview');
            triggerPopup(`Welcome, ${nextUser.name}`);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }

          if (savedHistory.length > 0) {
            const lastId = loadLastActiveEntryId(nextUser.email);
            const target =
              (lastId ? savedHistory.find((e) => e.id === lastId) : undefined) ?? savedHistory[0];
            setProfile(target.profile);
            setAssessment(target.assessment);
            setChecklistChecks(target.checklistChecks);
            setChatMessages(target.chatMessages);
            setActiveHistoryId(target.id);
            setSelectedRequirementId(null);
            setDraftInitialRequirementId(null);
            setHistoryStack([{ route: 'dashboard', tab: 'overview' }]);
            setRoute('dashboard');
            setActiveTab('overview');
            saveLastActiveEntryId(nextUser.email, target.id);
            triggerPopup(
              `Welcome back, ${nextUser.name} (${savedHistory.length} saved)`
            );
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }

          // Fresh account with no saved history yet
          setProfile(null);
          setAssessment(null);
          setChecklistChecks({});
          setChatMessages([]);
          setActiveHistoryId(null);
          setDiscoveryInitialPrompt(savedPrompt ?? '');
          navigateTo('discover', 'overview');
          triggerPopup(`Welcome, ${nextUser.name}`);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <SignOutConfirmModal
        open={signOutModalOpen}
        userEmail={user?.email}
        onStay={() => {
          setSignOutModalOpen(false);
          playTouchSound('toggle', soundEnabled);
          triggerPopup('Staying in dashboard');
        }}
        onConfirmSignOut={() => {
          setSignOutModalOpen(false);
          handleSignOut();
        }}
      />
    </div>
  );
}
