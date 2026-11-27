"use client";
export default function QuickViewButton({ handle }) {
  return (
    <button type="button" className="card-quickview" onClick={() => window.dispatchEvent(new CustomEvent("qala:quickview", { detail: handle }))}>
      Quick view
    </button>
  );
}
