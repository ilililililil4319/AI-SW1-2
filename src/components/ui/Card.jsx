// Card — 흰 상자 틀. props: as(어떤 태그로 그릴지, 기본 article), className
export default function Card({ as: Tag = 'article', className = '', children, ...rest }) {
  return (
    <Tag className={`card ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  );
}
