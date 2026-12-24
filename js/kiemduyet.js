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

// Sinh mã history_id 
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
// Xử lí duyệt bài
function xuLyKiemDuyetBaiViet(postId, action) {
    if (!laAdminHopLe()) {
        alert("Bạn không có quyền thực hiện chức năng này!");
        return;
    }
    const taiKhoanAdmin = layTaiKhoanHienTai();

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

    const oNhapNote = document.getElementById("note-" + postId);
    const noteNhap = oNhapNote ? oNhapNote.value.trim() : "";
    const noteLuu = noteNhap === "" ? null : noteNhap;

    if ((action === "REQUEST_EDIT" || action === "REJECT") && noteLuu === null) {
        alert("Vui lòng nhập ghi chú / lý do để thông báo rõ cho tác giả!");
        if (oNhapNote) {
            oNhapNote.focus();
        }
        return;
    }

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
        admin_id: taiKhoanAdmin.account_id,
        post_id: postId,
        action: action,
        note: noteLuu,
        created_at: layThoiGianHienTai()
    };

    danhSachLichSu.push(banGhiLichSuMoi);
    luuLichSuKiemDuyet(danhSachLichSu);

    // Thông báo và hiện lại ds chờ duyệt
    alert(thongBaoThanhCong);
    hienThiDanhSachChoDuyet();
}

hienThiDanhSachChoDuyet();
