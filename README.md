# Flash Flow 2.0

Aplicacao full-stack para gerenciamento de flashcards de estudo, com API em Express + TypeScript + SQLite e front-end em React + Vite + TypeScript.

## Estrutura

- `server`: API REST para CRUD de flashcards
- `web`: interface web para criar, listar, editar, excluir e filtrar flashcards

## Variaveis de ambiente

Backend em `.env` dentro de `server`:

```env
PORT=3333
DATABASE_URL=./data/flashflow.db
```

Frontend em `.env` dentro de `web`:

```env
VITE_API_URL=/api
```

## Como rodar

1. Instale as dependencias com `npm install`
2. Copie `.env.example` para `server/.env`
3. Copie `web/.env.example` para `web/.env`
4. Rode `npm run dev:server`
5. Em outro terminal, rode `npm run dev:web`

## Endpoints

- `GET /health`
- `GET /categories`
- `GET /flashcards`
- `POST /flashcards`
- `PUT /flashcards/:id`
- `DELETE /flashcards/:id`
