
import type {
    FashionService,
    AffiliateProduct,
} from "../types/fashion";

/* =========================
   SERVICES
========================= */

export const mockFashionServices: FashionService[] = [
    {
        id: "makeup",
        name: "Makeup",
        href: "/services#makeup",
        hint: "Glow • Glam • Precision",
        description:
            "Luxury makeup artistry for weddings, events, and editorial looks.",
        images: ["/makeup.png"],
        color: "#ec4899",
    },
    {
        id: "braiding",
        name: "Braiding",
        href: "/services#braiding",
        hint: "Detail • Culture • Art",
        description:
            "Intricate braiding styles with cultural and modern fusion.",
        images: ["/braiding.png"],
        color: "#fbbf24",
    },
    {
        id: "sewing",
        name: "Sewing",
        href: "/services#sewing",
        hint: "Tailored • Crafted • Fit",
        description:
            "Custom tailoring and fashion design with luxury finish.",
        images: ["/sewin.png"],
        color: "#a855f7",
    },
    {
        id: "dreadlocks",
        name: "Dreadlocks",
        href: "/services#dreadlocks",
        hint: "Natural • Identity • Strength",
        description:
            "Professional dreadlock styling and maintenance services.",
        images: ["/braiding.png"],
        color: "#10b981",
    },
    {
        id: "wigs-barbering",
        name: "Wigs & Barbering",
        href: "/services#wigs-barbering",
        hint: "Sharp • Clean • Defined",
        description:
            "Premium wig installation and precision barbering.",
        images: ["/barbering.png"],
        color: "#3b82f6",
    },
];

/* =========================
   AFFILIATE PRODUCTS
========================= */

export const mockAffiliateProducts: AffiliateProduct[] = [
    {
        id: "aff-1",
        serviceId: "makeup",
        name: "Pro Makeup Brush Set",
        price: "₺950",
        image: "/makeup.png",
        platform: "trendyol",
        affiliateUrl: "https://www.trendyol.com",
        tag: "Best Seller",
    },
    {
        id: "aff-2",
        serviceId: "braiding",
        name: "Hair Beads Styling Kit",
        price: "₺620",
        image: "/braiding.png",
        platform: "hepsiburada",
        affiliateUrl: "https://www.hepsiburada.com",
        tag: "Stylist Pick",
    },
    {
        id: "aff-3",
        serviceId: "wigs-barbering",
        name: "HD Lace Wig Kit",
        price: "₺2.850",
        image: "/barbering.png",
        platform: "amazon",
        affiliateUrl: "https://www.amazon.com.tr",
        tag: "Premium",
    },
];
/** Bookable sessions shown on the gallery page. */
export const galleryItems = [
    {
        id: "svc-makeup",
        name: "Makeup Session",
        serviceId: "makeup",
        img: "/makeup.png",
    },
    {
        id: "svc-braiding",
        name: "Braiding Session",
        serviceId: "braiding",
        img: "/braiding.png",
    },
    {
        id: "svc-sew-in",
        name: "Sew-in Session",
        serviceId: "sewing",
        img: "/sewin.png",
    },
    {
        id: "svc-barbering",
        name: "Barbering Session",
        serviceId: "wigs-barbering",
        img: "/barbering.png",
    },
];
