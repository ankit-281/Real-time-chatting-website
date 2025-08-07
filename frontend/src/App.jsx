import React, { useState, useEffect, useRef } from 'react';

const App = () => {
    const [room, setRoom] = useState('');
    const [joined, setJoined] = useState(false);
    const roomInputRef = useRef(null);

    const handleJoin = () => {
        if (room.trim() !== '') {
            setJoined(true);
        }
    };
    
    const handleLeave = () => {
        setRoom('');
        setJoined(false);
    };

    useEffect(() => {
        if (!joined && roomInputRef.current) {
            roomInputRef.current.focus();
        }
    }, [joined]);

    return (
        <div className="bg-gray-900 text-white h-screen w-screen flex flex-col items-center justify-center font-sans p-4 overflow-hidden">
            <div className="w-full h-full max-w-none mx-auto flex flex-col">
                <h1 className="text-4xl font-bold text-center mb-6 text-cyan-400 flex-shrink-0">Step into the Room. Start the Vibe. 🌀</h1>
                
                {!joined ? (
                    <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-2xl mx-auto">
                        <h2 className="text-2xl mb-4 text-center">Join a Chat Room</h2>
                        <div className="flex flex-col sm:flex-row gap-2">
                            <input
                                ref={roomInputRef}
                                type="text"
                                value={room}
                                onChange={(e) => setRoom(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
                                placeholder="Enter room name..."
                                className="flex-grow p-3 bg-gray-700 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                            />
                            <button
                                onClick={handleJoin}
                                className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 rounded-lg font-semibold transition-colors duration-300"
                            >
                                Join
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="flex-grow flex flex-col min-h-0">
                        <ChatRoom roomName={room} onLeave={handleLeave} />
                    </div>
                )}
            </div>
        </div>
    );
};

const ChatRoom = ({ roomName, onLeave }) => {
    const [messages, setMessages] = useState([]);
    const [messageInput, setMessageInput] = useState('');
    const [clientId] = useState(Math.floor(Math.random() * 1000));
    const ws = useRef(null);

    useEffect(() => {
        const wsUrl = `ws://localhost:8000/ws/${roomName}/${clientId}`;
        ws.current = new WebSocket(wsUrl);

        ws.current.onopen = () => {
            console.log('WebSocket connection established');
            setMessages(prev => [...prev, {id: Date.now(), text: `Connected to room: "${roomName}"`}]);
        };

        ws.current.onmessage = (event) => {
            setMessages(prev => [...prev, {id: Date.now(), text: event.data}]);
        };
        
        ws.current.onclose = () => {
            console.log('WebSocket connection closed');
            setMessages(prev => [...prev, {id: Date.now(), text: 'Connection closed.'}]);
        };

        return () => {
            if (ws.current) {
                ws.current.close();
            }
        };
    }, [roomName, clientId]);

    const sendMessage = () => {
        if (messageInput.trim() !== '' && ws.current && ws.current.readyState === WebSocket.OPEN) {
            ws.current.send(messageInput);
            setMessageInput('');
        }
    };

    const messagesEndRef = useRef(null);
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };
    useEffect(scrollToBottom, [messages]);

    return (
        <div className="bg-gray-800 p-4 sm:p-6 rounded-lg shadow-lg flex flex-col h-full w-full">
            <div className="flex justify-between items-center mb-4 flex-shrink-0">
                <h2 className="text-xl sm:text-2xl font-bold text-cyan-400">Room: <span className="text-white">{roomName}</span></h2>
                <button
                    onClick={onLeave}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition-colors duration-300 text-sm"
                >
                    Leave
                </button>
            </div>

            <div className="flex-grow overflow-y-auto bg-gray-900 rounded-lg p-4 mb-4 min-h-0">
                {messages.map((msg) => (
                    <div key={msg.id} className="mb-2 p-2 rounded-lg text-gray-300">
                      {msg.text.includes(`Client #${clientId}:`) ? (
                        <p className="text-right"><span className="bg-cyan-800 px-3 py-1 rounded-lg">{msg.text.replace(`Client #${clientId}:`, 'You:')}</span></p>
                      ) : (
                         <p className="text-left"><span className="bg-gray-700 px-3 py-1 rounded-lg">{msg.text}</span></p>
                      )}
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            <div className="flex gap-2 flex-shrink-0">
                <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Type a message..."
                    className="flex-grow p-3 bg-gray-700 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <button
                    onClick={sendMessage}
                    className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 rounded-lg font-semibold transition-colors duration-300"
                >
                    Send
                </button>
            </div>
        </div>
    );
};

export default App;