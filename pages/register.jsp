<%@ page language="java" contentType="text/html; charset=UTF-8" import="java.sql.*" %>
<%
request.setCharacterEncoding("UTF-8");

// POST 才處理資料
String method = request.getMethod();
String message = "";
String msgColor = "red"; // 預設錯誤訊息顏色

if ("POST".equalsIgnoreCase(method)) {
    String username = request.getParameter("username");
    String email = request.getParameter("email");
    String password = request.getParameter("password");
    String confirm = request.getParameter("confirm");

    if (username == null || username.isEmpty() ||
        password == null || password.isEmpty() ||
        email == null || email.isEmpty() ||
        confirm == null || confirm.isEmpty()) {
        message = "請填寫所有欄位！";
    } else if (!password.equals(confirm)) {
        message = "密碼與確認密碼不一致！";
    } else {
        String url = "jdbc:mysql://localhost:3306/chimo3?useSSL=false&serverTimezone=Asia/Taipei";
        String dbUser = "root";
        String dbPassword = "1234";

        Connection conn = null;
        PreparedStatement ps = null;

        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
            conn = DriverManager.getConnection(url, dbUser, dbPassword);

            String sql = "INSERT INTO users_new (username, password, email, role) VALUES (?, ?, ?, 'user')";
            ps = conn.prepareStatement(sql);
            ps.setString(1, username);
            ps.setString(2, password);
            ps.setString(3, email);
            ps.executeUpdate();

            message = "註冊成功！請 <a href='login.jsp'>登入</a>。";
            msgColor = "green"; // 成功訊息顏色
        } catch (SQLIntegrityConstraintViolationException e) {
            message = "此帳號已存在，請換一個帳號！";
        } catch (Exception e) {
            message = "註冊失敗：" + e.getMessage();
        } finally {
            if (ps != null) ps.close();
            if (conn != null) conn.close();
        }
    }
}
%>

<!DOCTYPE html>
<html lang="zh-TW">
<head>
    <meta charset="UTF-8">
    <title>會員註冊 - Chimo 早餐店</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/member.css">
</head>
<body>
    <nav id="main-nav">
        <div class="logo"><a href="../index.jsp">Chimo Breakfast</a></div>
        <ul class="menu">
            <li><a href="../index.jsp">首頁</a></li>
        </ul>
    </nav>

    <div class="container auth-container">
        <div class="auth-box">
            <h2>註冊新帳號</h2>

            <!-- 成功或錯誤訊息 -->
            <% if (!message.isEmpty()) { %>
                <div style="color:<%= msgColor %>; margin-bottom:15px; font-weight:bold;">
                    <%= message %>
                </div>
            <% } %>

            <form id="register-form" method="POST" action="register.jsp">
                <div class="form-group">
                    <label>姓名</label>
                    <input type="text" name="username" required placeholder="您的暱稱">
                </div>
                <div class="form-group">
                    <label>電子郵件</label>
                    <input type="email" name="email" required placeholder="user@example.com">
                </div>
                <div class="form-group">
                    <label>設定密碼</label>
                    <input type="password" name="password" required>
                </div>
                <div class="form-group">
                    <label>確認密碼</label>
                    <input type="password" name="confirm" required>
                </div>
                <button type="submit" class="btn btn-block">註冊</button>
            </form>

            <p class="auth-footer">
                已有帳號？ <a href="login.jsp">直接登入</a>
            </p>
        </div>
    </div>

    <script src="../js/main.js"></script>
</body>
</html>
