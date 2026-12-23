const btnDauHuy = document.getElementById("dau-huy");
const menu = document.getElementById("menu");
const btnMenu = document.getElementById("btn-menu");
const btnDangXuat = document.getElementById("btn-dang-xuat");
const menuKiemDuyet = document.getElementById("menu-kiem-duyet");
const sessionMenu = laySessionHienTai();
if (menuKiemDuyet && (!sessionMenu || sessionMenu.role !== "ADMIN")) {
    menuKiemDuyet.style.display = "none";
}
btnDauHuy.addEventListener("click", function () {
    menu.style.display = "none";
    btnMenu.style.display = "block";

});

btnMenu.addEventListener("click", function () {
    menu.style.display = "";
    btnMenu.style.display = "none";
});
if (btnDangXuat) {
    btnDangXuat.addEventListener("click", function (event) {
        event.preventDefault();
        if (confirm("Bạn có chắc chắn muốn đăng xuất?")) {
            dangXuat();
        }
    });
}
const danhSachBaiVietDiv = document.getElementById("danh-sach-bai-viet");

function hienThiDanhSachBaiVietTrangChu() {
    if (!danhSachBaiVietDiv) {
        return;
    }

    const session = laySessionHienTai();
    const accountIdHienTai = session ? session.account_id : null;
    const tatCaBaiViet = layDanhSachBaiViet();

    const baiVietHopLe = [];
    for (let i = tatCaBaiViet.length - 1; i >= 0; i--) {
        if (kiemTraQuyenXemBaiViet(tatCaBaiViet[i], accountIdHienTai)) {
            baiVietHopLe.push(tatCaBaiViet[i]);
        }
    }

    if (baiVietHopLe.length === 0) {
        danhSachBaiVietDiv.innerHTML = `
            <div class="bai-viet thong-bao-rong">
                <p>Chưa có bài viết nào để hiển thị.</p>
            </div>
        `;
        return;
    }

    let html = "";
    for (let i = 0; i < baiVietHopLe.length; i++) {
        const bv = baiVietHopLe[i];
        const tacGia = timThongTinTacGia(bv.author_id);
        const tenTacGia = tacGia ? tacGia.full_name : "Người dùng EDUKA";
        const loaiBai = bv.post_type === "DOCUMENT" ? "Tài liệu" : "Thảo luận";
        const cheDoHienThi = layNhanCheDoHienThi(bv.visibility);
        const soLuotLike = demSoLuotLike(bv.post_id);
        const daLike = accountIdHienTai ? daLikeBaiViet(accountIdHienTai, bv.post_id) : false;
        const daLuu = accountIdHienTai ? daLuuBaiViet(accountIdHienTai, bv.post_id) : false;
        const classNutLike = daLike ? "btn btn-da-like" : "btn";
        const chuNutLike = daLike ? "Đã thích" : "Thích";
        const classNutLuu = daLuu ? "btn btn-da-luu" : "btn";
        const chuNutLuu = daLuu ? "Đã lưu" : "Lưu bài";
        let linkTaiLieuHtml = "";
        if (bv.post_type === "DOCUMENT" && bv.file_url) {
            linkTaiLieuHtml = `<br><a href="${bv.file_url}" target="_blank">Xem tài liệu đính kèm</a>`;
        }

        html += `
            <div class="bai-viet" id="post-${bv.post_id}">
                <div class="bai-viet-header">
                    <img class="avatar" src="../assets/icons/hoso.png" alt="nguoi-dung">
                    <div>
                        <b>${tenTacGia}</b>
                        <p>
                            <span>${bv.created_at} • </span>
                            <span>${loaiBai} • </span>
                            <span>${cheDoHienThi}</span>
                        </p>
                    </div>
                </div>
                <div class="bai-viet-body">
                    <h1>${bv.title}</h1>
                    <p>${bv.content}</p>
                    ${linkTaiLieuHtml}
                </div>
                <div class="btn-tac-dong">
                    <button type="button" class="${classNutLike}" onclick="xuLyLikeBaiViet('${bv.post_id}')">
                        <img class="icon" src="../assets/icons/like.png" alt="like"> ${chuNutLike} (${soLuotLike})
                    </button>
                    <button type="button" class="btn">
                        <img class="icon" src="../assets/icons/comment.png" alt="comment"> Bình luận
                    </button>
                    <button type="button" class="${classNutLuu}" onclick="xuLyLuuBaiViet('${bv.post_id}')">
                        <img class="icon" src="../assets/icons/daluu.png" alt="save"> ${chuNutLuu}
                    </button>
                    <button type="button" class="btn">
                        <img class="icon" src="../assets/icons/bao-cao.png" alt="report"> Báo cáo
                    </button>
                </div>
            </div>
        `;
    }

    danhSachBaiVietDiv.innerHTML = html;
}

hienThiDanhSachBaiVietTrangChu();