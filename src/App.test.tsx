import React from "react";
import { screen } from "@testing-library/react";
import App from "./App";
import { renderWithProviders } from "./test/render";

// Trước đây test này render route "/about" và tìm chữ "BOXCARS".
// Cả hai đều không còn đúng: router không khai báo "/about", và "BOXCARS" chỉ nằm
// trong src/shared/components/header/ — thư mục đó đã bị xoá vì không còn ai import.
// App thật bọc các route công khai bằng CustomerLayout, hiển thị thương hiệu "SoldCars".
//
// Route được lazy-load nên lần render đầu chỉ ra spinner của Suspense;
// phải dùng findAllByText (async) chứ getAllByText đồng bộ sẽ luôn trượt.
test("render CustomerLayout kem thuong hieu tren route cong khai", async () => {
  renderWithProviders(<App />, { route: "/cars" });

  // "SoldCars" xuất hiện ở cả navbar và footer nên dùng findAllByText.
  const brand = await screen.findAllByText("SoldCars");
  expect(brand.length).toBeGreaterThan(0);
});
