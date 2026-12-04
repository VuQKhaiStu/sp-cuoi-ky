const formDangNhap = document.getElementById("form-dang-nhap");
const accountInput = document.getElementById("account");
const passwordInput = document.getElementById("password");

// Xử lý đăng nhập
formDangNhap.addEventListener("submit", function (event) {
    event.preventDefault();
    const thongTinAccount = accountInput.value.trim();
    const matKhau = passwordInput.value;

    // Kiểm tra thông tin bắt buộc
    if (thongTinAccount === "" || matKhau === "") {
        alert("Bạn phải nhập đủ thông tin để đăng nhập!");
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

    let taiKhoanTimDuoc = null;

    for (let i = 0; i < dsTk.length; i++) {

        if (
            dsTk[i].tenDangNhap.toLowerCase() ===
            thongTinAccount.toLowerCase() ||

            dsTk[i].email.toLowerCase() ===
            thongTinAccount.toLowerCase()
        ) {
            taiKhoanTimDuoc = dsTk[i];
            break;
        }
    }

    if (taiKhoanTimDuoc === null) {
        alert("Không tìm thấy tài khoản!");
        return;
    }

    if (matKhau !== taiKhoanTimDuoc.matKhau) {
        alert("Mật khẩu vừa nhập không chính xác!");
        return;
    }

    if (taiKhoanTimDuoc.status !== "ACTIVE") {
        alert("Tài khoản của bạn hiện không hoạt động!");
        return;
    }

    const sessionMoi = {
        account_id: taiKhoanTimDuoc.account_id
    };

    try {
        sessionStorage.setItem("session", JSON.stringify(sessionMoi));
    } catch (error) {
        console.error("Lỗi tạo phiên đăng nhập:", error);
        alert("Không thể đăng nhập. Vui lòng thử lại!");
        return;
    }

    window.location.href = "../pages/trangchu.html";
});
