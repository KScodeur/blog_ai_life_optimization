"use client";

import { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQProps {
  items: FAQItem[];
}

export default function FAQ({ items }: FAQProps) {
  const [openIndexes, setOpenIndexes] = useState<number[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, [items]);

  const toggleIndex = (index: number) => {
    setOpenIndexes((prevOpenIndexes) =>
      prevOpenIndexes.includes(index)
        ? prevOpenIndexes.filter((i) => i !== index)
        : [...prevOpenIndexes, index]
    );
  };

  if (!items || items.length === 0) return null;

  return (
    <div className="w-full space-y-4 border-t border-zinc-200 dark:border-zinc-800 pt-8 mt-12">
      <h3 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight mb-6">
        Questions fréquemment posées
      </h3>
      <div className="space-y-3">
        {items.map((item, index) => {
          const isOpen = openIndexes.includes(index);
          return (
            <div
              key={index}
              className="rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 overflow-hidden transition-colors"
            >
              <button
                type="button"
                onClick={() => toggleIndex(index)}
                className="w-full px-5 py-4 text-left flex items-center justify-between font-semibold text-zinc-900 dark:text-zinc-100 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                aria-expanded={isOpen}
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${isOpen ? "transform rotate-180" : ""
                    }`}
                />
              </button>

              {isOpen && (
                <div className="px-5 pb-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 animate-fade-in bg-white dark:bg-zinc-900">
                  <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/50">
                    {item.answer}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
