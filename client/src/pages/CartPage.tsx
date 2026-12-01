import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import cart from '../utils/cart';
import type { CartItem } from '@/commons/types';
import './CartPage.css';

function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const updateCart = () => {
      setCartItems([...cart.get()]);
    };
    updateCart();
    const unsubscribe = cart.subscribe(updateCart);
    return () => unsubscribe();
  }, []);

  // Toda remoção pede confirmação: não há como desfazer. O foco inicial fica em "Cancelar".
  const removeItem = (item: CartItem) =>
    confirmDialog({
      header: 'Remover item',
      message: `Deseja remover "${item.name}" do carrinho?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Remover',
      rejectLabel: 'Cancelar',
      acceptClassName: 'p-button-danger',
      defaultFocus: 'reject',
      accept: () => cart.remove(item.id),
    });
  const increaseQuantity = (item: CartItem) => cart.add(item);
  // com 1 unidade, diminuir equivale a remover o item, então também confirma
  const decreaseQuantity = (item: CartItem) => {
    if (item.quantity > 1) {
      cart.decreaseQuantity(item.id);
    } else {
      removeItem(item);
    }
  };
  const clearCart = () =>
    confirmDialog({
      header: 'Limpar carrinho',
      message: 'Deseja remover todos os itens do carrinho?',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Limpar',
      rejectLabel: 'Cancelar',
      acceptClassName: 'p-button-danger',
      defaultFocus: 'reject',
      accept: () => cart.clear(),
    });
  const handleCheckout = () => navigate('/checkout');

  const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

  const productBody = (item: CartItem) => (
    <div className="flex align-items-center">
      <img src={item.imageUrl} alt={item.name} className="cart-item-image mr-3" />
      <h5>{item.name}</h5>
    </div>
  );

  const quantityBody = (item: CartItem) => (
    <div className="flex justify-content-center align-items-center">
      <Button icon="pi pi-minus-circle" text rounded size="small" aria-label="Diminuir quantidade" onClick={() => decreaseQuantity(item)} />
      <span className="mx-2">{item.quantity}</span>
      <Button icon="pi pi-plus-circle" text rounded size="small" aria-label="Aumentar quantidade" onClick={() => increaseQuantity(item)} />
    </div>
  );

  const removeBody = (item: CartItem) => (
    <Button icon="pi pi-trash" size="small" severity="danger" aria-label="Remover item" onClick={() => removeItem(item)} />
  );

  return (
    <div className="container my-5 cart-container">
      <ConfirmDialog />
      <h1 className="text-center mb-4 cart-title">Seu Carrinho de Compras</h1>

      {cartItems.length === 0 ? (
        <div className="text-center">
          <p>Seu carrinho está vazio. <Link to="/">Continue comprando</Link>.</p>
        </div>
      ) : (
        <div className="grid">
          <div className="col-12 lg:col-8">
            <DataTable value={cartItems} dataKey="id" className="cart-items">
              <Column header="Produto" body={productBody} />
              <Column header="Preço" bodyClassName="white-space-nowrap" body={(item: CartItem) => `R$ ${item.price.toFixed(2)}`} />
              <Column header="Quantidade" alignHeader="center" body={quantityBody} />
              <Column header="Total" alignHeader="right" align="right" bodyClassName="white-space-nowrap" body={(item: CartItem) => `R$ ${(item.price * item.quantity).toFixed(2)}`} />
              <Column align="right" body={removeBody} />
            </DataTable>
          </div>
          <div className="col-12 lg:col-4">
            <Card className="cart-summary" title="Resumo da Compra">
              <ul className="summary-list">
                <li>
                  <span>Subtotal:</span>
                  <span>R$ {subtotal.toFixed(2)}</span>
                </li>
                <li className="total">
                  <strong>Total:</strong>
                  <strong>R$ {subtotal.toFixed(2)}</strong>
                </li>
              </ul>
              <small className="block mt-2">O frete é calculado na finalização da compra, de acordo com o endereço.</small>
              <div className="flex flex-column gap-2 mt-4">
                <Button label="Finalizar Compra" onClick={handleCheckout} className="checkout-button" />
                <Button label="Continuar Comprando" onClick={() => navigate('/')} className="continue-shopping-button" />
                <Button label="Limpar Carrinho" icon="pi pi-trash" onClick={clearCart} className="clear-cart-button" />
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export default CartPage;
