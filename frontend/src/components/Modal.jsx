
import React from 'react';
import {
  X,
  Minus,
  Plus,
  ShoppingBag
} from 'lucide-react';

// PRODUCT DETAILS MODAL
export function ProductModal({ product, onClose, onAdd }) {
  if (!product) return null;

  return (
    <div className="overlay" onMouseDown={onClose}>
      <section
        className="product-modal"
        onMouseDown={e => e.stopPropagation()}
      >
        <button
          className="modal-close icon-btn"
          onClick={onClose}
        >
          <X />
        </button>

        <img src={product.image} alt={product.name} />

        <div className="modal-copy">
          <span className="eyebrow">
            {product.category}
          </span>

          <h2>{product.name}</h2>

          <p>{product.description}</p>

          <strong className="modal-price">
            ${Number(product.price).toFixed(2)}
          </strong>

          <p className="stock-note">
            {product.stock > 0
              ? `${product.stock} available`
              : 'Currently out of stock'}
          </p>

          <button
            className="btn btn-dark"
            disabled={!product.stock}
            onClick={() => {
              onAdd(product);
              onClose();
            }}
          >
            <ShoppingBag size={17} />
            Add to bag
          </button>
        </div>
      </section>
    </div>
  );
}

// SHOPPING CART DRAWER
export function CartDrawer({
  open,
  items,
  onClose,
  onQty,
  onRemove,
  onCheckout
}) {
  if (!open) return null;

  const total = items.reduce(
    (sum, item) =>
      sum + Number(item.price) * item.quantity,
    0
  );

  const itemCount = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <div
      className="overlay drawer-overlay"
      onMouseDown={onClose}
    >
      <aside
        className="cart-drawer"
        onMouseDown={e => e.stopPropagation()}
      >
        {/* DRAWER HEADER */}
        <div className="drawer-head">
          <div>
            <span className="eyebrow">
              YOUR SELECTION
            </span>

            <h2>
              Shopping bag <small>({itemCount})</small>
            </h2>
          </div>

          <button
            className="icon-btn"
            onClick={onClose}
            aria-label="Close cart"
          >
            <X />
          </button>
        </div>

        {/* CART PRODUCTS */}
        <div className="cart-items">
          {items.length === 0 ? (
            <div className="empty-state">
              <ShoppingBag size={34} />

              <h3>Your bag is waiting</h3>

              <p>
                Add something lovely to get started.
              </p>
            </div>
          ) : (
            items.map(item => (
              <div className="cart-item" key={item._id}>
                <img
                  src={item.image}
                  alt={item.name}
                />

                <div className="cart-item-info">
                  <b>{item.name}</b>

                  <span>
                    ${Number(item.price).toFixed(2)}
                  </span>

                  <div className="qty-control">
                    <button
                      onClick={() =>
                        onQty(item._id, item.quantity - 1)
                      }
                      aria-label="Decrease quantity"
                    >
                      <Minus size={13} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        onQty(item._id, item.quantity + 1)
                      }
                      aria-label="Increase quantity"
                      disabled={
                        item.quantity >= (item.stock || 20)
                      }
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>

                <button
                  className="remove-btn"
                  onClick={() => onRemove(item._id)}
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>

        {/* CART FOOTER */}
        <div className="drawer-foot">
          <div className="subtotal">
            <span>Subtotal</span>

            <b>${total.toFixed(2)}</b>
          </div>

          <p>
            Shipping and taxes calculated at checkout.
          </p>

          <button
            className="btn btn-dark full"
            disabled={!items.length}
            onClick={onCheckout}
          >
            Continue to checkout
          </button>
        </div>
      </aside>
    </div>
  );
}

// LOGIN AND REGISTER MODAL
export function AuthModal({
  mode,
  onClose,
  onSubmit,
  onSwitch,
  busy
}) {
  if (!mode) return null;

  return (
    <div className="overlay" onMouseDown={onClose}>
      <form
        className="auth-modal"
        onSubmit={onSubmit}
        onMouseDown={e => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close icon-btn"
          onClick={onClose}
        >
          <X />
        </button>

        <span className="eyebrow">
          WELCOME TO LUXECART
        </span>

        <h2>
          {mode === 'login'
            ? 'Welcome back'
            : 'Create your account'}
        </h2>

        <p className="muted">
          {mode === 'login'
            ? 'Sign in to pick up where you left off.'
            : 'A little something lovely is just around the corner.'}
        </p>

        {mode === 'register' && (
          <label>
            Full name
            <input
              name="name"
              required
              placeholder="Your name"
            />
          </label>
        )}

        <label>
          Email address
          <input
            name="email"
            type="email"
            required
            placeholder="you@example.com"
          />
        </label>

        <label>
          Password
          <input
            name="password"
            type="password"
            minLength="6"
            required
            placeholder="At least 6 characters"
          />
        </label>

        <button
          className="btn btn-dark full"
          disabled={busy}
        >
          {busy
            ? 'Please wait…'
            : mode === 'login'
            ? 'Sign in'
            : 'Create account'}
        </button>

        <p className="switch-auth">
          {mode === 'login'
            ? 'New to LuxeCart?'
            : 'Already have an account?'}

          {' '}

          <button
            type="button"
            onClick={onSwitch}
          >
            {mode === 'login'
              ? 'Create an account'
              : 'Sign in'}
          </button>
        </p>
      </form>
    </div>
  );
}

// CHECKOUT MODAL
export function CheckoutModal({
  open,
  onClose,
  onSubmit,
  busy
}) {
  if (!open) return null;

  return (
    <div className="overlay" onMouseDown={onClose}>
      <form
        className="checkout-modal"
        onSubmit={onSubmit}
        onMouseDown={e => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close icon-btn"
          onClick={onClose}
        >
          <X />
        </button>

        <span className="eyebrow">
          ALMOST YOURS
        </span>

        <h2>Delivery details</h2>

        <label>
          Full name
          <input
            name="name"
            required
            placeholder="Your full name"
          />
        </label>

        <label>
          Phone number
          <input
            name="phone"
            required
            placeholder="+92 3XX XXXXXXX"
          />
        </label>

        <label>
          Street address
          <textarea
            name="address"
            required
            placeholder="House, street, area"
          />
        </label>

        <label>
          City
          <input
            name="city"
            required
            defaultValue="Karachi"
          />
        </label>

        <div className="payment-note">
          Payment method <b>Cash on Delivery</b>
        </div>

        <button
          className="btn btn-dark full"
          disabled={busy}
        >
          {busy ? 'Placing order…' : 'Place order'}
        </button>
      </form>
    </div>
  );
}
