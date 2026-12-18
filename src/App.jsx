import React, { useState, useEffect, useMemo } from "react";
import {
  Calendar as CalendarIcon,
  BarChart3,
  User,
  Settings,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Check,
  Dumbbell,
  Clock,
  Weight,
  TrendingUp,
  Download,
  RefreshCw,
  Award,
  X,
} from "lucide-react";

const STORAGE_KEY = "gymlog_workouts_v1";

const MONTHS_PL = [
  "Styczeń",
  "Luty",
  "Marzec",
  "Kwiecień",
  "Maj",
  "Czerwiec",
  "Lipiec",
  "Sierpień",
  "Wrzesień",
  "Październik",
  "Listopad",
  "Grudzień",
];

const DAYS_PL = ["Pon", "Wt", "Śr", "Czw", "Pt", "Sob", "Nd"];

function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDateLabelPL(dateKey) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const weekdayNames = [
    "niedziela",
    "poniedziałek",
    "wtorek",
    "środa",
    "czwartek",
    "piątek",
    "sobota",
  ];
  const dayName = weekdayNames[dt.getDay()];
  const capitalized = dayName.charAt(0).toUpperCase() + dayName.slice(1);
  const monthsGen = [
    "stycznia",
    "lutego",
    "marca",
    "kwietnia",
    "maja",
    "czerwca",
    "lipca",
    "sierpnia",
    "września",
    "października",
    "listopada",
    "grudnia",
  ];
  return `${d} ${monthsGen[m - 1]} ${y} • ${capitalized}`;
}

function calcVolume(exercises = []) {
  return exercises.reduce((sum, ex) => {
    const exSum = (ex.sets || []).reduce((s, set) => {
      const w = Number(set.weight) || 0;
      const r = Number(set.reps) || 0;
      return s + w * r;
    }, 0);
    return sum + exSum;
  }, 0);
}

export default function App() {
  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => formatDateKey(today), [today]);

  const [workouts, setWorkouts] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
      return [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));
    } catch {
      // ignoruj błędy pamięci
    }
  }, [workouts]);

  const [viewYear, setViewYear] = useState(() => today.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => today.getMonth());
  const [selectedDate, setSelectedDate] = useState(() => todayKey);
  const [activeTab, setActiveTab] = useState("calendar");
  const [editingWorkout, setEditingWorkout] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const workoutDatesSet = useMemo(
    () => new Set(workouts.map((w) => w.date)),
    [workouts]
  );

  const monthWorkouts = useMemo(() => {
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-`;
    return workouts.filter((w) => w.date.startsWith(prefix));
  }, [workouts, viewYear, viewMonth]);

  const latestWorkout = useMemo(() => {
    if (!workouts.length) return null;
    return [...workouts].sort((a, b) => b.date.localeCompare(a.date))[0];
  }, [workouts]);

  const selectedWorkout = useMemo(
    () => workouts.find((w) => w.date === selectedDate) || null,
    [workouts, selectedDate]
  );

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

    const cells = [];
    for (let i = startOffset - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const dt = new Date(viewYear, viewMonth - 1, d);
      cells.push({ day: d, dateKey: formatDateKey(dt), inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(viewYear, viewMonth, d);
      cells.push({ day: d, dateKey: formatDateKey(dt), inMonth: true });
    }
    while (cells.length % 7 !== 0) {
      const d = cells.length - (startOffset + daysInMonth) + 1;
      const dt = new Date(viewYear, viewMonth + 1, d);
      cells.push({ day: d, dateKey: formatDateKey(dt), inMonth: false });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const openEditorForDate = (dateKey) => {
    const existing = workouts.find((w) => w.date === dateKey);
    if (existing) {
      setEditingWorkout(JSON.parse(JSON.stringify(existing)));
    } else {
      setEditingWorkout({
        id: `w-${Date.now()}`,
        date: dateKey,
        duration: 45,
        exercises: [
          {
            id: `ex-${Date.now()}`,
            name: "",
            sets: [{ weight: "", reps: "" }],
          },
        ],
      });
    }
  };

  const saveEditingWorkout = () => {
    if (!editingWorkout) return;
    const cleanedExercises = (editingWorkout.exercises || [])
      .map((ex) => ({
        ...ex,
        name: (ex.name || "").trim() || "Ćwiczenie",
        sets: (ex.sets || []).filter(
          (s) => String(s.weight).trim() !== "" || String(s.reps).trim() !== ""
        ),
      }))
      .filter((ex) => ex.sets.length > 0 || ex.name !== "Ćwiczenie");

    if (cleanedExercises.length === 0) {
      showToast("Dodaj przynajmniej jedno ćwiczenie i serię");
      return;
    }

    const normalized = {
      ...editingWorkout,
      duration: Math.max(1, Number(editingWorkout.duration) || 45),
      exercises: cleanedExercises.map((ex) => ({
        ...ex,
        sets:
          ex.sets.length > 0
            ? ex.sets.map((s) => ({
                weight: Number(s.weight) || 0,
                reps: Number(s.reps) || 0,
              }))
            : [{ weight: 0, reps: 0 }],
      })),
    };

    setWorkouts((prev) => {
      const idx = prev.findIndex((w) => w.date === normalized.date);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = normalized;
        return copy;
      }
      return [...prev, normalized];
    });
    setSelectedDate(normalized.date);
    setEditingWorkout(null);
    showToast("Zapisano trening");
  };

  const deleteWorkoutByDate = (dateKey) => {
    setWorkouts((prev) => prev.filter((w) => w.date !== dateKey));
    setEditingWorkout(null);
    showToast("Usunięto trening");
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const stats = useMemo(() => {
    const totalWorkouts = workouts.length;
    const totalVolume = workouts.reduce(
      (sum, w) => sum + calcVolume(w.exercises),
      0
    );
    const maxWeights = {};
    workouts.forEach((w) => {
      (w.exercises || []).forEach((ex) => {
        const key = (ex.name || "").trim();
        if (!key) return;
        const top = Math.max(0, ...(ex.sets || []).map((s) => Number(s.weight) || 0));
        if (!maxWeights[key] || top > maxWeights[key]) {
          maxWeights[key] = top;
        }
      });
    });
    const records = Object.entries(maxWeights)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    return { totalWorkouts, totalVolume, records };
  }, [workouts]);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(workouts, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gymlog-${todayKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Wyeksportowano JSON");
  };

  const resetAllData = () => {
    setWorkouts([]);
    localStorage.removeItem(STORAGE_KEY);
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedDate(todayKey);
    showToast("Wyczyszczono dane — start od zera");
  };

  const previewWorkout = selectedWorkout || latestWorkout;

  return (
    <div className="min-h-screen bg-[#040b18] text-slate-100 flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-[#061124] flex flex-col relative pb-24 shadow-2xl">
        <header className="px-5 pt-5 pb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Dumbbell className="w-7 h-7 text-[#3b82f6]" />
            <span className="text-2xl font-bold tracking-tight text-white">
              GymLog
            </span>
          </div>
          <button
            onClick={() => setActiveTab("profile")}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#0d2142]"
            aria-label="Ustawienia"
          >
            <Settings className="w-5 h-5" />
          </button>
        </header>

        {activeTab === "calendar" && (
          <main className="px-4 pt-2 space-y-3.5 flex-1">
            <div className="bg-[#0b1d3a] border border-[#173566] rounded-3xl p-4">
              <div className="flex items-center justify-between mb-4 px-1">
                <button
                  onClick={prevMonth}
                  className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-[#132f5c]"
                  aria-label="Poprzedni miesiąc"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    setViewYear(today.getFullYear());
                    setViewMonth(today.getMonth());
                    setSelectedDate(todayKey);
                  }}
                  title="Kliknij, aby wrócić do dzisiaj"
                  className="font-semibold text-[17px] text-white hover:text-[#60a5fa] transition"
                >
                  {MONTHS_PL[viewMonth]} {viewYear}
                </button>
                <button
                  onClick={nextMonth}
                  className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-[#132f5c]"
                  aria-label="Następny miesiąc"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-slate-400 mb-2">
                {DAYS_PL.map((d) => (
                  <div key={d} className="py-1 font-medium">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-sm">
                {calendarCells.map((cell) => {
                  const hasWorkout = workoutDatesSet.has(cell.dateKey);
                  const isSelected = cell.dateKey === selectedDate;
                  const isToday = cell.dateKey === todayKey;
                  return (
                    <button
                      key={cell.dateKey}
                      onClick={() => setSelectedDate(cell.dateKey)}
                      className={`h-9 w-9 mx-auto rounded-full flex items-center justify-center transition ${
                        isSelected
                          ? "bg-[#2f7cf6] text-white font-bold shadow-[0_0_0_2px_rgba(96,165,250,0.45)]"
                          : hasWorkout
                          ? "bg-[#132f5c] border-2 border-[#3b82f6] text-white font-semibold"
                          : isToday
                          ? "border border-[#3b82f6]/80 text-[#93c5fd] font-semibold"
                          : cell.inMonth
                          ? "text-slate-200 hover:bg-[#122b52]"
                          : "text-slate-600"
                      }`}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-[#0b1d3a] border border-[#173566] rounded-2xl px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Dumbbell className="w-6 h-6 text-[#3b82f6]" />
                <span className="text-sm font-medium text-slate-200">
                  Liczba treningów w tym miesiącu
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-2xl font-bold text-[#60a5fa]">
                <TrendingUp className="w-5 h-5" />
                {monthWorkouts.length}
              </div>
            </div>

            <div className="bg-[#0b1d3a] border border-[#173566] rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-white">
                  {selectedWorkout
                    ? "Wybrany trening"
                    : previewWorkout
                    ? "Ostatni trening"
                    : "Ostatni trening"}
                </span>
                <span className="text-xs text-slate-400">
                  {formatDateLabelPL(
                    selectedWorkout ? selectedDate : previewWorkout?.date || selectedDate
                  )}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-[#07142b] border border-[#15315d] rounded-xl py-2.5 px-2">
                  <Dumbbell className="w-4 h-4 mx-auto text-[#3b82f6] mb-1" />
                  <div className="text-xs font-semibold text-slate-200">
                    {previewWorkout ? `${previewWorkout.exercises.length} ćwiczeń` : "0 ćwiczeń"}
                  </div>
                </div>
                <div className="bg-[#07142b] border border-[#15315d] rounded-xl py-2.5 px-2">
                  <Clock className="w-4 h-4 mx-auto text-[#3b82f6] mb-1" />
                  <div className="text-xs font-semibold text-slate-200">
                    {previewWorkout ? `${previewWorkout.duration} min` : "0 min"}
                  </div>
                </div>
                <div className="bg-[#07142b] border border-[#15315d] rounded-xl py-2.5 px-2">
                  <Weight className="w-4 h-4 mx-auto text-[#3b82f6] mb-1" />
                  <div className="text-xs font-semibold text-slate-200">
                    {previewWorkout
                      ? `${calcVolume(previewWorkout.exercises).toLocaleString("pl-PL")} kg`
                      : "0 kg"}
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => openEditorForDate(selectedDate)}
              className="w-full py-3.5 rounded-2xl bg-[#2f7cf6] hover:bg-[#256be0] text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-blue-900/40"
            >
              <Plus className="w-5 h-5" />
              {selectedWorkout ? "Edytuj trening" : "Dodaj trening"}
            </button>
          </main>
        )}

        {activeTab === "stats" && (
          <main className="px-4 pt-3 space-y-4 flex-1">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#0b1d3a] border border-[#173566] rounded-2xl p-4">
                <div className="text-xs text-slate-400">Łącznie treningów</div>
                <div className="text-2xl font-bold text-[#60a5fa] mt-1">
                  {stats.totalWorkouts}
                </div>
              </div>
              <div className="bg-[#0b1d3a] border border-[#173566] rounded-2xl p-4">
                <div className="text-xs text-slate-400">Łączny tonaż</div>
                <div className="text-2xl font-bold text-[#60a5fa] mt-1">
                  {stats.totalVolume.toLocaleString("pl-PL")} kg
                </div>
              </div>
            </div>

            <div className="bg-[#0b1d3a] border border-[#173566] rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <Award className="w-4 h-4 text-[#3b82f6]" />
                Rekordy osobiste (max ciężar)
              </div>
              {stats.records.length === 0 ? (
                <p className="text-xs text-slate-400">Brak danych.</p>
              ) : (
                stats.records.map(([name, kg]) => (
                  <div
                    key={name}
                    className="flex justify-between text-sm bg-[#07142b] px-3 py-2 rounded-xl"
                  >
                    <span>{name}</span>
                    <span className="font-semibold text-[#60a5fa]">{kg} kg</span>
                  </div>
                ))
              )}
            </div>

            <div className="bg-[#0b1d3a] border border-[#173566] rounded-2xl p-4 space-y-2.5">
              <div className="font-semibold text-sm">Historia treningów</div>
              {workouts.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Historia jest pusta. Dodaj swój pierwszy trening w kalendarzu.
                </p>
              ) : (
                [...workouts]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((w) => (
                    <button
                      key={w.id}
                      onClick={() => {
                        setSelectedDate(w.date);
                        openEditorForDate(w.date);
                      }}
                      className="w-full text-left bg-[#07142b] hover:bg-[#11284e] px-3 py-2.5 rounded-xl flex items-center justify-between"
                    >
                      <div>
                        <div className="text-sm font-medium">{w.date}</div>
                        <div className="text-xs text-slate-400">
                          {w.exercises.length} ćwiczeń • {w.duration} min
                        </div>
                      </div>
                      <div className="text-xs font-semibold text-[#60a5fa]">
                        {calcVolume(w.exercises).toLocaleString("pl-PL")} kg
                      </div>
                    </button>
                  ))
              )}
            </div>
          </main>
        )}

        {activeTab === "profile" && (
          <main className="px-4 pt-3 space-y-3 flex-1">
            <div className="bg-[#0b1d3a] border border-[#173566] rounded-2xl p-4 space-y-2">
              <div className="font-semibold">Lokalne dane na telefonie</div>
              <p className="text-xs text-slate-400">
                Treningi są zapisywane wyłącznie w pamięci przeglądarki na tym
                urządzeniu.
              </p>
              <button
                onClick={exportJson}
                className="w-full mt-2 py-2.5 rounded-xl bg-[#132f5c] hover:bg-[#1a3e78] text-sm flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Eksportuj kopię JSON
              </button>
              <button
                onClick={resetAllData}
                className="w-full py-2.5 rounded-xl bg-red-950/70 border border-red-800/60 hover:bg-red-900/60 text-red-200 text-sm flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Wyczyść wszystkie dane (od zera)
              </button>
            </div>
          </main>
        )}

        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-[#040c1a]/95 backdrop-blur border-t border-[#142c52] grid grid-cols-3 py-2 text-xs">
          <button
            onClick={() => setActiveTab("calendar")}
            className={`flex flex-col items-center gap-1 py-1 ${
              activeTab === "calendar"
                ? "text-[#60a5fa] font-semibold"
                : "text-slate-400"
            }`}
          >
            <CalendarIcon className="w-5 h-5" />
            Kalendarz
          </button>
          <button
            onClick={() => setActiveTab("stats")}
            className={`flex flex-col items-center gap-1 py-1 ${
              activeTab === "stats" ? "text-[#60a5fa] font-semibold" : "text-slate-400"
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            Statystyki
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex flex-col items-center gap-1 py-1 ${
              activeTab === "profile"
                ? "text-[#60a5fa] font-semibold"
                : "text-slate-400"
            }`}
          >
            <User className="w-5 h-5" />
            Profil
          </button>
        </nav>

        {editingWorkout && (
          <div className="fixed inset-0 z-50 bg-[#040b18] flex justify-center overflow-y-auto">
            <div className="w-full max-w-md min-h-screen bg-[#061124] p-4 space-y-4 pb-24">
              <div className="flex items-center justify-between border-b border-[#142c52] pb-3">
                <button
                  onClick={() => setEditingWorkout(null)}
                  className="flex items-center gap-1 text-[#60a5fa] text-sm font-medium"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Kalendarz
                </button>
                <span className="font-semibold">Trening</span>
                <button
                  onClick={() => deleteWorkoutByDate(editingWorkout.date)}
                  className="p-2 text-slate-400 hover:text-red-400"
                  aria-label="Usuń trening"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-[#0b1d3a] border border-[#173566] rounded-2xl p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CalendarIcon className="w-5 h-5 text-[#3b82f6]" />
                  <div>
                    <div className="text-sm font-semibold">
                      {formatDateLabelPL(editingWorkout.date)}
                    </div>
                    <div className="text-xs text-slate-400">Czas trwania (min)</div>
                  </div>
                </div>
                <input
                  type="number"
                  min="1"
                  value={editingWorkout.duration}
                  onChange={(e) =>
                    setEditingWorkout((prev) => ({
                      ...prev,
                      duration: e.target.value,
                    }))
                  }
                  className="w-20 bg-[#07142b] border border-[#22457a] rounded-lg px-2 py-1 text-right text-sm"
                />
              </div>

              {editingWorkout.exercises.map((ex, exIdx) => (
                <div
                  key={ex.id}
                  className="bg-[#0b1d3a] border border-[#173566] rounded-2xl p-3.5 space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Nazwa ćwiczenia (np. Wyciskanie)"
                      value={ex.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditingWorkout((prev) => {
                          const exercises = [...prev.exercises];
                          exercises[exIdx] = { ...exercises[exIdx], name: val };
                          return { ...prev, exercises };
                        });
                      }}
                      className="flex-1 bg-[#07142b] border border-[#22457a] rounded-xl px-3 py-2 text-sm"
                    />
                    <button
                      onClick={() => {
                        setEditingWorkout((prev) => ({
                          ...prev,
                          exercises: prev.exercises.filter((_, i) => i !== exIdx),
                        }));
                      }}
                      className="p-2 text-slate-400 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 text-[11px] text-slate-400 text-center">
                    <span>Seria</span>
                    <span>Ciężar (kg)</span>
                    <span>Powtórzenia</span>
                  </div>

                  {ex.sets.map((set, setIdx) => (
                    <div key={setIdx} className="grid grid-cols-3 gap-2 items-center">
                      <div className="text-center text-sm font-medium text-slate-300">
                        {setIdx + 1}
                      </div>
                      <input
                        type="number"
                        step="0.5"
                        placeholder="0"
                        value={set.weight}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingWorkout((prev) => {
                            const exercises = [...prev.exercises];
                            const sets = [...exercises[exIdx].sets];
                            sets[setIdx] = { ...sets[setIdx], weight: val };
                            exercises[exIdx] = { ...exercises[exIdx], sets };
                            return { ...prev, exercises };
                          });
                        }}
                        className="bg-[#07142b] border border-[#22457a] rounded-lg py-1.5 text-center text-sm"
                      />
                      <input
                        type="number"
                        placeholder="0"
                        value={set.reps}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingWorkout((prev) => {
                            const exercises = [...prev.exercises];
                            const sets = [...exercises[exIdx].sets];
                            sets[setIdx] = { ...sets[setIdx], reps: val };
                            exercises[exIdx] = { ...exercises[exIdx], sets };
                            return { ...prev, exercises };
                          });
                        }}
                        className="bg-[#07142b] border border-[#22457a] rounded-lg py-1.5 text-center text-sm"
                      />
                    </div>
                  ))}

                  <button
                    onClick={() => {
                      setEditingWorkout((prev) => {
                        const exercises = [...prev.exercises];
                        exercises[exIdx] = {
                          ...exercises[exIdx],
                          sets: [...exercises[exIdx].sets, { weight: "", reps: "" }],
                        };
                        return { ...prev, exercises };
                      });
                    }}
                    className="w-full py-1.5 rounded-lg border border-[#22457a] text-xs text-[#93c5fd] hover:bg-[#11284e]"
                  >
                    + Dodaj serię
                  </button>
                </div>
              ))}

              <button
                onClick={() =>
                  setEditingWorkout((prev) => ({
                    ...prev,
                    exercises: [
                      ...prev.exercises,
                      {
                        id: `ex-${Date.now()}`,
                        name: "",
                        sets: [{ weight: "", reps: "" }],
                      },
                    ],
                  }))
                }
                className="w-full py-3 rounded-xl border border-[#3b82f6]/60 text-[#93c5fd] font-medium flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Dodaj ćwiczenie
              </button>

              <button
                onClick={saveEditingWorkout}
                className="w-full py-3.5 rounded-xl bg-[#2f7cf6] hover:bg-[#256be0] text-white font-semibold flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" />
                Zapisz trening
              </button>
            </div>
          </div>
        )}

        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] bg-[#0b1d3a] border border-[#3b82f6]/60 text-slate-100 text-xs px-4 py-2 rounded-full flex items-center gap-2 shadow-xl">
            <span>{toast}</span>
            <X className="w-3.5 h-3.5 opacity-60" onClick={() => setToast(null)} />
          </div>
        )}
      </div>
    </div>
  );
}