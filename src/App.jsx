import React, { useState, useEffect, useMemo } from 'react';
import {
  Dumbbell,
  Calendar as CalendarIcon,
  BarChart3,
  User,
  Settings,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Check,
  Clock,
  Weight,
  TrendingUp,
  Download,
  RefreshCw,
  Award,
  X
} from 'lucide-react';

// Polskie nazwy miesięcy (mianownik i dopełniacz)
const MONTHS_NOMINATIVE = [
  'Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec',
  'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'
];

const MONTHS_GENITIVE = [
  'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca',
  'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'
];

const DAYS_OF_WEEK_FULL = [
  'Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'
];

const DAYS_SHORT = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Nd'];

// Przykładowe dane startowe (zgodne ze zrzutem ekranu)
const SAMPLE_WORKOUTS = {
  '2025-04-01': {
    id: '2025-04-01',
    date: '2025-04-01',
    duration: 50,
    exercises: [
      {
        id: 'ex-101',
        name: 'Wyciskanie sztangi na ławce',
        sets: [
          { id: 's-1', weight: 60, reps: 12 },
          { id: 's-2', weight: 65, reps: 10 },
          { id: 's-3', weight: 65, reps: 8 }
        ]
      }
    ]
  },
  '2025-04-03': {
    id: '2025-04-03',
    date: '2025-04-03',
    duration: 45,
    exercises: [
      {
        id: 'ex-102',
        name: 'Martwy ciąg',
        sets: [
          { id: 's-4', weight: 100, reps: 8 },
          { id: 's-5', weight: 110, reps: 6 },
          { id: 's-6', weight: 120, reps: 5 }
        ]
      }
    ]
  },
  '2025-04-07': {
    id: '2025-04-07',
    date: '2025-04-07',
    duration: 40,
    exercises: [
      {
        id: 'ex-103',
        name: 'Przysiady ze sztangą',
        sets: [
          { id: 's-7', weight: 80, reps: 10 },
          { id: 's-8', weight: 85, reps: 10 }
        ]
      }
    ]
  },
  '2025-04-10': {
    id: '2025-04-10',
    date: '2025-04-10',
    duration: 55,
    exercises: [
      {
        id: 'ex-104',
        name: 'Wiosłowanie sztangą',
        sets: [
          { id: 's-9', weight: 60, reps: 12 },
          { id: 's-10', weight: 65, reps: 10 }
        ]
      }
    ]
  },
  '2025-04-14': {
    id: '2025-04-14',
    date: '2025-04-14',
    duration: 45,
    exercises: [
      {
        id: 'ex-105',
        name: 'Wyciskanie sztangi na ławce',
        sets: [
          { id: 's-11', weight: 60, reps: 12 },
          { id: 's-12', weight: 70, reps: 10 }
        ]
      }
    ]
  },
  '2025-04-16': {
    id: '2025-04-16',
    date: '2025-04-16',
    duration: 40,
    exercises: [
      {
        id: 'ex-106',
        name: 'Wyciskanie żołnierskie',
        sets: [
          { id: 's-13', weight: 40, reps: 12 },
          { id: 's-14', weight: 45, reps: 10 }
        ]
      }
    ]
  },
  '2025-04-18': {
    id: '2025-04-18',
    date: '2025-04-18',
    duration: 50,
    exercises: [
      {
        id: 'ex-107',
        name: 'Przysiady ze sztangą',
        sets: [
          { id: 's-15', weight: 80, reps: 12 },
          { id: 's-16', weight: 90, reps: 8 }
        ]
      }
    ]
  },
  '2025-04-25': {
    id: '2025-04-25',
    date: '2025-04-25',
    duration: 45,
    exercises: [
      {
        id: 'ex-1',
        name: 'Wyciskanie sztangi na ławce',
        sets: [
          { id: 's-1', weight: 60, reps: 12 },
          { id: 's-2', weight: 70, reps: 10 },
          { id: 's-3', weight: 70, reps: 8 }
        ]
      },
      {
        id: 'ex-2',
        name: 'Przysiady ze sztangą',
        sets: [
          { id: 's-4', weight: 80, reps: 12 },
          { id: 's-5', weight: 90, reps: 10 },
          { id: 's-6', weight: 90, reps: 8 }
        ]
      },
      {
        id: 'ex-3',
        name: 'Wiosłowanie sztangą',
        sets: [
          { id: 's-7', weight: 60, reps: 12 },
          { id: 's-8', weight: 60, reps: 10 }
        ]
      }
    ]
  }
};

// Funkcje pomocnicze do dat i obliczeń
const toDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const parseDateKey = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const formatPolishDate = (dateKey) => {
  const d = parseDateKey(dateKey);
  return `${d.getDate()} ${MONTHS_GENITIVE[d.getMonth()]} ${d.getFullYear()}`;
};

const formatDayOfWeek = (dateKey) => {
  const d = parseDateKey(dateKey);
  return DAYS_OF_WEEK_FULL[d.getDay()];
};

const calculateWorkoutVolume = (workout) => {
  if (!workout || !workout.exercises) return 0;
  return workout.exercises.reduce((total, ex) => {
    const exVol = (ex.sets || []).reduce((sum, s) => {
      const w = parseFloat(s.weight) || 0;
      const r = parseInt(s.reps, 10) || 0;
      return sum + w * r;
    }, 0);
    return total + exVol;
  }, 0);
};

const formatNumber = (num) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
};

const STORAGE_KEY = 'gymlog_workouts_v1';

export default function App() {
  // Stan aplikacji i zakładki
  const [workouts, setWorkouts] = useState({});
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState('calendar'); // 'calendar' | 'stats' | 'profile'
  const [screen, setScreen] = useState('main'); // 'main' | 'editor'

  // Kalendarz - domyślnie kwiecień 2025, żeby pokazać przykładowy widok z makiety
  const [viewYear, setViewYear] = useState(2025);
  const [viewMonth, setViewMonth] = useState(3); // 0-indexed: 3 = Kwiecień
  const [selectedDateKey, setSelectedDateKey] = useState('2025-04-25');

  // Edytor treningu
  const [draftWorkout, setDraftWorkout] = useState(null);

  // Toast / powiadomienie (zamiast alert)
  const [toast, setToast] = useState(null);

  // Modal potwierdzenia usunięcia (zamiast confirm)
  const [confirmModal, setConfirmModal] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  // Ładowanie z localStorage przy pierwszym uruchomieniu
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setWorkouts(JSON.parse(saved));
      } else {
        setWorkouts(SAMPLE_WORKOUTS);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_WORKOUTS));
      }
    } catch (e) {
      setWorkouts(SAMPLE_WORKOUTS);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Zapisywanie do localStorage po każdej zmianie
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));
    } catch (e) {
      console.error('Błąd zapisu do localStorage', e);
    }
  }, [workouts, isLoaded]);

  // Generowanie siatki dni w kalendarzu (start od poniedziałku)
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const lastDayOfMonth = new Date(viewYear, viewMonth + 1, 0);

    // Dzień tygodnia: 0 = Niedziela -> zamieniamy na 0 = Poniedziałek, ..., 6 = Niedziela
    let startOffset = firstDayOfMonth.getDay() - 1;
    if (startOffset < 0) startOffset = 6;

    const days = [];
    // Dni z poprzedniego miesiąca
    const prevMonthLastDay = new Date(viewYear, viewMonth, 0).getDate();
    for (let i = startOffset - 1; i >= 0; i--) {
      const d = new Date(viewYear, viewMonth - 1, prevMonthLastDay - i);
      days.push({ date: d, key: toDateKey(d), currentMonth: false });
    }
    // Dni z bieżącego miesiąca
    for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
      const d = new Date(viewYear, viewMonth, i);
      days.push({ date: d, key: toDateKey(d), currentMonth: true });
    }
    // Dni z kolejnego miesiąca do pełnych tygodni
    const remaining = 7 - (days.length % 7);
    if (remaining < 7) {
      for (let i = 1; i <= remaining; i++) {
        const d = new Date(viewYear, viewMonth + 1, i);
        days.push({ date: d, key: toDateKey(d), currentMonth: false });
      }
    }
    return days;
  }, [viewYear, viewMonth]);

  // Liczba treningów w aktualnie oglądanym miesiącu
  const monthlyWorkoutCount = useMemo(() => {
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    return Object.keys(workouts).filter((k) => k.startsWith(prefix)).length;
  }, [workouts, viewYear, viewMonth]);

  // Trening dla wybranego dnia lub ostatni trening
  const previewWorkout = useMemo(() => {
    if (workouts[selectedDateKey]) {
      return workouts[selectedDateKey];
    }
    const keys = Object.keys(workouts).sort().reverse();
    return keys.length > 0 ? workouts[keys[0]] : null;
  }, [workouts, selectedDateKey]);

  // Statystyki ogólne
  const stats = useMemo(() => {
    const list = Object.values(workouts).sort((a, b) => b.date.localeCompare(a.date));
    const totalWorkouts = list.length;
    const totalVolume = list.reduce((sum, w) => sum + calculateWorkoutVolume(w), 0);
    const avgDuration = totalWorkouts
      ? Math.round(list.reduce((sum, w) => sum + (Number(w.duration) || 0), 0) / totalWorkouts)
      : 0;

    // Rekordy osobiste (maksymalny ciężar dla nazwy ćwiczenia)
    const prs = {};
    list.forEach((w) => {
      (w.exercises || []).forEach((ex) => {
        const name = (ex.name || '').trim();
        if (!name) return;
        (ex.sets || []).forEach((s) => {
          const weight = parseFloat(s.weight) || 0;
          const reps = parseInt(s.reps, 10) || 0;
          if (!prs[name] || weight > prs[name].weight || (weight === prs[name].weight && reps > prs[name].reps)) {
            prs[name] = { weight, reps, date: w.date };
          }
        });
      });
    });

    const prList = Object.entries(prs)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.weight - a.weight);

    return { list, totalWorkouts, totalVolume, avgDuration, prList };
  }, [workouts]);

  // Nawigacja po miesiącach
  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  // Otwieranie edytora treningu
  const openEditor = (dateKey) => {
    const existing = workouts[dateKey];
    if (existing) {
      // Głęboka kopia do edycji
      setDraftWorkout(JSON.parse(JSON.stringify(existing)));
    } else {
      setDraftWorkout({
        id: dateKey,
        date: dateKey,
        duration: 45,
        exercises: [
          {
            id: `ex-${Date.now()}`,
            name: '',
            sets: [
              { id: `s-${Date.now()}-1`, weight: '', reps: '' },
              { id: `s-${Date.now()}-2`, weight: '', reps: '' },
              { id: `s-${Date.now()}-3`, weight: '', reps: '' }
            ]
          }
        ]
      });
    }
    setSelectedDateKey(dateKey);
    setScreen('editor');
  };

  // Operacje w edytorze
  const addExercise = () => {
    setDraftWorkout((prev) => ({
      ...prev,
      exercises: [
        ...prev.exercises,
        {
          id: `ex-${Date.now()}`,
          name: '',
          sets: [
            { id: `s-${Date.now()}-1`, weight: '', reps: '' },
            { id: `s-${Date.now()}-2`, weight: '', reps: '' }
          ]
        }
      ]
    }));
  };

  const updateExerciseName = (exId, name) => {
    setDraftWorkout((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) => (ex.id === exId ? { ...ex, name } : ex))
    }));
  };

  const deleteExercise = (exId) => {
    setDraftWorkout((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((ex) => ex.id !== exId)
    }));
  };

  const addSet = (exId) => {
    setDraftWorkout((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) => {
        if (ex.id !== exId) return ex;
        const lastSet = ex.sets[ex.sets.length - 1];
        return {
          ...ex,
          sets: [
            ...ex.sets,
            {
              id: `s-${Date.now()}-${Math.random()}`,
              weight: lastSet ? lastSet.weight : '',
              reps: lastSet ? lastSet.reps : ''
            }
          ]
        };
      })
    }));
  };

  const updateSetField = (exId, setId, field, value) => {
    setDraftWorkout((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) => {
        if (ex.id !== exId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) => (s.id === setId ? { ...s, [field]: value } : s))
        };
      })
    }));
  };

  const removeSet = (exId, setId) => {
    setDraftWorkout((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) => {
        if (ex.id !== exId) return ex;
        return {
          ...ex,
          sets: ex.sets.filter((s) => s.id !== setId)
        };
      })
    }));
  };

  const saveWorkout = () => {
    if (!draftWorkout) return;
    // Oczyszczanie pustych ćwiczeń bez nazwy i bez serii
    const cleanedExercises = draftWorkout.exercises
      .filter((ex) => ex.name.trim() !== '' || ex.sets.some((s) => s.weight !== '' || s.reps !== ''))
      .map((ex) => ({
        ...ex,
        name: ex.name.trim() || 'Ćwiczenie',
        sets: ex.sets.map((s) => ({
          ...s,
          weight: s.weight === '' ? 0 : parseFloat(s.weight),
          reps: s.reps === '' ? 0 : parseInt(s.reps, 10)
        }))
      }));

    if (cleanedExercises.length === 0) {
      showToast('Dodaj przynajmniej jedno ćwiczenie');
      return;
    }

    const toSave = {
      ...draftWorkout,
      duration: parseInt(draftWorkout.duration, 10) || 45,
      exercises: cleanedExercises
    };

    setWorkouts((prev) => ({ ...prev, [toSave.date]: toSave }));
    setScreen('main');
    showToast('Trening zapisany!');
  };

  const requestDeleteWorkout = () => {
    if (!draftWorkout) return;
    setConfirmModal({
      title: 'Usuń trening?',
      description: `Czy na pewno chcesz usunąć trening z dnia ${formatPolishDate(draftWorkout.date)}?`,
      onConfirm: () => {
        setWorkouts((prev) => {
          const copy = { ...prev };
          delete copy[draftWorkout.date];
          return copy;
        });
        setConfirmModal(null);
        setScreen('main');
        showToast('Trening usunięty');
      }
    });
  };

  // Funkcje w zakładce Profil
  const handleLoadSampleData = () => {
    setWorkouts(SAMPLE_WORKOUTS);
    setViewYear(2025);
    setViewMonth(3);
    setSelectedDateKey('2025-04-25');
    showToast('Wczytano przykładowe dane');
  };

  const handleExportJSON = () => {
    try {
      const dataStr = JSON.stringify(workouts, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gymlog-backup-${toDateKey(new Date())}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Wyeksportowano plik JSON');
    } catch (e) {
      showToast('Błąd eksportu');
    }
  };

  const handleClearAll = () => {
    setConfirmModal({
      title: 'Wyczyścić wszystkie dane?',
      description: 'Ta operacja usunie wszystkie zapisane treningi z pamięci telefonu.',
      onConfirm: () => {
        setWorkouts({});
        setConfirmModal(null);
        showToast('Wszystkie dane zostały usunięte');
      }
    });
  };

  return (
    <div className="min-h-screen w-full bg-[#040812] text-white flex items-center justify-center sm:p-6 font-sans antialiased">
      {/* Ramka telefonu (iOS-like) na desktopie, pełny ekran na telefonie */}
      <div className="relative w-full sm:w-[400px] h-screen sm:h-[844px] bg-[#080f1e] sm:rounded-[48px] sm:border-[8px] sm:border-[#1e293b] sm:shadow-[0_25px_80px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden">
        
        {/* Pasek statusu iOS (widoczny jako ozdoba na większych ekranach) */}
        <div className="hidden sm:flex items-center justify-between px-7 pt-3 pb-1 text-xs font-semibold text-white/90 shrink-0">
          <span>9:41</span>
          <div className="w-24 h-6 bg-black rounded-full mx-auto" />
          <div className="flex items-center gap-1.5">
            <div className="flex items-end gap-[2px] h-2.5">
              <div className="w-[3px] h-1 bg-white rounded-sm" />
              <div className="w-[3px] h-1.5 bg-white rounded-sm" />
              <div className="w-[3px] h-2 bg-white rounded-sm" />
              <div className="w-[3px] h-2.5 bg-white rounded-sm" />
            </div>
            <div className="w-5 h-2.5 border border-white/60 rounded-[4px] p-[1px] flex items-center">
              <div className="w-full h-full bg-white rounded-[2px]" />
            </div>
          </div>
        </div>

        {/* EKRAN EDYTORA TRENINGU */}
        {screen === 'editor' && draftWorkout ? (
          <div className="flex flex-col flex-1 min-h-0">
            {/* Górny pasek edytora */}
            <header className="flex items-center justify-between px-4 py-3.5 shrink-0 border-b border-[#1a2947]/60">
              <button
                onClick={() => setScreen('main')}
                className="flex items-center gap-1 text-[#3b82f6] font-medium text-base active:opacity-70 transition-opacity py-1 pr-2"
              >
                <ChevronLeft className="w-5 h-5" />
                <span>Kalendarz</span>
              </button>
              <h1 className="text-lg font-bold tracking-tight">Trening</h1>
              <button
                onClick={requestDeleteWorkout}
                className="p-2 text-[#3b82f6] hover:text-red-400 active:scale-95 transition-all"
                title="Usuń trening"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </header>

            {/* Zawartość edytora (scrollowana) */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {/* Karta z datą i czasem trwania */}
              <div className="bg-[#111d35] border border-[#1a2947] rounded-2xl p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#1a2947] flex items-center justify-center text-[#3b82f6] shrink-0">
                  <CalendarIcon className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-lg font-bold text-white leading-tight">
                    {formatPolishDate(draftWorkout.date)}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-sm text-[#94a3b8]">
                    <span>{formatDayOfWeek(draftWorkout.date)}</span>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="1"
                        max="300"
                        value={draftWorkout.duration}
                        onChange={(e) =>
                          setDraftWorkout((prev) => ({ ...prev, duration: e.target.value }))
                        }
                        className="w-12 bg-[#1a2947] border border-[#2a3f68] rounded-md px-1.5 py-0.5 text-center text-white text-xs font-semibold focus:outline-none focus:border-[#3b82f6]"
                      />
                      <span>min</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lista ćwiczeń */}
              {draftWorkout.exercises.map((exercise, exIndex) => (
                <div
                  key={exercise.id}
                  className="bg-[#111d35] border border-[#1a2947] rounded-2xl p-4 space-y-3"
                >
                  {/* Nazwa ćwiczenia + usuń */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={`Ćwiczenie ${exIndex + 1} (np. Wyciskanie sztangi)`}
                      value={exercise.name}
                      onChange={(e) => updateExerciseName(exercise.id, e.target.value)}
                      className="flex-1 bg-[#1a2947] border border-[#24375e] rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white placeholder-[#64748b] focus:outline-none focus:border-[#3b82f6] transition-colors"
                    />
                    <button
                      onClick={() => deleteExercise(exercise.id)}
                      className="p-2 text-[#64748b] hover:text-red-400 active:scale-95 transition-all"
                      title="Usuń ćwiczenie"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Nagłówki kolumn serii */}
                  <div className="grid grid-cols-[44px_1fr_1fr_28px] gap-2 px-1 text-[11px] font-medium text-[#94a3b8] text-center">
                    <span>Seria</span>
                    <span>Ciężar (kg)</span>
                    <span>Powtórzenia</span>
                    <span />
                  </div>

                  {/* Wiersze serii */}
                  <div className="space-y-2">
                    {exercise.sets.map((s, setIdx) => (
                      <div
                        key={s.id}
                        className="grid grid-cols-[44px_1fr_1fr_28px] gap-2 items-center"
                      >
                        <div className="text-center text-sm font-semibold text-[#cbd5e1] bg-[#0d172a] rounded-lg py-2 border border-[#1a2947]/80">
                          {setIdx + 1}
                        </div>
                        <input
                          type="number"
                          inputMode="decimal"
                          placeholder="0"
                          value={s.weight}
                          onChange={(e) =>
                            updateSetField(exercise.id, s.id, 'weight', e.target.value)
                          }
                          className="w-full bg-[#1a2947] border border-[#24375e] rounded-lg py-2 px-2 text-center text-sm font-semibold text-white focus:outline-none focus:border-[#3b82f6]"
                        />
                        <input
                          type="number"
                          inputMode="numeric"
                          placeholder="0"
                          value={s.reps}
                          onChange={(e) =>
                            updateSetField(exercise.id, s.id, 'reps', e.target.value)
                          }
                          className="w-full bg-[#1a2947] border border-[#24375e] rounded-lg py-2 px-2 text-center text-sm font-semibold text-white focus:outline-none focus:border-[#3b82f6]"
                        />
                        <button
                          onClick={() => removeSet(exercise.id, s.id)}
                          className="flex items-center justify-center text-[#64748b] hover:text-red-400 active:scale-90 transition-colors"
                          title="Usuń serię"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Przycisk + Dodaj serię */}
                  <button
                    onClick={() => addSet(exercise.id)}
                    className="w-full py-2 mt-1 rounded-xl border border-dashed border-[#2a3f68] text-xs font-semibold text-[#3b82f6] hover:bg-[#1a2947]/50 active:scale-[0.98] transition-all flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Dodaj serię</span>
                  </button>
                </div>
              ))}

              {/* Przycisk + Dodaj ćwiczenie */}
              <button
                onClick={addExercise}
                className="w-full py-3.5 rounded-2xl border border-[#2563eb] bg-[#111d35]/40 text-[#3b82f6] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#111d35] active:scale-[0.98] transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Dodaj ćwiczenie</span>
              </button>
            </div>

            {/* Dolny przycisk Zapisz trening */}
            <div className="p-4 pt-3 bg-[#080f1e] border-t border-[#1a2947]/60 shrink-0">
              <button
                onClick={saveWorkout}
                className="w-full py-3.5 rounded-2xl bg-[#2563eb] hover:bg-[#3b82f6] text-white font-bold text-base shadow-[0_8px_24px_rgba(37,99,235,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" />
                <span>Zapisz trening</span>
              </button>
            </div>
          </div>
        ) : (
          /* GŁÓWNE EKRANY Z DOLNĄ NAWIGACJĄ */
          <>
            {/* ZAKŁADKA 1: KALENDARZ */}
            {activeTab === 'calendar' && (
              <div className="flex flex-col flex-1 min-h-0 overflow-y-auto px-4 pt-3 pb-4">
                {/* Header z logo */}
                <header className="flex items-center justify-between mb-5 px-1">
                  <div className="w-9 h-9 rounded-xl bg-[#2563eb]/15 flex items-center justify-center text-[#3b82f6]">
                    <Dumbbell className="w-6 h-6" />
                  </div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-white">GymLog</h1>
                  <button
                    onClick={() => setActiveTab('profile')}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-[#94a3b8] hover:text-white active:scale-95 transition-all"
                    title="Ustawienia"
                  >
                    <Settings className="w-5 h-5" />
                  </button>
                </header>

                {/* Nawigacja miesiąca */}
                <div className="flex items-center justify-between px-2 mb-4">
                  <button
                    onClick={prevMonth}
                    className="p-2 text-[#3b82f6] hover:bg-[#111d35] rounded-xl active:scale-90 transition-all"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <h2 className="text-lg font-bold text-white">
                    {MONTHS_NOMINATIVE[viewMonth]} {viewYear}
                  </h2>
                  <button
                    onClick={nextMonth}
                    className="p-2 text-[#3b82f6] hover:bg-[#111d35] rounded-xl active:scale-90 transition-all"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                {/* Dni tygodnia */}
                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                  {DAYS_SHORT.map((d) => (
                    <div key={d} className="text-xs font-medium text-[#94a3b8]">
                      {d}
                    </div>
                  ))}
                </div>

                {/* Siatka dni */}
                <div className="grid grid-cols-7 gap-y-1.5 gap-x-1 text-center mb-5">
                  {calendarDays.map((dayObj) => {
                    const hasWorkout = Boolean(workouts[dayObj.key]);
                    const isSelected = selectedDateKey === dayObj.key;

                    return (
                      <button
                        key={dayObj.key}
                        onClick={() => {
                          setSelectedDateKey(dayObj.key);
                          if (!dayObj.currentMonth) {
                            setViewMonth(dayObj.date.getMonth());
                            setViewYear(dayObj.date.getFullYear());
                          }
                        }}
                        className={`h-10 w-10 mx-auto rounded-full flex items-center justify-center text-sm font-semibold transition-all active:scale-90 ${
                          isSelected
                            ? 'bg-[#2563eb] text-white shadow-[0_0_16px_rgba(37,99,235,0.6)]'
                            : hasWorkout
                            ? 'border-2 border-[#3b82f6] text-white bg-[#111d35]'
                            : dayObj.currentMonth
                            ? 'text-white/90 hover:bg-[#111d35]'
                            : 'text-[#475569]'
                        }`}
                      >
                        {dayObj.date.getDate()}
                      </button>
                    );
                  })}
                </div>

                {/* Karta podsumowania miesiąca */}
                <div className="bg-[#111d35] border border-[#1a2947] rounded-2xl p-4 mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#2563eb]/15 flex items-center justify-center text-[#3b82f6]">
                      <Dumbbell className="w-5 h-5" />
                    </div>
                    <div className="text-sm font-medium text-[#cbd5e1] leading-snug">
                      Liczba treningów<br />w tym miesiącu
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-[#3b82f6]" />
                    <span className="text-3xl font-extrabold text-white">{monthlyWorkoutCount}</span>
                  </div>
                </div>

                {/* Karta ostatniego / wybranego treningu */}
                {previewWorkout ? (
                  <button
                    onClick={() => openEditor(previewWorkout.date)}
                    className="w-full text-left bg-[#111d35] border border-[#1a2947] hover:border-[#2563eb]/60 rounded-2xl p-4 mb-4 transition-all active:scale-[0.98]"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-bold text-white">
                        {workouts[selectedDateKey] ? 'Wybrany trening' : 'Ostatni trening'}
                      </span>
                      <span className="text-xs text-[#94a3b8]">
                        {formatPolishDate(previewWorkout.date)}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#1a2947]">
                      <div className="flex flex-col items-center justify-center text-center">
                        <Dumbbell className="w-4 h-4 text-[#3b82f6] mb-1" />
                        <span className="text-xs font-bold text-white">
                          {previewWorkout.exercises.length} ćwiczenia
                        </span>
                      </div>
                      <div className="flex flex-col items-center justify-center text-center border-x border-[#1a2947]">
                        <Clock className="w-4 h-4 text-[#3b82f6] mb-1" />
                        <span className="text-xs font-bold text-white">
                          {previewWorkout.duration} min
                        </span>
                      </div>
                      <div className="flex flex-col items-center justify-center text-center">
                        <Weight className="w-4 h-4 text-[#3b82f6] mb-1" />
                        <span className="text-xs font-bold text-white">
                          {formatNumber(calculateWorkoutVolume(previewWorkout))} kg
                        </span>
                      </div>
                    </div>
                  </button>
                ) : (
                  <div className="bg-[#111d35] border border-[#1a2947] rounded-2xl p-5 mb-4 text-center text-sm text-[#94a3b8]">
                    Brak zapisanych treningów. Kliknij przycisk poniżej, aby dodać pierwszy!
                  </div>
                )}

                {/* Główny przycisk + Dodaj trening */}
                <div className="mt-auto pt-1">
                  <button
                    onClick={() => openEditor(selectedDateKey)}
                    className="w-full py-3.5 rounded-2xl bg-[#2563eb] hover:bg-[#3b82f6] text-white font-bold text-base shadow-[0_8px_24px_rgba(37,99,235,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    <span>{workouts[selectedDateKey] ? 'Edytuj trening' : 'Dodaj trening'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* ZAKŁADKA 2: STATYSTYKI */}
            {activeTab === 'stats' && (
              <div className="flex flex-col flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-4 space-y-4">
                <header className="px-1">
                  <h1 className="text-2xl font-extrabold tracking-tight text-white">Statystyki</h1>
                  <p className="text-xs text-[#94a3b8] mt-0.5">Twoje postępy i historia treningów</p>
                </header>

                {/* Kafelki podsumowania */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="bg-[#111d35] border border-[#1a2947] rounded-2xl p-3 text-center">
                    <div className="text-xl font-extrabold text-white">{stats.totalWorkouts}</div>
                    <div className="text-[11px] text-[#94a3b8] mt-0.5">Treningów</div>
                  </div>
                  <div className="bg-[#111d35] border border-[#1a2947] rounded-2xl p-3 text-center">
                    <div className="text-xl font-extrabold text-[#3b82f6]">
                      {stats.totalVolume >= 1000
                        ? `${(stats.totalVolume / 1000).toFixed(1)}t`
                        : `${stats.totalVolume}kg`}
                    </div>
                    <div className="text-[11px] text-[#94a3b8] mt-0.5">Łączny ciężar</div>
                  </div>
                  <div className="bg-[#111d35] border border-[#1a2947] rounded-2xl p-3 text-center">
                    <div className="text-xl font-extrabold text-white">{stats.avgDuration}m</div>
                    <div className="text-[11px] text-[#94a3b8] mt-0.5">Śr. czas</div>
                  </div>
                </div>

                {/* Rekordy osobiste */}
                <section>
                  <div className="flex items-center gap-2 mb-2.5 px-1">
                    <Award className="w-4 h-4 text-[#3b82f6]" />
                    <h2 className="text-sm font-bold text-white">Rekordy osobiste (Maks. ciężar)</h2>
                  </div>
                  {stats.prList.length > 0 ? (
                    <div className="bg-[#111d35] border border-[#1a2947] rounded-2xl divide-y divide-[#1a2947]">
                      {stats.prList.map((pr) => (
                        <div key={pr.name} className="p-3.5 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-white truncate">{pr.name}</div>
                            <div className="text-[11px] text-[#94a3b8]">{formatPolishDate(pr.date)}</div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-sm font-extrabold text-[#3b82f6]">{pr.weight} kg</span>
                            <span className="text-xs text-[#94a3b8] ml-1">× {pr.reps}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-[#111d35] border border-[#1a2947] rounded-2xl p-4 text-xs text-[#94a3b8] text-center">
                      Zapisz trening, aby zobaczyć swoje rekordy.
                    </div>
                  )}
                </section>

                {/* Historia treningów */}
                <section>
                  <h2 className="text-sm font-bold text-white mb-2.5 px-1">Historia treningów</h2>
                  <div className="space-y-2.5">
                    {stats.list.length > 0 ? (
                      stats.list.map((w) => (
                        <button
                          key={w.date}
                          onClick={() => openEditor(w.date)}
                          className="w-full text-left bg-[#111d35] border border-[#1a2947] hover:border-[#2563eb]/60 rounded-2xl p-3.5 flex items-center justify-between transition-all active:scale-[0.98]"
                        >
                          <div>
                            <div className="text-sm font-bold text-white">{formatPolishDate(w.date)}</div>
                            <div className="text-xs text-[#94a3b8] mt-0.5">
                              {w.exercises.length} ćwiczeń • {w.duration} min
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-bold text-[#3b82f6]">
                              {formatNumber(calculateWorkoutVolume(w))} kg
                            </div>
                            <div className="text-[10px] text-[#64748b]">Edytuj →</div>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="bg-[#111d35] border border-[#1a2947] rounded-2xl p-4 text-xs text-[#94a3b8] text-center">
                        Historia jest pusta.
                      </div>
                    )}
                  </div>
                </section>
              </div>
            )}

            {/* ZAKŁADKA 3: PROFIL / USTAWIENIA */}
            {activeTab === 'profile' && (
              <div className="flex flex-col flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-4 space-y-4">
                <header className="px-1">
                  <h1 className="text-2xl font-extrabold tracking-tight text-white">Profil</h1>
                  <p className="text-xs text-[#94a3b8] mt-0.5">Zarządzanie lokalnymi danymi</p>
                </header>

                <div className="bg-[#111d35] border border-[#1a2947] rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#2563eb]/20 flex items-center justify-center text-[#3b82f6]">
                    <Dumbbell className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-white">GymLog iOS</div>
                    <div className="text-xs text-[#94a3b8]">
                      Dane zapisywane lokalnie w pamięci urządzenia
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    onClick={handleLoadSampleData}
                    className="w-full bg-[#111d35] border border-[#1a2947] hover:border-[#3b82f6]/60 rounded-2xl p-4 flex items-center gap-3.5 text-left active:scale-[0.98] transition-all"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#2563eb]/15 flex items-center justify-center text-[#3b82f6]">
                      <RefreshCw className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">Wczytaj przykładowe dane</div>
                      <div className="text-xs text-[#94a3b8]">Przywróć treningi z kwietnia 2025</div>
                    </div>
                  </button>

                  <button
                    onClick={handleExportJSON}
                    className="w-full bg-[#111d35] border border-[#1a2947] hover:border-[#3b82f6]/60 rounded-2xl p-4 flex items-center gap-3.5 text-left active:scale-[0.98] transition-all"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#2563eb]/15 flex items-center justify-center text-[#3b82f6]">
                      <Download className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">Eksportuj dane (JSON)</div>
                      <div className="text-xs text-[#94a3b8]">Pobierz kopię zapasową treningów</div>
                    </div>
                  </button>

                  <button
                    onClick={handleClearAll}
                    className="w-full bg-[#111d35] border border-[#1a2947] hover:border-red-500/50 rounded-2xl p-4 flex items-center gap-3.5 text-left active:scale-[0.98] transition-all"
                  >
                    <div className="w-9 h-9 rounded-xl bg-red-500/15 flex items-center justify-center text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-red-400">Wyczyść wszystkie dane</div>
                      <div className="text-xs text-[#94a3b8]">Usuń wszystkie zapisane treningi</div>
                    </div>
                  </button>
                </div>

                <div className="bg-[#111d35]/60 border border-[#1a2947] rounded-2xl p-4 text-xs text-[#94a3b8] leading-relaxed">
                  <strong className="text-white block mb-1">Jak zainstalować na iPhone?</strong>
                  Otwórz aplikację w przeglądarce <strong>Safari</strong>, kliknij ikonę{' '}
                  <strong>Udostępnij</strong> na dole ekranu i wybierz{' '}
                  <strong>„Dodaj do ekranu początkowego”</strong>. Aplikacja uruchomi się na pełnym ekranie jak natywna apka z iOS.
                </div>
              </div>
            )}

            {/* Dolna nawigacja (Tab Bar) */}
            <nav className="shrink-0 bg-[#0b1426]/95 backdrop-blur-md border-t border-[#1a2947] px-6 py-2.5 pb-4 sm:pb-5 flex items-center justify-around">
              <button
                onClick={() => setActiveTab('calendar')}
                className={`flex flex-col items-center gap-1 transition-colors ${
                  activeTab === 'calendar' ? 'text-[#3b82f6]' : 'text-[#64748b] hover:text-[#94a3b8]'
                }`}
              >
                <CalendarIcon className="w-5 h-5" />
                <span className="text-[10px] font-semibold">Kalendarz</span>
              </button>
              <button
                onClick={() => setActiveTab('stats')}
                className={`flex flex-col items-center gap-1 transition-colors ${
                  activeTab === 'stats' ? 'text-[#3b82f6]' : 'text-[#64748b] hover:text-[#94a3b8]'
                }`}
              >
                <BarChart3 className="w-5 h-5" />
                <span className="text-[10px] font-semibold">Statystyki</span>
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex flex-col items-center gap-1 transition-colors ${
                  activeTab === 'profile' ? 'text-[#3b82f6]' : 'text-[#64748b] hover:text-[#94a3b8]'
                }`}
              >
                <User className="w-5 h-5" />
                <span className="text-[10px] font-semibold">Profil</span>
              </button>
            </nav>
          </>
        )}

        {/* Home indicator iOS */}
        <div className="hidden sm:block absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/25 rounded-full pointer-events-none" />

        {/* Powiadomienie Toast */}
        {toast && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 bg-[#2563eb] text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg whitespace-nowrap">
            {toast}
          </div>
        )}

        {/* Modal potwierdzenia (zamiast confirm) */}
        {confirmModal && (
          <div className="absolute inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-5">
            <div className="bg-[#111d35] border border-[#1a2947] rounded-2xl p-5 w-full max-w-[300px] shadow-2xl">
              <h3 className="text-base font-bold text-white mb-1.5">{confirmModal.title}</h3>
              <p className="text-xs text-[#94a3b8] mb-5 leading-relaxed">{confirmModal.description}</p>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setConfirmModal(null)}
                  className="flex-1 py-2.5 rounded-xl bg-[#1a2947] text-white text-xs font-semibold hover:bg-[#24375e] transition-colors"
                >
                  Anuluj
                </button>
                <button
                  onClick={confirmModal.onConfirm}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-semibold transition-colors"
                >
                  Usuń
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}