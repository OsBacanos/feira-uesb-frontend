# Feira UESB Frontend

Catálogo responsivo da Feira UESB em Next.js.

```sh
npm ci
npm run dev
```

Abra [o site local](http://127.0.0.1:3012).

Configure `FEIRA_API_URL` no servidor ou em `.env.local` com a URL do backend. O frontend aceita o endereço com ou sem o sufixo `/api/v1`. Sem essa configuração, o site exibe a vitrine de produtos com preços de referência.

Ao abrir o catálogo com a API configurada, a data de hoje ou a próxima data publicada é selecionada no horário da Bahia. Quando só há datas anteriores, a mais recente é exibida.

Com a API configurada, o cadastro de feirante e o login usam o backend. O Next.js recebe o JWT do login, mantém a sessão em cookie `HttpOnly` e consulta o perfil no backend antes de abrir a área correspondente.

O feirante pode listar suas barracas, solicitar uma nova barraca e cadastrar produtos. O organizador pode consultar solicitações pendentes e aprovar ou rejeitar uma barraca. A publicação no catálogo depende da aprovação.

Para testar com o Docker Compose do backend no mesmo computador, use `FEIRA_API_URL=http://127.0.0.1:7070`. O banco inicial precisa de um organizador, uma data de feira e uma categoria ativa para testar o cadastro e a aprovação de barracas.
