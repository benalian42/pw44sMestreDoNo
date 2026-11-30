-- 1. Tabela de Usuários (users)
INSERT INTO users (id, username, email, display_name, password) VALUES (1, 'joao.silva', 'joao.silva@email.com', 'João Silva', '$2a$10$exemploHashSenha123');
INSERT INTO users (id, username, email, display_name, password) VALUES (2, 'maria.souza', 'maria.souza@email.com', 'Maria Souza', '$2a$10$exemploHashSenha456');
-- Avança a sequência para evitar conflito de PK com IDs gerados automaticamente nos testes
ALTER TABLE users ALTER COLUMN id RESTART WITH 100;

-- 2. Tabela de Categorias (categories)
INSERT INTO categories (id, name) VALUES (1, 'Decoração de Parede');
INSERT INTO categories (id, name) VALUES (2, 'Suportes de Plantas');
INSERT INTO categories (id, name) VALUES (3, 'Acessórios');
INSERT INTO categories (id, name) VALUES (4, 'Utilidades Domésticas');
ALTER TABLE categories ALTER COLUMN id RESTART WITH 100;

-- 3. Tabela de Produtos (produtos)
-- As imagens ficam em src/main/resources/static/images/products e são servidas pelo Spring em /images/products/<arquivo>
INSERT INTO produtos (id, name, description, price, image_url, category_id) VALUES (1, 'Painel de Macramê ''Sonho Boho''', 'Painel de parede em macramê feito à mão, perfeito para adicionar um toque boêmio à decoração da sua casa. Feito com cordão de algodão natural.', 75.00, 'http://localhost:8081/images/products/painel1.jpg', 1);
INSERT INTO produtos (id, name, description, price, image_url, category_id) VALUES (2, 'Suporte de Plantas em Macramê ''Abraço Verde''', 'Elegante suporte de plantas em macramê, ideal para exibir suas plantas favoritas. Adequado para vários tamanhos de vasos.', 45.00, 'http://localhost:8081/images/products/suporte-plantas.jpg', 2);
INSERT INTO produtos (id, name, description, price, image_url, category_id) VALUES (3, 'Chaveiro de Macramê ''Nó Oceano''', 'Chaveiro de macramê estiloso, um acessório perfeito para suas chaves ou bolsa. Disponível em várias cores.', 15.00, 'http://localhost:8081/images/products/chaveiro.jpg', 3);
INSERT INTO produtos (id, name, description, price, image_url, category_id) VALUES (4, 'Descanso de Copos em Macramê (Conjunto de 4) ''Charme Rústico''', 'Conjunto de quatro descansos de copos em macramê feitos à mão, protegendo suas superfícies com elegância rústica.', 30.00, 'http://localhost:8081/images/products/descanso.jpg', 4);
INSERT INTO produtos (id, name, description, price, image_url, category_id) VALUES (5, 'Prateleira de Macramê ''Oásis Flutuante''', 'Bela prateleira flutuante em macramê, combinando funcionalidade com design artístico. Perfeita para pequenos itens decorativos.', 90.00, 'http://localhost:8081/images/products/prateleira.jpg', 1);
ALTER TABLE produtos ALTER COLUMN id RESTART WITH 100;

-- 4. Tabela de Endereços (addresses)
INSERT INTO addresses (id, user_id, street, number, complement, neighborhood, city, state, address_number) VALUES (1, 1, 'Rua das Flores', '123', 'Apto 42', 'Centro', 'São Paulo', 'SP', '01001-000');
INSERT INTO addresses (id, user_id, street, number, complement, neighborhood, city, state, address_number) VALUES (2, 2, 'Avenida Brasil', '1500', 'Bloco B', 'Jardins', 'Rio de Janeiro', 'RJ', '20040-000');
ALTER TABLE addresses ALTER COLUMN id RESTART WITH 100;

-- 5. Tabela de Pedidos (orders)
INSERT INTO orders (id, data, user_id, address_id, payment_method, shipping) VALUES (1, '2026-09-22T14:30:00', 1, 1, 'PIX', 15.00);
INSERT INTO orders (id, data, user_id, address_id, payment_method, shipping) VALUES (2, '2026-09-22T16:00:00', 2, 2, 'CREDIT_CARD', 20.00);
ALTER TABLE orders ALTER COLUMN id RESTART WITH 100;

-- 6. Tabela de Itens do Pedido (itensDoPedido) - sem autoincrement, PK composta
INSERT INTO itensDoPedido (order_id, product_id, price, quantity) VALUES (1, 1, 75.00, 1);
INSERT INTO itensDoPedido (order_id, product_id, price, quantity) VALUES (1, 2, 45.00, 2);
INSERT INTO itensDoPedido (order_id, product_id, price, quantity) VALUES (2, 3, 15.00, 1);