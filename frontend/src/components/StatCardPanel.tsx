import React from "react";

type StatCardPanelProps = {
  children: React.ReactNode;
  className: string;
};

const StatCardPanel: React.FC<StatCardPanelProps> = ({ children, className }) => (
  <section className={`rounded-2xl border border-white/80 bg-white/85 p-3 shadow-[0_8px_30px_rgba(37,70,170,0.07)] backdrop-blur sm:p-4 ${className}`}>
    {children}
  </section>
);

export default StatCardPanel;
