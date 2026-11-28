// jsdom không có IndexedDB, nhưng cartStore persist qua idbStorage
// (src/lib/db/indexedDBStorage.ts), nên bất kỳ test nào render App đều chạm vào nó.
// Import này gắn một bản IndexedDB in-memory vào globalThis, phải đứng trước mọi
// import khác để store đã có API sẵn lúc module được nạp.
import "fake-indexeddb/auto";

import matchers from "@testing-library/jest-dom/matchers";
import { expect } from "vitest";

expect.extend(matchers);

// jsdom không cài đặt ResizeObserver, nhưng @dnd-kit/dom (dùng trong
// components/core/Table/DataTable.tsx) gọi nó ngay lúc import module.
// Thiếu polyfill này thì mọi test import DataTable — kể cả gián tiếp qua App —
// sẽ fail ở bước collect với "ResizeObserver is not defined".
class ResizeObserverStub implements ResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

if (!("ResizeObserver" in globalThis)) {
  globalThis.ResizeObserver = ResizeObserverStub;
}

// jsdom không cài đặt scrollTo trên Element lẫn window.
// CustomerLayout gọi mainRef.current?.scrollTo(...) trong useEffect khi đổi route —
// optional chaining chỉ chặn null chứ không chặn "method không tồn tại",
// nên thiếu stub này là component ném TypeError ngay lúc mount.
if (typeof Element.prototype.scrollTo !== "function") {
  Element.prototype.scrollTo = () => {};
}
if (typeof globalThis.scrollTo !== "function") {
  globalThis.scrollTo = () => {};
}

