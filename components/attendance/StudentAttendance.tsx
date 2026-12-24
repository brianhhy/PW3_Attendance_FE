"use client";

import { UserRound } from "lucide-react";
import FaceImageHoverPreview from "@/app/(shared)/(components)/FaceImageHoverPreview";
import type { ClassData } from "@/app/(shared)/(hooks)/useStudentAttendance";
import Roster, { type PanelProps } from "./Roster";
import { classLabel, type Status } from "./rosterData";
import CheckIn from "./CheckIn";
import styles from "./attendance.module.css";

type Student = ClassData["students"][number];

interface Props extends PanelProps {
  classes: ClassData[];
  onMark: (student: Student, classId: number) => Promise<void>;
}

// 결석·기타로 기록된 학생도 기존 출석 화면에서 다시 체크할 수 있다.
function getStatus(student: Student): Status {
  if (student.status === "attended") return "ATTEND";
  if (student.status === "late") return "LATE";
  return null;
}

export default function StudentAttendance({ classes, onMark, ...panel }: Props) {
  const sections = classes.map((room) => ({
    title: classLabel(room),
    teacher: room.teacherName === "담임 미지정" ? room.teacherName : `담임 ${room.teacherName}`,
    people: room.students.map((student, index) => ({
      id: student.id,
      name: student.name,
      status: getStatus(student),
      number: index + 1,
      onMark: () => onMark(student, student.studentClassId || room.id || 0),
    })),
  }));

  return (
    <Roster {...panel} type="student" sections={sections}>
      {(filtered) => (
        <div className={styles.classes}>
          {filtered.map(({ title, teacher, people, totals: { rate } }) => (
            <article className={styles.room} key={title}>
              <header>
                <div>
                  <h3>{title}</h3>
                  <p><UserRound size={14} />{teacher}</p>
                </div>
                <span aria-label={`반 출석률 ${rate}%`}>{rate}%</span>
              </header>
              <ul>
                {people.map((student) => (
                  <li key={student.id}>
                    <span className={styles.number}>{String(student.number).padStart(2, "0")}</span>
                    <FaceImageHoverPreview
                      type="student" name={student.name} id={student.id}
                      hasFaceImage={panel.preview ? false : undefined}
                      className={styles.name}
                    />
                    <CheckIn name={student.name} status={student.status} onMark={student.onMark} />
                  </li>
                ))}
              </ul>
              {!people.length && <p className={styles.empty}>등록된 학생이 없습니다.</p>}
            </article>
          ))}
        </div>
      )}
    </Roster>
  );
}
