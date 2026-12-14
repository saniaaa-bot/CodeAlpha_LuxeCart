
import React, { useState } from 'react';
import {
  Search,
  ShoppingBag,
  UserRound,
  Menu,
  X,
  LogOut
} from 'lucide-react';

export default function Header({
  user,
  cartCount,
  onSearch,
  onCart,
  onAuth,
  onNavigate,
  onLogout
}) {
  const [open, setOpen] = useState(false);

  const closeMenu = () => {
    setOpen(false);
  };

  return (
    <header className="header">
      <div className="header-inner">

        {/* Mobile Menu Button */}
        <button
          className="mobile-menu icon-btn"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X /> : <Menu />}
        </button>

        {/* Logo */}
        <button
          className="brand"
          onClick={() => {
            onNavigate('home');
            closeMenu();
          }}
        >
          LUXE<span>CART.</span>
        </button>

        {/* Navigation */}
        <nav className={open ? 'nav open' : 'nav'}>
          <button onClick={() => {
            onNavigate('home');
            closeMenu();
          }}>
            Home
          </button>

          <button onClick={() => {
            onNavigate('shop');
            closeMenu();
          }}>
            Shop all
          </button>

          <button onClick={() => {
            onNavigate('shop', 'Accessories');
            closeMenu();
          }}>
            Accessories
          </button>

          <button onClick={() => {
            onNavigate('shop', 'Home');
            closeMenu();
          }}>
            Home & living
          </button>

          {user?.role === 'admin' && (
            <button onClick={() => {
              onNavigate('admin');
              closeMenu();
            }}>
              Admin
            </button>
          )}
        </nav>

        {/* Header Actions */}
        <div className="header-actions">

          <button
            className="icon-btn search-trigger"
            onClick={onSearch}
            aria-label="Search"
          >
            <Search />
          </button>

          <button
            className="icon-btn account-trigger"
            onClick={() => {
              user ? onNavigate('orders') : onAuth('login');
            }}
            aria-label="Account"
          >
            <UserRound />
          </button>

          <button
            className="icon-btn cart-trigger"
            onClick={onCart}
            aria-label="Shopping bag"
          >
            <ShoppingBag />
            <span className="cart-count">{cartCount}</span>
          </button>

          {user && (
            <button
              className="icon-btn logout-trigger"
              onClick={onLogout}
              title="Log out"
              aria-label="Log out"
            >
              <LogOut />
            </button>
          )}

        </div>
      </div>
    </header>
  );
}
