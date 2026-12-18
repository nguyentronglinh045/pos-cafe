/**
 * Thứ tự giống `Array.prototype.sort()` mặc định với chuỗi: so theo đơn vị mã UTF-16,
 * không phụ thuộc ngôn ngữ máy. Dùng khi cần thứ tự cố định để so khớp, băm hoặc lưu.
 */
export const compareCodeUnits = (left: string, right: string): number =>
  left < right ? -1 : left > right ? 1 : 0;
