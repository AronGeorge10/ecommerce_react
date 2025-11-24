import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import QuantityInput from "../components/QuantityInput";
import { useStore } from "../context/StoreContext";
import { formatCurrency } from "../utils/currency";

const ProductDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const productId = Number(id);
  const { products, addToCart } = useStore();
  const product = useMemo(
    () => products.find((item) => item.id === productId),
    [products, productId]
  );
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (product) {
      setQuantity((prev) =>
        Math.min(Math.max(1, prev), Math.max(1, product.stock))
      );
    }
  }, [product]);

  if (!product) {
    return (
      <EmptyState
        title="Product not found"
        message="This product might have been removed or is not available right now."
        action={
          <Link to="/" className="btn btn-primary" style={{ color: "#fff" }}>
            Back to catalogue
          </Link>
        }
      />
    );
  }

  const isOutOfStock = product.stock <= 0;

  const handleAddToCart = async () => {
    const result = await addToCart(product.id, quantity);
    if (result.message) {
      setFeedback({
        type: result.ok ? "success" : "error",
        message: result.message,
      });
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  return (
    <section className="card" style={{ padding: "2rem" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "2rem",
        }}
      >
        <div
          style={{
            borderRadius: "24px",
            overflow: "hidden",
            border: "1px solid #e2e8f0",
          }}
        >
          <img
            src={product.img}
            alt={product.name}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
        <div>
          <Link to="/" className="text-muted" style={{ fontSize: "0.9rem" }}>
            ← Back to products
          </Link>
          <h1 style={{ marginTop: "0.5rem", marginBottom: "0.5rem" }}>
            {product.name}
          </h1>
          <p className="text-muted" style={{ marginTop: 0 }}>
            {product.description}
          </p>
          <h2 style={{ marginBottom: "0.25rem" }}>
            {formatCurrency(product.price)}
          </h2>
          <small className="text-muted">
            {isOutOfStock ? "Out of stock" : `Stock left: ${product.stock}`}
          </small>

          {feedback && (
            <div
              className="card"
              style={{
                padding: "0.85rem 1rem",
                marginTop: "1rem",
                borderLeft: `4px solid ${
                  feedback.type === "success" ? "#10b981" : "#dc2626"
                }`,
              }}
            >
              {feedback.message}
            </div>
          )}

          <div style={{ marginTop: "1.5rem" }}>
            {!isOutOfStock && (
              <div style={{ marginBottom: "1rem" }}>
                <label
                  htmlFor="quantity"
                  className="text-muted"
                  style={{ display: "block", marginBottom: "0.35rem" }}
                >
                  Quantity
                </label>
                <QuantityInput
                  value={quantity}
                  min={1}
                  max={product.stock}
                  onChange={setQuantity}
                  ariaLabel="Product quantity"
                />
              </div>
            )}
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ color: "#fff" }}
                disabled={isOutOfStock}
                onClick={handleAddToCart}
              >
                {isOutOfStock ? "Sold out" : "Add to cart"}
              </button>
              <Link to="/" className="btn btn-outline">
                Continue shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductDetailsPage;


