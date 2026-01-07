<%@ page language="java" contentType="text/html; charset=UTF-8" %>

<!DOCTYPE html>
<html lang="zh-TW">
<head>
    <meta charset="UTF-8">
    <title>會員中心 - Chimo 早餐店</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/member.css">
</head>
<body>
    <nav id="main-nav">
        <div class="logo"><a href="../index.jsp">Chimo Breakfast</a></div>
        <ul class="menu">
            <li><a href="../index.jsp">首頁</a></li>
            <li><a href="products.jsp">美味菜單</a></li>
        </ul>
        <div class="user-actions">
            <a href="cart.jsp" class="cart-btn">購物車 (<span id="cart-count">0</span>)</a>
            <a href="#" onclick="logout()">登出</a>
        </div>
    </nav>

    <div class="container profile-layout">
        <aside class="profile-sidebar">
            <div class="avatar-circle">
                <!-- ✅ 預設頭像：永遠顯示，不做判斷 -->
                <img 
                    id="profile-avatar"
                    src="../images/members/cut.jpg"
                    alt="User Avatar">
            </div>

            <!-- ✅ 不用 loading，先給穩定文字 -->
            <h3 id="profile-name">會員</h3>
            <p id="profile-email"></p>
        </aside>

        <main class="profile-content">
            <div class="section-card">
                <h3>歷史消費紀錄</h3>
                <div id="order-history-list">
                    <p>尚無訂單資料。</p>
                </div>
            </div>

            <div class="section-card" style="margin-top: 30px;">
                <h3>我的評論紀錄</h3>
                <div id="my-reviews-list">
                    <!-- 之後再接 -->
                </div>
            </div>
        </main>
    </div>

    <script src="../js/main.js"></script>
    <script src="../js/specific/member.js"></script>
</body>
</html>
