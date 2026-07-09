// =========================================================================
// 1. KHỞI TẠO DỮ LIỆU & ĐỒNG BỘ GIỎ HÀNG (DÙNG CHUNG)
// =========================================================================
function getCorrectImgSrc(imgSrc) {
    if (!imgSrc) return "https://placehold.co/300x300?text=LEGO+IMAGE";
    if (imgSrc.startsWith('http://') || imgSrc.startsWith('https://')) {
        return imgSrc;
    }
    
    // Xóa tất cả tiền tố ../ và ./ từ đầu
    let cleanSrc = imgSrc;
    while (cleanSrc.startsWith('../') || cleanSrc.startsWith('./')) {
        if (cleanSrc.startsWith('../')) {
            cleanSrc = cleanSrc.substring(3);
        } else if (cleanSrc.startsWith('./')) {
            cleanSrc = cleanSrc.substring(2);
        }
    }
    
    // Nếu không bắt đầu bằng 'images/', thêm vào
    if (!cleanSrc.startsWith('images/')) {
        cleanSrc = 'images/' + cleanSrc;
    }
    
    // Kiểm tra xem đang ở trang con hay trang chủ
    const path = window.location.pathname.toLowerCase();
    const isSubdir = path.includes('/taikhoan/') || 
                     path.includes('/khuyen%20mai/') || 
                     path.includes('/khuyen%20mai') || 
                     path.includes('/khuyen_mai/') || 
                     path.includes('/khuyen-mai/') || 
                     path.includes('/san%20pham/') || 
                     path.includes('/san_pham/') || 
                     path.includes('/san-pham/') || 
                     path.includes('/gioi%20thieu/') || 
                     path.includes('/gioi_thieu/') || 
                     path.includes('/gioi-thieu/') || 
                     path.includes('/lienhe/');
                     
    if (isSubdir) {
        return '../' + cleanSrc;
    }
    return cleanSrc;
}

let cart = JSON.parse(localStorage.getItem("vu_lego_cart")) || [];

document.addEventListener("DOMContentLoaded", function () {
    // Khởi tạo tài khoản admin mặc định nếu LocalStorage trống
    if (!localStorage.getItem("users")) {
        const defaultUsers = {
            "admin": {
                username: "admin",
                phone: "0792094715",
                pass: "123456",
                fullName: "Tạ Ngọc Anh Vũ",
                email: "vulego@gmail.com",
                balance: 5000000,
                orders: [
                    { id: "#VU-LEGO-2026A", item: "1x LEGO Technic Siêu Xe Porsche 911 RSR", price: 4250000, status: "🚚 ĐANG ĐẾN BƯU CỤC PHÁT" }
                ]
            }
        };
        localStorage.setItem("users", JSON.stringify(defaultUsers));
    }

    // Chạy các hàm hiển thị giao diện tùy thuộc vào trang hiện tại (Chống lỗi Null)
    if (document.getElementById("authContainer") || document.getElementById("dashboardContainer")) {
        checkLoginStatus();
    }
    
    // Cập nhật số lượng giỏ hàng hiển thị ở Header
    updateCartUI();
    
    // Render danh sách sản phẩm nếu có grid tương ứng
    if (document.getElementById("productsGrid")) {
        const initialSearch = getCurrentSearchQuery();
        if (document.getElementById("searchInput") && initialSearch) {
            document.getElementById("searchInput").value = initialSearch;
        }
        renderProductsByTab('All', initialSearch);
    }
    
    // Render Deal Khuyến mãi
    if (document.getElementById("megaPromoGrid")) {
        hienThiKhuyenMaiTheoNgayHomNay();
        renderMegaPromo('now');
    }
});

// =========================================================================
// 2. CHỨC NĂNG ĐĂNG KÝ, ĐĂNG NHẬP, ĐĂNG XUẤT (TRANG TÀI KHOẢN)
// =========================================================================
function toggleAuth(type) {
    const tabLog = document.querySelectorAll('.auth-tab-trigger')[0];
    const tabReg = document.querySelectorAll('.auth-tab-trigger')[1];
    const viewLog = document.getElementById('viewLogin');
    const viewRegister = document.getElementById('viewRegister');

    if (type === 'login') {
        if(tabLog) tabLog.classList.add('active');
        if(tabReg) tabReg.classList.remove('active');
        if(viewLog) viewLog.classList.add('active');
        if(viewRegister) viewRegister.classList.remove('active');
    } else {
        if(tabReg) tabReg.classList.add('active');
        if(tabLog) tabLog.classList.remove('active');
        if(viewRegister) viewRegister.classList.add('active');
        if(viewLog) viewLog.classList.remove('active');
    }
}

function executeLogin() {
    const userInput = document.getElementById("txtUser") ? document.getElementById("txtUser").value.trim() : "";
    const passInput = document.getElementById("txtPass") ? document.getElementById("txtPass").value.trim() : "";

    if (!userInput || !passInput) {
        alert("Vui lòng điền đầy đủ tài khoản và mật khẩu!");
        return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || {};

    if (users[userInput] && users[userInput].pass === passInput) {
        alert("Đăng nhập thành công! Chào mừng " + users[userInput].fullName);
        localStorage.setItem("currentUser", userInput);
        checkLoginStatus();
    } else {
        alert("Tài khoản hoặc mật khẩu không chính xác!");
    }
}

function registerAccount() {
    const userReg = document.getElementById("txtRegUser") ? document.getElementById("txtRegUser").value.trim() : "";
    const phoneReg = document.getElementById("txtRegPhone") ? document.getElementById("txtRegPhone").value.trim() : "";
    const passReg = document.getElementById("txtRegPass") ? document.getElementById("txtRegPass").value.trim() : "";

    if (!userReg || !phoneReg || !passReg) {
        alert("Vui lòng nhập đầy đủ thông tin đăng ký!");
        return;
    }
    if (passReg.length < 6) {
        alert("Mật khẩu phải từ 6 ký tự trở lên!");
        return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || {};

    if (users[userReg]) {
        alert("Tên tài khoản này đã tồn tại trên hệ thống!");
        return;
    }

    users[userReg] = {
        username: userReg,
        phone: phoneReg,
        pass: passReg,
        fullName: userReg,
        email: "",
        balance: 0,
        orders: []
    };

    localStorage.setItem("users", JSON.stringify(users));
    alert("Đăng ký thành viên thành công! Bạn có thể đăng nhập ngay.");
    toggleAuth('login');
    if(document.getElementById("txtUser")) document.getElementById("txtUser").value = userReg;
}

function executeLogout() {
    if (confirm("Bạn có chắc chắn muốn đăng xuất?")) {
        localStorage.removeItem("currentUser");
        checkLoginStatus();
        location.reload();
    }
}

function checkLoginStatus() {
    const currentUser = localStorage.getItem("currentUser");
    const authContainer = document.getElementById("authContainer");
    const dashboardContainer = document.getElementById("dashboardContainer");

    if (currentUser) {
        if(authContainer) authContainer.style.display = "none";
        if(dashboardContainer) dashboardContainer.style.display = "flex";
        loadDashboardData(currentUser);
    } else {
        if(authContainer) authContainer.style.display = "flex";
        if(dashboardContainer) dashboardContainer.style.display = "none";
    }
}

// =========================================================================
// 3. QUẢN LÝ BẢNG ĐIỀU KHIỂN DASHBOARD & HỒ SƠ TÀI KHOẢN
// =========================================================================
function loadDashboardData(username) {
    const users = JSON.parse(localStorage.getItem("users")) || {};
    const user = users[username];
    if (!user) return;

    const lblDisplayUser = document.getElementById("lblDisplayUser");
    if(lblDisplayUser) lblDisplayUser.innerText = user.fullName;

    const lblBalance = document.getElementById("lblBalance");
    if(lblBalance) lblBalance.innerText = (user.balance || 0).toLocaleString('vi-VN') + " đ";

    const editFullName = document.getElementById("editFullName");
    if(editFullName) editFullName.value = user.fullName;

    const editPhone = document.getElementById("editPhone");
    if(editPhone) editPhone.value = user.phone;

    const editEmail = document.getElementById("editEmail");
    if(editEmail) editEmail.value = user.email || "";

    renderOrderHistory(user.orders);
    renderUserVouchers();
}

function changePanel(index, panelId) {
    const menuItems = document.querySelectorAll(".nav-menu-list .nav-menu-item");
    menuItems.forEach(item => item.classList.remove("active"));
    if(menuItems[index]) menuItems[index].classList.add("active");

    const panels = document.querySelectorAll(".dashboard-main-view .view-panel");
    panels.forEach(panel => panel.classList.remove("active"));
    
    const activePanel = document.getElementById("panel-" + panelId);
    if(activePanel) activePanel.classList.add("active");

    if (panelId === 'vouchers') {
        renderUserVouchers();
    }
}

function renderUserVouchers() {
    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) return;
    const users = JSON.parse(localStorage.getItem("users")) || {};
    const user = users[currentUser];
    if (!user) return;

    if (!user.claimedVouchers) {
        user.claimedVouchers = ["LEGOKHAITRUONG"]; // Mặc định tặng mã khai trương khi đăng nhập lần đầu
        users[currentUser] = user;
        localStorage.setItem("users", JSON.stringify(users));
    }

    const storeEl = document.getElementById("accountVoucherStore");
    if (storeEl) {
        let html = "";
        user.claimedVouchers.forEach(code => {
            const v = LIST_VOUCHERS[code];
            if (v) {
                html += `
                    <div class="luxury-ticket" style="border: 1px dashed #e60012; padding: 15px; border-radius: 12px; margin-bottom: 15px; background: #fff5f5; display: flex; flex-direction: column; justify-content: space-between;">
                        <h4 style="margin:0; color:#e60012; font-size:16px; font-weight:800; text-transform:uppercase;">${v.code}</h4>
                        <p style="margin:6px 0 10px 0; font-size:12.5px; color:#475569; font-weight:600; line-height:1.4;">${v.desc}</p>
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">
                            <span style="font-size:10px; font-weight:700; background:#475569; color:white; padding:3px 8px; border-radius:4px;">HẠN: 31/12/2026</span>
                            <span style="font-size:11px; font-weight:bold; color:#16a34a;">✅ KHẢ DỤNG</span>
                        </div>
                        <button onclick="useVoucherFromStore('${v.code}')" style="display:block; width:100%; margin-top:12px; padding:8px; border:1px solid #e60012; color:#ffffff; background:#e60012; font-size:12px; font-weight:700; border-radius:6px; cursor:pointer; transition:all 0.2s; text-transform:uppercase; letter-spacing:0.5px;">
                            Sử dụng ngay
                        </button>
                    </div>`;
            }
        });
        if (html === "") {
            html = `<p style="color:#64748b; font-size:13px; font-style:italic;">Kho ưu đãi trống. Hãy sang trang Khuyến mãi để nhận mã!</p>`;
        }
        storeEl.innerHTML = html;
    }
}

function consumeUsedVoucher(code) {
    if (!code) return false;

    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) return false;

    try {
        const users = JSON.parse(localStorage.getItem("users")) || {};
        const user = users[currentUser];
        if (!user) return false;

        if (Array.isArray(user.claimedVouchers)) {
            user.claimedVouchers = user.claimedVouchers.filter(v => v !== code);
            users[currentUser] = user;
            localStorage.setItem("users", JSON.stringify(users));
        }

        localStorage.removeItem("selectedVoucher");
        if (typeof renderUserVouchers === "function") {
            renderUserVouchers();
        }
        return true;
    } catch (error) {
        console.error("consumeUsedVoucher failed:", error);
        return false;
    }
}

function useVoucherFromStore(code) {
    localStorage.setItem("selectedVoucher", code);
    updateCartUI();
    alert(`Đã áp dụng mã giảm giá [ ${code} ] thành công!`);
    toggleCartModal(true);
}

function updateProfile() {
    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) return;

    const users = JSON.parse(localStorage.getItem("users")) || {};
    const fullName = document.getElementById("editFullName").value.trim();
    const phone = document.getElementById("editPhone").value.trim();
    const email = document.getElementById("editEmail").value.trim();

    if (!fullName || !phone) {
        alert("Họ tên và Số điện thoại không được để trống!");
        return;
    }

    users[currentUser].fullName = fullName;
    users[currentUser].phone = phone;
    users[currentUser].email = email;

    localStorage.setItem("users", JSON.stringify(users));
    alert("Cập nhật thông tin hồ sơ thành công!");
    loadDashboardData(currentUser);
}

function renderOrderHistory(orders) {
    const orderHistoryContainer = document.getElementById("orderHistoryContainer") || document.getElementById("panel-orders");
    if (!orderHistoryContainer) return;

    let html = `<h3>Đơn hàng gần đây</h3><p class="sub-title-desc">Theo dõi tiến độ vận chuyển các hộp LEGO của bạn.</p>`;

    if (!orders || orders.length === 0) {
        html += `<p style="color:#64748b;">Bạn chưa có đơn hàng nào.</p>`;
    } else {
        orders.forEach(order => {
            html += `
                <div class="luxury-order-card" style="margin-bottom: 15px;">
                    <div class="order-meta-row">
                        <span class="order-id">MÃ ĐƠN: ${order.id}</span>
                        <span class="premium-status-badge">${order.status}</span>
                    </div>
                    <div class="order-details-box">
                        <i class="fa-solid fa-truck-ramp-box" style="font-size: 24px; color: #64748b;"></i>
                        <div>
                            <h4 style="margin:0 0 4px 0; font-size:15px; color:#334155;">${order.item}</h4>
                            <p style="margin:0; font-size:14px; color:#b45309; font-weight:700;">${order.price.toLocaleString('vi-VN')} đ</p>
                        </div>
                    </div>
                </div>`;
        });
    }
    orderHistoryContainer.innerHTML = html;
}

// =========================================================================
// 4. VÍ BRICK & CƠ CHẾ NẠP TIỀN
// =========================================================================
function openDepositModal() {
    const modal = document.getElementById("depositModal");
    if(modal) modal.style.display = "flex";
}

function closeDepositModal() {
    const modal = document.getElementById("depositModal");
    if(modal) modal.style.display = "none";
}

function selectDepositAmount(amount) {
    const input = document.getElementById("txtDepositCustom");
    if(input) input.value = amount;
}

function executeDeposit() {
    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) {
        alert("Vui lòng đăng nhập để nạp tiền!");
        return;
    }

    // Kiểm tra chọn ngân hàng
    const selectedBank = document.getElementById("selectedDepositBank");
    const bankValue = selectedBank ? selectedBank.value : "";
    if (!bankValue) {
        alert("Vui lòng chọn ngân hàng!");
        return;
    }

    // Kiểm tra số tài khoản
    const bankAccountInput = document.getElementById("txtDepositBankAccount");
    const bankAccount = bankAccountInput ? bankAccountInput.value.trim() : "";
    if (!bankAccount) {
        alert("Vui lòng nhập số tài khoản ngân hàng của bạn!");
        return;
    }

    // Kiểm tra số tiền
    const amountInput = document.getElementById("txtDepositCustom");
    const amount = amountInput ? parseInt(amountInput.value) : 0;
    if (isNaN(amount) || amount <= 0) {
        alert("Số tiền nạp không hợp lệ!");
        return;
    }

    const users = JSON.parse(localStorage.getItem("users"));
    users[currentUser].balance += amount;

    // Lưu thông tin nạp tiền vào lịch sử nếu có
    if (!users[currentUser].depositHistory) {
        users[currentUser].depositHistory = [];
    }

    const depositRecord = {
        date: new Date().toLocaleString('vi-VN'),
        amount: amount,
        bank: selectedBank.options[selectedBank.selectedIndex].text,
        bankCode: bankValue,
        accountNumber: bankAccount,
        status: "✅ Thành công"
    };

    users[currentUser].depositHistory.push(depositRecord);
    localStorage.setItem("users", JSON.stringify(users));
    
    alert(`Nạp tiền thành công!\n\n📊 Chi tiết nạp tiền:\n- Số tiền: ${amount.toLocaleString('vi-VN')}đ\n- Ngân hàng: ${selectedBank.options[selectedBank.selectedIndex].text}\n- Tài khoản: ${bankAccount}\n\nSố dư hiện tại: ${users[currentUser].balance.toLocaleString('vi-VN')}đ`);
    
    // Xóa các input
    if(amountInput) amountInput.value = "";
    if(bankAccountInput) bankAccountInput.value = "";
    if(selectedBank) selectedBank.value = "";
    
    closeDepositModal();
    loadDashboardData(currentUser);
}

// =========================================================================
// 4.1 CƠ CHẾ RÚT TIỀN
// =========================================================================
function openWithdrawalModal() {
    const modal = document.getElementById("withdrawalModal");
    if(modal) modal.style.display = "flex";
}

function closeWithdrawalModal() {
    const modal = document.getElementById("withdrawalModal");
    if(modal) modal.style.display = "none";
}

function selectWithdrawalAmount(amount) {
    const input = document.getElementById("txtWithdrawalCustom");
    if(input) input.value = amount;
}

function executeWithdrawal() {
    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) {
        alert("Vui lòng đăng nhập để rút tiền!");
        return;
    }

    // Kiểm tra chọn ngân hàng
    const selectedBank = document.getElementById("selectedBank");
    const bankValue = selectedBank ? selectedBank.value : "";
    if (!bankValue) {
        alert("Vui lòng chọn ngân hàng!");
        return;
    }

    // Kiểm tra số tài khoản
    const bankAccountInput = document.getElementById("txtBankAccount");
    const bankAccount = bankAccountInput ? bankAccountInput.value.trim() : "";
    if (!bankAccount) {
        alert("Vui lòng nhập số tài khoản ngân hàng!");
        return;
    }

    // Kiểm tra tên chủ tài khoản
    const accountNameInput = document.getElementById("txtAccountName");
    const accountName = accountNameInput ? accountNameInput.value.trim() : "";
    if (!accountName) {
        alert("Vui lòng nhập tên chủ tài khoản!");
        return;
    }

    // Kiểm tra số tiền
    const amountInput = document.getElementById("txtWithdrawalCustom");
    const amount = amountInput ? parseInt(amountInput.value) : 0;
    if (isNaN(amount) || amount <= 0) {
        alert("Số tiền rút không hợp lệ!");
        return;
    }

    const users = JSON.parse(localStorage.getItem("users"));
    const currentBalance = users[currentUser].balance;
    
    if (amount > currentBalance) {
        alert(`Số dư không đủ! Số dư hiện tại: ${currentBalance.toLocaleString('vi-VN')}đ`);
        return;
    }

    // Cập nhật số dư
    users[currentUser].balance -= amount;

    // Lưu thông tin rút tiền vào lịch sử nếu có
    if (!users[currentUser].withdrawalHistory) {
        users[currentUser].withdrawalHistory = [];
    }

    const withdrawalRecord = {
        date: new Date().toLocaleString('vi-VN'),
        amount: amount,
        bank: selectedBank.options[selectedBank.selectedIndex].text,
        bankCode: bankValue,
        accountNumber: bankAccount,
        accountName: accountName,
        status: "✅ Thành công"
    };

    users[currentUser].withdrawalHistory.push(withdrawalRecord);
    localStorage.setItem("users", JSON.stringify(users));

    alert(`Rút tiền thành công!\n\n📊 Chi tiết rút tiền:\n- Số tiền: ${amount.toLocaleString('vi-VN')}đ\n- Ngân hàng: ${selectedBank.options[selectedBank.selectedIndex].text}\n- Tài khoản: ${bankAccount}\n- Chủ TK: ${accountName}\n\nSố dư hiện tại: ${users[currentUser].balance.toLocaleString('vi-VN')}đ`);
    
    // Xóa các input
    if(amountInput) amountInput.value = "";
    if(bankAccountInput) bankAccountInput.value = "";
    if(accountNameInput) accountNameInput.value = "";
    if(selectedBank) selectedBank.value = "";
    
    closeWithdrawalModal();
    loadDashboardData(currentUser);
}

// =========================================================================
// 5. HỆ THỐNG GIỎ HÀNG TOÀN DIỆN & THANH TOÁN ĐƠN HÀNG
// =========================================================================
const LIST_VOUCHERS = {
    "LEGOSIEUVIP50": {
        code: "LEGOSIEUVIP50",
        type: "percent",
        value: 0.5,
        minOrder: 3000000,
        maxDiscount: 1500000,
        desc: "Giảm 50% tối đa 1.5tr cho đơn từ 3tr"
    },
    "LEGOBRICK30": {
        code: "LEGOBRICK30",
        type: "percent",
        value: 0.3,
        minOrder: 1500000,
        maxDiscount: 9999999,
        desc: "Giảm 30% cho đơn từ 1.5tr"
    },
    "LEGOTOANSAN15": {
        code: "LEGOTOANSAN15",
        type: "percent",
        value: 0.15,
        minOrder: 1500000,
        maxDiscount: 500000,
        desc: "Giảm 15% tối đa 500k cho đơn từ 1.5tr"
    },
    "LEGOTECHNIC500": {
        code: "LEGOTECHNIC500",
        type: "fixed",
        value: 500000,
        minOrder: 2500000,
        maxDiscount: 500000,
        desc: "Giảm 500k cho đơn từ 2.5tr"
    },
    "LEGOKHAITRUONG": {
        code: "LEGOKHAITRUONG",
        type: "percent",
        value: 0.3,
        minOrder: 0,
        maxDiscount: 9999999,
        desc: "Giảm 30% toàn sàn"
    }
};

function addCart(name, price) {
    let trungSanPham = cart.find(item => item.name === name);
    
    // Tìm thông tin hình ảnh từ kho100SanPham
    let productData = kho100SanPham.find(p => p.name === name);
    let productImg = productData ? productData.img : "images/6c9a15ed-a2b8-4e39-bb83-cf2cc90abf59.png";
    
    if (trungSanPham) {
        trungSanPham.quantity = (trungSanPham.quantity || 1) + 1;
    } else {
        cart.push({ name: name, price: price, quantity: 1, img: productImg });
    }
    localStorage.setItem("vu_lego_cart", JSON.stringify(cart));
    updateCartUI();
    alert("Đã thêm '" + name + "' vào giỏ hàng thành công!");
}

function addCartWithImage(name, price, imgSrc) {
    let trungSanPham = cart.find(item => item.name === name);
    
    if (trungSanPham) {
        trungSanPham.quantity = (trungSanPham.quantity || 1) + 1;
    } else {
        cart.push({ name: name, price: price, quantity: 1, img: imgSrc });
    }
    localStorage.setItem("vu_lego_cart", JSON.stringify(cart));
    updateCartUI();
    alert("Đã thêm '" + name + "' vào giỏ hàng thành công!");
}

function deleteCartItem(index) {
    cart.splice(index, 1);
    localStorage.setItem("vu_lego_cart", JSON.stringify(cart));
    updateCartUI();
}

function increaseCartItem(index) {
    if (cart[index]) {
        cart[index].quantity = (cart[index].quantity || 1) + 1;
        localStorage.setItem("vu_lego_cart", JSON.stringify(cart));
        updateCartUI();
    }
}

function decreaseCartItem(index) {
    if (cart[index]) {
        cart[index].quantity = (cart[index].quantity || 1) - 1;
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        localStorage.setItem("vu_lego_cart", JSON.stringify(cart));
        updateCartUI();
    }
}

function setCartItemQuantity(index, value) {
    if (!cart[index]) return;

    const quantity = parseInt(value, 10);
    if (Number.isNaN(quantity) || quantity < 1) {
        cart[index].quantity = 1;
    } else {
        cart[index].quantity = quantity;
    }

    localStorage.setItem("vu_lego_cart", JSON.stringify(cart));
    updateCartUI();
}

function applyManualVoucher() {
    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) {
        alert("Vui lòng ĐĂNG NHẬP tài khoản trước khi áp dụng mã giảm giá!");
        if (window.location.pathname.includes('/taikhoan/')) {
            // Đang ở trang tài khoản
        } else if (window.location.pathname.includes('/khuyen%20mai/') || window.location.pathname.includes('/san%20pham/') || window.location.pathname.includes('/gioi%20thieu/') || window.location.pathname.includes('/lienhe/')) {
            window.location.href = "../taikhoan/taikhoan.html";
        } else {
            window.location.href = "taikhoan/taikhoan.html";
        }
        return;
    }

    const inputEl = document.getElementById("couponCodeInput");
    const msgEl = document.getElementById("voucherMessage");
    if (!inputEl) return;
    
    const code = inputEl.value.trim().toUpperCase();
    if (!code) {
        localStorage.removeItem("selectedVoucher");
        if (msgEl) {
            msgEl.className = "voucher-msg";
            msgEl.innerText = "Đã hủy áp dụng mã giảm giá.";
        }
        alert("Đã hủy áp dụng mã giảm giá.");
        updateCartUI();
        return;
    }
    
    const voucher = LIST_VOUCHERS[code];
    if (!voucher) {
        if (msgEl) {
            msgEl.className = "voucher-msg error";
            msgEl.innerText = "Mã giảm giá không tồn tại!";
        }
        alert("Mã giảm giá không hợp lệ hoặc đã hết hạn!");
        return;
    }
    
    let subtotal = cart.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);
    if (subtotal < voucher.minOrder) {
        if (msgEl) {
            msgEl.className = "voucher-msg error";
            msgEl.innerText = `Đơn hàng tối thiểu ${voucher.minOrder.toLocaleString('vi-VN')}đ để sử dụng mã này.`;
        }
        alert(`Đơn hàng của bạn chưa đạt giá trị tối thiểu ${voucher.minOrder.toLocaleString('vi-VN')}đ để sử dụng mã này!`);
        return;
    }
    
    localStorage.setItem("selectedVoucher", code);
    if (msgEl) {
        msgEl.className = "voucher-msg success";
        msgEl.innerText = `Áp dụng mã ${code} thành công! (${voucher.desc})`;
    }
    alert(`Áp dụng mã giảm giá [ ${code} ] thành công!`);
    updateCartUI();
}

function applyQuickVoucher(code) {
    const inputEl = document.getElementById("couponCodeInput");
    if (inputEl) {
        inputEl.value = code;
        applyManualVoucher();
    }
}

function updateCartUI() {
    let cartCountEl = document.getElementById("cartCount");
    if (cartCountEl) {
        let totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
        cartCountEl.innerHTML = totalItems;
    }

    let listHTML = "";
    let subtotal = 0;

    if (cart.length === 0) {
        listHTML = `<p style="text-align: center; color: #999; margin-top: 20px;">Giỏ hàng trống</p>`;
    } else {
        cart.forEach((item, index) => {
            let itemQuantity = item.quantity || 1;
            subtotal += item.price * itemQuantity;

            // Sử dụng hình ảnh từ cart item nếu có, nếu không tìm từ kho100SanPham
            let imgSrc = "images/6c9a15ed-a2b8-4e39-bb83-cf2cc90abf59.png";
            if (item.img) {
                imgSrc = getCorrectImgSrc(item.img);
            } else {
                // Fallback: tìm từ kho sản phẩm
                let productData = kho100SanPham.find(p => p.name === item.name);
                if (!productData) {
                    for (let slot in khoKhuyenMaiKhungGio) {
                        let found = khoKhuyenMaiKhungGio[slot].find(p => p.name === item.name);
                        if (found) {
                            let mainProduct = kho100SanPham.find(p => p.id === found.productId);
                            productData = mainProduct || found;
                            break;
                        }
                    }
                }
                if (productData && productData.img) {
                    imgSrc = getCorrectImgSrc(productData.img);
                }
            }

            listHTML += `
                <div class="cart-item-card">
                    <img src="${imgSrc}" class="cart-item-img" alt="${item.name}" onerror="this.onerror=null; this.src='https://placehold.co/100x100?text=LEGO';">
                    <div class="cart-item-details">
                        <h4 class="cart-item-title" title="${item.name}">${item.name}</h4>
                    </div>
                    <div class="cart-item-pricing-control">
                        <span class="cart-item-price">${(item.price * itemQuantity).toLocaleString('vi-VN')}đ</span>
                        <div class="quantity-control">
                            <button onclick="decreaseCartItem(${index})"><i class="fa-solid fa-minus"></i></button>
                            <input type="number" min="1" value="${itemQuantity}" class="cart-quantity-input" onchange="setCartItemQuantity(${index}, this.value)" style="width: 50px; text-align: center; border: 1px solid #ddd; border-radius: 6px; padding: 4px 6px; margin: 0;">
                            <button onclick="increaseCartItem(${index})"><i class="fa-solid fa-plus"></i></button>
                        </div>
                        <button class="delete-btn" onclick="deleteCartItem(${index})" title="Xóa sản phẩm">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </div>`;
        });
    }

    let cartItemsListEl = document.getElementById("cartItemsList");
    if (cartItemsListEl) cartItemsListEl.innerHTML = listHTML;

    let discount = 0;
    const currentUser = localStorage.getItem("currentUser");
    const activeVoucher = currentUser ? localStorage.getItem("selectedVoucher") : null;
    if (!currentUser && localStorage.getItem("selectedVoucher")) {
        localStorage.removeItem("selectedVoucher");
    }
    let voucherObj = null;
    
    if (activeVoucher && LIST_VOUCHERS[activeVoucher]) {
        voucherObj = LIST_VOUCHERS[activeVoucher];
        if (subtotal >= voucherObj.minOrder) {
            if (voucherObj.type === "percent") {
                discount = subtotal * voucherObj.value;
                if (discount > voucherObj.maxDiscount) {
                    discount = voucherObj.maxDiscount;
                }
            } else if (voucherObj.type === "fixed") {
                discount = voucherObj.value;
            }
        } else {
            localStorage.removeItem("selectedVoucher");
            discount = 0;
            voucherObj = null;
        }
    }

    let finalTotal = subtotal - discount;
    if (finalTotal < 0) finalTotal = 0;

    let subtotalEl = document.getElementById("cartSubtotal");
    if (subtotalEl) {
        subtotalEl.innerHTML = subtotal.toLocaleString('vi-VN') + "đ";
    }
    
    let discountLineEl = document.querySelector(".discount-line");
    if (discountLineEl) {
        if (discount > 0) {
            discountLineEl.style.display = "flex";
        } else {
            discountLineEl.style.display = "none";
        }
    }

    let activeVoucherCodeEl = document.getElementById("activeVoucherCode");
    if (activeVoucherCodeEl) {
        activeVoucherCodeEl.innerHTML = voucherObj ? voucherObj.code : "Không";
        if (voucherObj) {
            activeVoucherCodeEl.className = "";
        } else {
            activeVoucherCodeEl.className = "no-voucher";
        }
    }

    let discountPriceEl = document.getElementById("cartDiscountPrice");
    if (discountPriceEl) {
        discountPriceEl.innerHTML = discount > 0 ? `-${discount.toLocaleString('vi-VN')}đ` : "0đ";
        if (discount > 0) {
            discountPriceEl.className = "discount-value active";
        } else {
            discountPriceEl.className = "discount-value";
        }
    }

    let cartTotalPriceEl = document.getElementById("cartTotalPrice");
    if (cartTotalPriceEl) {
        cartTotalPriceEl.innerHTML = finalTotal.toLocaleString('vi-VN') + "đ";
    }

    let couponCodeInputEl = document.getElementById("couponCodeInput");
    if (couponCodeInputEl && voucherObj) {
        couponCodeInputEl.value = voucherObj.code;
    } else if (couponCodeInputEl && !voucherObj) {
        couponCodeInputEl.value = "";
    }
    
    let msgEl = document.getElementById("voucherMessage");
    if (msgEl) {
        if (voucherObj) {
            msgEl.className = "voucher-msg success";
            msgEl.innerText = `Áp dụng mã ${voucherObj.code} thành công! (${voucherObj.desc})`;
        } else {
            msgEl.innerText = "";
        }
    }
}

function toggleCartModal(show) {
    let modal = document.getElementById("cartModal");
    if (modal) {
        if (show) {
            modal.classList.add("show");
            modal.style.display = "flex";
        } else {
            modal.classList.remove("show");
            modal.style.display = "none";
        }
    }
}

function checkout() {
    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) {
        alert("Vui lòng ĐĂNG NHẬP tài khoản trước khi thực hiện thanh toán!");
        toggleCartModal(false);
        if (!document.getElementById("account-section")) {
            window.location.href = "taikhoan/taikhoan.html";
        } else {
            gotoAccount();
        }
        return;
    }

    if (cart.length === 0) {
        alert("Giỏ hàng của bạn đang trống!");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users"));
    let user = users[currentUser];

    let originalTotal = cart.reduce((total, item) => total + (item.price * (item.quantity || 1)), 0);
    let discount = 0;
    const activeVoucher = localStorage.getItem("selectedVoucher");
    let voucherDiscountText = "";

    if (activeVoucher && LIST_VOUCHERS[activeVoucher]) {
        let voucherObj = LIST_VOUCHERS[activeVoucher];
        if (originalTotal >= voucherObj.minOrder) {
            if (voucherObj.type === "percent") {
                discount = originalTotal * voucherObj.value;
                if (discount > voucherObj.maxDiscount) {
                    discount = voucherObj.maxDiscount;
                }
            } else if (voucherObj.type === "fixed") {
                discount = voucherObj.value;
            }
            voucherDiscountText = `\n- Áp dụng Voucher [${voucherObj.code}] giảm giá: -${discount.toLocaleString('vi-VN')}đ`;
        }
    }
    
    let finalTotal = originalTotal - discount;
    if (finalTotal < 0) finalTotal = 0;

    if (user.balance < finalTotal) {
        alert(`Thanh toán thất bại!\n\nTổng tiền đơn hàng: ${finalTotal.toLocaleString('vi-VN')}đ${voucherDiscountText}\nSố dư ví hiện tại: ${user.balance.toLocaleString('vi-VN')}đ\n\nVui lòng nạp thêm ít nhất ${(finalTotal - user.balance).toLocaleString('vi-VN')}đ vào ví!`);
        toggleCartModal(false);
        if(typeof openDepositModal === "function" && document.getElementById("depositModal")) {
            openDepositModal();
        } else {
            if (window.location.pathname.includes('/taikhoan/') || window.location.pathname.includes('/khuyen%20mai/') || window.location.pathname.includes('/san%20pham/') || window.location.pathname.includes('/gioi%20thieu/') || window.location.pathname.includes('/lienhe/')) {
                window.location.href = "../taikhoan/taikhoan.html?action=deposit";
            } else {
                window.location.href = "taikhoan/taikhoan.html?action=deposit";
            }
        }
        return;
    }

    if (confirm(`XÁC NHẬN THANH TOÁN ĐƠN HÀNG?\n\nTạm tính: ${originalTotal.toLocaleString('vi-VN')}đ${voucherDiscountText}\nSố tiền thực thanh toán từ Ví: ${finalTotal.toLocaleString('vi-VN')}đ`)) {
        user.balance -= finalTotal;
        const newOrderId = "#VU-LEGO-" + Math.floor(1000 + Math.random() * 9000);
        const itemNames = cart.map(i => `${i.quantity || 1}x ${i.name}`).join(", ");
        const voucherCodeUsed = activeVoucher && LIST_VOUCHERS[activeVoucher] ? activeVoucher : null;
        
        const newOrder = {
            id: newOrderId,
            item: itemNames,
            price: finalTotal,
            status: "📦 ĐANG CHUẨN BỊ HÀNG (ĐÃ THANH TOÁN VÍ BRICK)"
        };

        user.orders.unshift(newOrder);
        users[currentUser] = user;
        localStorage.setItem("users", JSON.stringify(users));

        if (voucherCodeUsed) {
            consumeUsedVoucher(voucherCodeUsed);
        }

        cart = [];
        localStorage.removeItem("vu_lego_cart");
        localStorage.removeItem("selectedVoucher");

        alert("🎉 Thanh toán thành công! Đơn hàng đã được lưu vào Lịch sử đơn hàng.");
        toggleCartModal(false);
        updateCartUI();
        if (document.getElementById("lblBalance")) loadDashboardData(currentUser);
    }
}

// Bắt sự kiện chọn voucher nhanh trực tiếp trên UI
document.addEventListener("click", function(e) {
    if(e.target && e.target.closest('.luxury-ticket')) {
        const h4El = e.target.closest('.luxury-ticket').querySelector('h4');
        if(h4El) {
            const voucherCode = h4El.innerText.trim();
            localStorage.setItem("selectedVoucher", voucherCode);
            alert(`Bạn đã chọn mã giảm giá [ ${voucherCode} ] (Giảm 30%). Hệ thống sẽ tự động áp dụng!`);
            updateCartUI();
        }
    }
});

// =========================================================================
// 6. THIẾT BỊ TÌM KIẾM THÔNG MINH CORNER-TO-CORNER
// =========================================================================
function getCurrentSearchQuery() {
    const params = new URLSearchParams(window.location.search);
    return params.get("search") ? params.get("search").trim().toLowerCase() : "";
}

function getProductsPageUrl(keyword) {
    const currentPath = window.location.pathname.replace(/\\/g, '/');
    const currentDir = currentPath.substring(0, currentPath.lastIndexOf('/'));
    const isInSubfolder = [
        '/taikhoan',
        '/khuyen%20mai',
        '/khuyen_mai',
        '/khuyen-mai',
        '/san%20pham',
        '/san_pham',
        '/san-pham',
        '/gioi%20thieu',
        '/gioi_thieu',
        '/gioi-thieu',
        '/lienhe'
    ].some(segment => currentDir.toLowerCase().includes(segment));

    const targetPath = isInSubfolder ? "../san%20pham/sanpham.html" : "san%20pham/sanpham.html";
    const url = new URL(targetPath, window.location.href);
    if (keyword) {
        url.searchParams.set("search", keyword);
    }
    return url.toString();
}

function getActiveCategoryName() {
    const activeTab = document.querySelector('.tab-item.active');
    if (!activeTab) return 'All';

    const tabText = activeTab.textContent.trim();
    const tabMap = {
        '🎯 Tất Cả': 'All',
        '🏎️ LEGO Technic': 'Technic',
        '🚀 Star Wars & Marvel': 'Star Wars',
        '🏰 Harry Potter': 'Harry Potter',
        '🏢 LEGO City': 'City'
    };

    return tabMap[tabText] || 'All';
}

function searchProduct() {
    let keyword = document.getElementById("searchInput") ? document.getElementById("searchInput").value.trim().toLowerCase() : "";
    if (keyword === "") {
        alert("Vui lòng nhập tên sản phẩm LEGO cần tìm!");
        return;
    }

    const isProductsPage = window.location.pathname.toLowerCase().includes('/san%20pham/') ||
        window.location.pathname.toLowerCase().includes('/san_pham/') ||
        window.location.pathname.toLowerCase().includes('/san-pham/') ||
        window.location.pathname.toLowerCase().endsWith('/sanpham.html');

    if (!isProductsPage) {
        window.location.href = getProductsPageUrl(keyword);
        return;
    }

    const url = new URL(window.location.href);
    url.searchParams.set('search', keyword);
    window.history.replaceState({}, '', url.toString());

    if (document.getElementById("searchInput")) {
        document.getElementById("searchInput").value = keyword;
    }

    renderProductsByTab(getActiveCategoryName(), keyword);
    const section = document.getElementById("products-section");
    if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
}

function handleSearchKeyPress(event) {
    if (event.key === "Enter") searchProduct();
}

// =========================================================================
// 7. ĐIỀU HƯỚNG CUỘN TRANG & NÚT BACK TO TOP (MƯỢT MÀ KHÔNG LỖI)
// =========================================================================
function goShop() {
    let shopSection = document.getElementById("starwars") || document.getElementById("productsGrid");
    if (shopSection) shopSection.scrollIntoView({ behavior: "smooth" });
}

function gotoAccount() {
    let accountSection = document.getElementById("account-section");
    if (accountSection) accountSection.scrollIntoView({ behavior: "smooth" });
}

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
}

window.onscroll = function() {
    const backToTopBtn = document.getElementById("backToTopBtn");
    if (backToTopBtn) {
        if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
            backToTopBtn.classList.add("show");
            backToTopBtn.style.display = "flex"; 
        } else {
            backToTopBtn.classList.remove("show");
            backToTopBtn.style.display = "none";
        }
    }
};

// =========================================================================
// 8. CHATBOT TỰ ĐỘNG CHĂM SÓC KHÁCH HÀNG 24/7
// =========================================================================
function toggleChatbot(isOpen) {
    const chatBox = document.getElementById('chatBox');
    const badge = document.querySelector('.chat-badge');
    
    if (chatBox) {
        if (isOpen) {
            chatBox.classList.add('open');
            chatBox.style.display = 'flex';
            if (badge) badge.style.display = 'none'; 
        } else {
            chatBox.classList.remove('open');
            chatBox.style.display = 'none';
        }
    }
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter') sendChatMessage();
}

function sendChatMessage() {
    const input = document.getElementById('chatInput');
    if (!input) return;
    const messageText = input.value.trim();
    if (messageText === '') return;

    appendMessage(messageText, 'user-msg');
    input.value = ''; 
    scrollToBottomChat();

    setTimeout(() => {
        const botResponse = generateBotReply(messageText);
        appendMessage(botResponse, 'bot-msg');
        scrollToBottomChat();
    }, 600);
}

function appendMessage(text, className) {
    const chatContent = document.getElementById('chatContent');
    if (chatContent) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${className}`;
        
        if(className === 'user-msg') {
            messageDiv.style.textAlign = 'right';
            messageDiv.style.background = '#000000';
            messageDiv.style.padding = '8px 12px';
            messageDiv.style.borderRadius = '8px';
            messageDiv.style.marginBottom = '8px';
            messageDiv.style.alignSelf = 'flex-end';
        }
        
        messageDiv.innerText = text;
        chatContent.appendChild(messageDiv);
    }
}

function scrollToBottomChat() {
    const chatContent = document.getElementById('chatContent');
    if (chatContent) chatContent.scrollTop = chatContent.scrollHeight;
}

function generateBotReply(userText) {
    const text = userText.toLowerCase();
    if (text.includes('chao') || text.includes('hi') || text.includes('hello')) return "Chào bạn! Chúc bạn một ngày tốt lành. Bạn đang quan tâm đến dòng sản phẩm LEGO nào thế ạ?";
    if (text.includes('ship') || text.includes('van chuyen') || text.includes('giao hang')) return "Vu Lego miễn phí vận chuyển toàn quốc cho đơn hàng từ 2.000.000đ đó ạ!";
    if (text.includes('chinh hang') || text.includes('fake') || text.includes('auth')) return "Toàn bộ sản phẩm tại Vu Lego đều nhập khẩu chính hãng 100% nguyên Seal Box. Shop cam kết đền tiền 200% nếu phát hiện hàng giả!";
    if (text.includes('gia') || text.includes('bao nhieu') || text.includes('khuyen mai')) return "Hiện tại shop đang có chương trình Khai Trương giảm đến 30% cho dòng LEGO Technic. Bạn xem chi tiết ở mục 'Khuyến Mãi' nhé.";
    if (text.includes('dia chi') || text.includes('cua hang') || text.includes('o dau')) return "Shop có cửa hàng tại địa chỉ: 89 Trần Văn Hoàng, Q. Tân Bình, TP. Hồ Chí Minh. Hotline: 0792.094.715.";
    return "Cảm ơn bạn đã nhắn tin! Yêu cầu hỗ trợ đã được ghi nhận. Nhân viên sẽ liên hệ lại qua hotline 0792.094.715 sớm nhất.";
}

// =========================================================================
// 9. CƠ SỞ DỮ LIỆU KHO HÀNG & PHÂN TÁCH CÁC TAB DANH MỤC
// =========================================================================
const kho100SanPham = [
    {
        id: 1,
        name: "LEGO Technic 42143 Ferrari Daytona SP3 Siêu Xe Thể Thao",
        priceOld: 12500000,
        price: 9990000,
        // Đảm bảo file này nằm trực tiếp trong thư mục images ngoài cùng
        img: "../images/image1.jpg", 
        tag: "LIMITED",
        category: "Technic"
    },
    {
        id: 2,
        name: "LEGO Technic 42115 Lamborghini Sián FKP 37 Đẳng Cấp",
        priceOld: 11500000,
        price: 8850000,
        img: "../images/image2.jpg", 
        tag: "HOT",
        category: "Technic"
    },
    {
        id: 3,
        name: "LEGO Technic 42151 Bugatti Bolide Siêu Xe Đua Tốc Độ",
        priceOld: 1590000,
        price: 1290000,
        img: "../images/image3.jpg", 
        tag: "SALE",
        category: "Technic"
    },
    {
        id: 4,
        name: "LEGO Technic 42156 Peugeot 9X8 24H Le Mans Hybrid Hypercar",
        priceOld: 5990000,
        price: 4990000,
        img: "../images/image4.jpg",
        tag: "NEW",
        category: "Technic"
    },
    {
        id: 5,
        name: "LEGO Technic 42165 Mercedes-AMG F1 W14 E Performance Pull-Back",
        priceOld: 790000,
        price: 650000,
        img: "../images/image5.jpg",
        tag: "",
        category: "Technic"
    },

    // 🚀 DÒNG 2: LEGO STAR WARS & MARVEL (5 Sản phẩm)
    {
        id: 6,
        name: "LEGO Star Wars 75375 Boba Fett's Phi thuyền Slave 1",
        priceOld: 25900000,
        price: 21900000,
        img: "../images/image6.jpg", 
        tag: "LIMITED",
        category: "Star Wars"
    },
    {
        id: 7,
        name: "LEGO Star Wars 75355 X-Wing Starfighter Mô Hình Trưng Bày UCS",
        priceOld: 6990000,
        price: 5890000,
        img: "../images/image7.jpg", 
        tag: "HOT",
        category: "Star Wars"
    },
    {
        id: 8,
        name: "LEGO Marvel 76261 Người Nhện Spider-Man Trận Chiến Cuối Cùng",
        priceOld: 3120000,
        price: 2690000,
        img: "images/images.jpg", 
        tag: "NEW",
        category: "Star Wars"
    },
    {
        id: 9,
        name: "LEGO Star Wars 75347 TIE Bomber Phi Thuyền Oanh Tạc Imperial",
        priceOld: 1990000,
        price: 1590000,
        img: "../images/image9.jpg",
        tag: "SALE",
        category: "Star Wars"
    },
    {
        id: 10,
        name: "LEGO Marvel 76215 Chiến Chiến Binh Báo Đen Black Panther Bust",
        priceOld: 9990000,
        price: 7990000,
        img: "../images/image10.jpg",
        tag: "LIMITED",
        category: "Star Wars"
    },

    // 🏰 DÒNG 3: LEGO HARRY POTTER & ICONS (5 Sản phẩm)
    {
        id: 11,
        name: "LEGO Harry Potter 76407 Lều Hét và Cây liễu roi trường Hogwarts",
        priceOld: 13500000,
        price: 10990000,
        img: "../images/image11.jpg", 
        tag: "HOT",
        category: "Harry Potter"
    },
    {
        id: 12,
        name: "LEGO Creator Expert 10253 Big Ben London Landmark",
        priceOld: 5150000,
        price: 4450000,
        img: "../images/image12.jpg", 
        tag: "LIMITED",
        category: "Harry Potter"
    },
    {
        id: 13,
        name: "LEGO Harry Potter 76417 Ngân Hàng Phù Thủy Gringotts Wizarding Bank",
        priceOld: 12900000,
        price: 10500000,
        img: "../images/image13.jpg",
        tag: "NEW",
        category: "Harry Potter"
    },
    {
        id: 14,
        name: "LEGO Icons 10316 Chúa Tể Những Chiếc Nhẫn: Thung Lũng Rivendell",
        priceOld: 14500000,
        price: 12800000,
        img: "../images/image14.jpg",
        tag: "HOT",
        category: "Harry Potter"
    },
    {
        id: 15,
        name: "LEGO Harry Potter 76391 Biểu Tượng Hogwarts Hogwarts Icons",
        priceOld: 7990000,
        price: 6390000,
        img: "../images/image15.jpg",
        tag: "SALE",
        category: "Harry Potter"
    },

    // 🏢 DÒNG 4: LEGO CITY (5 Sản phẩm)
    {
        id: 16,
        name: "LEGO City 60350 Trạm Nghiên Cứu Mặt Trăng Không Gian NASA",
        priceOld: 2990000,
        price: 2290000,
        img: "../images/image16.jpg", 
        tag: "SALE",
        category: "City"
    },
    {
        id: 17,
        name: "LEGO City 60337 Tàu Lửa Tốc Hành Express Passenger Train",
        priceOld: 4990000,
        price: 3990000,
        img: "../images/image17.jpg",
        tag: "HOT",
        category: "City"
    },
    {
        id: 18,
        name: "LEGO City 60371 Trụ Sở Xe Khẩn Cấp Trung Tâm Cứu Hộ & Cảnh Sát",
        priceOld: 1990000,
        price: 1590000,
        img: "../images/image18.jpg",
        tag: "NEW",
        category: "City"
    },
    {
        id: 19,
        name: "LEGO City 60366 Trung Tâm Thể Thao Trượt Tuyết Mùa Đông",
        priceOld: 3290000,
        price: 2650000,
        img: "../images/image19.jpg",
        tag: "SALE",
        category: "City"
    },
    {
        id: 20,
        name: "LEGO City 60316 Đồn Cảnh Sát Trung Tâm Thành Phố",
        priceOld: 1790000,
        price: 1390000,
        img: "../images/image20.jpg",
        tag: "",
        category: "City"
    }
];

function escapeForJsString(value) {
    return String(value)
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "\\'")
        .replace(/"/g, '\\"');
}

function renderProductsByTab(categoryName, searchTerm = getCurrentSearchQuery()) {
    const gridContainer = document.getElementById("productsGrid");
    if (!gridContainer) return;

    const sanPhamThoaDieuKien = (categoryName === 'All' ? kho100SanPham : kho100SanPham.filter(item => item.category === categoryName))
        .filter(item => !searchTerm || item.name.toLowerCase().includes(searchTerm));
    let htmlContent = "";

    if (sanPhamThoaDieuKien.length === 0) {
        gridContainer.innerHTML = `<div style="grid-column: 1 / -1; padding: 30px; text-align: center; color: #64748b; background: #fff; border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.06);">Không tìm thấy sản phẩm nào phù hợp với từ khóa "${searchTerm}".</div>`;
        return;
    }

    sanPhamThoaDieuKien.forEach(product => {
        let badgeHTML = "";
        if (product.tag !== "") {
            let badgeClass = product.tag === "SALE" ? "badge-sale" : (product.tag === "LIMITED" ? "badge-limited" : "badge-hot");
            badgeHTML = `<span class="badge ${badgeClass}">${product.tag}</span>`;
        }
        let phanTramGiam = Math.round(((product.priceOld - product.price) / product.priceOld) * 100);

        // Chuẩn hóa đường dẫn ảnh tương đối khi chạy đa cấp thư mục
        let currentImgSrc = getCorrectImgSrc(product.img);

        htmlContent += `
            <div class="card-professional">
                <div class="card-img-wrap">
                    ${badgeHTML}
                    <span class="badge-discount">-${phanTramGiam}%</span>
                    <img src="${currentImgSrc}" alt="${product.name}" loading="lazy" onerror="this.onerror=null; this.src='https://placehold.co/300x300?text=LEGO+IMAGE';">
                </div>
                <div class="card-info-wrap">
                    <span class="product-cate-tag">${product.category}</span>
                    <h3 class="product-title-text" title="${product.name}">${product.name}</h3>
                    <div class="product-price-box">
                        <span class="price-insider">${product.price.toLocaleString('vi-VN')}đ</span>
                        <span class="price-outsider">${product.priceOld.toLocaleString('vi-VN')}đ</span>
                    </div>
                    <button class="add-to-cart-professional-btn" onclick="addCart('${escapeForJsString(product.name)}', ${product.price})">
                        <i class="fa-solid fa-cart-shopping"></i> THÊM VÀO GIỎ
                    </button>
                </div>
            </div>`;
    });
    gridContainer.innerHTML = htmlContent;

    if (searchTerm) {
        const section = document.getElementById("products-section");
        if (section) {
            section.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }
}

function switchTab(categoryName) {
    const tabs = document.querySelectorAll(".tab-item");
    tabs.forEach(tab => tab.classList.remove("active"));
    if (window.event && window.event.currentTarget) {
        window.event.currentTarget.classList.add("active");
    }
    renderProductsByTab(categoryName, getCurrentSearchQuery());
}

// =========================================================================
// 10. ĐIỀU KHIỂN ĐỔI KHUYẾN MÃI THEO GIỜ & THEO THỨ TRONG TUẦN
// =========================================================================
const khoKhuyenMaiKhungGio = {
    'now': [
        { id: 201, productId: 3, name: "LEGO Technic 42151 Bugatti Bolide Siêu Xe Đua Tốc Độ", category: "Technic" },
        { id: 202, productId: 16, name: "LEGO City 60350 Trạm Nghiên Cứu Mặt Trăng Không Gian NASA", category: "City" }
    ],
    'next1': [
        { id: 203, productId: 13, name: "LEGO Harry Potter 76417 Ngân Hàng Phù Thủy Gringotts Wizarding Bank", category: "Harry Potter" },
        { id: 204, productId: 7, name: "LEGO Star Wars 75355 X-Wing Starfighter Mô Hình Trưng Bày UCS", category: "Star Wars" },
        { id: 209, productId: 1, name: "LEGO Technic 42143 Ferrari Daytona SP3 Siêu Xe Thể Thao", category: "Technic" },
        { id: 210, productId: 16, name: "LEGO City 60350 Trạm Nghiên Cứu Mặt Trăng Không Gian NASA", category: "City" }
    ],
    'next2': [
        { id: 205, productId: 4, name: "LEGO Technic 42156 Peugeot 9X8 24H Le Mans Hybrid Hypercar", category: "Technic" },
        { id: 206, productId: 17, name: "LEGO City 60337 Tàu Lửa Tốc Hành Express Passenger Train", category: "City" },
        { id: 207, productId: 15, name: "LEGO Harry Potter 76391 Biểu Tượng Hogwarts Hogwarts Icons", category: "Harry Potter" },
        { id: 208, productId: 9, name: "LEGO Star Wars 75347 TIE Bomber Phi Thuyền Oanh Tạc Imperial", category: "Star Wars" },
        { id: 211, productId: 11, name: "LEGO Harry Potter 76407 Lều Hét và Cây liễu roi trường Hogwarts", category: "Harry Potter" },
        { id: 212, productId: 2, name: "LEGO Technic 42115 Lamborghini Sián FKP 37 Đẳng Cấp", category: "Technic" }
    ]
};

const tenNgayKhuyenMai = {
    0: ["Technic", "City"],
    1: ["Technic", "City"],
    2: ["Harry Potter", "Star Wars"],
    3: ["Star Wars", "City"],
    4: ["City", "Technic"],
    5: ["Harry Potter", "Technic"],
    6: ["Star Wars", "Harry Potter"]
};

function getAllowedCategoriesForToday() {
    const today = new Date().getDay();
    return tenNgayKhuyenMai[today] || tenNgayKhuyenMai[1];
}

function getPromotedProductsForSlot(slotName) {
    const allowedCategories = getAllowedCategoriesForToday();
    const products = (khoKhuyenMaiKhungGio[slotName] || []).filter(item => allowedCategories.includes(item.category));
    const limitBySlot = { now: 2, next1: 3, next2: 4 };
    return products.slice(0, limitBySlot[slotName] || products.length);
}

function renderMegaPromo(slotName) {
    const grid = document.getElementById("megaPromoGrid");
    if (!grid) return;

    let htmlContent = "";
    let danhSachDeal = getPromotedProductsForSlot(slotName);
    const now = new Date();
    const isPromoOpen = now.getHours() >= 9;

    danhSachDeal.forEach(p => {
        const product = kho100SanPham.find(item => item.id === p.productId);
        const displayName = p.name || (product ? product.name : 'Sản phẩm giảm giá');
        const displayCategory = p.category || (product ? product.category : '');
        const displayPriceOld = product ? product.priceOld : 0;
        const displayImg = product ? product.img : '';

        if (!product) return;

        let phanTramGiam = 40;
        const displayPrice = Math.round(displayPriceOld * (100 - phanTramGiam) / 100);
        let nutHanhDong = "";

        if (slotName === 'now') {
            if (isPromoOpen) {
                nutHanhDong = `<button class="add-to-cart-btn" onclick="addCart('${escapeForJsString(displayName)}', ${displayPrice})"><i class="fa-solid fa-bolt"></i> SĂN NGAY</button>`;
            } else {
                nutHanhDong = `<button class="add-to-cart-btn" style="background:#555; color:#aaa; cursor:not-allowed;" disabled><i class="fa-solid fa-clock"></i> ĐỢI ĐẾN 09:00</button>`;
            }
        } else {
            nutHanhDong = `<button class="add-to-cart-btn" style="background:#555; color:#aaa; cursor:not-allowed;" disabled><i class="fa-solid fa-clock"></i> CHỜ ĐẾN GIỜ</button>`;
        }

        let currentImgSrc = getCorrectImgSrc(displayImg);

        htmlContent += `
            <div class="card animate-fade">
                <div class="card-img">
                    <span class="badge badge-hot">GIẢM ${phanTramGiam}%</span>
                    <img src="${currentImgSrc}" alt="${displayName}">
                </div>
                <div class="card-info">
                    <span class="category">${displayCategory}</span>
                    <h3>${displayName}</h3>
                    <div class="card-price">
                        <span class="price-old" style="text-decoration: line-through; color: #94a3b8; font-size: 14px; display: block; margin-bottom: 2px;">${displayPriceOld.toLocaleString('vi-VN')}đ</span>
                        <span class="price-current">${displayPrice.toLocaleString('vi-VN')}đ</span>
                    </div>
                    ${nutHanhDong}
                </div>
            </div>`;
    });
    grid.innerHTML = htmlContent;
}

function switchTimeSlot(elementElement, slotKey) {
    const m_slots = document.querySelectorAll(".slot-item");
    m_slots.forEach(s => s.classList.remove("active"));
    elementElement.classList.add("active");
    renderMegaPromo(slotKey);
}

function hienThiKhuyenMaiTheoNgayHomNay() {
    const dongThongBaoNgay = document.getElementById("currentDayTitle");
    if (!dongThongBaoNgay) return;

    const homNayLaThuMay = new Date().getDay();
    const tenCacNgayTrongTuan = [
        "CHỦ NHẬT - DEAL LEGO TECHNIC & CITY GIẢM SỐC",
        "THỨ 2 - GIẢM GIÁ LEGO TECHNIC & CITY",
        "THỨ 3 - ƯU ĐÃI LEGO HARRY POTTER & STAR WARS",
        "THỨ 4 - SĂN SALE LEGO STAR WARS & CITY",
        "THỨ 5 - DEAL LEGO CITY & TECHNIC",
        "THỨ 6 - GIẢM GIÁ LEGO HARRY POTTER & TECHNIC",
        "THỨ 7 - DEAL HOT LEGO STAR WARS & HARRY POTTER"
    ];
    dongThongBaoNgay.innerText = tenCacNgayTrongTuan[homNayLaThuMay];
}

function collectVoucher(btn) {
    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) {
        alert("Vui lòng ĐĂNG NHẬP tài khoản để nhận và lưu mã giảm giá vào Kho ưu đãi!");
        if (window.location.pathname.includes('/taikhoan/')) {
            // Đã ở trang tài khoản rồi
        } else if (window.location.pathname.includes('/khuyen%20mai/') || window.location.pathname.includes('/san%20pham/') || window.location.pathname.includes('/gioi%20thieu/') || window.location.pathname.includes('/lienhe/')) {
            window.location.href = "../taikhoan/taikhoan.html";
        } else {
            window.location.href = "taikhoan/taikhoan.html";
        }
        return;
    }

    const code = btn.getAttribute("data-code");
    if (!code) return;

    // Lưu mã giảm giá vào hồ sơ cá nhân của người dùng hiện tại
    const users = JSON.parse(localStorage.getItem("users")) || {};
    const user = users[currentUser];
    if (user) {
        if (!user.claimedVouchers) {
            user.claimedVouchers = [];
        }
        if (!user.claimedVouchers.includes(code)) {
            user.claimedVouchers.push(code);
            users[currentUser] = user;
            localStorage.setItem("users", JSON.stringify(users));
        }
    }

    navigator.clipboard.writeText(code).then(() => {
        btn.innerText = "ĐÃ NHẬN ✔";
        btn.style.backgroundColor = "#00cc44";
        btn.style.color = "#fff";
        btn.disabled = true;
        
        localStorage.setItem("selectedVoucher", code);
        const inputEl = document.getElementById("couponCodeInput");
        if (inputEl) {
            inputEl.value = code;
        }
        alert(`Chúc mừng! Bạn đã nhận voucher thành công vào Kho ưu đãi và tự động áp dụng mã: ${code}`);
        updateCartUI();
    }).catch(err => {
        localStorage.setItem("selectedVoucher", code);
        const inputEl = document.getElementById("couponCodeInput");
        if (inputEl) {
            inputEl.value = code;
        }
        alert(`Nhận voucher thành công vào Kho ưu đãi và tự động áp dụng mã: ${code}`);
        updateCartUI();
    });
}

// =========================================================================
// 11. PHÂN CHIA TAB LIÊN HỆ & GÓP Ý FORM 
// =========================================================================
function switchContactTab(type) {
    const tabs = document.querySelectorAll('.tab-btn');
    if (tabs.length < 2) return;
    
    tabs.forEach(tab => tab.classList.remove('active'));
    
    const messageLabel = document.getElementById('messageLabel');
    const formType = document.getElementById('formType');

    if (type === 'lien-he') {
        tabs[0].classList.add('active');
        if (messageLabel) messageLabel.innerText = 'Nội dung yêu cầu tư vấn *';
        if (formType) formType.value = 'lien-he';
    } else {
        tabs[1].classList.add('active');
        if (messageLabel) messageLabel.innerText = 'Ý kiến đóng góp ý kiến *';
        if (formType) formType.value = 'dong-gop';
    }
}

function handleFeedbackSubmit(event) {
    event.preventDefault(); 
    let name = document.getElementById("fb-name") ? document.getElementById("fb-name").value : "Khách hàng";
    let topic = document.getElementById("fb-topic") ? document.getElementById("fb-topic").value : "Góp ý";
    
    alert("Cảm ơn anh/chị '" + name + "'! Ý kiến về việc '" + topic + "' đã được gửi tới Ban quản trị VU LEGO Shop.");
    if(document.getElementById("feedbackForm")) document.getElementById("feedbackForm").reset();
}
function toggleDropdownMenu() {
    const dropdown = document.getElementById("accountDropdown");
    if (dropdown) dropdown.classList.toggle("show");
}

// Click ra vùng trống bất kỳ ngoài menu thì tự động thu dropdown lại
window.addEventListener("click", function(e) {
    const toggleBtn = document.querySelector(".user-profile-toggle");
    const dropdown = document.getElementById("accountDropdown");
    if (dropdown && !dropdown.contains(e.target) && toggleBtn && !toggleBtn.contains(e.target)) {
        dropdown.classList.remove("show");
    }
});
// Thêm hàm click đóng/mở menu thả xuống ở góc trên
function toggleDropdownMenu() {
    const dropdown = document.getElementById("accountDropdown");
    if (dropdown) {
        dropdown.classList.toggle("show");
    }
}

// Click ra ngoài menu thả xuống thì tự động đóng lại (Chuẩn UX)
window.addEventListener("click", function(e) {
    const toggleBtn = document.querySelector(".user-profile-toggle");
    const dropdown = document.getElementById("accountDropdown");
    if (dropdown && !dropdown.contains(e.target) && toggleBtn && !toggleBtn.contains(e.target)) {
        dropdown.classList.remove("show");
    }
});

// Cập nhật lại hàm kiểm tra đăng nhập có sẵn trong code của bạn
function checkLoginStatus() {
    const currentUser = localStorage.getItem("currentUser");

    // 1. Khai báo các vùng chọn trên Header (Góc trên)
    const guestZone = document.getElementById("header-guest-zone");
    const userZone = document.getElementById("header-user-zone");
    const headerName = document.getElementById("header-username-display");

    // 2. Khai báo các vùng chọn ở thân trang (Phần dưới)
    // Bạn kiểm tra xem ID/Class phần thông tin cá nhân dưới của bạn là gì, ở đây mình quét các trường hợp phổ biến:
    const dashboardContainer = document.getElementById("dashboardContainer") || document.querySelector(".account-container") || document.querySelector(".my-account-section");
    const authContainer = document.getElementById("authContainer") || document.querySelector(".auth-container") || document.getElementById("account-section");

    if (currentUser) {
        // ================= TRẠNG THÁI: ĐÃ ĐĂNG NHẬP =================
        // Trên Header: Hiện avatar, ẩn nút Đăng Nhập
        if (guestZone) guestZone.style.display = "none";
        if (userZone) userZone.style.display = "flex";

        // Lấy tên thật hiển thị lên góc trên
        const users = JSON.parse(localStorage.getItem("users")) || {};
        const userObj = users[currentUser];
        if (headerName && userObj) {
            headerName.innerText = userObj.fullName || currentUser; 
        }

        // Dưới thân trang: HIỆN thông tin cá nhân, ẨN form đăng nhập
        if (dashboardContainer) dashboardContainer.style.display = "flex"; 
        if (authContainer) authContainer.style.display = "none";

        // Chạy hàm đổ dữ liệu đơn hàng (nếu có)
        if (typeof loadDashboardData === "function") {
            loadDashboardData(currentUser);
        }
        
    } else {
        // ================= TRẠNG THÁI: ĐÃ ĐĂNG XUẤT / CHƯA ĐĂNG NHẬP =================
        // Trên Header: Hiện lại nút Đăng Nhập, ẩn avatar đi
        if (guestZone) guestZone.style.display = "flex";
        if (userZone) userZone.style.display = "none";

        // Dưới thân trang: ẨN sạch thông tin cá nhân, HIỆN lại form đăng nhập trống
        if (dashboardContainer) dashboardContainer.style.display = "none"; 
        if (authContainer) authContainer.style.display = "flex"; // hoặc "block" tùy giao diện của bạn
        
        // Xóa sạch chữ tên cũ trên header cho an toàn
        if (headerName) headerName.innerText = "";
    }
}

// Đảm bảo cứ mở trang hoặc ép tải lại là giao diện đồng bộ ngay
window.addEventListener("DOMContentLoaded", checkLoginStatus);
// Hàm tự động kiểm tra tham số URL và mở Tab tương ứng khi tải trang
function checkUrlParameterAndSwitchTab() {
    // Chỉ chạy logic này nếu đang đứng ở trang tài khoản (có tồn tại hàm switchTab hoặc changePanel)
    if (window.location.href.includes("taikhoan.html")) {
        
        // 1. Lấy tham số từ URL (ví dụ: ?tab=orders)
        const urlParams = new URLSearchParams(window.location.search);
        const tabName = urlParams.get('tab'); // Sẽ lấy được chữ 'profile' hoặc 'orders'

        if (tabName) {
            // Nếu có đăng nhập mới cho chuyển tab trực tiếp
            const currentUser = localStorage.getItem("currentUser");
            if (currentUser) {
                
                // Căn cứ vào cấu trúc hàm chuyển Panel/Tab trong trang tài khoản của bạn để gọi:
                if (tabName === 'profile') {
                    // Nếu trang tài khoản dùng hàm changePanel(chỉ mục, tên_tab) của bạn:
                    if (typeof changePanel === "function") changePanel(0, 'profile');
                    // Hoặc nếu dùng hàm switchTab:
                    if (typeof switchTab === "function") switchTab('profile');
                    
                } else if (tabName === 'orders') {
                    if (typeof changePanel === "function") changePanel(1, 'orders');
                    if (typeof switchTab === "function") switchTab('orders');
                }
                
            }
        }
    }
}

// Lắng nghe sự kiện trang tải xong để quét tham số URL liền
window.addEventListener("DOMContentLoaded", checkUrlParameterAndSwitchTab);
let currentSlideIndex = 0;

function showSlide(index) {
    const slides = document.querySelectorAll(".banner-slider .slide");
    if (slides.length === 0) return; // Nếu không có slide nào (ở trang con) thì thoát để tránh lỗi

    // Nếu vượt quá số slide thì quay lại slide đầu
    if (index >= slides.length) { currentSlideIndex = 0; }
    // Nếu nhỏ hơn 0 thì nhảy tới slide cuối cùng
    else if (index < 0) { currentSlideIndex = slides.length - 1; }
    else { currentSlideIndex = index; }

    // Ẩn tất cả các slide cũ
    slides.forEach(slide => slide.classList.remove("active"));
    
    // Hiển thị slide hiện tại
    slides[currentSlideIndex].classList.add("active");
}

function changeSlide(direction) {
    showSlide(currentSlideIndex + direction);
}

// Tự động chuyển slide sau mỗi 5 giây cho sinh động giống web lớn
setInterval(function() {
    changeSlide(1);
}, 5000);
// ==========================================

// 1. ĐẾM NGƯỢC FLASH SALE THỜI GIAN THỰC (2026)

// ==========================================

function getMonthlyPromoWindow() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const start = new Date(year, month, 1, 0, 0, 0, 0);
    const end = new Date(year, month, 15, 23, 59, 59, 999);
    return { start, end };
}

function getNextPromoWindowStart() {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1;
    const nextYear = currentMonth === 11 ? currentYear + 1 : currentYear;
    return new Date(nextYear, nextMonth, 1, 0, 0, 0, 0);
}

function runCountdown() {
    const now = new Date();
    const { start, end } = getMonthlyPromoWindow();
    const isActiveWindow = now >= start && now <= end;

    const currentTarget = end;
    const nextTarget = getNextPromoWindowStart();

    const currentDistance = Math.max(0, currentTarget - now);
    const nextDistance = Math.max(0, nextTarget - now);

    const formatDistance = (distance) => {
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        return { days, hours, minutes, seconds };
    };

    const currentTime = formatDistance(currentDistance);
    const nextTime = formatDistance(nextDistance);

    if (document.getElementById("m-days")) {
        document.getElementById("m-days").innerText = currentTime.days < 10 ? "0" + currentTime.days : currentTime.days;
        document.getElementById("m-hours").innerText = currentTime.hours < 10 ? "0" + currentTime.hours : currentTime.hours;
        document.getElementById("m-minutes").innerText = currentTime.minutes < 10 ? "0" + currentTime.minutes : currentTime.minutes;
        document.getElementById("m-seconds").innerText = currentTime.seconds < 10 ? "0" + currentTime.seconds : currentTime.seconds;
    }

    if (document.getElementById("s-days")) {
        document.getElementById("s-days").innerText = nextTime.days < 10 ? "0" + nextTime.days : nextTime.days;
        document.getElementById("s-hours").innerText = nextTime.hours < 10 ? "0" + nextTime.hours : nextTime.hours;
        document.getElementById("s-minutes").innerText = nextTime.minutes < 10 ? "0" + nextTime.minutes : nextTime.minutes;
        document.getElementById("s-seconds").innerText = nextTime.seconds < 10 ? "0" + nextTime.seconds : nextTime.seconds;
    }

    if (document.getElementById("promoStatusText")) {
        document.getElementById("promoStatusText").innerText = isActiveWindow
            ? "Khuyến mãi đang diễn ra"
            : "Khuyến mãi sẽ bắt đầu vào ngày 1 tháng tới";
    }

    if (document.getElementById("promoNextStatusText")) {
        document.getElementById("promoNextStatusText").innerText = isActiveWindow
            ? "Đếm ngược sự kiện khuyến mãi mới"
            : "khuyến mãi tiếp theo sẽ mở ngay khi tháng mới bắt đầu";
    }
}
setInterval(runCountdown, 1000);
// Khởi chạy khi tải trang xong



// Bật tắt Modal Giỏ hàng công khai

function toggleCartModal(show) {
    let modal = document.getElementById("cartModal");
    if (modal) {
        if (show) {
            modal.classList.add("show");
            modal.style.display = "flex";
        } else {
            modal.classList.remove("show");
            modal.style.display = "none";
        }
    }
}
function switchContactTab(type) {
    const tabs = document.querySelectorAll('.tab-btn');
    if (tabs.length < 2) return;
    tabs.forEach(tab => tab.classList.remove('active'));
    const messageLabel = document.getElementById('messageLabel');
    const formType = document.getElementById('formType');
    if (type === 'lien-he') {
        tabs[0].classList.add('active');
        if (messageLabel) messageLabel.innerText = 'Nội dung yêu cầu tư vấn *';
        if (formType) formType.value = 'lien-he';
    } else {
        tabs[1].classList.add('active');
        if (messageLabel) messageLabel.innerText = 'Ý kiến đóng góp ý kiến *';
        if (formType) formType.value = 'dong-gop';
    }
}

function handleFeedbackSubmit(event) {
    event.preventDefault();
    let name = document.getElementById("fb-name") ? document.getElementById("fb-name").value : "Khách hàng";
    let topic = document.getElementById("fb-topic") ? document.getElementById("fb-topic").value : "Góp ý";
    alert("Cảm ơn anh/chị '" + name + "'! Ý kiến về việc '" + topic + "' đã được gửi tới Ban quản trị VU LEGO Shop.");
    if (document.getElementById("feedbackForm")) document.getElementById("feedbackForm").reset();
}

/* ===== CONTACT FORM FUNCTIONS ===== */

function handleFormSubmit(event) {
    event.preventDefault();
    
    const senderName = document.getElementById('senderName');
    const senderPhone = document.getElementById('senderPhone');
    const senderEmail = document.getElementById('senderEmail');
    const senderMessage = document.getElementById('senderMessage');
    const formType = document.getElementById('formType');
    
    if (!senderName || !senderName.value.trim()) {
        alert('Vui lòng nhập họ và tên!');
        return;
    }
    
    if (!senderPhone || !senderPhone.value.trim()) {
        alert('Vui lòng nhập số điện thoại!');
        return;
    }
    
    if (!senderMessage || !senderMessage.value.trim()) {
        alert('Vui lòng nhập nội dung!');
        return;
    }
    
    const formData = {
        name: senderName.value.trim(),
        phone: senderPhone.value.trim(),
        email: senderEmail.value.trim(),
        message: senderMessage.value.trim(),
        type: formType.value,
        timestamp: new Date().toLocaleString('vi-VN')
    };
    
    let contactMessages = JSON.parse(localStorage.getItem('contactMessages')) || [];
    contactMessages.push(formData);
    localStorage.setItem('contactMessages', JSON.stringify(contactMessages));
    
    const typeText = formType.value === 'lien-he' ? 'Liên hệ tư vấn' : 'Đóng góp ý kiến';
    alert('Cảm ơn ' + senderName.value + '! Yêu cầu "' + typeText + '" của bạn đã được ghi nhận. Chúng tôi sẽ liên hệ với bạn qua số điện thoại ' + senderPhone.value + ' sớm nhất!');
    
    document.getElementById('contactForm').reset();
}

function toggleFaq(element) {
    const $faqItem = $(element).closest('.faq-item');
    if (!$faqItem.length) return;

    const $answer = $faqItem.find('.faq-answer');
    const isOpen = $faqItem.hasClass('open');

    $('.faq-item').not($faqItem).removeClass('open').find('.faq-answer').css('max-height', '0');
    $faqItem.toggleClass('open');

    if ($faqItem.hasClass('open')) {
        $answer.css('max-height', $answer[0].scrollHeight + 'px');
    } else {
        $answer.css('max-height', '0');
    }
}

$(document).ready(function () {
    $('.faq-question').on('click', function () {
        toggleFaq(this);
    });
});

function checkSupportStatus() {
    const lookupPhone = document.getElementById('lookupPhone');
    const lookupResult = document.getElementById('lookupResult');
    
    if (!lookupPhone || !lookupResult) return;
    
    const phone = lookupPhone.value.trim();
    if (!phone) {
        alert('Vui lòng nhập số điện thoại!');
        return;
    }
    
    const contactMessages = JSON.parse(localStorage.getItem('contactMessages')) || [];
    const found = contactMessages.filter(msg => msg.phone === phone);
    
    if (found.length === 0) {
        lookupResult.innerHTML = '<p style="color: #e60012; font-weight: bold;">Không tìm thấy yêu cầu nào từ số điện thoại này.</p>';
    } else {
        let html = '<h4 style="color: #e60012; margin-bottom: 10px;">✓ Tìm thấy ' + found.length + ' yêu cầu:</h4>';
        found.forEach((msg, index) => {
            html += '<div style="background: #f8f9fa; padding: 10px; margin-bottom: 8px; border-radius: 6px; border-left: 4px solid #e60012;">';
            html += '<p><strong>Yêu cầu #' + (index + 1) + ':</strong> ' + (msg.type === 'lien-he' ? 'Liên hệ tư vấn' : 'Đóng góp ý kiến') + '</p>';
            html += '<p><strong>Thời gian:</strong> ' + msg.timestamp + '</p>';
            html += '<p><strong>Nội dung:</strong> ' + msg.message + '</p>';
            html += '<p style="color: #31a24c; font-weight: bold;">🔄 Trạng thái: Đang xử lý</p>';
            html += '</div>';
        });
        lookupResult.innerHTML = html;
    }
    
    lookupResult.style.display = 'block';
}


