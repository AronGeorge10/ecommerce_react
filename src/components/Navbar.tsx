import { Link, NavLink } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import "./Navbar.css";

const getInitials = (name?: string | null) => {
  if (!name || typeof name !== "string") return "";
  return name
    .trim()
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((chunk) => chunk[0]?.toUpperCase())
    .join("");
};

const Navbar = () => {
  const { user, cartCount, searchTerm, setSearchTerm, logout } = useStore();
  const initials = user ? getInitials(user.name) : "";

  return (
    <header className="nav-shell">
      <div className="nav-inner">
        <Link to="/" className="brand">
          E-Commerce
        </Link>
        <div className="nav-search">
          <span role="img" aria-label="Search">
            🔍
          </span>
          <input
            type="search"
            placeholder="Search products"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>
        <nav className="nav-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            Products
          </NavLink>
          {/* <NavLink to="/rewards" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Rewards
          </NavLink>
          <NavLink to="/cart" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Cart
          </NavLink> */}
        </nav>
        <div className="nav-actions">
          {user ? (
            <>
              <Link to="/rewards" className="chip">
                <img
                  src="/assets/img/reward_coin.png"
                  alt="Rewards"
                  width={25}
                  height={25}
                />
                <span>{user.rewardPoints}</span>
              </Link>
              <Link to="/cart" className="cart-link">
                <img
                  src="/assets/img/cart.svg"
                  alt="Cart"
                  width={20}
                  height={20}
                />
                <span className="cart-count">{cartCount}</span>
              </Link>
              <Link to="/profile" className="profile-pill" title="Profile">
                {initials || "YOU"}
              </Link>
              <button type="button" className="btn-text" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="nav-link">
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-primary"
                style={{ color: "#fff" }}
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
