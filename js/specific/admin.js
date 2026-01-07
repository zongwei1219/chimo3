// 檔案位置：js/specific/admin.js

document.addEventListener('DOMContentLoaded', () => {
    // 1. 判斷是在「登入頁」還是「後台首頁」
    if (document.getElementById('admin-login-form')) {
        initAdminLogin();
    } else {
        checkAdminAuth();
        showSection('orders'); // 預設顯示訂單
        initModalEvents();     // 初始化彈窗點擊事件
    }
});

/* --- A. 權限與登入 --- */
function initAdminLogin() {
    const form = document.getElementById('admin-login-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const acc = document.getElementById('admin-acc').value;
        const pass = document.getElementById('admin-pass').value;
        if (acc === 'admin' && pass === 'admin123') {
            localStorage.setItem('chimo_admin_token', 'true');
            window.location.href = 'admin.jsp';
        } else {
            alert('帳號或密碼錯誤！');
        }
    });
}

function checkAdminAuth() {
    if (!localStorage.getItem('chimo_admin_token')) {
        alert('請先登入管理員帳號。');
        window.location.href = 'adminLogin.jsp';
    }
}

window.adminLogout = function() {
    if(confirm('確定要登出後台嗎？')) {
        localStorage.removeItem('chimo_admin_token');
        window.location.href = 'adminLogin.jsp';
    }
};

/* --- B. 頁面切換 --- */
window.showSection = function(section) {
    const content = document.getElementById('admin-content');
    if (section === 'orders') {
        renderOrders(content);
    } else if (section === 'products') {
        renderProducts(content);
    }
};

/* --- C. 訂單管理邏輯 --- */
function renderOrders(container) {
    fetch('../pages/getOrders.jsp')
        .then(res => res.json())
        .then(orders => {
            let html = `<h2>訂單管理</h2>`;

            if (!orders || orders.length === 0) {
                html += `<p>目前無訂單資料</p>`;
                container.innerHTML = html;
                return;
            }

            html += `
            <table>
                <thead>
                    <tr>
                        <th>訂單編號</th>
                        <th>會員</th>
                        <th>總金額</th>
                        <th>狀態</th>
                       
                    </tr>
                </thead>
                <tbody>
            `;

            orders.forEach(o => {
    html += `
        <tr>
            <td>${o.orderId}<br><small>${o.date}</small></td>
            <td>${o.user}</td>
            <td style="color:#c0392b;font-weight:bold;">$${o.total}</td>
            <td>
                <div class="order-status" style="margin-bottom:6px; font-weight:bold; color:#555;">
                    ${o.status || '處理中'}
                </div>


               <button 
                    style="background:#27ae60; color:white; border:none; padding:4px 8px; margin-right:5px; border-radius:4px; cursor:pointer;"
                    ${o.status === '已完成' ? 'disabled' : ''}
                    onclick="updateOrderStatus('${o.orderId}', '已完成')">
                    已完成
                </button>

                <button 
                    style="background:#e74c3c; color:white; border:none; padding:4px 8px; border-radius:4px; cursor:pointer;"
                    ${o.status === '已取消' ? 'disabled' : ''}
                    onclick="updateOrderStatus('${o.orderId}', '已取消')">
                    已取消
                </button>

            </td>
        </tr>
    `;
});

            html += `</tbody></table>`;
            container.innerHTML = html;
        })
        .catch(err => {
            container.innerHTML = `<p style="color:red;">載入訂單失敗</p>`;
            console.error(err);
        });
}

window.updateOrderStatus = function(orderId, status) {
    if (!confirm(`確定要將訂單 ${orderId} 設為「${status}」嗎？`)) return;

    fetch('../pages/updateOrderStatus.jsp', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: `orderId=${orderId}&status=${encodeURIComponent(status)}`
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert('狀態已更新');
            showSection('orders'); // ⭐ 重新抓資料（最安全）
        } else {
            alert('更新失敗');
            console.error(data);
        }
    })
    .catch(err => {
        alert('系統錯誤');
        console.error(err);
    });
};





// 查看訂單詳情 (Modal)
window.viewOrder = function(orderId) {
    const orders = JSON.parse(localStorage.getItem('chimo_orders')) || [];
    const order = orders.find(o => o.orderId === orderId);

    if (!order) return;

    // 填充基本資訊
    document.getElementById('order-info-header').innerHTML = `
        <p><strong>訂單編號:</strong> ${order.orderId}</p>
        <p><strong>訂購會員:</strong> ${order.user}</p>
        <p><strong>下單時間:</strong> ${order.date}</p>
    `;

    // 填充商品列表
    const tbody = document.getElementById('order-items-list');
    tbody.innerHTML = '';
    
    order.items.forEach(item => {
        const subtotal = item.price * item.qty;
        // 確保有圖片，若無顯示預設
        const imgSrc = item.image || '../images/products/default.jpg';
        
        tbody.innerHTML += `
            <tr>
                <td>
                    <div style="display:flex; align-items:center;">
                        <img src="${imgSrc}" style="width:30px; height:30px; object-fit:cover; margin-right:5px; border-radius:3px;">
                        ${item.name}
                    </div>
                </td>
                <td>$${item.price}</td>
                <td>x ${item.qty}</td>
                <td>$${subtotal}</td>
            </tr>
        `;
    });

    document.getElementById('order-total-display').innerText = `$${order.total}`;
    document.getElementById('order-detail-modal').style.display = 'block';
};

window.closeOrderModal = function() {
    document.getElementById('order-detail-modal').style.display = 'none';
};

/* --- D. 商品管理邏輯 --- */
let editingProductId = null; // null = 新增模式；有值 = 編輯模式

function renderProducts(container) {
    const products = JSON.parse(localStorage.getItem('chimo_products')) || [];

    let html = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
            <h2>商品庫存列表</h2>
            <button class="btn-add-product" onclick="openModal()">+ 上架新商品</button>
        </div>

        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>名稱</th>
                    <th>分類</th>
                    <th>價格</th>
                    <th>庫存</th>
                    <th>管理</th>
                </tr>
            </thead>
            <tbody>
    `;

    products.forEach(p => {
        const stock = (p.stock ?? 0); // 沒有就當 0
        html += `
            <tr>
                <td>${p.id}</td>
                <td>
                    <img src="${p.image}" width="40" height="40"
                         style="vertical-align:middle; margin-right:6px; object-fit:cover; border-radius:4px;">
                    ${p.name}
                </td>
                <td>${p.category}</td>
                <td>$${p.price}</td>
                <td>${stock}</td>
                <td>
                    <button onclick="editProduct(${p.id})"
                        style="color:white; background:#2c3e50; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; margin-right:6px;">
                        編輯
                    </button>
                    <button onclick="deleteProduct(${p.id})"
                        style="color:white; background:#e74c3c; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">
                        刪除
                    </button>
                </td>
            </tr>
        `;
    });

    html += `</tbody></table>`;
    container.innerHTML = html;
}

window.deleteProduct = function(id) {
    if(!confirm('確定要下架此商品嗎？')) return;
    let products = JSON.parse(localStorage.getItem('chimo_products')) || [];
    products = products.filter(p => p.id !== id);
    localStorage.setItem('chimo_products', JSON.stringify(products));
    showSection('products');
};

// 進入編輯模式：把商品資料塞回表單
window.editProduct = function(id) {
    const products = JSON.parse(localStorage.getItem('chimo_products')) || [];
    const p = products.find(x => x.id === id);
    if (!p) return;

    editingProductId = id;

    // 填入表單欄位
    document.getElementById('new-name').value = p.name || '';
    document.getElementById('new-category').value = p.category || '';
    document.getElementById('new-price').value = p.price ?? 0;
    document.getElementById('new-image').value = p.image || '../images/products/default.jpg';
    document.getElementById('new-desc').value = p.description || '';

    // 庫存欄位（如果你 admin.html 有做 new-stock 就會自動支援）
    const stockEl = document.getElementById('new-stock');
    if (stockEl) stockEl.value = (p.stock ?? 0);

    // 變更彈窗標題/按鈕文字（如果你有這些元素就會更新，沒有也不會壞）
    const titleEl = document.getElementById('modal-title');
    if (titleEl) titleEl.innerText = '編輯商品';
    const submitBtn = document.getElementById('modal-submit-btn');
    if (submitBtn) submitBtn.innerText = '儲存變更';

    openModal();
};

/* --- E. 新增商品與彈窗控制 --- */
window.openModal = function() {
    document.getElementById('add-product-modal').style.display = 'block';
};

window.closeModal = function() {
    document.getElementById('add-product-modal').style.display = 'none';
    // 關閉時回到新增模式
    editingProductId = null;

    // 還原標題/按鈕文字（如果存在）
    const titleEl = document.getElementById('modal-title');
    if (titleEl) titleEl.innerText = '上架新商品';
    const submitBtn = document.getElementById('modal-submit-btn');
    if (submitBtn) submitBtn.innerText = '上架商品';
};

function initModalEvents() {
    // 點擊外部關閉所有彈窗
    window.onclick = function(event) {
        const modal1 = document.getElementById('add-product-modal');
        const modal2 = document.getElementById('order-detail-modal');
        if (event.target == modal1) closeModal();
        if (event.target == modal2) modal2.style.display = "none";
    };

    // 新增/編輯 商品表單送出
    const form = document.getElementById('add-product-form');
    if(form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('new-name').value.trim();
            const category = document.getElementById('new-category').value.trim();
            const price = parseInt(document.getElementById('new-price').value, 10) || 0;
            const image = document.getElementById('new-image').value.trim() || '../images/products/default.jpg';
            const desc = document.getElementById('new-desc').value.trim();

            // 庫存（如果沒有 input#new-stock，就預設 0）
            const stockEl = document.getElementById('new-stock');
            const stock = stockEl ? (parseInt(stockEl.value, 10) || 0) : 0;

            let products = JSON.parse(localStorage.getItem('chimo_products')) || [];

            // 編輯模式：更新原本那筆
            if (editingProductId !== null) {
                const idx = products.findIndex(p => p.id === editingProductId);
                if (idx !== -1) {
                    products[idx] = {
                        ...products[idx],
                        name,
                        category,
                        price,
                        image,
                        description: desc,
                        stock
                    };
                    localStorage.setItem('chimo_products', JSON.stringify(products));
                    alert('商品已更新！');
                }
            } else {
                // 新增模式：新增一筆
                products.push({
                    id: Date.now(),
                    name,
                    category,
                    price,
                    image,
                    description: desc,
                    stock,
                    rating: 0,
                    reviews: []
                });

                localStorage.setItem('chimo_products', JSON.stringify(products));
                alert('商品上架成功！');
            }

            form.reset();
            closeModal();
            showSection('products');
        });
    }
}
