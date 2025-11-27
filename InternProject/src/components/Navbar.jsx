import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import '../styles/navbar.css';

export default function Navbar() {
  const { cartCount } = useCart();

  return (
    <nav className="nav">
      <Link to="/" className="logo">PrimeStore</Link>

      <div className="nav-right">
        <Link to="/cart" className="cart-btn">
          Cart
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </Link>
      </div>
    </nav>
  );
}
