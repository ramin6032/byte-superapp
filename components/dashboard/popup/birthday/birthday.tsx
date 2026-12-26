"use client";

import { useEffect, useState } from "react";
import { Modal } from "antd";
import { Cake } from "lucide-react";
import { useCheckUserBirthDate } from "@/hooks/useCheckUserBirthDate";
import { useServerInfo } from "@/hooks/useServerInfo";
import { useUserInfo } from "@/hooks/useUserInfo";

type BirthdayModalProps = {
  username: string;
};

const isBirthdayResponse = (value: unknown) => {
  if (typeof value === "boolean") return value;
  if (value && typeof value === "object") {
    return (
      (value as { checkUserBirthDate?: boolean }).checkUserBirthDate === true
    );
  }
  return false;
};

function changeDate(date: string, sign: "+" | "-"): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + (sign === "+" ? 2 : -2));
  return result;
}

function isBirthdayNear({
  birthDate,
  currentDate,
}: {
  birthDate: string;
  currentDate: string;
}): boolean {
  const now = new Date(currentDate);
  const twoDaysBefore = changeDate(currentDate, "-");
  const twoDaysAfter = changeDate(currentDate, "+");
  const birthday = new Date(birthDate);
  birthday.setFullYear(now.getFullYear());
  const birthdayTime = birthday.getTime();

  return (
    twoDaysBefore.getTime() < birthdayTime &&
    birthdayTime < twoDaysAfter.getTime()
  );
}

export default function BirthdayModal({ username }: BirthdayModalProps) {
  const [isOpenModal, setIsOpenModal] = useState(false);

  const userInfo = useUserInfo(username);
  const user = userInfo.data?.ok ? userInfo.data.data : undefined;
  const isPerson = String(user?.personType) === "1";
  const rawIntUserID = user?.intUserID;

  const serverInfo = useServerInfo();
  const currentDate = serverInfo.data?.ok
    ? serverInfo.data.data?.georgianServerCurrentDate
    : undefined;

  const nearBirthday =
    isPerson && user?.birthDate && currentDate
      ? isBirthdayNear({
          birthDate: user.birthDate,
          currentDate,
        })
      : false;

  const birthdayQuery = useCheckUserBirthDate(
    nearBirthday && rawIntUserID ? String(rawIntUserID) : "",
  );
  const birthDate = birthdayQuery.data?.ok
    ? birthdayQuery.data.data
    : undefined;

  const shouldShow = nearBirthday && isBirthdayResponse(birthDate);

  useEffect(() => {
    if (!shouldShow) return;
    if (sessionStorage.getItem("birthdayModalStatus")) return;
    const timer = window.setTimeout(() => setIsOpenModal(true), 0);
    return () => window.clearTimeout(timer);
  }, [shouldShow]);

  const handleCancel = () => {
    setIsOpenModal(false);
    sessionStorage.setItem("birthdayModalStatus", "true");
  };

  if (!isOpenModal) return null;

  return (
    <Modal
      open={isOpenModal}
      closable
      onCancel={handleCancel}
      footer={false}
      width={850}
      title="تولدت مبارک"
    >
      <div className="flex flex-wrap items-center justify-center gap-3 p-2">
        <div className="flex h-32 w-32 items-center justify-center rounded-full bg-blue-50">
          <Cake className="h-16 w-16 text-[#0C6FFF]" />
        </div>
        <div className="leading-8">
          <span className="font-bold">{user?.userNameFamily}</span> عزیز
          <p className="mt-2 leading-6">
            روز تولدتان بهانه ای شد تا بهترین شادباشمان را تقدیم حضورتان کنیم
          </p>
          <p className="mt-2 text-center text-sm font-bold text-[#ff4d4f]">
            یک روز اینترنت رایگان هدیه ما به شما
          </p>
          <p className="mt-2 text-center">
            برای فعالسازی هدیه تولد خود می توانید از قسمت فعالسازی فشفشه رزرو
            اقدام نمایید
          </p>
        </div>
      </div>
    </Modal>
  );
}
