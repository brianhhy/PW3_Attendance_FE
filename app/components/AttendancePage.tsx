"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, LayoutGrid, List, Moon, RotateCcw, Sun } from "lucide-react";
import dynamic from "next/dynamic";
import DatePicker from "@/app/(shared)/(components)/DatePicker";
import useThemeStore from "@/app/(shared)/(store)/themeStore";
import useAttendanceStore from "@/app/(shared)/(store)/attendanceStore";
import { addDays, getAttendanceSunday } from "@/app/(shared)/utils/dateUtil";
import AttendanceBoard, { type View } from "@/components/attendance/AttendanceBoard";
import { sample, teachers, type Sample } from "./sample";
import styles from "./page.module.css";

const LiveAttendance = dynamic(() => import("@/components/attendance/LiveAttendance"), { ssr: false });

export default function AttendancePage({ live, today, initialView }: { live: boolean; today: string; initialView: View }) {
  const [view, setView] = useState(initialView);
  const { isDark, syncTheme, toggleTheme } = useThemeStore();
  const selectedDate = useAttendanceStore((state) => state.selectedDate);
  const setSelectedDate = useAttendanceStore((state) => state.setSelectedDate);
  const thisSunday = getAttendanceSunday(today);
  const [sampleDate, setSampleDate] = useState(thisSunday);
  const [samples, setSamples] = useState<Record<string, Sample>>({});
  const [resetKey, setResetKey] = useState(0);
  const date = live ? selectedDate : sampleDate;
  const setDate = live ? setSelectedDate : setSampleDate;
  const data = samples[date] ?? sample;

  useEffect(() => { syncTheme(); }, [syncTheme]);

  function moveWeek(by: number) {
    setDate(addDays(date, by * 7));
  }

  function updateSample(update: (current: Sample) => Sample) {
    setSamples((prev) => ({ ...prev, [date]: update(prev[date] ?? sample) }));
  }

  return (
    <div className={styles.page} lang="ko" data-view={view}>
      <header className={styles.header}>
        <div className={styles.inner}>
          <div className={styles.brand}>
            <svg aria-hidden viewBox="0 0 40 36" width="39" fill="none" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 17 8 10L28 7" stroke="#81baff" />
              <path d="m14 17 8 10L36 7" stroke="#326fff" />
            </svg>
            PW3
          </div>
          <span className={styles.ministry}>서빙고 파워웨이브 3부</span>
          <div className={styles.actions}>
            <div className={styles.views} role="group" aria-label="보기 방식">
              <button type="button" aria-pressed={view === "cards"} onClick={() => setView("cards")}>
                <LayoutGrid size={16} />카드형
              </button>
              <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>
                <List size={17} />목록형
              </button>
            </div>
            {!live && (
              <button type="button" aria-label="미리보기 초기화" title="미리보기 초기화" onClick={() => {
                setSamples({});
                setSampleDate(thisSunday);
                setResetKey((prev) => prev + 1);
              }}>
                <RotateCcw size={16} /> <span>미리보기 초기화</span>
              </button>
            )}
            <button type="button" aria-label={isDark ? "라이트 모드" : "다크 모드"} onClick={toggleTheme}>
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>
      </header>
      <main className={styles.inner}>
        <div className={styles.heading}>
          <h1>출석 체크 <span data-live={live}>{live ? "실제 출석" : "미리보기"}</span></h1>
          <div className={styles.date}>
            <button type="button" aria-label="이전 주" onClick={() => moveWeek(-1)}><ChevronLeft size={18} /></button>
            <DatePicker value={date} onChange={setDate} className={styles.picker} />
            <button type="button" aria-label="다음 주" onClick={() => moveWeek(1)} disabled={date >= thisSunday}><ChevronRight size={18} /></button>
            {date !== thisSunday && <button type="button" onClick={() => setDate(thisSunday)}>이번 주</button>}
          </div>
        </div>
        {live ? <LiveAttendance view={view} /> : (
          <AttendanceBoard
            preview
            view={view}
            key={resetKey}
            classes={data.classes}
            teachers={teachers}
            statuses={data.statuses}
            onMarkStudent={async (id, classId, status) => updateSample((current) => ({
              ...current,
              classes: current.classes.map((room) => ({
                ...room,
                students: room.students.map((student) =>
                  student.id === id && student.studentClassId === classId
                    ? { ...student, status: status === "ATTEND" ? "attended" : "late" }
                    : student
                ),
              })),
            }))}
            onMarkTeacher={async (id, status) => updateSample((current) => ({
              ...current, statuses: { ...current.statuses, [id]: { status } },
            }))}
          />
        )}
      </main>
    </div>
  );
}
