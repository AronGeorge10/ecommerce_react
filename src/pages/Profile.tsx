import { useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";

const ProfilePage = () => {
  const { user, updateAddress } = useStore();
  const [address, setAddress] = useState(user?.address ?? "");
  const [editing, setEditing] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  if (!user) return null;

  const initials = (user.name ?? "")
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase())
    .slice(0, 2)
    .join("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = await updateAddress(address);
    if (result.message) {
      setFeedback({
        type: result.ok ? "success" : "error",
        message: result.message,
      });
    }
    if (result.ok) {
      setEditing(false);
    }
  };

  return (
    <div
      className="card"
      style={{ padding: "2rem", maxWidth: "640px", marginInline: "auto" }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <div
          className="profile-pill"
          style={{ width: 56, height: 56, fontSize: "1.2rem" }}
        >
          {initials}
        </div>
        <div>
          <h2 style={{ margin: 0 }}>Profile</h2>
          <p className="text-muted">Manage your account information</p>
        </div>
      </div>

      {feedback && (
        <div
          className="card"
          style={{
            padding: "1rem",
            borderLeft: `4px solid ${
              feedback.type === "success" ? "#10b981" : "#dc2626"
            }`,
            marginBottom: "1rem",
          }}
        >
          {feedback.message}
        </div>
      )}

      <dl style={{ margin: 0 }}>
        <div style={{ marginBottom: "1rem" }}>
          <dt className="text-muted">Name</dt>
          <dd style={{ fontWeight: 600 }}>{user.name}</dd>
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <dt className="text-muted">Email</dt>
          <dd style={{ fontWeight: 600 }}>{user.email}</dd>
        </div>
      </dl>

      <form onSubmit={handleSubmit}>
        <label
          htmlFor="address"
          className="text-muted"
          style={{ display: "block", marginBottom: "0.35rem" }}
        >
          Shipping address
        </label>
        <textarea
          id="address"
          value={address}
          readOnly={!editing}
          onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
            setAddress(event.target.value)
          }
          rows={4}
          style={{
            width: "100%",
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
            padding: "0.75rem",
            resize: "vertical",
            background: editing ? "#fff" : "#f8fafc",
          }}
        />
        <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
          {editing ? (
            <>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ color: "#fff" }}
              >
                Save
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setAddress(user.address);
                  setEditing(false);
                }}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setEditing(true)}
            >
              Edit address
            </button>
          )}
          <Link to="/" className="btn btn-outline">
            Back to shop
          </Link>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
