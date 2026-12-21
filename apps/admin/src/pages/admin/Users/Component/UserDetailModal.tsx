import { useState } from "react";
import { Lock, LockOpen } from "lucide-react";
import { Modal, notify } from "@ntphong04102k4/core-sdk";
import type { UserProfile } from "@soldcars/shared/shared/types/Reponse/auth/user";
import { useSetUserLocked } from "@soldcars/shared/query/user/useUserQueries";
import { useAuthStore } from "@soldcars/shared/stores/authStore";

type UserDetailModalProps = {
  user: UserProfile | null;
  onClose: () => void;
};

function formatDate(value?: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  }).format(date);
}

function displayName(user: UserProfile) {
  return user.fullName || user.username || user.email || user.userID;
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-300 p-3 dark:border-slate-600">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</div>
      <div className="mt-1 break-words text-sm font-medium text-slate-800 dark:text-slate-100">{value}</div>
    </div>
  );
}

export function UserDetailModal({ user, onClose }: UserDetailModalProps) {
  // Khoá/mở khoá tài khoản khách là quản trị tài khoản: chỉ Admin/SuperAdmin.
  const isAdmin = useAuthStore((s) => s.isAdmin());
  const setLocked = useSetUserLocked();
  const [confirming, setConfirming] = useState(false);

  const close = () => {
    setConfirming(false);
    onClose();
  };

  // is_active = false nghĩa là bị Admin khoá (khác khoá tạm 5 phút do sai mật khẩu).
  const lockedByAdmin = user ? !user.isActive : false;

  const toggleLock = () => {
    if (!user) return;
    setLocked.mutate(
      { userId: String(user.userID), isLocked: !lockedByAdmin },
      {
        onSuccess: (res) => {
          if (res && res.success === false) return;
          notify.success(lockedByAdmin ? "Đã mở khoá tài khoản" : "Đã khoá tài khoản và đăng xuất mọi phiên");
          close();
        },
      }
    );
  };

  const footer =
    user && isAdmin ? (
      confirming ? (
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
          <p className="flex-1 text-sm text-slate-600 dark:text-slate-300">
            {lockedByAdmin
              ? "Mở khoá để khách đăng nhập lại được?"
              : "Khoá tài khoản này? Khách bị đăng xuất ngay trên mọi thiết bị và không đăng nhập được cho tới khi mở khoá."}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={setLocked.isPending}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Huỷ
            </button>
            <button
              type="button"
              onClick={toggleLock}
              disabled={setLocked.isPending}
              className={`rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${lockedByAdmin ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}`}
            >
              {setLocked.isPending ? "Đang xử lý..." : lockedByAdmin ? "Mở khoá" : "Khoá tài khoản"}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium ${lockedByAdmin ? "border-green-300 text-green-700 hover:bg-green-50 dark:border-green-700 dark:text-green-300 dark:hover:bg-green-900/30" : "border-red-300 text-red-700 hover:bg-red-50 dark:border-red-700 dark:text-red-300 dark:hover:bg-red-900/30"}`}
        >
          {lockedByAdmin ? <LockOpen className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
          {lockedByAdmin ? "Mở khoá tài khoản" : "Khoá tài khoản"}
        </button>
      )
    ) : undefined;

  return (
    <Modal
      open={Boolean(user)}
      onClose={close}
      size="lg"
      title="Chi tiết người dùng"
      footer={footer}
    >
      {user ? (
        <div className="space-y-5">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              {user.image ? (
                <img className="h-full w-full object-cover" src={user.image} alt={displayName(user)} />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xl font-bold text-slate-700 dark:text-slate-100">
                  {displayName(user).charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">{displayName(user)}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">@{user.username}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <DetailItem label="ID người dùng" value={String(user.userID)} />
            <DetailItem label="Mã người dùng" value={user.userCode || "-"} />
            <DetailItem label="Email" value={user.email || "-"} />
            <DetailItem label="Tên đăng nhập" value={user.username || "-"} />
            <DetailItem label="CMND / CCCD" value={(user as UserProfile & { identityNumber?: string }).identityNumber || "-"} />
            <DetailItem label="Số điện thoại" value={user.phone || "-"} />
            <DetailItem label="Xác thực email" value={user.emailVerified ? "Đã xác thực" : "Chưa xác thực"} />
            <DetailItem label="Xác thực số điện thoại" value={user.phoneVerified ? "Đã xác thực" : "Chưa xác thực"} />
            <DetailItem label="Trạng thái" value={user.isActive ? "Đang hoạt động" : "Bị khoá bởi quản trị"} />
            <DetailItem label="Khoá tạm (sai mật khẩu)" value={user.isLocked ? `Có, đến ${formatDate(user.lockUntil)}` : "Không"} />
            <DetailItem label="Ngày tạo" value={formatDate(user.createdDate)} />
            <DetailItem label="Cập nhật" value={formatDate(user.updatedDate)} />
            <DetailItem label="Đăng nhập cuối" value={formatDate(user.lastLoginDate)} />
            <DetailItem label="Số lần đăng nhập sai" value={String(user.loginAttempts ?? 0)} />
          </div>
          <DetailItem label="Địa chỉ" value={user.address || "-"} />
        </div>
      ) : null}
    </Modal>
  );
}
