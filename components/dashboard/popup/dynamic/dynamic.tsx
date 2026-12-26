"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Button, Modal } from "antd";
import { SoundFilled, SoundOutlined } from "@ant-design/icons";
import { useDynamicPopups } from "@/hooks/useDynamicPopups";

export default function DynamicPopup() {
  const popupQuery = useDynamicPopups();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  const popups = useMemo(() => {
    if (!popupQuery.data?.ok) return [];
    const data = popupQuery.data.data;
    return Array.isArray(data) ? data.slice(0, 3) : [];
  }, [popupQuery.data]);

  if (popups.length === 0 || dismissed) return null;

  const popup = popups[Math.min(currentIndex, popups.length - 1)];
  if (!popup) return null;

  const handleClose = () => {
    if (currentIndex < popups.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setMuted(true);
    } else {
      setDismissed(true);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setMuted(videoRef.current.muted);
    }
  };

  return (
    <Modal
      open
      onCancel={handleClose}
      footer={false}
      closable
      width={420}
      styles={{ body: { padding: 0 } }}
    >
      <div className="relative overflow-hidden rounded-[10px]">
        {popup.contentType === "VIDEO" ? (
          <>
            <video
              ref={videoRef}
              src={popup.media_url}
              autoPlay
              loop
              muted={muted}
              playsInline
              className="h-auto w-full rounded-[10px]"
            />
            <Button
              onClick={toggleMute}
              className="absolute bottom-2 right-2 flex h-10 w-10 items-center justify-center rounded-full border-none bg-black/50 text-white hover:bg-black/70"
              icon={
                muted ? (
                  <SoundOutlined className="text-[18px]" />
                ) : (
                  <SoundFilled className="text-[18px]" />
                )
              }
              shape="circle"
            />
          </>
        ) : (
          <Image
            src={popup.media_url}
            alt="popup"
            width={420}
            height={420}
            className="h-auto w-full rounded-[10px]"
          />
        )}
      </div>
    </Modal>
  );
}