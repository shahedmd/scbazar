import styles from "./homepage-benefits.module.css";

const benefits = [
  {
    title: "Best Quality, Affordable Price",
    icon: "quality",
  },
  {
    title: "24-Hour Delivery Inside Dhaka City",
    icon: "delivery",
  },
  {
    title: "100% Fresh & Organic Products",
    icon: "fresh",
  },
] as const;

function BenefitIcon({ name }: { name: (typeof benefits)[number]["icon"] }) {
  if (name === "quality") {
    return (
      <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
        <path d="M12 3 19 6v5c0 4.2-2.8 7.7-7 10-4.2-2.3-7-5.8-7-10V6l7-3Z" />
        <path d="m8.5 12 2.2 2.2 4.8-4.8" />
      </svg>
    );
  }

  if (name === "delivery") {
    return (
      <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
        <path d="M2.5 5.5h12v11h-12zM14.5 9h4l3 3.2v4.3h-7" />
        <circle cx="6.5" cy="18.5" r="2" />
        <circle cx="18.5" cy="18.5" r="2" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
      <path d="M20 4c-7 .2-13 2.4-13 8a5 5 0 0 0 5 5c5.6 0 7.8-6 8-13Z" />
      <path d="M4 20c2.5-4 5.2-6.5 10-9" />
    </svg>
  );
}

export default function HomepageBenefits() {
  return (
    <section aria-label="Why shop with SC Bazar" className={styles.section}>
      <ul className={styles.benefitList}>
        {benefits.map(({ icon, title }) => (
          <li className={styles.benefit} key={title}>
            <BenefitIcon name={icon} />
            <span>{title}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
