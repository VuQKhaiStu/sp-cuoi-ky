const btnDauHuy = document.getElementById("dau-huy");
const menu = document.getElementById("menu");
const btnMenu = document.getElementById("btn-menu");
const btnDangXuat = document.getElementById("btn-dang-xuat");
btnDauHuy.addEventListener("click", function () {
    menu.style.display = "none";
    btnMenu.style.display = "block";

});

btnMenu.addEventListener("click", function () {
    menu.style.display = "";
    btnMenu.style.display = "none";
});
if (btnDangXuat){
    btnDangXuat.addEventListener("click", function (event) {
        event.preventDefault();
        if (confirm("Bạn có chắc chắn muốn đăng xuất?")) {
            dangXuat();
        }
    });
}