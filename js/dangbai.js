const formTaoBaiViet = document.getElementById('form-tao-bai-viet');
const tieuDeInput = document.getElementById('tieu-de');
const noiDungInput = document.getElementById('noi-dung');
const btnThaoLuan = document.getElementById('btn-thao-luan');
const btnTaiLieu = document.getElementById('btn-tai-lieu');
const khungFileUrl = document.getElementById('khung-file-url');
const fileUrlInput = document.getElementById('file-url');
const phamVi = document.getElementById('pham-vi');

let loaiBaiVietDangChon = 'DISCUSSION'; // Mặc định là "Thảo luận";
// Xử lí khi người dùng chọn loại bài viết thảo luận
btnThaoLuan.addEventListener('click', function() {
    loaiBaiVietDangChon = "DISCUSSION";
    btnThaoLuan.classList.add('active');
    btnTaiLieu.classList.remove('active');
    khungFileUrl.style.display = 'none';
    fileUrlInput.value = "";
});
// Xử lí khi người dùng chọn loại bài viết tài liệu
btnTaiLieu.addEventListener('click', function() {
    loaiBaiVietDangChon = "DOCUMENT";
    btnTaiLieu.classList.add('active');
    btnThaoLuan.classList.remove('active');
    khungFileUrl.style.display = 'flex';
});
// Xử lí khi người dùng gửi form đăng bài
formTaoBaiViet.addEventListener('submit', function(event) {
    event.preventDefault(); 
    // Lấy thông tin session hiện tại
    const session = laySessionHienTai();
    if (session === null) {
        alert("Phiên đăng nhập không hợp lệ! Vui lòng đăng nhập lại.");
        window.location.href = "./dangnhap.html";
        return;
    }
    // Lấy dữ liệu ng dùng nhập
    const title = tieuDeInput.value.trim();
    const content = noiDungInput.value.trim();
    const visibility = phamVi.value;
    let fileUrl = null;
    // Kiểm tra dữ liệu
    if (title === ""){
        alert("Vui lòng nhập tiêu đề bài viết!");
        return;
    }
    if (content === ""){
        alert("Vui lòng nhập nội dung bài viết!");
        return;
    }
    // Kiểm tra phạm vi hiển thị
    if (visibility !== "PUBLIC" && visibility !== "FRIENDS" && visibility !== "ONLY_ME"){
        alert("Chế độ hiện thị không hợp lệ!");
        return;
    }
    // Kiểm tra loại bài viết 
    if (loaiBaiVietDangChon === "DOCUMENT"){
        const linkNhap = fileUrlInput.value.trim();
        if (linkNhap === ""){
            alert("Vui lòng cung cấp đường dẫn (URL) tài liệu!");
            return;
        }
        fileUrl = linkNhap;
    } else {
        fileUrl = null;
    }
    // Sinh post_id mới và đối tượng bài viết vào bảng POST
    const danhSachBaiViet = layDanhSachBaiViet();
    const postIDMoi = taoPostIdMoi(danhSachBaiViet);
    const baiVietMoi = {
        post_id: postIDMoi,
        author_id: session.account_id,
        title: title,
        content: content,
        file_url: fileUrl,
        post_type: loaiBaiVietDangChon,
        visibility: visibility,
        status: "PENDING",
        created_at: layThoiGianHienTai(),
        updated_at: null
    }  
    // Lưu vào localStorage
    danhSachBaiViet.push(baiVietMoi);
    luuDanhSachBaiViet(danhSachBaiViet);
    alert("Đăng bài thành công! Bài viết của bạn đã được đưa vào hàng chờ quản trị viên duyệt.");
    window.location.href = "trangchu.html";
});