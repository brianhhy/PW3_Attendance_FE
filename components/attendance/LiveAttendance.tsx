"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/app/(shared)/(api)/queryKeys";
import { getTeacherList } from "@/app/(shared)/(api)/teacher";
import { useAttendanceWebSocket } from "@/app/(shared)/(hooks)/useAttendanceWebSocket";
import {
  useMarkStudentAttendance,
  useStudentAttendanceQuery,
} from "@/app/(shared)/(hooks)/useStudentAttendance";
import {
  useMarkTeacherAttendance,
  useTeacherAttendanceQuery,
} from "@/app/(shared)/(hooks)/useTeacherAttendance";
import useAttendanceStore from "@/app/(shared)/(store)/attendanceStore";
import AttendanceBoard, { type Teacher, type View } from "./AttendanceBoard";

export default function LiveAttendance({ view }: { view: View }) {
  const date = useAttendanceStore((state) => state.selectedDate);
  const classes = useStudentAttendanceQuery(date);
  const teachers = useQuery<Teacher[]>({
    queryKey: queryKeys.teachersList(),
    queryFn: getTeacherList,
  });
  const statuses = useTeacherAttendanceQuery(date);
  const markStudent = useMarkStudentAttendance(date);
  const markTeacher = useMarkTeacherAttendance(date);
  useAttendanceWebSocket(date);

  return (
    <AttendanceBoard
      view={view}
      classes={classes.data ?? []}
      teachers={teachers.data ?? []}
      statuses={statuses.data ?? {}}
      studentLoading={classes.isPending}
      teacherLoading={teachers.isPending || statuses.isPending}
      studentError={classes.isError}
      teacherError={teachers.isError || statuses.isError}
      onRetryStudent={() => classes.refetch()}
      onRetryTeacher={() => {
        void teachers.refetch();
        void statuses.refetch();
      }}
      onMarkStudent={(studentId, studentClassId, status) =>
        markStudent.mutateAsync({ studentId, studentClassId, status })
      }
      onMarkTeacher={(teacherId, status) =>
        markTeacher.mutateAsync({ teacherId, status })
      }
    />
  );
}
