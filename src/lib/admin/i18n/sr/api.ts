/** Bản dịch tiếng Serbia (chữ Latin) cho giao diện quản trị — khoá là chuỗi tiếng Việt gốc trong code. */
const sr: Record<string, string> = {
  // Chung
  "Dữ liệu không hợp lệ.": "Neispravni podaci.",
  "Yêu cầu không hợp lệ.": "Neispravan zahtev.",
  "Lỗi không rõ.": "Nepoznata greška.",
  "không rõ": "nepoznato",
  "Chưa chọn mục nào.": "Nijedna stavka nije izabrana.",
  "Trạng thái không hợp lệ.": "Neispravan status.",

  // AI (gồm lỗi từ src/lib/ai/openai.ts, src/lib/posts/ai-writer.ts mà route chuyển tiếp)
  "AI đang bận, vui lòng thử lại.": "AI je zauzet, pokušajte ponovo.",
  "AI không trả về nội dung, vui lòng thử lại.": "AI nije vratio sadržaj, pokušajte ponovo.",
  "AI không trả về ảnh, vui lòng thử lại.": "AI nije vratio sliku, pokušajte ponovo.",
  "Chưa cấu hình OPENAI_API_KEY trên máy chủ.": "OPENAI_API_KEY nije podešen na serveru.",
  "Prompt bị từ chối vì vi phạm chính sách nội dung, hãy viết lại.":
    "Upit za AI je odbijen jer krši pravila o sadržaju. Preformulišite ga.",
  "Hãy nhập prompt tạo ảnh.": "Unesite upit za sliku.",
  "Không tạo được ảnh.": "Pravljenje slike nije uspelo.",
  "Cần có tiêu đề và nội dung bài để lên ý tưởng ảnh.": "Za planiranje slika članak mora da ima naslov i sadržaj.",
  "Bài cần có tiêu đề tiếng Việt để dịch.": "Za prevod članak mora da ima engleski naslov.",
  "Bài quá dài để dịch một lần.": "Članak je predugačak da bi se preveo odjednom.",
  "Hãy nhập từ khoá.": "Unesite ključnu reč.",
  "Hãy chọn một tiêu đề.": "Izaberite naslov.",
  "Không có bài nào để viết.": "Nema članaka za pisanje.",
  "Mỗi lần tối đa {n} bài.": "Najviše {n} članaka odjednom.",
  "Có bài thiếu tiêu đề.": "Nekim člancima nedostaje naslov.",

  // Bài viết
  "Bài viết cần có tiêu đề.": "Članak mora da ima naslov.",
  "Ngày đăng không hợp lệ.": "Neispravan datum objave.",
  "Ảnh bìa cần được tải lên từ trang quản trị.": "Naslovna slika mora biti otpremljena u administraciji.",
  "Thân bài quá dài, hoặc có ảnh/video không được tải lên từ trang quản trị.":
    "Tekst je predugačak ili sadrži slike/video-snimke koji nisu otpremljeni u administraciji.",
  "Thân bài tiếng Anh quá dài, hoặc có ảnh/video không được tải lên từ trang quản trị.":
    "Srpski tekst je predugačak ili sadrži slike/video-snimke koji nisu otpremljeni u administraciji.",
  "Tài khoản của bạn không có quyền xuất bản bài viết. Hãy gửi duyệt để người có quyền đăng.":
    "Vaš nalog ne može da objavljuje članke. Pošaljite članak na odobrenje da bi ga objavio neko sa dozvolom.",
  "Bài viết không còn tồn tại.": "Članak više ne postoji.",
  "Bạn chỉ được sửa bài viết do mình đứng tên tác giả.": "Možete da menjate samo članke čiji ste autor.",
  "Hãy ghi lý do từ chối.": "Unesite razlog odbijanja.",
  "Bài viết không còn ở trạng thái chờ duyệt.": "Članak više nije na čekanju.",
  "Chưa chọn bài viết nào.": "Nijedan članak nije izabran.",
  "Chưa chọn bài viết.": "Članak nije izabran.",
  "Mỗi lần xuất tối đa {n} bài.": "Najviše {n} članaka po izvozu.",
  "File không có dòng bài viết nào.": "Fajl nema nijedan red sa člankom.",
  "Mỗi lần nhập tối đa {n} bài.": "Najviše {n} članaka po uvozu.",
  "Chỉ chọn được tối đa {n} bài.": "Možete da izaberete najviše {n} članaka.",
  "Có bài viết không còn tồn tại. Hãy tải lại trang.": "Neki članci više ne postoje. Osvežite stranicu.",

  // Chuyên mục
  "Chuyên mục cần có tên.": "Kategorija mora da ima naziv.",
  "Đường dẫn không hợp lệ.": "Neispravan slug.",
  "Đường dẫn /category/{slug} đã được dùng cho chuyên mục khác.":
    "Putanju /category/{slug} već koristi druga kategorija.",
  "Chuyên mục không còn tồn tại.": "Kategorija više ne postoji.",

  // Internal link
  "Không tìm thấy bài viết.": "Članak nije pronađen.",
  "Chưa chọn link cần gỡ.": "Nije izabrana veza za uklanjanje.",
  "Chưa chọn link nào để áp dụng.": "Nisu izabrane veze za primenu.",
  "Chưa chọn bài nào để gắn internal link.": "Nisu izabrani članci za interno povezivanje.",
  "Mỗi lần chỉ gắn tối đa {n} bài.": "Možete da povežete najviše {n} članaka odjednom.",
  "Bài cần có tiêu đề và nội dung trước khi gợi ý link.": "Da bi se predložile veze, članak mora da ima naslov i sadržaj.",
  "Trang chủ": "Početna",
  "Gắn tên thương hiệu về trang chủ của website.": "Povezuje naziv brenda sa početnom stranicom sajta.",
  "Liên kết từ khoá chính về chính bài viết (self-link).": "Povezuje glavnu ključnu reč sa samim ovim člankom (self-link).",

  // Trang thông tin, cấu hình site
  "Không có trang này.": "Ova stranica ne postoji.",
  "Hãy nhập tiêu đề trang.": "Unesite naslov stranice.",
  "Nội dung có ảnh, video không hợp lệ hoặc quá dài.": "Sadržaj ima neispravne slike ili video-snimke, ili je predugačak.",
  "Hãy nhập nội dung trang.": "Unesite sadržaj stranice.",
  "Nội dung tiếng Anh có ảnh, video không hợp lệ hoặc quá dài.":
    "Srpski sadržaj ima neispravne slike ili video-snimke, ili je predugačak.",
  "Không có trang cấu hình này.": "Ova stranica podešavanja ne postoji.",
  "Ngôn ngữ không hợp lệ.": "Neispravan jezik.",

  // Chat AI
  "Hãy nhập nội dung hướng dẫn.": "Unesite sadržaj uputstva.",
  "Nội dung hướng dẫn tối đa {n} ký tự.": "Uputstvo može imati najviše {n} znakova.",
  "Hãy nhập câu trả lời khi ngoài phạm vi.": "Unesite odgovor za pitanja van teme.",
  "Câu trả lời khi ngoài phạm vi tối đa {n} ký tự.": "Odgovor za pitanja van teme može imati najviše {n} znakova.",
  "Hội thoại không còn tồn tại.": "Razgovor više ne postoji.",

  // Bình luận, yêu cầu, bản tin
  "Bình luận không còn tồn tại.": "Komentar više ne postoji.",
  "Chưa chọn bình luận nào.": "Nijedan komentar nije izabran.",
  "Yêu cầu không còn tồn tại.": "Upit više ne postoji.",
  "Chưa chọn yêu cầu nào.": "Nijedan upit nije izabran.",
  "Chưa chọn email nào.": "Nijedan imejl nije izabran.",
  "Email không còn tồn tại.": "Imejl više ne postoji.",

  // Vai trò
  "Hãy nhập tên vai trò.": "Unesite naziv uloge.",
  "Tên vai trò tối đa {n} ký tự.": "Naziv uloge može imati najviše {n} znakova.",
  "Mô tả tối đa {n} ký tự.": "Opis može imati najviše {n} znakova.",
  "Đã có vai trò cùng tên.": "Uloga sa ovim nazivom već postoji.",
  "Không thể xóa vai trò Admin.": "Uloga Admin ne može da se obriše.",
  "Còn {n} tài khoản đang mang vai trò này. Hãy đổi vai trò của họ trước khi xóa.":
    "Broj naloga koji još imaju ovu ulogu: {n}. Promenite im ulogu pre brisanja.",
  "Vai trò không còn tồn tại.": "Uloga više ne postoji.",
  "Chưa chọn vai trò nào.": "Nijedna uloga nije izabrana.",

  // Tài khoản
  "Hãy nhập họ và tên.": "Unesite ime i prezime.",
  "Email không hợp lệ.": "Neispravan imejl.",
  "Hãy chọn vai trò.": "Izaberite ulogu.",
  "Mật khẩu cần từ 8 đến 128 ký tự.": "Lozinka mora imati od 8 do 128 znakova.",
  "Nhân sự cần có mật khẩu để đăng nhập.": "Nalozima zaposlenih je potrebna lozinka za prijavu.",
  "Quốc gia không hợp lệ.": "Neispravna država.",
  "Ảnh hồ sơ cần được tải lên từ trang quản trị.": "Profilna slika mora biti otpremljena u administraciji.",
  "Tài khoản không còn tồn tại.": "Nalog više ne postoji.",
  "Bạn không thể tự đổi vai trò của mình.": "Ne možete da promenite sopstvenu ulogu.",
  "Email này đã có tài khoản khác.": "Ovaj imejl već koristi drugi nalog.",
  "Email này đã có tài khoản.": "Nalog sa ovim imejlom već postoji.",
  "Không lưu được tài khoản. Vui lòng thử lại.": "Čuvanje naloga nije uspelo. Pokušajte ponovo.",
  "Không xóa được tài khoản. Vui lòng thử lại.": "Brisanje naloga nije uspelo. Pokušajte ponovo.",
  "Không tạo được tài khoản. Vui lòng thử lại.": "Kreiranje naloga nije uspelo. Pokušajte ponovo.",
  "Bạn không thể tự xóa tài khoản của mình.": "Ne možete da obrišete sopstveni nalog.",

  // Tải tệp
  "Thiếu tệp tải lên.": "Nijedan fajl nije otpremljen.",
  "Định dạng không được hỗ trợ: {type}.": "Format nije podržan: {type}.",
  "Video quá lớn (tối đa 50MB).": "Video je prevelik (najviše 50MB).",
  "File SVG quá lớn (tối đa 2MB).": "SVG fajl je prevelik (najviše 2MB).",
  "Ảnh quá lớn (tối đa 5MB).": "Slika je prevelika (najviše 5MB).",
  "File SVG không hợp lệ hoặc chứa mã script.": "SVG fajl je neispravan ili sadrži skripte.",
  "Không lưu được tệp. Vui lòng thử lại.": "Čuvanje fajla nije uspelo. Pokušajte ponovo.",
  "Bản tiếng Serbia cần có tiêu đề để dịch.": "Za prevod srpska verzija mora da ima naslov.",
};

export default sr;
