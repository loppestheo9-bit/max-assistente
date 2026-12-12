# Max — Assistente Pessoal Android

HTML + CSS + JavaScript (pasta `www/`) empacotado com **Capacitor 7**, com plugin nativo em **Kotlin** (`android-native/`).
`Max.html` = o app inteiro em um único arquivo, para abrir direto no navegador (sem recursos nativos).

## Estrutura
```
www/               app (index.html, css/, js/, img/)
assets/            ícone e logo do Max
android-native/    MaxNativePlugin.kt, OverlayService.kt, MainActivity.kt, ícone vetorial, patch do manifest
pc-client/         max_pc_server.py  (programa do Windows)
ai-proxy/          server.js         (servidor seguro para ChatGPT/Gemini/Claude)
Max.html           versão de arquivo único
```

## Gerar o APK
### Opção A — sem PC (recomendado): GitHub Actions
1. Crie um repositório no GitHub e envie esta pasta (pode ser pelo celular, pelo site do GitHub: "Add file > Upload files").
2. O arquivo `.github/workflows/build-apk.yml` gera o APK sozinho. Vá em **Actions > Build APK > Artifacts > Max-APK** e baixe.

### Opção B — no PC
Requisitos: Node 20+, Android Studio (JDK 21), Python 3.
```bash
npm install
npm run add-android        # cria android/ e copia o código Kotlin
npx cap sync android
npx cap open android       # no Android Studio: Build > Build APK(s)
```
O APK sai em `android/app/build/outputs/apk/debug/app-debug.apk`.
Pela linha de comando: `cd android && ./gradlew assembleDebug`.
Depois de mudar algo em `www/`, rode `npx cap sync android` de novo.

## Xiaomi / Redmi / POCO
Depois de instalar, abra Max > Configurações e toque em:
1. **🎤 Permitir microfone**
2. **Conceder permissão** (sobrepor a outros apps) e depois **Ativar**
3. **Outras permissões (Xiaomi)**: ligue "Exibir janelas pop-up", "Exibir janelas pop-up enquanto em segundo plano" e "Mostrar na tela de bloqueio"
4. **Início automático**: ligar o Max
5. **Bateria sem restrições**
Sem o item 3, o Xiaomi bloqueia o mini chat que abre pela barrinha.

## IA (conversa igual ChatGPT/Claude, análise de fotos)
Em "Inteligências Artificiais", escolha Claude, ChatGPT ou Gemini e cole a **sua** chave de API:
- Claude: console.anthropic.com → API Keys (cobrança separada da assinatura)
- ChatGPT: platform.openai.com → API keys
- Gemini: aistudio.google.com → Get API key (tem cota grátis)
A chave fica salva só no seu celular. Com ela, o Max conversa sobre tudo, analisa fotos, cria receitas e roteiros e executa ações (abrir apps, ligar, lembrar, lanterna).

## Imagens do Max
`assets/icon-only.png` (ícone 1024px) e `assets/Max-logo.png` (logo). O build gera os ícones do app a partir de `assets/icon-only.png`.

## Permissões
| Permissão | Para quê |
|---|---|
| SYSTEM_ALERT_WINDOW | Mascote sobre outros apps (usuário libera em Configurações > "Sobrepor a outros apps") |
| FOREGROUND_SERVICE (+ SPECIAL_USE) / POST_NOTIFICATIONS | Manter o mascote flutuante ativo (notificação discreta) |
| CAMERA | Fotos e vídeos |
| RECORD_AUDIO | Microfone (o reconhecimento usa o serviço de voz do Google) |
| `<queries>` LAUNCHER | Listar e abrir apps instalados |
Ligações usam `ACTION_DIAL`: abre o discador preenchido, **sem** permissão de chamada — você confirma.

## O que funciona offline
Conversa por comandos, memória pessoal, biblioteca, gerador de ideias, calculadora, data/hora, bateria, lanterna, volume, abrir apps, discador, câmera/galeria, voz (TTS do Android; reconhecimento offline só se o pacote de voz pt-BR estiver baixado no celular).

## Depende de internet ou configuração
- **IAs**: sem servidor, os botões abrem o app/site oficial. Para respostas dentro do chat do Max, rode `ai-proxy/server.js` com suas chaves em variáveis de ambiente e informe o endereço + `MAX_APP_TOKEN` na tela "Inteligências Artificiais". As chaves nunca ficam no app.
- **Meu Computador**: no Windows rode `python max_pc_server.py`, anote IP e código, pareie pelo app (mesma rede Wi‑Fi). Ações liberadas: bloquear tela e enviar aviso. Requisições assinadas com HMAC, token secreto, anti-replay, só IPs locais. Para adicionar ações, edite `do_action` (mantenha lista fechada).
- **Reconhecimento de voz**: serviço do Google instalado no aparelho.

## Comandos de exemplo
"Max, abre o YouTube" · "ligar para minha mãe" · "lembra que minha cor preferida é azul" · "qual é minha cor preferida?" · "anota comprar pão" · "que horas são" · "bateria" · "liga a lanterna" · "aumenta o volume" · "quanto é 15*4" · "capital da França" · "me dá uma ideia de vídeo"

## Limitações honestas
- O mascote *dentro* do app é HTML; o mascote *sobre outros apps* é o `OverlayService` nativo (só no APK).
- Compartilhar arquivo depende do suporte do WebView; se não houver, use "Salvar" e compartilhe pela galeria.
- Dados ficam no `localStorage` do WebView (persistente; apagado só se você limpar dados do app ou usar "Apagar todos os dados").
- Sem chave de API configurada, o Max não inventa respostas de IA: ele avisa e oferece abrir o serviço oficial.
