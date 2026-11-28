import React from 'react';
import { motion } from 'framer-motion';
import { Camera, Megaphone, Image } from 'lucide-react';

const WORKFLOWS = [
  {
    icon: Camera,
    title: 'Product photography',
    description: 'Create product angles, lifestyle scenes, and studio-style packshots from existing product images.',
  },
  {
    icon: Megaphone,
    title: 'Campaign creative',
    description: 'Explore ad concepts, hooks, and visual directions for paid social campaigns before production.',
  },
  {
    icon: Image,
    title: 'Catalog preparation',
    description: 'Prepare consistent product cutouts and clean backgrounds for marketplace and D2C listings.',
  },
];

export const BounceCardsSection: React.FC = () => (
  <section id="stories" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-stone-50/50 border-t border-stone-200 font-manrope">
    <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
      <p className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
        Creative workflows
      </p>
      <h2 className="font-lora text-3xl sm:text-4xl md:text-5xl font-bold text-zinc-900 tracking-tight">
        One platform for everyday creative work
      </h2>
      <p className="mt-3 text-base text-stone-600 font-normal">
        Move from product images to campaign assets and catalog-ready visuals in one workflow.
      </p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 max-w-6xl mx-auto">
      {WORKFLOWS.map((item, index) => {
        const Icon = item.icon;
        return (
          <motion.article
            key={item.title}
            className="rounded-3xl bg-white border border-stone-200 p-7 sm:p-8 shadow-sm flex flex-col min-h-[230px]"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, delay: index * 0.07 }}
          >
            <div className="w-11 h-11 rounded-2xl bg-stone-100 text-zinc-900 flex items-center justify-center mb-6">
              <Icon className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-bold text-lg text-zinc-900 mb-2">{item.title}</h3>
            <p className="text-sm leading-relaxed text-stone-600">{item.description}</p>
          </motion.article>
        );
      })}
    </div>
  </section>
);
