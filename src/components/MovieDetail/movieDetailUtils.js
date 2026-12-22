import { mycountry, mygenres } from "@/apis/mydata";

// Bỏ dấu tiếng Việt và đổi thành slug: "Hành động" -> "hanh-dong"
export const toSlug = (text = "") =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const findIn = (list, name) => {
  const slug = toSlug(name);
  return list.find((item) => item.id === slug || toSlug(item.name) === slug) || null;
};

/** Link tới trang thể loại / quốc gia nếu site có trang tương ứng, không thì null. */
export const genreHref = (name) => {
  const found = findIn(mygenres, name);
  return found ? `/theloai/${found.id}` : null;
};
export const countryHref = (name) => {
  const found = findIn(mycountry, name);
  return found ? `/quoc-gia/${found.id}` : null;
};
export const genreSlug = (name) => findIn(mygenres, name)?.id || null;

/** Lấy danh sách trong category của API theo tên nhóm ("Định dạng", "Thể loại", "Năm", "Quốc gia"). */
export const parseCategories = (category = {}) => {
  const groups = {};
  for (const value of Object.values(category)) {
    const name = value?.group?.name;
    if (name) groups[name] = (value.list || []).map((i) => i.name).filter(Boolean);
  }
  return {
    format: groups["Định dạng"]?.[0] || "",
    genres: groups["Thể loại"] || [],
    year: groups["Năm"]?.[0] || "",
    countries: groups["Quốc gia"] || [],
  };
};

// Mô tả từ API có thể chứa thẻ HTML và ký tự mã hoá
export const cleanDescription = (html = "") =>
  html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/** Tên tập hiển thị: "3" -> "Tập 3", "FULL" giữ nguyên. */
export const episodeLabel = (name = "") => (/^\d+$/.test(String(name)) ? `Tập ${name}` : String(name));
