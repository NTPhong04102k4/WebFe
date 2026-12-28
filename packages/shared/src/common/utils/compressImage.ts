/**
 * Nén ảnh ở trình duyệt trước khi tải lên (QĐ-39, QĐ-10): thu cạnh dài về tối đa `maxSide` px rồi
 * mã hoá JPEG, hạ chất lượng dần tới khi ≤ `targetBytes` (~150 KB). Server vẫn kiểm magic bytes và mã hoá lại,
 * vì có thể gọi thẳng API mà bỏ qua bước này.
 */
export interface CompressOptions {
  maxSide?: number;
  targetBytes?: number;
  minQuality?: number;
}

/** Kích thước đích giữ tỉ lệ, cạnh dài không vượt `maxSide`. Hàm thuần để test. */
export function fitWithin(width: number, height: number, maxSide: number): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= maxSide) return { width, height };
  const scale = maxSide / longest;
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/** Các mức chất lượng thử lần lượt, từ cao xuống `minQuality`. Hàm thuần để test. */
export function qualitySteps(minQuality: number): number[] {
  const steps = [0.82, 0.72, 0.62, 0.52, 0.42];
  return steps.filter((q) => q >= minQuality);
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Không đọc được ảnh.")); };
    img.src = url;
  });
}

function toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

/** Trả File JPEG đã nén; trình duyệt không nén được thì trả file gốc (server vẫn nhận tối đa 5 MB). */
export async function compressImage(file: File, options: CompressOptions = {}): Promise<File> {
  const { maxSide = 1600, targetBytes = 150 * 1024, minQuality = 0.42 } = options;
  if (typeof document === "undefined" || !file.type.startsWith("image/")) return file;
  try {
    const img = await loadImage(file);
    const size = fitWithin(img.naturalWidth, img.naturalHeight, maxSide);
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, size.width, size.height);

    let best: Blob | null = null;
    for (const q of qualitySteps(minQuality)) {
      best = await toBlob(canvas, q);
      if (best && best.size <= targetBytes) break;
    }
    if (!best) return file;
    const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
    return new File([best], name, { type: "image/jpeg" });
  } catch {
    return file;
  }
}
