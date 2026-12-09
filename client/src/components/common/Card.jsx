export default function Card({ children, className = '', ...props }) {
  return (
    <div className={`qb-card ${className}`} {...props}>
      {children}
    </div>
  );
}
