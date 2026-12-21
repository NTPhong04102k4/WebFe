import { useMemo, useState } from "react";
import { Bot, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Input, Loading, Modal, notify } from "@ntphong04102k4/core-sdk";
import { useKnowledgeBase, useKnowledgeBaseMutations } from "@soldcars/shared/query/ai/useKnowledgeBase";
import type { KnowledgeBaseDocument, KnowledgeBaseInput } from "@soldcars/shared/services/api/functions/ai/kb.api";

/** Từ khoá lưu dạng chuỗi JSON mảng; người dùng nhập cách nhau bằng dấu phẩy. */
function keywordsToText(raw?: string | null): string {
  if (!raw) return "";
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.join(", ") : raw;
  } catch {
    return raw;
  }
}

function textToKeywords(text: string): string | null {
  const list = text.split(",").map((k) => k.trim()).filter(Boolean);
  return list.length ? JSON.stringify(list) : null;
}

export default function AdminAiKnowledgePage() {
  const { data = [], isLoading, error } = useKnowledgeBase();
  const { remove } = useKnowledgeBaseMutations();
  const [keyword, setKeyword] = useState("");
  const [editing, setEditing] = useState<KnowledgeBaseDocument | "new" | null>(null);
  const [deleting, setDeleting] = useState<KnowledgeBaseDocument | null>(null);

  const filtered = useMemo(() => {
    const k = keyword.trim().toLowerCase();
    if (!k) return data;
    return data.filter(
      (d) =>
        d.title.toLowerCase().includes(k) ||
        d.content.toLowerCase().includes(k) ||
        (d.category ?? "").toLowerCase().includes(k)
    );
  }, [data, keyword]);

  const confirmDelete = () => {
    if (!deleting) return;
    remove.mutate(deleting.documentID, {
      onSuccess: (res) => {
        if (res && res.success === false) return;
        notify.success("Đã tắt tài liệu");
        setDeleting(null);
      },
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Bot className="h-6 w-6 text-blue-500" />
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Kho tri thức trợ lý AI</h1>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {data.length} tài liệu đang bật
        </span>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" /> Thêm tài liệu
        </button>
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Trợ lý AI chỉ trả lời dựa trên các tài liệu đang bật ở đây (chính sách, câu hỏi thường gặp, quy trình). Sửa nội dung có hiệu lực ở câu hỏi tiếp theo.
      </p>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Tìm theo tiêu đề, nội dung, nhóm..."
          aria-label="Tìm tài liệu"
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
        />
      </div>

      {isLoading && (
        <div className="flex justify-center py-12">
          <Loading />
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-700 dark:bg-red-900/40 dark:text-red-200">
          Lỗi tải dữ liệu: {(error as Error).message}
        </div>
      )}
      {!isLoading && !error && filtered.length === 0 && (
        <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">Không có tài liệu phù hợp.</p>
      )}

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {filtered.map((doc) => (
          <article key={doc.documentID} className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded bg-blue-50 px-1.5 py-0.5 font-medium text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">{doc.documentType}</span>
              {doc.category && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{doc.category}</span>}
              <span className="ml-auto text-slate-400">#{doc.documentID}</span>
            </div>
            <h2 className="font-semibold text-slate-800 dark:text-slate-100">{doc.title}</h2>
            <p className="mt-1 line-clamp-4 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{doc.content}</p>
            {doc.keywords && <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Từ khoá: {keywordsToText(doc.keywords)}</p>}
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => setEditing(doc)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">
                <Pencil className="h-3.5 w-3.5" /> Sửa
              </button>
              <button type="button" onClick={() => setDeleting(doc)} className="inline-flex items-center gap-1 rounded-lg border border-red-300 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-700 dark:text-red-300 dark:hover:bg-red-900/30">
                <Trash2 className="h-3.5 w-3.5" /> Tắt
              </button>
            </div>
          </article>
        ))}
      </div>

      <KnowledgeFormModal value={editing} onClose={() => setEditing(null)} />

      <Modal
        open={deleting !== null}
        title="Tắt tài liệu"
        onClose={() => setDeleting(null)}
        size="sm"
        footer={
          <div className="flex gap-2">
            <button type="button" onClick={() => setDeleting(null)} disabled={remove.isPending} className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm dark:border-slate-600 dark:text-slate-200">Huỷ</button>
            <button type="button" onClick={confirmDelete} disabled={remove.isPending} className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50">
              {remove.isPending ? "Đang xử lý..." : "Tắt tài liệu"}
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Tắt “{deleting?.title}”? Trợ lý AI sẽ không dùng tài liệu này để trả lời nữa.
        </p>
      </Modal>
    </div>
  );
}

const EMPTY: KnowledgeBaseInput = { documentType: "FAQ", category: "", title: "", content: "", keywords: "", language: "vi" };

function KnowledgeFormModal({ value, onClose }: { value: KnowledgeBaseDocument | "new" | null; onClose: () => void }) {
  const isNew = value === "new";
  const doc = value && value !== "new" ? value : null;
  const { create, update } = useKnowledgeBaseMutations();
  const [form, setForm] = useState<KnowledgeBaseInput>(EMPTY);
  const [keywordText, setKeywordText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loadedFor, setLoadedFor] = useState<number | "new" | null>(null);

  // Nạp dữ liệu khi mở modal cho tài liệu khác.
  const key = isNew ? "new" : doc?.documentID ?? null;
  if (key !== loadedFor) {
    setLoadedFor(key);
    setSubmitted(false);
    if (doc) {
      setForm({ documentType: doc.documentType, category: doc.category ?? "", title: doc.title, content: doc.content, language: doc.language });
      setKeywordText(keywordsToText(doc.keywords));
    } else {
      setForm(EMPTY);
      setKeywordText("");
    }
  }

  const pending = create.isPending || update.isPending;
  const errors = {
    documentType: !form.documentType.trim() ? "Nhập loại tài liệu" : undefined,
    title: !form.title.trim() ? "Nhập tiêu đề" : undefined,
    content: !form.content.trim() ? "Nhập nội dung" : form.content.length > 10000 ? "Tối đa 10.000 ký tự" : undefined,
  };

  const submit = () => {
    setSubmitted(true);
    if (Object.values(errors).some(Boolean)) return;
    const body: KnowledgeBaseInput = {
      documentType: form.documentType.trim(),
      category: form.category?.trim() || null,
      title: form.title.trim(),
      content: form.content.trim(),
      keywords: textToKeywords(keywordText),
      language: form.language || "vi",
    };
    const done = (res?: { success?: boolean }) => {
      if (res && res.success === false) return;
      notify.success(isNew ? "Đã thêm tài liệu" : "Đã cập nhật tài liệu");
      onClose();
    };
    if (doc) update.mutate({ id: doc.documentID, body }, { onSuccess: done });
    else create.mutate(body, { onSuccess: done });
  };

  return (
    <Modal
      open={value !== null}
      title={isNew ? "Thêm tài liệu" : "Sửa tài liệu"}
      onClose={onClose}
      size="lg"
      footer={
        <div className="flex gap-2">
          <button type="button" onClick={onClose} disabled={pending} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm dark:border-slate-600 dark:text-slate-200">
            <X className="h-4 w-4" /> Huỷ
          </button>
          <button type="button" onClick={submit} disabled={pending} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
            {pending ? "Đang lưu..." : "Lưu"}
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input label="Loại tài liệu" value={form.documentType} onChange={(e) => setForm({ ...form, documentType: e.target.value.slice(0, 50) })} error={submitted ? errors.documentType : undefined} placeholder="FAQ, Policy, Guide..." />
        <Input label="Nhóm (tuỳ chọn)" value={form.category ?? ""} onChange={(e) => setForm({ ...form, category: e.target.value.slice(0, 100) })} placeholder="Policy, Warranty..." />
        <div className="sm:col-span-2">
          <Input label="Tiêu đề" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value.slice(0, 500) })} error={submitted ? errors.title : undefined} />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label htmlFor="kb-content" className="block text-sm font-medium text-slate-800 dark:text-slate-100">Nội dung</label>
          <textarea
            id="kb-content"
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            rows={8}
            className="w-full rounded-lg border-2 border-slate-400 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-500 dark:bg-slate-900 dark:text-slate-100"
          />
          <div className="flex justify-between text-xs">
            <span className="text-red-600 dark:text-red-400">{submitted ? errors.content : ""}</span>
            <span className="text-slate-400">{form.content.length}/10000</span>
          </div>
        </div>
        <div className="sm:col-span-2">
          <Input label="Từ khoá (cách nhau bằng dấu phẩy)" value={keywordText} onChange={(e) => setKeywordText(e.target.value.slice(0, 900))} placeholder="huỷ đơn, hoàn tiền" />
        </div>
      </div>
    </Modal>
  );
}
