// Truoc day tro vao "/v2/common/locations". LocationV2Controller da bi xoa:
// prefix "/v2" chi phuc vu dung 2 endpoint, trong do GetAll trung hoan toan voi
// "/common/locations". GetById da duoc gop ve controller v1.
export const locationRoute = {
  getLocations: "/common/locations",
  getLocation: (id: string | number) => `/common/locations/${id}`,
};
