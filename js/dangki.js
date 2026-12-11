if (laySessionHienTai() !== null) {
    window.location.href = "../pages/trangchu.html";
}
const formDangKi = document.getElementById("form-dang-ki");
const fullNameInput = document.getElementById("full-name");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirm-password");

formDangKi.addEventListener("submit", function (event) {
    event.preventDefault();
    const fullName = fullNameInput.value.trim();
    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    // Kiểm tra dữ liệu nhập vào
    if (fullName === "" || username === "" || password === "" || confirmPassword === "") {
        alert("Bạn phải nhập đầy đủ thông tin để đăng ký!");
        return;
    }
    if (password !== confirmPassword) {
        alert("Mật khẩu xác nhận không khớp!");
        return;
    }
    // Lấy danh sách tài khoản để kiểm tra username
    const danhSachTaiKhoan = layDanhSachTaiKhoan();
    for (let i = 0; i < danhSachTaiKhoan.length; i++) {
        if (danhSachTaiKhoan[i].username.toLowerCase() === username.toLowerCase()) {
            alert("Tên đăng nhập đã tồn tại! Vui lòng chọn tên khác.");
            return;
        }
    }
    // Sinh id mới
    let maxSo = 0;
    for (let i = 0; i < danhSachTaiKhoan.length; i++) {
        const idHienTai = danhSachTaiKhoan[i].account_id;
        if (idHienTai.startsWith("user_")) {
            const phanSo = Number(idHienTai.replace("user_", ""));
            if (phanSo > maxSo) {
                maxSo = phanSo;
            }
        }
    }
    const accountIdMoi = "user_" + (maxSo + 1);
    // Tạo đối tượng tài khoản mới
    const taiKhoanMoi = {
        account_id: accountIdMoi,
        username: username,
        password: password,
        full_name: fullName,
        role: "USER",
        status: "ACTIVE",
        bio: null,
        created_at: layThoiGianHienTai(),
        updated_at: null
    };
    // Thêm tài khoản mới vào danh sách và lưu vào localStorage
    danhSachTaiKhoan.push(taiKhoanMoi);
    luuDanhSachTaiKhoan(danhSachTaiKhoan);
    alert("Đăng ký thành công! Bạn có thể đăng nhập ngay bây giờ.");
    window.location.href = "../pages/dangnhap.html";
})
