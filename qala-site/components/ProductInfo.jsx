"use client";
import Link from "next/link";
import { useState } from "react";
import { file } from "@/lib/media";
import { CloseIcon } from "./Icons";
import { Price, CurrencySelect } from "./CurrencyProvider";

export default function ProductInfo({ d }) {
  const tabs = [
    { id: "details", label: "Details" },
    { id: "material", label: "Material" },
    { id: "care", label: "Wash & Care" },
    { id: "bulk", label: "Bulk Price" },
    { id: "shipping", label: "Shipping" },
  ];
  const [tab, setTab] = useState("details");
  const [guide, setGuide] = useState(false);
  return (
    <div className="product__content">
      <p className="product__vendor"><Link href={"/collections/" + d.b}>{d.v}</Link></p>
      <h1 className="product__title">{d.t}</h1>
      {d.cat && <p className="product__cat">{d.cat}</p>}
      {d.sc && <button className="size-guide" onClick={() => setGuide(true)}>Size guide</button>}

      <div className="product__tabs">
        <div className="product__tablist" role="tablist">
          {tabs.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} className={"product__tab" + (tab === t.id ? " is-active" : "")} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
        </div>
        <div className="product__panel" role="tabpanel" key={tab}>
          {tab === "details" && <div dangerouslySetInnerHTML={{ __html: d.desc }} />}
          {tab === "material" && <p>{d.mat}</p>}
          {tab === "care" && <p>{d.care}</p>}
          {tab === "bulk" && (
            <div>
              <p className="pricing-title">Pricing</p>
              <table className="pricing-table"><tbody>
                {d.price != null && <tr><td>Landed Price</td><td><Price inr={d.price} /></td></tr>}
                <tr><td>Minimum Order Quantity</td><td>{d.moq} Pieces</td></tr>
              </tbody></table>
              <div className="pricing-currency"><span>Show prices in</span><CurrencySelect /></div>
            </div>
          )}
          {tab === "shipping" && <p>{d.ship}</p>}
        </div>
      </div>

      {guide && (
        <div className="lightbox" role="dialog" aria-label="Size guide" onClick={() => setGuide(false)}>
          <div className="lightbox__inner" onClick={(e) => e.stopPropagation()}>
            <button className="icon-btn lightbox__close" aria-label="Close" onClick={() => setGuide(false)}><CloseIcon /></button>
            <img src={file(d.sc, 1800)} alt="Size guide" />
          </div>
        </div>
      )}
    </div>
  );
}
