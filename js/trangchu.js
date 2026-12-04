const btnDauHuy = document.getElementById("dau-huy");
const menu = document.getElementById("menu");
const btnMenu = document.getElementById("btn-menu");
btnDauHuy.addEventListener("click", function () {
    menu.style.display = "none";
    btnMenu.style.display = "block";

});

btnMenu.addEventListener("click", function () {
    menu.style.display = "";
    btnMenu.style.display = "none";
});

