let session = null;
function khoiTaoSession() {
    try {
        const duLieuSession = sessionStorage.getItem("session");

        if (duLieuSession) {
            session = JSON.parse(duLieuSession);
        } else {
            session = null;
        }
        if (
            session === null ||
            typeof session !== "object" ||
            !session.account_id
        ) {
            session = null;
            sessionStorage.removeItem("session");
        }

    } catch (error) {
        console.error("Lỗi khởi tạo session:", error);

        session = null;
        sessionStorage.removeItem("session");
    }
}

function khoiTaoTaiKhoanAdmin() {
    let dsTk = [];

    try {
        const duLieuTk = localStorage.getItem("dsTk");

        if (duLieuTk) {
            dsTk = JSON.parse(duLieuTk);
        }

        if (!Array.isArray(dsTk)) {
            dsTk = [];
        }

        const adminTonTai = dsTk.find(function (tk) {
            return tk.tenDangNhap === "admin";
        });

        if (adminTonTai) {
            return;
        }
        const taiKhoanAdmin = {
            account_id: 1,
            tenDangNhap: "admin",
            matKhau: "admin123",
            status: "ACTIVE",
            role: "ADMIN"
        };

        dsTk.push(taiKhoanAdmin);

        localStorage.setItem("dsTk", JSON.stringify(dsTk));

    } catch (error) {
        console.error("Lỗi khởi tạo tài khoản ADMIN:", error);
    }
}

khoiTaoTaiKhoanAdmin();

function layDanhSachTaiKhoan() {
    try {
        const duLieuTaiKhoan = localStorage.getItem("dsTk");

        if (duLieuTaiKhoan) {
            return JSON.parse(duLieuTaiKhoan);
        }

        return [];

    } catch (error) {
        console.error("Lỗi lấy danh sách tài khoản:", error);
        return [];
    }
}
function layTaiKhoanHienTai() {
    if (session === null) {
        return null;
    }

    const danhSachTaiKhoan = layDanhSachTaiKhoan();

    const taiKhoan = danhSachTaiKhoan.find(function (tk) {
        return String(tk.account_id) === String(session.account_id);
    });

    if (taiKhoan) {
        return taiKhoan;
    }

    return null;
}
function kiemTraDangNhap() {
    if (session === null) {
        window.location.href = "../pages/dangnhap.html";
        return false;
    }

    const taiKhoan = layTaiKhoanHienTai();

    if (taiKhoan === null) {
        dangXuat();
        return false;
    }

    return true;
}

function layAccountId() {
    if (session === null) {
        return null;
    }

    return session.account_id;
}

function kiemTraTaiKhoanHoatDong() {
    const taiKhoan = layTaiKhoanHienTai();

    if (taiKhoan === null) {
        return false;
    }

    if (taiKhoan.status !== "ACTIVE") {
        alert("Tài khoản của bạn hiện không hoạt động.");
        dangXuat();
        return false;
    }

    return true;
}

function kiemTraQuyenTruyCap() {
    if (!kiemTraDangNhap()) {
        return false;
    }

    if (!kiemTraTaiKhoanHoatDong()) {
        return false;
    }

    return true;
}

function dangXuat() {
    session = null;

    sessionStorage.removeItem("session");

    window.location.href = "../pages/dangnhap.html";
}

khoiTaoSession();
