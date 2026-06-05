"use client";

import FAQ from "./FAQ";

interface FAQItem {
    question: string;
    answer: string;
}

interface FAQClientProps {
    items: FAQItem[];
}

export default function FAQClient({ items }: FAQClientProps) {
    if (!items || items.length === 0) return null;

    return <FAQ items={items} />;
}
