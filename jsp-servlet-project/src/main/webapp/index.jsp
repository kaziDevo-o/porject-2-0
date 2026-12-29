<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%
    // Automatically redirect root context visits (/smart-livestock-farm/) to the Dashboard Servlet
    response.sendRedirect(request.getContextPath() + "/dashboard");
%>
