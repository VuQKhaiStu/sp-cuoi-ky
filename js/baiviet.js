const KEY_POST = "POST";
// Lấy danh sách tất cả bài viết từ localStorage
function layDanhSachBaiViet() {
    const duLieu = localStorage.getItem(KEY_POST);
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
        console.error("Lỗi đọc dữ liệu từ POST:", error);
        return [];
    }
}
// Lưu danh sách bài viết vào localStorage
function luuDanhSachBaiViet(danhSach) {
    localStorage.setItem(KEY_POST, JSON.stringify(danhSach));
}
// Hàm tìm thông tin tác giả theo author_id
function timThongTinTacGia(author_id) {
    const danhSachTaiKhoan = layDanhSachTaiKhoan();
    for (let i = 0; i < danhSachTaiKhoan.length; i++) {
        if (danhSachTaiKhoan[i].account_id === author_id) {
            return danhSachTaiKhoan[i];
        }
    }
    return null;
}
// Hàm sinh mã post_id mới 
function taoPostIdMoi(danhSachBaiViet) {
    let maxSo = 0;
    for (let i = 0; i < danhSachBaiViet.length; i++) {
        const idHienTai = danhSachBaiViet[i].post_id;
        const phanSo = Number(idHienTai.replace("POST_", ""));
        if (phanSo > maxSo) {
            maxSo = phanSo;
        }
    }
    return "POST_" + (maxSo + 1);
}
const KEY_FRIENDSHIP = "FRIENDSHIP";
function khoiTaoBaiVietMau(){
    const danhSach = layDanhSachBaiViet();
    if (danhSach.length > 0){
        return;
    }
    const baiVietMau = [
        {
            post_id: "POST_1",
            author_id: "admin_1",
            title: "Giáo trình môn học Toán rời rạc",
            content: "Học phần Toán rời rạc đang được giảng dạy theo đúng nội dung trong giáo trình này, số trang của Chương 5 là 60 trong tổng khoảng 200 trang. Giá bìa là 104.000 đồng. Lưu ý: Sách thuộc bản quyền của NXB Đại học Sư phạm Hà Nội và tập thể tác giả.",
            file_url: "../assets/Muc luc_GT Toan roi rac_2026.pdf",
            post_type: "DOCUMENT",
            visibility: "PUBLIC",
            status: "APPROVED",
            created_at: "2026-12-10 08:30:00",
            updated_at: null
        },
        {
            post_id: "POST_2",
            author_id: "admin_1",
            title: "Kinh nghiệm ôn thi môn Cơ sở dữ liệu đạt điểm A",
            content: "Chào mọi người, kỳ vừa rồi mình vừa hoàn thành môn Cơ sở dữ liệu. Kinh nghiệm của mình là nắm thật chắc cách vẽ sơ đồ ERD, chuẩn hóa 1NF-2NF-3NF và luyện viết truy vấn SQL JOIN nhiều bảng. Bạn nào cần tài liệu ôn tập thì bình luận bên dưới nhé!",
            file_url: null,
            post_type: "DISCUSSION",
            visibility: "PUBLIC",
            status: "APPROVED",
            created_at: "2026-12-11 14:15:00",
            updated_at: null
        }
    ];

    luuDanhSachBaiViet(baiVietMau);
}
khoiTaoBaiVietMau();
// Kiểm tra 2 tài khoản có phải là bạn bè không
function kiemTraQuanHe(userId1, userId2){
    const duLieu = localStorage.getItem(KEY_FRIENDSHIP);
    if (duLieu === null){
        return false;
    }
    try {
        const danhSachBanBe = JSON.parse(duLieu);
        if (!Array.isArray(danhSachBanBe)){
            return false;
        }
        for (let i = 0; i < danhSachBanBe.length; i++ ){
            const item = danhSachBanBe[i];
            if (
                (item.user1_id === userId1 && item.user2_id === userId2) ||
                (item.user1_id === userId2 && item.user2_id === userId1)
            ) {
                return false;
            }
        }
        return false;
    } catch (error) {
        return false;
    }
}
// Kiểm tra người dùng hiện tại xem có quyền xem bài viết không
function kiemTraQuyenXemBaiViet (baiViet, accountIdHienTai){
    // Hiển thị nhưng bài viết được duyệt
    if (baiViet.status !== "APPROVED"){
        return false;
    }
    // Chế độ public
    if (baiViet.visibility === "PUBLIC"){
        return true;
    }
    // Chế độ friends
    if (baiViet.visibility === "FRIENDS"){
        if (baiViet.author_id === accountIdHienTai){
            return true;
        }
        return kiemTraQuanHe(baiViet.author_id, accountIdHienTai);
    }
    // Chế độ only me
    if (baiViet.visibility === "ONLY_ME"){
        return baiViet.author_id === accountIdHienTai;
    }
    // Chưa đăng nhập thì ko xem đc FRIENDS và ONLY_ME
    if (!accountIdHienTai){
        return false;
    }
    return false;
}
// Hàm lấy nhãn chế độ hiển thị
function layNhanCheDoHienThi(visibility){
    if (visibility === "PUBLIC"){
        return "Công khai";
    }
    if (visibility === "FRIENDS"){
        return "Bạn bè";
    }
    if (visibility === "ONLY_ME"){
        return "Chỉ mình tôi";
    }
    return visibility;
}