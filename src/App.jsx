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

const STORAGE_KEY = "gymlog_classic_v1";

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
  const weekdays = [
    "Niedziela",
    "Poniedziałek",
    "Wtorek",
    "Środa",
    "Czwartek",
    "Piątek",
    "Sobota",
  ];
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
  return {
    dateText: `${d} ${monthsGen[m - 1]} ${y}`,
    weekdayText: weekdays[dt.getDay()],
  };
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
        const top = Math.max(
          0,
          ...(ex.sets || []).map((s) => Number(s.weight) || 0)
        );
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
  const previewLabel = formatDateLabelPL(
    selectedWorkout ? selectedDate : previewWorkout?.date || selectedDate
  );

  return (
    <div className="min-h-screen bg-[#050e1f] text-slate-100 flex justify-center selection:bg-blue-500/30">
      <div className="w-full max-w-[430px] min-h-screen bg-gradient-to-b from-[#071836] via-[#06132b] to-[#040c1c] flex flex-col relative pb-24">
        {/* Górny pasek jak na pierwszym mocku */}
        <header className="px-5 pt-5 pb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Dumbbell className="w-8 h-8 text-[#38bdf8] stroke-[2.5]" />
            <span className="text-[28px] font-extrabold tracking-tight text-white leading-none">
              GymLog
            </span>
          </div>
          <button
            onClick={() => setActiveTab("profile")}
            className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-[#122c57]/70 transition"
            aria-label="Ustawienia"
          >
            <Settings className="w-6 h-6" />
          </button>
        </header>

        {activeTab === "calendar" && (
          <main className="px-4 pt-1 space-y-3.5 flex-1">
            {/* Kalendarz bez dodatkowych napisów w środku */}
            <section className="px-1 pt-1 pb-2">
              <div className="flex items-center justify-between mb-4 px-1">
                <button
                  onClick={prevMonth}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-[#122c57]/60"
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
                  className="text-[19px] font-semibold text-white tracking-tight"
                >
                  {MONTHS_PL[viewMonth]} {viewYear}
                </button>
                <button
                  onClick={nextMonth}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-[#122c57]/60"
                  aria-label="Następny miesiąc"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-y-2 text-center text-[13px] text-slate-400 mb-2">
                {DAYS_PL.map((d) => (
                  <div key={d} className="font-medium">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-y-2 text-center text-[16px]">
                {calendarCells.map((cell) => {
                  const hasWorkout = workoutDatesSet.has(cell.dateKey);
                  const isSelected = cell.dateKey === selectedDate;
                  return (
                    <button
                      key={cell.dateKey}
                      onClick={() => setSelectedDate(cell.dateKey)}
                      className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center transition ${
                        isSelected
                          ? "bg-[#2575fc] text-white font-bold shadow-[0_0_16px_rgba(37,117,252,0.55)]"
                          : hasWorkout
                          ? "border-[2.5px] border-[#3b82f6] bg-[#0b234d]/70 text-white font-semibold"
                          : cell.inMonth
                          ? "text-slate-100 hover:bg-[#132f5e]/60"
                          : "text-slate-500/60"
                      }`}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Belka liczby treningów w miesiącu */}
            <div className="bg-[#0c2349]/95 border border-[#1d3f75] rounded-2xl px-4 py-3.5 flex items-center justify-between shadow-inner">
              <div className="flex items-center gap-3.5">
                <Dumbbell className="w-7 h-7 text-[#3b82f6]" />
                <span className="text-[15px] font-medium text-slate-100">
                  Liczba treningów w tym miesiącu
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[28px] font-bold text-[#60a5fa] leading-none">
                <TrendingUp className="w-5 h-5" />
                {monthWorkouts.length}
              </div>
            </div>

            {/* Karta Ostatni trening / Wybrany dzień */}
            <div className="bg-[#0c2349]/95 border border-[#1d3f75] rounded-2xl p-4 space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="text-[16px] font-semibold text-white">
                  {selectedWorkout ? "Wybrany trening" : "Ostatni trening"}
                </span>
                <span className="text-xs text-slate-400">
                  {previewLabel.dateText}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="bg-[#071733] border border-[#163463] rounded-xl py-3 px-2">
                  <Dumbbell className="w-5 h-5 mx-auto text-[#3b82f6] mb-1" />
                  <div className="text-xs font-semibold text-slate-200">
                    {previewWorkout
                      ? `${previewWorkout.exercises.length} ćwiczeń`
                      : "0 ćwiczeń"}
                  </div>
                </div>
                <div className="bg-[#071733] border border-[#163463] rounded-xl py-3 px-2">
                  <Clock className="w-5 h-5 mx-auto text-[#3b82f6] mb-1" />
                  <div className="text-xs font-semibold text-slate-200">
                    {previewWorkout ? `${previewWorkout.duration} min` : "0 min"}
                  </div>
                </div>
                <div className="bg-[#071733] border border-[#163463] rounded-xl py-3 px-2">
                  <Weight className="w-5 h-5 mx-auto text-[#3b82f6] mb-1" />
                  <div className="text-xs font-semibold text-slate-200">
                    {previewWorkout
                      ? `${calcVolume(previewWorkout.exercises).toLocaleString(
                          "pl-PL"
                        )} kg`
                      : "0 kg"}
                  </div>
                </div>
              </div>
            </div>

            {/* Główny przycisk Dodaj / Edytuj trening */}
            <button
              onClick={() => openEditorForDate(selectedDate)}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#2575fc] to-[#388bff] hover:from-[#1f66e0] hover:to-[#2d7cf0] text-white text-[17px] font-semibold flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(37,117,252,0.35)] transition"
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
              {selectedWorkout ? "Edytuj trening" : "Dodaj trening"}
            </button>
          </main>
        )}

        {activeTab === "stats" && (
          <main className="px-4 pt-2 space-y-3.5 flex-1">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#0c2349]/95 border border-[#1d3f75] rounded-2xl p-4">
                <div className="text-xs text-slate-400">Łącznie treningów</div>
                <div className="text-2xl font-bold text-[#60a5fa] mt-1">
                  {stats.totalWorkouts}
                </div>
              </div>
              <div className="bg-[#0c2349]/95 border border-[#1d3f75] rounded-2xl p-4">
                <div className="text-xs text-slate-400">Łączny tonaż</div>
                <div className="text-2xl font-bold text-[#60a5fa] mt-1">
                  {stats.totalVolume.toLocaleString("pl-PL")} kg
                </div>
              </div>
            </div>

            <div className="bg-[#0c2349]/95 border border-[#1d3f75] rounded-2xl p-4 space-y-2.5">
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
                    className="flex justify-between text-sm bg-[#071733] px-3 py-2 rounded-xl"
                  >
                    <span>{name}</span>
                    <span className="font-semibold text-[#60a5fa]">{kg} kg</span>
                  </div>
                ))
              )}
            </div>

            <div className="bg-[#0c2349]/95 border border-[#1d3f75] rounded-2xl p-4 space-y-2.5">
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
                      className="w-full text-left bg-[#071733] hover:bg-[#122e5e] px-3 py-2.5 rounded-xl flex items-center justify-between"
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
          <main className="px-4 pt-2 space-y-3 flex-1">
            <div className="bg-[#0c2349]/95 border border-[#1d3f75] rounded-2xl p-4 space