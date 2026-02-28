import { useState, useEffect } from "react";
import "./App.css";

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

function App() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300); 

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [skip, setSkip] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const limit = 10;

  useEffect(() => {
    setSkip(0);
  }, [debouncedQuery]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `https://dummyjson.com/products/search?q=${debouncedQuery}&limit=${limit}&skip=${skip}`,
        );
        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }
        const data = await response.json();
        setProducts(data.products);
        setTotal(data.total);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [debouncedQuery, skip]);

  const handleSearch = (e) => {
    setQuery(e.target.value);
  };

  const totalPages = Math.ceil(total / limit);
  const currentPage = Math.floor(skip / limit) + 1;

  const handlePrev = () => {
    if (skip > 0) {
      setSkip(skip - limit);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleNext = () => {
    if (skip + limit < total) {
      setSkip(skip + limit);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePageClick = (page) => {
    setSkip((page - 1) * limit);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    let pages = [];
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    if (endPage - startPage < 4) {
      if (startPage === 1) endPage = Math.min(totalPages, 5);
      else if (endPage === totalPages) startPage = Math.max(1, totalPages - 4);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return (
      <div className="pagination">
        <button
          onClick={handlePrev}
          disabled={skip === 0}
          className="page-btn nav-btn"
        >
          Previous
        </button>

        {startPage > 1 && (
          <>
            <button onClick={() => handlePageClick(1)} className="page-btn">
              1
            </button>
            {startPage > 2 && <span className="dots">...</span>}
          </>
        )}

        {pages.map((page) => (
          <button
            key={page}
            onClick={() => handlePageClick(page)}
            className={`page-btn ${currentPage === page ? "active" : ""}`}
          >
            {page}
          </button>
        ))}

        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && <span className="dots">...</span>}
            <button
              onClick={() => handlePageClick(totalPages)}
              className="page-btn"
            >
              {totalPages}
            </button>
          </>
        )}

        <button
          onClick={handleNext}
          disabled={skip + limit >= total}
          className="page-btn nav-btn"
        >
          Next
        </button>
      </div>
    );
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>
          Verismart - Varun Singh
        </h1>
        <div className="search-wrapper">
          <input
            type="text"
            className="search-input"
            placeholder="Search products..."
            value={query}
            onChange={handleSearch}
          />
          
        </div>
      </header>

      <main className="main-content">
        <div className="stats">
          {loading ? (
            <p>Searching for "{debouncedQuery}"...</p>
          ) : total > 0 ? (
            <p>
              Showing {skip + 1}-{Math.min(skip + limit, total)} of {total}{" "}
              products
            </p>
          ) : !error ? (
            <p>No results found</p>
          ) : null}
        </div>

        {error && <div className="error-message">Error: {error}</div>}

        {!loading && !error && products.length === 0 && (
          <div className="no-results">
            <p>
              No products found for "{debouncedQuery}". Try another search term.
            </p>
          </div>
        )}

        {products.length > 0 && (
          <>
            <div className={`product-grid ${loading ? "loading-state" : ""}`}>
              {products.map((product) => (
                <div key={product.id} className="product-card">
                  <div className="image-container">
                    <img
                      src={product.thumbnail}
                      alt={product.title}
                      loading="lazy"
                    />
                  </div>
                  <div className="product-info">
                    <span className="brand">
                      {product.brand || product.category}
                    </span>
                    <h2 className="title" title={product.title}>
                      {product.title}
                    </h2>
                    <p className="description">{product.description}</p>
                    <div className="bottom-row">
                      <span className="price">${product.price.toFixed(2)}</span>
                      <span className="rating">
                        ★ {product.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {!loading && renderPagination()}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
