"use client";

import FaceImageHoverPreview from "@/app/(shared)/(components)/FaceImageHoverPreview";
import {
  getTeacherAttendanceStatus,
  type TeacherAttendanceStatuses,
} from "@/app/(shared)/(hooks)/useTeacherAttendance";
import Roster, { type PanelProps } from "./Roster";
import { classLabel, navigate } from "./rosterData";
import CheckIn from "./CheckIn";
import styles from "./attendance.module.css";

export interface Teacher {
  id: number;
  name: string;
  teacherType?: string | null;
  hasFaceImage?: boolean;
  classesByYear?: Record<string, { schoolType: string; grade: number; classNumber: number }[]>;
}

interface Props extends PanelProps {
  teachers: Teacher[];
  statuses: TeacherAttendanceStatuses;
  onMark: (teacher: Teacher) => Promise<void>;
}

function teacherInfo(teacher: Teacher) {
  const classes = teacher.classesByYear?.[new Date().getFullYear()];
  if (classes?.length) {
    return { role: "담임", description: classes.map((room) => `${classLabel(room)} 담임`).join(", ") };
  }
  const role = teacher.teacherType === "HELPER" ? "헬퍼" : teacher.teacherType === "PASTOR" ? "교역자" : "교사";
  return { role, description: role };
}

export default function TeacherAttendance({ teachers, statuses, onMark, ...panel }: Props) {
  const people = teachers.map((teacher) => ({
    id: teacher.id,
    name: teacher.name,
    hasFaceImage: teacher.hasFaceImage,
    ...teacherInfo(teacher),
    status: getTeacherAttendanceStatus(statuses, teacher.id),
    onMark: () => onMark(teacher),
  }));

  return (
    <Roster {...panel} type="teacher" sections={people.length ? [{ title: "전체 선생님", people }] : []}>
      {([group]) => (
        <ul className={styles.teachers} onKeyDown={navigate}>
          {group.people.map((teacher) => (
            <li key={teacher.id}>
              <span className={styles.initial} data-color={Math.abs(teacher.id) % 5} aria-hidden>
                {teacher.name.charAt(0)}
              </span>
              <div>
                <FaceImageHoverPreview
                  type="teacher" name={teacher.name} id={teacher.id}
                  hasFaceImage={panel.preview ? false : teacher.hasFaceImage}
                  className={styles.name}
                />
                <p>{teacher.description}</p>
              </div>
              <CheckIn name={teacher.name} status={teacher.status} onMark={teacher.onMark} />
            </li>
          ))}
        </ul>
      )}
    </Roster>
  );
}
