<%@ page import="java.sql.*" %>
<%@ page contentType="application/json; charset=UTF-8" %>

<%
String url = "jdbc:mysql://localhost:3306/chimo3?useSSL=false&serverTimezone=Asia/Taipei";
String dbUser = "root";
String dbPassword = "1234";

Connection conn = null;
PreparedStatement ps = null;
ResultSet rs = null;

try {
    Class.forName("com.mysql.cj.jdbc.Driver");
    conn = DriverManager.getConnection(url, dbUser, dbPassword);

    // ⭐ 關鍵：把 status 一起撈，並處理 NULL
    String sql =
        "SELECT id, user_name, total, order_date, IFNULL(status, '處理中') AS status " +
        "FROM orders ORDER BY id DESC";

    ps = conn.prepareStatement(sql);
    rs = ps.executeQuery();

    StringBuilder json = new StringBuilder();
    json.append("[");

    boolean first = true;
    while (rs.next()) {
        if (!first) json.append(",");
        first = false;

        json.append("{");
        json.append("\"orderId\":").append(rs.getInt("id")).append(",");
        json.append("\"user\":\"").append(rs.getString("user_name")).append("\",");
        json.append("\"total\":").append(rs.getInt("total")).append(",");
        json.append("\"date\":\"").append(rs.getTimestamp("order_date")).append("\",");
        json.append("\"status\":\"").append(rs.getString("status")).append("\"");
        json.append("}");
    }

    json.append("]");
    out.print(json.toString());

} catch (Exception e) {
    out.print("{\"success\":false,\"error\":\"" + e.getMessage() + "\"}");
} finally {
    if (rs != null) rs.close();
    if (ps != null) ps.close();
    if (conn != null) conn.close();
}
%>
