import React from "react";
import { NavLink } from "react-router";
import { Home, Search, Sparkles, ShoppingCart, MessageSquare, User } from "lucide-react";
import { useCart } from "../context/CartContext";
import "./BottomNav.css";

export default function BottomNav(): React.ReactElement {
  const { totalCount } = useCart();

  return (
    <nav className="bottom-nav" aria-label="모바일 하단 네비게이션">
      <NavLink 
        to="/" 
        end 
        className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
      >
        <Home aria-hidden="true" />
        <span>홈</span>
      </NavLink>
      <NavLink 
        to="/recipes" 
        className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
      >
        <Search aria-hidden="true" />
        <span>둘러보기</span>
      </NavLink>
      <NavLink 
        to="/ai" 
        className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
      >
        <Sparkles aria-hidden="true" />
        <span>AI 레시피</span>
      </NavLink>
      <NavLink 
        to="/cart" 
        className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        style={{ position: "relative" }}
      >
        <ShoppingCart aria-hidden="true" />
        {totalCount > 0 && (
          <span
            style={{
              position: "absolute",
              top: "2px",
              right: "calc(50% - 16px)",
              backgroundColor: "var(--brand-primary, #f26b3a)",
              color: "#fff",
              fontSize: "10px",
              fontWeight: 700,
              padding: "1px 5px",
              borderRadius: "999px",
              lineHeight: 1.2,
            }}
          >
            {totalCount}
          </span>
        )}
        <span>장보기</span>
      </NavLink>
      <NavLink 
        to="/community" 
        className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
      >
        <MessageSquare aria-hidden="true" />
        <span>커뮤니티</span>
      </NavLink>
      <NavLink 
        to="/mypage" 
        className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
      >
        <User aria-hidden="true" />
        <span>마이</span>
      </NavLink>
    </nav>
  );
}
