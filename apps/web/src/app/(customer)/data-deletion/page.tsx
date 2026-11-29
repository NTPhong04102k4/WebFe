import type { Metadata } from "next";
import { ContentPage, type ContentSection } from "@/components/content/ContentPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Hướng dẫn xóa dữ liệu",
  description: "Cách yêu cầu SoldCars xóa tài khoản và dữ liệu cá nhân của bạn.",
  alternates: { canonical: `${SITE.url}/data-deletion` },
};

const SECTIONS: ContentSection[] = [
  {
    heading: "Gửi yêu cầu xóa",
    items: [
      `Gửi email tới ${SITE.email} với tiêu đề "Yêu cầu xóa dữ liệu".`,
      "Dùng đúng địa chỉ email của tài khoản, hoặc ghi rõ tên đăng nhập, để chúng tôi xác minh bạn là chủ tài khoản.",
      "Nếu bạn đăng nhập bằng Google hoặc Facebook, ghi rõ bạn dùng nhà cung cấp nào.",
    ],
  },
  {
    heading: "Chúng tôi xử lý thế nào",
    paragraphs: [
      "Chúng tôi xác nhận đã nhận yêu cầu và xóa tài khoản cùng dữ liệu cá nhân trong vòng 30 ngày kể từ khi xác minh xong. Chứng từ giao dịch mà pháp luật bắt buộc lưu giữ sẽ được giữ đến hết thời hạn đó.",
    ],
  },
  {
    heading: "Gỡ liên kết Facebook",
    paragraphs: [
      `Vào Facebook → Cài đặt và quyền riêng tư → Cài đặt → Ứng dụng và trang web, chọn ${SITE.name} rồi bấm Gỡ. Bước này dừng việc chia sẻ dữ liệu; để xóa dữ liệu đã lưu, hãy gửi email như trên.`,
    ],
  },
  {
    heading: "Gỡ liên kết Google",
    paragraphs: [
      `Vào myaccount.google.com → Bảo mật → Kết nối với ứng dụng và dịch vụ bên thứ ba, chọn ${SITE.name} rồi xóa kết nối.`,
    ],
  },
];

export default function DataDeletionPage() {
  return (
    <ContentPage
      title="Hướng dẫn xóa dữ liệu"
      meta={`Cập nhật ngày ${SITE.legalUpdatedAt}`}
      sections={SECTIONS}
    />
  );
}
