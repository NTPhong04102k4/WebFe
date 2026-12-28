"use client";

import { useState } from "react";

import { useAuthStore } from "@soldcars/shared/stores/authStore";
import {
  deleteChatCache,
  readChatCacheConsent,
  writeChatCacheConsent,
} from "@soldcars/shared/services/chatArchive/chatArchiveCache";

/**
 * QĐ-47: khách bật/tắt lưu tin nhắn cũ trên thiết bị (để mở nhanh) và xoá dữ liệu chat đã lưu trên thiết bị này.
 * Dữ liệu chỉ nằm trên trình duyệt hiện tại, tự xoá khi đăng xuất hoặc sau 30 ngày.
 */
export function ChatDeviceDataSection() {
  const userKey = useAuthStore((s) => s.user?.userUUID ?? null);
  const [consent, setConsent] = useState(() => (userKey ? readChatCacheConsent(userKey) : null));
  const [cleared, setCleared] = useState(false);
  if (!userKey) return null;

  const toggle = (on: boolean) => {
    writeChatCacheConsent(userKey, on ? "on" : "off");
    setConsent(on ? "on" : "off");
    setCleared(false);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-base font-semibold text-slate-900">Dữ liệu chat trên thiết bị này</h2>
      <p className="mt-1 text-sm text-slate-600">
        Tin nhắn cũ (trên 180 ngày) được lưu trữ riêng và tải lại khi bạn cuộn lên. Cho phép lưu trên thiết bị này để
        lần sau mở nhanh hơn. Dữ liệu tự xoá khi bạn đăng xuất hoặc sau 30 ngày; không nên bật trên máy dùng chung.
      </p>
      <label className="mt-3 flex items-center gap-2 text-sm text-slate-800">
        <input type="checkbox" checked={consent === "on"} onChange={(e) => toggle(e.target.checked)} />
        Lưu tin nhắn cũ trên thiết bị này
      </label>
      <button
        type="button"
        className="mt-3 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
        onClick={async () => {
          await deleteChatCache(userKey);
          setCleared(true);
        }}
      >
        Xoá dữ liệu chat trên thiết bị này
      </button>
      {cleared && <p className="mt-2 text-xs text-slate-500" role="status">Đã xoá dữ liệu chat trên thiết bị này.</p>}
    </section>
  );
}
