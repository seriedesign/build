/////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Condiciona a execução dos scripts do chat a um evento customizado que dispara quando o DOM está pronto
/////////////////////////////////////////////////////////////////////////////////////////////////////////////
window.addEventListener('ChatbotDOMReady', () => {
    /////////////////////////////////////////////////
    // CONFIGURAÇÕES DO WIDGET 
    /////////////////////////////////////////////////
    const widgetConfig = {
        startOpen: true,       // true: O chat já carrega aberto / false: carrega fechado (só o botão)
        hideToggleBtn: false,   // true: Esconde o botão redondo flutuante completamente
        hideCloseBtn: false     // true: Esconde o "X" do cabeçalho, impedindo o usuário de fechar
    };

    // URLS
    const urlAccounts = "https://store.sandbox.vnda.com.br/docs/chatbot/accounts";
    const urlAnswer = "https://store.sandbox.vnda.com.br/docs/chatbot/answer";

    // Elementos do DOM
    const toggleBtn = document.getElementById('chatbot-toggle-btn');
    const closeBtn = document.getElementById('chatbot-close-btn');
    const widgetContainer = document.getElementById('chatbot-widget-container');
    const messagesArea = document.getElementById('chatbot-messages-area');
    const inputField = document.getElementById('chatbot-input');
    const sendBtn = document.getElementById('chatbot-send-btn');

    // Estado
    let chatHistory = [];
    let historySummary = null;
    let isWaitingResponse = false;

    // Inicializa o marked (pacote simples para lidar com o markdown retornado pela LLM)
    marked.setOptions({
        breaks: true, // Habilita quebras de linha com Enter
        gfm: true // GitHub Flavored Markdown
    });

    // Variaveis do Token de autenticação
    let accessToken = null
    let tokenExpiresAt = 0;

    /////////////////////////////////////////////////
    // INICIALIZAÇÃO 
    /////////////////////////////////////////////////
    function initWidget() {
        if (widgetConfig.hideToggleBtn) {
            toggleBtn.style.display = 'none';
            // Ajusta a distância do bottom caso o botão de abrir/fechar não exista
            widgetContainer.style.bottom = '24px';
        }

        if (widgetConfig.hideCloseBtn) {
            closeBtn.style.display = 'none';
        }

        // Faz com que o estado inicial siga a configuração
        if (widgetConfig.startOpen) {
            widgetContainer.classList.remove('hidden');
            if (messagesArea.children.length === 0) {
                addMessage('bot', 'Olá! Sou o assistente de documentação do seu Layout dentro da Olist. Como posso ajudar você hoje?');
            }
        } else {
            widgetContainer.classList.add('hidden');
        }
    }

    /////////////////////////////////////////////////
    // EVENTOS DE UI 
    /////////////////////////////////////////////////
    // Abrir/Fechar Widget
    function toggleWidget() {
        widgetContainer.classList.toggle('hidden');
        toggleBtn.classList.toggle('hidden');
        if (!widgetContainer.classList.contains('hidden')) {
            // Se abriu e está vazio, manda a mensagem de boas vindas
            if (messagesArea.children.length === 0) {
                addMessage('bot', 'Olá! Sou o assistente de documentação da Olist Ecommerce. Como posso ajudar você hoje?');
            }
            setTimeout(() => inputField.focus(), 100);
        }
    }

    toggleBtn.addEventListener('click', toggleWidget);
    closeBtn.addEventListener('click', toggleWidget);

    // Ajustar altura do textarea dinamicamente
    inputField.addEventListener('input', function () {
        this.style.height = '40px'; // Reseta para calcular
        this.style.height = (this.scrollHeight) + 'px';
    });

    // Enviar ao pressionar Enter (sem Shift)
    inputField.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    });

    sendBtn.addEventListener('click', handleSend);

    /////////////////////////////////////////////////
    // LÓGICA DE CHAT
    /////////////////////////////////////////////////
    function handleSend() {
        if (isWaitingResponse) return;

        const text = inputField.value.trim();
        if (!text) return;

        // Reseta input
        inputField.value = '';
        inputField.style.height = '40px';

        // Adiciona msg do usuário no chat e no histórico local
        addMessage('user', text);
        chatHistory.push({ role: "user", content: text });

        // Inicia chamada API
        sendToMCP(text);
    }

    // Adiciona mensagem dentro do elemento do chat
    function addMessage(sender, textOrHtml, isHtml = false) {
        const rowDiv = document.createElement('div');
        rowDiv.className = `chatbot-msg-row ${sender}`;

        const bubbleDiv = document.createElement('div');
        bubbleDiv.className = 'chatbot-bubble';

        if (isHtml) {
            bubbleDiv.innerHTML = textOrHtml;
        } else {
            bubbleDiv.textContent = textOrHtml;
        }

        rowDiv.appendChild(bubbleDiv);
        messagesArea.appendChild(rowDiv);
        scrollToBottom();
    }

    // Mostra os 3 pontos quando o chat está processando a pergunta
    function showTypingIndicator() {
        const rowDiv = document.createElement('div');
        rowDiv.className = `chatbot-msg-row bot`;
        rowDiv.id = 'chatbot-typing-row';

        const bubbleDiv = document.createElement('div');
        bubbleDiv.className = 'chatbot-bubble chatbot-typing-indicator';
        bubbleDiv.innerHTML = '<div class="chatbot-dot"></div><div class="chatbot-dot"></div><div class="chatbot-dot"></div>';

        rowDiv.appendChild(bubbleDiv);
        messagesArea.appendChild(rowDiv);
        scrollToBottom();
    }

    // Remove os a mensagem com os 3 pontos (chat termina de processar a resposta)
    function removeTypingIndicator() {
        const typingRow = document.getElementById('chatbot-typing-row');
        if (typingRow) {
            typingRow.remove();
        }
    }

    // Mantem o chat sempre na ultima mensagem
    function scrollToBottom() {
        messagesArea.scrollTop = messagesArea.scrollHeight;
    }

    /////////////////////////////////////////////////
    // INTEGRAÇÃO COM BACKEND (MCP)
    /////////////////////////////////////////////////
    async function getValidToken() {
        const now = Date.now();
        const bufferTime = 60000; // Margem de segurança de 60 segundos

        // Se já foi gerado um token e ele ainda vale por pelo menos 1 minuto, é usado o token que está na memória
        if(accessToken && tokenExpiresAt > (now + bufferTime)) {
            return accessToken;
        }
        
        console.log("[Auth] Token expirado ou inexistente. Buscando novo...");

        try{
            const response = await fetch(`${urlAccounts}/token`, {
                method: "POST"
            })

            if(!response.ok) {
                throw new Error("Falha ao obter o token do backend");
            }

            const data = await response.json();

            // Armazena o token e calcula quando ele expira
            accessToken = data.access_token;
            tokenExpiresAt = (now + (data.expires_in * 1000));
            
            return accessToken;

        } catch (error) {
            console.error("[Auth] Erro crítico na autenticação: ", error);
            return null;
        }
    }

    async function sendToMCP(userMessage) {
        isWaitingResponse = true;
        sendBtn.disabled = true;
        showTypingIndicator();

        const token = await getValidToken()

        // Captura o Host da Loja injetado pela Build, ou usa fallback local
        const storeHost = window.OLIST_STORE_HOST || 'colorandinafoods.vnda.dev';

        const payload = {
            message: userMessage,
            history: chatHistory.length > 1 ? chatHistory.slice(0, -1) : null, // Manda tudo menos a atual
            history_summary: historySummary,
            store: storeHost
        };

        try {  
            const response = await fetch(`${urlAnswer}`, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            // Log do retorno bruto do MCP para analise, se precisar
            console.log("MCP Response Raw Data:", data);

            if (data.history_summary) {
                historySummary = data.history_summary;
            }

            chatHistory.push({ role: "assistant", content: data.content });

            // Remove os três pontos que indicavam que o chat estava processando
            removeTypingIndicator();

            // Insere a mensagem com o markdown retornado pela LLM
            const htmlContent = marked.parse(data.content);
            addMessage('bot', htmlContent, true);

        } catch (error) {
            console.error("Erro ao comunicar com o servidor:", error);
            removeTypingIndicator();
            addMessage('bot', 'Desculpe, ocorreu um erro ao conectar com o assistente. Verifique se os servidores MCP estão rodando (portas 8000 e 8001).');
        } finally {
            isWaitingResponse = false;
            sendBtn.disabled = false;
            setTimeout(() => inputField.focus(), 100);
        }
    }

    /////////////////////////////////////////////////
    // EXECUTA A INICIALIZAÇÃO
    /////////////////////////////////////////////////
    initWidget();
})