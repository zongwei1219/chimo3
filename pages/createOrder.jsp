<%@ page import="java.sql.*" %>
<%@ page contentType="application/json; charset=UTF-8" %>
<%@ page import="org.json.*" %>


<%
request.setCharacterEncoding("UTF-8");

// 1. 取得前端送來的資料
String userName = request.getParameter("userName");
String totalStr = request.getParameter("total");

// 防呆
if (userName == null || totalStr == null) {
    out.print("{\"status\":\"error\",\"message\":\"缺少資料\"}");
    return;
}

int total = Integer.parseInt(totalStr);

// 2. 資料庫連線設定
String url = "jdbc:mysql://localhost:3306/chimo3?useSSL=false&serverTimezone=Asia/Taipei";
String dbUser = "root";
String dbPassword = "1234"; // ⚠️ 如果你不是 1234 要改成你自己的

Connection conn = null;
PreparedStatement ps = null;
ResultSet rs = null;

try {
    Class.forName("com.mysql.cj.jdbc.Driver");
    conn = DriverManager.getConnection(url, dbUser, dbPassword);

    // 3. 新增訂單
    String sql = "INSERT INTO orders (user_name, total) VALUES (?, ?)";
    ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
    ps.setString(1, userName);
    ps.setInt(2, total);
    ps.executeUpdate();

    // 4. 取得剛新增的訂單 ID
    rs = ps.getGeneratedKeys();
    int orderId = 0;
    if (rs.next()) {
        orderId = rs.getInt(1);
    }

    out.print("{\"status\":\"success\",\"orderId\":" + orderId + "}");

} catch (Exception e) {
    out.print("{\"status\":\"error\",\"message\":\"" + e.getMessage() + "\"}");
} finally {
    if (rs != null) rs.close();
    if (ps != null) ps.close();
    if (conn != null) conn.close();
}

%>
