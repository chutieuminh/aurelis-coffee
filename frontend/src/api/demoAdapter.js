// Axios-compatible adapter for the public, read-only GitHub Pages demo.
let snapshotPromise;
function snapshot() {
  const url = new URL(
    import.meta.env.BASE_URL + "demo-data.json",
    window.location.origin,
  );
  url.searchParams.set("v", Date.now().toString());

  snapshotPromise ||= fetch(url, {
    cache: "no-store",
  })
    .then((r) => {
      if (!r.ok)
        throw new Error("Không tải được dữ liệu demo: HTTP " + r.status);
      return r.json();
    })
    .catch((error) => {
      snapshotPromise = undefined;
      throw error;
    });
  return snapshotPromise;
}
const norm = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase();
const truth = (x) => x === true || x === "true" || x === 1 || x === "1";
const answer = (config, data, pagination) => ({
  data: { success: true, data, ...(pagination ? { pagination } : {}) },
  status: 200,
  statusText: "OK",
  headers: {},
  config,
});
function fail(config, message, status = 403) {
  const response = {
    data: { success: false, message },
    status,
    statusText: "Demo",
    headers: {},
    config,
  };
  const error = new Error(message);
  error.config = config;
  error.response = response;
  throw error;
}
export async function demoAdapter(config) {
  if (String(config.method || "get").toLowerCase() !== "get")
    fail(
      config,
      "Đây là bản demo chỉ đọc. Không gửi dữ liệu hoặc tạo giao dịch thật.",
    );
  const url = new URL(config.url || "/", "https://demo.invalid");
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const params = {
    ...Object.fromEntries(url.searchParams),
    ...(config.params || {}),
  };
  const db = await snapshot();
  if (path === "/categories") return answer(config, db.categories);
  if (path === "/branches") return answer(config, db.branches);
  if (path.startsWith("/settings/"))
    return answer(config, {
      url: db.settings[path.slice("/settings/".length)] || null,
    });
  if (path === "/products") {
    let rows = [...db.products];
    if (params.category)
      rows = rows.filter(
        (p) => String(p.category_id) === String(params.category),
      );
    if (params.status) rows = rows.filter((p) => p.status === params.status);
    if (truth(params.featured)) rows = rows.filter((p) => truth(p.is_featured));
    if (truth(params.bestseller))
      rows = rows.filter((p) => truth(p.is_bestseller));
    if (params.search) {
      const q = norm(params.search.trim());
      rows = rows.filter(
        (p) => norm(p.name).includes(q) || norm(p.product_code).includes(q),
      );
    }
    const direction = params.order === "asc" ? 1 : -1;
    rows.sort((a, b) => {
      if (params.sort === "name")
        return direction * String(a.name).localeCompare(String(b.name), "vi");
      if (params.sort === "base_price")
        return direction * (Number(a.base_price) - Number(b.base_price));
      return (
        direction *
        (Date.parse(a.created_at || "") - Date.parse(b.created_at || "") ||
          Number(a.id) - Number(b.id))
      );
    });
    const page = Math.max(1, Number(params.page) || 1),
      limit = Math.min(50, Math.max(1, Number(params.limit) || 12));
    return answer(config, rows.slice((page - 1) * limit, page * limit), {
      page,
      limit,
      total: rows.length,
      totalPages: Math.ceil(rows.length / limit),
    });
  }
  const m = path.match(/^\/(products|branches|categories)\/([^/]+)$/);
  if (m) {
    const row = db[m[1]].find((x) => String(x.id) === m[2]);
    if (row) return answer(config, row);
    fail(config, "Không tìm thấy dữ liệu demo.", 404);
  }
  fail(
    config,
    "Chức năng này cần Backend thật; bản demo chỉ hỗ trợ xem danh mục, sản phẩm và cửa hàng.",
  );
}
