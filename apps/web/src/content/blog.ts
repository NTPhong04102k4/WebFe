import type { ContentSection } from "@/components/content/ContentPage";

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  /** ISO yyyy-mm-dd */
  date: string;
  sections: ContentSection[];
};

/** Thêm bài mới: thêm một phần tử vào đầu mảng rồi deploy lại. */
export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "kiem-tra-xe-cu-truoc-khi-mua",
    title: "Kiểm tra xe cũ trước khi mua",
    excerpt: "Những hạng mục nên xem qua trước khi đặt cọc một chiếc xe đã qua sử dụng.",
    date: "2026-11-29",
    sections: [
      {
        heading: "Giấy tờ",
        items: [
          "Đối chiếu số khung, số máy trên xe với giấy đăng ký.",
          "Kiểm tra hạn đăng kiểm, bảo hiểm và tình trạng phạt nguội.",
          "Xác nhận người bán có quyền bán và xe không đang thế chấp.",
        ],
      },
      {
        heading: "Thân vỏ và khung gầm",
        items: [
          "Xem khe hở giữa các tấm thân xe có đều không.",
          "Tìm dấu sơn lại, gỉ sét hoặc mối hàn lạ ở gầm và khoang máy.",
          "Kiểm tra mùi ẩm mốc và vết bùn trong cabin, dấu hiệu của xe từng ngập nước.",
        ],
      },
      {
        heading: "Lái thử",
        paragraphs: [
          "Nổ máy khi động cơ còn nguội, sau đó lái đủ lâu trên nhiều loại đường để nghe tiếng lạ, cảm nhận hộp số, phanh và hệ thống lái. Nếu không rành kỹ thuật, hãy đưa xe tới xưởng kiểm tra trước khi đặt cọc.",
        ],
      },
    ],
  },
  {
    slug: "bao-duong-o-to-dinh-ky",
    title: "Bảo dưỡng ô tô định kỳ cần làm gì",
    excerpt: "Các việc bảo dưỡng cơ bản giúp xe bền và tránh hỏng giữa đường.",
    date: "2026-11-29",
    sections: [
      {
        heading: "Theo lịch của hãng",
        paragraphs: [
          "Mốc thay dầu, lọc và các chi tiết hao mòn khác nhau giữa từng dòng xe. Sổ hướng dẫn sử dụng là căn cứ chính; xe chạy trong đô thị đông hoặc nhiều bụi thường cần bảo dưỡng sớm hơn.",
        ],
      },
      {
        heading: "Tự kiểm tra thường xuyên",
        items: [
          "Mức dầu động cơ, nước làm mát và dầu phanh.",
          "Áp suất và độ mòn lốp, kể cả lốp dự phòng.",
          "Đèn, gạt mưa, nước rửa kính và ắc quy.",
        ],
      },
      {
        heading: "Đừng bỏ qua cảnh báo",
        paragraphs: [
          "Đèn cảnh báo trên bảng đồng hồ, tiếng kêu mới hoặc rung lắc bất thường là lý do để đặt lịch kiểm tra sớm.",
        ],
      },
    ],
  },
  {
    slug: "cac-loai-bao-hiem-o-to",
    title: "Phân biệt các loại bảo hiểm ô tô",
    excerpt: "Bảo hiểm bắt buộc và bảo hiểm tự nguyện khác nhau thế nào.",
    date: "2026-11-29",
    sections: [
      {
        heading: "Bảo hiểm trách nhiệm dân sự bắt buộc",
        paragraphs: [
          "Chủ xe bắt buộc phải có. Bảo hiểm này bồi thường thiệt hại mà xe của bạn gây ra cho bên thứ ba, không chi trả cho hư hỏng của chính xe bạn.",
        ],
      },
      {
        heading: "Bảo hiểm vật chất xe",
        paragraphs: [
          "Loại tự nguyện, chi trả cho hư hỏng của xe bạn do tai nạn và các rủi ro ghi trong hợp đồng.",
        ],
      },
      {
        heading: "Đọc kỹ trước khi mua",
        items: [
          "Phạm vi bảo hiểm và các điểm loại trừ.",
          "Mức khấu trừ mỗi vụ.",
          "Quy trình báo tổn thất và thời hạn cần thông báo.",
        ],
      },
    ],
  },
];

export const findBlogPost = (slug: string) => BLOG_POSTS.find((post) => post.slug === slug);

export const formatPostDate = (date: string) => date.split("-").reverse().join("/");
