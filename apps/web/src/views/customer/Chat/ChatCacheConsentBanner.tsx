"use client";

/**
 * QĐ-47: hỏi khách lần đầu mở tin nhắn cũ — lưu trên thiết bị để mở nhanh hơn (mặc định tắt).
 * Đổi lại được ở trang tài khoản. Nhân viên không thấy banner này (không cache trên máy dùng chung).
 */
export function ChatCacheConsentBanner({ onChoose }: { onChoose: (allow: boolean) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-sky-50 px-6 py-2 text-xs text-sky-900">
      <span>Có tin nhắn cũ trong lưu trữ. Lưu tin nhắn cũ trên thiết bị này để lần sau mở nhanh hơn?</span>
      <span className="flex gap-2">
        <button type="button" onClick={() => onChoose(true)} className="rounded bg-sky-700 px-2.5 py-1 font-medium text-white">
          Lưu trên thiết bị
        </button>
        <button type="button" onClick={() => onChoose(false)} className="rounded border border-sky-300 px-2.5 py-1">
          Không
        </button>
      </span>
    </div>
  );
}
