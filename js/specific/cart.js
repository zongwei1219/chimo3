// 檔案位置：js/specific/cart.js

document.addEventListener('DOMContentLoaded', () => {
    loadCart();

    // 綁定結帳按鈕
    document.getElementById('checkout-btn').addEventListener('click', processCheckout);
});

// 1. 讀取並渲染購物車
function loadCart() {
    const cart = JSON.parse(localStorage.getItem('chimo_cart')) || [];
    const tbody = document.getElementById('cart-list');
    const contentDiv = document.getElementById('cart-content');
    const emptyMsg = document.getElementById('empty-cart-msg');

    // 判斷是否為空
    if (cart.length === 0) {
        contentDiv.style.display = 'none';
        emptyMsg.style.display = 'block';
        return;
    } else {
        contentDiv.style.display = 'flex';
        emptyMsg.style.display = 'none';
    }

    tbody.innerHTML = '';
    let totalQty = 0;
    let totalPrice = 0;

    cart.forEach((item, index) => {
        const subtotal = item.price * item.qty;
        totalQty += item.qty;
        totalPrice += subtotal;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div class="cart-product-info">
                    <img src="${item.image}" alt="${item.name}">
                    <span>${item.name}</span>
                </div>
            </td>
            <td>$${item.price}</td>
            <td>
                <div class="qty-control">
                    <button class="qty-btn" onclick="updateItemQty(${index}, -1)">-</button>
                    <input type="text" class="qty-value" value="${item.qty}" readonly>
                    <button class="qty-btn" onclick="updateItemQty(${index}, 1)">+</button>
                </div>
            </td>
            <td style="color:#e74c3c; font-weight:bold;">$${subtotal}</td>
            <td>
                <button onclick="removeItem(${index})" style="color:red; background:none; border:none; cursor:pointer;">✕ 刪除</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    // 更新右側摘要
    document.getElementById('total-items').innerText = totalQty;
    document.getElementById('total-price').innerText = `$${totalPrice}`;
}

// 2. 更新數量 (全域函式以便 HTML onclick 呼叫)
window.updateItemQty = function(index, change) {
    let cart = JSON.parse(localStorage.getItem('chimo_cart')) || [];
    
    cart[index].qty += change;

    // 數量不能小於 1
    if (cart[index].qty < 1) {
        cart[index].qty = 1;
    }

    localStorage.setItem('chimo_cart', JSON.stringify(cart));
    loadCart(); // 重新渲染
    updateCartCount(); // 更新導覽列數字 (main.js)
};

// 3. 刪除項目
window.removeItem = function(index) {
    if (!confirm('確定要移除此商品嗎？')) return;

    let cart = JSON.parse(localStorage.getItem('chimo_cart')) || [];
    cart.splice(index, 1); // 移除該索引的元素

    localStorage.setItem('chimo_cart', JSON.stringify(cart));
    loadCart();
    updateCartCount();
};

// 4. 結帳流程 (模擬後端訂單生成)
function processCheckout() {
    const user = JSON.parse(localStorage.getItem('chimo_user'));
    const cart = JSON.parse(localStorage.getItem('chimo_cart')) || [];

    if (!user) {
        alert('請先登入會員');
        window.location.href = 'login.jsp';
        return;
    }

    if (cart.length === 0) {
        alert('購物車是空的');
        return;
    }

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    fetch('../pages/createOrder.jsp', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: `userName=${encodeURIComponent(user.name)}&total=${total}`
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === 'success') {
            alert(`訂單成立！訂單編號：${data.orderId}`);
            localStorage.removeItem('chimo_cart');
            updateCartCount();
            window.location.href = '../index.jsp';
        } else {
            alert('訂單失敗：' + data.message);
        }
    })
    .catch(err => {
        alert('系統錯誤');
        console.error(err);
    });
}
