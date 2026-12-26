"use client";

import { useEffect, useMemo, useState } from "react";
import { Collapse, Modal } from "antd";
import type { CollapseProps } from "antd";
import type { PwaMessage } from "@/actions/getPwaMessageAction";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import { usePwaMessages } from "@/hooks/usePwaMessages";
import { useShowPwaMessageByUser } from "@/hooks/useShowPwaMessageByUser";
import { useUserInfo } from "@/hooks/useUserInfo";

type MessagesProps = {
  username: string;
};

const isUnvisited = (message: PwaMessage) => {
  const visited = String(message.visited).toLowerCase();
  return visited === "" || visited === "0" || visited === "false";
};

const isForUser = (message: PwaMessage, user: UserInfoResponse) => {
  if (message.serviceType !== user.serviceType && message.serviceType !== "all") {
    return false;
  }

  if (
    !message.cityID.includes(`,${user.cityID},`) &&
    !message.cityID.includes("all")
  ) {
    return false;
  }

  if (
    !message.tciID.includes(`,${user.tciID},`) &&
    !message.tciID.includes("all")
  ) {
    return false;
  }

  if (
    message.isClubRegistration !== user.isClubRegistration &&
    message.isClubRegistration !== ""
  ) {
    return false;
  }

  if (user.serviceType === "wirelessPishgaman") {
    if (
      !message.popsiteID.includes(`,${user.wirelessPopsites},`) &&
      !message.popsiteID.includes("all")
    ) {
      return false;
    }

    if (
      !message.antennaID.includes(`,${user.wirelessAntennas},`) &&
      !message.antennaID.includes("all")
    ) {
      return false;
    }
  }

  return true;
};

export default function Messages({ username }: MessagesProps) {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [seenMessageIds, setSeenMessageIds] = useState<number[]>([]);

  const userInfo = useUserInfo(username);
  const user = userInfo.data?.ok ? userInfo.data.data : undefined;
  const intUserID = user?.intUserID ? Number(user.intUserID) : undefined;

  const messagesQuery = usePwaMessages(intUserID);
  const messages = useMemo<PwaMessage[]>(() => {
    if (!messagesQuery.data?.ok) return [];
    return Array.isArray(messagesQuery.data.data)
      ? messagesQuery.data.data
      : [];
  }, [messagesQuery.data]);

  const showMessage = useShowPwaMessageByUser(intUserID);

  const newUserMessages = useMemo(
    () =>
      user
        ? messages.filter(
            (message) => isForUser(message, user) && isUnvisited(message),
          )
        : [],
    [messages, user],
  );

  const items = useMemo<CollapseProps["items"]>(
    () =>
      newUserMessages.map((message) => ({
        key: String(message.ID),
        label: message.msgTitle,
        children: (
          <div
            className="text-sm leading-7"
            dir="rtl"
            dangerouslySetInnerHTML={{ __html: message.msgBody }}
          />
        ),
      })),
    [newUserMessages],
  );

  useEffect(() => {
    if (newUserMessages.length === 0) return;
    if (sessionStorage.getItem("messageModalStatus")) return;

    const timer = window.setTimeout(() => setIsOpenModal(true), 0);
    return () => window.clearTimeout(timer);
  }, [newUserMessages]);

  const handleCancel = () => {
    setIsOpenModal(false);
    sessionStorage.setItem("messageModalStatus", "true");
    seenMessageIds.forEach((messageID) => showMessage.mutate(messageID));
    window.setTimeout(() => {
      void messagesQuery.refetch();
    }, 5000);
  };

  const onChange = (keys: string[]) => {
    const ids = keys.map(Number).filter((id) => Number.isFinite(id));
    setSeenMessageIds((current) =>
      Array.from(new Set([...current, ...ids])),
    );
  };

  if (!isOpenModal) return null;

  return (
    <Modal
      open={isOpenModal}
      closable
      onCancel={handleCancel}
      footer={false}
      width={850}
      title="پیام های جدید"
      styles={{ body: { padding: 0 } }}
    >
      <div className="w-full max-h-[80vh] overflow-y-auto rounded-lg bg-white p-4" dir="rtl">
        <Collapse accordion items={items} onChange={onChange} />
      </div>
    </Modal>
  );
}