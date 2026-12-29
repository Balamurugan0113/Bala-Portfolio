import type { ReactNode } from 'react';

export default function FlowSection({
  id,
  title,
  shape,
  children,
}: {
  id: string;
  title: string;
  shape?: string;
  children: ReactNode;
}) {
  return (
    <section className={shape ? 'flow staged' : 'flow'} id={id}>
      <div className="wrap">
        {shape && <div className="stage" data-shape={shape} />}
        <h2 className="tl">{title}</h2>
        {children}
      </div>
    </section>
  );
}
