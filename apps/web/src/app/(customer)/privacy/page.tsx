import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage, type ContentSection } from "@/components/content/ContentPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Chính sách quyền riêng tư",
  description: "SoldCars thu thập, sử dụng và bảo vệ dữ liệu cá nhân của bạn như thế nào.",
  alternates: { canonical: `${SITE.url}/privacy` },
};

const SECTIONS: ContentSection[] = [
  {
    heading: "1. Người chịu trách nhiệm",
    paragraphs: [
      `Website ${SITE.name} (${SITE.url}) do ${SITE.owner} vận hành. Mọi câu hỏi về dữ liệu cá nhân xin gửi tới ${SITE.email}.`,
    ],
  },
  {
    heading: "2. Dữ liệu chúng tôi thu thập",
    items: [
      "Thông tin tài khoản: họ tên, tên đăng nhập, email, số điện thoại, mật khẩu (chỉ lưu dạng băm).",
      "Thông tin hồ sơ bạn tự khai: ngày sinh, giới tính, địa chỉ, số giấy tờ tùy thân, ảnh đại diện.",
      "Khi đăng nhập bằng Google: mã định danh, tên, địa chỉ email, trạng thái xác minh email và ảnh đại diện.",
      "Khi đăng nhập bằng Facebook: mã định danh, tên, email, ảnh đại diện và, nếu bạn cấp quyền, ngày sinh, giới tính, nơi ở hiện tại, quê quán.",
      "Dữ liệu sử dụng dịch vụ: đơn hàng, giỏ hàng, thông tin thanh toán của đơn, xe trong gara, lịch hẹn, phiếu sửa chữa, hợp đồng bảo hiểm, đánh giá.",
      "Nội dung bạn gửi: tin nhắn hỗ trợ, câu hỏi gửi trợ lý AI, tệp và hình ảnh tải lên.",
      "Dữ liệu kỹ thuật: thời điểm đăng nhập, số lần đăng nhập sai, mã thiết bị để gửi thông báo đẩy.",
    ],
  },
  {
    heading: "3. Mục đích sử dụng",
    items: [
      "Tạo và xác thực tài khoản, giữ phiên đăng nhập.",
      "Xử lý đơn hàng, thanh toán, lịch hẹn dịch vụ và bảo hiểm.",
      "Trả lời yêu cầu hỗ trợ và gửi email, thông báo liên quan tới giao dịch của bạn.",
      "Bảo vệ hệ thống trước truy cập trái phép và lạm dụng.",
    ],
    paragraphs: [
      "Chúng tôi không bán dữ liệu cá nhân và không dùng dữ liệu nhận từ Google hoặc Facebook để quảng cáo.",
    ],
  },
  {
    heading: "4. Bên thứ ba xử lý dữ liệu",
    paragraphs: ["Một phần dữ liệu được xử lý bởi các nhà cung cấp sau để vận hành dịch vụ:"],
    items: [
      "Google và Facebook: đăng nhập.",
      "Supabase: lưu trữ cơ sở dữ liệu.",
      "Cloudinary: lưu trữ hình ảnh và tệp tải lên.",
      "SePay: xử lý thanh toán. Chúng tôi không lưu thông tin thẻ của bạn.",
      "Brevo: gửi email.",
      "Google Firebase: gửi thông báo đẩy.",
      "Anthropic: tạo câu trả lời cho trợ lý AI từ nội dung bạn nhập. Đừng đưa thông tin nhạy cảm vào khung chat AI.",
      "Các nhà cung cấp hạ tầng lưu trữ website và máy chủ.",
    ],
  },
  {
    heading: "5. Cookie và bộ nhớ trình duyệt",
    paragraphs: [
      "Website dùng bộ nhớ của trình duyệt để giữ phiên đăng nhập, giỏ hàng và tùy chọn giao diện. Bạn có thể xóa dữ liệu này trong cài đặt trình duyệt; khi đó bạn cần đăng nhập lại.",
    ],
  },
  {
    heading: "6. Thời gian lưu trữ và bảo mật",
    paragraphs: [
      "Dữ liệu được lưu trong thời gian tài khoản còn hoạt động, hoặc lâu hơn khi pháp luật yêu cầu giữ chứng từ giao dịch. Kết nối tới website được mã hóa bằng HTTPS. Không biện pháp nào bảo đảm an toàn tuyệt đối.",
    ],
  },
  {
    heading: "7. Quyền của bạn",
    paragraphs: [
      `Bạn có quyền xem, sửa, yêu cầu xóa dữ liệu và rút lại sự đồng ý. Bạn sửa phần lớn thông tin tại trang Hồ sơ; các yêu cầu khác gửi tới ${SITE.email}. Bạn cũng có thể gỡ quyền của ${SITE.name} trong cài đặt tài khoản Google hoặc Facebook.`,
    ],
  },
  {
    heading: "8. Thay đổi chính sách",
    paragraphs: ["Khi chính sách thay đổi, chúng tôi cập nhật trang này và ngày cập nhật ở đầu trang."],
  },
];

export default function PrivacyPage() {
  return (
    <ContentPage
      title="Chính sách quyền riêng tư"
      meta={`Cập nhật ngày ${SITE.legalUpdatedAt}`}
      intro={`Trang này cho biết ${SITE.name} thu thập dữ liệu gì, dùng để làm gì và bạn kiểm soát dữ liệu đó ra sao.`}
      sections={SECTIONS}
    >
      <p className="mt-8">
        <Link href="/data-deletion" className="text-blue-600 hover:underline">
          Hướng dẫn xóa dữ liệu
        </Link>
      </p>
    </ContentPage>
  );
}
