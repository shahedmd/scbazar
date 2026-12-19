begin;

alter table public.products
  add column price numeric(10, 2) not null,
  add column offer_price numeric(10, 2),
  add column description text,
  add column "usage" text,
  add column health_benefits text,
  add column is_top_selling boolean not null default false,
  add column is_premium boolean not null default false,
  add constraint products_price_positive
    check (price > 0),
  add constraint products_offer_price_valid
    check (
      offer_price is null
      or (offer_price > 0 and offer_price < price)
    );

comment on column public.products.price is
  'Regular customer-facing product price.';
comment on column public.products.offer_price is
  'Optional active offer price; null means the product is not on offer.';
comment on column public.products.description is
  'Customer-facing product description.';
comment on column public.products."usage" is
  'Customer-facing product usage information.';
comment on column public.products.health_benefits is
  'Customer-facing product health benefits.';
comment on column public.products.is_top_selling is
  'Manually managed flag for the homepage top-selling section.';
comment on column public.products.is_premium is
  'Manually managed flag for the homepage premium section.';

commit;
