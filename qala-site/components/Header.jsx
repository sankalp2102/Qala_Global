"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MEGA, MEGA_COLS, MEGA_TILES } from "@/lib/nav";
import { file } from "@/lib/media";
import { SearchIcon, MenuIcon, CloseIcon, ChevronIcon } from "./Icons";
import SearchOverlay from "./SearchOverlay";

export default function Header() {
  const [open, setOpen] = useState(false);       // mega menu
  const [drawer, setDrawer] = useState(false);   // mobile drawer
  const [search, setSearch] = useState(false);
  const [sub, setSub] = useState(false);       // showroom accordion in the drawer
  const pathname = usePathname();
  const timer = useRef(null);

  useEffect(() => { setOpen(false); setDrawer(false); setSearch(false); setSub(false); }, [pathname]);
  useEffect(() => { document.body.style.overflow = drawer || search ? "hidden" : ""; }, [drawer, search]);

  const enter = () => { clearTimeout(timer.current); setOpen(true); };
  const leave = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), 120); };

  return (
    <>
      <header className="header" id="header">
        <div className="container header__inner">
          <button className={"header__burger icon-btn" + (drawer ? " is-open" : "")} aria-label="Toggle menu" aria-expanded={drawer} onClick={(e) => { const h = e.currentTarget.closest("header"); if (h) document.documentElement.style.setProperty("--drawer-top", Math.max(0, h.getBoundingClientRect().bottom) + "px"); setDrawer(!drawer); }}>
            <MenuIcon /><CloseIcon />
          </button>
          <Link className="header__logo" href="/" aria-label="Qala Global"><img src={file("qala_logo_-_black.png", 400)} alt="Qala Global" /></Link>
          <nav className="header__nav" aria-label="Main">
            <ul className="header__nav-items">
              <li className={"header__nav-item has-dropdown" + (open ? " is-open" : "")} onMouseEnter={enter} onMouseLeave={leave}>
                <Link href="/pages/shop" onFocus={enter}>Showroom</Link>
                <div className={"mega" + (open ? " is-visible" : "")} onMouseEnter={enter} onMouseLeave={leave}>
                  <div className="mega__cols">
                    {MEGA_COLS.map((col, ci) => (
                      <div className="mega__col" key={ci}>
                        {col.map((gi) => (
                          <div className="mega__group" key={gi}>
                            <p className="mega__title">{MEGA[gi].title}</p>
                            <ul>{MEGA[gi].links.map(([t, h]) => <li key={h}><Link href={h}>{t}</Link></li>)}</ul>
                          </div>
                        ))}
                        {ci === 2 && <Link className="mega__title mega__explore" href="/pages/shop">Explore full showroom</Link>}
                      </div>
                    ))}
                  </div>
                  <div className="mega__tiles">
                    {MEGA_TILES.map((t) => (
                      <Link key={t.href} href={t.href} className="mega__tile">
                        <img src={file(t.img, 600)} alt="" />
                        <span>{t.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </li>
              <li className="header__nav-item"><Link href="/pages/about-qala">About us</Link></li>
            </ul>
          </nav>
          <div className="header__utils">
            <button className="icon-btn" aria-label="Search" onClick={() => setSearch(true)}><SearchIcon /></button>
          </div>
        </div>
      </header>

      <div className={"drawer" + (drawer ? " is-open" : "")} aria-hidden={!drawer}>
        <div className="drawer__panel">
          <button className="drawer__search" onClick={() => { setDrawer(false); setSearch(true); }}><SearchIcon /> <span>Spring Summer, Vacation Wear, Handwoven...</span></button>
          <ul className="drawer__menu">
            <li>
              <button className={"drawer__link drawer__toggle" + (sub ? " is-open" : "")} aria-expanded={sub} onClick={() => setSub(!sub)}>
                SHOWROOM <ChevronIcon />
              </button>
              <div className={"drawer__sub" + (sub ? " is-open" : "")}>
                <div className="drawer__sub-inner">
                  {MEGA.map((g) => (
                    <div className="drawer__group" key={g.title}>
                      <Link className="drawer__sublink drawer__subtitle" href="/pages/shop">{g.title}</Link>
                      <ul>{g.links.map(([t, h]) => <li key={h}><Link className="drawer__sublink" href={h}>{t}</Link></li>)}</ul>
                    </div>
                  ))}
                  <div className="drawer__group">
                    <Link className="drawer__sublink drawer__subtitle" href="/pages/shop">Explore full showroom</Link>
                    <ul>{MEGA_TILES.map((t) => <li key={t.href}><Link className="drawer__sublink" href={t.href}>{t.label}</Link></li>)}</ul>
                  </div>
                </div>
              </div>
            </li>
            <li><Link className="drawer__link" href="/pages/about-qala">ABOUT US</Link></li>
          </ul>
          <hr className="drawer__rule" />
        </div>
      </div>
      {search && <SearchOverlay onClose={() => setSearch(false)} />}
    </>
  );
}
