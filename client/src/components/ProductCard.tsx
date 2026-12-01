import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import cart from '../utils/cart';
import type { Product, SetNotification } from '@/commons/types.ts';
import './cardProduto.css';

interface ProductCardProps {
  product: Product;
  setNotification: SetNotification;
}

function ProductCard({ product, setNotification }: ProductCardProps) {

  const handleAddToCart = (event: MouseEvent<HTMLButtonElement>) => {
    cart.add(product);
    setNotification({
      show: true,
      message: `${product.name} adicionado ao carrinho!`,
      x: event.clientX,
      y: event.clientY,
    });
    setTimeout(() => {
      setNotification((prev) => ({ ...prev, show: false }));
    }, 2000);
  };

  const header = (
    <Link to={`/produtos/${product.id}`}>
      <img src={product.imageUrl} className="card-img-top" alt={product.name} />
    </Link>
  );

  const title = <Link to={`/produtos/${product.id}`}>{product.name}</Link>;

  const footer = (
    <>
      <p className="price">R$ {product.price.toFixed(2)}</p>
      <Button
        label="Adicionar ao Carrinho"
        icon="pi pi-cart-plus"
        onClick={handleAddToCart}
        className="w-full"
      />
    </>
  );

  return (
    <Card className="h-full product-card" header={header} title={title} footer={footer}>
      <p className="card-text">{product.description}</p>
    </Card>
  );
}

export default ProductCard;
