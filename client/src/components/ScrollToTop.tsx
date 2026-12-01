import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Numa SPA o navegador mantém a rolagem da página anterior ao trocar de rota.
// Este componente não desenha nada: só volta ao topo sempre que o caminho (pathname) muda.
function ScrollToTop()
{
    const { pathname } = useLocation();

    useEffect( () =>
    {
        window.scrollTo( 0, 0 );
    }, [pathname] );

    return null;
}

export default ScrollToTop;
