document.addEventListener("DOMContentLoaded", () => {
  const stockCache = new Map();

  const showStatus = (message, type = "warning") => {
    const alert = document.createElement("div");
    alert.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 end-0 m-3`;
    alert.style.zIndex = "1080";
    alert.innerHTML = `
      <div>${message}</div>
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    document.body.appendChild(alert);
    setTimeout(() => alert.remove(), 3500);
  };

  const fetchStock = async (productId) => {
    if (!productId) return null;
    if (stockCache.has(productId)) {
      return stockCache.get(productId);
    }

    const response = await fetch("check_stock.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: productId }),
    });

    const data = await response.json();
    if (!data.success) {
      throw new Error(data.message || "Unable to fetch stock.");
    }

    const stock = Number(data.stock ?? 0);
    stockCache.set(productId, stock);
    return stock;
  };

  document.querySelectorAll(".quantity-control").forEach((control) => {
    const input = control.querySelector(".quantity-input");
    const minusBtn = control.querySelector(".qty-minus");
    const plusBtn = control.querySelector(".qty-plus");

    if (!input) return;

    const form = control.closest("form");
    const productIdField = form?.querySelector('input[name="product_id"]');
    const productIdAttr = control.dataset.productId;
    const productId = productIdField
      ? Number(productIdField.value)
      : productIdAttr
      ? Number(productIdAttr)
      : null;

    const getValue = () => Math.max(1, parseInt(input.value, 10) || 1);

    const updateValue = async (newValue) => {
      const desiredValue = Math.max(1, newValue);

      if (!productId) {
        input.value = desiredValue;
        input.dispatchEvent(new Event("change"));
        return;
      }

      try {
        const stock = await fetchStock(productId);
        if (stock !== null && desiredValue > stock) {
          input.value = stock || 1;
          showStatus(`Only ${stock} item(s) available in stock.`, "warning");
        } else {
          input.value = desiredValue;
        }
      } catch (error) {
        console.error("Stock validation failed:", error);
        input.value = desiredValue;
      } finally {
        input.dispatchEvent(new Event("change"));
      }
    };

    minusBtn?.addEventListener("click", () => {
      updateValue(getValue() - 1);
    });

    plusBtn?.addEventListener("click", () => {
      updateValue(getValue() + 1);
    });

    input.addEventListener("input", (event) => {
      const newValue = parseInt(event.target.value, 10);
      if (Number.isNaN(newValue)) {
        input.value = getValue();
        return;
      }
      updateValue(newValue);
    });
  });
});
