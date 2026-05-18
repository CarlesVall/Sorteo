type EmptyStateProps = {
  title: string;
  description: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-[#d4af37] bg-[#e7f0df] p-5 text-center">
      <p className="text-sm font-semibold text-[#111111]">{title}</p>
      <p className="mt-1 text-sm text-[#064d38]">{description}</p>
    </div>
  );
}
