const KEY_ACCOUNT = "ACCOUNT";
const KEY_SESSION = "session";
//Hàm lấy thời gian hiện tại
function layThoiGianHienTai() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1 ).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}
// Hàm lấy danh sách tất cả các tài khoản
function layDanhSachTaiKhoan() {
    const duLieu = localStorage.getItem(KEY_ACCOUNT);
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
        console.error("Lỗi đọc dữ liệu ACCOUNT:", error);
        return [];
    }
}
// Lưu danh sách tài khoản vào localStorage
function luuDanhSachTaiKhoan(danhSach) {
    localStorage.setItem(KEY_ACCOUNT, JSON.stringify(danhSach));
}
// Khởi tạo sẵn tài khoản admin
function khoiTaoTaiKhoanAdmin() {
    const danhSach = layDanhSachTaiKhoan();
    for (let i = 0; i < danhSach.length; i++){
        if (danhSach[i].username === "admin") {
            return;
        }
    }
    const taiKhoanAdmin = {
        account_id: "admin_1",
        username: "admin",
        password: "admin123",
        full_name: "Quản trị viên EDUKA",
        role: "ADMIN",
        status: "ACTIVE",
        bio: null,
        created_at: layThoiGianHienTai(),
        updated_at: null
    };
    danhSach.push(taiKhoanAdmin);
    luuDanhSachTaiKhoan(danhSach);
}
// Lấy thông tin session hiện tại 
function laySessionHienTai() {
    const duLieu = sessionStorage.getItem(KEY_SESSION);
    if (duLieu === null) {
        return null;
    }
    try {
        const session = JSON.parse(duLieu);
        if (session && session.account_id && session.username && session.role) {
            return session;
        }
        return null;
    } catch (error) {
        return null;
    }
}
// Lấy đầy đủ thông tin của tài khoản đang đăng nhập
function layTaiKhoanHienTai(){
    const session = laySessionHienTai();
    if (session === null) {
        return null;
    }
    const danhSach = layDanhSachTaiKhoan();
    for (let i = 0; i < danhSach.length; i++) {
        if (danhSach[i].account_id === session.account_id) {
            return danhSach[i];
        }
    }
    return null;
}
// Kiểm tra phiên đăng nhập đầu mỗi trang 
function kiemTraDangNhap(){
    const session = laySessionHienTai();
    if (session === null){
        alert("Bạn chưa đăng nhập! Vui lòng đăng nhập để tiếp tục.");
        window.location.href = "../pages/dangnhap.html";
        return false;
    }
    const taiKhoan = layTaiKhoanHienTai();
    if (taiKhoan === null) {
        alert("Không tìm thấy thông tin tài khoản!");
        dangXuat();
        return false;
    }
    if (taiKhoan.status === "LOCKED") {
        alert("Tài khoản của bạn đã bị khoá! Vui lòng liên hệ quản trị viên để được hỗ trợ.");
        dangXuat();
        return false;
    }
    return true;
}
// Kiểm tra quyền truy cập chức năng cho admin
function kiemTraQuyenAdmin() {
    if (!kiemTraDangNhap()) {
        return false;
    }
    const taiKhoan = layTaiKhoanHienTai();
    if (!taiKhoan || taiKhoan.role !== "ADMIN") {
        alert("Bạn không có quyền truy cập chức năng này!");
        window.location.href = "../pages/trangchu.html";
        return false;
    }
    return true;
}
// Hàm đăng xuất
function dangXuat() {
    sessionStorage.removeItem(KEY_SESSION);
    window.location.href = "../pages/dangnhap.html";
}
khoiTaoTaiKhoanAdmin();