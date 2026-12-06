if (laySessionHienTai() !== null) {
    window.location.href = "../pages/trangchu.html";
}
const formDangNhap = document.getElementById("form-dang-nhap");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");

formDangNhap.addEventListener("submit", function (event) {
    event.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    // Kiểm tra dữ liệu nhập vào
    if (username === "" || password === "") {
        alert("Bạn phải nhập đầy đủ thông tin để đăng nhập!");
        return;
    }
    // Tìm tài khoản trong danh sách
    const danhSachTaiKhoan = layDanhSachTaiKhoan();
    let taiKhoanTimThay = null;
    for (let i = 0; i < danhSachTaiKhoan.length; i++) {
        if (danhSachTaiKhoan[i].username.toLowerCase() === username.toLowerCase()) {
            taiKhoanTimThay = danhSachTaiKhoan[i];
            break;
        }
    }
    if (taiKhoanTimThay === null) {
        alert("Tên đăng nhập không tồn tại!");
        return;
    }
    // Kiểm tra mật khẩu
    if ( password !== taiKhoanTimThay.password) {
        alert("Mật khẩu không đúng!");
        return;
    }
    // Kiểm tra status tài khoản
    if (taiKhoanTimThay.status === "LOCKED") {
        alert("Tài khoản của bạn đã bị khoá! Vui lòng liên hệ quản trị viên để được hỗ trợ.");
        return;
    }
    // Lưu thông tin đăng nhập vào sessionStorage
    const session = {
        account_id: taiKhoanTimThay.account_id,
        username: taiKhoanTimThay.username,
        role: taiKhoanTimThay.role
    };
    sessionStorage.setItem(KEY_SESSION, JSON.stringify(session));
    alert("Đăng nhập thành công!");
    window.location.href = "../pages/trangchu.html";
})