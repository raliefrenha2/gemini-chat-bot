document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');
    const API_ENDPOINT = '/api/chat'; // Relative path to your backend endpoint

    /**
     * Appends a new message to the chat box and scrolls to the bottom.
     * @param {string} role - The role of the sender ('user' or 'bot').
     * @param {string} content - The text content of the message.
     * @returns {HTMLElement} The paragraph element containing the message content.
     */
    const addMessage = (role, content) => {
        const messageContainer = document.createElement('div');
        messageContainer.classList.add('chat-message', `${role}-message`);

        const messageParagraph = document.createElement('p');
        messageParagraph.textContent = content;
        messageContainer.appendChild(messageParagraph);

        chatBox.appendChild(messageContainer);
        chatBox.scrollTop = chatBox.scrollHeight; // Auto-scroll to the latest message

        return messageParagraph; // Return the p-element to allow updating its content
    };

    /**
     * Handles the chat form submission.
     * @param {Event} e - The form submission event.
     */
    const handleChatSubmit = async (e) => {
        e.preventDefault();

        const userMessage = userInput.value.trim();
        if (!userMessage) {
            return; // Don't send empty messages
        }

        // 1. Add the user's message to the chat box
        addMessage('user', userMessage);
        const userMessageForApi = userMessage; // Store before clearing
        userInput.value = '';
        userInput.focus();

        // 2. Show a temporary "Thinking..." message
        const thinkingMessage = addMessage('bot', 'Thinking...');

        try {
            // 3. Send the user's message to the backend
            const response = await fetch(API_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    messages: [{ role: 'user', content: userMessageForApi }]
                }),
            });

            if (!response.ok) {
                // Try to parse the error response from the server
                let errorDetails = `Server responded with status: ${response.status}`;
                try {
                    const errorData = await response.json();
                    if (errorData && errorData.error) {
                        errorDetails = errorData.error;
                    }
                } catch (jsonError) {
                    // The response was not JSON, stick with the status code.
                }
                throw new Error(errorDetails);
            }

            const data = await response.json();

            // 4. Replace "Thinking..." with the AI's reply or an error
            if (data && data.result) {
                thinkingMessage.textContent = data.result;
            } else {
                thinkingMessage.textContent = 'Sorry, no response received.';
            }
        } catch (error) {
            console.error('Failed to get response from server:', error);
            // Display the specific error message
            thinkingMessage.textContent = `Error: ${error.message}`;
        }
    };

    chatForm.addEventListener('submit', handleChatSubmit);
});
