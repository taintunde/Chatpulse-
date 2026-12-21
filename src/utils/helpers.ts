export function formatMessageTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch {
    return dateString;
  }
}

export function formatChatTimestamp(dateString: string): string {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();
    
    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    } else if (isYesterday) {
      return 'Yesterday';
    } else {
      const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 3600 * 24));
      if (diffDays < 7) {
        return date.toLocaleDateString([], { weekday: 'short' });
      }
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  } catch {
    return dateString;
  }
}

export function formatSecondsToTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export function generateRandomWaveform(length = 32): number[] {
  const bars: number[] = [];
  for (let i = 0; i < length; i++) {
    // Generate organic sound-wave like distribution
    const val = Math.floor(20 + Math.sin(i * 0.35) * 30 + Math.random() * 45);
    bars.push(Math.max(15, Math.min(100, val)));
  }
  return bars;
}

export function getInitials(name: string): string {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

/**
 * Intelligent context-based responses for simulated contacts
 */
export function getSimulatedReply(contactId: string, contactName: string, incomingMsg: string): {
  text: string;
  delayMs: number;
  type?: 'text' | 'image' | 'voice_note' | 'sticker';
  stickerUrl?: string;
  mediaUrl?: string;
  audioDuration?: number;
} {
  const lower = incomingMsg.toLowerCase();

  // Meta AI / AI Assistant
  if (contactId === 'meta-ai' || contactName.includes('Meta AI')) {
    if (lower.includes('recipe') || lower.includes('cook') || lower.includes('dinner')) {
      return {
        text: "Here is a delicious, 15-minute Creamy Garlic Pasta recipe 🍝:\n\n1. Boil fettuccine in salted water.\n2. In a skillet, sauté minced garlic in butter & olive oil.\n3. Add heavy cream, freshly grated Parmesan, and a pinch of black pepper.\n4. Toss pasta into the sauce with fresh basil.\n\nBon appétit! Let me know if you want modifications! 👨‍🍳",
        delayMs: 1400
      };
    }
    if (lower.includes('weather') || lower.includes('forecast')) {
      return {
        text: "Currently it's 72°F (22°C) with sunny skies and a light breeze of 8 mph ☀️. Perfect weather for an outdoor walk or coffee!",
        delayMs: 1200
      };
    }
    if (lower.includes('joke') || lower.includes('funny')) {
      return {
        text: "Why do programmers prefer dark mode? 💻\n\nBecause light attracts bugs! 🐛😂",
        delayMs: 1000
      };
    }
    if (lower.includes('image') || lower.includes('photo') || lower.includes('draw')) {
      return {
        text: "Here is what I generated for you: A vibrant futuristic cyberpunk skyline in the rain 🌧️✨",
        mediaUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80",
        type: 'image',
        delayMs: 1600
      };
    }
    return {
      text: `I'm your WhatsApp AI Assistant 🤖! I can help you summarize chats, write messages, plan trips, generate creative ideas, and answer any questions. What's on your mind?`,
      delayMs: 1200
    };
  }

  // Sarah Chen (Colleague/Tech Lead)
  if (contactName.includes('Sarah')) {
    if (lower.includes('meeting') || lower.includes('call') || lower.includes('zoom')) {
      return { text: "Sounds good! I'll put a 15-min sync on our calendar for 3 PM 👍", delayMs: 2500 };
    }
    if (lower.includes('review') || lower.includes('pr') || lower.includes('code')) {
      return { text: "Checking the branch right now, looks super clean! Approved and left a couple of nit comments ✨", delayMs: 2800 };
    }
    if (lower.includes('hi') || lower.includes('hey') || lower.includes('hello')) {
      return { text: "Hey! Just wrapping up the sprint planning. How's your day going?", delayMs: 2000 };
    }
    return {
      text: "Awesome, let me know if you need me to review the documentation before we ship! 🚀",
      delayMs: 2200
    };
  }

  // Alex Rivera (Best Friend)
  if (contactName.includes('Alex')) {
    if (lower.includes('weekend') || lower.includes('plans') || lower.includes('coffee') || lower.includes('hangout')) {
      return { text: "Definitely down! Let's check out that new rooftop spot downtown around 6? ☕🍕", delayMs: 2200 };
    }
    if (lower.includes('game') || lower.includes('play') || lower.includes('match')) {
      return { text: "Did you catch that insane last-minute goal last night?! My voice is still hoarse ⚽🔥", delayMs: 2400 };
    }
    const friendReplies = [
      "Haha totally! 😂 That's hilarious.",
      "100% agree with you. Let me send you that clip I told you about.",
      "No way! You're kidding right?! 🤯",
      "Just got home! Sending you a quick voice note in a sec 🎙️"
    ];
    return {
      text: friendReplies[Math.floor(Math.random() * friendReplies.length)],
      delayMs: 2000
    };
  }

  // Family Group
  if (contactName.includes('Family')) {
    const familyReplies = [
      "Mom: Don't forget Sunday lunch at 1 PM everyone! ❤️🍲",
      "Dad: Has anyone seen where the car keys went? 🚗",
      "Emma: Can someone bring dessert? 🍰✨",
      "Mom: Sending love to all of you! Have a blessed day 🙏"
    ];
    return {
      text: familyReplies[Math.floor(Math.random() * familyReplies.length)],
      delayMs: 2600
    };
  }

  // Emma Watson / Generic
  const genericReplies = [
    "Got it! Thanks for letting me know 😊",
    "Sure thing! Talk soon 🙌",
    "That sounds great, let me get back to you in just a bit!",
    "Perfect! 👍",
    "Haha love it! ❤️"
  ];
  return {
    text: genericReplies[Math.floor(Math.random() * genericReplies.length)],
    delayMs: 2200
  };
}
