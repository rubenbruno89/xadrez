# Publicar o Xadrez Online no servidor

Requisitos: servidor Linux com **Node.js 18+** (VPS, Render, Railway, Fly.io etc.).

## 1. Enviar os arquivos
Copie `server.js`, `index.html` e `package.json` para uma pasta, por exemplo `/var/www/xadrez`.

## 2. Manter rodando (PM2)
```bash
npm install -g pm2
cd /var/www/xadrez
PORT=3000 pm2 start server.js --name xadrez
pm2 save && pm2 startup
```

## 3. Domínio e HTTPS (Nginx)
1. Copie `nginx-xadrez.conf` para `/etc/nginx/sites-available/` e ative com link em `sites-enabled`.
2. Ajuste o `server_name` para o seu domínio.
3. `sudo nginx -t && sudo systemctl reload nginx`
4. HTTPS: `sudo certbot --nginx -d xadrez.seudominio.com`

Não remova `proxy_buffering off`: sem ele o jogo não atualiza em tempo real.

## Alternativa: Docker
```bash
docker build -t xadrez .
docker run -d --restart unless-stopped -p 3000:3000 --name xadrez xadrez
```

## Plataformas gratuitas/baratas (Render, Railway, Fly.io)
Envie a pasta para um repositório, crie um "Web Service" Node, comando de início `node server.js`. A plataforma define a variável `PORT` automaticamente.

## Observações
- As salas ficam na memória: reiniciar o servidor apaga as partidas em andamento.
- Plano gratuito que "dorme" por inatividade também perde as salas.
- O botão de encurtar usa o is.gd e precisa que o servidor tenha acesso à internet.
