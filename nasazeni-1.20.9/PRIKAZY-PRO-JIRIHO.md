# Příkazy nasazení etap — backend 1.20.8, Control 1.20.9, web 1.20.8

Zařízení: server, prompt `uadmin@tatovacesta`. Každý krok jeden
kopírovatelný blok, po každém poslat výpis Sofii.
Balíčky jsou na GitHubu ve větvi `nasazeni-1.20.9` (base64).
Schválil Jiří 15. 12. 2026 22:16 Europe/Prague.
Aplikace/APK zůstávají 1.20.4/12008.

## Krok 1 — stažení z GitHubu, SHA, read-only kontrola

```bash
mkdir -p /tmp/sam1209 && cd /tmp/sam1209 && for f in bezpecne-se-samem-backend-1.20.8.tar.gz synthesis-control-1.20.9.tar.gz bezpecne-se-samem-web-1.20.8-delta.tar.gz; do curl -fsSL -o $f.b64 https://raw.githubusercontent.com/jirisar7-eng/bezpecne-se-samem/nasazeni-1.20.9/nasazeni-1.20.9/$f.b64 && base64 -d $f.b64 > $f; done && printf '%s\n' 'c985b46d83cabc23f024e573b1d39288d2252e9a50bdffa9155a8d3719f15cf3  bezpecne-se-samem-backend-1.20.8.tar.gz' '31336277f4c35de4cf45f9dc53f212d4742b11822b8ddfc8e7268e7910e76a80  synthesis-control-1.20.9.tar.gz' 'ca54f904c2cc96c2388e95b40cb5790dca8816c03d9815f64e9bd960ba5bf511  bezpecne-se-samem-web-1.20.8-delta.tar.gz' > SHA256SUMS.txt && sha256sum -c SHA256SUMS.txt && whoami && hostname && docker ps --format '{{.Names}} {{.Image}} {{.Status}}' | grep -E 'zachranar|synthesis|caddy' && docker inspect zachranar-api --format '{{json .HostConfig.ExtraHosts}}' && docker exec zachranar-web wget -qO- http://zachranar-api:3001/api/version | head -c 200; echo; docker exec zachranar-web wget -qO- http://synthesis-control:8787/healthz; echo
```

Očekávané: 3x OK, uadmin, tatovacesta, backend 1.20.7,
Control 1.20.8 healthy, extra host mail 172.22.1.253.
Když SHA nesedí nebo verze/extra host nesedí: STOP, poslat výpis.

## Krok 2 — záloha a backend 1.20.8

```bash
mkdir -p ~/zaloha-1.20.8-20261215 && docker exec zachranar-api sh -c 'cd /data && tar -cf - .' > ~/zaloha-1.20.8-20261215/backend-data.tar && cp -a ~/synthesis-control/data ~/zaloha-1.20.8-20261215/control-data && cp -a ~/maly-zachranar/dist ~/zaloha-1.20.8-20261215/dist && docker tag $(docker inspect -f '{{.Image}}' zachranar-api) zachranar-api:zaloha-1.20.7 && docker tag $(docker inspect -f '{{.Image}}' synthesis-control) synthesis-control:zaloha-1.20.8 && cd /tmp/sam1209 && mkdir -p backend-src && tar -xzf bezpecne-se-samem-backend-1.20.8.tar.gz -C backend-src && cp -a backend-src/. ~/maly-zachranar/backend/ && cd ~/maly-zachranar/backend && docker build -t zachranar-api:1.20.8 . && docker stop zachranar-api && docker rm zachranar-api && docker run -d --name zachranar-api --restart unless-stopped --network tatovacesta_app_network --env-file ~/maly-zachranar/backend/.env -e APK_DOWNLOAD_DIR=/download -v ~/maly-zachranar/backend/data:/data -v ~/maly-zachranar/download:/download:ro -v ~/zachranar-secrets/mail-ca.pem:/run/secrets/mail-ca.pem:ro --add-host mail.tatovacesta.cz:172.22.1.253 zachranar-api:1.20.8 && docker network connect mailcow-dockerized_mailcow-network zachranar-api && sleep 8 && docker exec zachranar-web wget -qO- http://zachranar-api:3001/api/health && echo && docker exec zachranar-web wget -qO- http://zachranar-api:3001/api/version | head -c 300; echo; docker logs --tail 20 zachranar-api
```

Očekávané: health ok, version 1.20.8, logy bez chyb.
Záloha v ~/zaloha-1.20.8-20261215, image tagy zaloha-1.20.7/1.20.8.

## Krok 3 — Control 1.20.9 a web 1.20.8

```bash
cd /tmp/sam1209 && mkdir -p control-src web-src && tar -xzf synthesis-control-1.20.9.tar.gz -C control-src && cp -a control-src/. ~/synthesis-control/ && cd ~/synthesis-control && docker build -t synthesis-control:1.20.9 . && docker stop synthesis-control && docker rm synthesis-control && docker run -d --name synthesis-control --restart unless-stopped --network tatovacesta_app_network --env-file ~/synthesis-control/.env -v ~/synthesis-control/data:/data synthesis-control:1.20.9 && sleep 6 && docker exec zachranar-web wget -qO- http://synthesis-control:8787/healthz && echo && cd /tmp/sam1209 && tar -xzf bezpecne-se-samem-web-1.20.8-delta.tar.gz -C web-src && cp -a web-src/. ~/maly-zachranar/dist/ && chmod -R a+rX ~/maly-zachranar/dist && docker ps --format '{{.Names}} {{.Image}} {{.Status}}' | grep -E 'zachranar|synthesis|caddy' && docker logs --tail 20 synthesis-control
```

Očekávané: healthz version 1.20.9, kontejner healthy,
logy bez chyb. Control při prvním startu migruje svou DB
(etapa 2), záloha dat je z kroku 2. Pak Sofie ověří zvenku
a Jiří se přihlásí do Controlu (hlavní stránka výběr projektu,
Vyžaduje pozornost, oznámení).
Návrat: image zachranar-api:zaloha-1.20.7 a
synthesis-control:zaloha-1.20.8, data a dist ze zálohy.
