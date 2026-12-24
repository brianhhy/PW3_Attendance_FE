"use client";

import { useEffect, useState } from "react";
import { CircleCheck, CircleX, GraduationCap, Presentation, X } from "lucide-react";
import useAttendanceStore from "@/app/(shared)/(store)/attendanceStore";
import {
  type ClassData,
  getStudentAttendanceErrorMessage,
} from "@/app/(shared)/(hooks)/useStudentAttendance";
import {
  type TeacherAttendanceStatuses,
  getTeacherAttendanceErrorMessage,
} from "@/app/(shared)/(hooks)/useTeacherAttendance";
import StudentAttendance from "./StudentAttendance";
import TeacherAttendance, { type Teacher } from "./TeacherAttendance";
import styles from "./attendance.module.css";
import cards from "./cards.module.css";

export type { Teacher };

type Group = "student" | "teacher";
type Mark = "ATTEND" | "LATE";

export type View = "cards" | "list";

interface Props {
  view: View;
  classes: ClassData[];
  teachers: Teacher[];
  statuses: TeacherAttendanceStatuses;
  onMarkStudent: (id: number, classId: number, status: Mark) => Promise<unknown>;
  onMarkTeacher: (id: number, status: Mark) => Promise<unknown>;
  studentLoading?: boolean;
  teacherLoading?: boolean;
  studentError?: boolean;
  teacherError?: boolean;
  onRetryStudent?: () => void;
  onRetryTeacher?: () => void;
  preview?: boolean;
}

// 학생은 09:00부터, 선생님은 09:01부터 지각이다.
export function checkInStatus(group: Group, now: Date): Mark {
  const minutes = now.getHours() * 60 + now.getMinutes();
  return minutes < (group === "student" ? 540 : 541) ? "ATTEND" : "LATE";
}

const groups = [
  { type: "student", label: "학생", Icon: GraduationCap },
  { type: "teacher", label: "선생님", Icon: Presentation },
] as const;

export default function AttendanceBoard(props: Props) {
  const [active, setActive] = useState<Group>("student");
  const [queries, setQueries] = useState({ student: "", teacher: "" });
  const [notice, setNotice] = useState<{ message: string; error: boolean } | null>(null);
  const headerSearch = useAttendanceStore((state) => state.headerSearch);
  const setHeaderSearch = useAttendanceStore((state) => state.setHeaderSearch);

  useEffect(() => {
    if (props.preview || !headerSearch) return;
    const { type, query } = headerSearch;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 앱의 공통 헤더에서 넘어온 검색을 한 번만 적용한다.
    setActive(type);
    setQueries((prev) => ({ ...prev, [type]: query }));
    setHeaderSearch(null);
  }, [headerSearch, props.preview, setHeaderSearch]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), notice.error ? 4500 : 2200);
    return () => clearTimeout(timer);
  }, [notice]);

  async function mark(group: Group, name: string, save: (status: Mark) => Promise<unknown>) {
    const status = checkInStatus(group, new Date());
    try {
      await save(status);
      setNotice({
        message: `${name}님의 ${status === "ATTEND" ? "출석" : "지각"}이 기록되었습니다.`,
        error: false,
      });
    } catch (error) {
      const getMessage = group === "student" ? getStudentAttendanceErrorMessage : getTeacherAttendanceErrorMessage;
      setNotice({ message: getMessage(error), error: true });
    }
  }

  const isCards = props.view === "cards";
  const tabs = (
    <div className={isCards ? cards.tabs : styles.tabs} role="group" aria-label="출석 대상">
      {groups.map(({ type, label, Icon }) => (
        <button key={type} type="button" aria-pressed={active === type} onClick={() => setActive(type)}>
          <Icon size={19} /> {label}
        </button>
      ))}
    </div>
  );

  return (
    <div className={isCards ? cards.board : styles.board}>
      {!isCards && tabs}
      <StudentAttendance
        cardTabs={isCards && tabs}
        active={active === "student"}
        classes={props.classes}
        loading={props.studentLoading}
        error={props.studentError}
        onRetry={props.onRetryStudent}
        preview={props.preview}
        query={queries.student}
        onQuery={(student) => setQueries((prev) => ({ ...prev, student }))}
        onMark={(student, classId) => mark("student", student.name, (status) =>
          props.onMarkStudent(student.id, classId, status)
        )}
      />
      <TeacherAttendance
        cardTabs={isCards && tabs}
        active={active === "teacher"}
        teachers={props.teachers}
        statuses={props.statuses}
        loading={props.teacherLoading}
        error={props.teacherError}
        onRetry={props.onRetryTeacher}
        preview={props.preview}
        query={queries.teacher}
        onQuery={(teacher) => setQueries((prev) => ({ ...prev, teacher }))}
        onMark={(teacher) => mark("teacher", teacher.name, (status) =>
          props.onMarkTeacher(teacher.id, status)
        )}
      />
      {notice && (
        <div className={styles.notice} role={notice.error ? "alert" : "status"}>
          {notice.error ? <CircleX size={20} color="#ff998d" /> : <CircleCheck size={20} color="#6de6b7" />}
          {notice.message}
          <button type="button" aria-label="알림 닫기" onClick={() => setNotice(null)}><X size={16} /></button>
        </div>
      )}
    </div>
  );
}
