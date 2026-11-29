import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage, type ContentSection } from "@/components/content/ContentPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng",
  description: "Điều khoản áp dụng khi bạn sử dụng website SoldCars.",
  alternates: { canonical: `${SITE.url}/terms` },
};

const SECTIONS: ContentSection[] = [
  {
    heading: "1. Chấp nhận điều khoản",
    paragraphs: [
      `Khi truy cập hoặc tạo tài khoản trên ${SITE.name} (${SITE.url}), bạn đồng ý với các điều khoản này. Website do ${SITE.owner} vận hành.`,
    ],
  },
  {
    heading: "2. Dịch vụ",
    paragraphs: [
      "Website cung cấp thông tin và giao dịch về xe hơi, phụ kiện, đặt lịch xưởng dịch vụ, bảo hiểm, hỗ trợ trực tuyến và trợ lý AI.",
    ],
  },
  {
    heading: "3. Tài khoản",
    items: [
      "Cung cấp thông tin đúng và cập nhật khi có thay đổi.",
      "Giữ bí mật mật khẩu; bạn chịu trách nhiệm với hoạt động thực hiện qua tài khoản của mình.",
      "Báo ngay cho chúng tôi khi nghi ngờ tài khoản bị truy cập trái phép.",
    ],
  },
  {
    heading: "4. Hành vi không được phép",
    items: [
      "Đăng nội dung vi phạm pháp luật, giả mạo hoặc xâm phạm quyền của người khác.",
      "Truy cập trái phép, gây quá tải hoặc dò quét lỗ hổng của hệ thống.",
      "Thu thập dữ liệu hàng loạt bằng công cụ tự động khi chưa được đồng ý.",
    ],
  },
  {
    heading: "5. Giá, đặt hàng và thanh toán",
    paragraphs: [
      "Giá và tình trạng hàng có thể thay đổi. Đơn hàng chỉ được xác nhận khi chúng tôi chấp nhận. Việc hủy đơn và hoàn tiền được giải quyết theo thỏa thuận của từng giao dịch và quy định pháp luật.",
    ],
  },
  {
    heading: "6. Trợ lý AI",
    paragraphs: [
      "Câu trả lời của trợ lý AI chỉ để tham khảo và có thể sai. Hãy xác nhận lại với nhân viên trước khi quyết định mua xe, bảo dưỡng hoặc mua bảo hiểm.",
    ],
  },
  {
    heading: "7. Giới hạn trách nhiệm",
    paragraphs: [
      "Chúng tôi nỗ lực giữ website hoạt động ổn định nhưng không cam kết không gián đoạn. Trong phạm vi pháp luật cho phép, chúng tôi không chịu trách nhiệm cho thiệt hại gián tiếp phát sinh từ việc sử dụng website.",
    ],
  },
  {
    heading: "8. Chấm dứt, thay đổi và luật áp dụng",
    paragraphs: [
      "Chúng tôi có thể khóa tài khoản vi phạm điều khoản. Điều khoản có thể được cập nhật; việc tiếp tục sử dụng sau đó là chấp nhận bản mới. Điều khoản được điều chỉnh bởi pháp luật Việt Nam.",
      `Liên hệ: ${SITE.email}.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <ContentPage
      title="Điều khoản sử dụng"
      meta={`Cập nhật ngày ${SITE.legalUpdatedAt}`}
      sections={SECTIONS}
    >
      <p className="mt-8">
        <Link href="/privacy" className="text-blue-600 hover:underline">
          Chính sách quyền riêng tư
        </Link>
      </p>
    </ContentPage>
  );
}
