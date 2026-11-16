import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  ChevronRight,
  Home,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Tablet,
  X,
  Zap,
} from 'lucide-react';
import { FriendHeartIcon } from './components/KirbyArtwork';
import { DashboardView, type AppViewId } from './components/views/DashboardView';
import { ExercisesView } from './components/views/ExercisesView';
import { IPadStudioView } from './components/views/IPadStudioView';
import { LibraryView } from './components/views/LibraryView';
import { MatrixView } from './components/views/MatrixView';
import { PomodoroPill } from './components/ui/PomodoroPill';
import { ALL_MICROTOPICS } from './data/curriculum';
import {
  loadMomoOffensiveState,
  type MomoOffensiveState,
  recordMomoStudyActivity,
} from './data/momoOffensiveEngine';
import type { PlanetId, UserStudyProfile } from './types/study';
import {
  detectNativeIPadOS,
  type DeviceModePreference,
  loadApplePencilSeen,
  loadDevicePreference,
  markApplePencilSeen,
  saveDevicePreference,
} from './utils/deviceDetection';
import { loadUserProfile, saveUserProfile } from './utils/storage';

export type CanonicalDestinationId =
  | 'trilha'
  | 'apostilas'
  | 'praticar'
  | 'lousa'
  | 'progresso';

const CANONICAL_NAV: Array<{
  id: CanonicalDestinationId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'trilha', label: 'Trilha', icon: Home },
  { id: 'apostilas', label: 'Apostilas', icon: BookOpen },
  { id: 'praticar', label: 'Praticar', icon: Zap },
  { id: 'lousa', label: 'Lousa', icon: Tablet },
  { id: 'progresso', label: 'Progresso', icon: Activity },
];

function normalizeDestination(v: string): CanonicalDestinationId {
  if (v === 'trilha' || v === 'dashboard' || v === 'ofensiva') return 'trilha';
  if (v === 'apostilas' || v === 'biblioteca' || v === 'videoaulas') return 'apostilas';
  if (v === 'praticar' || v === 'exercicios' || v === 'auto-revisao' || v === 'simulados')
    return 'praticar';
  if (v === 'lousa' || v === 'ipad-studio') return 'lousa';
  if (v === 'progresso' || v === 'matriz' || v === 'rotina') return 'progresso';
  return 'trilha';
}

export function App() {
  const [profile, setProfile] = useState<UserStudyProfile>(() =>
    loadUserProfile()
  );
  const [momoState, setMomoState] = useState<MomoOffensiveState>(() =>
    loadMomoOffensiveState()
  );
  const [devicePref, setDevicePref] = useState<DeviceModePreference>(() =>
    loadDevicePreference()
  );
  const [applePencilSeen, setApplePencilSeen] = useState<boolean>(() =>
    loadApplePencilSeen()
  );
  const [isNativeIPad, setIsNativeIPad] = useState<boolean>(() =>
    detectNativeIPadOS()
  );

  useEffect(() => {
    const onResize = () => {
      setIsNativeIPad(detectNativeIPadOS());
    };
    const onGlobalPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'pen') {
        markApplePencilSeen();
        setApplePencilSeen(true);
      }
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('pointerdown', onGlobalPointerDown, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointerdown', onGlobalPointerDown);
    };
  }, []);

  const effectiveDeviceMode: 'ipad' | 'pc' =
    devicePref === 'ipad'
      ? 'ipad'
      : devicePref === 'pc'
        ? 'pc'
        : isNativeIPad || applePencilSeen
          ? 'ipad'
          : 'pc';

  const handleChangeDevicePref = (nextPref: DeviceModePreference) => {
    setDevicePref(nextPref);
    saveDevicePreference(nextPref);
  };

  const handleEarnGems = (gems: number, reason: string) => {
    setMomoState((prev) =>
      recordMomoStudyActivity(prev, {
        xpEarned: Math.max(15, Math.round(gems * 0.8)),
        gemsEarned: gems,
        reasonText: reason,
        microtopicId: profile.selectedMicrotopicId,
      })
    );
  };

  const [activeDestination, setActiveDestination] =
    useState<CanonicalDestinationId>('trilha');
  const [activeCourseId, setActiveCourseId] = useState<PlanetId>('termofluidos');
  const [exerciseScope, setExerciseScope] = useState<string>('all');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  // Pomodoro Timer State
  const [pomodoroSeconds, setPomodoroSeconds] = useState(50 * 60);
  const [pomodoroRunning, setPomodoroRunning] = useState(false);
  const [pomodoroDurationMins, setPomodoroDurationMins] = useState(50);

  useEffect(() => {
    if (!pomodoroRunning) return;
    const id = window.setInterval(() => {
      setPomodoroSeconds((prev) => {
        if (prev <= 1) {
          setPomodoroRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [pomodoroRunning]);

  const handleUpdateProfile = (next: UserStudyProfile) => {
    setProfile(next);
    saveUserProfile(next);
  };

  const handleNavigate = (view: AppViewId | string, microtopicId?: string) => {
    const dest = normalizeDestination(view);
    if (microtopicId) {
      const next = {
        ...profile,
        selectedMicrotopicId: microtopicId,
      };
      setProfile(next);
      saveUserProfile(next);
      setExerciseScope(microtopicId);
    } else {
      setExerciseScope('all');
    }
    setActiveDestination(dest);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Quick Search Keyboard Shortcut (Ctrl+K)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const searchResults = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    if (!q) return [];
    return ALL_MICROTOPICS.filter(
      (m) =>
        m.code.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q) ||
        m.unipOrigin.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [quickQuery]);

  return (
    <div className="min-h-screen bg-white text-[#3C3C3C] flex select-none">
      {/* =====================================================================
          1. LEFT RAIL (DESKTOP PC >= 1024px: 220px / TABLET: 80px)
          ===================================================================== */}
      <aside
        className={`hidden md:flex flex-col justify-between shrink-0 bg-white border-r-2 border-[#E5E5E5] transition-all duration-200 z-30 sticky top-0 h-screen ${
          sidebarCollapsed ? 'w-20' : 'w-56'
        }`}
      >
        <div className="p-4 space-y-6">
          {/* Brand Logo / Heart Header */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => handleNavigate('trilha')}
              className="flex items-center gap-2.5 cursor-pointer text-left focus:outline-none"
            >
              <FriendHeartIcon size={28} />
              {!sidebarCollapsed && (
                <div>
                  <span className="font-[var(--font-display)] font-black text-base text-[#3C3C3C] tracking-tight block leading-none">
                    StudyMyLove
                  </span>
                  <span className="text-[10px] font-bold text-[#FF6FAE] uppercase tracking-wider">
                    Thaisa & Momo
                  </span>
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((s) => !s)}
              title={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
              className="p-1.5 rounded-lg text-[#777777] hover:text-[#3C3C3C] hover:bg-[#F7F7F7] cursor-pointer"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Canonical 5 Destinations */}
          <nav className="space-y-1.5" aria-label="Navegação Canônica">
            {CANONICAL_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activeDestination === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl flex items-center gap-3 font-[var(--font-display)] font-extrabold text-xs uppercase tracking-wider transition cursor-pointer select-none ${
                    isActive
                      ? 'bg-[#DDF4FF] text-[#042C60] border-2 border-[#1CB0F6] border-b-4 border-b-[#1899D6]'
                      : 'bg-white text-[#777777] hover:bg-[#F7F7F7] hover:text-[#3C3C3C] border-2 border-transparent'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 shrink-0 ${
                      isActive ? 'text-[#1CB0F6]' : 'text-[#777777]'
                    }`}
                  />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer: Quick Device Indicator */}
        <div className="p-4 border-t-2 border-[#E5E5E5] space-y-2">
          {!sidebarCollapsed ? (
            <div className="flex items-center justify-between text-xs font-bold text-[#777777]">
              <span>Dispositivo:</span>
              <span className="uppercase text-[#1CB0F6]">
                {effectiveDeviceMode === 'ipad' ? '✏️ iPad' : '💻 PC'}
              </span>
            </div>
          ) : (
            <div className="text-center text-xs">
              {effectiveDeviceMode === 'ipad' ? '✏️' : '💻'}
            </div>
          )}
        </div>
      </aside>

      {/* =====================================================================
          2. MAIN CONTENT AREA & TOP 56px STATUS BAR
          ===================================================================== */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top 56px Status Bar */}
        <header className="sticky top-0 z-20 h-14 bg-white/95 backdrop-blur-xs border-b-2 border-[#E5E5E5] px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Left: Active Destination Label */}
          <div className="flex items-center gap-2">
            <span className="font-[var(--font-display)] font-extrabold text-sm sm:text-base text-[#3C3C3C] uppercase tracking-wide">
              {CANONICAL_NAV.find((n) => n.id === activeDestination)?.label ?? 'Trilha'}
            </span>
          </div>

          {/* Right: Duolingo HUD (🔥 Ofensiva, 💎 Gemas, 🧊 Bloqueios) + Pomodoro + Search */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Streak & Gem Badges */}
            <button
              type="button"
              onClick={() => handleNavigate('progresso')}
              title="Ver Ofensiva e Vales do Casal"
              className="h-9 px-3 rounded-full border-2 border-[#E5E5E5] hover:border-[#AFAFAF] bg-white flex items-center gap-2.5 text-xs font-[var(--font-display)] font-extrabold cursor-pointer transition"
            >
              <span className="text-[#FF9600]">🔥 {momoState.streakDays}d</span>
              <span className="text-[#CE82FF]">💎 {momoState.gems}</span>
              <span className="hidden sm:inline text-[#1CB0F6]">
                🧊 {momoState.streakFreezes}/{momoState.maxStreakFreezes}
              </span>
            </button>

            {/* Compact Pomodoro Pill (36px) */}
            <PomodoroPill
              secondsRemaining={pomodoroSeconds}
              isRunning={pomodoroRunning}
              onTogglePlay={() => setPomodoroRunning((r) => !r)}
              onReset={() => {
                setPomodoroRunning(false);
                setPomodoroSeconds(pomodoroDurationMins * 60);
              }}
              onSelectDuration={(mins) => {
                setPomodoroDurationMins(mins);
                setPomodoroSeconds(mins * 60);
                setPomodoroRunning(false);
              }}
              currentDurationMins={pomodoroDurationMins}
            />

            {/* Quick Search Shortcut */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              title="Buscar matéria (Ctrl+K)"
              className="h-9 w-9 rounded-full border-2 border-[#E5E5E5] hover:border-[#AFAFAF] bg-white flex items-center justify-center text-[#777777] hover:text-[#3C3C3C] cursor-pointer transition"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Dynamic View Stage */}
        <main className="flex-1 w-full pb-20 md:pb-8">
          {activeDestination === 'trilha' && (
            <DashboardView
              profile={profile}
              onUpdateProfile={handleUpdateProfile}
              onNavigate={handleNavigate}
              momoState={momoState}
              onUpdateMomoState={setMomoState}
              activeCourseId={activeCourseId}
              onSelectCourse={setActiveCourseId}
              deviceMode={effectiveDeviceMode}
            />
          )}

          {activeDestination === 'apostilas' && (
            <LibraryView
              profile={profile}
              onUpdateProfile={handleUpdateProfile}
              onNavigate={handleNavigate}
              deviceMode={effectiveDeviceMode}
              onEarnGems={handleEarnGems}
            />
          )}

          {activeDestination === 'praticar' && (
            <ExercisesView
              profile={profile}
              initialMicrotopicFilter={exerciseScope}
              onUpdateProfile={handleUpdateProfile}
              onNavigate={handleNavigate}
              onEarnGems={handleEarnGems}
            />
          )}

          {activeDestination === 'lousa' && (
            <IPadStudioView
              profile={profile}
              onUpdateProfile={handleUpdateProfile}
              onNavigate={handleNavigate}
              devicePref={devicePref}
              onChangeDevicePref={handleChangeDevicePref}
              onEarnGems={handleEarnGems}
            />
          )}

          {activeDestination === 'progresso' && (
            <MatrixView
              profile={profile}
              onUpdateProfile={handleUpdateProfile}
              onNavigate={handleNavigate}
              momoState={momoState}
              onUpdateMomoState={setMomoState}
              devicePref={devicePref}
              onChangeDevicePref={handleChangeDevicePref}
            />
          )}
        </main>
      </div>

      {/* =====================================================================
          3. MOBILE / TABLET BOTTOM BAR (64px)
          ===================================================================== */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t-2 border-[#E5E5E5] px-2 flex items-center justify-around z-40 select-none"
        aria-label="Navegação Inferior"
      >
        {CANONICAL_NAV.map((item) => {
          const Icon = item.icon;
          const isActive = activeDestination === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition cursor-pointer ${
                isActive ? 'text-[#1CB0F6]' : 'text-[#777777]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-[var(--font-display)] font-extrabold uppercase mt-0.5">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Quick Search Modal (Ctrl+K) */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-start justify-center pt-20 p-4">
          <div className="bg-white border-2 border-[#E5E5E5] rounded-2xl max-w-lg w-full p-4 space-y-3 shadow-2xl select-none">
            <div className="flex items-center gap-2 border-b border-[#E5E5E5] pb-2">
              <Search className="w-4 h-4 text-[#777777]" />
              <input
                type="text"
                autoFocus
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Buscar por código (ex: MEC-01) ou matéria..."
                className="w-full text-sm font-bold text-[#3C3C3C] outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-[#777777] hover:text-[#3C3C3C] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1 max-h-60 overflow-y-auto">
              {searchResults.map((mt) => (
                <button
                  key={mt.id}
                  type="button"
                  onClick={() => {
                    handleNavigate('apostilas', mt.id);
                    setSearchOpen(false);
                    setQuickQuery('');
                  }}
                  className="w-full p-2.5 rounded-xl hover:bg-[#F7F7F7] flex items-center justify-between text-left cursor-pointer"
                >
                  <div>
                    <span className="font-mono text-xs font-bold text-[#1CB0F6]">
                      {mt.code}
                    </span>
                    <span className="text-xs font-bold text-[#3C3C3C] ml-2">
                      {mt.title}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#AFAFAF]" />
                </button>
              ))}
              {quickQuery && searchResults.length === 0 && (
                <div className="p-4 text-center text-xs text-[#777777]">
                  Nenhuma matéria encontrada para "{quickQuery}".
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
