import { Link } from 'react-router-dom';
import { Menubar } from 'primereact/menubar';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Badge } from 'primereact/badge';
import type { MenuItem } from 'primereact/menuitem';
import logo from '../assets/img/logo.png';
import './header.css'; // Import the CSS file

interface HeaderProps {
  cartItemCount: number;
}

const links: { label: string; to: string }[] = [
  { label: 'Início', to: '/' },
  { label: 'Produtos', to: '/produtos' },
  { label: 'Login', to: '/login' },
  { label: 'Cadastro', to: '/cadastro' },
];

const items: MenuItem[] = links.map(({ label, to }) => ({
  label,
  template: () => (
    <Link to={to} className="nav-link">{label}</Link>
  ),
}));

function Header({ cartItemCount }: HeaderProps) {
  const start = (
    <Link to="/" className="logo">
      <span>Mestre do</span>
      <img className="logo-image" src={logo} alt="Nó" />
    </Link>
  );

  const end = (
    <div className="flex align-items-center gap-3">
      <form className="flex gap-2 search-bar" onSubmit={(e) => e.preventDefault()}>
        <InputText type="search" placeholder="Buscar produtos..." aria-label="Buscar" />
        <Button type="submit" icon="pi pi-search" aria-label="Buscar" />
      </form>
      <Link to="/carrinho" className="nav-link cart-icon flex align-items-center" aria-label="Carrinho">
        <i className="pi pi-shopping-cart"></i>
        {cartItemCount > 0 && <Badge value={cartItemCount} severity="danger" className="ml-1" />}
      </Link>
    </div>
  );

  return (
    <header className="header">
      <Menubar model={items} start={start} end={end} />
    </header>
  );
}

export default Header;
