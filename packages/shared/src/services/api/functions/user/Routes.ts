export const userRoute = {
  adminUsers: "/user/admin/users",
  recent7Days: "/user/admin/users/recent/7-days",
  recent30Days: "/user/admin/users/recent/30-days",
  allUsers: "/user/admin/users/all",
  detailByKey: (gmailOrUserName: string) =>
    `/user/${encodeURIComponent(gmailOrUserName)}`,
  fcmToken: "/user/fcm-token",
  sendGmailMessage: "/user/send-gmail-message",
  /** PATCH — Admin/SuperAdmin: khoá/mở khoá khách, khoá thì thu hồi mọi phiên ngay */
  lock: (userId: string) => `/user/admin/users/${encodeURIComponent(userId)}/lock`,
} as const;
