import { AddShoppingCartOutlined, StarRounded } from '@mui/icons-material'
import { IconButton, Tooltip } from '@mui/material'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import type { Product } from '../types'
import { formatPrice, titleCase } from '../utils/format'

interface ProductCardProps {
  product: Product
  index?: number
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addToCart } = useApp()

  return (
    <article className="product-card" style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}>
      <Link className="product-image-link" to={`/products/${product.id}`} aria-label={`View ${product.title}`}>
        <div className="product-image-wrap">
          <img className="product-image" src={product.image} alt={product.title} loading="lazy" />
          {index < 2 && <span className="product-tag">{index === 0 ? 'A favorite' : 'Just right'}</span>}
        </div>
      </Link>
      <div className="product-card-details">
        <div className="product-card-copy">
          <span className="product-category">{titleCase(product.category)}</span>
          <Link className="product-title" to={`/products/${product.id}`}>{product.title}</Link>
          <span className="product-price">{formatPrice(product.price)}</span>
          <span className="product-rating"><StarRounded fontSize="inherit" /> {product.rating.rate.toFixed(1)} <span>({product.rating.count})</span></span>
        </div>
        <Tooltip title="Add to bag">
          <IconButton
            className="quick-add"
            aria-label={`Add ${product.title} to bag`}
            onClick={() => addToCart(product)}
          >
            <AddShoppingCartOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
      </div>
    </article>
  )
}
