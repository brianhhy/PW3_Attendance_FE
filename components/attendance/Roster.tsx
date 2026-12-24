"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type ReactNode } from "react";
import {
  GraduationCap, LoaderCircle, Presentation,
  Search, SearchX, X,
} from "lucide-react";
import styles from "./attendance.module.css";
import CardRoster from "./CardRoster";
import { grouped, summary, type Section } from "./rosterData";

const VoiceSearchButton = dynamic(
  () => import("@/app/(shared)/(components)/VoiceSearchButton"),
  { ssr: false, loading: () => <span className="w-10" /> }
);

export interface PanelProps {
  active: boolean;
  cardTabs?: ReactNode;
  query: string;
  onQuery: (query: string) => void;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  preview?: boolean;
}

interface RosterProps extends PanelProps {
  type: "student" | "teacher";
  sections: Section[];
  children: (sections: (Section & { totals: ReturnType<typeof summary> })[]) => ReactNode;
}

export default function Roster(props: RosterProps) {
  const { type, active, sections, query, onQuery, loading, error, onRetry, children, cardTabs } = props;
  const [unchecked, setUnchecked] = useState(false);
  const [selection, setSelection] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const student = type === "student";
  const Icon = student ? GraduationCap : Presentation;
  const label = student ? "학생" : "선생님";
  const totals = summary(sections.flatMap((section) => section.people.map(({ status }) => status)));
  const { attended, late, remaining, present, rate, total } = totals;
  const term = query.trim().toLowerCase();
  const groups = cardTabs ? grouped(sections, student) : [];
  const selected = groups.find((group) => group.title === selection);
  const source = selected ? [selected] : sections;
  const filtered = source.map((section) => ({
    totals: summary(section.people.map((person) => person.status)),
    ...section,
    people: section.people.filter(({ name, status }) =>
      (!unchecked || !status) && name.toLowerCase().includes(term)
    ),
  })).filter(({ people }) => people.length || (!unchecked && !term));
  const empty = !filtered.length;

  const toolbar = (
    <div className={styles.toolbar}>
      <div className={styles.search}>
        <Search size={19} aria-hidden />
        <input
          ref={input}
          placeholder={`${label} 이름 검색`}
          aria-label={`${label} 이름 검색`}
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          onKeyDown={(event) => { if (event.key === "Escape") onQuery(""); }}
        />
        {query && (
          <button type="button" aria-label="검색어 지우기" onClick={() => { onQuery(""); input.current?.focus(); }}>
            <X size={16} />
          </button>
        )}
        <VoiceSearchButton onTranscript={onQuery} />
      </div>
      <button type="button" className={styles.filter} role="switch" aria-checked={unchecked}
        onClick={() => setUnchecked(!unchecked)}>
        <span aria-hidden /> 미체크만
      </button>
    </div>
  );
  const message = loading ? (
    <div className={styles.empty} role="status"><LoaderCircle className="animate-spin" />명단을 불러오는 중입니다.</div>
  ) : error ? (
    <div className={styles.empty} role="alert">
      명단을 불러오지 못했습니다.
      <button type="button" onClick={onRetry}>다시 시도</button>
    </div>
  ) : empty ? (
    <div className={styles.empty} role="status">
      <SearchX size={30} />
      {query.trim() ? "검색 결과가 없습니다." : unchecked ? "모두 체크했습니다." : student ? "등록된 반이 없습니다." : "등록된 선생님이 없습니다."}
      {(query || unchecked) && (
        <button type="button" onClick={() => { onQuery(""); setUnchecked(false); setSelection(""); }}>전체 보기</button>
      )}
    </div>
  ) : null;

  if (cardTabs) {
    if (!active) return null;
    return (
      <CardRoster type={type} tabs={cardTabs} preview={props.preview} groups={groups}
        selected={selected?.title ?? ""} onSelect={setSelection}
        totals={totals} filtered={filtered} toolbar={toolbar}
        message={message} />
    );
  }

  return (
    <section className={styles.panel} data-type={type} data-active={active} aria-label={`${label} 출석`}>
      <header className={styles.summary}>
        <div>
          <div className={styles.title}>
            <Icon size={26} strokeWidth={2.2} />
            <h2>{label} 출석</h2>
            {!loading && !error && (
              <span><strong>{present}</strong> / {total}명</span>
            )}
          </div>
          {!loading && !error && (
            <div className={styles.stats}>
              <span>출석 <b>{attended}</b></span>
              <span>지각 <b>{late}</b></span>
              <span>미체크 <b>{remaining}</b></span>
            </div>
          )}
        </div>
        {!loading && !error && (
          <div className={styles.ring} aria-label={`출석률 ${rate}%`}>
            <svg viewBox="0 0 100 100" fill="none" strokeWidth="9" aria-hidden="true">
              <circle cx="50" cy="50" r="44" stroke="currentColor" opacity=".13" />
              <circle cx="50" cy="50" r="44" stroke="currentColor" pathLength="100"
                strokeDasharray={`${rate} 100`} strokeLinecap="round" transform="rotate(-90 50 50)" />
            </svg>
            <strong>{rate}<small>%</small></strong>
          </div>
        )}
      </header>
      {toolbar}
      <div className={styles.list} key={`${query}-${unchecked}`}>
        {message ?? children(filtered)}
      </div>
    </section>
  );
}
