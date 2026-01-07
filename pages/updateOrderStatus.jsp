<%@ page import="java.sql.*" %>
<%@ page contentType="application/json; charset=UTF-8" %>

<%
String orderId = request.getParameter("orderId");
String status = request.getParameter("status");

if (orderId == null || status == null) {
    out.print("{\"success\":false,\"error\":\"orderId 或 status 為 null\"}");
    return;
}

try {
    int oid = Integer.parseInt(orderId);

    Class.forName("com.mysql.cj.jdbc.Driver");
    Connection conn = DriverManager.getConnection(
        "jdbc:mysql://localhost:3306/chimo3?useSSL=false&serverTimezone=Asia/Taipei",
        "root",
        "1234"
    );

    String sql = "UPDATE orders SET status = ? WHERE id = ?";
    PreparedStatement ps = conn.prepareStatement(sql);
    ps.setString(1, status);
    ps.setInt(2, oid);

    int rows = ps.executeUpdate();

    ps.close();
    conn.close();

    if (rows > 0) {
        out.print("{\"success\":true}");
    } else {
        out.print("{\"success\":false,\"error\":\"找不到該訂單\"}");
    }

} catch (Exception e) {
    out.print("{\"success\":false,\"error\":\"" + e.getMessage() + "\"}");
}
%>
