// ===== Mã nền (có sẵn, KHÔNG sửa) =====
// Hai yêu cầu của Nam ở Lesson 02 (minh họa), để chạy thử: node script.js
const draftRequest = `Thêm phần việc sắp đến hạn vào báo cáo tuần, để chiều thứ Sáu
chị Linh nhắc người phụ trách trước khi trễ.
Chỉ tính việc chưa xong, hạn từ thứ Bảy đến hết thứ Hai.
Mỗi dòng ghi tên việc, người phụ trách và ngày hạn.`;
const framedRequest = `Mục tiêu: Thêm phần "Sắp đến hạn" vào báo cáo tuần, để chiều thứ Sáu
chị Linh nhắc người phụ trách trước khi trễ. Chỉ tính việc chưa xong,
hạn từ thứ Bảy 12/12 đến hết thứ Hai 14/12; mỗi dòng: tên việc ·
người phụ trách · ngày hạn.
Bối cảnh: Báo cáo do src/report.js tạo. Chị Linh dán báo cáo vào bảng
tính; bảng tính đọc số sau dấu hai chấm ở các dòng Tổng số việc,
Đã xong, Quá hạn.
Ràng buộc: Chỉ sửa src/report.js. Giữ nguyên bốn dòng đầu (bảng tính
đọc chúng). Không sửa test/report.test.js, không cài thêm gói.
Tiêu chí hoàn thành:
- node src/app.js 2026-12-11: phần "Sắp đến hạn" đúng một dòng
  "- Chuẩn bị demo · Bình · 14/12"; bốn dòng đầu vẫn là "Báo cáo tuần
  đến 11/12/2026", "Tổng số việc: 7", "Đã xong: 1", "Quá hạn: 4".
- npm test: # pass 4, # fail 0.
- git status --short test/: không in gì.`;
// ===== HẾT MÃ NỀN =====

// ===== BÀI LÀM: N4. Soát yêu cầu theo khung bốn phần =====
// reviewRequest(text)
//   Đầu vào: text - đoạn yêu cầu, mỗi phần bắt đầu bằng nhãn ở đầu dòng ("Mục tiêu:", "Bối cảnh:", ...).
//   Đầu ra:  { missing, weak, ready } theo quy tắc trong đề.
function reviewRequest(text) {
  const names = ['Mục tiêu', 'Bối cảnh', 'Ràng buộc', 'Tiêu chí hoàn thành'];
  const sections = {};
  let current = '';

  for (const line of text.split(/\r?\n/)) {
    const content = line.trim();
    const label = names.find(name => content.startsWith(name + ':'));
    if (label) {
      current = label;
      sections[current] = sections[current] || [];
      sections[current].push(content.slice(label.length + 1));
    } else if (current) {
      sections[current].push(content);
    }
  }

  const missing = [];
  const weak = [];
  for (const name of names) {
    const value = (sections[name] || []).join('\n').trim();
    if (!value) {
      missing.push(name);
    } else if (name === 'Mục tiêu') {
      if (!/(^|[^\p{L}\p{N}_])để(?![\p{L}\p{N}_])/iu.test(value)) {
        weak.push(name);
      }
    } else if (name === 'Ràng buộc') {
      const hasFile = /[\p{L}\p{N}_-]+\.js(on)?(?![\p{L}\p{N}_-]|\.[\p{L}\p{N}])/u.test(value);
      const vague = /(^|[^\p{L}\p{N}_])(linh\s+tinh|cẩn\s+thận|cho\s+đẹp)(?![\p{L}\p{N}_])/iu.test(value);
      if (!hasFile || vague) {
        weak.push(name);
      }
    } else if (name === 'Tiêu chí hoàn thành') {
      if (!/(^|[^\p{L}\p{N}_-])(node|npm|git)[ \t]+\S/u.test(value)) {
        weak.push(name);
      }
    }
  }

  return { missing, weak, ready: missing.length === 0 && weak.length === 0 };
}

module.exports = { draftRequest, framedRequest, reviewRequest };

if (require.main === module) {
  console.log(reviewRequest(draftRequest));
  console.log(reviewRequest(framedRequest));
}
