import { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import './Home.css'; 
import ProductCard from '../components/cardProduto';
import type { Product, SetNotification } from '@/commons/types';

interface HomeProps {
  setNotification: SetNotification;
}

function Home({ setNotification }: HomeProps) {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('Todos');

  useEffect(() => {
    fetch('/produtos.json')
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json() as Promise<Product[]>;
      })
      .then(data => {
        setAllProducts(data);
        setProducts(data);
        setLoading(false);

        const uniqueCategories = ['Todos', ...new Set(data.map(product => product.category))];
        setCategories(uniqueCategories);
      })
      .catch((error: Error) => {
        setError(error);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (selectedCategory === 'Todos') {
      setProducts(allProducts);
    } else {
      setProducts(allProducts.filter(product => product.category === selectedCategory));
    }
  }, [selectedCategory, allProducts]);

  if (loading) {
    return <div className="home-container">Carregando produtos...</div>;
  }

  if (error) {
    return <div className="home-container">Erro ao carregar produtos: {error.message}</div>;
  }

  return (
    <div className="container home-container">
      <h1 className="home-title">Nossos Produtos de Macramê</h1>

      <div className="category-menu">
        {categories.map(category => (
          <Button
            key={category}
            label={category}
            className={`category-button ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category)}
          />
        ))}
      </div>

      <div className="grid">
        {products.map(product => (
          <div key={product.id} className="col-12 sm:col-6 md:col-4 lg:col-3 mb-3">
            <ProductCard product={product} setNotification={setNotification} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default Home;
