import { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { Paginator } from 'primereact/paginator';
import type { PaginatorPageChangeEvent } from 'primereact/paginator';
import './Home.css';
import ProductCard from '../components/ProductCard';
import ProductService from '@/services/product-service';
import CategoryService from '@/services/category-service';
import type { ICategory, Product, SetNotification } from '@/commons/types';

const PAGE_SIZE = 4;

interface HomeProps { setNotification: SetNotification; }

function Home({ setNotification }: HomeProps) {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null); // null = todas
  const [first, setFirst] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const [products, cats] = await Promise.all([
        ProductService.findAll(),
        CategoryService.findAll(),
      ]);
      if (products.success === true && cats.success === true) {
        setAllProducts(products.data as Product[]);
        setCategories(cats.data as ICategory[]);
      } else {
        setError('Não foi possível carregar os produtos. O servidor está no ar?');
      }
      setLoading(false);
    };
    load();
  }, []);

  const selectCategory = (id: number | null) => {
    setSelectedCategoryId(id);
    setFirst(0); // volta para a primeira página ao trocar o filtro
    window.scrollTo(0, 0);
  };

  // A altura da lista muda de uma página para outra. Voltar ao topo a cada troca evita que o
  // navegador ajuste a rolagem sozinho (scroll anchoring) e deixa o movimento sempre igual.
  const changePage = (e: PaginatorPageChangeEvent) => {
    setFirst(e.first);
    window.scrollTo(0, 0);
  };

  const filtered = selectedCategoryId === null
    ? allProducts
    : allProducts.filter(p => p.category.id === selectedCategoryId);
  const pageProducts = filtered.slice(first, first + PAGE_SIZE);

  if (loading) return <div className="home-container">Carregando produtos...</div>;
  if (error) return <div className="home-container">{error}</div>;

  return (
    <div className="container home-container">
      <h1 className="home-title">Nossos Produtos de Macramê</h1>

      <div className="category-menu">
        <Button label="Todos"
          className={`category-button ${selectedCategoryId === null ? 'active' : ''}`}
          onClick={() => selectCategory(null)} />
        {categories.map(c => (
          <Button key={c.id} label={c.name}
            className={`category-button ${selectedCategoryId === c.id ? 'active' : ''}`}
            onClick={() => selectCategory(c.id ?? null)} />
        ))}
      </div>

      <div className="grid">
        {pageProducts.map(product => (
          <div key={product.id} className="col-12 sm:col-6 md:col-4 lg:col-3 mb-3">
            <ProductCard product={product} setNotification={setNotification} />
          </div>
        ))}
      </div>

      <Paginator first={first} rows={PAGE_SIZE} totalRecords={filtered.length}
        onPageChange={changePage} />
    </div>
  );
}

export default Home;