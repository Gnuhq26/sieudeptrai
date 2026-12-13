# A December Letter v2.0 — A Special Delivery
**Handoff tăng dần trên dự án hiện tại | 13/12/2026 | sinh nhật 25/12/2026**

## Cách dùng (Windows / VS Code)
1. Sao lưu source hiện tại hoặc tạo nhánh Git local; không commit nội dung riêng tư. Không giải nén đè bộ v1. Giải nén ZIP này sao cho `D:\ForVanAnh\a-december-letter\handoff-v2\README_VI.md` tồn tại.
2. Mở VS Code đúng root `a-december-letter`. Giữ nguyên `app/`, `dev/`, `tests/`, package.json, ảnh và tài liệu cũ.
3. Mở `handoff-v2/prompts/CODEX_START_PROMPT_V2.md`, copy toàn bộ vào Codex. Prompt yêu cầu cập nhật root AGENTS.md và changelog trước, giải quyết xung đột v1/v2; không tự deploy.
4. Codex kiểm tra baseline rồi làm V2-A (bưu kiện, mở hộp, bánh), kiểm thử/chụp ảnh, dừng review. Sau đó dùng `prompts/NEXT_MILESTONES.md` để làm tiếp B–E, không phát triển song song các phần không thiết yếu.
5. Có thể mở `handoff-v2/prototype/index.html` trực tiếp để xem demo offline. Đây là demo bằng dữ liệu mẫu, bắt đầu sau PIN; không phải production, không có xác thực thật, không upload riêng tư. Không copy nguyên prototype lên hosting.

## Gói có gì
- `AGENTS_V2_ADDENDUM.md`: chỉ dẫn cần hợp nhất vào AGENTS.md gốc (không ghi đè mù quáng).
- `docs/PRODUCT_SPEC_V2.md`: yêu cầu mới và cách xử lý xung đột.
- `docs/ART_DIRECTION_V2.md`: bố cục, storyboard, layer/motion; `docs/ASSET_GUIDE_V2.md`: mapping.
- `docs/IMPLEMENTATION_PLAN_V2.md`, `SECURITY_DELTA_V2.md`, `CONTENT_SPEC_V2.md`, `ACCEPTANCE_V2.md`: triển khai, privacy, nội dung, kiểm thử.
- `references/`: 2 design board 04A đã duyệt về hướng hình ảnh, ảnh Screen 00 thực tế, tham chiếu v1 cho chương ảnh/thư/đêm, và ảnh prototype v2 nếu có trong QA.
- `assets/reused/`: 17 WebP v1 sao lưu nguyên byte. `assets/vector/`: vector đạo cụ mới có thể chỉnh sửa/animate; là bản fallback có chất liệu minh họa, không phải asset ảnh thật photoreal đã duyệt.
- `content/`: JSON mẫu và media-map không chứa nội dung cá nhân thật. `prototype/`: prototype chức năng độc lập; `qa/`: bằng chứng và inventory.

## Điều cần biết
Phase 04B/C chưa có mockup AI chính thức đúng yêu cầu. Không dùng hai ảnh AI lặp lại 04A làm tham chiếu cho B/C. Dùng ảnh legacy + storyboard + prototype làm chuẩn tạm, yêu cầu owner duyệt ảnh render code. Các board 04A là ảnh tổng hợp, không phải screenshot pixel-perfect; chữ, date, trạng thái, sidebar, đồ vật trong ảnh có thể sai. Specification v2 mới là chuẩn. Không dùng board làm nền giao diện. Đạo cụ vector giúp code bắt đầu ngay, ưu tiên cải thiện hình ảnh khi owner review, không yêu cầu tạo ảnh AI nếu công cụ không có.
Không có source local của anh trong gói; không thể xác nhận bản code mới nhất, server, PIN giả lập hoặc kết quả test cũ. Handoff là overlay, không phải repo mới hay website đã deploy. Chưa có thư tay, ảnh thật, video, giọng nói, nhạc được cấp phép, hoặc secret production. Không dùng placeholder cho release.

## Thứ tự ưu tiên
P0 = cổng PIN giữ nguyên, bưu kiện/mở hộp, bánh, 3 Polaroid, thư tay, kết thúc/voice, bảo mật, responsive, kiểm thử và QR. Behind the Letter ưu tiên ảnh thật fallback nếu không có video; Open When + Easter eggs P1, có thể hoãn mà không chặn ngày sinh nhật nếu owner duyệt. Không tăng scope sang 3D, microphone, quiz bắt buộc, tài khoản hay dashboard.
