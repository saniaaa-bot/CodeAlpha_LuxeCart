
import React from 'react';
import { Heart, Plus } from 'lucide-react';

export default function ProductCard({
  product,
  onOpen,
  onAdd,
  wished,
  onWish
}) {
  return (
    <article className="product-card">

      <div
        className="product-image-wrap"
        onClick={() => onOpen(product)}
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src =
              'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900';
          }}
        />

        {product.featured && (
          <span className="product-tag">
            CURATED PICK
          </span>
        )}

        <button
          className={`wish-btn ${wished ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onWish(product);
          }}
          aria-label="Toggle wishlist"
        >
          <Heart
            size={18}
            fill={wished ? 'currentColor' : 'none'}
          />
        </button>

        <button
          className="quick-add"
          onClick={(e) => {
            e.stopPropagation();
            onAdd(product);
          }}
        >
          <Plus size={16} />
          Quick add
        </button>
      </div>

      <button
        className="product-info"
        onClick={() => onOpen(product)}
      >
        <span className="product-category">
          {product.category}
        </span>

        <span className="product-name">
          {product.name}
        </span>

        <span className="product-price">
          ${Number(product.price).toFixed(2)}
        </span>
      </button>

    </article>
  );
}
