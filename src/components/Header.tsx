import { useState, type FormEvent } from 'react'
import {
  AccountCircleOutlined,
  Close,
  Menu,
  Search,
  ShoppingBagOutlined,
} from '@mui/icons-material'
import {
  Badge,
  Button,
  Drawer,
  IconButton,
  InputBase,
} from '@mui/material'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const navLinks = [
  { label: 'Shop all', to: '/products' },
  { label: 'Jewelry', to: '/products?category=womens-jewellery' },
  { label: 'Women', to: '/products?category=womens-dresses' },
  { label: 'Men', to: '/products?category=mens-shirts' },
]

export function Header() {
  const { cartCount, customer } = useApp()
  const [search, setSearch] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = search.trim()
    navigate(query ? `/products?q=${encodeURIComponent(query)}` : '/products')
    setMobileOpen(false)
  }

  return (
    <>
      <div className="announcement">A little something for your everyday — free shipping over $75</div>
      <header className="site-header">
        <div className="header-inner">
          <IconButton
            className="mobile-menu-button"
            aria-label="Open navigation menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu />
          </IconButton>
          <Link className="wordmark" to="/" aria-label="Forma home">
            forma<span>.</span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {navLinks.map((link) => (
              <NavLink key={link.label} to={link.to} end={link.to === '/products'}>
                {link.label}
              </NavLink>
            ))}
          </nav>
          <form className="header-search" onSubmit={handleSearch} role="search">
            <Search fontSize="small" />
            <InputBase
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search the collection"
              inputProps={{ 'aria-label': 'Search products' }}
            />
          </form>
          <div className="header-actions">
            {customer ? (
              <Button component={Link} to="/orders" className="account-link">
                <AccountCircleOutlined />
                <span>Account</span>
              </Button>
            ) : (
              <IconButton component={Link} to="/login" aria-label="Sign in">
                <AccountCircleOutlined />
              </IconButton>
            )}
            <IconButton component={Link} to="/cart" aria-label={`Shopping bag, ${cartCount} items`}>
              <Badge badgeContent={cartCount} color="primary" max={99}>
                <ShoppingBagOutlined />
              </Badge>
            </IconButton>
          </div>
        </div>
      </header>
      <Drawer anchor="left" open={mobileOpen} onClose={() => setMobileOpen(false)}>
        <div className="mobile-drawer">
          <div className="drawer-heading">
            <Link className="wordmark" to="/" onClick={() => setMobileOpen(false)}>forma<span>.</span></Link>
            <IconButton aria-label="Close navigation menu" onClick={() => setMobileOpen(false)}>
              <Close />
            </IconButton>
          </div>
          <form className="header-search drawer-search" onSubmit={handleSearch} role="search">
            <Search fontSize="small" />
            <InputBase
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search the collection"
              inputProps={{ 'aria-label': 'Search products' }}
            />
          </form>
          {navLinks.map((link) => (
            <NavLink key={link.label} to={link.to} onClick={() => setMobileOpen(false)}>
              {link.label}
            </NavLink>
          ))}
          <NavLink to={customer ? '/orders' : '/login'} onClick={() => setMobileOpen(false)}>
            {customer ? 'My account' : 'Sign in'}
          </NavLink>
        </div>
      </Drawer>
    </>
  )
}
