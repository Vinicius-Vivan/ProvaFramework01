# Reserva de Equipamentos

Aplicacao Vue 3 + Vuetify 3 desenvolvida para a disciplina **Frameworks Modernos para Desenvolvimento de Sistemas** (UNEMAT — TADS).
O sistema permite cadastrar equipamentos, realizar reservas, acompanhar o status de uso e consultar informacoes institucionais da equipe.

## Visao geral

- CRUD completo de equipamentos com armazenamento em `localStorage`.
- Pagina inicial com cards, filtros e dialogo de reserva.
- Pagina de gerenciamento com edicao, reserva, liberacao e exclusao.
- Pagina "Sobre" com metrica por categoria, integrantes do grupo e detalhes tecnicos.
- Componentes reutilizaveis (`EquipamentoForm`, `ReservaDialog`) demonstrando uso de props, emits e `v-model`.

## Requisitos

- **Roteamento**: `vue-router` com rotas `/` (Dashboard), `/Cadastro`, `/Gerenciar`, `/Sobre`.
- **Componentes**: formulários, dialogs e cards reutilizaveis com props/emit.
- **Diretivas**: uso de `v-for`, `v-if/else`, `v-bind`, `v-on`, `v-model` em todos os fluxos.
- **Vuetify 3**: layout com `v-app`, `v-navigation-drawer`, `v-app-bar`, cards, chips, tabelas, dialogs, snackbars.
- **Persistencia**: dados guardados em `localStorage` (`equipamentos-reservas`) com sincronizacao automatica.
- **CRUD**: criar, listar, editar, reservar/liberar e remover equipamentos.

## Requisitos de ambiente

- Node.js
- npm 9+

## Como executar

```bash
npm install
npm run dev
```

O Vite iniciara o projeto em `http://localhost:5173` por padrao. Ajuste a porta com `--port` se necessario.

Para build de producao:

```bash
npm run build
npm run preview
```

## Estrutura de rotas

| Rota        | Descricao                                                    |
|-------------|--------------------------------------------------------------|
| `/`         | Dashboard com busca, filtros, cards e reserva rapida.        |
| `/Cadastro` | Formulario para cadastrar equipamentos e resumo de status.   |
| `/Gerenciar`| Tabela com edicao, reserva/liberacao e remocao de itens.     |
| `/Sobre`    | Informacoes do sistema, estatisticas e dados do grupo.       |


## Persistencia em localStorage

Todos os equipamentos sao armazenados em `localStorage` utilizando a chave `equipamentos-reservas`. As operacoes do composable `useEquipamentos` garantem sincronizacao imediata apos qualquer alteracao.

## Checklist rapido

- [x] 3+ rotas funcionando
- [x] CRUD completo
- [x] Vuetify aplicado em todo o layout
- [x] v-for / v-if / v-bind / v-on / v-model
- [x] Persistencia em localStorage
- [x] README com instrucoes

## Autor

- Vinicius Vivan de Lima 

