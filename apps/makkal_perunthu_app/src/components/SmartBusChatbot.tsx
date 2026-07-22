import React, { useState, useEffect, useRef } from 'react';
import { Send, Mic, Plus, Minimize2 } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

interface Chat {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
}

interface BusData {
  bus_id: string;
  bus_name: string;
  occupancy: number;
  capacity: number;
  current_stop: number;
  position: { x: number; y: number };
  color: string;
  direction: 'up' | 'down' | 'left' | 'right';
  is_moving: boolean;
  timestamp: string;
  route: Array<{ stop_id: number; expected_occupancy: number }>;
  driver?: string;
  conductor?: string;
  phone?: string;
}

const SmartBusChatbot: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchBuses = async (): Promise<BusData[]> => {
    try {
      const response = await fetch('http://127.0.0.1:8000/miniworld/buses');
      if (!response.ok) throw new Error('Failed to fetch buses');
      const data = await response.json();
      return data.buses || [];
    } catch (error) {
      console.error('Error fetching buses:', error);
      return [];
    }
  };

  const calculateCost = (numStops: number): number => {
    if (numStops <= 2) return 8;
    if (numStops <= 5) return 12;
    if (numStops <= 10) return 18;
    return 25;
  };

  const getOccupancyStatus = (occupancy: number, capacity: number): string => {
    const percent = (occupancy / capacity) * 100;
    if (percent < 50) return '🟢 Plenty of seats';
    if (percent < 80) return '🟡 Moderate crowd';
    return '🔴 Very crowded';
  };

  const recommendBuses = (buses: BusData[], fromStop: number, toStop: number): BusData[] => {
    return buses
      .filter(bus => {
        const stops = bus.route.map(r => r.stop_id);
        return stops.includes(fromStop) && stops.includes(toStop) &&
               stops.indexOf(fromStop) < stops.indexOf(toStop);
      })
      .sort((a, b) => {
        const aOccupancy = a.occupancy / a.capacity;
        const bOccupancy = b.occupancy / b.capacity;
        return aOccupancy - bOccupancy;
      });
  };

  const findAllRoutes = (buses: BusData[], fromStop: number, toStop: number) => {
    const directRoutes: any[] = [];
    const transferRoutes: any[] = [];

    // Find direct routes
    buses.forEach(bus => {
      const stops = bus.route.map(r => r.stop_id);
      const fromIdx = stops.indexOf(fromStop);
      const toIdx = stops.indexOf(toStop);

      if (fromIdx !== -1 && toIdx !== -1 && fromIdx < toIdx) {
        const numStops = toIdx - fromIdx;
        const cost = calculateCost(numStops);
        const time = numStops * 3; // 3 minutes per stop

        directRoutes.push({
          type: 'direct',
          buses: [bus],
          totalTime: time,
          totalCost: cost,
          totalTransfers: 0,
          score: (bus.occupancy / bus.capacity) + (time / 100) + (cost / 100)
        });
      }
    });

    // Remove duplicates and sort
    const uniqueRoutes = [...directRoutes, ...transferRoutes].filter((route, index, self) =>
      index === self.findIndex(r =>
        r.type === route.type &&
        r.buses.map(b => b.bus_id).join(',') === route.buses.map(b => b.bus_id).join(',')
      )
    );

    return uniqueRoutes.sort((a, b) => a.score - b.score);
  };

  const processUserQuery = async (query: string): Promise<string> => {
    const lowerQuery = query.toLowerCase();

    // Popular locations
    if (lowerQuery.includes('popular') || lowerQuery.includes('famous') || lowerQuery.includes('top') || lowerQuery.includes('best')) {
      const popularLocations = [
        { name: 'Central Station', stop: 1, description: 'Main transport hub' },
        { name: 'City Mall', stop: 8, description: 'Shopping district' },
        { name: 'University Campus', stop: 15, description: 'Educational area' },
        { name: 'Hospital Complex', stop: 22, description: 'Medical facilities' },
        { name: 'Business District', stop: 28, description: 'Corporate offices' },
        { name: 'Airport Terminal', stop: 35, description: 'International airport' }
      ];

      try {
        const buses = await fetchBuses();
        let result = '🌟 POPULAR LOCATIONS & AVAILABLE BUSES:\n\n';

        for (const location of popularLocations) {
          const availableBuses = buses.filter(bus => bus.route.some(r => r.stop_id === location.stop));
          const busCount = availableBuses.length;
          const avgOccupancy = busCount > 0 ?
            Math.round(availableBuses.reduce((sum, bus) => sum + (bus.occupancy / bus.capacity), 0) / busCount * 100) : 0;

          result += '📍 ' + location.name + ' (Stop ' + location.stop + ')\n';
          result += '   ' + location.description + '\n';
          result += '   🚌 ' + busCount + ' buses available\n';
          if (busCount > 0) {
            result += '   👥 Avg occupancy: ' + avgOccupancy + '%\n';
            const bestBus = availableBuses.sort((a, b) => (a.occupancy / a.capacity) - (b.occupancy / b.capacity))[0];
            result += '   🏆 Best: ' + bestBus.bus_name + ' (' + Math.round((bestBus.occupancy / bestBus.capacity) * 100) + '% full)\n';
          }
          result += '\n';
        }

        result += '💡 Tip: Use "from stop X to stop Y" for detailed routes!';
        return result;
      } catch (error) {
        return '❌ Unable to fetch popular locations data.';
      }
    }

    // Trip planning - "from X to Y" or "plan trip from X to Y"
    if (lowerQuery.includes('from') && lowerQuery.includes('to')) {
      // More flexible regex patterns to match "from 8", "from stop 8", "from Stop 8", etc.
      const fromMatch = query.match(/from\s+(?:stop\s+)?(\d+)/i);
      const toMatch = query.match(/to\s+(?:stop\s+)?(\d+)/i);

      if (fromMatch && toMatch) {
        const fromStop = parseInt(fromMatch[1]);
        const toStop = parseInt(toMatch[1]);

        if (fromStop === toStop) {
          return '🚫 Starting and ending stops are the same. Please choose different stops!';
        }

        // Validate stop numbers are in reasonable range
        if (fromStop < 1 || toStop < 1 || fromStop > 100 || toStop > 100) {
          return '❌ Please enter valid stop numbers between 1 and 35.';
        }

        try {
          const buses = await fetchBuses();

          if (buses.length === 0) {
            return '❌ No buses available. Please ensure the MiniWorld simulation is running.';
          }

          // Find ALL possible routes (direct and transfers)
          const allRoutes = findAllRoutes(buses, fromStop, toStop);

          if (allRoutes.length === 0) {
            return '❌ No routes found from Stop ' + fromStop + ' to Stop ' + toStop + '.\n\n💡 Try different stops or check our popular locations for alternative destinations!';
          }

          let result = '🗺️ ROUTES from Stop ' + fromStop + ' → Stop ' + toStop + ':\n\n';

          // Group by type and show
          const directRoutes = allRoutes.filter(r => r.type === 'direct');
          const transferRoutes = allRoutes.filter(r => r.type === 'transfer');

          let optionNum = 1;

          // Show DIRECT routes first
          if (directRoutes.length > 0) {
            result += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n';
            result += '🟢 DIRECT ROUTES (No Transfer)\n';
            result += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';

            directRoutes.slice(0, 3).forEach((route) => {
              const bus = route.buses[0];
              const stops = bus.route.map(r => r.stop_id);
              const fromIdx = stops.indexOf(fromStop);
              const toIdx = stops.indexOf(toStop);
              const numStops = toIdx - fromIdx;
              const occupancyPercent = Math.round((bus.occupancy / bus.capacity) * 100);

              result += optionNum + '. 🚌 ' + bus.bus_name + '\n';
              result += '   👨‍✈️ ' + bus.driver + ' | 📞 ' + bus.phone + '\n';
              result += '   ⏱️  ' + route.totalTime + ' min (' + numStops + ' stops) | 💰 ₹' + route.totalCost + '\n';
              result += '   👥 ' + bus.occupancy + '/' + bus.capacity + ' seats (' + occupancyPercent + '%) - ' + getOccupancyStatus(bus.occupancy, bus.capacity) + '\n';
              result += '   ' + (bus.is_moving ? '🟢 Moving' : '🔴 At stop') + '\n\n';
              optionNum++;
            });
          } else {
            result += '❌ No direct buses found for this route.\n';
            result += '🔄 But we have connecting options below!\n\n';
          }

          // Show ONE-TRANSFER routes
          const oneTransfer = transferRoutes.filter(r => r.totalTransfers === 1);
          if (oneTransfer.length > 0) {
            result += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n';
            result += '🔄 ONE TRANSFER (Change Bus Once)\n';
            result += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';

            oneTransfer.slice(0, 3).forEach((route) => {
              const bus1 = route.buses[0];
              const bus2 = route.buses[1];
              const occ1 = Math.round((bus1.occupancy / bus1.capacity) * 100);
              const occ2 = Math.round((bus2.occupancy / bus2.capacity) * 100);

              result += optionNum + '. 🚌 ' + bus1.bus_name + ' → 🚌 ' + bus2.bus_name + '\n';
              result += '   Change at Stop ' + route.transferAt + '\n';
              result += '   1️⃣ ' + bus1.bus_name + ' (' + occ1 + '%) | 👨 ' + bus1.driver + '\n';
              result += '   2️⃣ ' + bus2.bus_name + ' (' + occ2 + '%) | 👨 ' + bus2.driver + '\n';
              result += '   ⏱️  ' + route.totalTime + ' min | 💰 ₹' + route.totalCost + '\n';
              result += '   📞 ' + bus1.phone + ' / ' + bus2.phone + '\n\n';
              optionNum++;
            });
          }

          // Show TWO-TRANSFER routes
          const twoTransfer = transferRoutes.filter(r => r.totalTransfers === 2);
          if (twoTransfer.length > 0) {
            result += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n';
            result += '🔄🔄 TWO TRANSFERS (Change Bus Twice)\n';
            result += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';

            twoTransfer.slice(0, 2).forEach((route) => {
              const bus1 = route.buses[0];
              const bus2 = route.buses[1];
              const bus3 = route.buses[2];
              const occ1 = Math.round((bus1.occupancy / bus1.capacity) * 100);
              const occ2 = Math.round((bus2.occupancy / bus2.capacity) * 100);
              const occ3 = Math.round((bus3.occupancy / bus3.capacity) * 100);

              result += optionNum + '. 🚌 ' + bus1.bus_name + ' → 🚌 ' + bus2.bus_name + ' → 🚌 ' + bus3.bus_name + '\n';
              result += '   1️⃣ ' + bus1.bus_name + ' (' + occ1 + '%) | 2️⃣ ' + bus2.bus_name + ' (' + occ2 + '%) | 3️⃣ ' + bus3.bus_name + ' (' + occ3 + '%)\n';
              result += '   ⏱️  ' + route.totalTime + ' min | 💰 ₹' + route.totalCost + '\n\n';
              optionNum++;
            });
          }

          result += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n';
          result += '💡 Recommended: Option 1 (Best value)\n';
          result += '✅ All prices are approximate and may vary.';

          return result;
        } catch (error) {
          console.error('Error in trip planning:', error);
          return '❌ Unable to fetch bus data. Make sure the system is running.';
        }
      }

      return '📍 Please specify both stops:\nExample: "How do I go from stop 5 to 20?" or "Show route from 8 to 35"';
    }

    // Emergency
    if (lowerQuery.includes('emergency') || lowerQuery.includes('urgent') || lowerQuery.includes('help') || lowerQuery.includes('danger') || lowerQuery.includes('accident')) {
      return '🚨 EMERGENCY CONTACTS - Help is just a call away!\n\n🚑 Ambulance: 108\n🚓 Police: 100\n🚒 Fire: 101\n🆘 Women Helpline: 1091\n📞 Bus Control Room: +91 9876543200\n🆘 Emergency App: Download "Makkal Perunthu Emergency"\n\nStay calm. Help is on the way! 🛟';
    }

    return '🤔 I can help you with:\n\n✈️ **Trip Planning**: "How to go from stop 5 to 20?"\n🌟 **Popular Locations**: "Show popular places"\n🚌 **Vehicle Details**: "Details of TN-40"\n🚨 **Emergency**: "Emergency help"\n💬 **Chat**: "How are you?" or "What can you do?"\n\nWhat would you like to know?';
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    await new Promise(resolve => setTimeout(resolve, 1000));

    const responseText = await processUserQuery(input);

    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      text: responseText,
      sender: 'bot',
      timestamp: new Date()
    };

    setIsTyping(false);
    setMessages(prev => [...prev, botMessage]);
  };

  const quickActions = [
    'Plan a trip from stop 5 to 20',
    'Show popular locations',
    'Find buses near stop 10',
    'Details of TN-40',
    'Emergency help',
    'How are you?',
    'What can you do?'
  ];

  const handleNewChat = () => {
    setMessages([]);
    setCurrentChatId(null);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r flex flex-col">
        {/* Header */}
        <div className="p-4 border-b">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">🚌</span>
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">Smart Bus Chat</h2>
              <p className="text-sm text-gray-500">Your AI Travel Companion</p>
            </div>
          </div>
          <button
            onClick={handleNewChat}
            className="w-full flex items-center gap-2 px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition font-medium"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </button>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-2">
          {chats.map((chat) => (
            <div
              key={chat.id}
              className={`p-3 rounded-lg mb-2 cursor-pointer transition ${
                currentChatId === chat.id
                  ? 'bg-blue-100 border-blue-200'
                  : 'bg-gray-50 hover:bg-gray-100'
              }`}
            >
              <p className="text-sm font-medium text-gray-900 truncate">{chat.title}</p>
              <p className="text-xs text-gray-500 truncate">{chat.lastMessage}</p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="p-4 border-t">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Quick Actions</h3>
          <div className="space-y-2">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => setInput(action)}
                className="w-full text-left px-3 py-2 text-sm bg-gray-50 hover:bg-gray-100 rounded-lg transition"
              >
                {action}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🚌</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Welcome to Smart Bus Chat!</h3>
                <p className="text-gray-600 mb-6">Ask me anything about bus routes, timings, or travel planning.</p>
                <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
                  {quickActions.slice(0, 4).map((action, index) => (
                    <button
                      key={index}
                      onClick={() => setInput(action)}
                      className="p-3 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition text-sm"
                    >
                      {action}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.sender === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-white border border-gray-200 text-gray-900'
                    }`}
                  >
                    <p className="whitespace-pre-line text-sm">{message.text}</p>
                    <p className={`text-xs mt-1 ${
                      message.sender === 'user' ? 'text-blue-100' : 'text-gray-500'
                    }`}>
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gray-200 rounded-lg px-4 py-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 border-t bg-white">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about bus routes, timings, or travel planning..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg transition flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            💡 Try: "from stop 5 to 20", "popular locations", "emergency help"
          </p>
        </div>
      </div>
    </div>
  );
};

export default SmartBusChatbot;