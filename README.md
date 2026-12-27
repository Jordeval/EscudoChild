# 🛡️ EscudoChild (IA Educativa para Crianças)

Um aplicativo móvel desenvolvido em **React Native / Expo** que funciona como um assistente virtual educativo, seguro e amigável para crianças. O app combina instruções de sistema personalizadas com a idade e os interesses informados no perfil, além de **reconhecimento de voz** e **leitura em voz alta (Text-to-Speech)** para facilitar a interação.

---

## ✨ Funcionalidades Principais

* **Perfil Personalizado:** Configuração inicial de nome, data de nascimento (`DD/MM/AAAA`, com cálculo automático de idade) e interesses da criança, salvos localmente no dispositivo (`AsyncStorage`).
* **Filtro de Segurança e Conteúdo:** Instruções de sistema dinâmicas para que a IA responda em português simples, com frases curtas, tom lúdico e adequado à idade configurada.
* **Fallback entre Provedores de IA:** Arquitetura em `src/services/aiProvider.ts` com suporte a **Google Gemini**, **Groq** e **OpenRouter**, evitando interrupções caso um provedor atinja limite ou falhe.
* **Reconhecimento de Voz:** Captura de fala em tempo real com `expo-speech-recognition` para que a criança possa conversar usando o microfone.
* **Leitura por Voz (TTS):** As respostas geradas pela IA são lidas automaticamente em voz alta com `expo-speech`, com botão para parar ou ouvir novamente.
* **Interface Divertida e Colorida:** Layout responsivo com avatares e balões de conversa estilizados.

---

## 🛠️ Tecnologias Utilizadas

* [React Native](https://reactnative.dev/)
* [Expo](https://expo.dev/)
* [Expo Router](https://docs.expo.dev/router/introduction/)
* [Expo Speech (`expo-speech`)](https://docs.expo.dev/versions/latest/sdk/speech/)
* [Expo Speech Recognition (`expo-speech-recognition`)](https://github.com/jamsch/expo-speech-recognition)
* [AsyncStorage (`@react-native-async-storage/async-storage`)](https://github.com/react-native-async-storage/async-storage)
* [Google GenAI SDK (`@google/genai`)](https://github.com/googleapis/js-genai)

---

## 📱 Build APK (preview) e Qualidade

Conferir variáveis: eas env:list --environment preview

Gerar APK: eas build --platform android --profile preview --clear-cache

Diagnóstico: npx expo-doctor, npm run lint e npx tsc --noEmit

---

## ⚙️ Pré-requisitos e Instalação

Certifique-se de ter instalado em sua máquina:
* [Node.js](https://nodejs.org/)
* Gerenciador de pacotes (`npm`)
* Um emulador Android/iOS ou dispositivo físico configurado (ou build via EAS, já que módulos nativos como `expo-speech-recognition` podem exigir Development Build).

### Passo a passo

1. Clone o repositório e entre na pasta do projeto:
   ```bash
   git clone [https://github.com/Jordeval/EscudoChild.git](https://github.com/Jordeval/EscudoChild.git)
   cd EscudoChild

   1. Instale as dependências:
   npm install

   2. Crie um arquivo .env na raiz do projeto (ele já está ignorado pelo .gitignore — nunca faça commit das suas chaves) e configure ao menos uma chave de IA:
   EXPO_PUBLIC_GEMINI_API_KEY=sua_chave_gemini_aqui
   EXPO_PUBLIC_GROQ_API_KEY=sua_chave_groq_aqui
   EXPO_PUBLIC_OPENROUTER_API_KEY=sua_chave_openrouter_aqui

   3. nicie o projeto:
   npx expo start

✅ Qualidade de Código
Para verificar regras de lint e tipagem TypeScript:

npm run lint
npx tsc --noEmit

📄 Autor
Jordeval Balbino Ribeiro Filho — GitHub · LinkedIn