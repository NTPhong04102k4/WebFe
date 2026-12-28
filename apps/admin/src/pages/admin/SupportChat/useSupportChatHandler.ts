import React, { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notify } from "@ntphong04102k4/core-sdk";
import {
  chatApi,
  type MessageViewModel,
  type ConversationViewModel,
  type StaffView,
} from "@soldcars/shared/services/api/functions/chat/chat.api";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { useChatHub } from "@soldcars/shared/hooks/useChatHub";
import { findMatchingMessageIds, getCustomerDisplayName, sameIds } from "./supportChatHelpers";
import { useOlderChatHistory } from "@soldcars/shared/query/chat/useOlderChatHistory";
import { mergeMessagesById } from "@soldcars/shared/services/chatArchive/chatHistory";

const chatMessageId = (m: MessageViewModel) => m.messageID;

const EMPTY_CONVERSATIONS: ConversationViewModel[] = [];
const EMPTY_MESSAGES: MessageViewModel[] = [];

export interface AssignmentNotification {
  conversationId: number;
  requestedBy: string;
  subject?: string;
  action?: string;
  assignRequestedAt?: string;
}

export interface SupportChatHandler {
  selectedId: number | null;
  onSelectConversation: (id: number) => void;
  activeView: StaffView;
  onViewChange: (v: StaffView) => void;
  search: string;
  onSearchChange: (v: string) => void;
  showOnlyMine: boolean;
  onToggleMine: () => void;
  filteredList: ConversationViewModel[];
  conversationsLoading: boolean;
  pendingBadge: number;

  activeConversation: ConversationViewModel | null;
  isAssignedToMe: boolean;
  isClosed: boolean;

  messages: MessageViewModel[];
  loadingOlder: boolean;
  pinnedMessage: MessageViewModel | null;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  scrollContainerRef: React.RefObject<HTMLDivElement>;
  showScrollBottomBtn: boolean;
  onScroll: () => void;
  scrollToBottom: () => void;

  isChatSearchOpen: boolean;
  onToggleChatSearch: () => void;
  chatSearchQuery: string;
  onChatSearchChange: (v: string) => void;
  currentMatchIndex: number;
  onMatchIndexChange: (v: number | ((p: number) => number)) => void;
  matchingMessageIds: number[];

  isCustomerInfoOpen: boolean;
  onToggleCustomerInfo: () => void;

  assignmentNotif: AssignmentNotification | null;
  onRespondAssign: (accept: boolean) => void;
  respondAssignPending: boolean;
  onAssignSelf: () => void;
  assignSelfPending: boolean;

  showCloseModal: boolean;
  onOpenCloseModal: () => void;
  onCloseModal: () => void;
  closeRating: number;
  onRatingChange: (v: number) => void;
  closeFeedback: string;
  onFeedbackChange: (v: string) => void;
  onConfirmClose: () => void;
  closeConversationPending: boolean;

  message: string;
  onMessageChange: (v: string) => void;
  onSendMessage: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  sendMessagePending: boolean;

  onPin: (messageId: number, pin: boolean) => void;
}

export function useSupportChatHandler(): SupportChatHandler {
  const qc = useQueryClient();
  const { user } = useAuthStore();

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [activeView, setActiveView] = useState<StaffView>("all");
  const [search, setSearch] = useState("");
  const [showOnlyMine, setShowOnlyMine] = useState(false);
  const [message, setMessage] = useState("");
  const [showScrollBottomBtn, setShowScrollBottomBtn] = useState(false);
  const [isCustomerInfoOpen, setIsCustomerInfoOpen] = useState(true);
  const [isChatSearchOpen, setIsChatSearchOpen] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [currentMatchIndex, setCurrentMatchIndex] = useState(-1);
  const [matchingMessageIds, setMatchingMessageIds] = useState<number[]>([]);
  const [assignmentNotif, setAssignmentNotif] = useState<AssignmentNotification | null>(null);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [closeRating, setCloseRating] = useState(0);
  const [closeFeedback, setCloseFeedback] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useChatHub({
    activeConversationId: selectedId,
    joinStaffInbox: true,
    callbacks: {
      onAssignmentRequested: (data) => setAssignmentNotif({
        conversationId: data.conversationId,
        requestedBy: data.requestedBy,
        subject: data.subject,
        action: data.action,
        assignRequestedAt: data.assignRequestedAt,
      }),
      onAssignmentConfirmed: (data) => {
        if (data.accepted) notify.success("Đã hoàn tất chuyển cuộc trò chuyện");
        else notify.info("Nhân viên đã từ chối yêu cầu phân công");
      },
    },
  });

  const conversations = useQuery({
    queryKey: ["staff-conversations", activeView],
    queryFn: ({ signal }) => chatApi.staffConversations(activeView, { pageSize: 50 }, { signal }),
    refetchInterval: 30_000,
  });

  const pendingCount = useQuery({
    queryKey: ["staff-pending-count"],
    queryFn: () => chatApi.staffConversations("pending", { pageSize: 1 }),
    select: (d) => d.totalCount,
    refetchInterval: 30_000,
  });

  const messagesQuery = useQuery({
    queryKey: ["chat-messages", selectedId],
    enabled: selectedId != null,
    queryFn: ({ signal }) => chatApi.messages(selectedId!, { pageSize: 50 }, { signal }),
    refetchInterval: selectedId != null ? 30_000 : undefined,
  });

  const conversationList = conversations.data?.data ?? EMPTY_CONVERSATIONS;
  const newestMessages = messagesQuery.data?.messages ?? EMPTY_MESSAGES;
  // QĐ-47: tin cũ hơn tải dần khi cuộn lên; nhân viên không cache trên máy (máy dùng chung)
  const history = useOlderChatHistory<MessageViewModel>({
    kind: "Human",
    conversationId: selectedId,
    getId: chatMessageId,
    newestMessages,
    newestNextBeforeId: messagesQuery.data?.nextBeforeId,
    hasArchive: messagesQuery.data?.hasArchive === true,
    fetchDbPage: async (beforeId) => {
      const page = await chatApi.messages(selectedId!, { pageSize: 30, beforeId });
      return { messages: page.messages, nextBeforeId: page.nextBeforeId };
    },
    cacheUserId: null,
  });
  const messages = useMemo(() => mergeMessagesById(chatMessageId, history.older, newestMessages), [history.older, newestMessages]);
  const pinnedMessage = (messagesQuery.data?.pinnedMessages ?? [])[0] ?? null;
  const activeConversation = conversationList.find((c) => c.conversationID === selectedId) ?? null;

  const currentUserFullName = user?.fullName || "";
  const currentUsername = user?.username || "";
  const isAssignedToMe = !!(
    activeConversation?.assignedStaffName &&
    (activeConversation.assignedStaffName === currentUserFullName ||
      activeConversation.assignedStaffName === currentUsername)
  );

  const filteredList = conversationList.filter((item) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      const matched =
        (item.subject ?? "").toLowerCase().includes(q) ||
        getCustomerDisplayName(item).toLowerCase().includes(q);
      if (!matched) return false;
    }
    if (showOnlyMine) {
      return !!(
        item.assignedStaffName &&
        (item.assignedStaffName === currentUserFullName ||
          item.assignedStaffName === currentUsername)
      );
    }
    return true;
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    setShowScrollBottomBtn(false);
  };

  // Chỉ cuộn xuống khi có tin mới nhất (không cuộn khi vừa chèn tin cũ hơn lên trên)
  const newestId = newestMessages.length ? newestMessages[newestMessages.length - 1].messageID : null;
  useEffect(() => { scrollToBottom(); }, [newestId]);

  const onScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setShowScrollBottomBtn(el.scrollHeight - el.scrollTop - el.clientHeight > 200);
    // QĐ-47: gần đỉnh thì tải tin cũ hơn, sau đó giữ nguyên chỗ đang đọc
    if (el.scrollTop < 80 && history.hasMoreOlder && !history.loadingOlder) {
      const before = el.scrollHeight;
      void history.loadOlder().then(() =>
        requestAnimationFrame(() => {
          const box = scrollContainerRef.current;
          if (box) box.scrollTop += box.scrollHeight - before;
        }),
      );
    }
  };

  useEffect(() => {
    if (selectedId) {
      chatApi
        .markRead(selectedId)
        .then(() => qc.invalidateQueries({ queryKey: ["staff-conversations"] }))
        .catch(() => {});
    }
  }, [selectedId, newestId, qc]);

  useEffect(() => {
    const matched = findMatchingMessageIds(messages, chatSearchQuery);
    setMatchingMessageIds((prev) => (sameIds(prev, matched) ? prev : matched));
    const nextIndex = matched.length > 0 ? 0 : -1;
    setCurrentMatchIndex((prev) => (prev === nextIndex ? prev : nextIndex));
  }, [chatSearchQuery, messages]);

  useEffect(() => {
    if (currentMatchIndex >= 0 && matchingMessageIds[currentMatchIndex]) {
      const el = document.getElementById(`msg-${matchingMessageIds[currentMatchIndex]}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.add("ring-4", "ring-amber-400");
        const t = setTimeout(() => el.classList.remove("ring-4", "ring-amber-400"), 2000);
        return () => clearTimeout(t);
      }
    }
  }, [currentMatchIndex, matchingMessageIds]);

  const assignSelf = useMutation({
    mutationFn: (id: number) => chatApi.assign(id),
    onSuccess: () => {
      notify.success("Đã tiếp nhận cuộc hội thoại");
      qc.invalidateQueries({ queryKey: ["staff-conversations"] });
      qc.invalidateQueries({ queryKey: ["chat-messages", selectedId] });
    },
  });

  const respondAssign = useMutation({
    mutationFn: ({ id, accept }: { id: number; accept: boolean }) =>
      chatApi.respondAssign(id, accept),
    onSuccess: (_, { accept }) => {
      setAssignmentNotif(null);
      qc.invalidateQueries({ queryKey: ["staff-conversations"] });
      qc.invalidateQueries({ queryKey: ["staff-pending-count"] });
      if (accept) {
        notify.success("Đã nhận cuộc trò chuyện");
        qc.invalidateQueries({ queryKey: ["chat-messages", selectedId] });
      } else {
        notify.info("Đã từ chối yêu cầu phân công");
      }
    },
  });

  const closeConversation = useMutation({
    mutationFn: ({ id, rating, feedback }: { id: number; rating: number | null; feedback: string | null }) =>
      chatApi.close(id, { customerRating: rating, customerFeedback: feedback }),
    onSuccess: () => {
      setShowCloseModal(false);
      setCloseRating(0);
      setCloseFeedback("");
      qc.invalidateQueries({ queryKey: ["staff-conversations"] });
      qc.invalidateQueries({ queryKey: ["chat-messages", selectedId] });
      notify.success("Đã đóng cuộc hội thoại");
    },
  });

  const sendMessage = useMutation({
    mutationFn: () =>
      chatApi.sendMessage({ conversationID: selectedId!, messageType: "Text", content: message.trim() }),
    onSuccess: () => {
      setMessage("");
      qc.invalidateQueries({ queryKey: ["chat-messages", selectedId] });
      qc.invalidateQueries({ queryKey: ["staff-conversations"] });
    },
  });

  const pinMutation = useMutation({
    mutationFn: ({ messageId, pin }: { messageId: number; pin: boolean }) =>
      chatApi.pinMessage(messageId, pin),
    onSuccess: (_, { pin }) => {
      notify.success(pin ? "Đã ghim tin nhắn" : "Đã bỏ ghim tin nhắn");
      qc.invalidateQueries({ queryKey: ["chat-messages", selectedId] });
    },
  });

  return {
    selectedId,
    onSelectConversation: setSelectedId,
    activeView,
    onViewChange: setActiveView,
    search,
    onSearchChange: setSearch,
    showOnlyMine,
    onToggleMine: () => setShowOnlyMine((v) => !v),
    filteredList,
    conversationsLoading: conversations.isLoading,
    pendingBadge: pendingCount.data ?? 0,

    activeConversation,
    isAssignedToMe,
    isClosed: activeConversation?.status === "Closed",

    messages,
    loadingOlder: history.loadingOlder,
    pinnedMessage,
    messagesEndRef,
    scrollContainerRef,
    showScrollBottomBtn,
    onScroll,
    scrollToBottom,

    isChatSearchOpen,
    onToggleChatSearch: () => setIsChatSearchOpen((v) => !v),
    chatSearchQuery,
    onChatSearchChange: setChatSearchQuery,
    currentMatchIndex,
    onMatchIndexChange: setCurrentMatchIndex,
    matchingMessageIds,

    isCustomerInfoOpen,
    onToggleCustomerInfo: () => setIsCustomerInfoOpen((v) => !v),

    assignmentNotif,
    onRespondAssign: (accept) => {
      if (assignmentNotif) respondAssign.mutate({ id: assignmentNotif.conversationId, accept });
    },
    respondAssignPending: respondAssign.isPending,
    onAssignSelf: () => { if (selectedId) assignSelf.mutate(selectedId); },
    assignSelfPending: assignSelf.isPending,

    showCloseModal,
    onOpenCloseModal: () => setShowCloseModal(true),
    onCloseModal: () => setShowCloseModal(false),
    closeRating,
    onRatingChange: setCloseRating,
    closeFeedback,
    onFeedbackChange: setCloseFeedback,
    onConfirmClose: () => {
      if (selectedId) closeConversation.mutate({
        id: selectedId,
        rating: closeRating || null,
        feedback: closeFeedback.trim() || null,
      });
    },
    closeConversationPending: closeConversation.isPending,

    message,
    onMessageChange: setMessage,
    onSendMessage: () => sendMessage.mutate(),
    onKeyDown: (e) => {
      if (e.key === "Enter" && !e.shiftKey && message.trim() && !sendMessage.isPending) {
        e.preventDefault();
        sendMessage.mutate();
      }
    },
    sendMessagePending: sendMessage.isPending,

    onPin: (messageId, pin) => pinMutation.mutate({ messageId, pin }),
  };
}
