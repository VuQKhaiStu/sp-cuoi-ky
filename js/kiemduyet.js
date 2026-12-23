const KEY_MODERATION_HISTORY = "MODERATION_HISTORY";
const danhSachChoDuyetDiv = document.getElementById("danh-sach-cho-duyet");

const KEY_REPORT = "REPORT";
const KEY_REPORT_PROCESSING = "REPORT_PROCESSING";
const KEY_COMMENT = "COMMENT";
const KEY_REACTION = "REACTION";
const KEY_SAVED_POST = "SAVED_POST";

const tabDuyetBai = document.getElementById("tab-duyet-bai");
const tabBaoCao = document.getElementById("tab-bao-cao");
const danhSachBaoCaoDiv = document.getElementById("danh-sach-bao-cao");
const demChoDuyetSpan = document.getElementById("dem-cho-duyet");
const demBaoCaoSpan = document.getElementById("dem-bao-cao");

// --- XỬ LÝ CHUYỂN TAB ---
tabDuyetBai.addEventListener("click", function () {
    tabDuyetBai.classList.add("active");
    tabBaoCao.classList.remove("active");
    danhSachChoDuyetDiv.classList.remove("an-khoi");
    danhSachBaoCaoDiv.classList.add("an-khoi");
});

tabBaoCao.addEventListener("click", function () {
    tabBaoCao.classList.add("active");
    tabDuyetBai.classList.remove("active");
    danhSachBaoCaoDiv.classList.remove("an-khoi");
    danhSachChoDuyetDiv.classList.add("an-khoi");
});

function laAdminHopLe() {
    const taiKhoan = layTaiKhoanHienTai();
    if (!taiKhoan) {
        return false;
    }
    if (taiKhoan.status !== "ACTIVE") {
        return false;
    }
    return taiKhoan.role === "ADMIN";
}

// Lấy danh sách lịch sử kiểm duyệt từ localStorage (Bảng MODERATION_HISTORY)
function layLichSuKiemDuyet() {
    const duLieu = localStorage.getItem(KEY_MODERATION_HISTORY);
    if (duLieu === null) {
        return [];
    }
    try {
        const danhSach = JSON.parse(duLieu);
        if (Array.isArray(danhSach)) {
            return danhSach;
        }
        return [];
    } catch (error) {
        console.error("Lỗi đọc dữ liệu MODERATION_HISTORY:", error);
        return [];
    }
}

// Lưu danh sách lịch sử kiểm duyệt vào localStorage
function luuLichSuKiemDuyet(danhSach) {
    localStorage.setItem(KEY_MODERATION_HISTORY, JSON.stringify(danhSach));
}

// Sinh mã history_id duy nhất (VD: "HIST_1", "HIST_2"...)
function taoHistoryIdMoi(danhSachLichSu) {
    let maxSo = 0;
    for (let i = 0; i < danhSachLichSu.length; i++) {
        const idHienTai = danhSachLichSu[i].history_id;
        if (idHienTai && idHienTai.startsWith("HIST_")) {
            const phanSo = Number(idHienTai.replace("HIST_", ""));
            if (phanSo > maxSo) {
                maxSo = phanSo;
            }
        }
    }
    return "HIST_" + (maxSo + 1);
}

// Hiển thị danh sách bài viết có status === "PENDING"
function hienThiDanhSachChoDuyet() {
    if (!laAdminHopLe()) {
        return;
    }
    if (!danhSachChoDuyetDiv) {
        return;
    }

    if (!danhSachChoDuyetDiv) {
        return;
    }

    const tatCaBaiViet = layDanhSachBaiViet();
    const danhSachPending = [];

    // Duyệt từ mới nhất đến cũ nhất
    for (let i = tatCaBaiViet.length - 1; i >= 0; i--) {
        if (tatCaBaiViet[i].status === "PENDING") {
            danhSachPending.push(tatCaBaiViet[i]);
        }
    }
    for (let i = tatCaBaiViet.length - 1; i >= 0; i--) {
        if (tatCaBaiViet[i].status === "PENDING") {
            danhSachPending.push(tatCaBaiViet[i]);
        }
    }
    if (demChoDuyetSpan) {
        demChoDuyetSpan.textContent = danhSachPending.length;
    }

    if (danhSachPending.length === 0) {
        danhSachChoDuyetDiv.innerHTML = `
            <div class="the-bai-cho-duyet thong-bao-rong">
                <p>Hiện tại không có bài viết nào đang chờ kiểm duyệt.</p>
            </div>
        `;
        return;
    }

    let html = "";
    for (let i = 0; i < danhSachPending.length; i++) {
        const bv = danhSachPending[i];
        const tacGia = timThongTinTacGia(bv.author_id);
        const tenTacGia = tacGia ? `${tacGia.full_name} (@${tacGia.username})` : bv.author_id;
        const loaiBai = bv.post_type === "DOCUMENT" ? "Tài liệu" : "Thảo luận";
        const cheDoHienThi = layNhanCheDoHienThi(bv.visibility);

        let linkTaiLieuHtml = "";
        if (bv.post_type === "DOCUMENT" && bv.file_url) {
            linkTaiLieuHtml = `<br><a href="${bv.file_url}" target="_blank">Xem đường dẫn tài liệu đính kèm</a>`;
        }

        html += `
            <div class="the-bai-cho-duyet" id="kd-${bv.post_id}">
                <div class="bai-viet-header">
                    <img class="avatar" src="../assets/icons/hoso.png" alt="nguoi-dung">
                    <div>
                        <b>${tenTacGia}</b>
                        <p>
                            <span>Mã bài: ${bv.post_id} • </span>
                            <span>${bv.created_at} • </span>
                            <span>${loaiBai} • </span>
                            <span>${cheDoHienThi}</span>
                        </p>
                    </div>
                    <span class="nhan-trang-thai-pending">Chờ duyệt (PENDING)</span>
                </div>

                <div class="bai-viet-body">
                    <h1>${bv.title}</h1>
                    <p>${bv.content}</p>
                    ${linkTaiLieuHtml}
                </div>

                <div class="khung-ghi-chu-kd">
                    <label for="note-${bv.post_id}">Ghi chú / Lý do kiểm duyệt:</label>
                    <input type="text" id="note-${bv.post_id}" placeholder="Nhập ghi chú (bắt buộc nếu yêu cầu chỉnh sửa hoặc từ chối)...">
                </div>

                <div class="nhom-nut-kiem-duyet">
                    <button type="button" class="btn-kd btn-duyet" onclick="xuLyKiemDuyetBaiViet('${bv.post_id}', 'APPROVE')">
                        Duyệt bài
                    </button>
                    <button type="button" class="btn-kd btn-yeu-cau-sua" onclick="xuLyKiemDuyetBaiViet('${bv.post_id}', 'REQUEST_EDIT')">
                        Yêu cầu chỉnh sửa
                    </button>
                    <button type="button" class="btn-kd btn-tu-choi" onclick="xuLyKiemDuyetBaiViet('${bv.post_id}', 'REJECT')">
                        Từ chối duyệt
                    </button>
                </div>
            </div>
        `;
    }

    danhSachChoDuyetDiv.innerHTML = html;
}

//  Hàm xử lý chung cho 3 hành động: APPROVE (2.7.1), REQUEST_EDIT (2.7.2), REJECT (2.7.3)
function xuLyKiemDuyetBaiViet(postId, action) {
    // Bước 1: Kiểm tra quyền quản trị (role === "ADMIN")
    if (!laAdminHopLe()) {
        alert("Bạn không có quyền thực hiện chức năng này!");
        return;
    }
    const taiKhoanAdmin = layTaiKhoanHienTai();

    // Bước 2: Tìm bài viết trong POST theo post_id và kiểm tra status === "PENDING"
    const danhSachBaiViet = layDanhSachBaiViet();
    let viTriBaiViet = -1;

    for (let i = 0; i < danhSachBaiViet.length; i++) {
        if (danhSachBaiViet[i].post_id === postId) {
            viTriBaiViet = i;
            break;
        }
    }

    if (viTriBaiViet === -1 || danhSachBaiViet[viTriBaiViet].status !== "PENDING") {
        alert("Bài viết không tồn tại hoặc không nằm trong danh sách chờ duyệt!");
        hienThiDanhSachChoDuyet();
        return;
    }

    // Lấy ghi chú từ ô input của bài viết đó
    const oNhapNote = document.getElementById("note-" + postId);
    const noteNhap = oNhapNote ? oNhapNote.value.trim() : "";
    const noteLuu = noteNhap === "" ? null : noteNhap;

    // Nếu yêu cầu sửa hoặc từ chối thì nhắc Admin nhập lý do để tác giả biết
    if ((action === "REQUEST_EDIT" || action === "REJECT") && noteLuu === null) {
        alert("Vui lòng nhập ghi chú / lý do để thông báo rõ cho tác giả!");
        if (oNhapNote) {
            oNhapNote.focus();
        }
        return;
    }

    // Bước 3: Xác định trạng thái mới của bài viết
    let trangThaiMoi = "";
    let thongBaoThanhCong = "";

    if (action === "APPROVE") {
        trangThaiMoi = "APPROVED";
        thongBaoThanhCong = "Đã phê duyệt bài viết! Bài viết hiện đã hiển thị lên bảng tin.";
    } else if (action === "REQUEST_EDIT") {
        trangThaiMoi = "NEEDS_EDIT";
        thongBaoThanhCong = "Đã gửi yêu cầu chỉnh sửa bài viết tới tác giả!";
    } else if (action === "REJECT") {
        trangThaiMoi = "REJECTED";
        thongBaoThanhCong = "Đã từ chối duyệt bài viết!";
    } else {
        alert("Hành động kiểm duyệt không hợp lệ!");
        return;
    }

    // Cập nhật POST.status
    danhSachBaiViet[viTriBaiViet].status = trangThaiMoi;
    luuDanhSachBaiViet(danhSachBaiViet);

    // Ghi lịch sử vào bảng MODERATION_HISTORY
    const danhSachLichSu = layLichSuKiemDuyet();
    const banGhiLichSuMoi = {
        history_id: taoHistoryIdMoi(danhSachLichSu),
        admin_id: session.account_id,
        post_id: postId,
        action: action,
        note: noteLuu,
        created_at: layThoiGianHienTai()
    };

    danhSachLichSu.push(banGhiLichSuMoi);
    luuLichSuKiemDuyet(danhSachLichSu);

    // Thông báo và vẽ lại danh sách chờ duyệt
    alert(thongBaoThanhCong);
    hienThiDanhSachChoDuyet();
}

hienThiDanhSachChoDuyet();

// --- CÁC HÀM ĐỌC / GHI DỮ LIỆU BÁO CÁO ---
function layDanhSachReport() {
    const duLieu = localStorage.getItem(KEY_REPORT);
    return duLieu ? JSON.parse(duLieu) : [];
}

function luuDanhSachReport(danhSach) {
    localStorage.setItem(KEY_REPORT, JSON.stringify(danhSach));
}

function layDanhSachReportProcessing() {
    const duLieu = localStorage.getItem(KEY_REPORT_PROCESSING);
    return duLieu ? JSON.parse(duLieu) : [];
}

function luuDanhSachReportProcessing(danhSach) {
    localStorage.setItem(KEY_REPORT_PROCESSING, JSON.stringify(danhSach));
}

// --- HIỂN THỊ DANH SÁCH BÁO CÁO CHỜ XỬ LÝ (Mục 2.6) ---
function hienThiDanhSachBaoCao() {
    if (!laAdminHopLe()) {
        return;
    }
    const dsReport = layDanhSachReport();
    const dsProcessing = layDanhSachReportProcessing();
    const dsBaiViet = layDanhSachBaiViet();

    // Lọc các phiếu xử lý có status === "PENDING"
    const danhSachCanXuLy = [];
    for (let i = dsProcessing.length - 1; i >= 0; i--) {
        if (dsProcessing[i].status === "PENDING") {
            // Tìm thông tin REPORT tương ứng
            let reportTimThay = null;
            for (let j = 0; j < dsReport.length; j++) {
                if (dsReport[j].report_id === dsProcessing[i].report_id) {
                    reportTimThay = dsReport[j];
                    break;
                }
            }

            if (reportTimThay) {
                // Tìm bài viết tương ứng trong POST
                let baiVietTimThay = null;
                for (let k = 0; k < dsBaiViet.length; k++) {
                    if (dsBaiViet[k].post_id === reportTimThay.post_id) {
                        baiVietTimThay = dsBaiViet[k];
                        break;
                    }
                }

                danhSachCanXuLy.push({
                    processing: dsProcessing[i],
                    report: reportTimThay,
                    post: baiVietTimThay
                });
            }
        }
    }

    // Cập nhật số lượng trên nút Tab
    if (demBaoCaoSpan) {
        demBaoCaoSpan.textContent = danhSachCanXuLy.length;
    }

    if (danhSachCanXuLy.length === 0) {
        danhSachBaoCaoDiv.innerHTML = `
            <div class="the-bai-cho-duyet thong-bao-rong">
                <p>Hiện tại không có báo cáo vi phạm nào đang chờ xử lý.</p>
            </div>
        `;
        return;
    }

    let html = "";
    for (let i = 0; i < danhSachCanXuLy.length; i++) {
        const item = danhSachCanXuLy[i];
        const rp = item.report;
        const bv = item.post;

        const nguoiBaoCao = timThongTinTacGia(rp.reporter_id);
        const tenNguoiBaoCao = nguoiBaoCao ? `${nguoiBaoCao.full_name} (@${nguoiBaoCao.username})` : rp.reporter_id;
        const lyDoBaoCao = rp.detail ? rp.detail : "Không có mô tả chi tiết";

        let noiDungBaiHtml = `<p style="color: #dc3545;"><i>(Bài viết này đã bị xóa khỏi hệ thống)</i></p>`;
        if (bv) {
            const tacGia = timThongTinTacGia(bv.author_id);
            const tenTacGia = tacGia ? `${tacGia.full_name} (@${tacGia.username})` : bv.author_id;
            const linkTaiLieu = (bv.post_type === "DOCUMENT" && bv.file_url)
                ? `<br><a href="${bv.file_url}" target="_blank">Xem đường dẫn tài liệu đính kèm</a>`
                : "";

            noiDungBaiHtml = `
                <div class="bai-viet-header">
                    <img class="avatar" src="../assets/icons/hoso.png" alt="nguoi-dung">
                    <div>
                        <b>${tenTacGia}</b>
                        <p><span>Mã bài: ${bv.post_id} • </span><span>${bv.created_at}</span></p>
                    </div>
                </div>
                <div class="bai-viet-body">
                    <h1>${bv.title}</h1>
                    <p>${bv.content}</p>
                    ${linkTaiLieu}
                </div>
            `;
        }

        html += `
            <div class="the-bai-cho-duyet" id="rp-${rp.report_id}">
                <div class="khung-ly-do-bao-cao">
                    <p><b>Người báo cáo:</b> ${tenNguoiBaoCao} • <span>${rp.created_at}</span></p>
                    <p><b>Lý do báo cáo:</b> ${lyDoBaoCao}</p>
                </div>

                ${noiDungBaiHtml}

                <div class="khung-ghi-chu-kd">
                    <label for="handling-note-${rp.report_id}">Ghi chú xử lý của Quản trị viên:</label>
                    <input type="text" id="handling-note-${rp.report_id}" placeholder="Nhập ghi chú xử lý / yêu cầu chỉnh sửa / lý do xóa...">
                </div>

                <div class="nhom-nut-kiem-duyet">
                    <button type="button" class="btn-kd btn-duyet" onclick="xuLyBaoCaoViPham('${rp.report_id}', 'REJECT_REPORT')">
                        Từ chối báo cáo (Giữ bài)
                    </button>
                    <button type="button" class="btn-kd btn-yeu-cau-sua" onclick="xuLyBaoCaoViPham('${rp.report_id}', 'REQUEST_EDIT')">
                        Yêu cầu tác giả sửa
                    </button>
                    <button type="button" class="btn-kd btn-tu-choi" onclick="xuLyBaoCaoViPham('${rp.report_id}', 'DELETE_POST')">
                        Xóa bài viết vi phạm
                    </button>
                </div>
            </div>
        `;
    }

    danhSachBaoCaoDiv.innerHTML = html;
}

// --- XỬ LÝ 3 HÀNH ĐỘNG BÁO CÁO VI PHẠM (Mục 2.6.2, 2.6.3, 2.6.4) ---
function xuLyBaoCaoViPham(reportId, hanhDong) {
    if (!laAdminHopLe()) {
        alert("Bạn không có quyền thực hiện chức năng này!");
        return;
    }
    const taiKhoanAdmin = layTaiKhoanHienTai();

    const dsReport = layDanhSachReport();
    const dsProcessing = layDanhSachReportProcessing();

    // Tìm REPORT và REPORT_PROCESSING tương ứng
    let reportHienTai = null;
    for (let i = 0; i < dsReport.length; i++) {
        if (dsReport[i].report_id === reportId) {
            reportHienTai = dsReport[i];
            break;
        }
    }

    let viTriProcessing = -1;
    for (let i = 0; i < dsProcessing.length; i++) {
        if (dsProcessing[i].report_id === reportId && dsProcessing[i].status === "PENDING") {
            viTriProcessing = i;
            break;
        }
    }

    if (!reportHienTai || viTriProcessing === -1) {
        alert("Báo cáo không tồn tại hoặc đã được xử lý trước đó!");
        hienThiDanhSachBaoCao();
        return;
    }

    const oNhapNote = document.getElementById("handling-note-" + reportId);
    const noteNhap = oNhapNote ? oNhapNote.value.trim() : "";
    const handlingNote = noteNhap === "" ? null : noteNhap;
    const thoiGianHienTai = layThoiGianHienTai();
    const postId = reportHienTai.post_id;

    // TRƯỜNG HỢP 1: 2.6.2 Từ chối báo cáo (Giữ nguyên bài viết)
    if (hanhDong === "REJECT_REPORT") {
        dsProcessing[viTriProcessing].admin_id = session.account_id;
        dsProcessing[viTriProcessing].status = "REJECTED";
        dsProcessing[viTriProcessing].handling_note = handlingNote;
        dsProcessing[viTriProcessing].handled_at = thoiGianHienTai;

        luuDanhSachReportProcessing(dsProcessing);
        alert("Đã từ chối báo cáo! Bài viết vẫn hiển thị bình thường.");
        hienThiDanhSachBaoCao();
        return;
    }

    // Kiểm tra bài viết trong POST cho 2 trường hợp còn lại
    const dsBaiViet = layDanhSachBaiViet();
    let viTriBaiViet = -1;
    for (let i = 0; i < dsBaiViet.length; i++) {
        if (dsBaiViet[i].post_id === postId) {
            viTriBaiViet = i;
            break;
        }
    }

    if (viTriBaiViet === -1) {
        alert("Bài viết bị báo cáo không còn tồn tại trong hệ thống!");
        return;
    }

    if (handlingNote === null) {
        alert("Vui lòng nhập ghi chú xử lý để thông báo rõ lý do!");
        if (oNhapNote) oNhapNote.focus();
        return;
    }

    // TRƯỜNG HỢP 2: 2.6.3 Yêu cầu tác giả chỉnh sửa bài viết bị báo cáo
    if (hanhDong === "REQUEST_EDIT") {
        dsBaiViet[viTriBaiViet].status = "NEEDS_EDIT";
        luuDanhSachBaiViet(dsBaiViet);

        dsProcessing[viTriProcessing].admin_id = session.account_id;
        dsProcessing[viTriProcessing].status = "RESOLVED";
        dsProcessing[viTriProcessing].handling_note = handlingNote;
        dsProcessing[viTriProcessing].handled_at = thoiGianHienTai;
        luuDanhSachReportProcessing(dsProcessing);

        const dsLichSu = layLichSuKiemDuyet();
        dsLichSu.push({
            history_id: taoHistoryIdMoi(dsLichSu),
            admin_id: session.account_id,
            post_id: postId,
            action: "REQUEST_EDIT",
            note: handlingNote,
            created_at: thoiGianHienTai
        });
        luuLichSuKiemDuyet(dsLichSu);

        alert("Đã ẩn bài viết và gửi yêu cầu chỉnh sửa tới tác giả!");
        hienThiDanhSachBaoCao();
        return;
    }

    // TRƯỜNG HỢP 3: 2.6.4 Xóa bài viết bị báo cáo
    if (hanhDong === "DELETE_POST") {
        if (!confirm("Bạn có chắc chắn muốn xóa vĩnh viễn bài viết vi phạm này?")) {
            return;
        }

        // 1. Cập nhật tất cả phiếu PENDING của bài viết này sang RESOLVED
        for (let i = 0; i < dsProcessing.length; i++) {
            let rpLienQuan = null;
            for (let j = 0; j < dsReport.length; j++) {
                if (dsReport[j].report_id === dsProcessing[i].report_id) {
                    rpLienQuan = dsReport[j];
                    break;
                }
            }
            if (rpLienQuan && rpLienQuan.post_id === postId && dsProcessing[i].status === "PENDING") {
                dsProcessing[i].admin_id = session.account_id;
                dsProcessing[i].status = "RESOLVED";
                dsProcessing[i].handling_note = handlingNote;
                dsProcessing[i].handled_at = thoiGianHienTai;
            }
        }
        luuDanhSachReportProcessing(dsProcessing);

        // 2. Cập nhật post_id = NULL trong REPORT để giữ lịch sử
        for (let i = 0; i < dsReport.length; i++) {
            if (dsReport[i].post_id === postId) {
                dsReport[i].post_id = null;
            }
        }
        luuDanhSachReport(dsReport);

        // 3. Cập nhật post_id = NULL trong MODERATION_HISTORY cũ và ghi bản ghi DELETE mới
        const dsLichSu = layLichSuKiemDuyet();
        for (let i = 0; i < dsLichSu.length; i++) {
            if (dsLichSu[i].post_id === postId) {
                dsLichSu[i].post_id = null;
            }
        }
        dsLichSu.push({
            history_id: taoHistoryIdMoi(dsLichSu),
            admin_id: session.account_id,
            post_id: null,
            action: "DELETE",
            note: handlingNote,
            created_at: thoiGianHienTai
        });
        luuLichSuKiemDuyet(dsLichSu);

        // 4. Xóa các bản ghi tương tác liên quan (COMMENT, REACTION, SAVED_POST)
        const xoaTheoPostId = function (keyStorage) {
            const duLieu = localStorage.getItem(keyStorage);
            if (!duLieu) return;
            const danhSach = JSON.parse(duLieu);
            const danhSachConLai = [];
            for (let i = 0; i < danhSach.length; i++) {
                if (danhSach[i].post_id !== postId) {
                    danhSachConLai.push(danhSach[i]);
                }
            }
            localStorage.setItem(keyStorage, JSON.stringify(danhSachConLai));
        };
        xoaTheoPostId(KEY_COMMENT);
        xoaTheoPostId(KEY_REACTION);
        xoaTheoPostId(KEY_SAVED_POST);

        // 5. Xóa bài viết khỏi POST
        dsBaiViet.splice(viTriBaiViet, 1);
        luuDanhSachBaiViet(dsBaiViet);

        alert("Đã xóa bài viết vi phạm và lưu lịch sử xử lý!");
        hienThiDanhSachBaoCao();
    }
}

hienThiDanhSachBaoCao();