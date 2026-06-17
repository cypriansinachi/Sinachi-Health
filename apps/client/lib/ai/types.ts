export interface AiUser {
  id: string;
  email: string;
  name: string;
  avatarLabel: string;
  workspaces: string[];
}

export interface AiLoginResponse {
  token: string;
  user: AiUser;
}

export interface AiMarketProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  currency: string;
  image: string;
  description: string;
  seller: string;
  requiresPrescription: boolean;
  tags: string[];
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  metadata?: {
    mode?: string;
    provider?: string;
    model?: string;
    tools?: string[];
    llmConfigured?: boolean;
    productSuggestions?: AiMarketProduct[];
  };
}

export interface AiConversation {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: AiMessage[];
}

export interface AiPatientContext {
  patient: {
    id: string;
    userId: string;
    name: string;
    age: number;
    sex: string;
    bloodType: string;
    careTeam: string[];
  };
  appointments: Array<{
    id: string;
    patientId: string;
    specialist: string;
    department: string;
    date: string;
    status: string;
    summary: string;
  }>;
  diagnoses: Array<{
    id: string;
    patientId: string;
    title: string;
    status: string;
    confidence: number;
    summary: string;
    recommendation: string;
  }>;
  insights: Array<{
    id: string;
    patientId: string;
    label: string;
    value: string;
    tone: 'success' | 'warning' | 'info';
  }>;
  medications: Array<{
    id: string;
    patientId: string;
    name: string;
    status: string;
    notes: string;
  }>;
  nutrition: {
    id: string;
    patientId: string;
    goals: string[];
    preferences: string[];
    avoid: string[];
  } | null;
  providers?: Array<{
    id: string;
    name: string;
    type: string;
    specialty: string;
    city: string;
    rating: number;
    distanceKm: number;
    tags: string[];
  }>;
  medicalRecords?: Array<{
    id: string;
    patientId: string;
    title: string;
    category: string;
    date: string;
    status: string;
    summary: string;
  }>;
  ncdPrograms?: Array<{
    id: string;
    name: string;
    condition: string;
    status: string;
    coach: string;
    focus: string[];
  }>;
  supportGroups?: Array<{
    id: string;
    name: string;
    topic: string;
    host: string;
    schedule: string;
    members: number;
    tags: string[];
  }>;
  marketplaceProducts?: AiMarketProduct[];
  notifications?: Array<{
    id: string;
    userId: string;
    title: string;
    body: string;
    createdAt: string;
    tone: 'appointment' | 'care' | 'marketplace' | 'message' | 'system';
    read: boolean;
  }>;
}

export interface AiMessageResponse {
  conversationId: string;
  userMessage: AiMessage;
  assistantMessage: AiMessage;
  suggestions: string[];
  toolResults?: Array<{
    name: string;
    summary: string;
    data?: unknown;
  }>;
  diagnostics?: {
    mode?: string;
    provider?: string;
    model?: string;
    tools?: string[];
    llmConfigured?: boolean;
  };
  contextSummary: {
    patientName: string;
    latestAppointment?: string;
    topInsight?: string;
  };
}

export type AiMessageStreamEvent =
  | {
      type: 'start';
      conversationId?: string;
      userMessage: AiMessage;
    }
  | {
      type: 'delta';
      content: string;
    }
  | ({
      type: 'done';
    } & AiMessageResponse);

export interface AiCapabilities {
  capabilities: string[];
  llm: {
    provider: string;
    model: string;
    configured: boolean;
  };
  livekit: {
    configured: boolean;
    available: boolean;
    agentName: string;
  };
}

export interface AiLiveKitSession {
  enabled: boolean;
  token: string;
  url: string;
  roomName: string;
  sessionId: string;
  conversationId: string;
  participantIdentity: string;
  agentName: string;
  mode: 'voice' | 'video';
  joinUrl: string;
  session?: {
    roomName: string;
    sessionId: string;
    conversationId: string;
    userId: string;
    mode: 'voice' | 'video';
    agentName: string;
    createdAt?: string;
    updatedAt?: string;
  };
}
