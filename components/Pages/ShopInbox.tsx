"use client";

import React, {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "@/lib/router-compat";
import { server } from "@/lib/server";
import socketIO from "socket.io-client";
import { format } from "timeago.js";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiImage,
  FiLoader,
  FiMessageCircle,
  FiMoreHorizontal,
  FiPaperclip,
  FiSearch,
  FiSend,
  FiShield,
  FiSmile,
  FiUser,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { LuCheckCheck } from "react-icons/lu";

const ENDPOINT = "https://pshop-socket.onrender.com/";

const socket = socketIO(ENDPOINT, {
  transports: ["websocket"],
  autoConnect: true,
});

type User = {
  _id?: string;
  name?: string;
  avatar?: {
    url?: string;
  };
};

type Conversation = {
  _id: string;
  members: string[];
  lastMessage?: string;
  lastMessageId?: string;
  updatedAt?: string;
  createdAt?: string;
};

type Message = {
  _id?: string;
  sender: string;
  text?: string;
  images?: string | { url?: string };
  createdAt?: string | number | Date;
  conversationId?: string;
};

const getImageUrl = (
  image?: string | { url?: string } | null
): string => {
  if (!image) return "";
  if (typeof image === "string") return image;
  return image.url ?? "";
};

const getConversationTime = (conversation: Conversation) =>
  conversation.updatedAt ?? conversation.createdAt ?? "";

const getTimeLabel = (value?: string | number | Date) => {
  if (!value) return "";

  try {
    return format(value);
  } catch {
    return "";
  }
};

const getInitials = (name?: string) => {
  if (!name?.trim()) return "U";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
};

const ShopInbox = () => {
  const { seller, isLoading } = useSelector(
    (state: any) => state.seller
  );

  const sellerId = seller?._id;

  const navigate = useNavigate();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentChat, setCurrentChat] =
    useState<Conversation | null>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [userData, setUserData] = useState<User | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<any[]>([]);

  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [activeStatus, setActiveStatus] = useState(false);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const currentChatRef = useRef<Conversation | null>(null);

  useEffect(() => {
    currentChatRef.current = currentChat;
  }, [currentChat]);

  const getConversations = useCallback(async () => {
    if (!sellerId) {
      setLoadingConversations(false);
      return;
    }

    setLoadingConversations(true);

    try {
      const response = await axios.get(
        `${server}/conversation/get-all-conversation-seller/${sellerId}`,
        { withCredentials: true }
      );

      setConversations(response.data?.conversations ?? []);
    } catch {
      // Keep the current list visible if refreshing fails.
    } finally {
      setLoadingConversations(false);
    }
  }, [sellerId]);

  useEffect(() => {
    getConversations();
  }, [getConversations]);

  // Socket listeners and online presence.
  useEffect(() => {
    if (!sellerId) return;

    const handleIncomingMessage = (data: any) => {
      const activeChat = currentChatRef.current;

      if (
        !activeChat ||
        !Array.isArray(activeChat.members) ||
        !activeChat.members.includes(data.senderId)
      ) {
        getConversations();
        return;
      }

      const incomingMessage: Message = {
        sender: data.senderId,
        text: data.text ?? "",
        images: data.images,
        createdAt: Date.now(),
        conversationId: activeChat._id,
      };

      setMessages((previous) => {
        // Avoid displaying the same socket message more than once.
        const duplicate = previous.some(
          (message) =>
            message.sender === incomingMessage.sender &&
            message.createdAt === incomingMessage.createdAt &&
            message.text === incomingMessage.text
        );

        return duplicate ? previous : [...previous, incomingMessage];
      });

      getConversations();
    };

    const handleOnlineUsers = (users: any[]) => {
      setOnlineUsers(users ?? []);
    };

    socket.on("getMessage", handleIncomingMessage);
    socket.on("getUsers", handleOnlineUsers);

    socket.emit("addUser", sellerId);

    return () => {
      socket.off("getMessage", handleIncomingMessage);
      socket.off("getUsers", handleOnlineUsers);
    };
  }, [sellerId, getConversations]);

  const isUserOnline = useCallback(
    (userId?: string) => {
      if (!userId) return false;

      return onlineUsers.some(
        (user) => user.userId === userId
      );
    },
    [onlineUsers]
  );

  const openConversation = async (conversation: Conversation) => {
    setCurrentChat(conversation);
    currentChatRef.current = conversation;
    setMobileChatOpen(true);
    setMessages([]);
    setNewMessage("");

    navigate(`/dashboard-messages?${conversation._id}`);

    const otherUserId = conversation.members.find(
      (member) => member !== sellerId
    );

    if (!otherUserId) {
      setUserData(null);
      return;
    }

    try {
      const response = await axios.get(
        `${server}/user/user-info/${otherUserId}`
      );

      setUserData(response.data?.user ?? null);
    } catch {
      setUserData(null);
    }

    setActiveStatus(isUserOnline(otherUserId));
  };

  // Fetch the selected conversation's messages.
  useEffect(() => {
    if (!currentChat?._id) return;

    let cancelled = false;

    const getMessages = async () => {
      setLoadingMessages(true);

      try {
        const response = await axios.get(
          `${server}/message/get-all-messages/${currentChat._id}`,
          { withCredentials: true }
        );

        if (!cancelled) {
          setMessages(response.data?.messages ?? []);
        }
      } catch {
        if (!cancelled) {
          setMessages([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingMessages(false);
        }
      }
    };

    getMessages();

    return () => {
      cancelled = true;
    };
  }, [currentChat?._id]);

  useEffect(() => {
    if (currentChat && userData) {
      const otherUserId = currentChat.members.find(
        (member) => member !== sellerId
      );

      setActiveStatus(isUserOnline(otherUserId));
    }
  }, [onlineUsers, currentChat, userData, sellerId, isUserOnline]);

  // Scroll to the newest message.
  useEffect(() => {
    scrollRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages]);

  const updateLastMessage = async (text: string) => {
    if (!currentChat || !sellerId) return;

    socket.emit("updateLastMessage", {
      lastMessage: text,
      lastMessageId: sellerId,
    });

    await axios.put(
      `${server}/conversation/update-last-message/${currentChat._id}`,
      {
        lastMessage: text,
        lastMessageId: sellerId,
      },
      { withCredentials: true }
    );
  };

  const sendMessageHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const text = newMessage.trim();

    if (!text || !currentChat || !sellerId || sendingMessage) return;

    const receiverId = currentChat.members.find(
      (member) => member !== sellerId
    );

    if (!receiverId) return;

    setSendingMessage(true);
    setNewMessage("");

    const optimisticMessage: Message = {
      sender: sellerId,
      text,
      createdAt: Date.now(),
      conversationId: currentChat._id,
    };

    setMessages((previous) => [...previous, optimisticMessage]);

    try {
      const response = await axios.post(
        `${server}/message/create-new-message`,
        {
          sender: sellerId,
          text,
          conversationId: currentChat._id,
        },
        { withCredentials: true }
      );

      // Replace the optimistic entry with the saved message.
      setMessages((previous) => {
        const index = previous.lastIndexOf(optimisticMessage);

        if (index === -1) {
          return [...previous, response.data.message];
        }

        const updated = [...previous];
        updated[index] = response.data.message;
        return updated;
      });

      socket.emit("sendMessage", {
        senderId: sellerId,
        receiverId,
        text,
      });

      await updateLastMessage(text);
      getConversations();
    } catch {
      setMessages((previous) =>
        previous.filter((message) => message !== optimisticMessage)
      );

      setNewMessage(text);
    } finally {
      setSendingMessage(false);
    }
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file || !currentChat || !sellerId || uploadingImage) return;

    if (!file.type.startsWith("image/")) {
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      e.target.value = "";
      return;
    }

    const receiverId = currentChat.members.find(
      (member) => member !== sellerId
    );

    if (!receiverId) {
      e.target.value = "";
      return;
    }

    setUploadingImage(true);

    try {
      const imageData = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
          if (typeof reader.result === "string") {
            resolve(reader.result);
          } else {
            reject(new Error("Unable to read image."));
          }
        };

        reader.onerror = () => reject(new Error("Unable to read image."));
        reader.readAsDataURL(file);
      });

      const response = await axios.post(
        `${server}/message/create-new-message`,
        {
          images: imageData,
          sender: sellerId,
          text: "",
          conversationId: currentChat._id,
        },
        { withCredentials: true }
      );

      setMessages((previous) => [
        ...previous,
        response.data.message,
      ]);

      socket.emit("sendMessage", {
        senderId: sellerId,
        receiverId,
        images: imageData,
      });

      await axios.put(
        `${server}/conversation/update-last-message/${currentChat._id}`,
        {
          lastMessage: "Photo",
          lastMessageId: sellerId,
        },
        { withCredentials: true }
      );

      getConversations();
    } catch {
      // Image upload failed; keep the chat available.
    } finally {
      setUploadingImage(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const filteredConversations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return conversations;

    return conversations.filter((conversation) => {
      const otherMember = conversation.members.find(
        (member) => member !== sellerId
      );

      const lastMessage = conversation.lastMessage ?? "";

      return (
        lastMessage.toLowerCase().includes(query) ||
        otherMember?.toLowerCase().includes(query)
      );
    });
  }, [conversations, searchQuery, sellerId]);

  return (
    <main className="min-w-0 w-full bg-[#f4f7fb] p-3 sm:p-5 lg:p-7">
      <div className="mx-auto max-w-[1600px]">
        {/* Page heading */}
        <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-orange-600">
              <span className="h-0.5 w-7 rounded-full bg-orange-500" />
              Seller workspace
            </div>

            <h1 className="text-2xl font-black tracking-tight text-[#0a2e5c] sm:text-3xl">
              Messages
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Connect with your customers and keep every conversation organized.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-white px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            Real-time messaging
          </div>
        </header>

        {/* Inbox layout */}
        <section className="grid h-[calc(100dvh-190px)] min-h-[520px] grid-cols-1 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_12px_50px_rgba(10,46,92,0.07)] lg:grid-cols-[350px_minmax(0,1fr)] xl:grid-cols-[390px_minmax(0,1fr)]">
          {/* Conversation sidebar */}
          <aside
            className={`min-h-0 flex-col border-r border-slate-100 bg-white ${
              mobileChatOpen ? "hidden lg:flex" : "flex"
            }`}
          >
            <div className="border-b border-slate-100 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-[#0a2e5c]">
                    All conversations
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Your customer inbox
                  </p>
                </div>

                <span className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-blue-50 px-3 text-sm font-extrabold text-[#0a2e5c]">
                  {conversations.length}
                </span>
              </div>

              <div className="relative mt-5">
                <FiSearch
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  size={17}
                />

                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search conversations..."
                  aria-label="Search conversations"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c]/40 focus:bg-white focus:ring-4 focus:ring-blue-950/5"
                />
              </div>
            </div>

            <div className="flex items-center justify-between px-5 pb-2 pt-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                Recent messages
              </p>

              <FiMoreHorizontal className="text-slate-400" size={18} />
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
              {loadingConversations && conversations.length === 0 ? (
                <div className="flex h-48 flex-col items-center justify-center text-slate-400">
                  <FiLoader className="animate-spin" size={24} />
                  <p className="mt-3 text-sm">Loading conversations...</p>
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="flex h-full min-h-64 flex-col items-center justify-center px-6 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#0a2e5c]">
                    {searchQuery ? (
                      <FiSearch size={27} />
                    ) : (
                      <FiMessageCircle size={28} />
                    )}
                  </div>

                  <h3 className="mt-4 font-bold text-[#0a2e5c]">
                    {searchQuery
                      ? "No matching conversations"
                      : "Your inbox is empty"}
                  </h3>

                  <p className="mt-2 max-w-[240px] text-xs leading-5 text-slate-500">
                    {searchQuery
                      ? "Try a different search term to find a conversation."
                      : "Customer conversations will appear here when they become available."}
                  </p>
                </div>
              ) : (
                filteredConversations.map((conversation) => (
                  <MessageList
                    key={conversation._id}
                    data={conversation}
                    me={sellerId}
                    selected={currentChat?._id === conversation._id}
                    online={isUserOnline(
                      conversation.members.find(
                        (member) => member !== sellerId
                      )
                    )}
                    onClick={() => openConversation(conversation)}
                  />
                ))
              )}
            </div>

            <div className="border-t border-slate-100 bg-slate-50/70 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#0a2e5c] shadow-sm">
                  <FiShield size={18} />
                </span>

                <div>
                  <p className="text-xs font-bold text-slate-700">
                    Seller communication
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Keep customer conversations professional.
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* Active chat */}
          <div
            className={`min-h-0 min-w-0 flex-col bg-[#f8fafd] ${
              mobileChatOpen ? "flex" : "hidden lg:flex"
            }`}
          >
            {currentChat ? (
              <SellerInbox
                currentChat={currentChat}
                sellerId={sellerId}
                userData={userData}
                activeStatus={activeStatus}
                messages={messages}
                newMessage={newMessage}
                setNewMessage={setNewMessage}
                sendMessageHandler={sendMessageHandler}
                sendingMessage={sendingMessage}
                loadingMessages={loadingMessages}
                uploadingImage={uploadingImage}
                handleImageUpload={handleImageUpload}
                fileInputRef={fileInputRef}
                scrollRef={scrollRef}
                onBack={() => setMobileChatOpen(false)}
                onPreviewImage={setImagePreview}
              />
            ) : (
              <div className="flex h-full min-h-0 flex-col items-center justify-center px-6 text-center">
                <div className="relative">
                  <div className="flex h-24 w-24 items-center justify-center rounded-[30px] bg-white text-[#0a2e5c] shadow-[0_12px_40px_rgba(10,46,92,0.10)]">
                    <FiMessageCircle size={43} />
                  </div>

                  <span className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-xl border-4 border-[#f8fafd] bg-orange-500 text-white">
                    <FiSend size={15} />
                  </span>
                </div>

                <h2 className="mt-7 text-xl font-extrabold text-[#0a2e5c] sm:text-2xl">
                  Your conversations, all in one place
                </h2>

                <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500">
                  Select a conversation from the sidebar to view messages and
                  reply to your customers in real time.
                </p>

                <div className="mt-7 flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-500">
                  <FiUsers size={15} className="text-emerald-500" />
                  {conversations.length} conversation
                  {conversations.length === 1 ? "" : "s"} available
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Full-size image preview */}
      {imagePreview && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
          onClick={() => setImagePreview(null)}
        >
          <button
            type="button"
            aria-label="Close image preview"
            onClick={() => setImagePreview(null)}
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <FiX size={23} />
          </button>

          <img
            src={imagePreview}
            alt="Message attachment preview"
            className="max-h-[85vh] max-w-full rounded-xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </main>
  );
};

/* -------------------------------------------------------------------------- */
/* Conversation list item                                                     */
/* -------------------------------------------------------------------------- */

const MessageList = ({
  data,
  me,
  selected,
  online,
  onClick,
}: {
  data: Conversation;
  me?: string;
  selected: boolean;
  online: boolean;
  onClick: () => void;
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  const otherUserId = data.members.find((member) => member !== me);

  useEffect(() => {
    let cancelled = false;

    const getUser = async () => {
      if (!otherUserId) {
        setLoadingUser(false);
        return;
      }

      try {
        const response = await axios.get(
          `${server}/user/user-info/${otherUserId}`
        );

        if (!cancelled) {
          setUser(response.data?.user ?? null);
        }
      } catch {
        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setLoadingUser(false);
        }
      }
    };

    getUser();

    return () => {
      cancelled = true;
    };
  }, [otherUserId]);

  const isLastMessageMine = data.lastMessageId === me;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group mb-1.5 flex w-full items-center gap-3 rounded-2xl p-3 text-left transition duration-200 ${
        selected
          ? "bg-blue-50 ring-1 ring-blue-100"
          : "bg-transparent hover:bg-slate-50"
      }`}
    >
      <div className="relative shrink-0">
        {user?.avatar?.url ? (
          <img
            src={user.avatar.url}
            alt={user.name || "Customer"}
            loading="lazy"
            className="h-[50px] w-[50px] rounded-2xl object-cover ring-2 ring-white shadow-sm"
          />
        ) : (
          <div className="flex h-[50px] w-[50px] items-center justify-center rounded-2xl bg-gradient-to-br from-blue-100 to-slate-100 text-sm font-extrabold text-[#0a2e5c] ring-2 ring-white">
            {loadingUser ? (
              <FiLoader className="animate-spin" size={18} />
            ) : (
              getInitials(user?.name)
            )}
          </div>
        )}

        <span
          className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-[3px] border-white ${
            online ? "bg-emerald-500" : "bg-slate-300"
          }`}
          title={online ? "Online" : "Offline"}
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h3
            className={`truncate text-sm font-bold ${
              selected ? "text-[#0a2e5c]" : "text-slate-800"
            }`}
          >
            {user?.name || "Customer"}
          </h3>

          <span className="shrink-0 text-[10px] text-slate-400">
            {getTimeLabel(getConversationTime(data))}
          </span>
        </div>

        <p className="mt-1 truncate text-xs leading-5 text-slate-500">
          {isLastMessageMine && (
            <span className="font-semibold text-slate-600">You: </span>
          )}
          {data.lastMessage || "Start a conversation"}
        </p>

        <div className="mt-2 flex items-center justify-between">
          <span
            className={`text-[10px] font-semibold ${
              online ? "text-emerald-600" : "text-slate-400"
            }`}
          >
            {online ? "Online now" : "Offline"}
          </span>

          {selected && (
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
          )}
        </div>
      </div>
    </button>
  );
};

/* -------------------------------------------------------------------------- */
/* Active conversation                                                        */
/* -------------------------------------------------------------------------- */

const SellerInbox = ({
  currentChat,
  sellerId,
  userData,
  activeStatus,
  messages,
  newMessage,
  setNewMessage,
  sendMessageHandler,
  sendingMessage,
  loadingMessages,
  uploadingImage,
  handleImageUpload,
  fileInputRef,
  scrollRef,
  onBack,
  onPreviewImage,
}: any) => {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    sendMessageHandler(e);
  };

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col">
      {/* Chat header */}
      <header className="z-10 flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 bg-white px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to conversations"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 lg:hidden"
          >
            <FiArrowLeft size={19} />
          </button>

          <div className="relative shrink-0">
            {userData?.avatar?.url ? (
              <img
                src={userData.avatar.url}
                alt={userData.name || "Customer"}
                className="h-12 w-12 rounded-2xl object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 font-extrabold text-[#0a2e5c]">
                {getInitials(userData?.name)}
              </div>
            )}

            <span
              className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-[3px] border-white ${
                activeStatus ? "bg-emerald-500" : "bg-slate-300"
              }`}
            />
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-sm font-extrabold text-[#0a2e5c] sm:text-base">
              {userData?.name || "Customer"}
            </h2>

            <p className="mt-1 flex items-center gap-1.5 text-xs">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  activeStatus ? "bg-emerald-500" : "bg-slate-300"
                }`}
              />
              <span
                className={
                  activeStatus ? "text-emerald-600" : "text-slate-400"
                }
              >
                {activeStatus ? "Active now" : "Offline"}
              </span>
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500 sm:flex">
          <FiShield className="text-emerald-500" size={15} />
          Customer conversation
        </div>
      </header>

      {/* Message history */}
      <div className="relative min-h-0 flex-1 overflow-y-auto px-3 py-5 sm:px-6 sm:py-6">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(10,46,92,0.035)_1px,transparent_0)] bg-[size:22px_22px]" />

        <div className="relative mx-auto flex min-h-full w-full max-w-4xl flex-col justify-end">
          {loadingMessages ? (
            <div className="flex flex-1 flex-col items-center justify-center py-16 text-slate-400">
              <FiLoader className="animate-spin text-[#0a2e5c]" size={25} />
              <p className="mt-3 text-sm">Loading messages...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#0a2e5c] shadow-sm">
                <FiMessageCircle size={29} />
              </div>

              <h3 className="mt-4 font-bold text-[#0a2e5c]">
                Start the conversation
              </h3>

              <p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">
                Send a message to connect with your customer. You can also
                share an image using the attachment button.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-6 flex justify-center">
                <span className="rounded-full border border-slate-200/70 bg-white/90 px-3 py-1.5 text-[10px] font-semibold text-slate-400 shadow-sm">
                  Conversation messages
                </span>
              </div>

              {messages.map((message: Message, index: number) => {
                const mine = message.sender === sellerId;
                const imageUrl = getImageUrl(message.images);
                const hasText = Boolean(message.text?.trim());

                return (
                  <div
                    key={
                      message._id ??
                      `${message.sender}-${message.createdAt ?? index}-${index}`
                    }
                    className={`mb-4 flex w-full items-end gap-2.5 ${
                      mine ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!mine && (
                      <div className="mb-5 hidden shrink-0 sm:block">
                        {userData?.avatar?.url ? (
                          <img
                            src={userData.avatar.url}
                            alt=""
                            className="h-8 w-8 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[10px] font-bold text-[#0a2e5c]">
                            {getInitials(userData?.name)}
                          </div>
                        )}
                      </div>
                    )}

                    <div
                      className={`flex max-w-[88%] flex-col sm:max-w-[75%] ${
                        mine ? "items-end" : "items-start"
                      }`}
                    >
                      {imageUrl && (
                        <button
                          type="button"
                          onClick={() => onPreviewImage(imageUrl)}
                          className={`mb-2 overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-1 shadow-sm transition hover:shadow-md ${
                            mine ? "rounded-br-md" : "rounded-bl-md"
                          }`}
                        >
                          <img
                            src={imageUrl}
                            alt="Shared attachment"
                            loading="lazy"
                            className="max-h-[300px] max-w-full rounded-xl object-contain sm:max-w-[320px]"
                          />
                        </button>
                      )}

                      {hasText && (
                        <div
                          className={`rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${
                            mine
                              ? "rounded-br-md bg-[#0a2e5c] text-white"
                              : "rounded-bl-md border border-slate-100 bg-white text-slate-700"
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words">
                            {message.text}
                          </p>
                        </div>
                      )}

                      <div
                        className={`mt-1.5 flex items-center gap-1.5 px-1 text-[10px] text-slate-400 ${
                          mine ? "justify-end" : "justify-start"
                        }`}
                      >
                        <span>{getTimeLabel(message.createdAt)}</span>

                        {mine &&
                          (message._id ? (
                            <LuCheckCheck
                              size={13}
                              className="text-blue-500"
                              aria-label="Message sent"
                            />
                          ) : (
                            <FiCheck
                              size={13}
                              aria-label="Message sending"
                            />
                          ))}
                      </div>
                    </div>
                  </div>
                );
              })}

              <div ref={scrollRef} />
            </>
          )}
        </div>
      </div>

      {/* Composer */}
      <footer className="shrink-0 border-t border-slate-100 bg-white p-3 sm:p-5">
        <form
          onSubmit={handleSubmit}
          className="mx-auto max-w-4xl"
        >
          <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 transition focus-within:border-[#0a2e5c]/30 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-950/5 sm:gap-3 sm:p-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              aria-label="Attach an image"
              onChange={handleImageUpload}
            />

            <button
              type="button"
              aria-label="Attach image"
              title="Attach image (maximum 5 MB)"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingImage || sendingMessage}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-blue-50 hover:text-[#0a2e5c] disabled:opacity-50 sm:h-11 sm:w-11"
            >
              {uploadingImage ? (
                <FiLoader className="animate-spin" size={20} />
              ) : (
                <FiPaperclip size={20} />
              )}
            </button>

            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();

                  if (newMessage.trim() && !sendingMessage) {
                    e.currentTarget.form?.requestSubmit();
                  }
                }
              }}
              rows={1}
              maxLength={5000}
              placeholder="Write a message..."
              aria-label="Write a message"
              className="max-h-32 min-h-10 min-w-0 flex-1 resize-y bg-transparent px-1 py-2.5 text-sm leading-5 text-slate-700 outline-none placeholder:text-slate-400"
            />

            <button
              type="submit"
              disabled={!newMessage.trim() || sendingMessage}
              aria-label="Send message"
              className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-[#ff5a1f] px-3 text-sm font-bold text-white shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50 sm:h-11 sm:px-5"
            >
              {sendingMessage ? (
                <FiLoader className="animate-spin" size={18} />
              ) : (
                <>
                  <FiSend size={17} />
                  <span className="hidden sm:inline">Send</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-2 flex items-center justify-between gap-3 px-1">
            <p className="text-[10px] text-slate-400 sm:text-xs">
              Press Enter to send · Shift + Enter for a new line
            </p>

            <span className="shrink-0 text-[10px] text-slate-400">
              {newMessage.length}/5000
            </span>
          </div>
        </form>
      </footer>
    </div>
  );
};

export default ShopInbox;