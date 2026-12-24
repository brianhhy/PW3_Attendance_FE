import type { KeyboardEvent } from "react";

export type Status = "ATTEND" | "LATE" | "ABSENT" | "OTHER" | null;

export function classLabel(room: { schoolType: string; grade: number; classNumber: number }) {
  const schools: Record<string, string> = { MIDDLE: "중학교", HIGH: "고등학교", ELEMENTARY: "초등학교" };
  return `${schools[room.schoolType] ?? room.schoolType} ${room.grade}학년 ${room.classNumber}반`;
}

function attendanceRate(present: number, total: number) {
  return total ? Math.round(present / total * 100) : 0;
}

export interface Person {
  id: number;
  name: string;
  status: Status;
  hasFaceImage?: boolean;
  number?: number;
  description?: string;
  role?: string;
  onMark: () => Promise<void>;
}

export interface Section {
  title: string;
  teacher?: string;
  people: Person[];
}

export function summary(statuses: Status[]) {
  const attended = statuses.filter((s) => s === "ATTEND").length;
  const late = statuses.filter((s) => s === "LATE").length;
  const remaining = statuses.filter((s) => !s).length;
  const present = attended + late;
  const rate = attendanceRate(present, statuses.length);

  return { attended, late, remaining, present, rate, total: statuses.length };
}

export function grouped(sections: Section[], byClass: boolean) {
  if (byClass) return sections;
  const groups = new Map<string, Person[]>();
  for (const person of sections.flatMap((s) => s.people)) {
    const role = person.role ?? "교사";
    if (!groups.has(role)) groups.set(role, []);
    groups.get(role)!.push(person);
  }
  return Array.from(groups, ([title, people]) => ({ title, people }));
}

export function navigate(event: KeyboardEvent<HTMLUListElement>) {
  const forward = event.key === "ArrowDown" || event.key === "ArrowRight";
  if (!forward && event.key !== "ArrowUp" && event.key !== "ArrowLeft") return;
  const row = (event.target as HTMLElement).closest("li");
  const next = forward ? row?.nextElementSibling : row?.previousElementSibling;
  if (!next) return;
  const target = next.querySelector("button") ?? next.querySelector<HTMLElement>("[tabindex]");
  if (target) {
    event.preventDefault();
    target.focus();
  }
}
