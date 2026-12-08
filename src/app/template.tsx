export default function Template({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="wealthgrid-page-enter flex min-h-full flex-1 flex-col">
      {children}
    </div>
  );
}
