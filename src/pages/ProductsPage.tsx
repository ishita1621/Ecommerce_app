import { Search } from '@mui/icons-material'
import { FormControl, InputLabel, MenuItem, Pagination, Select, TextField } from '@mui/material'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ErrorState, EmptyState, LoadingState } from '../components/Feedback'
import { ProductGrid } from '../components/ProductGrid'
import { useProducts } from '../hooks/useProducts'
import type { SortOption } from '../types'
import { titleCase } from '../utils/format'

export function ProductsPage() {
  const { products, loading, error, retry } = useProducts()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [sort, setSort] = useState<SortOption>('featured')
  const [page, setPage] = useState(1)
  const searchRef = useRef<HTMLInputElement>(null)
  const selectedCategory = searchParams.get('category') ?? 'all'
  const categories = [...new Set(products.map((product) => product.category))]
  if (selectedCategory !== 'all' && !categories.includes(selectedCategory)) {
    categories.unshift(selectedCategory)
  }

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      const target = event.target
      const isTyping = target instanceof HTMLElement && ['INPUT', 'TEXTAREA'].includes(target.tagName)
      if (event.key === '/' && !isTyping) {
        event.preventDefault()
        searchRef.current?.focus()
      }
      if (event.key === 'Escape' && document.activeElement === searchRef.current) {
        searchRef.current?.blur()
      }
    }
    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])

  useEffect(() => {
    setPage(1)
  }, [query, selectedCategory, sort])

  useEffect(() => {
    setQuery(searchParams.get('q') ?? '')
  }, [searchParams])

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const matches = products.filter((product) => {
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory
      const matchesQuery =
        !normalizedQuery ||
        `${product.title} ${product.description} ${product.category}`.toLowerCase().includes(normalizedQuery)
      return matchesCategory && matchesQuery
    })
    return [...matches].sort((a, b) => {
      if (sort === 'price-low') return a.price - b.price
      if (sort === 'price-high') return b.price - a.price
      if (sort === 'rating') return b.rating.rate - a.rating.rate
      return a.id - b.id
    })
  }, [products, query, selectedCategory, sort])
  const pageSize = 16
  const pageCount = Math.ceil(filteredProducts.length / pageSize)
  const currentPage = Math.min(page, Math.max(pageCount, 1))
  const visibleProducts = filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  function handleCategoryChange(value: string) {
    const next = new URLSearchParams(searchParams)
    if (value === 'all') next.delete('category')
    else next.set('category', value)
    setSearchParams(next)
  }

  return (
    <section className="listing-page section-shell">
      <div className="page-intro">
        <span className="eyebrow">THE FORMA COLLECTION</span>
        <h1>A little of <em>everything.</em></h1>
        <p>Good things to wear, keep, and live with. Have a look around.</p>
      </div>
      <div className="listing-toolbar">
        <div className="listing-search">
          <TextField
            inputRef={searchRef}
            size="small"
            placeholder="Find something specific"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            inputProps={{ 'aria-label': 'Search products' }}
            InputProps={{ startAdornment: <Search fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} /> }}
          />
        </div>
        <div className="listing-filters">
          <FormControl size="small" className="filter-select">
            <InputLabel id="category-label">Category</InputLabel>
            <Select<string> labelId="category-label" value={selectedCategory} label="Category" onChange={(event) => handleCategoryChange(event.target.value)}>
              <MenuItem value="all">All categories</MenuItem>
              {categories.map((category) => <MenuItem key={category} value={category}>{titleCase(category)}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl size="small" className="filter-select sort-select">
            <InputLabel id="sort-label">Sort by</InputLabel>
            <Select<SortOption>
              labelId="sort-label"
              value={sort}
              label="Sort by"
              onChange={(event) => setSort(event.target.value)}
            >
              <MenuItem value="featured">Featured</MenuItem>
              <MenuItem value="price-low">Price: low to high</MenuItem>
              <MenuItem value="price-high">Price: high to low</MenuItem>
              <MenuItem value="rating">Top rated</MenuItem>
            </Select>
          </FormControl>
        </div>
      </div>
      <div className="listing-results">
        <span>{loading ? 'A moment…' : `${filteredProducts.length} good ${filteredProducts.length === 1 ? 'thing' : 'things'}`}</span>
        {selectedCategory !== 'all' && <span className="active-filter">{titleCase(selectedCategory)}</span>}
      </div>
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={retry} /> : filteredProducts.length ? (
        <>
          <ProductGrid products={visibleProducts} />
          {pageCount > 1 && (
            <div className="product-pagination">
              <Pagination
                count={pageCount}
                page={currentPage}
                onChange={(_event, nextPage) => setPage(nextPage)}
                color="primary"
                size="small"
                aria-label="Product pages"
              />
            </div>
          )}
        </>
      ) : (
        <EmptyState
          title="Nothing quite like that."
          message="Try a different search or category — your next favorite is out there."
          action="Clear filters"
          onAction={() => {
            setQuery('')
            setSort('featured')
            setSearchParams({})
          }}
        />
      )}
    </section>
  )
}
