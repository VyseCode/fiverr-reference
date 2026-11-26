import type { GigDTO, PackageDTO } from "@/lib/types";

function withFeatures(
  gig: GigDTO,
  tier: PackageDTO["tier"],
  name: string,
  price: number,
  deliveryDays: number,
  revisions: number,
  features: string[],
): PackageDTO {
  return {
    tier,
    name,
    description: `${name} package for “${gig.title}”`,
    price,
    deliveryDays,
    revisions,
    features,
  };
}

export function packagesFor(gig: GigDTO): PackageDTO[] {
  const base = gig.price;
  const standard = Math.round(base * 1.8);
  const premium = Math.round(base * 3);

  return [
    withFeatures(
      gig,
      "basic",
      "Basic",
      base,
      gig.deliveryDays,
      Math.min(gig.revisions, 1),
      ["Core deliverable", "Source files", `${Math.min(gig.revisions, 1)} revision`],
    ),
    withFeatures(
      gig,
      "standard",
      "Standard",
      standard,
      Math.max(1, gig.deliveryDays - 1),
      Math.min(gig.revisions, 3),
      [
        "Everything in Basic",
        "Higher quality deliverable",
        `${Math.min(gig.revisions, 3)} revisions`,
        "Commercial use",
      ],
    ),
    withFeatures(
      gig,
      "premium",
      "Premium",
      premium,
      Math.max(1, gig.deliveryDays - 2),
      gig.revisions,
      [
        "Everything in Standard",
        "Full package with extras",
        `${gig.revisions} revisions`,
        "Priority support",
        "Dedicated consultation",
      ],
    ),
  ];
}

export function packagePrice(gig: { price: number }, tier: string) {
  if (tier === "standard") return Math.round(gig.price * 1.8);
  if (tier === "premium") return Math.round(gig.price * 3);
  return gig.price;
}

export function packageDelivery(gig: { deliveryDays: number }, tier: string) {
  if (tier === "standard") return Math.max(1, gig.deliveryDays - 1);
  if (tier === "premium") return Math.max(1, gig.deliveryDays - 2);
  return gig.deliveryDays;
}
