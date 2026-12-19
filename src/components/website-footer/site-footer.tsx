import Image from "next/image";
import Link from "next/link";
import styles from "./site-footer.module.css";

const currentYear = 2026;

const supportLinks = [
  { label: "Help", href: "/support" },
  { label: "Hotline", href: "tel:+8801913483915" },
  { label: "Contact", href: "/contact" },
  { label: "Email Us", href: "mailto:contact@scbazar.com" },
];

const accountLinks = [
  { label: "Sign In", href: "/account" },
  { label: "View Cart", href: "/cart" },
  { label: "My Wishlist", href: "/wishlist" },
  { label: "Shipping Details", href: "/shipping" },
];

const quickLinks = [
  { label: "Delivery Details", href: "/shipping" },
  { label: "Customer Support", href: "/support" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
];

type FooterLinkItem = {
  label: string;
  href: string;
};

function FooterLinks({
  heading,
  links,
}: {
  heading: string;
  links: FooterLinkItem[];
}) {
  return (
    <section className={styles.column} aria-label={heading}>
      <h2 className={styles.heading}>{heading}</h2>
      <ul className={styles.linkList}>
        {links.map(({ label, href }) => (
          <li key={label}>
            {href.startsWith("mailto:") || href.startsWith("tel:") ? (
              <a className={styles.footerLink} href={href}>
                {label}
              </a>
            ) : (
              <Link className={styles.footerLink} href={href}>
                {label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function FooterIcon({ name }: { name: "cash" | "email" | "online" | "phone" }) {
  const sharedProps = {
    "aria-hidden": true as const,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.8,
    viewBox: "0 0 24 24",
  };

  switch (name) {
    case "cash":
      return (
        <svg {...sharedProps}>
          <rect x="3" y="6" width="18" height="13" rx="2" />
          <path d="M7 10h.01M17 15h.01M10 12.5a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z" />
        </svg>
      );
    case "email":
      return (
        <svg {...sharedProps}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m4 7 8 6 8-6" />
        </svg>
      );
    case "online":
      return (
        <svg {...sharedProps}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 9h18M7 15h4" />
          <path d="m16 13 2 2 3-3" />
        </svg>
      );
    case "phone":
      return (
        <svg {...sharedProps}>
          <path d="M7 3h3l1.5 4-2 1.5a15 15 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 5 5.2 2 2 0 0 1 7 3Z" />
        </svg>
      );
  }
}

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerMain}>
          <section className={styles.brandColumn} aria-label="About SC Bazar">
            <Link aria-label="SC Bazar home" className={styles.logoPanel} href="/">
              <Image
                alt="SC Bazar — Smart Community Bazar"
                height={70}
                src="/brand/sc-bazar-navbar.webp"
                width={218}
              />
            </Link>
            <p className={styles.tagline}>
              Everyday essentials, all in one place for your community.
            </p>
            <p className={styles.brandNote}>Smart Community Bazar</p>
          </section>

          <div className={styles.linkGroups}>
            <FooterLinks heading="Support" links={supportLinks} />
            <FooterLinks heading="Account" links={accountLinks} />
            <FooterLinks heading="Quick Links" links={quickLinks} />
          </div>

          <section className={styles.contactCard} aria-label="Contact information">
            <span className={styles.contactEyebrow}>We are here to help</span>
            <h2 className={styles.heading}>Contact Info</h2>
            <ul className={styles.contactList}>
              <li>
                <a className={styles.contactLink} href="tel:+8801913483915">
                  <FooterIcon name="phone" />
                  <span>+880 1913-483915</span>
                </a>
              </li>
              <li>
                <a className={styles.contactLink} href="mailto:contact@scbazar.com">
                  <FooterIcon name="email" />
                  <span>contact@scbazar.com</span>
                </a>
              </li>
            </ul>
          </section>
        </div>

        <div className={styles.paymentRow}>
          <div className={styles.paymentIntro}>
            <span className={styles.paymentEyebrow}>Flexible checkout</span>
            <span className={styles.paymentLabel}>Payment options</span>
          </div>
          <div className={styles.paymentMethods}>
            <span className={styles.paymentMethod}>
              <FooterIcon name="cash" />
              <span>Cash on Delivery</span>
            </span>
            <span className={styles.paymentMethod}>
              <FooterIcon name="online" />
              <span>Manual Online Payment</span>
            </span>
          </div>
        </div>

        <div className={styles.copyrightRow}>
          <p>© {currentYear} SC Bazar. All rights reserved.</p>
          <p>Made for our community.</p>
        </div>
      </div>
    </footer>
  );
}
