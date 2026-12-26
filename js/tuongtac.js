const KEY_REACTION = "REACTION";
const KEY_SAVED_POST = "SAVED_POST";
// Hàm đọc ghi reaction
function layDanhSachReaction() {
    const duLieu = localStorage.getItem(KEY_REACTION);
    if (duLieu === null) {
        return [];
    }
    try {
        const danhSach = JSON.parse(duLieu);
        return Array.isArray(danhSach) ? danhSach : [];
    } catch (error) {
        console.error("Lỗi đọc dữ liệu REACTION:", error);
        return [];
    }
}
// Hàm lưu danh sách reaction
function luuDanhSachReaction(danhSach) {
    localStorage.setItem(KEY_REACTION, JSON.stringify(danhSach));
}
// Hàm sinh id reaction
function taoReactionIdMoi(danhSach) {
    let maxSo = 0;
    for (let i = 0; i < danhSach.length; i++) {
        const idHienTai = danhSach[i].reaction_id;
        if (idHienTai && idHienTai.startsWith("REACT_")) {
            const phanSo = Number(idHienTai.replace("REACT_", ""));
            if (phanSo > maxSo) {
                maxSo = phanSo;
            }
        }
    }
    return "REACT_" + (maxSo + 1);
}
// Hàm đếm số lượt like
function demSoLuotLike(postId) {
    const danhSach = layDanhSachReaction();
    let dem = 0;
    for (let i = 0; i < danhSach.length; i++) {
        if (danhSach[i].post_id === postId) {
            dem++;
        }
    }
    return dem;
}
// Hàm kiểm tra xem đã like bài viết chưa
function daLikeBaiViet(userId, postId) {
    const danhSach = layDanhSachReaction();
    for (let i = 0; i < danhSach.length; i++) {
        if (danhSach[i].user_id === userId && danhSach[i].post_id === postId) {
            return true;
        }
    }
    return false;
}
// Hàm đọc ghi saved
function layDanhSachSavedPost() {
    const duLieu = localStorage.getItem(KEY_SAVED_POST);
    if (duLieu === null) {
        return [];
    }
    try {
        const danhSach = JSON.parse(duLieu);
        return Array.isArray(danhSach) ? danhSach : [];
    } catch (error) {
        console.error("Lỗi đọc dữ liệu SAVED_POST:", error);
        return [];
    }
}
// Hàm lưu danh sách saved
function luuDanhSachSavedPost(danhSach) {
    localStorage.setItem(KEY_SAVED_POST, JSON.stringify(danhSach));
}
// Hàm sinh id saved
function taoSavedIdMoi(danhSach) {
    let maxSo = 0;
    for (let i = 0; i < danhSach.length; i++) {
        const idHienTai = danhSach[i].saved_id;
        if (idHienTai && idHienTai.startsWith("SAVE_")) {
            const phanSo = Number(idHienTai.replace("SAVE_", ""));
            if (phanSo > maxSo) {
                maxSo = phanSo;
            }
        }
    }
    return "SAVE_" + (maxSo + 1);
}
// Kiểm tra người dùng hiện tại đã lưu bài viết chưa
function daLuuBaiViet(userId, postId) {
    const danhSach = layDanhSachSavedPost();
    for (let i = 0; i < danhSach.length; i++) {
        if (danhSach[i].user_id === userId && danhSach[i].post_id === postId) {
            return true;
        }
    }
    return false;
}
// Ham kiểm tra quyền xem bài viết và kiểm tra quyền truy cập
function kiemTraBaiVietVaQuyenTruyCap(postId, accountId) {
    const danhSachBaiViet = layDanhSachBaiViet();
    let baiViet = null;

    for (let i = 0; i < danhSachBaiViet.length; i++) {
        if (danhSachBaiViet[i].post_id === postId) {
            baiViet = danhSachBaiViet[i];
            break;
        }
    }

    if (baiViet === null) {
        return false;
    }

    return kiemTraQuyenXemBaiViet(baiViet, accountId);
}
// Hàm xử lí huỷ like
function xuLyLikeBaiViet(postId) {
    const session = laySessionHienTai();
    if (session === null) {
        alert("Vui lòng đăng nhập để thực hiện thao tác!");
        return;
    }

    if (!kiemTraBaiVietVaQuyenTruyCap(postId, session.account_id)) {
        alert("Bài viết không tồn tại hoặc bạn không có quyền tương tác!");
        return;
    }

    const danhSachReaction = layDanhSachReaction();
    let viTriTonTai = -1;

    for (let i = 0; i < danhSachReaction.length; i++) {
        if (
            danhSachReaction[i].user_id === session.account_id &&
            danhSachReaction[i].post_id === postId
        ) {
            viTriTonTai = i;
            break;
        }
    }

    if (viTriTonTai === -1) {
        const banGhiMoi = {
            reaction_id: taoReactionIdMoi(danhSachReaction),
            user_id: session.account_id,
            post_id: postId,
            created_at: layThoiGianHienTai()
        };
        danhSachReaction.push(banGhiMoi);
    } else {
        danhSachReaction.splice(viTriTonTai, 1);
    }

    luuDanhSachReaction(danhSachReaction);

    if (typeof hienThiDanhSachBaiVietTrangChu === "function") {
        hienThiDanhSachBaiVietTrangChu();
    }
}
// Hàm huỷ lưu bài viết
function xuLyLuuBaiViet(postId) {
    const session = laySessionHienTai();
    if (session === null) {
        alert("Vui lòng đăng nhập để lưu bài viết!");
        return;
    }

    if (!kiemTraBaiVietVaQuyenTruyCap(postId, session.account_id)) {
        alert("Bài viết không tồn tại hoặc bạn không có quyền lưu!");
        return;
    }

    const danhSachSaved = layDanhSachSavedPost();
    let viTriTonTai = -1;

    for (let i = 0; i < danhSachSaved.length; i++) {
        if (
            danhSachSaved[i].user_id === session.account_id &&
            danhSachSaved[i].post_id === postId
        ) {
            viTriTonTai = i;
            break;
        }
    }

    if (viTriTonTai === -1) {
        const banGhiMoi = {
            saved_id: taoSavedIdMoi(danhSachSaved),
            user_id: session.account_id,
            post_id: postId,
            saved_at: layThoiGianHienTai()
        };
        danhSachSaved.push(banGhiMoi);
        luuDanhSachSavedPost(danhSachSaved);
        alert("Đã lưu bài viết thành công!");
    } else {
        danhSachSaved.splice(viTriTonTai, 1);
        luuDanhSachSavedPost(danhSachSaved);
        alert("Đã hủy lưu bài viết!");
    }
    if (typeof hienThiDanhSachBaiVietTrangChu === "function") {
        hienThiDanhSachBaiVietTrangChu();
    }
}