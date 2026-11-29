import type { Metadata } from "next";
import { ContentPage, type ContentSection } from "@/components/content/ContentPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Về chúng tôi",
  description: "SoldCars là website mua bán xe hơi, phụ kiện và đặt lịch dịch vụ.",
  alternates: { canonical: `${SITE.url}/about` },
};

const SECTIONS: ContentSection[] = [
  {
    heading: "Bạn làm được gì trên SoldCars",
    items: [
      "Xem, so sánh xe và gửi yêu cầu tư vấn.",
      "Mua phụ kiện và theo dõi đơn hàng.",
      "Đặt lịch xưởng dịch vụ, theo dõi phiếu sửa chữa của xe trong gara.",
      "Quản lý hợp đồng bảo hiểm xe.",
      "Trò chuyện với nhân viên hỗ trợ hoặc hỏi trợ lý AI.",
    ],
  },
  {
    heading: "Liên hệ",
    paragraphs: [`Người vận hành: ${SITE.owner}.`, `Email: ${SITE.email}.`],
  },
];

export default function AboutPage() {
  return (
    <ContentPage
      title="Về chúng tôi"
      intro={`${SITE.name} là website mua bán xe hơi và dịch vụ đi kèm, gom việc chọn xe, mua phụ kiện và chăm sóc xe về một nơi.`}
      sections={SECTIONS}
    />
  );
}
