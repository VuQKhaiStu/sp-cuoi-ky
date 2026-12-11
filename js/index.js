const thongBao = document.getElementById("thong-bao");
const dongThongBao = document.getElementById("dong-thong-bao");
const canDangNhap = document.querySelectorAll(".can-dang-nhap");
function hienThongBao() {
    thongBao.style.display = "flex";
}
canDangNhap.forEach(function (element) {
    element.addEventListener("click", function (event) {
        event.preventDefault();
        hienThongBao();
    });
});

dongThongBao.addEventListener("click", function () {
    thongBao.style.display = "none";
});

thongBao.addEventListener("click", function (event) {
    if (event.target === thongBao) {
        thongBao.style.display = "none";
    }
});

const formTimKiem = document.getElementById("form-tim-kiem");
formTimKiem.addEventListener("submit", function (event) {
    event.preventDefault();
    hienThongBao();
});

const dsBaiVietPublicDiv = document.getElementById("ds-bai-viet-public");
const trangThaiTrongDiv = document.getElementById("trang-thai-trong");
function hienThiBaiVietCongKhai (){
    const tatCaBaiViet = layDanhSachBaiViet();
    const baiVietCongKhai = [];
    for (let i = tatCaBaiViet.length - 1; i >= 0; i--){
        if (tatCaBaiViet[i].status === "APPROVED" && tatCaBaiViet[i].visibility === "PUBLIC"){
            baiVietCongKhai.push(tatCaBaiViet[i]);
        }
    }
    if (baiVietCongKhai.length === 0){
        trangThaiTrongDiv.style.display = "block";
        return;
    }
    trangThaiTrongDiv.style.display = "none";
    let html = "";
    for (let i = 0; i < baiVietCongKhai.length; i++){
        const bv = baiVietCongKhai[i];
        const tacGia = timThongTinTacGia(bv.author_id);
        const tenTacGia = tacGia ? tacGia.full_name : "Người dùng EDUKA";
        const loaiBai = bv.post_type === "DOCUMENT" ? "Tài liệu" : "Thảo luận";
        let linkTaiLieuHtml = "";
        if (bv.post_type === "DOCUMENT" && bv.file_url){
            linkTaiLieuHtml = `
                <p style="margin-top: 10px;">
                    <a href="${bv.file_url}" target="_blank" style="color: #0066cc; font-weight:bold;"> 
                        Xem tài liệu đính kèm
                    </a>
                </p>`
        }
        html += `
            <div class="the-bv-public">
                <div class="bv-public-header">
                    <img src="assets/icons/user-mau.png" alt="avatar" class="bv-public-avatar">
                    <div>
                        <b class="bv-public-tac-gia">${tenTacGia}</b>
                        <p class="bv-public-thoi-gian">${bv.created_at} • ${loaiBai}</p>
                    </div>
                </div>
                <h3 class="bv-public-tieu-de">${bv.title}</h3>
                <p class="bv-public-noi-dung">${bv.content}</p>
                ${linkTaiLieuHtml}
            </div>
        `;
    }
    dsBaiVietPublicDiv.innerHTML = html;
}
hienThiBaiVietCongKhai();


