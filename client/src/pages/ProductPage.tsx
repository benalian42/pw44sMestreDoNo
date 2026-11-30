import { useState, useEffect } from 'react';
import type { ChangeEvent, MouseEvent } from 'react';
import { useParams } from 'react-router-dom';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import cart from '../utils/cart';
import type { Product, SetNotification } from '@/commons/types';
import './ProductPage.css';

interface ProductPageProps {
  setNotification: SetNotification;
}

function ProductPage({ setNotification }: ProductPageProps) {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [mainImage, setMainImage] = useState('');
  const [cep, setCep] = useState('');
  const [frete, setfrete] = useState<number | null>(null);

  useEffect(() => {
    fetch('/produtos.json')
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json() as Promise<Product[]>;
      })
      .then(data => {
        const foundProduct = data.find(p => p.id === parseInt(id ?? ''));
        if (foundProduct) {
          setProduct(foundProduct);
          setMainImage(foundProduct.imageUrl); // Set initial main image
        } else {
          setError(new Error('Produto não encontrado.'));
        }
        setLoading(false);
      })
      .catch((error: Error) => {
        setError(error);
        setLoading(false);
      });
  }, [id]);

  const handleAddToCart = (event: MouseEvent<HTMLButtonElement>) => {
    if (!product) return;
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

  const handleCepChange = (e: ChangeEvent<HTMLInputElement>) => {
    setCep(e.target.value);
  };

  const handleCalculateFreight = () => {
    if (cep.length === 8 && !isNaN(Number(cep))) {
      const estimatedCost = (parseInt(cep.substring(0, 2)) % 5) * 5 + 10; // Simple simulation
      setfrete(estimatedCost);
    } else {
      setfrete(null);
      alert('Frete inválido');
    }
  };

  if (loading) {
    return <div className="container text-center mt-5">Carregando produto...</div>;
  }

  if (error) {
    return <div className="container text-center mt-5">Erro: {error.message}</div>;
  }

  if (!product) {
    return <div className="container text-center mt-5">Produto não encontrado.</div>;
  }

  const images = [product.imageUrl, product.imageUrl, product.imageUrl]; 

  return (
    <div className="container my-5">
      <div className="grid">
        <div className="col-12 md:col-6 product-image-gallery">
          <img src={mainImage} alt={product.name} className="main-image" />
          <div className="thumbnail-gallery flex gap-2 mt-2">
            {images.map((img, index) => (
              <img
                key={index}
                src={img}
                alt={`${product.name} thumbnail ${index + 1}`}
                className={`thumbnail ${img === mainImage ? 'active' : ''}`}
                onClick={() => setMainImage(img)}
              />
            ))}
          </div>
        </div>
        <div className="col-12 md:col-6 product-info">
          <h1>{product.name}</h1>
          <p className="price">R$ {product.price.toFixed(2)}</p>
          <p className="description">{product.description}</p>
          
          <div className="freight-calculator my-4">
            <h3>Calcular Frete</h3>
            <div className="p-inputgroup">
              <InputText
                placeholder="Digite seu CEP (8 dígitos)"
                value={cep}
                onChange={handleCepChange}
                maxLength={8}
              />
              <Button label="Calcular" outlined severity="secondary" onClick={handleCalculateFreight} />
            </div>
            {frete !== null && (
              <p className="mt-2">Frete estimado: R$ {frete.toFixed(2)}</p>
            )}
          </div>

          <Button label="Adicionar ao Carrinho" size="large" className="add-to-cart-button" onClick={handleAddToCart} />
        </div>
      </div>
    </div>
  );
}

export default ProductPage;
