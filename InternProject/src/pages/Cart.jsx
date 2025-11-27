import { useCart } from "../context/CartContext";
import '../styles/cart.css';

export default function Cart() {
  const { cart, updateQty, removeFromCart } = useCart();

  const total = cart.reduce((acc, c) => acc + c.price * c.qty, 0);

  return (
    <div className="cart-page">
      <h1>Your Cart</h1>

      {cart.length === 0 && <p className="empty">Your cart is empty.</p>}

      <div className="cart-list">
        {cart.map((item) => (
          <div className="cart-item" key={item.id}>
            <img src={item.image} className="cart-img" />

            <div className="cart-details">
              <h2>{item.name}</h2>
              <p className="price">₹{item.price}</p>

              <div className="qty-box">
                <button onClick={() => updateQty(item.id, item.qty - 1)}>-</button>
                <span>{item.qty}</span>
                <button onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
              </div>

              <button className="remove-btn" onClick={() => removeFromCart(item.id)}>
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {cart.length > 0 && (
        <div className="cart-summary">
          <h3>Total: ₹{total.toFixed(2)}</h3>
          <button className="checkout-btn">Checkout</button>
        </div>
      )}
    </div>
  );
}
