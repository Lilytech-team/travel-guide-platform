/** Bản tiếng Serbia của ../en/messages.ts, cùng khoá. */
const sr: Record<string, string> = {
  "lỗi không rõ": "nepoznata greška",

  // Nhập bài từ Excel (src/lib/posts/import.ts)
  "{column}: bỏ {n} ảnh/video không tải lên từ trang quản trị.":
    "{column}: uklonjene su slike/video-snimci koji nisu otpremljeni u administraciji ({n}).",
  "Tiêu đề dài hơn 300 ký tự, đã cắt bớt.": "Naslov je bio duži od 300 znakova i skraćen je.",
  "Đã có bài viết cùng tiêu đề trên hệ thống.": "Članak sa ovim naslovom već postoji.",
  "Tiêu đề trùng với một dòng khác trong file.": "Drugi red u fajlu ima isti naslov.",
  'Trạng thái "{value}" không rõ, sẽ lưu là Bản nháp.': "Nepoznat status „{value}”, članak će biti sačuvan kao nacrt.",
  "Tài khoản không có quyền xuất bản, bài sẽ được gửi duyệt.":
    "Vaš nalog nema dozvolu za objavljivanje, pa će članak biti poslat na odobrenje.",
  'Ngày đăng "{value}" không hợp lệ (dùng yyyy-mm-dd hoặc dd/mm/yyyy).':
    "Neispravan datum objave „{value}” (koristite yyyy-mm-dd ili dd/mm/yyyy).",
  'Không có chuyên mục "{value}", bài sẽ không có chuyên mục.':
    "Kategorija „{value}” ne postoji, pa će članak biti bez kategorije.",
  'Không có tài khoản "{value}", tác giả để trống.': "Nalog „{value}” ne postoji, pa autor ostaje prazan.",
  "Ảnh bìa không phải ảnh tải lên từ trang quản trị, đã bỏ qua.":
    "Naslovna slika nije otpremljena u administraciji, pa je preskočena.",
  "Nội dung quá dài.": "Sadržaj je predugačak.",
  "Nội dung tiếng Serbia quá dài.": "Sadržaj na srpskom je predugačak.",

  // Tên cột file Excel bài viết (src/lib/posts/xlsx.ts)
  "Chuyên mục của bài": "Kategorija",
  "Mô tả ngắn": "Sažetak",
  "Mô tả ảnh bìa": "Opis naslovne slike (alt)",
  "Tiêu đề (SR)": "Naslov (SR)",
  "Mô tả ngắn (SR)": "Sažetak (SR)",
  "Nội dung (SR)": "Sadržaj (SR)",
  "Đường dẫn công khai": "Javna adresa",
  "(Chưa có tiêu đề)": "(Još nema naslova)",
  "Link YouTube / Vimeo": "YouTube / Vimeo veza",

  // Hàng đợi viết bài AI (src/lib/posts/ai-queue.ts)
  "Đang vẽ ảnh bìa": "Izrada naslovne slike",
  "Đang vẽ {n} ảnh minh hoạ": "Izrada ilustracija ({n})",
  "Đang vẽ ảnh bìa và {n} ảnh minh hoạ": "Izrada naslovne slike i ilustracija ({n})",
  "Không vẽ được ảnh bìa: {error}": "Naslovna slika nije napravljena: {error}",
  "{n} ảnh minh hoạ không vẽ được.": "Broj ilustracija koje nisu napravljene: {n}.",
  "Không vẽ được ảnh minh hoạ: {error}": "Ilustracije nisu napravljene: {error}",
  "Không vẽ được ảnh nào.": "Nijedna slika nije napravljena.",
  "Không dịch được tiếng Serbia: {error}": "Prevod na srpski nije uspeo: {error}",
  "Không gắn được internal link: {error}": "Dodavanje internih veza nije uspelo: {error}",
  "Internal link: {error}": "Interne veze: {error}",

  // Gợi ý internal link (src/lib/internal-links/engine.ts)
  "Không đồng bộ được embeddings: {error}": "Sinhronizacija podataka za povezivanje članaka nije uspela: {error}",
  "{n} bài đã đủ {max} link vào nên không được chọn làm đích.":
    "Broj članaka koji nisu izabrani kao cilj jer već imaju dovoljno dolaznih veza (najviše {max}): {n}.",
  "Không gợi ý được link ra: {error}": "Predlaganje odlaznih veza nije uspelo: {error}",
  "Bài đã có {n} link vào (tối đa {max}), không thêm link vào.":
    "Članak već ima najveći broj dolaznih veza ({n} od {max}), pa nove nisu dodate.",
  "Không gợi ý được link vào: {error}": "Predlaganje dolaznih veza nije uspelo: {error}",
};

export default sr;
