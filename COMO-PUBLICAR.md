# Página da planilha — como colocar no ar e manter

Fonte: `pagina-planilha/index.html` (repo principal, privado).
Cópia pública: `pacheco171/planilha-personalizada` (GitHub Pages).

## 1. Publicar (uma vez) — rodar com `!` no Claude Code
O repositório público já foi criado; falta o primeiro envio:

```
cd C:\WWW\videos-ia\pagina-planilha
git branch -M main
git push -u origin main
gh api -X POST repos/pacheco171/planilha-personalizada/pages -f "source[branch]=main" -f "source[path]=/"
```

O link sai como **https://pacheco171.github.io/planilha-personalizada/** (leva ~1 min para o primeiro build).

## 2. Ligar o pagamento
No fim do `index.html`:

```js
const CHECKOUT = "https://mpago.la/SEU-LINK";   // Mercado Pago / InfinitePay
const WHATSAPP = "5511999999999";               // opcional: botão extra no pedido
```

Com o `CHECKOUT` preenchido, o botão do topo passa a cobrar e o aviso "Prévia" desaparece.
O mesmo link vai em `ferramentas/instagram/.pagamento.json` (`{"preco":"R$ 9,90","link":"..."}`)
para a DM automática do comentário `PERSONALIZADA`.

## 3. Fluxo completo
1. Short `ia-planilha` → "Comenta PERSONALIZADA".
2. `auto-planilha.mjs` responde o comentário e manda a DM com o link de pagamento.
3. Pagamento (Mercado Pago) → a página de retorno pode ser esta mesma página, âncora `#pedido`.
4. A pessoa marca as opções, toca em "Montar meu pedido", copia e manda no direct.
5. Você monta e devolve o PDF no direct; garantia de 7 dias.

## 4. Automatizar o recebimento (opcional)
Hoje o pedido é copiado/colado no direct. Para cair sozinho numa pasta/planilha, o caminho é um
formulário com webhook (Google Forms ou Tally) com as mesmas perguntas que estão na página, e a página
passa a linkar para ele depois do pagamento.
