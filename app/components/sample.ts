import type { ClassData } from "@/app/(shared)/(hooks)/useStudentAttendance";
import type { TeacherAttendanceStatuses } from "@/app/(shared)/(hooks)/useTeacherAttendance";
import type { Teacher } from "@/components/attendance/AttendanceBoard";

export interface Sample {
  classes: ClassData[];
  statuses: TeacherAttendanceStatuses;
}

const rooms = [
  ["김지현", "강민준", "김서연", "박시우", "이하은", "정도윤", "최지안", "한예준", "홍서아"],
  ["이준호", "고유진", "권하준", "김지우", "문채원", "백지훈", "송현우", "윤수빈", "임다은"],
  ["박서윤", "김도현", "남예린", "류지호", "박유나", "서준혁", "오하린", "이건우", "정수아"],
  ["최민석", "강현준", "김지민", "노은서", "손지원", "신서준", "안나윤", "양시온", "이예은"],
];

const roomInfo = (index: number) => ({
  schoolType: "MIDDLE",
  grade: Math.floor(index / 2) + 1,
  classNumber: index % 2 + 1,
});

export const teachers: Teacher[] = [
  ...rooms.map(([name], index) => ({
    id: -index - 1,
    name,
    classesByYear: { [new Date().getFullYear()]: [roomInfo(index)] },
  })),
  { id: -5, name: "정하늘", teacherType: "HELPER" },
  { id: -6, name: "한도윤", teacherType: "PASTOR" },
  { id: -7, name: "오수진", teacherType: "TEACHER" },
  { id: -8, name: "윤성민", teacherType: "HELPER" },
];

// 음수 ID를 사용해 실제 조회 캐시와 분리한다.
const attendance = ["AOALOAAA", "OAAOAALO", "LAOAAAOA", "AAOALOAA"];
const teacherAttendance = ["ATTEND", undefined, "ATTEND", "LATE", undefined, "ATTEND", "ATTEND", "ATTEND"];

export const sample: Sample = {
  classes: rooms.map(([teacherName, ...names], index) => ({
    ...roomInfo(index),
    id: -index - 1,
    className: `${roomInfo(index).grade}학년 ${roomInfo(index).classNumber}반`,
    teacherName,
    students: names.map((name, i) => {
      const id = -(index * 100 + i + 1);
      const state = attendance[index][i];
      return { id, name, studentClassId: id, status: state === "A" ? "attended" : state === "L" ? "late" : undefined };
    }),
  })),
  statuses: Object.fromEntries(teachers.map(({ id }, index) => [id, { status: teacherAttendance[index] }])),
};
