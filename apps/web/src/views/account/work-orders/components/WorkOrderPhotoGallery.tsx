import { useWorkOrderPhotos } from "@soldcars/shared/query/workshop/useWorkOrderPhotoQueries";

/** Chủ xe xem ảnh nhận xe và ảnh tiến độ của phiếu (QĐ-39). URL ký, hết hạn sau 15 phút. */
export function WorkOrderPhotoGallery({ workOrderId }: { workOrderId: number }) {
  const { data, isLoading } = useWorkOrderPhotos(workOrderId);
  if (isLoading) return null;
  const photos = data?.photos ?? [];
  if (photos.length === 0) return null;

  return (
    <div style={{ marginTop: "0.75rem" }}>
      <p style={{ fontWeight: 600, margin: "0 0 0.5rem" }}>Ảnh hiện trạng xe khi nhận và tiến độ sửa</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: "0.5rem" }}>
        {photos.map((p) => (
          <a key={p.photoID} href={p.url} target="_blank" rel="noreferrer" style={{ textDecoration: "none", color: "inherit" }}>
            <img src={p.url} alt={`Ảnh ${p.kindLabel}`} loading="lazy"
              style={{ width: "100%", height: 90, objectFit: "cover", borderRadius: 6, border: "1px solid #cbd5e1" }} />
            <span style={{ fontSize: "0.8rem", color: "#475569" }}>{p.kindLabel}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
