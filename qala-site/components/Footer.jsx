import Link from "next/link";
import { FOOTER_CONTACT, FOOTER_INFO } from "@/lib/nav";
import { file } from "@/lib/media";
import { LinkedInIcon, InstagramIcon } from "./Icons";
import { CurrencySelect } from "./CurrencyProvider";

export default function Footer() {
  return (
    <footer className="footer js-fade" id="footer">
      <div className="container">
        <div className="footer__body">
          <div className="footer__cols">
            <div className="footer__col footer__col--lg">
              <Link href="/" className="footer__logo"><img src={file("Qala_Logo_3.png", 400)} alt="Qala Global" /></Link>
              <p className="footer__tagline">Emerging brands, curated picks, and stories of craft.</p>
            </div>
            <div className="footer__col">
              <h4 className="footer__menu-title">Contact</h4>
              <ul>{FOOTER_CONTACT.map(([t, h]) => <li key={h}><Link href={h}>{t}</Link></li>)}</ul>
            </div>
            <div className="footer__col">
              <h4 className="footer__menu-title">Info</h4>
              <ul>{FOOTER_INFO.map(([t, h]) => <li key={h}><Link href={h}>{t}</Link></li>)}</ul>
            </div>
          </div>
          <div className="footer__bottom">
            <p className="footer__copyright">© 2026 - Qala Technologies Private Limited</p>
            <div className="footer__right">
              <CurrencySelect className="footer__currency" />
              <div className="footer__social">
                <a href="https://www.linkedin.com/company/qala-global" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer"><LinkedInIcon /></a>
                <a href="https://www.instagram.com/qala.global" aria-label="Instagram" target="_blank" rel="noopener noreferrer"><InstagramIcon /></a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
