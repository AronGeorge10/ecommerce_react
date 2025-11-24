import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import QuantityInput from "../components/QuantityInput";
import { useStore } from "../context/StoreContext";
import { formatCurrency } from "../utils/currency";

const HomePage = () => {
  const { products, addToCart, searchTerm } = useStore();
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [activeSlide, setActiveSlide] = useState(0);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const heroSlides = [
    {
      image: "/assets/img/home-page-2.jpg",
      caption: "Featured gadgets curated for you",
    },
    {
      image: "/assets/img/home-page-1.jpg",
      caption: "Upgrade your desk with smart accessories",
    },
    {
      image: "/assets/img/home-page-3.jpg",
      caption: "Earn rewards every time you shop",
    },
  ];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  const filteredProducts = useMemo(() => {
    if (!searchTerm.trim()) return products;
    const query = searchTerm.toLowerCase();
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query)
    );
  }, [products, searchTerm]);

  const handleAddToCart = async (productId: number) => {
    const result = await addToCart(productId, quantities[productId] ?? 1);
    if (result.message) {
      setFeedback({
        type: result.ok ? "success" : "error",
        message: result.message,
      });
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-card card">
          <p className="badge">Reward ready</p>
          <h1
            style={{
              fontSize: "clamp(1.75rem, 3vw, 2.5rem)",
              marginBottom: "0.5rem",
            }}
          >
            Shop electronics. Earn points. Repeat.
          </h1>
          <p className="text-muted" style={{ marginBottom: "1.5rem" }}>
            Every ₹100 spent earns 1 point. Redeem them for instant coupons or
            free shipping during checkout.
          </p>
          <div
            className="grid"
            style={{
              gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
            }}
          >
            <div>
              <span className="text-muted" style={{ fontSize: "0.85rem" }}>
                Average rating
              </span>
              <h3 style={{ margin: 0 }}>4.8/5</h3>
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: "0.85rem" }}>
                Orders this week
              </span>
              <h3 style={{ margin: 0 }}>1,420</h3>
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: "0.85rem" }}>
                Rewards unlocked
              </span>
              <h3 style={{ margin: 0 }}>320+</h3>
            </div>
          </div>
        </div>
        <div
          className="hero-visual card"
          role="region"
          aria-label="Featured products"
        >
          {heroSlides.map((slide, index) => (
            <figure
              key={slide.image}
              className={`hero-slide${index === activeSlide ? " active" : ""}`}
            >
              <img src={slide.image} alt={slide.caption} loading="lazy" />
              <figcaption>{slide.caption}</figcaption>
            </figure>
          ))}
          <div className="hero-indicators" aria-hidden="true">
            {heroSlides.map((_, index) => (
              <span
                key={`indicator-${index}`}
                className={`indicator-dot${
                  index === activeSlide ? " active" : ""
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {feedback && (
        <div
          className="card"
          style={{
            padding: "0.85rem 1.25rem",
            marginBottom: "1.5rem",
            borderLeft: `4px solid ${
              feedback.type === "success" ? "#10b981" : "#dc2626"
            }`,
          }}
        >
          <strong>
            {feedback.type === "success" ? "Success" : "Heads up"}:
          </strong>{" "}
          {feedback.message}
        </div>
      )}

      <h2 className="section-title">Our items</h2>
      <div className="products-grid">
        {filteredProducts.map((product) => {
          const quantity = quantities[product.id] ?? 1;
          const isOutOfStock = product.stock <= 0;
          return (
            <article className="product-card card" key={product.id}>
              <Link to={`/products/${product.id}`}>
                <img src={product.img} alt={product.name} loading="lazy" />
              </Link>
              <div className="content">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Link to={`/products/${product.id}`}>
                    <h3 style={{ margin: 0, fontSize: "1.1rem" }}>
                      {product.name}
                    </h3>
                  </Link>
                  <strong>{formatCurrency(product.price)}</strong>
                </div>
                <p className="text-muted" style={{ flexGrow: 1, margin: 0 }}>
                  {product.description}
                </p>
                <small className="text-muted">
                  {isOutOfStock
                    ? "Out of stock"
                    : `Stock left: ${product.stock}`}
                </small>
                {!isOutOfStock && (
                  <QuantityInput
                    value={quantity}
                    min={1}
                    max={product.stock}
                    onChange={(value) =>
                      setQuantities((prev) => ({
                        ...prev,
                        [product.id]: value,
                      }))
                    }
                    ariaLabel={`Quantity for ${product.name}`}
                  />
                )}
                <div
                  style={{
                    display: "flex",
                    gap: "0.75rem",
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ color: "#fff", flex: 1, minWidth: 140 }}
                    disabled={isOutOfStock}
                    onClick={() => handleAddToCart(product.id)}
                  >
                    {isOutOfStock ? "Sold out" : "Add to cart"}
                  </button>
                  <Link
                    to={`/products/${product.id}`}
                    className="btn btn-outline"
                    style={{ flex: 1, minWidth: 140, textAlign: "center" }}
                  >
                    View details
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default HomePage;
