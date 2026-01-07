<%@ page import="java.sql.*" %>
<%@ page contentType="application/json; charset=UTF-8" %>

<%
String url = "jdbc:mysql://localhost:3306/chimo3?useSSL=false&serverTimezone=Asia/Taipei";
String user = "root";
String password = "1234";

try (
    Connection conn = DriverManager.getConnection(url, user, password);
    PreparedStatement ps = conn.prepareStatement(
        "SELECT id, name, price, image, description FROM products"
    );
    ResultSet rs = ps.executeQuery();
) {
    Class.forName("com.mysql.cj.jdbc.Driver");

    StringBuilder json = new StringBuilder("[");
    boolean first = true;

    while (rs.next()) {
        if (!first) json.append(",");
        first = false;

        json.append("{")
            .append("\"id\":").append(rs.getInt("id")).append(",")
            .append("\"name\":\"").append(rs.getString("name")).append("\",")
            .append("\"price\":").append(rs.getInt("price")).append(",")
            .append("\"image\":\"").append(rs.getString("image")).append("\",")
            .append("\"description\":\"").append(rs.getString("description"))
            .append("\"}");
    }

    json.append("]");
    out.print(json.toString());

} catch (Exception e) {
    out.print("{\"error\":\"" + e.getMessage() + "\"}");
}
%>
