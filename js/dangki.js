const formDangKi = document.getElementById("form-dang-ki");
const nameAccountInput = document.getElementById("name-account");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirm-password");
formDangKi.addEventListener("submit", function (event) {
    event.preventDefault();
    const tenDangNhap = nameAccountInput.value.trim();
    const email = emailInput.value.trim();
    const matKhau = passwordInput.value;
    const xacNhanMk = confirmPasswordInput.value;
    if (
        tenDangNhap === "" ||
        email === "" ||
        matKhau === "" ||
        xacNhanMk === ""
    ) {
        alert("Bạn phải nhập đầy đủ thông tin đăng ký!");
        return;
    }

    if (matKhau !== xacNhanMk) {
        alert("Mật khẩu xác nhận không khớp!");
        return;
    }

    let dsTk = [];

    try {
        const duLieuTk = localStorage.getItem("dsTk");

        if (duLieuTk) {
            dsTk = JSON.parse(duLieuTk);
        }

        if (!Array.isArray(dsTk)) {
            alert("Dữ liệu tài khoản không hợp lệ!");
            return;
        }

    } catch (error) {
        console.error("Lỗi đọc danh sách tài khoản:", error);
        alert("Không thể đọc dữ liệu tài khoản!");
        return;
    }
    for (let i = 0; i < dsTk.length; i++) {

        if (
            dsTk[i].tenDangNhap.toLowerCase() ===
            tenDangNhap.toLowerCase()
        ) {
            alert("Tên đăng nhập đã tồn tại!");
            return;
        }
    }
    let accountIdMoi = 1;

    for (let i = 0; i < dsTk.length; i++) {
        if (Number(dsTk[i].account_id) >= accountIdMoi) {
            accountIdMoi = Number(dsTk[i].account_id) + 1;
        }
    }

    const tkMoi = {
        account_id: accountIdMoi,
        tenDangNhap: tenDangNhap,
        matKhau: matKhau,
        status: "ACTIVE"
    };

    dsTk.push(tkMoi);

    try {
        localStorage.setItem("dsTk", JSON.stringify(dsTk));
    } catch (error) {
        console.error("Lỗi lưu tài khoản:", error);
        alert("Đăng ký không thành công!");
        return;
    }

    alert("Đăng ký tài khoản thành công!");

    window.location.href = "dangnhap.html";
});
