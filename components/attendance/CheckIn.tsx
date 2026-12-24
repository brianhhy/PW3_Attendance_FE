"use client";

import { useState } from "react";
import { Check, CircleCheck, Clock3, LoaderCircle } from "lucide-react";
import type { Status } from "./rosterData";
import styles from "./attendance.module.css";

export default function CheckIn({ name, status, onMark }: {
  name: string;
  status: Status;
  onMark: () => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  if (status) {
    const label = { ATTEND: "출석", LATE: "지각", ABSENT: "결석", OTHER: "기타" }[status];
    return (
      <span className={styles.status} data-status={status}>
        {status === "ATTEND" && <CircleCheck size={15} strokeWidth={2.4} />}
        {status === "LATE" && <Clock3 size={15} strokeWidth={2.4} />}
        {label}
      </span>
    );
  }
  return (
    <button
      type="button"
      aria-label={`${name} 출석하기`}
      className={styles.checkIn}
      disabled={saving}
      onClick={async () => {
        setSaving(true);
        try { await onMark(); } finally { setSaving(false); }
      }}
    >
      {saving ? <LoaderCircle size={16} className="animate-spin" /> : <Check size={16} strokeWidth={2.6} />}
      출석하기
    </button>
  );
}

