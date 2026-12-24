"use client";

import type { ReactNode } from "react";
import { LayoutGrid, UserRound } from "lucide-react";
import FaceImageHoverPreview from "@/app/(shared)/(components)/FaceImageHoverPreview";
import CheckIn from "./CheckIn";
import { summary, navigate, type Section } from "./rosterData";
import styles from "./cards.module.css";

type Totals = ReturnType<typeof summary>;

interface Props {
  type: "student" | "teacher";
  preview?: boolean;
  tabs: ReactNode;
  toolbar: ReactNode;
  totals: Totals;
  groups: Section[];
  selected: string;
  onSelect: (title: string) => void;
  filtered: (Section & { totals: Totals })[];
  message: ReactNode;
}

export default function CardRoster({
  type, preview, tabs, toolbar, totals, groups, selected, onSelect, filtered, message,
}: Props) {
  const student = type === "student";
  const label = student ? "학생" : "선생님";
  const { present, total, attended, late, remaining, rate } = totals;

  return (
    <>
      <aside className={styles.rail}>
        <div className={styles.overview}>
          {tabs}
          <div className={styles.count}>
            <strong>{present}</strong> / {total}명
            <span>{rate}%</span>
          </div>
          <div className={styles.bar}><span style={{ width: `${rate}%` }} /></div>
          <div className={styles.stats}>
            <span>출석 <b>{attended}</b></span>
            <span>지각 <b>{late}</b></span>
            <span>미체크 <b>{remaining}</b></span>
          </div>
        </div>
        <nav className={styles.groups} aria-label={student ? "학급 선택" : "역할 선택"}>
          <h2>{student ? "학급 선택" : "역할 선택"}</h2>
          <button type="button" aria-pressed={!selected} onClick={() => onSelect("")}>
            <LayoutGrid size={18} />전체 {student ? "학급" : "선생님"}
            <span>{total}명</span>
          </button>
          {groups.map(({ title, people }) => {
            const count = summary(people.map((person) => person.status));
            return (
              <button key={title} type="button" aria-pressed={selected === title} onClick={() => onSelect(title)}>
                {title}
                <span>{count.present}/{count.total}</span>
              </button>
            );
          })}
        </nav>
      </aside>
      <section aria-label={`${label} 출석`} className={styles.content}>
        {toolbar}
        <div className={styles.results} key={selected}>
          {message ?? filtered.map(({ title, people, totals, teacher }) => (
            <article key={title}>
              <header className={styles.heading}>
                <h2>{title}</h2>
                {teacher && <p><UserRound size={15} />{teacher}</p>}
                <span>{totals.present}/{totals.total}명 <b>{totals.rate}%</b></span>
              </header>
              <ul className={styles.grid} onKeyDown={navigate}>
                {people.map((person) => (
                  <li
                    className={styles.tile}
                    key={person.id}
                    data-status={person.status ?? "pending"}
                    onClick={(event) => {
                      // 이름에 마우스를 올리면 사진을 보여주고, 카드 어디를 눌러도 같은 버튼을 사용한다.
                      if (!(event.target as Element).closest("button")) {
                        event.currentTarget.querySelector("button")?.click();
                      }
                    }}
                  >
                    {person.number && <span className={styles.number}>{String(person.number).padStart(2, "0")}</span>}
                    {preview ? (
                      <strong className={styles.name} tabIndex={person.status ? -1 : undefined}>{person.name}</strong>
                    ) : (
                      <FaceImageHoverPreview type={type} name={person.name} id={person.id}
                        hasFaceImage={person.hasFaceImage} className={styles.name} />
                    )}
                    {person.description && <p>{person.description}</p>}
                    <CheckIn name={person.name} status={person.status} onMark={person.onMark} />
                  </li>
                ))}
              </ul>
              {!people.length && <p>등록된 학생이 없습니다.</p>}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
